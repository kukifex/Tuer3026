/* Tuer 3026 - nutzung-app.js: usage statistics on this device only (js/nutzung.js, the same file in all kukifex web apps; one year, nothing is sent).
     aktiv     schirm titel | auftraege | objekte | gestalten | test | fertig | plan | sturm | album      (time)
     ereignis  auftrag <id> 'begonnen', '1..3 Sterne'    welt <id> 'bestanden', 'eingebaut', 'Panne <axis>'    objekt <id> 'Sturm verloren', '1..3 Sterne'
               karte <id> 'gefunden'    foto 'gespeichert'    flug <world> 'gelandet' */
import { MISSIONEN, KARTEN } from './missionen.js';
import { OBJEKTE } from './objekte.js';
import { WELTEN } from './welten.js';
const N = window.NUTZUNG, T3 = window.T3, SCHIRM = { titel: 'Startbild', auftraege: 'Auftragsliste', objekte: 'Hausliste', gestalten: 'Gestalten', test: 'Test', fertig: 'Eingebaut', plan: 'Hausplan', sturm: 'Sturm', album: 'Album', strasse: 'Türenstraße', karte: 'Sternenkarte', werft: 'Raketenwerft', flug: 'Raketenflug', landung: 'Landung' };
const finde = (l, id) => (l.find(q => q.id === id) || {}).name;
const name = (art, was) => ({ schirm: () => SCHIRM[was], auftrag: () => finde(MISSIONEN, was), objekt: () => finde(OBJEKTE, was), welt: () => (WELTEN[was] || {}).name, karte: () => KARTEN[was], foto: () => ({ pass: 'Türpass', link: 'Link', rakete: 'Raketenfoto' }[was] || 'Foto'), flug: () => (WELTEN[was] || {}).name }[art] || (() => was))() || was;
if (N) N.start('Tuer3026', { farbe: '#5b5cf0', name, arten: { schirm: 'Bildschirm', auftrag: 'Aufträge', welt: 'Welten', objekt: 'Ganze Häuser', karte: 'Verrückte Türen', foto: 'Fotos', flug: 'Raketenflüge' }, bericht: () => ({ fassung: T3.VERSION, einstellungen: T3.einst, sterne: T3.stand.sterne, karten: T3.stand.karten, gebaut: T3.stand.gebaut, bildMs: T3.B && Math.round(T3.B.schnitt || 0), stufe: T3.B && T3.B.stufe }) });
export const nutze = (art, was, erg) => { if (!N) return; try { erg ? N.ereignis(art, was, erg, name(art, was)) : N.aktiv(art, was, name(art, was)); } catch (e) { /* statistics never break the game */ } };
