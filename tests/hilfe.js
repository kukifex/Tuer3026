// shared by the scripted tests: checks, fast clock, clicking
export const T3 = window.T3, A = T3.A, B = T3.B, log = []; let gut = true;
export const ok = (b, t) => { log.push((b ? 'ok ' : 'ROT ') + t); if (!b) gut = false; return b; }, w = ms => new Promise(r => setTimeout(r, ms));
export const knopf = s => [...document.querySelectorAll('#ui button')].find(b => b.textContent.trim() === s || b.getAttribute('aria-label') === s), klick = s => { const b = knopf(s); if (!b) { ok(false, 'Knopf fehlt: ' + s + ' auf ' + A.schirm); return false; } b.click(); return true; };
// lets the scene run faster than real time until bis() is true; draws every tenth step
export function laufe(sek, bis) { let i = 0; for (let t = 0; t < sek; t += .05) { T3.bild(.05, ++i % 10 > 0); if (bis && bis()) return t; } return bis ? -1 : sek; }
export async function ende(werte) { ok(!T3.fehlerliste.length, 'keine Fehler'); await fetch('/_bericht', { method: 'POST', body: JSON.stringify({ fertig: true, ok: gut, log, werte, fehler: T3.fehlerliste }) }); }
export const teil = +(T3.frage.get('teil') || 0), von = +(T3.frage.get('von') || 0), bis = +(T3.frage.get('bis') || 99);
B.pause = true;      // the tests drive the clock

{ const s = document.createElement('style'); s.textContent = '*, *::after { animation: none !important; transition: none !important; }'; document.head.appendChild(s); }      // sizes are measured at rest
