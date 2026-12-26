// every order from the list to three stars, with a door that first fails and is then repaired
import { T3, A, ok, w, klick, laufe, ende, von, bis } from './hilfe.js';
import { WAHL, PALETTE } from '../js/tuer.js'; import { alleSaetze, urteil } from '../js/schutz.js'; import { KARTEN } from '../js/missionen.js';
const erfuelle = q => { const d = A.d, probe = o => { const n = Object.assign(T3.neu(d), o); return q[2](n); }; if (q[2](d)) return true; for (const f of ['form', 'finish', 'muster', 'fenster', 'griff', 'licht', 'symbol', 'dach', 'seite', 'glas', 'oeffnung']) for (const [k] of WAHL[f]) if (probe({ [f]: k })) { T3.setze({ [f]: k }); return true; } for (const [k] of WAHL.extras) if (probe({ extras: d.extras.concat([k]) })) { T3.setze({ extras: d.extras.concat([k]) }); return true; } for (const [k] of WAHL.aussen) if (probe({ aussen: d.aussen.concat([k]) })) { T3.setze({ aussen: d.aussen.concat([k]) }); return true; } if (probe({ br: 1.25, ho: 1.15 })) { T3.setze({ br: 1.25, ho: 1.15 }); return true; } if (probe({ schild: 'tafel', text: 'Test' })) { T3.setze({ schild: 'tafel', text: 'Test' }); return true; } for (const c of PALETTE) for (const f of ['c', 'ca', 'cr']) if (probe({ [f]: c })) { T3.setze({ [f]: c }); return true; } return false; };
try {
    const l = T3.MISSIONEN.slice(von, bis); for (const m of l) {
        T3.auftraege(); [...document.querySelectorAll('.karte:not(.tag)')][T3.MISSIONEN.indexOf(m)].click(); if (!ok(A.schirm === 'auftrag' && A.m === m, m.id + ': Auftrag offen')) continue; laufe(1); klick('Tür entwerfen'); ok(A.schirm === 'werk', m.id + ': Werkstatt'); const soll = T3.WELTEN[m.welt].soll; ok(!urteil(A.d.schutz, soll).ok, m.id + ': Start reicht nicht');
        klick('Testen'); const t1 = laufe(30, () => A.schirm === 'daneben'); ok(t1 > 0, `${m.id}: Panne nach ${t1.toFixed(1)} s`); ok(Object.keys(T3.stand.karten).every(k => KARTEN[k]), m.id + ': Karte bekannt'); klick('Verbessern'); ok(A.schirm === 'werk' && A.bereich === 'schutz', m.id + ': zurück beim Schutz');
        let gutes = null; for (const s of alleSaetze()) if (urteil(s, soll).ok) { gutes = s; break; } ok(!!gutes, m.id + ': lösbar'); T3.setze({ schutz: gutes }); for (const q of m.wuensche) ok(erfuelle(q), `${m.id}: Wunsch „${q[1]}“`); ok(m.wuensche.every(q => q[2](A.d)), m.id + ': Wünsche vertragen sich');
        klick('Testen'); const t2 = laufe(40, () => A.schirm === 'fertig'); ok(t2 > 0 && t2 < 24, `${m.id}: bestanden nach ${t2.toFixed(1)} s`); ok(T3.stand.sterne[m.id] === 3, m.id + ': drei Sterne'); laufe(8); await w(0);
    }
    ok(T3.stand.tueren.length === l.length, 'alle Türen im Album'); if (l.length === T3.MISSIONEN.length) { await w(900); ok(T3.stand.alle === 1, 'Schlussfeier'); }
} catch (e) { T3.fehler(e); }
await ende();
