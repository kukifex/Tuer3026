/* Tuer 3026 - kern.js: name space, version, settings, saved doors, errors. Classic script, runs before the modules. */
(function () {
    'use strict';
    var T3 = window.T3 = { VERSION: '2.0.0' }, q = T3.frage = new URLSearchParams(location.search);
    T3.test = q.get('test') === '1';
    T3.fehlerliste = [];
    T3.fehler = function (e) {
        var t = String(e && e.stack || e); if (T3.fehlerliste.length < 40) { T3.fehlerliste.push(t); } if (window.console) { console.error(e); }
        if (q.get('zeig') === '1') { var d = document.getElementById('fehlerkasten'); if (!d) { d = document.createElement('pre'); d.id = 'fehlerkasten'; d.style.cssText = 'position:fixed;left:0;bottom:0;z-index:99998;max-height:40%;max-width:100%;overflow:auto;background:#a00;color:#fff;font:11px monospace;margin:0;padding:6px;white-space:pre-wrap;pointer-events:none'; document.body.appendChild(d); } d.textContent = T3.fehlerliste.slice(-6).join('\n\n'); }
    };
    window.addEventListener('error', function (ev) { T3.fehler(ev.error || ev.message); });
    window.addEventListener('unhandledrejection', function (ev) { T3.fehler(ev.reason); });

    // saved on this device only (localStorage, keys t3-*); the test mode never touches real progress
    var V = T3.test ? 't3test-' : 't3-';
    if (T3.test && q.get('behalte') !== '1') { try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf(V) === 0) { localStorage.removeItem(k); } }); } catch (e) { /* no storage */ } }
    T3.lies = function (k, sonst) { try { return Object.assign(sonst, JSON.parse(localStorage.getItem(V + k) || '{}')); } catch (e) { return sonst; } };
    T3.schreib = function (k, v) { try { localStorage.setItem(V + k, JSON.stringify(v)); return true; } catch (e) { return false; } };
    T3.einst = T3.lies('einst', { klang: true, musik: true, stimme: true, guete: 'auto', kulisse: true });
    /* sterne: { mission: 0..3 }, karten: { 'welt-achse': times }, tueren: [album entries], objekte: { id: { n: designs, sterne } }, werk: current door of the free game */
    T3.stand = T3.lies('stand', { v: 1, sterne: {}, karten: {}, tueren: [], objekte: {}, werk: null, gebaut: 0, tage: {}, rakete: null, fluege: 0, staub: 0 });
    T3.sichere = function () {
        if (T3.schreib('stand', T3.stand)) { return; }
        while (T3.stand.tueren.length > 20) { T3.stand.tueren.splice(0, 10); if (T3.schreib('stand', T3.stand)) { return; } }      // storage full: oldest pictures go first
    };
    T3.sichereEinst = function () { T3.schreib('einst', T3.einst); };
})();
