// all buildings: fill, storm lost, repair, storm won, three stars; one shield per building
import { T3, A, B, ok, w, klick, knopf, laufe, ende } from './hilfe.js'; import { bilanz } from '../js/objekte.js';
try {
    for (const o of T3.OBJEKTE) {
        T3.objekte(); [...document.querySelectorAll('.karte')][T3.OBJEKTE.indexOf(o)].click(); ok(A.schirm === 'plan', o.id + ': Plan'); klick('Sturm starten'); ok(A.schirm === 'plan', o.id + ': leeres Haus startet nicht'); const q = o.oeffnungen[0]; laufe(.5); ok(B.szene.tipp(q.x, q.y - (q.art === 'tuer' ? 100 * q.s : 0)), o.id + ': Stelle antippbar'); ok(A.schirm === 'werk' && A.slot === q, o.id + ': Stelle gestalten'); for (const b of document.querySelectorAll('.reiter')) { b.click(); laufe(.1); } klick('Einsetzen'); ok(!!A.n[q.id], o.id + ': eingesetzt'); klick('Rest würfeln'); ok(!bilanz(o, A.n).offen, o.id + ': alles gefüllt');
        for (const p of o.oeffnungen) A.n[p.id].plus = []; klick('Sturm starten'); ok(A.schirm === 'sturm', o.id + ': Sturm'); const t = laufe(40, () => !!knopf('Reparieren')); ok(t > 0, `${o.id}: verloren nach ${t.toFixed(1)} s`); klick('Reparieren'); ok(Object.keys(A.kaputt).length > 0, o.id + ': Schäden im Plan'); laufe(1);
        for (const p of o.oeffnungen) { T3.oeffnung(p); A.bereich = 'plus'; T3.optionen(true); for (const g of p.g) document.querySelector(`.opt[data-w="${T3.STURM[g].hilft[0]}"]`).click(); ok(p.g.every(g => T3.STURM[g].hilft.some(k => A.d.plus.includes(k))), `${o.id}/${p.id}: Schutz passt`); if (A.d.licht === 'ohne') T3.setze({ licht: 'kette' }); klick('Einsetzen'); }
        klick('Stil für alle'); ok(bilanz(o, A.n).guss, o.id + ': aus einem Guss'); klick('Sturm starten'); const t2 = laufe(40, () => !!knopf('Nächstes Haus')); ok(t2 > 0, `${o.id}: gewonnen nach ${t2.toFixed(1)} s`); laufe(4); ok(T3.stand.objekte[o.id].sterne === 3, o.id + ': drei Sterne ' + T3.stand.objekte[o.id].sterne); await w(0);
    }
    const o = T3.OBJEKTE[0]; T3.plan(o); T3.oeffnung(o.oeffnungen[2]); A.d.plus = []; T3.setze({ plus: ['schutzschirm'] }); T3.einsetzen(); T3.oeffnung(o.oeffnungen[5]); A.bereich = 'plus'; T3.optionen(true); A.d.plus = []; document.querySelector('.opt[data-w="schutzschirm"]').click(); ok(!A.d.plus.includes('schutzschirm'), 'nur ein Schutzschirm');
} catch (e) { T3.fehler(e); }
await ende();
