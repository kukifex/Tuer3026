/* Tuer 3026 - preis.js: what a door costs, what it weighs there, how long the delivery takes. Prices ("Sternentaler") are invented, gravity and travel times are not.
   Read 2026-12-26: gravity compared with the Earth: nssdc.gsfc.nasa.gov/planetary/factsheet/planet_table_ratio.html; Europa and Titan from mass and radius in joviansatfact.html / saturniansatfact.html.
   Travel times: Apollo 11 16 to 20 July 1969 (history.nasa.gov SP-4029); Perseverance 30 July 2020 to 18 Feb 2021 (public.ksc.nasa.gov); Venus Express 9 Nov 2005 to 11 April 2006 (sci.esa.int);
   MESSENGER 3 Aug 2004 to 18 March 2011 (nssdc 2004-030A); Juno Aug 2011 to July 2016 (sci.esa.int); Huygens 15 Oct 1997 to 14 Jan 2005 (science.nasa.gov); Voyager 2 20 Aug 1977 to 25 Aug 1989
   (NASA SP-4524); Soyuz MS-17 about 3 hours (nssdc 2020-072A). */
import { WAHL } from './tuer.js';
import { formVon } from './tuer.js';
import { summe } from './schutz.js';
export const REISE = {
    mond: [.166, 'Morgen Mittag', 'Apollo 11 war nach vier Tagen dort.'], mars: [.377, 'Übermorgen', 'Der Rover Perseverance flog fast sieben Monate.'], venus: [.907, 'Übermorgen', 'Die Sonde Venus Express flog fünf Monate.'],
    merkur: [.378, 'In drei Tagen', 'Die Sonde Messenger brauchte über sechs Jahre bis in die Umlaufbahn.'], europa: [.134, 'Nächste Woche', 'Die Sonde Juno flog fünf Jahre bis zum Jupiter.'], jupiter: [2.36, 'Nächste Woche', 'Die Sonde Juno flog fünf Jahre bis hierher.'],
    titan: [.138, 'Nächste Woche', 'Die Sonde Huygens flog über sieben Jahre.'], neptun: [1.12, 'In zwei Wochen', 'Die Sonde Voyager 2 flog zwölf Jahre.'], station: [0, 'Heute noch', 'Eine Sojus-Kapsel schaffte es schon in drei Stunden.'],
    kaugummi: [.4, 'Wenn der Zucker reicht', 'Noch nie ist jemand hingeflogen. Den Planeten gibt es nur hier.'], musik: [.9, 'Nach dem Konzert', 'Noch nie ist jemand hingeflogen. Den Planeten gibt es nur hier.'], pflanzen: [.7, 'Sobald es gewachsen ist', 'Noch nie ist jemand hingeflogen. Den Planeten gibt es nur hier.']
};
const FORM = { doppel: 420, herz: 180, stern: 220, wolke: 190, zahnrad: 240, bluete: 160, schleuse: 260, rakete: 210, diamant: 640, ufo: 520, pilz: 230, schluessel: 250 }, FIN = { glatt: 0, verlauf: 60, metall: 180, perle: 240, nacht: 160, holz: 120, kristall: 480, stein: 90, pluesch: 140, holo: 260 }, DACH = { markise: 140, glas: 310, giebel: 260, pagode: 380, blatt: 90, wolke: 220, ufo: 990 }, SEITE = { glas: 280, bunt: 340, saeulen: 300, ranken: 110, wasser: 420 }, AUSSEN = { weg: 150, laterne: 80, briefkasten: 60, fahne: 45, zwerg: 25, hund: 390, schuessel: 170, busch: 35, brunnen: 330, roller: 700 }, LICHT = { kette: 40, neon: 120, laternen: 90, wuermchen: 15, kristall: 210, scheinwerfer: 160, disko: 230, orbit: 540, polar: 610 };
const nam = (f, k) => (WAHL[f].find(q => q[0] === k) || [k, k])[1];
// list of [text, price]; the sum is the price
export function rechnung(d) {
    const F = formVon(d), qm = F.k[0] * 2 * F.k[1] / 90000, l = [['Tür „' + nam('form', d.form) + '“', 480 + (FORM[d.form] || 0) + Math.round(qm * 60) * 5]], z = (t, p) => { if (p) l.push([t, p]); };
    z('Oberfläche ' + nam('finish', d.finish), FIN[d.finish]); if (d.muster !== 'ohne') z('Muster ' + nam('muster', d.muster), d.muster === 'selbst' ? 5 : 70); if (d.kleber.length) z(d.kleber.length + ' Sticker', d.kleber.length * 2); if (d.fenster !== 'ohne') z('Fenster ' + nam('fenster', d.fenster), { aquarium: 260, bunt: 190 }[d.fenster] || 90); if (d.glas !== 'klar') z(nam('glas', d.glas), d.glas === 'sterne' ? 350 : 80);
    z('Griff ' + nam('griff', d.griff), { hand: 130, juwel: 400, tentakel: 95, leucht: 70 }[d.griff] || 30); if (d.licht !== 'ohne') z(nam('licht', d.licht), LICHT[d.licht]); if (d.schild !== 'ohne') z('Schild', 35); if (d.oeffnung !== 'auto') z('Öffnung: ' + nam('oeffnung', d.oeffnung), { beam: 880, zug: 240, iris: 310, hoch: 190, dreh: 270 }[d.oeffnung] || 60);
    if (d.dach !== 'ohne') z('Dach ' + nam('dach', d.dach), DACH[d.dach]); if (d.seite !== 'ohne') z('Seitenteile ' + nam('seite', d.seite), SEITE[d.seite]); for (const a of d.aussen) z(nam('aussen', a), AUSSEN[a]); for (const e of d.extras) z(nam('extras', e), { uhr: 55, kamera: 145, klappe: 40, klingel: 25 }[e] || 20); const s = summe(d.schutz); z('Schutzpaket', 90 + Math.max(0, Object.values(s).filter(v => v > 0).reduce((a, b) => a + b, 0)) * 18); return l;
}
export const preis = d => rechnung(d).reduce((a, q) => a + q[1], 0);
export const masse = d => { const F = formVon(d), qm = F.k[0] * 2 * F.k[1] / 90000, s = summe(d.schutz); return Math.max(6, Math.round(qm * Math.max(9, 34 - s.leicht * 5.2) + (d.dach !== 'ohne' ? 12 : 0) + (d.seite !== 'ohne' ? 26 : 0) + (d.finish === 'stein' ? 30 : d.finish === 'pluesch' ? -4 : 0))); };
export const dort = (d, w) => masse(d) * (REISE[w] || [1])[0];      // what the scales would show there
export const zahl = n => n.toLocaleString('de-DE');
