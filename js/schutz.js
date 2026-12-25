/* Tuer 3026 - schutz.js: what the parts are worth and what a world asks for. Pure numbers, no picture. */
import { SCHICHT } from './schichten.js';
export const ACHSEN = { kalt: ['Kälte', '#4fb4f0'], heiss: ['Hitze', '#ff6a4d'], druck: ['Druck', '#7a5cf0'], dicht: ['Dicht', '#22b7d8'], wind: ['Sturm', '#5a8af0'], hart: ['Einschlag', '#ff8a3d'], regen: ['Regen', '#7fbe3f'], leicht: ['Leicht', '#d06af0'] };
export const summe = s => { const w = {}; for (const a in ACHSEN) w[a] = 0; for (const n in SCHICHT) { const e = SCHICHT[n][s[n]].e; for (const a in e) w[a] += e[a]; } return w; };
// result for a world: list of { achse, ist, soll, ok }; worst = the axis that breaks first
export const urteil = (s, soll) => { const w = summe(s), l = Object.keys(soll).map(a => ({ achse: a, ist: Math.max(0, w[a]), soll: soll[a], ok: w[a] >= soll[a] })), schlecht = l.filter(q => !q.ok); return { liste: l, ok: !schlecht.length, bruch: schlecht.length ? schlecht.reduce((a, b) => b.ist / b.soll < a.ist / a.soll ? b : a) : null }; };
// a hint: the part that helps the weakest axis most
export const tipp = (s, soll) => { const u = urteil(s, soll); if (u.ok) return null; const a = u.bruch.achse; let best = null; for (const n in SCHICHT) for (const k in SCHICHT[n]) { const g = (SCHICHT[n][k].e[a] || 0) - (SCHICHT[n][s[n]].e[a] || 0); if (g > 0 && (!best || g > best.g)) best = { n, k, g, a }; } return best; };
export const alleSaetze = function* () { const n = Object.keys(SCHICHT), l = n.map(q => Object.keys(SCHICHT[q])); const i = [0, 0, 0, 0, 0]; for (; ;) { const s = {}; n.forEach((q, j) => { s[q] = l[j][i[j]]; }); yield s; let j = 0; while (j < 5 && ++i[j] >= l[j].length) i[j++] = 0; if (j === 5) return; } };
