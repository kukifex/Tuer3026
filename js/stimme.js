/* Tuer 3026 - stimme.js: the speaker. Every sentence is a ready-made clip (stimme/s*.bin, MP3s one after the other; directory stimme/index.js = T3.clips),
   spoken offline and built by tools/stimme/Build-Stimme.ps1. Never the voice of the browser: a sentence without a clip stays silent and is listed in
   T3.stimme.ohneClip, the tests fail then.      T3.stimme.sag('Finde den roten Besen!', { vorrang: true }) */
(function () {
    'use strict';
    const T3 = window.T3, S = T3.stimme = { ohneClip: [], gesagt: [] }, WARTEN = 3200;
    let wo = null, lauf = 0, quellen = [], redetBis = 0, wartet = null, reihe = []; const buendel = {}, fertig = {};
    // the rules must match tools/stimme/korpus.py
    const schluessel = t => t.toLowerCase().replace(/[-–—]/g, ' ').replace(/[^a-zäöüß0-9 ]/g, '').replace(/\s+/g, ' ').trim(), saetze = t => String(t).replace(/([.!?:…])\s+/g, '$1\n').split('\n').map(schluessel).filter(Boolean);
    S.schluessel = schluessel; S.saetze = saetze;
    function teileFuer(text) { const C = T3.clips; if (!C) { return null; } if (!wo) { wo = {}; C.b.forEach((datei, nr) => { let ab = 0; C.k[nr].split('|').forEach((k, i) => { wo[k] = [datei, ab, C.n[nr][i]]; ab += C.n[nr][i]; }); }); } let gut = true; const t = saetze(text).map(k => { if (!wo[k]) { gut = false; if (!S.ohneClip.includes(k)) { S.ohneClip.push(k); } } return wo[k]; }); return gut && t.length ? t : null; }
    S.hat = text => !!teileFuer(text);
    const hole = d => { if (!buendel[d]) { buendel[d] = fetch('stimme/' + d).then(r => { if (!r.ok) { throw new Error('Stimme ' + r.status); } return r.arrayBuffer(); }); buendel[d].catch(() => { delete buendel[d]; }); } return buendel[d]; };
    const clip = (ac, t) => { const id = t[0] + ':' + t[1]; if (fertig[id]) { return Promise.resolve(fertig[id]); } return hole(t[0]).then(b => new Promise((ok, nein) => { const p = ac.decodeAudioData(b.slice(t[1], t[1] + t[2]), ok, nein); if (p && p.catch) { p.catch(nein); } })).then(ton => { fertig[id] = ton; reihe.push(id); if (reihe.length > 60) { delete fertig[reihe.shift()]; } return ton; }); };
    function sprich(text, o) {
        const meiner = ++lauf, teile = teileFuer(text), k = T3.TON ? T3.TON.sprache() : null, ab0 = Date.now(); wartet = null; if (!teile || !k) { redetBis = 0; return; } redetBis = Date.now() + 700 + text.length * 70;
        Promise.all(teile.map(t => clip(k.ac, t))).then(toene => { if (meiner !== lauf) { return; } if (k.ac.state !== 'running' || Date.now() - ab0 > WARTEN) { redetBis = 0; return; } let ab = k.ac.currentTime + .02; quellen = toene.map(ton => { const q = k.ac.createBufferSource(); q.buffer = ton; q.connect(k.ziel); q.start(ab); ab += ton.duration + .14; return q; }); redetBis = Date.now() + (ab - k.ac.currentTime) * 1000; }).catch(() => { if (meiner === lauf) { redetBis = 0; } });
    }
    S.stop = () => { lauf++; redetBis = 0; wartet = null; for (const q of quellen) { try { q.stop(); } catch (e) { /* over already */ } } quellen = []; };
    S.spricht = () => Date.now() < redetBis;
    S.sag = function (text, o) { o = o || {}; if (!text) { return; } if (T3.test) { S.gesagt.push(text); teileFuer(text); } if (!T3.einst.stimme) { return; } if (o.vorrang) { S.stop(); sprich(text, o); } else if (S.spricht()) { wartet = { text, o, seit: Date.now() }; } else { sprich(text, o); } };
    setInterval(() => { const r = S.spricht(); if (!r && wartet) { const x = wartet; wartet = null; if (Date.now() - x.seit < WARTEN) { sprich(x.text, x.o); } } if (T3.TON) { T3.TON.ducke(r); } }, 80);
    window.addEventListener('pointerdown', () => { if (T3.clips && T3.einst.stimme) { T3.clips.b.forEach(d => hole(d).catch(() => { })); } }, { once: true, capture: true });
})();
