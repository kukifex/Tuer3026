/* Tuer 3026 - haupt.js: conductor and all screens. Flow: title -> (free | orders | whole building | rocket yard) -> design -> test -> delivered -> next door. */
import { B, start, groesse, setzeSzene, setzeRand, wisch, wischtGerade, ort, streu, puff, bild, blitz, konfetti } from './buehne.js';
import * as SZ from './szenen.js';
import { WELTEN, LISTE } from './welten.js';
import { WAHL, PALETTE, NEU, neu, LAGENNAME, formVon } from './tuer.js';
import { neuR, werftSzene, startSzene, landeSzene, wuerfelR } from './raketen.js';
import { kartenSzene, tuerpass } from './karte.js';
import { REISE, rechnung, preis, masse, dort, zahl } from './preis.js';
import { SPRUECHE } from './sprueche.js';
import { FLUG } from './saetze.js';
import { SCHICHT } from './schichten.js';
import { ACHSEN, urteil, tipp } from './schutz.js';
import { GEFAHR } from './gefahren.js';
import { MISSIONEN, heute, tagesauftrag, KARTEN, PANNENSATZ, LOB, DANK } from './missionen.js';
import { BAUTEN_LISTE } from './bauten.js';
import { OBJEKTE, STURM, bilanz, geschuetzt, planSzene, sturmSzene } from './objekte.js';
import { optionsbild, gesicht, planetbild, baubild, objektbild, gefahrsymbol, kartenbild, raketenbild, ikone, bereich } from './symbole.js';
import { TON } from './ton.js';
import { nutze } from './nutzung-app.js';
const T3 = window.T3, U = document.getElementById('ui'), sag = (t, o) => T3.stimme.sag(t, o); T3.TON = TON;
export const A = { schirm: '', d: null, H: null, modus: 'frei', m: null, welt: 'mond', bau: 'kuppel', wer: 'maus', symbol: '', bereich: 'form', lage: 'zarge', ziel: 'c', zeit: [], vor: [], o: null, slot: null, n: {}, kaputt: {}, stift: { c: '#ff5f8f', b: 16 } };
const kopie = d => JSON.parse(JSON.stringify(d)), aus = l => l[Math.floor(Math.random() * l.length)];
const ANSAGE = {}; for (const a in GEFAHR) ANSAGE[a] = GEFAHR[a].satz;

// ---------- small DOM helpers ----------
const el = (art, klasse, inhalt, tu) => {
    const e = document.createElement(art); if (klasse) e.className = klasse;
    if (inhalt !== undefined && inhalt !== null) for (const i of Array.isArray(inhalt) ? inhalt : [inhalt]) if (i) i.nodeType ? e.appendChild(i) : e.insertAdjacentHTML('beforeend', i);
    if (art === 'button') e.type = 'button'; if (klasse === 'unten' || klasse === 'blase') e.dataset.rand = ''; if (tu) e.addEventListener('click', ev => { TON.starte(); if (wischtGerade()) return; tu(ev); }); return e;
};
const knopf = (text, bild1, tu, klasse = '') => el('button', 'knopf ' + klasse, (bild1 ? ikone(bild1, bild1 === 'spiel') : '') + `<span>${text}</span>`, () => { TON.spiel('klick'); tu(); });
const rund = (bild1, name, tu, klasse = '') => { const k = el('button', 'rk ' + klasse, ikone(bild1), () => { TON.spiel('klick'); tu(); }); k.setAttribute('aria-label', name); k.title = name; return k; };
const sicher = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// free part of the picture = what no panel covers (elements with data-rand="l|r|t|b", the CSS may move them with --rand)
function raender() {
    const r = { l: 0, t: 0, r: 0, b: 0 }, w = innerWidth, h = innerHeight;
    for (const e of U.querySelectorAll('[data-rand]')) { const q = e.getBoundingClientRect(); if (!q.width) continue; const s = getComputedStyle(e).getPropertyValue('--rand').trim() || e.dataset.rand; if (s === 'l') r.l = Math.max(r.l, q.right); if (s === 'r') r.r = Math.max(r.r, w - q.left); if (s === 't') r.t = Math.max(r.t, q.bottom); if (s === 'b') r.b = Math.max(r.b, h - q.top); }
    setzeRand(r.l, r.t, r.r, r.b);
}
const rand = (e, s) => { e.dataset.rand = s; return e; };
function schirm(name, ...teile) { A.schirm = name; U.innerHTML = ''; U.className = 's-' + name; for (const t of teile) if (t) U.appendChild(t); raender(); dispatchEvent(new Event('t3-schirm')); }
const wechsel = (fn, farben) => { TON.spiel('wusch'); wisch(fn, farben); }, buehne = (s, w) => { setzeSzene(s); TON.welt(w || 'titel'); TON.sturm(null); };
const farbig = w => WELTEN[w].buehne;
const sterne = (n, von = 3) => `<span class="sterne" role="img" aria-label="${n} von ${von} Sternen">` + Array.from({ length: von }, (_, i) => `<svg viewBox="0 0 24 24" class="${i < n ? 'an' : ''}" style="--i:${i}"><path d="M12 2.500l2.900 6 6.600.9-4.800 4.600 1.200 6.500L12 17.400l-5.900 3.100 1.200-6.500L2.500 9.400l6.600-.9z"/></svg>`).join('') + '</span>';
const faktum = w => el('div', 'fakt', `<p><b class="echt">${ikone('haken')}Echt</b>${WELTEN[w].echt}</p><p><b class="erdacht">${ikone('stift')}Ausgedacht</b>${WELTEN[w].erdacht}</p>`);
const kopf = (titel1, unter, zurueck, rechts) => el('header', 'kopf', [rund('zurueck', 'Zurück', zurueck), el('div', 'titel', `<h1>${titel1}</h1>${unter ? `<p>${unter}</p>` : ''}`), rechts]);
let hinweisUhr = 0;
const hinweis = t => { let e = document.getElementById('hinweis'); if (!e) { e = el('div'); e.id = 'hinweis'; document.body.appendChild(e); } e.textContent = t; e.className = 'da'; clearTimeout(hinweisUhr); hinweisUhr = setTimeout(() => { e.className = ''; }, 2600); };
const blatt = (inhalt, klasse = '', beimZu) => { const h = el('div', 'huelle ' + klasse), b = el('div', 'blatt', inhalt), zu = () => { h.remove(); if (beimZu) beimZu(); }; h.appendChild(b); h.addEventListener('click', e => { if (e.target === h) zu(); }); b.prepend(rund('zu', 'Schließen', zu, 'schliess')); U.appendChild(h); return { zu, b }; };

// ---------- title ----------
export function titel() {
    A.modus = 'frei'; A.o = null; A.slot = null; buehne(SZ.titelSzene(), 'titel'); const g = Object.values(T3.stand.sterne).reduce((a, b) => a + b, 0);
    const m = (k, name, text, bild1, tu) => el('button', 'modus ' + k, [bild1, el('span', '', `<b>${name}</b><i>${text}</i>`)], () => { TON.spiel('schnapp'); tu(); });
    schirm('titel', rand(el('div', 'logo', '<h1><span>Tür</span> 3026</h1><p>Türen für fremde Welten</p>'), 't'), el('div', 'ecke', [rund('karte', 'Sternenkarte', () => wechsel(() => karte())), rund('album', 'Album', () => wechsel(() => album())), rund('zahnrad', 'Einstellungen', einstellungen)]),
        rand(el('nav', 'modi', [m('frei', 'Freies Spiel', 'Alles ist möglich', planetbild('pflanzen', 88), () => wechsel(frei)), m('auftrag', 'Aufträge', g ? `${g} von ${MISSIONEN.length * 3} Sternen` : 'Kunden warten schon', gesicht('maus', 88), () => wechsel(auftraege)), m('objekt', 'Ganzes Haus', 'Türen, Fenster, Sturm', baubild('burg', 88), () => wechsel(objekte)), m('werft', 'Raketenwerft', T3.stand.fluege ? (T3.stand.fluege === 1 ? '1 Flug geschafft' : T3.stand.fluege + ' Flüge geschafft') : 'Bauen und starten', raketenbild(T3.stand.rakete, 88), () => wechsel(werft))]), 'b'));
    nutze('schirm', 'titel');
}

// ---------- lists ----------
export function auftraege() {
    buehne(SZ.sternSzene(), 'titel'); A.m = null; const dran = MISSIONEN.find(m => !T3.stand.sterne[m.id]), l = el('div', 'liste karten');
    MISSIONEN.forEach(m => l.appendChild(el('button', 'karte' + (m === dran ? ' dran' : ''), [el('div', 'kbild', [planetbild(m.welt, 104), gesicht(m.wer, 58)]), el('div', 'ktext', `<b>${m.name}</b><i>${WELTEN[m.welt].name}</i>` + sterne(T3.stand.sterne[m.id] || 0))], () => { TON.spiel('schnapp'); wechsel(() => auftrag(m), farbig(m.welt)); })));
    const tm = tagesauftrag(heute(), LISTE, BAUTEN_LISTE, TAGWER), ts = T3.stand.tage[heute()] || 0, serie = (() => { let n = 0; const d = new Date(); for (; ;) { const k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); if (T3.stand.tage[k]) n++; else if (n || k !== heute()) break; d.setDate(d.getDate() - 1); } return n; })();
    l.prepend(el('button', 'karte tag', [el('div', 'kbild', [planetbild(tm.welt, 104), gesicht(tm.wer, 58)]), el('div', 'ktext', `<b>${tm.name}</b><i>${WELTEN[tm.welt].name}, nur heute${serie > 1 ? ` · ${serie} Tage in Folge` : ''}</i>` + sterne(ts))], () => { TON.spiel('schnapp'); wechsel(() => auftrag(tm), farbig(tm.welt)); }));
    schirm('liste', kopf('Aufträge', 'Wer braucht heute eine Tür?', () => wechsel(titel)), l); const e = l.querySelector('.dran'); if (e && MISSIONEN.indexOf(dran) > 5) e.scrollIntoView({ block: 'center' }); nutze('schirm', 'auftraege');
}
const TAGWER = ['maus', 'katze', 'hase', 'baer', 'fuchs', 'frosch', 'eisbaer', 'krake', 'roboter', 'glibber', 'geist', 'oma', 'opa', 'pilot'];
const WICON = { farbe: 'farbe', muster: 'muster', fenster: 'fenster', griff: 'griff', licht: 'licht', schild: 'schild', symbol: 'schild', extras: 'extras', form: 'form', finish: 'farbe', schutz: 'schutz', anbau: 'anbau', garten: 'garten' }, wunschZeile = q => `<li>${bereich(WICON[q[0]] || 'extras')}<span>${q[1]}</span></li>`;
const AUF = { mond: 'dem Mond', mars: 'dem Mars', venus: 'der Venus', merkur: 'dem Merkur', europa: 'Europa', titan: 'dem Titan', neptun: 'dem Neptun', jupiter: 'dem Jupiter', station: 'der Raumstation', kaugummi: 'Planet Kaugummi', musik: 'Planet Musik', pflanzen: 'Planet Wuchs' };
const liesWelt = w => sag(WELTEN[w].echt + ' ' + WELTEN[w].erdacht, { vorrang: true }), weltInfo = w => rund('info', 'Über diese Welt', () => { blatt([`<h2>${WELTEN[w].name}</h2><p>${WELTEN[w].unter}</p>`, faktum(w)], '', () => T3.stimme.stop()); liesWelt(w); });
export function auftrag(m) {
    Object.assign(A, { modus: 'auftrag', m, welt: m.welt, bau: m.bau, wer: m.wer, symbol: m.symbol, slot: null, o: null }); buehne(SZ.auftragSzene(m), m.welt);
    const blase = el('div', 'blase', [`<p>„${m.sagt}“</p>`, el('ul', 'wuensche', [['schutz', 'hält auf ' + AUF[m.welt]], ...m.wuensche].map(wunschZeile))]);
    schirm('auftrag', kopf(m.name, WELTEN[m.welt].unter, () => wechsel(auftraege), weltInfo(m.welt)), blase, el('div', 'unten', knopf('Tür entwerfen', 'stift', () => { A.d = neu({ c: aus(['#5b5cf0', '#17b8a6', '#ff8a3d', '#2f9df2', '#8a5cf0']) }); neuDran(); wechsel(gestalten, farbig(m.welt)); }, 'haupt')));
    setTimeout(() => { if (A.schirm === 'auftrag' && A.m === m) sag(m.sagt, { vorrang: true }); }, T3.test ? 0 : 900); nutze('auftrag', m.id, 'begonnen');
}
export function objekte() {
    buehne(SZ.sternSzene(['#0f2f4a', '#1f6a72', '#5a3fc0']), 'titel'); const l = el('div', 'liste karten gross'), zahl = (o, a) => o.oeffnungen.filter(q => q.art === a).length;
    for (const o of OBJEKTE) l.appendChild(el('button', 'karte', [el('div', 'hbild', [objektbild(o), gesicht(o.wer, 58)]), el('div', 'ktext', [`<b>${o.name}</b><i>${zahl(o, 'tuer')} ${zahl(o, 'tuer') > 1 ? 'Türen' : 'Tür'}, ${zahl(o, 'fenster')} Fenster</i>`, el('span', 'gef', o.sturm.map(g => gefahrsymbol(g))), sterne((T3.stand.objekte[o.id] || {}).sterne || 0)])], () => { TON.spiel('schnapp'); wechsel(() => plan(o), farbig(o.welt)); }));
    schirm('liste', kopf('Ganzes Haus', 'Türen und Fenster aus einem Guss, fest gegen jeden Sturm', () => wechsel(titel)), l); nutze('schirm', 'objekte');
}
export function frei() {
    A.modus = 'frei'; A.m = null; A.slot = null; A.o = null; const w = T3.stand.werk; if (!A.d || A.d.art !== 'tuer' || A.d.plus.length) A.d = w ? neu(w.d) : SZ.look(Math.floor(Math.random() * 8));
    if (w && !A.freiWelt) { A.freiWelt = w.welt; A.freiBau = w.bau; } A.welt = LISTE.includes(A.freiWelt) ? A.freiWelt : 'mond'; A.bau = A.freiBau || 'kuppel'; ortWer(); neuDran(); gestalten();
}
const ortWer = () => { const b = BAUTEN_LISTE.find(q => q[0] === A.bau), l = ['maus', 'katze', 'baer', 'krake', 'roboter', 'fuchs', 'frosch', 'hase', 'eisbaer', 'glibber', 'geist', 'oma']; A.symbol = b && b[3]; A.wer = l[(LISTE.indexOf(A.welt) * 5 + A.bau.length) % l.length]; };
const neuDran = () => { A.zeit = []; A.vor = []; A.bereich = 'form'; A.lage = 'zarge'; };

// ---------- design ----------
const BER = [['form', 'Form'], ['farbe', 'Farbe'], ['muster', 'Muster'], ['kleber', 'Sticker'], ['fenster', 'Fenster'], ['griff', 'Griff'], ['licht', 'Licht'], ['schild', 'Schild'], ['anbau', 'Anbau'], ['extras', 'Extras'], ['garten', 'Garten'], ['schutz', 'Schutz']];
const BERF = [['form', 'Form'], ['farbe', 'Farbe'], ['muster', 'Muster'], ['fenster', 'Glas'], ['licht', 'Licht'], ['extras', 'Extras'], ['plus', 'Schutz']], BERO = BER.filter(q => !['anbau', 'garten', 'schutz'].includes(q[0])).concat([['plus', 'Schutz']]), BERR = [['rform', 'Bauart'], ['farbe', 'Farbe'], ['muster', 'Muster'], ['rfenster', 'Fenster'], ['flossen', 'Flossen'], ['antrieb', 'Antrieb'], ['schild', 'Name'], ['luke', 'Luke'], ['rextras', 'Extras']];
const bereiche = () => A.d.art === 'rakete' ? BERR : A.slot ? (A.d.art === 'fenster' ? BERF : BERO) : BER;
export function setze(o, still) { A.zeit.push(ganz()); if (A.zeit.length > 400) A.zeit.shift(); A.vor = []; Object.assign(A.d, o); geaendert(still); }
function geaendert(still) {
    A.H.t0 = B.st; if (!still) TON.spiel('schnapp'); if (A.modus === 'frei') { T3.stand.werk = { d: ganz(), welt: A.welt, bau: A.bau }; clearTimeout(A.uhr); A.uhr = setTimeout(T3.sichere, 500); } if (A.modus === 'rakete') { T3.stand.rakete = kopie(A.d); clearTimeout(A.uhr); A.uhr = setTimeout(T3.sichere, 500); }
    zettel(); knoepfe(); kasse(); if (!still) spruch();
}
const schritt = (von, nach) => { if (!von.length) return; nach.push(ganz()); A.H.kleber = null; const v = von.pop(); for (const k in A.d) delete A.d[k]; Object.assign(A.d, v); geaendert(true); TON.spiel('zurueck'); optionen(); };
function knoepfe() { const u = U.querySelector('.undo'), r = U.querySelector('.redo'); if (u) { u.disabled = !A.zeit.length; r.disabled = !A.vor.length; } }
export function gestalten() {
    kleberFest();
    const ra = A.d.art === 'rakete', fe = A.d.art === 'fenster', tu = !ra && !fe, L = bereiche(), w = A.o ? A.o.welt : A.welt; if (!L.some(q => q[0] === A.bereich)) A.bereich = L[0][0];
    A.gesagt = []; A.spruchZeit = 0; A.H = { d: A.d, t0: -9, lage: null, welt: w, malen: false, nachts: false, kulisse: T3.einst.kulisse !== false }; const s = ra ? werftSzene(A.H) : SZ.werkSzene(A.H); if (!ra) { s.tipp = tuerTipp; s.zieh = (ph, a, b) => A.bereich === 'kleber' ? kleben(ph, a, b) : malen(ph, a, b); } buehne(s, w);
    const leiste = rand(el('nav', 'leiste', L.map(([k, n]) => { const b = el('button', 'reiter', [bereich(k), `<span>${n}</span>`], () => { TON.spiel('klick'); A.bereich = k; optionen(true); }); b.dataset.k = k; b.setAttribute('aria-label', n); return b; })), 'l');
    const zurueck = () => A.slot ? wechsel(() => plan(A.o)) : A.modus === 'auftrag' ? wechsel(auftraege) : wechsel(titel);
    const wuerfeln = () => { TON.spiel('wuerfel'); setze(ra ? wuerfelR(A.d) : SZ.wuerfel(A.d, !!A.slot), true); optionen(); spruch(); streu(26, { x: 960, y: 560, v0: 200, v1: 700, g: 500, art: 'stern', r0: 6, r1: 13 }); };
    schirm('werk', el('div', 'oben', [rund('zurueck', 'Zurück', zurueck), rund('undo', 'Rückgängig', () => schritt(A.zeit, A.vor), 'undo'), rund('redo', 'Wiederholen', () => schritt(A.vor, A.zeit), 'redo'), rund('wuerfel', 'Zufall', wuerfeln, 'wurf'), tu ? rund('mond', 'Licht an und aus', () => { A.H.nachts = !A.H.nachts; }) : null, tu && !A.slot ? rund('wackel', 'Rütteltest', ruetteln, 'ruettel') : null, ra ? null : rund('berg', 'Kulisse wechseln', () => { A.H.kulisse = T3.einst.kulisse = !A.H.kulisse; T3.sichereEinst(); }, 'kulisse')]), leiste, rand(el('aside', 'pult', [el('div', 'wahl'), el('div', 'zettel')]), 'r'), tu && !A.slot ? el('button', 'kasse', null, kassenzettel) : null);
    optionen(true); zettel(); knoepfe(); kasse(true); raender(); nutze('schirm', ra ? 'werft' : 'gestalten');
}
// quick shaking test in the workshop: only says whether the protection fits the world
function ruetteln() { if (A.H.rt) return; kleberFest(); A.H.ziel = 0; if (A.H.lage) { A.bereich = 'form'; optionen(true); } A.H.rtOk = urteil(A.d.schutz, WELTEN[A.welt].soll).ok; A.H.rtDa = 0; A.H.rt = B.st || .01; TON.spiel('rumms'); const H = A.H; setTimeout(() => { if (A.H === H) sag(H.rtOk ? FLUG.haelt : FLUG.wackelt, { vorrang: true }); }, T3.test ? 0 : 2500); nutze('welt', A.welt, 'gerüttelt'); }
// price tag that counts up, and the bill behind it
let kassenStand = 0, kassenUhr = 0;
function kasse(sofort) {
    const k = U.querySelector('.kasse'); if (!k) return; const p = preis(A.d), g = masse(A.d); if (!k.firstChild) k.innerHTML = '<b></b><i></i>'; k.setAttribute('aria-label', 'Kassenzettel'); k.lastChild.textContent = zahl(g) + ' kg'; const zeig = n => { k.firstChild.textContent = zahl(n) + ' ★'; }; cancelAnimationFrame(kassenUhr); if (sofort || T3.test) { kassenStand = p; zeig(p); return; } if (p === kassenStand) { zeig(p); return; }
    const von = kassenStand, t0 = performance.now(); if (p > von) TON.leise('kasse'); k.classList.remove('hopp'); void k.offsetWidth; k.classList.add('hopp'); const lauf = t => { const q = Math.min(1, (t - t0) / 450); zeig(Math.round(von + (p - von) * (1 - (1 - q) ** 3))); if (q < 1) kassenUhr = requestAnimationFrame(lauf); }; kassenStand = p; kassenUhr = requestAnimationFrame(lauf);
}
function kassenzettel() {
    TON.spiel('klick'); const l = rechnung(A.d), w = A.welt, R = REISE[w], g = masse(A.d); blatt([`<h2>Kassenzettel</h2>`, el('ul', 'bon', l.map(q => `<li><span>${q[0]}</span><b>${zahl(q[1])}</b></li>`).concat([`<li class="summe"><span>Zusammen</span><b>${zahl(preis(A.d))} ★</b></li>`])), `<p class="klein">Bezahlt wird in Sternentalern. Die gibt es nur im Jahr 3026.</p>`, el('div', 'fakt', `<p><b class="echt">${ikone('haken')}Gewicht</b>Die Tür wiegt ${zahl(g)} Kilogramm. ${R[0] === 0 ? 'Auf der Raumstation schwebt sie einfach.' : `Eine Waage auf ${AUF[w]} zeigt ${zahl(Math.round(dort(A.d, w)))} Kilogramm an.`}</p><p><b class="erdacht">${ikone('rakete')}Lieferung</b>${R[1]}. ${R[2]}</p>`)], 'bonblatt');
}
// a cheeky remark, each one once per visit
function spruch() {
    if (!A.H || A.slot || A.d.art !== 'tuer' || A.schirm !== 'werk' || Date.now() < A.spruchZeit) return; const q = SPRUECHE.find(z => !A.gesagt.includes(z[0]) && z[1](A.d, A.welt)); if (!q) return; A.gesagt.push(q[0]); A.spruchZeit = Date.now() + (T3.test ? 0 : 7000); const alt = U.querySelector('.spruch'); if (alt) alt.remove(); const e = el('div', 'spruch', `<p>${q[2]}</p>`); U.appendChild(e); sag(q[2]); setTimeout(() => { e.classList.add('weg'); setTimeout(() => e.remove(), 400); }, 5200);
}
function tuerTipp(a, b) {      // a tap opens and closes the door in the workshop
    if (A.d.art === 'fenster' || A.H.lage || A.H.malen || Math.abs(a - 960) > 260 || b < 280 || b > 920) return false;
    const h = A.H; h.ziel = h.ziel ? 0 : 1; TON.spiel(h.ziel ? 'tuerauf' : 'tuerzu'); if (h.ziel) zischen(A.d); if (h.ziel && A.d.extras.includes('klingel')) TON.spiel(A.d.klang);
    return true;
}
// air escapes at the edges when a door opens
const zischen = d => { const F = formVon(d); TON.spiel(F.auf === 'beam' ? 'beam' : 'zisch'); for (const v of [-1, 1]) streu(7, { x: 960 + v * F.k[0] * .86, y: 904 - F.k[1] * .45, by: F.k[1] * .7, w0: v > 0 ? -.6 : Math.PI - .4, w1: v > 0 ? .4 : Math.PI + .6, v0: 90, v1: 280, g: -50, r0: 9, r1: 24, m0: .4, m1: .9, c: ['#ffffff', '#dff0ff'], art: 'wolke', zug: 2 }); };
// stickers: the chosen one (A.H.kleber) is drawn live and glued back when it is dropped
let griff1 = null;
const kleberFest = () => { const q = A.H && A.H.d === A.d && A.H.kleber; if (q) { A.d.kleber = A.d.kleber.concat([q]); A.H.kleber = null; } };
function kleben(ph, a, b) {
    const u = a - 960, v = b - 904;
    if (ph === 'ab') { const auf = A.H.kleber; if (!(auf && Math.hypot(auf[1] - u, auf[2] - v) < 66 * auf[3] + 14)) { kleberFest(); const i = A.d.kleber.map(q => Math.hypot(q[1] - u, q[2] - v) < 58 * q[3] + 8).lastIndexOf(true); if (i < 0) { optionen(); geaendert(true); return false; } A.zeit.push(ganz()); A.vor = []; A.H.kleber = A.d.kleber[i]; A.d.kleber = A.d.kleber.filter((q, j) => j !== i); optionen(); } else A.zeit.push(ganz()); griff1 = [A.H.kleber[1] - u, A.H.kleber[2] - v]; A.H.haelt = 1; TON.spiel('plopp'); return true; }
    if (!griff1 || !A.H.kleber) return true; if (ph === 'zug') { const q = A.H.kleber.slice(); q[1] = Math.round(Math.max(-280, Math.min(280, u + griff1[0]))); q[2] = Math.round(Math.max(-600, Math.min(-10, v + griff1[1]))); A.H.kleber = q; } else { griff1 = null; A.H.haelt = 0; TON.spiel('klick'); geaendert(true); } return true;
}
// the design including the sticker that is being held
const ganz = () => { const d = kopie(A.d); if (A.H && A.H.kleber) d.kleber = (d.kleber || []).concat([A.H.kleber.slice()]); return d; };
let strich = null;
function malen(ph, a, b) {
    if (!A.H.malen) return false; const u = Math.round(a - 960), v = Math.round(b - 904);
    if (ph === 'ab') { A.zeit.push(kopie(A.d)); A.vor = []; strich = [A.stift.c, A.stift.b, u, v]; A.d.bild.push(strich); if (A.d.bild.length > 260) A.d.bild.shift(); }
    else if (ph === 'zug' && strich) { const n = strich.length; if (Math.hypot(strich[n - 2] - u, strich[n - 1] - v) > 7 && n < 700) strich.push(u, v); }
    else if (strich) { strich = null; geaendert(true); }
    return true;
}
const reihe = (feld, l, wert, tu, klasse = '') => el('div', 'raster ' + klasse, l.map(([k, n]) => { const an = Array.isArray(wert) ? wert.includes(k) : wert === k, b = el('button', 'opt' + (an ? ' an' : ''), [optionsbild(feld, k, A.d), `<span>${n}</span>`], () => tu(k)); b.dataset.w = k; b.setAttribute('aria-pressed', an); return b; }));
const palette = (wert, tu, l = PALETTE) => {
    const e = el('div', 'palette', l.map(c => { const b = el('button', 'fleck' + (c === wert ? ' an' : ''), null, () => { tu(c); optionen(); }); b.style.setProperty('--c', c); b.setAttribute('aria-label', 'Farbe ' + (l.indexOf(c) + 1)); return b; }));
    const f = el('label', 'fleck frei' + (l.includes(wert) ? '' : ' an'), '<input type="color" aria-label="Eigene Farbe">'), i = f.firstChild; f.style.setProperty('--c', wert); i.value = wert; let erst = true;
    i.addEventListener('input', () => { tu(i.value, true); if (!erst) A.zeit.pop(); erst = false; f.style.setProperty('--c', i.value); }); i.addEventListener('change', () => { erst = true; optionen(); }); e.appendChild(f); return e;
};
const abschnitt = t => el('h3', '', t);
// slider; one undo step per drag
const regler = (name, feld, von, bis, schritt1, text) => { const e = el('label', 'regler', `<span>${name}</span><b>${text(A.d[feld])}</b><input type="range" min="${von}" max="${bis}" step="${schritt1}" aria-label="${name}">`), i = e.lastChild; i.value = A.d[feld]; let erst = true; i.addEventListener('input', () => { const v = +i.value; if (v === A.d[feld]) return; if (erst) { setze({ [feld]: v }, true); erst = false; } else { A.d[feld] = v; geaendert(true); } e.children[1].textContent = text(v); TON.leise('klick'); }); i.addEventListener('change', () => { erst = true; spruch(); optionen(); }); return e; };
const mitOhne = (l, ohne) => l.filter(q => !ohne.includes(q[0]));
const FELDER = {
    form: (d, fe, wahl) => fe ? [wahl('form', WAHL.fform)] : [el('div', 'reglerpaar', [regler('Breite', 'br', .8, 1.25, .05, v => Math.round(v * 100) + ' cm'), regler('Höhe', 'ho', .85, 1.15, .05, v => Math.round(v * 200) + ' cm')]), wahl('form', WAHL.form), abschnitt('So geht sie auf'), wahl('oeffnung', WAHL.oeffnung)],
    anbau: (d, fe, wahl) => [abschnitt('Dach'), wahl('dach', WAHL.dach), abschnitt('Neben der Tür'), wahl('seite', WAHL.seite)],
    garten: d => [el('p', 'klein', 'Such dir bis zu vier Sachen aus. Der Leuchtweg passt immer dazu.'), reihe('aussen', WAHL.aussen, d.aussen, v => { const n = d.aussen.filter(q => q !== 'weg').length; if (!d.aussen.includes(v) && v !== 'weg' && n > 3) { hinweis('Der Vorgarten ist voll.'); TON.spiel('falsch'); return; } setze({ aussen: d.aussen.includes(v) ? d.aussen.filter(q => q !== v) : d.aussen.concat([v]) }); optionen(); })],
    rform: (d, fe, wahl) => [wahl('typ', WAHL.typ), abschnitt('Nase'), wahl('nase', WAHL.nase)],
    rfenster: (d, fe, wahl) => [wahl('rfenster', WAHL.rfenster), d.rfenster === 'band' ? null : regler(d.rfenster === 'deck' ? 'Etagen' : 'Anzahl', 'zahl', 1, d.rfenster === 'deck' ? 3 : 6, 1, v => String(d.rfenster === 'deck' ? Math.min(3, v) : v)), abschnitt('Glas'), wahl('glas', WAHL.glas)],
    flossen: (d, fe, wahl) => [wahl('flossen', WAHL.flossen)],
    antrieb: (d, fe, wahl) => [el('p', 'klein', 'Tippe auf die Rakete, dann zündet sie zur Probe.'), wahl('antrieb', WAHL.antrieb)],
    rextras: d => [reihe('rextras', WAHL.rextras, d.extras, v => { setze({ extras: d.extras.includes(v) ? d.extras.filter(q => q !== v) : d.extras.concat([v]) }); optionen(); })],
    luke: d => { const L = T3.stand.tueren.slice().reverse(), gleich = q => JSON.stringify(q) === JSON.stringify(d.luke), wahl1 = [null, ...L.map(e => e.d).filter((q, i, l) => l.findIndex(z => JSON.stringify(z) === JSON.stringify(q)) === i).slice(0, 11)]; return [el('p', 'klein', L.length ? 'Bau eine deiner eigenen Türen als Luke ein!' : 'Sobald du Türen gebaut hast, kannst du sie hier als Luke einbauen.'), el('div', 'raster', wahl1.map((q, i) => { const an = gleich(q), b = el('button', 'opt' + (an ? ' an' : ''), [lukenbild(q, d), `<span>${q ? sicher(q.text || 'Tür ' + i) : 'Einfache Luke'}</span>`], () => { setze({ luke: q ? kopie(q) : null }); optionen(); }); b.dataset.w = 'l' + i; b.setAttribute('aria-pressed', an); return b; }))]; },
    farbe: (d, fe, wahl) => [el('div', 'umschalter', (d.art === 'rakete' ? [['c', 'Rumpf'], ['ca', 'Nase, Flossen'], ['cr', 'Zierde']] : [['c', fe ? 'Innen' : 'Tür'], ['ca', fe ? 'Zierring' : 'Griff, Zier'], ['cr', 'Rahmen']]).map(([z, t]) => el('button', A.ziel === z ? 'an' : '', `<i style="background:${d[z]}"></i>${t}`, () => { A.ziel = z; TON.spiel('klick'); optionen(); }))), palette(d[A.ziel], (c, s) => setze({ [A.ziel]: c }, s)), abschnitt('Oberfläche'), wahl('finish', d.art === 'rakete' ? mitOhne(WAHL.finish, ['perle', 'nacht', 'holz']) : WAHL.finish)],
    muster: (d, fe, wahl) => [...(A.H.malen ? [el('p', 'klein', 'Male mit dem Finger direkt auf die Tür.'), palette(A.stift.c, c => { A.stift.c = c; TON.spiel('klick'); }), el('div', 'staerken', [6, 16, 34, 70].map(b => el('button', 'staerke' + (A.stift.b === b ? ' an' : ''), `<i style="width:${8 + b * .45}px;height:${8 + b * .45}px;background:${A.stift.c}"></i>`, () => { A.stift.b = b; TON.spiel('klick'); optionen(); })).concat([knopf('Alles weg', 'radier', () => setze({ bild: [] }), 'klein')])), abschnitt('Muster')] : d.muster !== 'ohne' ? [palette(d.cm, (c, s) => setze({ cm: c }, s))] : []), wahl('muster', d.art !== 'tuer' ? mitOhne(WAHL.muster, ['selbst']) : WAHL.muster)],
    kleber: d => { const q = A.H.kleber, aendere = fn => { A.zeit.push(ganz()); A.vor = []; const n = A.H.kleber.slice(); fn(n); A.H.kleber = n; TON.spiel('klick'); geaendert(true); }; d.kf = A.kf = A.kf || '#ff5f8f'; const teile = [el('p', 'klein', q ? 'Schieb den Sticker mit dem Finger, wohin du willst.' : d.kleber.length ? 'Tippe auf einen Sticker an der Tür, um ihn zu bewegen.' : 'Such dir einen Sticker aus!')]; if (q) teile.push(el('div', 'staerken', [rund('plus', 'Größer', () => aendere(n => { n[3] = Math.min(2.4, +(n[3] * 1.18).toFixed(2)); })), rund('minus', 'Kleiner', () => aendere(n => { n[3] = Math.max(.4, +(n[3] / 1.18).toFixed(2)); })), rund('dreh', 'Drehen', () => aendere(n => { n[4] = +((n[4] + .26) % 6.28).toFixed(2); })), rund('zu', 'Wegnehmen', () => { A.zeit.push(ganz()); A.vor = []; A.H.kleber = null; TON.spiel('zurueck'); geaendert(true); optionen(); }), rund('haken', 'Festkleben', () => { kleberFest(); geaendert(true); optionen(); })])); teile.push(palette(A.kf, c => { A.kf = c; if (A.H.kleber) { A.zeit.push(ganz()); A.vor = []; A.H.kleber = A.H.kleber.slice(0, 5).concat([c]); geaendert(true); } }), reihe('kleber', WAHL.kleber, q ? q[0] : null, v => { if (d.kleber.length > 23) { hinweis('Mehr Sticker passen nicht auf die Tür.'); return; } A.zeit.push(ganz()); A.vor = []; kleberFest(); A.H.kleber = [v, Math.round((Math.random() - .5) * 90), Math.round(-230 - Math.random() * 60), 1, 0, A.kf]; TON.spiel('plopp'); geaendert(true); optionen(); })); delete d.kf; return teile; },
    fenster: (d, fe, wahl) => [wahl('fenster', fe ? WAHL.fglas : WAHL.fenster), ...(['ohne', 'aquarium', 'bunt'].includes(d.fenster) ? [] : [abschnitt('Glas'), wahl('glas', WAHL.glas)])],
    griff: (d, fe, wahl) => [el('div', 'umschalter', [[-1, 'Griff links'], [1, 'Griff rechts']].map(([v, t]) => el('button', d.gs === v ? 'an' : '', t, () => { setze({ gs: v }); optionen(); }))), wahl('griff', WAHL.griff)],
    licht: (d, fe, wahl) => [d.licht !== 'ohne' ? palette(d.cl, (c, s) => setze({ cl: c }, s), ['#ffd23f', '#ff8a3d', '#ff5f8f', '#d06af0', '#7a8aff', '#7ff0ff', '#a8e05a', '#ffffff']) : null, wahl('licht', WAHL.licht)],
    schild: (d, fe, wahl) => {
        const t = el('input', 'texteingabe'); Object.assign(t, { type: 'text', maxLength: 14, placeholder: 'Name oder Nummer', value: d.text, autocomplete: 'off' }); t.setAttribute('aria-label', 'Text auf dem Schild'); let erst = true;
        t.addEventListener('input', () => { const o = { text: t.value }; if (d.schild === 'ohne' && t.value) o.schild = 'tafel'; if (erst) { setze(o, true); erst = false; } else { Object.assign(A.d, o); geaendert(true); } }); t.addEventListener('keydown', e => { if (e.key === 'Enter') t.blur(); }); t.addEventListener('change', () => { scrollTo(0, 0); optionen(); });
        return [t, wahl('schild', WAHL.schild), abschnitt('Symbol'), wahl('symbol', WAHL.symbol, 'eng'), ...(d.text ? [abschnitt('Schrift'), wahl('schrift', WAHL.schrift, 'eng')] : [])];
    },
    extras: (d, fe) => [reihe('extras', fe ? WAHL.fextras : WAHL.extras, d.extras, v => { const e = d.extras.includes(v) ? d.extras.filter(q => q !== v) : d.extras.concat([v]); setze({ extras: e }); if (v === 'klingel' && e.includes(v)) TON.spiel(d.klang); optionen(); }), ...(d.extras.includes('klingel') ? [abschnitt('Klingelton'), el('div', 'toene', WAHL.klang.map(([v, t]) => el('button', d.klang === v ? 'an' : '', t, () => { setze({ klang: v }, true); TON.spiel(v); optionen(); })))] : [])],
    plus: d => {
        const q = A.slot; return [el('p', 'klein', 'Hier trifft ein: <b>' + q.g.map(z => sturmName(z)).join(' und ') + '</b>'), reihe('plus', WAHL.plus, d.plus, v => {
            let e = d.plus.includes(v) ? d.plus.filter(z => z !== v) : d.plus.concat([v]); if (v === 'schutzschirm' && e.includes(v) && Object.keys(A.n).some(i => i !== q.id && A.n[i].plus.includes(v))) { hinweis('Der Strom reicht nur für einen Schutzschirm im Haus.'); TON.spiel('falsch'); return; }
            if (e.length > 2) { hinweis('Hier passen zwei Schutzteile hin.'); e = e.slice(1); } setze({ plus: e }); optionen();
        })];
    },
    schutz: d => {
        const S = SCHICHT[A.lage], zeichen = n => n > 0 ? '+'.repeat(Math.min(4, n)) : '−'.repeat(-n); return [el('div', 'umschalter lagen', Object.keys(LAGENNAME).map(l => el('button', A.lage === l ? 'an' : '', LAGEKURZ[l], () => { A.lage = l; TON.spiel('klick'); optionen(); }))), balken(), el('div', 'raster teile', Object.keys(S).map(v => {
            const T = S[v], b = el('button', 'opt teil' + (d.schutz[A.lage] === v ? ' an' : ''), [optionsbild(A.lage, v, d), el('span', '', `<b>${T.name}${T.echt ? '' : ' <em>3026</em>'}</b><small>${T.satz}</small><u>${Object.keys(T.e).map(a => `<i class="${T.e[a] > 0 ? 'plus' : 'minus'}">${ACHSEN[a][0]} ${zeichen(T.e[a])}</i>`).join('')}</u>`)], () => { setze({ schutz: Object.assign({}, d.schutz, { [A.lage]: v }) }); optionen(); }); b.dataset.w = v; b.setAttribute('aria-pressed', d.schutz[A.lage] === v); return b;
        }))];
    }
};
const lukenbild = (q, d) => optionsbild('luke', q, d);
const LAGEKURZ = { zarge: 'Zarge', kern: 'Kern', lage: 'Lage', schloss: 'Schloss', haut: 'Haut' };
const sturmName = g => g === 'saeure' && A.o && A.o.regen ? A.o.regen : STURM[g].name;
export function optionen(neuAuf) {
    const w = U.querySelector('.wahl'); if (!w) return; const d = A.d, k = A.bereich, oben = neuAuf ? 0 : w.scrollTop, fe = d.art === 'fenster';
    for (const b of U.querySelectorAll('.reiter')) { b.classList.toggle('an', b.dataset.k === k); if (b.dataset.k === k && neuAuf) b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
    A.H.lage = k === 'schutz' ? A.lage : null; A.H.weit = k === 'garten'; if (k !== 'kleber') kleberFest(); if (k === 'kleber' && d.art !== 'tuer') return; A.H.malen = k === 'muster' && d.muster === 'selbst' && d.art === 'tuer'; if (A.H.offen) { A.H.ziel = 0; A.H.offen = 0; } w.innerHTML = '';
    const wahl = (feld, l, klasse) => reihe(feld, l, d[feld], v => { setze({ [feld]: v }); optionen(); }, klasse); w.appendChild(el('h2', '', (bereiche().find(q => q[0] === k) || [])[1])); for (const t of FELDER[k](d, fe, wahl)) if (t) w.appendChild(t); w.scrollTop = oben;
}
// bars: what the world asks for
function balken() { return el('div', 'balken', urteil(A.d.schutz, WELTEN[A.welt].soll).liste.map(q => { const p = Math.min(1, q.ist / q.soll); return `<div class="${q.ok ? 'gut' : p >= .5 ? 'mittel' : 'schlecht'}"><span>${ACHSEN[q.achse][0]}</span><b><i style="width:${Math.round(p * 100)}%"></i></b><em>${q.ok ? ikone('haken') : ''}</em></div>`; })); }
function zettel() {      // order card below the choices
    const z = U.querySelector('.zettel'); if (!z) return; z.innerHTML = ''; const d = A.d;
    if (A.slot) { z.append(el('div', 'zk', [el('span', 'gef', A.slot.g.map(g => gefahrsymbol(g, geschuetzt(d, g)))), `<b>${A.slot.g.every(g => geschuetzt(d, g)) ? 'Gut geschützt' : 'Braucht noch Schutz'}</b>`]), knopf('Einsetzen', 'haken', einsetzen, 'haupt')); return; }
    if (d.art === 'rakete') { z.append(el('button', 'zk ortwahl', [planetbild(A.welt, 52), el('span', '', `<b>${WELTEN[A.welt].name}</b><i>Ziel ändern</i>`)], () => { TON.spiel('klick'); ortWaehlen(); }), knopf('Start!', 'rakete', () => wechsel(flug), 'haupt start')); return; }
    if (A.modus === 'auftrag') {
        const l = [['schutz', 'hält', urteil(d.schutz, WELTEN[A.welt].soll).ok], ...A.m.wuensche.map(q => [q[0], q[1], q[2](d)])];
        z.append(el('div', 'zk', [gesicht(A.wer, 52), el('div', 'chips', l.map(q => el('button', 'chip' + (q[2] ? ' ok' : ''), (q[2] ? ikone('haken') : '') + `<span>${q[1]}</span>`, () => { TON.spiel('klick'); A.bereich = { symbol: 'schild', finish: 'farbe' }[q[0]] || q[0]; optionen(true); })))]), knopf('Testen', 'spiel', testen, 'haupt')); return;
    }
    z.append(el('button', 'zk ortwahl', [planetbild(A.welt, 52), el('span', '', `<b>${WELTEN[A.welt].name}</b><i>Ort ändern</i>`)], () => { TON.spiel('klick'); ortWaehlen(); }), el('div', 'zwei', [knopf('Testen', 'spiel', testen, 'haupt'), knopf('Einbauen', 'haus', () => wechsel(() => fertig(false), farbig(A.welt)), 'zweit')]));
}
export const HAUSNAME = { kuppel: 'Kuppel', turm: 'Leuchtturm', eisdiele: 'Eisdiele', sternwarte: 'Sternwarte', muehle: 'Windmühle', schule: 'Schule', hotel: 'Hotel', uboot: 'U-Boot', glashaus: 'Gewächshaus', werkstatt: 'Werkstatt', burg: 'Burg', zelt: 'Zirkuszelt', disko: 'Tanzhalle', rakete: 'Rakete', pilz: 'Pilzhaus', buecher: 'Bücherei', modul: 'Station', kanne: 'Teekanne', schnecke: 'Schnecke' };
function ortWaehlen() { const b = A.bereich, m = A.d; wechsel(() => karte(() => { A.d = m; if (m.art === 'tuer') ortWer(); const z = A.zeit, v = A.vor; gestalten(); A.zeit = z; A.vor = v; A.bereich = b; optionen(true); geaendert(true); }, m.art === 'rakete')); }

// ---------- star map ----------
export function karte(zurueck, nurWelt) {
    if (!zurueck) { A.welt = LISTE.includes(A.freiWelt) ? A.freiWelt : 'mond'; A.bau = A.freiBau || 'kuppel'; } const n = {}; for (const e of T3.stand.tueren) n[e.welt] = (n[e.welt] || 0) + 1;
    const S1 = kartenSzene({ wahl: A.welt, zahl: n, rakete: neuR(T3.stand.rakete), tipp: w => waehle(w) }), wahl = el('div', 'wahl'), pult = rand(el('aside', 'pult karte1', [wahl, el('div', 'zettel', knopf(zurueck ? 'Fertig' : 'Hier bauen', 'haken', () => zurueck ? wechsel(zurueck, farbig(A.welt)) : wechsel(() => { A.d = A.d && A.d.art === 'tuer' && !A.d.plus.length ? A.d : null; frei(); }, farbig(A.welt)), 'haupt'))]), 'r');
    const raster = (l, an, tu) => el('div', 'raster welten', l.map(([k, bild1, t]) => { const b = el('button', 'opt' + (k === an ? ' an' : ''), [bild1(), `<span>${t}</span>`], () => { TON.spiel('schnapp'); tu(k); }); b.dataset.w = k; return b; }));
    const waehle = w => { A.welt = A.freiWelt = w; S1.setze(w); TON.spiel('wusch'); zeichne(true); T3.stimme.stop(); }, zeichne = oben => { const y = wahl.scrollTop, W = WELTEN[A.welt], R = REISE[A.welt], da = T3.stand.tueren.filter(e => e.welt === A.welt).slice(-6).reverse(); wahl.innerHTML = ''; wahl.append(el('div', 'weltkopf', [`<div><h2>${W.name}</h2><p class="klein">${W.unter}</p></div>`, rund('ton', 'Vorlesen', () => liesWelt(A.welt))]), raster(LISTE.map(w => [w, () => planetbild(w, 84), WELTEN[w].name.replace('Planet ', '')]), A.welt, waehle), faktum(A.welt), el('div', 'fakt', `<p><b class="echt">${ikone('rakete')}Reise</b>${R[2]}</p>${R[0] ? `<p><b class="echt">${ikone('haken')}Waage</b>Was auf der Erde 100 Kilogramm wiegt, zeigt hier ${W.erfunden ? 'vielleicht ' : ''}${Math.round(R[0] * 100)} Kilogramm an.</p>` : `<p><b class="echt">${ikone('haken')}Waage</b>Hier schwebt alles. Eine Waage zeigt nichts an.</p>`}`)); if (!nurWelt) wahl.append(abschnitt('Welches Haus?'), raster(BAUTEN_LISTE.map(q => [q[0], () => baubild(q[0], 84), HAUSNAME[q[0]]]), A.bau, k => { A.bau = A.freiBau = k; zeichne(); })); if (da.length && !zurueck) wahl.append(abschnitt('Deine Türen hier'), el('div', 'raster', da.map(e => { const c = document.createElement('canvas'); SZ.foto(c, Object.assign({}, e, { d: neu(e.d) }), 200, 150); return el('button', 'opt', [c, `<span>${sicher(e.d.text || HAUSNAME[e.bau])}</span>`], () => wechsel(() => besuch(e), farbig(e.welt))); }))); wahl.scrollTop = oben ? 0 : y; };
    buehne(S1, 'titel'); schirm('karte', el('div', 'oben', [rund('zurueck', 'Zurück', () => zurueck ? wechsel(zurueck, farbig(A.welt)) : wechsel(titel))]), pult); zeichne(true); raender(); sag(FLUG.karte, { vorrang: true }); nutze('schirm', 'karte');
}

// ---------- rocket yard ----------
export function werft() { A.modus = 'rakete'; A.m = null; A.slot = null; A.o = null; A.d = neuR(T3.stand.rakete || { luke: T3.stand.tueren.length ? kopie(T3.stand.tueren[T3.stand.tueren.length - 1].d) : null }); A.welt = LISTE.includes(A.freiWelt) ? A.freiWelt : 'mars'; A.zeit = []; A.vor = []; A.bereich = 'rform'; gestalten(); if (!T3.stand.fluege) sag(FLUG.bau, { vorrang: true }); }
export function flug() {
    const d = kopie(A.d), w = A.welt, satz = el('div', 'untertitel'), hoch1 = el('div', 'flughoehe', '<b>0</b><i>Kilometer</i>'), st = el('div', 'flugsterne', '<b>0</b> ★'); let n = 0;
    const S1 = startSzene({ d, welt: w, zahl: q => sag(FLUG.zahl[q], { vorrang: true }), hoehe: k => { hoch1.firstChild.textContent = zahl(Math.floor(k)); }, marke: t => { satz.textContent = t; sag(t, { vorrang: true }); clearTimeout(A.markeUhr); A.markeUhr = setTimeout(() => { if (satz.textContent === t) satz.textContent = ''; }, 3600); }, sterne: q => { n = q; st.firstChild.textContent = q; }, fertig: () => { if (A.schirm === 'flug') wechsel(() => landung(d, w, n), farbig(w)); } });
    buehne(S1, 'titel'); TON.sturm('wind'); satz.textContent = 'Zieh die Rakete nach links und rechts!'; schirm('flug', el('div', 'flugtafel', [hoch1, st]), satz, el('div', 'ecke', rund('ueber', 'Schneller', () => S1.spring()))); nutze('schirm', 'flug');
}
function landung(d, w, n) {
    T3.stand.fluege = (T3.stand.fluege || 0) + 1; T3.stand.staub = (T3.stand.staub || 0) + n; T3.sichere(); nutze('flug', w, 'gelandet'); const S1 = landeSzene({ d, welt: w, fertig: () => { if (A.schirm !== 'landung') return; sag(aus(FLUG.gelandet), { vorrang: true }); U.append(el('div', 'preis', [`<h2>Gelandet!</h2><p class="klein">${WELTEN[w].name} · ${n} ${n === 1 ? 'Stern' : 'Sterne'} gesammelt</p>`]), el('div', 'unten', [rund('foto', 'Foto speichern', () => fotoSpeichern(null, B.cv, 'rakete')), knopf('Umbauen', 'stift', () => wechsel(werft), 'zweit'), knopf('Hier eine Tür bauen', 'tuer', () => { A.freiWelt = w; A.d = null; wechsel(frei, farbig(w)); }, 'zweit'), knopf('Neues Ziel', 'rakete', () => { werft(); ortWaehlen(); }, 'haupt')])); raender(); } });
    buehne(S1, w); schirm('landung', el('div', 'ecke', [rund('haus', 'Zum Startbild', () => wechsel(titel))])); nutze('schirm', 'landung');
}

// ---------- test ----------
export function testen() { TON.starte(); kleberFest(); wechsel(pruefung, farbig(A.welt)); }
function pruefung() {
    const liste = el('div', 'proben'), satz = el('div', 'untertitel');
    const S = SZ.pruefSzene({ d: kopie(A.d), welt: A.welt, bau: A.bau, wer: A.wer, symbol: A.symbol, soll: WELTEN[A.welt].soll, stand: l => { liste.innerHTML = l.map(q => `<span class="z${q.z}" style="--c:${ACHSEN[q.achse][1]}">${q.z === 2 ? ikone('haken') : q.z === 3 ? ikone('zu') : ''}${ACHSEN[q.achse][0]}</span>`).join(''); }, ansage: a => { satz.textContent = ANSAGE[a]; sag(ANSAGE[a], { vorrang: true }); }, fertig: (ok, achse, panne) => { if (A.schirm !== 'pruefung') return; satz.textContent = ''; ok ? wechsel(() => fertig(true), farbig(A.welt)) : daneben(achse, panne); } });
    buehne(S, A.welt); schirm('pruefung', liste, satz, el('div', 'ecke', rund('ueber', 'Schneller', () => S.spring()))); nutze('schirm', 'test');
}
function daneben(achse, panne) {
    const key = A.welt + '-' + achse, neuK = !T3.stand.karten[key], t = tipp(A.d.schutz, WELTEN[A.welt].soll), T = t && SCHICHT[t.n][t.k], satz = PANNENSATZ[panne]; T3.stand.karten[key] = (T3.stand.karten[key] || 0) + 1; T3.sichere(); A.schirm = 'daneben'; sag(satz, { vorrang: true }); nutze('welt', A.welt, 'Panne ' + ACHSEN[achse][0]); if (neuK) { nutze('karte', key, 'gefunden'); setTimeout(() => TON.spiel('stern'), 500); }
    U.appendChild(el('div', 'urteil', [el('div', 'fundkarte' + (neuK ? ' neu' : ''), [kartenbild(A.welt, achse, true, A.d), `<b>${KARTEN[key] || 'Verrückte Tür'}</b>${neuK ? '<i>Neu im Album!</i>' : ''}`]), el('div', 'utext', [`<h2>Hoppla!</h2><p>${satz}</p>`, T ? el('p', 'tipp', [optionsbild(t.n, t.k, A.d), `<span>Tipp: <b>${T.name}</b> beim Teil „${LAGENNAME[t.n]}“ hilft.</span>`]) : null,
        el('div', 'zwei', [knopf('Verbessern', 'stift', () => { A.bereich = 'schutz'; if (t) A.lage = t.n; wechsel(gestalten, farbig(A.welt)); }, 'haupt'), knopf('Noch mal', 'undo', () => wechsel(pruefung, farbig(A.welt)), 'zweit')]), A.modus === 'frei' ? knopf('Trotzdem einbauen', 'haus', () => wechsel(() => fertig(false), farbig(A.welt)), 'klein') : null])]));
}

// ---------- delivered ----------
export function fertig(geprueft) {
    kleberFest();
    const d = kopie(A.d), o = { d, welt: A.welt, bau: A.bau, wer: A.wer, symbol: A.symbol }, au = A.modus === 'auftrag'; buehne(SZ.fertigSzene(o), A.welt); let n = 0, w = [];
    if (au) { w = A.m.wuensche.map(q => q[2](d)); n = 1 + w.filter(Boolean).length; const ort1 = A.m.tag ? T3.stand.tage : T3.stand.sterne, key = A.m.tag || A.m.id; ort1[key] = Math.max(ort1[key] || 0, n); nutze('auftrag', A.m.id, n + ' Sterne'); } else nutze('welt', A.welt, geprueft ? 'bestanden' : 'eingebaut');
    T3.stand.tueren.push({ d, welt: A.welt, bau: A.bau, wer: A.wer, symbol: A.symbol, m: au ? A.m.id : null, s: n, z: Date.now() }); if (T3.stand.tueren.length > 160) T3.stand.tueren.shift(); T3.stand.gebaut++; T3.sichere(); konfetti(140);
    const i = au ? MISSIONEN.indexOf(A.m) : -1, weiter = au && i < 0 ? MISSIONEN.find(q => !T3.stand.sterne[q.id]) || MISSIONEN[0] : au ? (MISSIONEN.slice(i + 1).concat(MISSIONEN).find(q => !T3.stand.sterne[q.id]) || MISSIONEN[(i + 1) % MISSIONEN.length]) : null, alle = au && !T3.stand.alle && MISSIONEN.every(q => T3.stand.sterne[q.id]);
    const liste = au ? el('ul', 'wuensche', [['', 'hält', 1], ...A.m.wuensche.map((q, j) => ['', q[1], w[j]])].map(q => `<li class="${q[2] ? 'ok' : 'nein'}">${ikone(q[2] ? 'haken' : 'zu')}<span>${q[1]}</span></li>`)) : null;
    schirm('fertig', el('div', 'preis', [`<h2>${geprueft ? 'Fertig eingebaut!' : 'Eingebaut!'}</h2>`, n ? sterne(n) : null, liste]), el('div', 'unten', [rund('foto', 'Foto speichern', () => fotoSpeichern(o)), rund('pass', 'Türpass', () => passZeigen(o, geprueft)), rund('link', 'Tür verschicken', () => verschicken(o)), knopf('Ändern', 'stift', () => wechsel(gestalten, farbig(A.welt)), 'zweit'), knopf(au ? 'Nächster Auftrag' : 'Nächste Tür', 'weiter', () => { if (au) wechsel(() => auftrag(weiter), farbig(weiter.welt)); else { A.d = SZ.wuerfel(neu({})); neuDran(); wechsel(gestalten); } }, 'haupt')]), el('div', 'ecke', rund('haus', 'Zum Startbild', () => wechsel(titel))));
    for (let k = 0; k < n; k++) setTimeout(() => { if (A.schirm === 'fertig') TON.spiel('stern'); }, 700 + k * 420);
    setTimeout(() => { if (A.schirm !== 'fertig') return; sag(alle ? 'Alle Aufträge geschafft! Du bist der beste Türenbauer der Galaxis!' : geprueft ? aus(LOB) : aus(DANK), { vorrang: true }); if (alle) { T3.stand.alle = 1; T3.sichere(); hinweis(`Alle ${MISSIONEN.length} Aufträge geschafft!`); konfetti(200); } }, 600); if (geprueft && au && !alle) setTimeout(() => { if (A.schirm === 'fertig') sag(aus(DANK)); }, 2400); nutze('schirm', 'fertig');
}
function passZeigen(o, geprueft) { TON.spiel('stempel'); const c = document.createElement('canvas'); tuerpass(c, Object.assign({ nr: T3.stand.gebaut || 1, geprueft: geprueft && urteil(o.d.schutz, WELTEN[o.welt].soll).ok, m: MISSIONEN.find(q => q.id === o.m) || (A.modus === 'auftrag' ? A.m : null) }, o)); c.className = 'pass'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Türpass'); blatt([c, knopf('Pass speichern', 'foto', () => fotoSpeichern(null, c, 'pass'), 'haupt')], 'breit passblatt'); }
export async function fotoSpeichern(o, cv, art = 'tuer') {
    const datei = { tuer: 'tuer-3026', pass: 'tuerpass-3026', rakete: 'rakete-3026' }[art] + '.png';
    TON.spiel('foto'); blitz(.5); const c = cv || SZ.foto(document.createElement('canvas'), o, 1920, 1080), bl = await new Promise(r => c.toBlob(r, 'image/png')); T3.fotos = (T3.fotos || 0) + (bl && bl.size > 9999 ? 1 : 0); nutze('foto', art, 'gespeichert'); if (T3.test) return;
    try { const f = new File([bl], datei, { type: 'image/png' }); if (navigator.canShare && navigator.canShare({ files: [f] }) && matchMedia('(pointer: coarse)').matches) { await navigator.share({ files: [f] }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(bl); a.download = datei; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); hinweis('Bild gespeichert');
}

// ---------- whole building ----------
export function plan(o) {
    if (A.o !== o) { A.o = o; A.n = {}; A.kaputt = {}; A.letzte = null; const s = T3.stand.objekte[o.id]; if (s && s.n) for (const q of o.oeffnungen) if (s.n[q.id]) A.n[q.id] = neu(s.n[q.id]); }
    A.modus = 'objekt'; A.slot = null; A.m = null; const w = WELTEN[o.welt]; buehne(planSzene(o, { n: A.n, kaputt: A.kaputt }, q => { if (wischtGerade()) return; TON.spiel('schnapp'); oeffnung(q); }), o.welt);
    const b = bilanz(o, A.n), z = l => l.filter(q => A.n[q.id]).length, zeile = (n, art) => { const l = o.oeffnungen.filter(q => q.art === art); return `<div class="zaehl"><span>${n}</span><b>${z(l)} / ${l.length}</b><p>${l.map(q => `<i class="${A.n[q.id] ? 'an' : ''}"></i>`).join('')}</p></div>`; }, da = z(o.oeffnungen);
    const gefahren = o.sturm.map(g => { const l = o.oeffnungen.filter(q => q.g.includes(g)), k = l.filter(q => A.n[q.id] && geschuetzt(A.n[q.id], g)).length; return el('li', k === l.length ? 'ok' : '', [gefahrsymbol(g, k === l.length ? true : undefined), `<span>${sturmName(g)}</span><b>${k} / ${l.length}</b>`]); });
    const wuerfeln = () => { for (const q of o.oeffnungen) if (!A.n[q.id]) A.n[q.id] = SZ.wuerfel(neu({ art: q.art, form: 'rund', fenster: 'klar' }), true); TON.spiel('wuerfel'); merkeObjekt(); plan(o); };
    schirm('plan', el('div', 'oben', [rund('zurueck', 'Zurück', () => { A.o = null; wechsel(objekte); }), rund('info', 'Über diese Welt', () => { liesWelt(o.welt); blatt([`<h2>${w.name}</h2><p>${w.unter}</p>`, faktum(o.welt), '<h3>Was hilft wogegen?</h3><p class="klein">Klappladen gegen Meteoriten, Abperlschicht gegen Regen, Hitzespiegel gegen Hitze, Federn gegen Beben, Druckring gegen Druck. Der Schutzschirm hilft gegen Meteoriten und Regen, aber es gibt nur einen im Haus.</p>'], '', () => T3.stimme.stop()); })]),
        rand(el('aside', 'pult planung', [`<h2>${o.name}</h2><p class="klein">${o.satz}</p>${zeile('Türen', 'tuer')}${zeile('Fenster', 'fenster')}`, el('ul', 'gefahren', gefahren), el('div', 'zwei', [da ? knopf('Stil für alle', 'kopieren', stilAlle, 'zweit') : null, b.offen ? knopf(da ? 'Rest würfeln' : 'Alles würfeln', 'wuerfel', wuerfeln, 'zweit') : null]), knopf('Sturm starten', 'blitz', () => { if (bilanz(o, A.n).offen) { hinweis('Erst alle leeren Stellen füllen.'); TON.spiel('falsch'); return; } wechsel(sturm, farbig(o.welt)); }, 'haupt sturm' + (b.offen ? ' matt' : ''))]), 'r'));
    if (!da) sag('Tippe auf eine leere Stelle. Dort kommt eine Tür oder ein Fenster hin.', { vorrang: true }); nutze('schirm', 'plan');
}
const merkeObjekt = () => { const s = T3.stand.objekte[A.o.id] = T3.stand.objekte[A.o.id] || { sterne: 0 }; s.n = kopie(A.n); T3.sichere(); };
function stilAlle() {
    const l = A.o.oeffnungen.filter(q => A.n[q.id]), v = A.n[(l.find(q => q.id === A.letzte) || l[0]).id]; for (const q of A.o.oeffnungen) { const d = A.n[q.id] = A.n[q.id] || neu({ art: q.art, form: q.art === 'fenster' ? 'rund' : 'bogen', fenster: q.art === 'fenster' ? 'kreuz' : 'rund' }); for (const k of ['c', 'ca', 'cr', 'finish', 'cm', 'licht', 'cl']) d[k] = v[k]; d.muster = v.muster === 'selbst' ? 'ohne' : v.muster; }
    TON.spiel('richtig'); merkeObjekt(); hinweis('Farbe, Muster und Licht übertragen'); plan(A.o);
}
function oeffnung(q) {
    A.slot = q; const v = A.n[A.letzte] || Object.values(A.n)[0], stil = v ? { c: v.c, ca: v.ca, cr: v.cr, finish: v.finish, muster: v.muster === 'selbst' ? 'ohne' : v.muster, cm: v.cm, licht: v.licht, cl: v.cl } : { c: aus(['#5b5cf0', '#17b8a6', '#ff8a3d', '#ff5f8f']) };
    A.d = A.n[q.id] ? neu(A.n[q.id]) : neu(Object.assign(stil, { art: q.art, form: q.art === 'fenster' ? 'rund' : 'bogen', fenster: q.art === 'fenster' ? 'kreuz' : 'rund' })); neuDran(); if (A.kaputt[q.id]) A.bereich = 'plus'; wechsel(gestalten, farbig(A.o.welt));
}
function einsetzen() { kleberFest(); const q = A.slot; A.n[q.id] = kopie(A.d); A.letzte = q.id; delete A.kaputt[q.id]; merkeObjekt(); TON.spiel('tuerzu'); wechsel(() => { plan(A.o); puff(q.x, q.y - (q.art === 'tuer' ? 200 * q.s : 0), 16); }, farbig(A.o.welt)); }
function sturm() {
    const o = A.o, satz = el('div', 'untertitel'), n = kopie(A.n);
    const S = sturmSzene(o, n, {
        ansage: g => { const t = g === 'saeure' && o.regen ? 'Methanregen! Tropft da etwas?' : STURM[g].satz; satz.textContent = t; sag(t, { vorrang: true }); }, fertig: k => {
            if (A.schirm !== 'sturm') return; satz.textContent = ''; const zahl = Object.keys(k).length;
            if (zahl) { A.kaputt = k; nutze('objekt', o.id, 'Sturm verloren'); const t = zahl === 1 ? 'Fast! Eine Stelle braucht besseren Schutz.' : 'Oje! Einige Stellen brauchen besseren Schutz.'; sag(t, { vorrang: true }); U.appendChild(el('div', 'urteil schmal', el('div', 'utext', [`<h2>${zahl === 1 ? 'Fast geschafft!' : 'Hoppla!'}</h2><p>${t}</p>`, knopf('Reparieren', 'stift', () => wechsel(() => plan(o), farbig(o.welt)), 'haupt')]))); return; }
            const b = bilanz(o, n), s = 1 + (b.guss ? 1 : 0) + (b.besonders ? 1 : 0), e = T3.stand.objekte[o.id] = T3.stand.objekte[o.id] || {}, li = (ok, t) => `<li class="${ok ? 'ok' : 'nein'}">${ikone(ok ? 'haken' : 'zu')}<span>${t}</span></li>`; e.sterne = Math.max(e.sterne || 0, s); T3.stand.gebaut += o.oeffnungen.length; T3.sichere(); nutze('objekt', o.id, s + ' Sterne');
            U.append(el('div', 'preis', [`<h2>Der Sturm ist vorbei!</h2>`, sterne(s), `<ul class="wuensche">${li(1, 'alles heil geblieben')}${li(b.guss, 'aus einem Guss')}${li(b.besonders, 'überall Licht oder Extras')}</ul>`]), el('div', 'unten', [rund('foto', 'Foto speichern', () => fotoSpeichern(null, B.cv)), knopf('Ändern', 'stift', () => wechsel(() => plan(o), farbig(o.welt)), 'zweit'), knopf('Nächstes Haus', 'weiter', () => { A.o = null; wechsel(objekte); }, 'haupt')]));
            for (let i = 0; i < s; i++) setTimeout(() => TON.spiel('stern'), 500 + i * 420); sag('Geschafft! Das ganze Haus steht noch. Und wie schön es leuchtet!', { vorrang: true });
        }
    }); buehne(S, o.welt); schirm('sturm', satz, el('div', 'ecke', rund('ueber', 'Schneller', () => S.spring()))); nutze('schirm', 'sturm');
}

// ---------- album ----------
export function album(seite = 'tueren') {
    buehne(SZ.sternSzene(['#2a1250', '#7a2f8a', '#ff8a7a']), 'titel'); const L = T3.stand.tueren, K = Object.keys(KARTEN), da = K.filter(k => T3.stand.karten[k]).length, auf = [], l = el('div', 'liste ' + (seite === 'tueren' ? 'bilder' : 'sammel'));
    const um = el('div', 'umschalter gross', [['tueren', `Meine Türen (${L.length})`], ['karten', `Verrückte Türen (${da} von ${K.length})`]].map(([k, t]) => el('button', k === seite ? 'an' : '', t, () => { TON.spiel('klick'); album(k); })));
    if (seite === 'tueren') { if (!L.length) l.appendChild(el('p', 'leer', 'Noch keine Tür eingebaut. Die erste kommt hierher.')); L.slice().reverse().forEach(e => { const c = document.createElement('canvas'); auf.push(() => SZ.foto(c, Object.assign({}, e, { d: neu(e.d) }), 300, 220)); l.appendChild(el('button', 'bildk', [c, `<span>${sicher(e.d.text || WELTEN[e.welt].name)}</span>`], () => { TON.spiel('schnapp'); wechsel(() => besuch(e), farbig(e.welt)); })); }); }
    else for (const k of K) { const [w, a] = k.split('-'), h = T3.stand.karten[k], e = el('div', 'sk' + (h ? '' : ' zu'), `<b>${h ? KARTEN[k] : '?'}</b><i>${WELTEN[w].name}</i>`); auf.push(() => e.prepend(kartenbild(w, a, !!h, SZ.look(k.length * 3 + a.length)))); l.appendChild(e); }
    schirm('liste', kopf('Album', '', () => wechsel(titel), L.length > 1 ? knopf('Türenstraße', 'gehen', () => wechsel(strasse), 'zweit') : null), um, l); const mal = () => { if (!l.isConnected || !auf.length) return; const t = performance.now(); while (auf.length && performance.now() - t < 24) { try { auf.shift()(); } catch (e) { T3.fehler(e); } } setTimeout(mal, 16); }; mal(); nutze('schirm', 'album');
}
function besuch(e) {
    const o = Object.assign({}, e, { d: neu(e.d) }), m = MISSIONEN.find(q => q.id === e.m); buehne(SZ.fertigSzene(o), e.welt);
    schirm('fertig', el('div', 'preis', `<h2>${e.gast ? 'Eine Tür für dich!' : sicher(e.d.text || (m ? m.name : WELTEN[e.welt].name))}</h2>${e.s ? sterne(e.s) : ''}`), el('div', 'unten', [rund('foto', 'Foto speichern', () => fotoSpeichern(o)), rund('pass', 'Türpass', () => passZeigen(Object.assign({ nr: T3.stand.tueren.indexOf(e) + 1 }, o), true)), rund('link', 'Tür verschicken', () => verschicken(o)), knopf('Weiterbauen', 'stift', () => { A.d = neu(e.d); A.freiWelt = e.welt; A.freiBau = e.bau; wechsel(frei, farbig(e.welt)); }, 'haupt')]), el('div', 'ecke', rund('zurueck', 'Zurück', () => wechsel(() => e.gast ? titel() : album()))));
}
// a door as a link: only what differs from the standard door, nothing leaves the device by itself
export const packe = o => { const d = { }, v = neu({}); for (const k in o.d) if (k !== 'art' && k !== 'plus' && JSON.stringify(o.d[k]) !== JSON.stringify(v[k])) d[k] = o.d[k]; if (d.bild && JSON.stringify(d.bild).length > 6000) { delete d.bild; delete d.muster; } return btoa(unescape(encodeURIComponent(JSON.stringify({ d, w: o.welt, b: o.bau, k: o.wer })))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
// a link may come from anybody: only known values pass
export function entpacke(t) {
    let q; try { q = JSON.parse(decodeURIComponent(escape(atob(t.replace(/-/g, '+').replace(/_/g, '/'))))); } catch (e) { return null; } if (!q || typeof q !== 'object' || typeof q.d !== 'object' || !q.d) return null; const s = q.d, d = neu({}), farbe = c => typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c), zahl1 = (n, a, b) => typeof n === 'number' && n >= a && n <= b, aus1 = (k, l) => { if (l.some(z => z[0] === s[k])) d[k] = s[k]; };
    for (const k of ['c', 'ca', 'cr', 'cm', 'cl']) if (farbe(s[k])) d[k] = s[k]; for (const k of ['form', 'finish', 'muster', 'fenster', 'griff', 'licht', 'schild', 'schrift', 'symbol', 'klang', 'glas', 'dach', 'seite', 'oeffnung']) aus1(k, WAHL[k]); if (zahl1(s.br, .8, 1.25)) d.br = s.br; if (zahl1(s.ho, .85, 1.15)) d.ho = s.ho; if (s.gs === -1) d.gs = -1; if (Array.isArray(s.aussen)) d.aussen = s.aussen.filter((z, i, l) => WAHL.aussen.some(y => y[0] === z) && l.indexOf(z) === i).slice(0, 5); if (typeof s.text === 'string') d.text = s.text.slice(0, 14); if (Array.isArray(s.extras) && s.extras.includes('vordach') && d.dach === 'ohne') d.dach = 'markise'; if (Array.isArray(s.extras)) d.extras = WAHL.extras.map(z => z[0]).filter(z => s.extras.includes(z)); if (s.schutz) for (const k in SCHICHT) if (typeof s.schutz[k] === 'string' && Object.keys(SCHICHT[k]).includes(s.schutz[k])) d.schutz[k] = s.schutz[k];
    if (Array.isArray(s.kleber)) d.kleber = s.kleber.slice(0, 24).filter(z => Array.isArray(z) && WAHL.kleber.some(y => y[0] === z[0]) && zahl1(z[1], -300, 300) && zahl1(z[2], -620, 20) && zahl1(z[3], .2, 3) && zahl1(z[4], -7, 7) && farbe(z[5])); if (Array.isArray(s.bild)) d.bild = s.bild.slice(0, 260).filter(z => Array.isArray(z) && farbe(z[0]) && zahl1(z[1], 1, 90) && z.length < 720 && z.slice(2).every(y => zahl1(y, -900, 900)));
    return { d, welt: LISTE.includes(q.w) ? q.w : 'mond', bau: BAUTEN_LISTE.some(z => z[0] === q.b) ? q.b : 'kuppel', wer: TAGWER.includes(q.k) ? q.k : 'maus' };
}
export async function verschicken(o) { const u = location.origin + location.pathname + '#t=' + packe(o); T3.link = u; nutze('foto', 'link', 'verschickt'); if (T3.test) return; try { if (navigator.share && matchMedia('(pointer: coarse)').matches) { await navigator.share({ title: 'Tür 3026', text: 'Schau mal, meine Tür!', url: u }); return; } } catch (e) { if (e && e.name === 'AbortError') return; } try { await navigator.clipboard.writeText(u); hinweis('Link kopiert. Jetzt kannst du ihn verschicken.'); } catch (e) { blatt([`<h2>Link zu deiner Tür</h2><p class="klein">Kopiere diesen Link:</p>`, Object.assign(el('input', 'texteingabe'), { value: u, readOnly: true })]); } }
export function strasse() { const L = T3.stand.tueren.slice().reverse().slice(0, 40); buehne(SZ.strasseSzene(L), 'titel'); schirm('strasse', el('div', 'oben', [rund('zurueck', 'Zurück', () => wechsel(() => album()))]), el('div', 'untertitel', 'Zieh mit dem Finger. Tippe auf eine Tür.')); setTimeout(() => { const u = U.querySelector('.untertitel'); if (u && A.schirm === 'strasse') u.textContent = ''; }, 5000); nutze('schirm', 'strasse'); }

// ---------- settings ----------
export function einstellungen() {
    const E = T3.einst, g = blatt(null), zeile = (n, k, tu) => { const b = el('button', 'schalter' + (E[k] ? ' an' : ''), `<span>${n}</span><i></i>`, () => { E[k] = !E[k]; T3.sichereEinst(); TON.pegel(); if (tu) tu(); TON.spiel('klick'); b.classList.toggle('an', E[k]); b.setAttribute('aria-pressed', E[k]); }); b.setAttribute('aria-pressed', E[k]); return b; };
    const q = el('div', 'umschalter', [['auto', 'Auto'], ['0', 'Hoch'], ['1', 'Mittel'], ['2', 'Sparsam']].map(([k, n]) => { const b = el('button', E.guete === k ? 'an' : '', n, () => { E.guete = k; T3.sichereEinst(); B.stufe = k === 'auto' ? 0 : +k; groesse(); TON.spiel('klick'); for (const c of q.children) c.classList.toggle('an', c === b); }); return b; })); let sich = 0;
    const weg = knopf('Alles löschen', 'zu', () => { const s = weg.querySelector('span'); if (!sich) { sich = 1; s.textContent = 'Wirklich löschen?'; setTimeout(() => { sich = 0; s.textContent = 'Alles löschen'; }, 4000); return; } T3.stand = { v: 1, sterne: {}, karten: {}, tueren: [], objekte: {}, werk: null, gebaut: 0, tage: {}, rakete: null, fluege: 0, staub: 0 }; T3.sichere(); A.d = null; A.freiWelt = null; titel(); hinweis('Alles gelöscht'); }, 'klein');
    g.b.append(el('h2', '', 'Einstellungen'), zeile('Geräusche', 'klang'), zeile('Musik', 'musik'), zeile('Stimme', 'stimme', () => { if (!E.stimme) T3.stimme.stop(); }), el('h3', '', 'Bildqualität'), q, el('div', 'zwei', [knopf('Nutzung ansehen', 'album', () => { if (window.NUTZUNG) NUTZUNG.ansicht(); }, 'klein'), weg]), el('p', 'klein', `Fassung ${T3.VERSION}. Schon ${T3.stand.gebaut} Türen und Fenster eingebaut, ${T3.stand.fluege || 0} Raketenflüge. Alles bleibt auf diesem Gerät. Schrift: Nunito (OFL). Stimme: vom Computer erzeugt (Supertonic).`));
}

// ---------- fingers on the picture ----------
function finger(cv) {
    let ab = null; const auf = (ph, e) => { const s = B.szene, [a, b] = ort(e.clientX, e.clientY); return s && s.zieh ? s.zieh(ph, a, b) : false; };
    cv.addEventListener('pointerdown', e => { TON.starte(); if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); if (ab) return; ab = { id: e.pointerId, x: e.clientX, y: e.clientY }; try { cv.setPointerCapture(e.pointerId); } catch (q) { /* made by a test */ } ab.zieht = auf('ab', e); e.preventDefault(); });
    cv.addEventListener('pointermove', e => { if (!ab || ab.id !== e.pointerId || !ab.zieht) return; const l = e.getCoalescedEvents ? e.getCoalescedEvents() : []; for (const q of l.length ? l : [e]) auf('zug', q); });
    cv.addEventListener('pointerup', e => { if (!ab || ab.id !== e.pointerId) return; const s = B.szene, [a, b] = ort(e.clientX, e.clientY); if (ab.zieht) auf('hoch', e); else if (Math.hypot(e.clientX - ab.x, e.clientY - ab.y) < 16 && !wischtGerade() && !(s.tipp && s.tipp(a, b))) streu(5, { x: a, y: b, v0: 40, v1: 200, g: 200, art: 'stern', r0: 4, r1: 8, m0: .4, m1: .7 }); ab = null; });
    cv.addEventListener('pointercancel', e => { if (ab && ab.zieht) auf('hoch', e); ab = null; });
    for (const n of ['contextmenu', 'gesturestart', 'dblclick']) document.addEventListener(n, e => e.preventDefault()); document.addEventListener('visibilitychange', () => { TON.ruhe(document.hidden); if (document.hidden) T3.stimme.stop(); }); addEventListener('resize', () => { raender(); setTimeout(raender, 80); });
    addEventListener('keydown', e => { if (e.key === 'Escape') { const h = U.querySelector('.huelle .schliess') || U.querySelector('.kopf .rk, .oben .rk'); if (h) h.click(); } if ((e.ctrlKey || e.metaKey) && A.schirm === 'werk' && e.target.tagName !== 'INPUT') { if (e.key === 'z') schritt(A.zeit, A.vor); if (e.key === 'y') schritt(A.vor, A.zeit); } });
}
export const ruhig = () => ['titel', 'liste', 'karte'].includes(A.schirm) && !U.querySelector('.huelle');
Object.assign(T3, { neuR, A, B, TON, SZ, packe, entpacke, verschicken, strasse, besuch, karte, werft, flug, landung, ruetteln, setze, optionen, titel, auftraege, auftrag, objekte, frei, gestalten, testen, fertig, plan, album, einstellungen, sturm, einsetzen, oeffnung, MISSIONEN, OBJEKTE, WELTEN, LISTE, STURM, bild, neu, ruhig });

(async () => {
    try { await Promise.race([Promise.all(['800', '900'].map(g => document.fonts.load(g + ' 30px "Nunito Variable"'))), new Promise(r => setTimeout(r, 1500))]); } catch (e) { /* system font */ }
    const cv = document.getElementById('buehne'); B.cv = cv; finger(cv); titel(); { const h = location.hash.match(/^#t=([\w-]+)$/), g = h && entpacke(h[1]); if (h) history.replaceState(null, '', location.pathname + location.search); if (g) besuch(Object.assign(g, { gast: 1 })); } groesse(); raender(); start(cv);
    if (window.FRISCH) { const zeigen = () => A.schirm === 'titel'; FRISCH.start({ version: T3.VERSION, ruhig, zeigen }); addEventListener('t3-schirm', () => { const s = document.getElementById('frisch'); if (s) s.style.display = zeigen() ? '' : 'none'; }); }
    if (T3.test && T3.frage.get('testname')) { const s = document.createElement('script'); s.type = 'module'; s.src = 'tests/t-' + T3.frage.get('testname').replace(/[^a-z0-9]/g, '') + '.js'; document.body.appendChild(s); }
})();
