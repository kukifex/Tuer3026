// every sound rendered offline: audible, enough above 350 Hz for small speakers, no clipping
import { T3, ok, ende, teil } from './hilfe.js'; const werte = {};
try {
    for (const n of T3.TON.namen.filter((q, i) => i % 3 === teil)) { const c = new OfflineAudioContext(1, 44100 * 5.5, 44100); T3.TON.pruefe(c, n); const d = (await c.startRendering()).getChannelData(0); let hoch = 0, vor = 0, y = 0, spitze = 0; const a = 1 / (1 + 2 * Math.PI * 350 / 44100), f = []; let e = 0; for (let i = 0; i < d.length; i++) { y = a * (y + d[i] - vor); vor = d[i]; e += y * y; spitze = Math.max(spitze, Math.abs(d[i])); if (i % 2205 === 2204) { f.push(e / 2205); e = 0; } } hoch = 10 * Math.log10(Math.max(...f) + 1e-9); werte[n] = Math.round(hoch); ok(hoch > -38, `${n}: hörbar über 350 Hz (${hoch.toFixed(0)} dB)`); ok(spitze < 1.05, `${n}: übersteuert nicht (${spitze.toFixed(2)})`); }
    T3.TON.starte(); for (const a of ['kalt', 'heiss', 'druck', 'dicht', 'wind', 'hart', 'regen', 'leicht', null]) T3.TON.sturm(a); for (const w of T3.LISTE) T3.TON.welt(w); await new Promise(r => setTimeout(r, 1200)); ok(T3.TON.laeuft(), 'Ton läuft');
} catch (e) { T3.fehler(e); }
await ende(werte);
