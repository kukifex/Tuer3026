// random fingers for 45 seconds: buttons, picture, painting, fast clock. No errors, no dead end, storage stays small
import { T3, A, B, ok, w, laufe, ende } from './hilfe.js'; let z = 7919 * +(T3.frage.get('saat') || 1); const zu = () => (z = (z * 16807) % 2147483647) / 2147483647; const orte = {}; let n = 0;
try {
    T3.titel(); const t0 = performance.now(); while (performance.now() - t0 < 45000) {
        orte[A.schirm] = (orte[A.schirm] || 0) + 1; const l = [...document.querySelectorAll('#ui button:not(:disabled)')].filter(b => !/Alles löschen|Wirklich|Nutzung/.test(b.textContent)), q = zu(); if (l.length && q < .72) { l[Math.floor(zu() * l.length)].click(); n++; } else { const a = zu() * innerWidth, b = zu() * innerHeight, f = (art, x, y) => B.cv.dispatchEvent(new PointerEvent(art, { pointerId: 1, clientX: x, clientY: y, bubbles: true, cancelable: true })); f('pointerdown', a, b); if (zu() < .4) for (let i = 0; i < 8; i++) f('pointermove', a + i * 9, b + zu() * 30); f('pointerup', a + (zu() < .4 ? 72 : 0), b); n++; }
        laufe(zu() < .1 ? 14 : .2); if (n % 20 === 0) await w(0); if (T3.fehlerliste.length > 5) break;
    }
    ok(n > 300, n + ' Aktionen'); ok(Object.keys(orte).length >= 5, 'Bildschirme: ' + JSON.stringify(orte)); const s = localStorage.getItem('t3test-stand') || ''; ok(s.length < 900000, 'Speicher: ' + s.length + ' Zeichen'); ok(document.querySelectorAll('#ui *').length < 4000, 'Seite bleibt klein');
} catch (e) { T3.fehler(e); }
await ende({ orte, n, tueren: T3.stand.tueren.length });
