// every world and axis breaks once: the right film, a card with a title, a hint that helps
import { T3, A, ok, w, laufe, ende, teil } from './hilfe.js'; import { KARTEN, PANNENSATZ } from '../js/missionen.js'; import { alleSaetze, urteil, tipp } from '../js/schutz.js'; import { panneFuer } from '../js/pannen.js';
try {
    let i = 0; for (const k of T3.LISTE) for (const a of Object.keys(T3.WELTEN[k].soll)) { ok(!!KARTEN[k + '-' + a] && !!PANNENSATZ[panneFuer(a, k)], `Karte und Satz ${k}-${a}`); if (i++ % 3 !== teil) continue; let s = null; for (const q of alleSaetze()) { const u = urteil(q, T3.WELTEN[k].soll); if (!u.ok && u.bruch.achse === a) { s = q; break; } } if (!ok(!!s, `${k}-${a}: möglich`)) continue; T3.frei(); A.d = T3.SZ.look(i); A.d.schutz = Object.assign({}, s); A.welt = k; A.bau = ['kuppel', 'burg', 'pilz', 'uboot', 'zelt'][i % 5]; const t = tipp(s, T3.WELTEN[k].soll); ok(t && t.a === a, `${k}-${a}: Tipp`); T3.testen(); const z = laufe(40, () => A.schirm === 'daneben'); ok(z > 0 && T3.stand.karten[k + '-' + a], `${k}-${a}: ${panneFuer(a, k)} nach ${z.toFixed(1)} s`); await w(0); }
    ok(i === 36, '36 Karten');
} catch (e) { T3.fehler(e); }
await ende();
