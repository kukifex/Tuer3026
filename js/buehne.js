/* Tuer 3026 - buehne.js: canvas, camera, layers, particles, transitions, picture quality.
   A scene: { ebenen: [{ k: depth, still: fn } | { k, lebt: fn(t, dt) }], fokus: [x, y, w, h] shown in the free part of the screen, tick(t, dt), tipp(a, b), zieh(phase, a, b) } */
import { x, setz, setzeSpar, leinwand, stemple, S, TAU, mix, klemm, weich, P, kreis, ecke, poly, stern, f, li, bei, al, he, glut, herz } from './zeichnen.js';
const T3 = window.T3;
export const B = { cv: null, szene: null, t: 0, st: 0, tempo: 1, rand: { l: 0, t: 0, r: 0, b: 0 }, kam: { x: 960, y: 540, z: 1 }, daheim: { x: 960, y: 540, z: 1 }, ziel: null, breit: 0, hoch: 0, dpr: 1, stufe: 0, ms: 0, bilder: 0, pause: false, breitbild: true };
let teile = [], ruckeln = 0, blitzt = 0, blitzF = '#ffffff', wischt = null, letzte = 0, summe = 0, zahl = 0, neuBauen = true, seitWechsel = 0;
const GUETE = [1, .8, .62, .5];

export function groesse() {
    const w = innerWidth, h = innerHeight, r = T3.frage.get('dpr') ? +T3.frage.get('dpr') : Math.min(devicePixelRatio || 1, 2); B.dpr = Math.min(r, Math.sqrt(4400000 / (w * h))) * GUETE[B.stufe]; B.breit = w; B.hoch = h; B.breitbild = w > h * 1.05;
    const a = Math.round(w * B.dpr), b = Math.round(h * B.dpr); if (B.cv.width !== a || B.cv.height !== b) { B.cv.width = a; B.cv.height = b; } heim(true); neuBauen = true; setzeSpar(B.stufe);
}
// camera that shows the focus box in the free part of the screen
export const rahmen = q => { const l = B.rand, w = Math.max(80, B.breit - l.l - l.r), h = Math.max(80, B.hoch - l.t - l.b), z = Math.min(w / q[2], h / q[3]); return { z, x: q[0] + q[2] / 2 - (l.l + w / 2 - B.breit / 2) / z, y: q[1] + q[3] / 2 - (l.t + h / 2 - B.hoch / 2) / z }; };
function heim(sofort) { if (!B.szene) return; const q = B.szene.fokus; B.daheim = rahmen(typeof q === 'function' ? q() : q); if (sofort) { B.kam = Object.assign({}, B.daheim); } }
const sicht = (k, m = 0) => { S.x0 = k.x - B.breit / 2 / k.z - m; S.x1 = k.x + B.breit / 2 / k.z + m; S.y0 = k.y - B.hoch / 2 / k.z - m; S.y1 = k.y + B.hoch / 2 / k.z + m; };
export function setzeRand(l, t, r, b, weich1) { const v = B.rand; if (v.l === l && v.t === t && v.r === r && v.b === b) return; B.rand = { l, t, r, b }; const alt = B.kam; heim(true); if (weich1) B.kam = alt; neuBauen = true; }
function baue() {      // still layers at exactly the size of the screen
    neuBauen = false; if (!B.szene) return; const sp = setzeSpar(0); const d = B.daheim, m = 46 / d.z; for (const e of B.szene.ebenen) { if (!e.still) continue; sicht(d, m); const k = d.z * B.dpr * (e.fein || 1), w = S.x1 - S.x0, h = S.y1 - S.y0; const c = e.c || (e.c = document.createElement('canvas')); c.width = Math.max(1, Math.ceil(w * k)); c.height = Math.max(1, Math.ceil(h * k)); const alt = setz(c.getContext('2d')); x.lineCap = x.lineJoin = 'round'; x.setTransform(k, 0, 0, k, -S.x0 * k, -S.y0 * k); try { e.still(); } finally { setz(alt); } e.box = [S.x0, S.y0, c.width / k, c.height / k]; } setzeSpar(sp);
}
// big moving things (buildings): on slow devices drawn into a picture every fourth frame only
export function traege(e, fn) { if (B.stufe < 1) { fn(); return; } const c = e.traege || (e.traege = document.createElement('canvas')); if (!c.kasten || B.bilder % 4 === 0 || e.stand !== B.stufe) { e.stand = B.stufe; leinwand(S.x0, S.y0, S.x1 - S.x0, S.y1 - S.y0, B.kam.z * B.dpr, fn, c); } stemple(c); }
export const neueEbenen = () => { neuBauen = true; };
// the focus box of the running scene changed: new still layers, the camera glides there
export const heimNeu = () => { const k = B.kam; heim(true); B.kam = k; neuBauen = true; };
export function setzeSzene(s) { const alt = B.szene; B.szene = s; B.st = 0; B.tempo = 1; teile = []; ruckeln = 0; B.ziel = null; if (alt && alt !== s) for (const e of alt.ebenen) { if (e.c) { e.c.width = e.c.height = 0; e.c = null; } } if (alt && alt.traege && alt !== s) { alt.traege.width = alt.traege.height = 0; alt.traege = null; } if (alt && alt.ende && alt !== s) alt.ende(); heim(true); neuBauen = true; summe = zahl = 0; seitWechsel = 0; }
// camera wish: focus box or null = home; tempo = speed
export const fahre = (q, tempo = 3) => { B.ziel = q; B.fahrt = tempo; };
export const ort = (px, py) => [B.kam.x + (px - B.breit / 2) / B.kam.z, B.kam.y + (py - B.hoch / 2) / B.kam.z], schirm = (a, b) => [(a - B.kam.x) * B.kam.z + B.breit / 2, (b - B.kam.y) * B.kam.z + B.hoch / 2];

// ---------- effects ----------
export const ruck = v => { ruckeln = Math.max(ruckeln, v); }, blitz = (v = .7, c = '#ffffff') => { blitzt = Math.max(blitzt, v); blitzF = c; };
const FARBEN = ['#ffd23f', '#ff7a9a', '#7ff0ff', '#a8e05a', '#ffffff', '#c08aff'];
export function streu(n, o) { for (let i = 0; i < n && teile.length < 420; i++) { const w = o.w0 !== undefined ? mix(o.w0, o.w1, Math.random()) : Math.random() * TAU, v = mix(o.v0 || 0, o.v1 || 200, Math.random()); teile.push({ a: o.x + (Math.random() - .5) * (o.bx || 0), b: o.y + (Math.random() - .5) * (o.by || 0), u: Math.cos(w) * v, v: Math.sin(w) * v, l: 0, m: mix(o.m0 || .6, o.m1 || 1.4, Math.random()), g: o.g === undefined ? 500 : o.g, r: mix(o.r0 || 4, o.r1 || 10, Math.random()), c: Array.isArray(o.c) ? o.c[i % o.c.length] : o.c || FARBEN[i % 6], art: o.art || 'punkt', dreh: Math.random() * 6, dw: (Math.random() - .5) * 9, zug: o.zug || 0, warte: (o.ueber || 0) * Math.random() }); } }
export const konfetti = (n = 120) => { for (const v of [-1, 1]) streu(n / 2, { x: 960 + v * 520, y: 900, w0: v > 0 ? -2.5 : -1.1, w1: v > 0 ? -1.8 : -.6, v0: 700, v1: 1500, g: 900, m0: 2.4, m1: 4.2, r0: 7, r1: 13, art: 'papier', zug: 1.5 }); };
export const puff = (a, b, n = 14, c = ['#ffffff', '#e8e0ff'], g = 1) => streu(n, { x: a, y: b, bx: 60 * g, v0: 40, v1: 210 * g, g: -40, r0: 14 * g, r1: 40 * g, m0: .5, m1: 1.1, c, art: 'wolke', zug: 2 });
function maleTeile(dt) {
    let n = 0; for (const p of teile) { if (p.warte > 0) { p.warte -= dt; teile[n++] = p; continue; } p.l += dt; if (p.l > p.m) continue; teile[n++] = p; p.v += p.g * dt; const z = Math.exp(-p.zug * dt); p.u *= z; p.v *= z; p.a += p.u * dt; p.b += p.v * dt; p.dreh += p.dw * dt; const q = p.l / p.m;
        if (p.art === 'papier') bei(p.a, p.b, [1, Math.cos(p.dreh * 1.7)], () => f(ecke(-p.r, -p.r * .6, p.r * 2, p.r * 1.2, 3), p.c), p.dreh); else if (p.art === 'wolke') { x.globalAlpha = 1 - q; f(kreis(p.a, p.b, p.r * (.5 + q)), p.c); x.globalAlpha = 1; } else if (p.art === 'funke') { x.globalAlpha = 1 - q; li(P(k => { k.moveTo(p.a, p.b); k.lineTo(p.a - p.u * .035, p.b - p.v * .035); }), p.c, p.r * .6); x.globalAlpha = 1; } else if (p.art === 'stern') { x.globalAlpha = 1 - q * q; bei(p.a, p.b, 1, () => f(stern(0, 0, p.r * 1.6, .5), p.c), p.dreh); x.globalAlpha = 1; } else if (p.art === 'herz') { x.globalAlpha = 1 - q * q; f(herz(p.a, p.b, p.r), p.c); x.globalAlpha = 1; } else if (p.art === 'scherbe') bei(p.a, p.b, 1, () => f(poly([-p.r, -p.r * .5], [p.r * .7, -p.r], [p.r, p.r * .6], [-p.r * .4, p.r]), p.c), p.dreh); else { x.globalAlpha = 1 - q * q; f(kreis(p.a, p.b, p.r * (1 - q * .5)), p.c); x.globalAlpha = 1; } }
    teile.length = n;
}
export const teileAn = () => teile.length;
export const teileZahl = () => teile.length;
// transition: coloured discs close and open again; fn changes the scene while everything is covered
export function wisch(fn, c = ['#7a5cf0', '#ff7a9a', '#ffd23f']) { if (T3.test && T3.frage.get('ruhe') === '1') { fn(); return; } if (wischt) { const alt = wischt; if (!alt.da) { alt.da = 1; alt.fn(); } } wischt = { q: 0, fn, c, da: 0 }; }
export const wischtGerade = () => !!wischt;
function maleWisch(dt) {
    const w = wischt; w.q += dt; const R = Math.hypot(B.breit, B.hoch) / 2 * 1.05, a = B.breit / 2, b = B.hoch / 2; if (w.q < .5) { for (let i = 0; i < 3; i++) f(kreis(a, b, R * weich((w.q - i * .07) / .34)), w.c[i]); } else { if (!w.da) { w.da = 1; try { w.fn(); } catch (e) { T3.fehler(e); } w.q = .5; } const q = w.q - .5 - .04; for (let i = 0; i < 3; i++) { const r = R * weich((q - (2 - i) * .07) / .36); f(P(p => { p.rect(-10, -10, B.breit + 20, B.hoch + 20); p.ellipse(a, b, Math.max(0, r), Math.max(0, r), 0, 0, TAU, true); }), w.c[i]); } if (q > .52) wischt = null; }
}

// ---------- one picture ----------
export function bild(dt, stumm) {
    const s = B.szene; if (!s) return; B.t += dt; const ds = dt * B.tempo; B.st += ds; if (neuBauen && !stumm) baue(); if (s.tick) s.tick(B.st, ds, dt); if (stumm) return;
    const z = B.ziel ? rahmen(B.ziel) : B.daheim, h = B.daheim; const zz = Math.max(z.z, h.z), q = 1 - Math.exp(-dt * (B.fahrt || 3)); B.kam.x = mix(B.kam.x, z.x, q); B.kam.y = mix(B.kam.y, z.y, q); B.kam.z = mix(B.kam.z, zz, q); let sx = 0, sy = 0; if (ruckeln > .2) { sx = (Math.random() - .5) * ruckeln; sy = (Math.random() - .5) * ruckeln; ruckeln *= Math.exp(-dt * 7); }
    const g = B.cv.getContext('2d'); setz(g); x.lineCap = x.lineJoin = 'round'; x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    for (const e of s.ebenen) { const k = e.k === undefined ? 1 : e.k, K = { x: mix(h.x, B.kam.x, k) + sx * k, y: mix(h.y, B.kam.y, k) + sy * k, z: h.z * Math.pow(B.kam.z / h.z, .35 + .65 * k) }, d = K.z * B.dpr; x.setTransform(d, 0, 0, d, (B.breit / 2 - K.x * K.z) * B.dpr, (B.hoch / 2 - K.y * K.z) * B.dpr); if (e.still) { if (e.c) x.drawImage(e.c, ...e.box); } else { sicht(K); e.lebt(B.st, ds); } }
    { const d = B.kam.z * B.dpr; x.setTransform(d, 0, 0, d, (B.breit / 2 - (B.kam.x + sx) * B.kam.z) * B.dpr, (B.hoch / 2 - (B.kam.y + sy) * B.kam.z) * B.dpr); sicht(B.kam); } maleTeile(ds); if (s.vorn) s.vorn(B.st, ds); x.setTransform(B.dpr, 0, 0, B.dpr, 0, 0); if (blitzt > .02) { x.fillStyle = al(blitzF, Math.min(.75, blitzt)); x.fillRect(0, 0, B.breit, B.hoch); blitzt *= Math.exp(-dt * 5); } if (wischt) maleWisch(Math.min(dt, .05));
}
let erstBesuch = 'serviceWorker' in navigator && !!navigator.serviceWorker && !navigator.serviceWorker.controller && window.isSecureContext && !T3.test, pauseSeit = 0;
function lauf(jetzt) {
    // first visit: the browser stores the app only while the picture rests now and then (measured 2026-12-26: 60 s without, a few seconds with these pauses)
    if (erstBesuch && jetzt - pauseSeit > 1600) { if (navigator.serviceWorker.controller || jetzt > 90000) erstBesuch = false; else { pauseSeit = jetzt + 300; setTimeout(() => requestAnimationFrame(lauf), 300); letzte = jetzt + 300; return; } }
    requestAnimationFrame(lauf); if (B.pause || document.hidden) { letzte = jetzt; return; } const roh = jetzt - letzte; if (roh < (window.FRISCH && FRISCH.zustand === 'laedt' ? 160 : 11)) return;      // a new version is being stored: leave the browser time for it (frisch.js)
    letzte = jetzt; const t0 = performance.now(); try { bild(Math.min(.05, roh / 1000)); } catch (e) { T3.fehler(e); } B.ms = mix(B.ms || 8, performance.now() - t0, .05); B.bilder++;
    seitWechsel += roh; if (roh < 150 && seitWechsel > 1500) { summe += roh; zahl++; } if (zahl >= 90) { const m = B.schnitt = summe / zahl; summe = zahl = 0; if (T3.einst.guete === 'auto' && !T3.test && m > 22.5 && B.stufe < 3) { B.stufe++; groesse(); } }
}
export function start(cv) { B.cv = cv; if (T3.einst.guete !== 'auto') B.stufe = +T3.einst.guete; addEventListener('resize', groesse); requestAnimationFrame(t => { letzte = t; lauf(t); }); }
