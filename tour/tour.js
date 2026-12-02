/* Bypass · App-Tour (Simulator)
   Nachbau des Einstellungsmenüs der Mac-App (zockfenster/einstellungen.swift) über dem Spielbild.
   Alles lebt in #tour (Abschnitt + Launch-Knopf) und #tour-app (Vollbild-Overlay); keine globalen Variablen. */
(function () {
  'use strict';

  var sek = document.getElementById('tour');
  var app = document.getElementById('tour-app');
  if (!sek || !app) return;

  function q(s, r) { return (r || app).querySelector(s); }
  function qa(s, r) { return Array.prototype.slice.call((r || app).querySelectorAll(s)); }
  function mk(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }
  function clamp(v, a, b) { a = a == null ? 0 : a; b = b == null ? 1 : b; return v < a ? a : (v > b ? b : v); }
  function kopie(o) { return JSON.parse(JSON.stringify(o)); }
  var idZaehler = 0;
  function neueId() { idZaehler += 1; return 'tour-id-' + idZaehler; }
  var bewegungMedia = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

  // ---------------------------------------------------------------- Werte aus der App
  var AUFL = ['4K', '1440p', '1080p', '720p'];                       // einstellungen.swift:1595
  var AUFL_H = [2160, 1440, 1080, 720];
  var AUFL_B = [3840, 2560, 1920, 1280];
  var HZ = [60, 120];
  var FORMATE = ['NV12', 'YUY2', 'P010', 'MJPEG'];                   // README „Direct path“
  var KONSOLEN = ['PS5', 'PS4', 'Xbox', 'Switch', 'PC'];             // overlay.swift:480
  var KONSOLE_TIPP = {                                               // overlay.swift:485
    PS5: 'No picture? Turn off HDCP on the PS5', PS4: 'No picture? Set 1080p, HDCP off',
    Xbox: 'No picture? Turn off HDCP', Switch: 'No picture? Dock the Switch', PC: 'No picture? Check resolution and Hz'
  };
  var STIL_KURZ = ['Natural', 'Vivid', 'Bright', 'Dark'];            // overlay.swift:334
  var STIL_WERTE = [[0, 1, 1, 1], [0.01, 1.08, 1.22, 1.0], [0.05, 0.96, 1.05, 1.15], [-0.02, 1.12, 0.9, 0.94]]; // overlay.swift:335
  var STIL_FARBEN = [['#5B3A6B', '#D46A4C', '#F3B56A'], ['#5A2A8A', '#F2503A', '#FFB43A'],
                     ['#8A6A9B', '#EE9A80', '#FAD5A0'], ['#2A1C36', '#7A3A30', '#A4703C']]; // einstellungen.swift:2021
  var ZIELE = [{ t: '1440p', b: 2560, h: 1440 }, { t: '4K', b: 3840, h: 2160 }, { t: '5K', b: 5120, h: 2880 },
               { t: '6K', b: 6144, h: 3456 }, { t: '8K', b: 7680, h: 4320 }];   // hochskalieren.swift:29
  var EQ_NAMEN = ['Flat', 'Footsteps / FPS', 'Bass boost', 'Voice / Dialog', 'Night mode', 'Headphones', 'Custom'];
  var EQ_KURZ = ['Flat', 'FPS', 'Bass', 'Voice', 'Night', 'Phones', 'Custom'];  // einstellungen.swift:2576
  var EQ_WERTE = [[0, 0, 0, 0, 0, 0, 0, 0, 0, 0], [-4, -3, -2, -1, 0, 1, 3, 4, 2, 0], [6, 5, 3, 1, 0, 0, 0, 0, 0, 0],
                  [-3, -2, -1, 0, 1, 2, 3, 2, 0, -1], [-3, -2, -1, 0, 0, 0, 1, 1, 0, 0], [2, 2, 1, 0, 0, 0, -1, -2, -1, 0]]; // tonweg.swift:445–450
  var EQ_HZ = ['31', '62', '125', '250', '500', '1k', '2k', '4k', '8k', '16k'];
  var SEITEN = [
    { id: 'quelle', name: 'Source' }, { id: 'bild', name: 'Picture' }, { id: 'fluessig', name: 'Smoothness' },
    { id: 'ton', name: 'Sound' }, { id: 'anzeige', name: 'Display' }, { id: 'profile', name: 'Profiles' },
    { id: 'mac', name: 'Mac & Controller' }
  ];                                                                  // einstellungen.swift:875–879
  var TASTEN = [['Tab', 'Menu', 'menue'], ['E', 'Settings', 'menue'], ['F', 'Full screen', 'voll'], ['P', 'Screenshot', 'foto'],
                ['R', 'Record', 'aufnahme'], ['⇧ R', 'Clip 30 s', 'clip'], ['⇧ ⌘ R', 'Restart card', 'neustart'],
                ['Q', 'Source', 'quelle'], ['I', 'Stats', 'stats'], ['V', 'Before/after', 'vergleich'], ['O', 'Hold = original', 'original'],
                ['+  −', 'Volume', 'lauter'], ['M', 'Mute', 'stumm'], ['Esc', 'Close', 'menue-zu']]; // einstellungen.swift:2662

  var GRUND = {
    quelle: 'karte', aufl: 0, hz: 0, format: 2, direkt: true, hdr: true, hdrHell: 0, konsole: 0,
    hell: 0, kontrast: 1, saett: 1, gamma: 1, schaerfe: 0,
    groesse: 1, hoch: 0, ziel: 'auto', verlauf: true, darst: 1,
    farbraum: 0, kurve: 0, bereich: 0,
    fk: true, temp: 0, toen: 0, dyn: 0, vergleich: false,
    fg: false, spiel: 0, methode: 1, llGroesse: 0, superRes: false, qual: 1, artefakt: 0, schmier: 0, detail: 0, hud: true, minimap: 0,
    laut: 1, stumm: false, eqAn: false, eqVor: 0, baender: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0], puffer: 1, rate48: true, verz: 0,
    stats: 2, ecke: 0, obs: false, vollStart: false, oben: false, autoVerb: true, ruhig: false, intro: true, clips: false,
    lade: false, mikro: false,
    ps: { an: false, gekoppelt: false, verb: false, weg: 0, aufl: 1, bit: 1, hdr: true, haptik: 2, trigger: true },
    xb: { an: false, verb: false, aufl: 1, bit: 0, rumble: true, zweiter: false }
  };
  var RESET = {
    bild: ['hell', 'kontrast', 'saett', 'gamma', 'schaerfe', 'groesse', 'hoch', 'ziel', 'verlauf', 'darst', 'farbraum', 'kurve', 'bereich', 'fk', 'temp', 'toen', 'dyn', 'vergleich'],
    fluessig: ['fg', 'spiel', 'methode', 'llGroesse', 'superRes', 'qual', 'artefakt', 'schmier', 'detail', 'hud', 'minimap'],
    ton: ['laut', 'stumm', 'eqAn', 'eqVor', 'baender', 'puffer', 'rate48', 'verz']
  };
  var PROFIL_SCHLUESSEL = RESET.bild.concat(RESET.fluessig, RESET.ton, ['aufl', 'hz']);

  var z = kopie(GRUND);
  var seite = 'quelle';
  var menueOffen = true, startOffen = false, offen = false, introLaeuft = null;
  var rec = false, recSek = 0, recUhr = null;
  var profile = [], aktivProfil = null, profilEntwurf = '';
  var latVorher = null;
  var schritt = 0;
  var zuletzt = [];
  var startWahl = 0;
  var neustartLaeuft = false, testLaeuft = false;
  var upds = [];

  // ---------------------------------------------------------------- Elemente
  var launch = document.getElementById('tour-launch');
  var spiel = q('.tour-spiel'), rahmen = q('.tour-rahmen');
  var video = q('.tour-video'), videoOrig = q('.tour-video-orig'), tonung = q('.tour-tonung');
  var statsEl = q('.tour-stats'), recEl = q('.tour-rec'), hwEl = q('.tour-hinweis'), blitz = q('.tour-blitz');
  var menue = q('.tour-menue'), tabs = q('.tour-tabs'), tafel = q('.tour-tafel'), inhalt = q('.tour-tafel-inhalt');
  var fussText = q('.tour-fuss span'), nrEl = q('.tour-nr'), titelEl = q('.tour-titel'), resetK = q('.tour-reset');
  var startEl = q('.tour-start'), startListe = q('.tour-start-liste'), zuletztEl = q('.tour-zuletzt');
  var introCv = q('.tour-intro-flaeche');
  var menueK = q('[data-aktion="menue"]');
  var keinBild = mk('div', 'tour-keinbild tour-mono');
  spiel.appendChild(keinBild);
  introCv.hidden = true;
  app.tabIndex = -1;

  // ---------------------------------------------------------------- abgeleitete Werte
  function metal() { return z.darst !== 0; }
  function remote() { return z.quelle !== 'karte'; }
  function rp() { return z.quelle === 'ps' ? z.ps : z.xb; }
  function hdrAn() {
    if (z.quelle === 'ps') return z.ps.verb && z.ps.hdr;
    if (z.quelle === 'xbox') return false;
    return z.direkt && z.hdr && metal();
  }
  function quellH() { return remote() ? (rp().aufl ? 1080 : 720) : AUFL_H[z.aufl]; }
  function quellB() { return remote() ? (rp().aufl ? 1920 : 1280) : AUFL_B[z.aufl]; }
  function quellHz() { return remote() ? 60 : HZ[z.hz]; }
  function hatBild() { return !remote() || rp().verb; }
  function formatZeile() {
    if (!remote()) return [AUFL[z.aufl], HZ[z.hz] + ' Hz', hdrAn() ? 'HDR' : 'SDR'].join(' · ');
    if (!rp().verb) return 'Not connected';
    return z.quelle === 'ps' ? [(z.ps.aufl ? '1080p' : '720p'), hdrAn() ? 'HDR' : 'SDR'].join(' · ')
                             : [(z.xb.aufl ? '1080p' : '720p'), 'SDR'].join(' · ');
  }
  function fgAktiv() { return z.fg && metal(); }
  function spielFps() { return z.spiel ? [0, 30, 40, 60][z.spiel] : (quellHz() >= 120 ? 60 : 30); }
  function ausgabeFps(g) { return g <= 40 ? 60 : 120; }                // 30→60, 40→60, 60→120 (einstellungen.swift:2420)
  function methodeName() { return z.methode === 0 ? 'Low latency' : 'Built-in'; }
  function fpsZeile() {
    if (!hatBild()) return '– fps';
    return fgAktiv() ? spielFps() + ' → ' + ausgabeFps(spielFps()) + ' fps' : quellHz() + ' fps';
  }
  function zielListe() { return ZIELE.filter(function (x) { return x.h > quellH(); }); }
  function zielWirksam() {
    if (z.ziel === 'auto') return null;
    var l = zielListe();
    for (var i = 0; i < l.length; i++) if (l[i].t === z.ziel) return l[i];
    return null;
  }
  function hochZeile() {
    if (!z.hoch || !metal()) return '';
    var w = zielWirksam();
    return ['', 'MetalFX', 'MetalFX + Sharpen'][z.hoch] + ' · ' + (w ? w.t : 'Auto');
  }
  function llQuelle() { return remote() ? !hdrAn() : (AUFL[z.aufl] === '1080p' && !hdrAn()); }
  function stilIndex() {
    for (var i = 0; i < STIL_WERTE.length; i++) {
      var w = STIL_WERTE[i];
      if (Math.abs(w[0] - z.hell) < 0.004 && Math.abs(w[1] - z.kontrast) < 0.004 && Math.abs(w[2] - z.saett) < 0.004 && Math.abs(w[3] - z.gamma) < 0.004) return i;
    }
    return -1;
  }
  function plus(v) { return (v >= 0 ? '+' : '−') + Math.round(Math.abs(v * 100)); }
  function prozent(v) { return Math.round(v * 100) + '%'; }
  function zeit(s) { return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }

  // ---------------------------------------------------------------- Hinweis (wie daten.hinweis in der App)
  var hwUhr = null;
  function hinweis(t, unter, pegel) {
    hwEl.textContent = '';
    hwEl.appendChild(mk('span', 'tour-hw-t', t));
    if (unter) hwEl.appendChild(mk('span', 'tour-hw-u', unter));
    if (pegel != null) {
      var b = mk('span', 'tour-hw-pegel'), f = mk('i');
      f.style.width = clamp(pegel / 2) * 100 + '%';
      b.appendChild(f); hwEl.appendChild(b);
    }
    hwEl.classList.remove('da');
    void hwEl.offsetWidth;
    hwEl.classList.add('da');
    clearTimeout(hwUhr);
    hwUhr = setTimeout(function () { hwEl.classList.remove('da'); }, 2600);
  }

  // ---------------------------------------------------------------- Bedienteile
  // Jedes Teil: { el, ziel (Element für aria-labelledby), upd(aus) }
  function fertig(o) {
    if (o && o.nach) o.nach();
    refresh();
    if (o && o.info) hinweis(typeof o.info === 'function' ? o.info() : o.info, o.infoUnter);
  }

  function seg(werte, get, set, o) {
    o = o || {};
    var box = mk('div', 'tour-seg' + (o.breit ? ' breit' : ''));
    box.setAttribute('role', 'radiogroup');
    if (o.label) box.setAttribute('aria-label', o.label);
    var block = mk('span', 'tour-seg-block');
    block.setAttribute('aria-hidden', 'true');
    box.appendChild(block);
    box.style.setProperty('--n', werte.length);
    var ks = werte.map(function (w, i) {
      var b = mk('button', 'tour-seg-k', w);
      b.type = 'button';
      b.setAttribute('role', 'radio');
      b.addEventListener('click', function () { waehle(i); });
      b.addEventListener('keydown', function (e) {
        var d = 0;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') d = 1;
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') d = -1;
        if (!d) return;
        e.preventDefault();
        var n = ((get() < 0 ? 0 : get()) + d + werte.length) % werte.length;
        waehle(n);
        ks[n].focus();
      });
      box.appendChild(b);
      return b;
    });
    function waehle(i) { if (box.classList.contains('aus') || i === get()) return; set(i); fertig(o); }
    return {
      el: box, ziel: box,
      upd: function (aus) {
        var g = get();
        box.style.setProperty('--i', g < 0 ? 0 : g);
        box.classList.toggle('leer', g < 0);
        box.classList.toggle('aus', !!aus);
        box.setAttribute('aria-disabled', aus ? 'true' : 'false');
        ks.forEach(function (b, i) {
          var an = i === g;
          b.classList.toggle('an', an);
          b.setAttribute('aria-checked', an ? 'true' : 'false');
          b.tabIndex = (an || (g < 0 && i === 0)) ? 0 : -1;
        });
      }
    };
  }

  function sw(get, set, o) {
    o = o || {};
    var b = mk('button', 'tour-sw');
    b.type = 'button';
    b.setAttribute('role', 'switch');
    var t = mk('span', 'tour-sw-t');
    var box = mk('span', 'tour-sw-box');
    box.appendChild(mk('span', 'tour-sw-block'));
    b.appendChild(t); b.appendChild(box);
    if (o.probier) b.dataset.probier = o.probier;
    b.addEventListener('click', function () {
      if (b.getAttribute('aria-disabled') === 'true') return;
      set(!get());
      fertig(o);
    });
    return {
      el: b, ziel: b,
      upd: function (aus) {
        var w = !!get();
        b.setAttribute('aria-checked', w ? 'true' : 'false');
        b.setAttribute('aria-disabled', aus ? 'true' : 'false');
        b.classList.toggle('an', w);
        t.textContent = w ? 'On' : 'Off';
      }
    };
  }

  function sel(werte, get, set, o) {
    o = o || {};
    var s = mk('select', 'tour-sel');
    var schluessel = '';
    function baue() {
      var w = typeof werte === 'function' ? werte() : werte;
      var k = w.join('|');
      if (k === schluessel) return w;
      schluessel = k;
      s.textContent = '';
      if (!w.length) {
        var p = mk('option', '', o.platzhalter || '—');
        p.value = '-1'; p.disabled = true;
        s.appendChild(p);
      }
      w.forEach(function (x, i) {
        var op = mk('option', '', x);
        op.value = String(i);
        s.appendChild(op);
      });
      return w;
    }
    baue();
    s.addEventListener('change', function () { set(parseInt(s.value, 10)); fertig(o); });
    return {
      el: s, ziel: s,
      upd: function (aus) {
        var w = baue();
        s.disabled = !!aus || !w.length;
        qa('option', s).forEach(function (op, i) { op.disabled = !w.length || (o.aktiv ? !o.aktiv(i) : false); });
        s.value = w.length ? String(Math.max(0, get())) : '-1';
      }
    };
  }

  function regler(min, max, step, get, set, fmt, o) {
    o = o || {};
    var w = mk('div', 'tour-regler' + (o.mitte ? ' mitte' : ''));
    var i = mk('input');
    i.type = 'range'; i.min = min; i.max = max; i.step = step;
    var v = mk('span', 'tour-regler-w');
    w.appendChild(i); w.appendChild(v);
    if (o.verlauf) w.style.setProperty('--verlauf', o.verlauf);
    i.addEventListener('input', function () { set(parseFloat(i.value)); refresh(); });
    i.addEventListener('change', function () { if (o.nach) o.nach(); });
    i.addEventListener('dblclick', function () { if (o.neutral != null) { set(o.neutral); refresh(); } });
    return {
      el: w, ziel: i,
      upd: function (aus) {
        var g = get();
        if (String(i.value) !== String(g)) i.value = g;
        i.disabled = !!aus;
        var p = (clamp(g, min, max) - min) / (max - min);
        w.style.setProperty('--p', p);
        var n = o.neutral != null ? (o.neutral - min) / (max - min) : 0;
        w.style.setProperty('--n0', Math.min(p, n));
        w.style.setProperty('--n1', Math.max(p, n));
        v.textContent = fmt(g);
        i.setAttribute('aria-valuetext', fmt(g));
      }
    };
  }

  function knopf(label, art, tun, o) {
    o = o || {};
    var b = mk('button', 'tour-knopf ' + (art || 'neben'));
    b.type = 'button';
    b.addEventListener('click', function () {
      if (b.getAttribute('aria-disabled') === 'true') return;
      tun();
    });
    return {
      el: b, ziel: null,
      upd: function (aus) {
        var l = typeof label === 'function' ? label() : label;
        if (b.textContent !== l) b.textContent = l;
        var a = typeof art === 'function' ? art() : (art || 'neben');
        b.className = 'tour-knopf ' + a + (o.breit ? ' breit' : '');
        b.setAttribute('aria-disabled', aus ? 'true' : 'false');
      }
    };
  }

  function wert(f, unter) {
    var w = mk('span', 'tour-wert');
    var a = mk('span', 'tour-wert-o'), u = mk('span', 'tour-wert-u');
    w.appendChild(a); w.appendChild(u);
    return {
      el: w, ziel: null,
      upd: function () {
        a.textContent = f();
        var x = unter ? unter() : '';
        u.textContent = x || '';
        u.hidden = !x;
      }
    };
  }

  function zeile(titel, st, o) {
    o = o || {};
    var r = mk('div', 'tour-zeile' + (o.unten ? ' unten' : '') + (o.ohneName ? ' ohne-name' : ''));
    var l = mk('div', 'tour-zeile-l');
    var t = mk('span', 'tour-name');
    var id = neueId();
    t.id = id;
    var h = mk('span', 'tour-hw');
    l.appendChild(t); l.appendChild(h);
    r.appendChild(l);
    if (st) {
      var c = mk('div', 'tour-zeile-s');
      c.appendChild(st.el);
      r.appendChild(c);
      if (st.ziel) st.ziel.setAttribute('aria-labelledby', id);
      if (o.tipp) st.el.title = o.tipp;
    }
    upds.push(function () {
      var zeigen = o.zeige ? o.zeige() : true;
      r.hidden = !zeigen;
      if (!zeigen) return;
      var tt = typeof titel === 'function' ? titel() : titel;
      if (t.textContent !== tt) t.textContent = tt;
      var aus = o.aus ? o.aus() : false;
      r.classList.toggle('aus', aus);
      var hw = typeof o.hinweis === 'function' ? o.hinweis() : (o.hinweis || '');
      h.textContent = hw || '';
      h.hidden = !hw;
      h.classList.toggle('warn', !!(o.warn && o.warn()));
      if (st) st.upd(aus);
    });
    return r;
  }

  function modul(titel, teile, o) {
    o = o || {};
    var m = mk('section', 'tour-modul' + (o.frei ? ' frei' : ''));
    if (titel) {
      var k = mk('div', 'tour-modul-kopf');
      var t = mk('span', 'tour-mono');
      k.appendChild(t);
      if (o.rechts) k.appendChild(o.rechts.el || o.rechts);
      m.appendChild(k);
      if (typeof titel === 'function') upds.push(function () { t.textContent = titel(); });
      else t.textContent = titel;
      if (o.rechts && o.rechts.upd) {
        if (o.rechts.ziel) o.rechts.ziel.setAttribute('aria-label', o.rechtsLabel || (typeof titel === 'string' ? titel : ''));
        upds.push(function () { o.rechts.upd(false); });
      }
    }
    teile.forEach(function (x) { if (x) m.appendChild(x); });
    if (o.zeige) upds.push(function () { m.hidden = !o.zeige(); });
    return m;
  }
  function spalten(a, b) {
    var s = mk('div', 'tour-spalten');
    s.appendChild(a); s.appendChild(b);
    return s;
  }
  function notiz(text, zeige) {
    var n = mk('p', 'tour-notiz', text);
    upds.push(function () { n.hidden = zeige ? !zeige() : false; });
    return n;
  }
  function eigen(el, upd) { if (upd) upds.push(upd); return el; }

  // ---------------------------------------------------------------- Seiten
  function setzeKopf(t) { titelEl.textContent = t; }

  function seiteQuelle() {
    if (remote()) return seiteVerbindung();
    setzeKopf('Source');
    var test = knopf(function () { return testLaeuft ? 'Cancel' : 'Test'; }, 'neben', function () {
      testLaeuft = !testLaeuft;
      refresh();
      if (testLaeuft) hinweis('Test card', 'Simulated · checks what your card can do on this Mac');
    });
    var neu = knopf(function () { return neustartLaeuft ? 'Restarting …' : 'Restart'; }, 'neben', kartenNeustart);
    return [
      modul('Detected', [
        zeile('Path', wert(function () { return z.direkt && metal() ? 'Direct' : 'macOS · 8-bit'; })),
        zeile('Running', wert(function () { return AUFL[z.aufl] + ' · ' + HZ[z.hz] + ' Hz'; })),
        zeile('Color', wert(function () { return z.bereich === 2 ? 'Full' : 'Limited'; }))
      ]),
      modul('Card', [
        zeile('Test card', test, { hinweis: function () { return testLaeuft ? 'Running: simulated' : ''; }, tipp: 'Checks what your card can do on this Mac' }),
        zeile('Restart card', neu, { tipp: 'Helps when picture or sound freezes · ⇧⌘R' }),
        zeile('Resolution', sel(AUFL, function () { return z.aufl; }, function (i) { z.aufl = i; })),
        zeile('Frame rate', seg(['60 Hz', '120 Hz'], function () { return z.hz; }, function (i) { z.hz = i; })),
        zeile('Format', sel(FORMATE, function () { return z.format; }, function (i) { z.format = i; },
          { info: function () { return 'Format ' + FORMATE[z.format]; }, infoUnter: 'Read from the card itself' }))
      ]),
      modul('Path and HDR', [
        zeile('Direct', sw(function () { return z.direkt; }, function (v) { z.direkt = v; },
          { info: function () { return 'Direct ' + (z.direkt ? 'on' : 'off'); }, infoUnter: 'Fastest path, bypassing macOS: all formats, 10-bit, 4K120' }),
          { aus: function () { return !metal(); }, hinweis: function () { return metal() ? '' : 'Needs Metal rendering'; } }),
        zeile('HDR', sw(function () { return z.hdr; }, function (v) { z.hdr = v; },
          { info: function () { return z.hdr ? 'Game in HDR – 10-bit' : 'Game in SDR – 8-bit'; }, infoUnter: 'When your console sends HDR (P010 = true 10-bit)' }),
          { aus: function () { return !(metal() && z.direkt); }, hinweis: function () { return z.direkt ? '' : 'Needs Direct'; } }),
        zeile('HDR brightness', seg(['Natural', 'Bright', 'Brighter'], function () { return z.hdrHell; }, function (i) { z.hdrHell = i; }),
          { aus: function () { return !hdrAn(); } })
      ]),
      modul('Console', [
        zeile('Console', sel(KONSOLEN, function () { return z.konsole; }, function (i) { z.konsole = i; }),
          { hinweis: function () { return KONSOLE_TIPP[KONSOLEN[z.konsole]]; } })
      ])
    ];
  }

  function seiteVerbindung() {
    setzeKopf('Connection');
    var ps = z.quelle === 'ps', r = rp();
    var typ = ps ? 'PS5' : 'Xbox';
    var konto = knopf(function () { return r.an ? 'Sign out' : (ps ? 'Sign in to PSN' : 'Sign in to Xbox'); },
      function () { return r.an ? 'neben' : 'haupt'; }, function () {
        r.an = !r.an;
        if (!r.an) r.verb = false;
        refresh();
        hinweis(r.an ? 'Signed in' : 'Signed out', 'Simulated · no account is used here');
      });
    var konsole = sel(function () { return (ps || r.an) && r.an ? [typ] : []; }, function () { return 0; }, function () {},
      { platzhalter: ps ? 'Searching home network …' : 'No Xbox' });
    var koppeln = knopf('Pair…', 'haupt', function () {
      z.ps.gekoppelt = true;
      refresh();
      hinweis('PS5 paired', 'Simulated · in the app you enter the PIN from Remote Play → Link Device');
    });
    var sitzung = knopf(function () { return r.verb ? 'Disconnect' : 'Connect'; }, function () { return r.verb ? 'neben' : 'haupt'; }, function () {
      if (r.verb) { r.verb = false; refresh(); return; }
      verbinden();
    });
    var q2 = [];
    q2.push(zeile('Resolution', seg(['720p', '1080p'], function () { return r.aufl; }, function (i) { r.aufl = i; })));
    if (ps) {
      q2.push(zeile('Bitrate', seg(['15', '30', '50'], function () { return z.ps.bit; }, function (i) { z.ps.bit = i; }), { hinweis: 'Mbit/s' }));
      q2.push(zeile('HDR', sw(function () { return z.ps.hdr; }, function (v) { z.ps.hdr = v; })));
      q2.push(zeile('Vibration', seg(['Off', 'Weak', 'Normal', 'Strong'], function () { return z.ps.haptik; }, function (i) { z.ps.haptik = i; })));
      q2.push(zeile('Adaptive triggers', sw(function () { return z.ps.trigger; }, function (v) { z.ps.trigger = v; }), { hinweis: 'DualSense only' }));
    } else {
      q2.push(zeile('Bitrate limit', seg(['Auto', '10', '20', '30', '40'], function () { return z.xb.bit; }, function (i) { z.xb.bit = i; }), { hinweis: 'Mbit/s' }));
      q2.push(zeile('HDR', wert(function () { return 'SDR'; })));
      q2.push(zeile('Trigger rumble', sw(function () { return z.xb.rumble; }, function (v) { z.xb.rumble = v; })));
      q2.push(zeile('Second controller', sw(function () { return z.xb.zweiter; }, function (v) { z.xb.zweiter = v; }), { hinweis: 'Plays as player 2' }));
    }
    q2.push(zeile('Microphone', sw(function () { return z.mikro; }, function (v) { z.mikro = v; }), { aus: function () { return !r.verb; } }));

    var aktionen = mk('div', 'tour-aktionen');
    function aktion(label, art, tun, zeige) {
      var k = knopf(label, art, tun, { breit: true });
      aktionen.appendChild(k.el);
      upds.push(function () { k.el.hidden = zeige ? !zeige() : false; k.upd(false); });
    }
    aktion('Reconnect', 'neben', function () { r.verb = false; verbinden(); }, function () { return r.verb; });
    aktion(function () { return r.verb ? (ps ? 'Put console to sleep' : 'Turn off console') : 'Wake console'; }, 'neben', function () {
      if (r.verb) { r.verb = false; refresh(); hinweis(ps ? 'Console is going to sleep' : 'Console turned off', 'Simulated'); }
      else hinweis('Wake console', 'Simulated · in the app this wakes your ' + typ);
    }, function () { return ps ? z.ps.gekoppelt : r.an; });
    if (ps) aktion('Remove pairing', 'gefahr', function () { z.ps.gekoppelt = false; z.ps.verb = false; refresh(); }, function () { return z.ps.gekoppelt; });
    aktion('Back to capture card', 'neben', function () { waehleQuelle('karte'); }, null);

    return [
      modul('Console', [
        zeile(ps ? 'PSN account' : 'Microsoft account', konto),
        zeile('Console', konsole, { hinweis: function () { return r.an ? '' : (ps ? 'Turn on Remote Play' : 'Sign in first'); } }),
        ps ? zeile('Pair', koppeln, {
          zeige: function () { return !z.ps.gekoppelt; }, aus: function () { return !z.ps.an; },
          hinweis: function () { return z.ps.an ? 'Remote Play → Link Device' : 'Sign in to PSN first'; }
        }) : null,
        zeile('Session', sitzung, { aus: function () { return ps ? !z.ps.gekoppelt : !z.xb.an; } }),
        ps ? zeile('Route', seg(['Auto', 'Home', 'Internet'], function () { return z.ps.weg; }, function (i) { z.ps.weg = i; }),
          { tipp: 'Auto: direct at home, otherwise via PSN' }) : null
      ]),
      modul('Quality', q2),
      modul('Actions', [aktionen], { frei: true })
    ];
  }

  function stilKacheln() {
    var g = mk('div', 'tour-stile');
    g.setAttribute('role', 'radiogroup');
    g.setAttribute('aria-label', 'Picture style');
    var ks = STIL_KURZ.map(function (n, i) {
      var b = mk('button', 'tour-stil');
      b.type = 'button';
      b.setAttribute('role', 'radio');
      b.dataset.probier = 'stil' + i;
      var f = mk('span', 'tour-stil-f');
      f.setAttribute('aria-hidden', 'true');
      STIL_FARBEN[i].forEach(function (c) { var s = mk('i'); s.style.background = c; f.appendChild(s); });
      b.appendChild(f);
      b.appendChild(mk('span', 'tour-stil-n', n));
      b.addEventListener('click', function () { if (!metal()) return; setzeStil(i); refresh(); });
      b.addEventListener('keydown', function (e) {
        var d = (e.key === 'ArrowRight' || e.key === 'ArrowDown') ? 1 : ((e.key === 'ArrowLeft' || e.key === 'ArrowUp') ? -1 : 0);
        if (!d || !metal()) return;
        e.preventDefault();
        var n2 = ((stilIndex() < 0 ? i : stilIndex()) + d + 4) % 4;
        setzeStil(n2); refresh(); ks[n2].focus();
      });
      g.appendChild(b);
      return b;
    });
    return eigen(g, function () {
      var s = stilIndex();
      g.classList.toggle('aus', !metal());
      ks.forEach(function (b, i) {
        b.classList.toggle('an', i === s);
        b.setAttribute('aria-checked', i === s ? 'true' : 'false');
        b.tabIndex = (i === s || (s < 0 && i === 0)) ? 0 : -1;
        b.setAttribute('aria-disabled', metal() ? 'false' : 'true');
      });
    });
  }
  function setzeStil(i) { var w = STIL_WERTE[i]; z.hell = w[0]; z.kontrast = w[1]; z.saett = w[2]; z.gamma = w[3]; }

  function seiteBild() {
    setzeKopf('Picture');
    var nm = function () { return !metal(); };
    function br(titel, k, min, max, fmt, neutral) {
      return zeile(titel, regler(min, max, 0.01, function () { return z[k]; }, function (v) { z[k] = v; }, fmt, { neutral: neutral, mitte: true }), { aus: nm, unten: true });
    }
    var wb = function () { return !metal() || !z.fk; };
    function fr(titel, k, verlauf) {
      return zeile(titel, regler(-1, 1, 0.01, function () { return z[k]; }, function (v) { z[k] = v; }, plus, { neutral: 0, mitte: true, verlauf: verlauf }), { aus: wb, unten: true });
    }
    var zielSel = sel(function () { return ['Auto'].concat(zielListe().map(function (x) { return x.t; })); },
      function () { var l = zielListe(); for (var i = 0; i < l.length; i++) if (l[i].t === z.ziel) return i + 1; return 0; },
      function (i) { z.ziel = i === 0 ? 'auto' : zielListe()[i - 1].t; });
    return [
      notiz('Needs Metal rendering', nm),
      modul(function () { return 'Picture style' + (stilIndex() < 0 ? ' · custom' : ''); }, [stilKacheln()], { frei: true }),
      spalten(
        modul('Fine-tuning', [
          br('Brightness', 'hell', -0.5, 0.5, plus, 0),
          br('Contrast', 'kontrast', 0.5, 1.5, prozent, 1),
          br('Saturation', 'saett', 0, 2, prozent, 1),
          br('Gamma', 'gamma', 0.5, 2, function (v) { return v.toFixed(2); }, 1),
          zeile('Sharpness', regler(0, 1, 0.01, function () { return z.schaerfe; }, function (v) { z.schaerfe = v; },
            function (v) { return String(Math.round(v * 100)); }, { neutral: 0 }), { aus: nm, unten: true })
        ], { frei: true }),
        modul('Size and path', [
          zeile('Picture size', seg(['Fit', 'Fill', 'Stretch'], function () { return z.groesse; }, function (i) { z.groesse = i; }, { breit: true }), { unten: true }),
          zeile('Upscaling', sel(['Off', 'MetalFX', 'MetalFX + Sharpen'], function () { return z.hoch; }, function (i) { z.hoch = i; }), { aus: nm }),
          zeile('Target', zielSel, {
            zeige: function () { return z.hoch > 0; }, aus: nm, tipp: 'The size MetalFX upscales to',
            hinweis: function () {
              var w = zielWirksam();
              if (!zielListe().length) return 'Auto only';
              if (w && (w.t === '8K' || w.t === '6K')) return 'Uses lots of memory';
              return w ? w.b + '×' + w.h : 'Window size';
            }
          }),
          zeile('Smooth gradients', sw(function () { return z.verlauf; }, function (v) { z.verlauf = v; },
            { info: function () { return 'Smooth gradients ' + (z.verlauf ? 'on' : 'off'); }, infoUnter: 'Removes banding in skies and dark scenes' }), { aus: nm }),
          zeile('Rendering', sel(['macOS', 'Metal Direct', 'Metal VRR', 'Automatic'], function () { return z.darst; }, function (i) { z.darst = i; }),
            { hinweis: function () { return ['Most compatible', 'Fastest', 'ProMotion', 'VRR or Direct'][z.darst]; } })
        ])
      ),
      modul('Color rendering', [
        zeile('Color space', sel(['sRGB / Rec.709', 'Display P3', 'Adobe RGB'], function () { return z.farbraum; }, function (i) { z.farbraum = i; }),
          { aus: function () { return !metal() || hdrAn(); }, hinweis: function () { return hdrAn() ? 'BT.2020 in HDR' : ['Accurate', 'More vivid', 'Most vivid'][z.farbraum]; } }),
        zeile('Tone curve', sel(['Gamma 2.2', 'Gamma 2.4', 'Rec.709 (legacy)'], function () { return z.kurve; }, function (i) { z.kurve = i; }),
          { aus: function () { return !metal() || hdrAn(); } }),
        zeile('Color range', sel(['Automatic · limited', 'Limited (16–235)', 'Full (0–255)'], function () { return z.bereich; }, function (i) { z.bereich = i; }), { aus: nm })
      ]),
      modul(null, [
        zeile('Color correction', sw(function () { return z.fk; }, function (v) { z.fk = v; }), { aus: nm }),
        zeile('Before/after', sw(function () { return z.vergleich; }, function (v) { z.vergleich = v; }),
          { aus: nm, tipp: 'Original on the left, yours on the right · V · hold O for the original' })
      ]),
      modul('White balance', [
        fr('Temperature', 'temp', 'linear-gradient(90deg,#4A7BE0,#B9B4C8,#F0A04A)'),
        fr('Tint', 'toen', 'linear-gradient(90deg,#3FBF6A,#B9B4C8,#D04FC0)'),
        fr('Vibrance', 'dyn', 'linear-gradient(90deg,rgba(255,255,255,.22),#E8875A)')
      ], { frei: true })
    ];
  }

  function seiteFluessig() {
    setzeKopf('Smoothness');
    var nm = function () { return !metal(); };
    var jetzt = mk('div', 'tour-live tour-mono');
    var jq = mk('i'), jt = mk('span');
    jetzt.appendChild(jq); jetzt.appendChild(jt);
    var an = function () { return z.fg; };
    return [
      notiz('Needs Metal rendering', nm),
      modul('Frame generation', [
        zeile('Frame gen', sw(function () { return z.fg; }, function (v) { z.fg = v; latVorher = null; }, { probier: 'fg' }), { aus: nm }),
        eigen(jetzt, function () {
          jetzt.classList.toggle('an', fgAktiv());
          jt.textContent = fpsZeile() + (fgAktiv() ? '  ·  ' + methodeName() : '');
        })
      ]),
      modul('Game runs at', [
        zeile('Game runs at', seg(['Auto', '30', '40', '60'], function () { return z.spiel; }, function (i) { z.spiel = i; }, { breit: true, label: 'Game runs at' }),
          { unten: true, ohneName: true, tipp: 'A fixed value helps pacing repair' })
      ], { zeige: an, frei: true }),
      modul('Method', [
        zeile('Method', sel(['Low latency', 'Built-in'], function () { return z.methode; }, function (i) { z.methode = i; },
          { aktiv: function (i) { return i === 1 || llQuelle() || z.methode === 0; } }), {
          aus: nm,
          hinweis: function () {
            if (z.methode === 0) return llQuelle() ? 'Apple · 1080p SDR' : '1080p SDR only';
            return 'Bypass · 4K HDR';
          },
          warn: function () { return z.methode === 0 && !llQuelle(); }
        }),
        zeile('Processing size', seg(['1080p', '720p'], function () { return z.llGroesse; }, function (i) { z.llGroesse = i; }),
          { zeige: function () { return z.methode === 0 && llQuelle(); }, aus: nm, tipp: '720p is about twice as fast, but softer' }),
        zeile('Super resolution', sw(function () { return z.superRes; }, function (v) { z.superRes = v; }),
          { zeige: function () { return z.methode === 0 && llQuelle() && z.llGroesse === 1; }, aus: nm })
      ], { zeige: an }),
      modul('Fine-tuning', [
        zeile('Quality', seg(['Fast', 'Balanced'], function () { return z.qual; }, function (i) { z.qual = i; }), { aus: nm, tipp: 'Balanced smears less, Fast saves GPU power' }),
        zeile('Artifact style', seg(['Precise', 'Wavy'], function () { return z.artefakt; }, function (i) { z.artefakt = i; }), { aus: nm, tipp: 'Precise for camera turns, Wavy for fences and grids' }),
        zeile('Smear guard', seg(['Normal', 'Strong', 'Max'], function () { return z.schmier; }, function (i) { z.schmier = i; }), { aus: nm, tipp: 'Prefers the real frame for smoke and sparks' }),
        zeile('Detail', seg(['Auto', 'Soft', 'Sharp'], function () { return z.detail; }, function (i) { z.detail = i; }),
          { aus: function () { return !metal() || z.methode !== 1; }, tipp: 'Auto: Sharp for 30–40 fps games' }),
        zeile('HUD guard', sw(function () { return z.hud; }, function (v) { z.hud = v; }), { aus: nm, tipp: 'Keeps text, crosshairs and gauges sharp' }),
        zeile('Minimap', seg(['Smooth', 'Blend', 'Real'], function () { return z.minimap; }, function (i) { z.minimap = i; }), { aus: nm, tipp: 'Smooth can smear slightly, Real stays sharp' })
      ], { zeige: an })
    ];
  }

  function eqFeld() {
    var f = mk('div', 'tour-eq');
    var nullLinie = mk('span', 'tour-eq-null');
    nullLinie.setAttribute('aria-hidden', 'true');
    f.appendChild(nullLinie);
    var bs = EQ_HZ.map(function (hz, i) {
      var s = mk('div', 'tour-eq-band');
      s.setAttribute('role', 'slider');
      s.tabIndex = 0;
      s.setAttribute('aria-label', hz + ' Hz');
      s.setAttribute('aria-valuemin', '-12');
      s.setAttribute('aria-valuemax', '12');
      var spur = mk('span', 'tour-eq-spur'), bar = mk('i');
      spur.appendChild(bar);
      s.appendChild(spur);
      s.appendChild(mk('span', 'tour-eq-hz', hz));
      function setze(v) {
        v = Math.max(-12, Math.min(12, Math.round(v)));
        if (v === z.baender[i] && z.eqAn) return;
        z.baender[i] = v; z.eqVor = 6; z.eqAn = true;
        refresh();
      }
      function ausY(e) {
        var r = spur.getBoundingClientRect();
        setze(12 - (e.clientY - r.top) / r.height * 24);
      }
      s.addEventListener('pointerdown', function (e) {
        e.preventDefault();
        s.focus();
        if (s.setPointerCapture) s.setPointerCapture(e.pointerId);
        ausY(e);
        function zieh(ev) { ausY(ev); }
        function los() { s.removeEventListener('pointermove', zieh); s.removeEventListener('pointerup', los); s.removeEventListener('pointercancel', los); }
        s.addEventListener('pointermove', zieh);
        s.addEventListener('pointerup', los);
        s.addEventListener('pointercancel', los);
      });
      s.addEventListener('dblclick', function () { setze(0); });
      s.addEventListener('keydown', function (e) {
        var d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 3, PageDown: -3 }[e.key];
        if (e.key === 'Home') d = 12 - z.baender[i];
        if (e.key === 'End') d = -12 - z.baender[i];
        if (d == null) return;
        e.preventDefault();
        setze(z.baender[i] + d);
      });
      f.appendChild(s);
      return { s: s, bar: bar };
    });
    return eigen(f, function () {
      f.classList.toggle('aus', !z.eqAn);
      bs.forEach(function (b, i) {
        var v = z.baender[i];
        b.bar.style.height = Math.abs(v) / 12 * 50 + '%';
        b.bar.style.top = v >= 0 ? (50 - v / 12 * 50) + '%' : '50%';
        b.s.setAttribute('aria-valuenow', String(v));
        b.s.setAttribute('aria-valuetext', (v > 0 ? '+' : '') + v + ' dB');
      });
    });
  }

  function seiteTon() {
    setzeKopf('Sound');
    var eqSchalter = sw(function () { return z.eqAn; }, function (v) {
      if (v && z.eqVor === 0 && z.baender.every(function (b) { return b === 0; })) { z.eqVor = 1; z.baender = EQ_WERTE[1].slice(); }
      z.eqAn = v;
    });
    var lautWert = mk('span', 'tour-laut-w');
    return [
      modul('Devices', [
        zeile('Input', sel(function () {
          if (remote()) return ['Remote Play (stream)'];
          return z.direkt && metal() ? ['Capture card (direct USB)'] : ['Off', 'Capture card'];
        }, function () { return remote() || (z.direkt && metal()) ? 0 : 1; }, function () {}), { aus: remote }),
        zeile('Output', sel(['System output'], function () { return 0; }, function () {}))
      ]),
      modul('Volume', [
        zeile('Volume', regler(0, 2, 0.05, function () { return Math.min(2, z.laut); }, function (v) { z.laut = v; z.stumm = false; },
          function (v) { return Math.round(v * 100) + ' %'; }, { neutral: 1 }), { unten: true, ohneName: true, tipp: 'Above 100% is boosted', hinweis: function () { return z.stumm ? 'Muted' : (z.laut > 1 ? 'Boosted' : ''); } })
      ], { frei: true, rechts: eigen(lautWert, function () { lautWert.textContent = Math.round(z.laut * 100) + ' %'; }) }),
      modul('Equalizer', [
        zeile('Preset', seg(EQ_KURZ, function () { return z.eqAn ? z.eqVor : 0; }, function (i) {
          z.eqAn = true; z.eqVor = i;
          if (i < 6) z.baender = EQ_WERTE[i].slice();
        }, { breit: true, label: 'Equalizer preset', info: function () { return EQ_NAMEN[z.eqVor]; } }), { unten: true }),
        eqFeld()
      ], { frei: true, rechts: eqSchalter, rechtsLabel: 'Equalizer' }),
      modul('Playback', [
        zeile('Buffer', seg(['Fast', 'Normal', 'Safe'], function () { return z.puffer; }, function (i) { z.puffer = i; }), { tipp: 'If it crackles, choose Safe' }),
        zeile('Output at 48 kHz', sw(function () { return z.rate48; }, function (v) { z.rate48 = v; })),
        zeile('Audio delay', regler(0, 100, 5, function () { return z.verz; }, function (v) { z.verz = v; }, function (v) { return Math.round(v) + ' ms'; }, { neutral: 0 }),
          { unten: true, tipp: 'About 20 ms with Smoothness' })
      ])
    ];
  }

  function seiteAnzeige() {
    setzeKopf('Display');
    var tasten = mk('div', 'tour-tasten');
    TASTEN.forEach(function (t) {
      var b = mk('button', 'tour-taste');
      b.type = 'button';
      var k = mk('span', 'tour-mono', t[0]);
      b.appendChild(k);
      b.appendChild(mk('span', '', t[1]));
      b.addEventListener('click', function () { tu(t[2]); });
      tasten.appendChild(b);
    });
    var aufn = knopf(function () { return rec ? 'Stop recording' : 'Start recording'; }, function () { return rec ? 'gefahr' : 'neben'; }, function () { tu('aufnahme'); });
    return [
      spalten(
        modul('On-screen stats', [
          zeile('Stats', seg(['Off', 'Dot', 'Full'], function () { return z.stats; }, function (i) { z.stats = i; }), { tipp: 'Dot = live dot, I shows numbers · Full = all values' }),
          zeile('Corner', seg(['Left', 'Right'], function () { return z.ecke; }, function (i) { z.ecke = i; }), { aus: function () { return z.stats === 0; } }),
          zeile('Send to OBS', sw(function () { return z.obs; }, function (v) { z.obs = v; },
            { info: function () { return 'Send to OBS ' + (z.obs ? 'on' : 'off'); }, infoUnter: 'Shares the picture with OBS through Syphon' }), { hinweis: 'Via Syphon' })
        ]),
        modul('Window', [
          zeile('Start in full screen', sw(function () { return z.vollStart; }, function (v) { z.vollStart = v; })),
          zeile('Full screen on', sel(['Automatic'], function () { return 0; }, function () {}), { aus: function () { return true; } }),
          zeile('Always on top', sw(function () { return z.oben; }, function (v) { z.oben = v; })),
          zeile('Auto connect', sw(function () { return z.autoVerb; }, function (v) { z.autoVerb = v; })),
          zeile('Reduce motion', sw(function () { return z.ruhig; }, function (v) { z.ruhig = v; })),
          zeile('Show intro', sw(function () { return z.intro; }, function (v) { z.intro = v; }))
        ])
      ),
      modul('Recording', [
        zeile('Screenshots', knopf('Pictures/Bypass', 'neben', function () { hinweis('Screenshots', 'PNG, also copied to the clipboard'); })),
        zeile('Recordings', knopf('Movies/Bypass', 'neben', function () { hinweis('Recordings', 'HEVC, 10-bit in HDR, with game audio'); })),
        zeile('Keep last 30 s', sw(function () { return z.clips; }, function (v) { z.clips = v; }), { tipp: '⇧R saves them as a clip' }),
        zeile('Record now', aufn, { hinweis: function () { return rec ? 'Recording for ' + zeit(recSek) : ''; } })
      ]),
      modul('Shortcuts', [tasten], { frei: true })
    ];
  }

  function zusammenfassung(p) {
    var s = stilIndexVon(p);
    return [p.fg ? 'Frame gen on' : 'Frame gen off', s < 0 ? 'custom picture' : STIL_KURZ[s]]
      .concat(p.fk && (p.temp || p.toen || p.dyn) ? ['Color'] : [])
      .concat([AUFL[p.aufl] + ' · ' + HZ[p.hz] + ' Hz']).join(' · ');
  }
  function stilIndexVon(p) {
    var a = { hell: z.hell, kontrast: z.kontrast, saett: z.saett, gamma: z.gamma };
    z.hell = p.hell; z.kontrast = p.kontrast; z.saett = p.saett; z.gamma = p.gamma;
    var s = stilIndex();
    z.hell = a.hell; z.kontrast = a.kontrast; z.saett = a.saett; z.gamma = a.gamma;
    return s;
  }

  function seiteProfile() {
    setzeKopf('Profiles');
    var zeilen = profile.map(function (p) {
      var r = mk('div', 'tour-profil-k');
      var laden = knopf(p.name === aktivProfil ? 'Reload' : 'Load', 'neben', function () {
        PROFIL_SCHLUESSEL.forEach(function (k) { z[k] = kopie(p.werte[k]); });
        aktivProfil = p.name;
        renderSeite('profile');
        hinweis('Profile “' + p.name + '” loaded');
      });
      var weg = mk('button', 'tour-knopf neben tour-weg');
      weg.type = 'button';
      weg.setAttribute('aria-label', 'Delete profile “' + p.name + '”');
      weg.title = 'Delete';
      weg.addEventListener('click', function () {
        profile = profile.filter(function (x) { return x !== p; });
        if (aktivProfil === p.name) aktivProfil = null;
        renderSeite('profile');
        hinweis('Profile “' + p.name + '” deleted');
        var f = q('.tour-feld', inhalt);
        if (f) f.focus();
      });
      laden.upd(false);
      r.appendChild(laden.el); r.appendChild(weg);
      var zr = zeile(p.name, { el: r, upd: function () {} }, { hinweis: zusammenfassung(p.werte) });
      if (p.name === aktivProfil) zr.classList.add('aktiv');
      return zr;
    });
    if (!zeilen.length) zeilen.push(zeile('No profiles yet', null));
    var reihe = mk('form', 'tour-neu');
    var feld = mk('input', 'tour-feld');
    feld.type = 'text';
    feld.placeholder = 'Name, e.g. Astro Bot';
    feld.maxLength = 40;
    feld.value = profilEntwurf;
    feld.setAttribute('aria-label', 'Profile name');
    feld.addEventListener('input', function () { profilEntwurf = feld.value; });
    var speichern = mk('button', 'tour-knopf haupt', 'Save');
    speichern.type = 'submit';
    speichern.title = 'Saves Picture, Color, Smoothness, Sound and the card mode';
    reihe.appendChild(feld); reihe.appendChild(speichern);
    reihe.addEventListener('submit', function (e) {
      e.preventDefault();
      var n = feld.value.trim() || ('Profile ' + (profile.length + 1));
      var werte = {};
      PROFIL_SCHLUESSEL.forEach(function (k) { werte[k] = kopie(z[k]); });
      profile = profile.filter(function (x) { return x.name !== n; });
      profile.push({ name: n, werte: werte });
      aktivProfil = n;
      profilEntwurf = '';
      renderSeite('profile');
      hinweis('Profile “' + n + '” saved');
      var f = q('.tour-feld', inhalt);
      if (f) f.focus();
    });
    return [modul('Game profiles', zeilen), modul('New profile', [reihe], { frei: true })];
  }

  function seiteMac() {
    setzeKopf('Mac & Controller');
    var bsp = mk('span', 'tour-mono tour-bsp', 'Example');
    var urteil = mk('div', 'tour-urteil');
    urteil.appendChild(mk('i'));
    urteil.appendChild(mk('span', '', 'Good for 4K'));
    var liste = mk('ol', 'tour-empf');
    ['Rendering Automatic · Direct', 'Smooth · 120 fps', 'Full screen 120 Hz', 'MetalFX + Sharpen'].forEach(function (t, i) {
      var li = mk('li');
      li.appendChild(mk('span', 'tour-mono', ('0' + (i + 1)).slice(-2)));
      li.appendChild(mk('span', '', t));
      liste.appendChild(li);
    });
    var emp = knopf('Apply recommended', 'haupt', function () {
      latVorher = null;
      z.darst = 3; z.direkt = true; z.fg = true; z.qual = 1;
      z.hoch = quellB() <= 1920 ? 2 : 0;
      z.vollStart = true;
      refresh();
      hinweis('Recommended settings applied');
    }, { breit: true });
    var lat = knopf(function () { return latAktiv() ? 'Restore previous' : 'Lowest latency'; }, 'neben', lowestLatency, { breit: true });
    var kn = mk('div', 'tour-aktionen');
    kn.appendChild(emp.el); kn.appendChild(lat.el);
    upds.push(function () { emp.upd(false); lat.upd(false); });
    var kTest = knopf(function () { return testLaeuft ? 'Cancel' : 'Test'; }, 'neben', function () {
      testLaeuft = !testLaeuft; refresh();
      if (testLaeuft) hinweis('Card test', 'Simulated · checks what your card can do on this Mac');
    });
    return [
      spalten(
        mk('div', 'tour-stapel'),
        mk('div', 'tour-stapel')
      ),
      null
    ].filter(Boolean).map(function (s) {
      var links = s.children[0], rechts = s.children[1];
      links.appendChild(modul('Your Mac', [
        zeile('Chip', wert(function () { return 'M3 Max'; })),
        zeile('Memory', wert(function () { return '64 GB'; })),
        zeile('Display', wert(function () { return '120 Hz'; }, function () { return 'HDR'; })),
        urteil
      ], { rechts: bsp }));
      links.appendChild(modul('Recommended', [liste, kn], { frei: true }));
      rechts.appendChild(modul('Your card', [
        zeile('Card test', kTest, {
          aus: remote,
          hinweis: function () { return remote() ? 'No card' : (testLaeuft ? 'Running: simulated' : 'Not tested'); }
        })
      ]));
      rechts.appendChild(modul('Controller', [
        zeile('Charge only', sw(function () { return z.lade; }, function (v) { z.lade = v; },
          { info: function () { return 'Charge only ' + (z.lade ? 'on' : 'off'); }, infoUnter: 'Controller via USB only charges and stays connected to the console' }),
          { hinweis: function () { return remote() && z.lade ? 'Paused during Remote Play' : ''; } })
      ]));
      return s;
    });
  }

  var BAUER = { quelle: seiteQuelle, bild: seiteBild, fluessig: seiteFluessig, ton: seiteTon, anzeige: seiteAnzeige, profile: seiteProfile, mac: seiteMac };

  // ---------------------------------------------------------------- Seitenleiste
  var tabEls = SEITEN.map(function (s, i) {
    var b = mk('button', 'tour-tab');
    b.type = 'button';
    b.id = 'tour-tab-' + s.id;
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-controls', 'tour-tafel');
    b.appendChild(mk('span', 'tour-mono', ('0' + (i + 1)).slice(-2)));
    b.appendChild(mk('span', 'tour-tab-n', s.name));
    b.dataset.probier = 'tab-' + s.id;
    b.addEventListener('click', function () { renderSeite(s.id); });
    b.addEventListener('keydown', function (e) {
      var d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (e.key === 'Home') d = -i;
      if (e.key === 'End') d = SEITEN.length - 1 - i;
      if (d == null) return;
      e.preventDefault();
      var n = (i + d + SEITEN.length) % SEITEN.length;
      renderSeite(SEITEN[n].id);
      tabEls[n].focus();
    });
    tabs.appendChild(b);
    return b;
  });
  tafel.id = 'tour-tafel';

  function renderSeite(id) {
    var wechsel = id !== seite;
    seite = id;
    var idx = 0;
    SEITEN.forEach(function (s, i) { if (s.id === id) idx = i; });
    tabEls.forEach(function (b, i) {
      var an = i === idx;
      b.classList.toggle('an', an);
      b.setAttribute('aria-selected', an ? 'true' : 'false');
      b.tabIndex = an ? 0 : -1;
    });
    tafel.setAttribute('aria-labelledby', tabEls[idx].id);
    nrEl.textContent = ('0' + (idx + 1)).slice(-2);
    upds = [];
    var teile = BAUER[id]();
    inhalt.textContent = '';
    teile.forEach(function (t) { if (t) inhalt.appendChild(t); });
    resetK.hidden = !RESET[id];
    if (wechsel) {
      inhalt.scrollTop = 0;
      tafel.classList.remove('wechsel');
      void tafel.offsetWidth;
      tafel.classList.add('wechsel');
      var aktiv = tabEls[idx];
      if (aktiv.scrollIntoView && window.matchMedia && window.matchMedia('(max-width: 760px)').matches) {
        try { aktiv.scrollIntoView({ block: 'nearest', inline: 'center', behavior: ruhig() ? 'auto' : 'smooth' }); } catch (e) { /* alt */ }
      }
    }
    refresh();
  }

  // ---------------------------------------------------------------- Wirkung aufs Spielbild
  function rahmenMasse() {
    var W = app.clientWidth, H = app.clientHeight;
    if (!W || !H) return;
    var w = Math.min(W, H * 16 / 9), h = w * 9 / 16;
    rahmen.style.width = w + 'px';
    rahmen.style.height = h + 'px';
    var sx = 1, sy = 1;
    if (z.groesse === 1) { sx = sy = Math.max(W / w, H / h); }
    else if (z.groesse === 2) { sx = W / w; sy = H / h; }
    rahmen.style.transform = 'translate(-50%,-50%) scale(' + sx.toFixed(4) + ',' + sy.toFixed(4) + ')';
  }

  var originalGehalten = false;
  function bildFilter() {
    if (!metal()) return 'none';
    var hdrFaktor = hdrAn() && !remote() ? [1, 1.05, 1.1][z.hdrHell] : 1;
    var b = (1 + z.hell) * Math.pow(z.gamma, 0.45) * hdrFaktor;
    var c = z.kontrast * (1 + z.schaerfe * 0.06) * (z.hoch === 2 ? 1.02 : 1);
    var s = z.saett * (z.fk ? 1 + z.dyn * 0.35 : 1) * [1, 1.06, 1.12][z.farbraum];
    return 'brightness(' + b.toFixed(3) + ') contrast(' + c.toFixed(3) + ') saturate(' + Math.max(0, s).toFixed(3) + ')';
  }
  function hexRgba(hex, a) {
    var n = parseInt(hex.slice(1), 16);
    return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a.toFixed(3) + ')';
  }

  function updateSpiel() {
    spiel.dataset.groesse = String(z.groesse);
    rahmenMasse();
    var orig = originalGehalten || !metal();
    video.style.filter = orig ? 'none' : bildFilter();
    var t = z.fk && metal() && !orig ? z.temp : 0, n = z.fk && metal() && !orig ? z.toen : 0;
    var lagen = [];
    if (t) lagen.push('linear-gradient(' + hexRgba(t > 0 ? '#F0A04A' : '#4A7BE0', Math.abs(t) * 0.5) + ',' + hexRgba(t > 0 ? '#F0A04A' : '#4A7BE0', Math.abs(t) * 0.5) + ')');
    if (n) lagen.push('linear-gradient(' + hexRgba(n > 0 ? '#D04FC0' : '#3FBF6A', Math.abs(n) * 0.4) + ',' + hexRgba(n > 0 ? '#D04FC0' : '#3FBF6A', Math.abs(n) * 0.4) + ')');
    tonung.style.background = lagen.join(',') || 'none';
    var vgl = z.vergleich && metal() && !originalGehalten;
    spiel.classList.toggle('vergleich', vgl);
    if (vgl && videoOrig.paused && offen) {
      try { videoOrig.currentTime = video.currentTime; } catch (e) { /* noch nicht geladen */ }
      var p = videoOrig.play(); if (p && p.catch) p.catch(function () {});
    } else if (!vgl && !videoOrig.paused) videoOrig.pause();
    // kein Bild (Remote Play nicht verbunden, Karte startet neu)
    var kein = !hatBild() || neustartLaeuft;
    spiel.classList.toggle('dunkel', kein);
    keinBild.textContent = neustartLaeuft ? 'Restarting …' : (verbindetGerade ? 'Connecting …' : (kein ? 'No picture' : ''));
    // On-screen stats
    statsEl.className = 'tour-stats tour-mono' + (z.ecke ? ' rechts' : '') + (z.stats === 1 ? ' punkt' : '');
    statsEl.hidden = z.stats === 0;
    statsEl.textContent = '';
    var l1 = mk('span', 'tour-st-z'); l1.appendChild(mk('i')); l1.appendChild(mk('span', '', z.stats === 2 ? formatZeile() : ''));
    statsEl.appendChild(l1);
    if (z.stats === 2) {
      statsEl.appendChild(mk('span', 'tour-st-z', fpsZeile() + (fgAktiv() ? ' · ' + methodeName() : '')));
      var hz = hochZeile();
      if (hz) statsEl.appendChild(mk('span', 'tour-st-z', hz));
    }
    statsEl.setAttribute('aria-label', 'On-screen stats');
    fussText.textContent = formatZeile();
    app.classList.toggle('tour-ruhig', !!z.ruhig);
  }

  function refresh() {
    for (var i = 0; i < upds.length; i++) upds[i]();
    resetK.hidden = !RESET[seite];
    updateSpiel();
    updateProbier();
  }

  // ---------------------------------------------------------------- Aktionen
  var verbindetGerade = false;
  function verbinden() {
    var r = rp();
    verbindetGerade = true;
    refresh();
    setTimeout(function () {
      verbindetGerade = false;
      r.verb = true;
      refresh();
      hinweis('Connected', 'Simulated · in the app your ' + (z.quelle === 'ps' ? 'PS5' : 'Xbox') + ' streams here');
    }, ruhig() ? 200 : 1100);
  }

  function kartenNeustart() {
    if (remote() || neustartLaeuft) return;
    neustartLaeuft = true;
    refresh();
    setTimeout(function () { neustartLaeuft = false; refresh(); }, ruhig() ? 300 : 1200);
  }

  function latAktiv() { return !!latVorher && !z.fg && z.hoch === 0 && z.puffer === 0 && z.darst === 3 && z.direkt; } // overlay.swift:444
  function lowestLatency() {                                                                                          // overlay.swift:449
    if (latAktiv()) {
      Object.keys(latVorher).forEach(function (k) { z[k] = latVorher[k]; });
      latVorher = null;
      refresh();
      hinweis('Previous settings restored');
      return;
    }
    latVorher = { darst: z.darst, direkt: z.direkt, fg: z.fg, hoch: z.hoch, puffer: z.puffer, stats: z.stats };
    z.darst = 3; z.direkt = true; z.fg = false; z.hoch = 0; z.puffer = 0; z.stats = 0;
    refresh();
    hinweis('Lowest latency – press again to restore');
  }

  function zeigeMenue(an, fokus) {
    menueOffen = an;
    menue.classList.toggle('zu', !an);
    if ('inert' in menue) menue.inert = !an;
    menue.setAttribute('aria-hidden', an ? 'false' : 'true');
    menueK.setAttribute('aria-expanded', an ? 'true' : 'false');
    if (an && fokus) {
      var t = tabEls.filter(function (b) { return b.classList.contains('an'); })[0];
      if (t) t.focus();
    }
    if (!an && menue.contains(document.activeElement)) app.focus();   // danach öffnet Tab das Menü wieder
    updateProbier();
  }

  function aufnahme() {
    rec = !rec;
    clearInterval(recUhr);
    if (rec) {
      recSek = 0;
      recUhr = setInterval(function () { recSek += 1; recEl.querySelector('span').textContent = zeit(recSek); refresh(); }, 1000);
      hinweis('Recording – press R to stop');
    } else {
      hinweis('Recording saved', 'Movies/Bypass');
    }
    recEl.hidden = !rec;
    recEl.querySelector('span').textContent = zeit(recSek);
    refresh();
  }

  function foto() {
    blitz.classList.remove('an');
    void blitz.offsetWidth;
    blitz.classList.add('an');
    hinweis('Screenshot saved', 'Copied to clipboard · Pictures/Bypass');
  }

  function vollbild() {
    var fe = document.fullscreenElement || document.webkitFullscreenElement;
    try {
      if (fe) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); hinweis('Window · F for full screen'); }
      else if (app.requestFullscreen) app.requestFullscreen().catch(function () {});
      else if (app.webkitRequestFullscreen) app.webkitRequestFullscreen();
    } catch (e) { /* nicht unterstützt */ }
  }

  function lautstaerke(d) {
    z.stumm = false;
    z.laut = Math.max(0, Math.min(4, Math.round((z.laut + d) * 20) / 20));
    refresh();
    hinweis(z.laut <= 0 ? 'Muted' : 'Volume ' + Math.round(z.laut * 100) + '%' + (z.laut > 1 ? ' (boosted)' : ''), null, z.laut);
  }

  function tu(a) {
    switch (a) {
      case 'menue': zeigeMenue(!menueOffen, !menueOffen); break;
      case 'menue-zu': if (startOffen) zeigeStart(false); else zeigeMenue(false); break;
      case 'quelle': zeigeStart(!startOffen); break;
      case 'voll': vollbild(); break;
      case 'foto': foto(); break;
      case 'aufnahme': aufnahme(); break;
      case 'clip':
        if (z.clips) hinweis('Clip saved · last 30 s', 'Movies/Bypass');
        else hinweis('Keep last 30 s: Off', 'Turn it on in Display → Recording');
        break;
      case 'neustart': kartenNeustart(); break;
      case 'stats': z.stats = z.stats === 2 ? 0 : 2; refresh(); break;
      case 'vergleich': if (metal()) { z.vergleich = !z.vergleich; refresh(); } break;
      case 'original': originalGehalten = true; refresh(); setTimeout(function () { originalGehalten = false; refresh(); }, 900); break;
      case 'lauter': lautstaerke(0.1); break;
      case 'leiser': lautstaerke(-0.1); break;
      case 'stumm': z.stumm = !z.stumm; refresh(); hinweis(z.stumm ? 'Muted' : 'Volume ' + Math.round(z.laut * 100) + '%', null, z.stumm ? 0 : z.laut); break;
      case 'reset':
        (RESET[seite] || []).forEach(function (k) { z[k] = kopie(GRUND[k]); });
        latVorher = null;
        refresh();
        break;
      case 'start': starteQuelle(startWahl); break;
      case 'schliessen': schliessen(); break;
    }
  }

  // ---------------------------------------------------------------- Startbildschirm (Q)
  var QUELLEN = [{ id: 'karte', name: 'Capture Card' }, { id: 'ps', name: 'PlayStation' }, { id: 'xbox', name: 'Xbox' }]; // glasstart.swift:325
  function quellenStatus(id) {                                                                                             // glasstart.swift:837–865
    if (id === 'karte') return { bereit: true, zeile: 'Ready', unter: AUFL[z.aufl] + ' · ' + HZ[z.hz] + ' Hz' };
    if (id === 'ps') return z.ps.gekoppelt ? { bereit: true, zeile: 'PS5 paired', unter: 'Wakes up on start' } : { bereit: false, zeile: 'Not paired yet', unter: 'Pairing takes a minute' };
    return z.xb.an ? { bereit: true, zeile: 'Signed in', unter: 'Connects to your Xbox on start' } : { bereit: false, zeile: 'Not signed in', unter: 'Takes a minute' };
  }
  var startKs = QUELLEN.map(function (x, i) {
    var b = mk('button', 'tour-quelle');
    b.type = 'button';
    b.setAttribute('role', 'radio');
    var p = mk('i');
    var n = mk('span', 'tour-quelle-n', x.name);
    var s = mk('span', 'tour-quelle-s');
    b.appendChild(p); b.appendChild(n); b.appendChild(s);
    b.addEventListener('click', function () { startWahl = i; starteQuelle(i); });
    b.addEventListener('keydown', function (e) {
      var d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (d == null) return;
      e.preventDefault();
      startWahl = (startWahl + d + 3) % 3;
      updateStart();
      startKs[startWahl].focus();
    });
    startListe.appendChild(b);
    return b;
  });
  function updateStart() {
    startKs.forEach(function (b, i) {
      var st = quellenStatus(QUELLEN[i].id);
      b.classList.toggle('an', i === startWahl);
      b.classList.toggle('bereit', st.bereit);
      b.setAttribute('aria-checked', i === startWahl ? 'true' : 'false');
      b.tabIndex = i === startWahl ? 0 : -1;
      b.querySelector('.tour-quelle-s').textContent = st.zeile + ' · ' + st.unter;
    });
    zuletztEl.textContent = zuletzt.length ? zuletzt.join(' · ') : 'Nothing played yet.';
  }
  function zeigeStart(an) {
    startOffen = an;
    startEl.hidden = !an;
    if (an) {
      QUELLEN.forEach(function (x, i) { if (x.id === z.quelle) startWahl = i; });
      updateStart();
      zeichneB(q('.tour-start-b'), 1);
      startKs[startWahl].focus();
    } else if (startEl.contains(document.activeElement)) {
      q('[data-aktion="quelle"]').focus();
    }
  }
  function waehleQuelle(id) {
    var war = z.quelle;
    z.quelle = id;
    if (id !== 'karte' && rp().verb === false && ((id === 'ps' && z.ps.gekoppelt) || (id === 'xbox' && z.xb.an)) && z.autoVerb) verbinden();
    if (seite === 'quelle' || war !== id) renderSeite(seite);
    if (id !== 'karte' && !rp().verb && !verbindetGerade) { renderSeite('quelle'); zeigeMenue(true, false); }
  }
  function starteQuelle(i) {
    var x = QUELLEN[i];
    zuletzt = [x.name].concat(zuletzt.filter(function (n) { return n !== x.name; })).slice(0, 3);
    zeigeStart(false);
    waehleQuelle(x.id);
    var ziel = menueOffen ? tabEls.filter(function (b) { return b.classList.contains('an'); })[0] : menueK;
    if (ziel) ziel.focus();
  }

  // ---------------------------------------------------------------- „Try me“
  var SCHRITTE = [
    { ziel: '[data-probier="tab-fluessig"]', fertig: function () { return seite === 'fluessig' || z.fg; } },
    { ziel: '[data-probier="fg"]', fertig: function () { return z.fg; } },
    { ziel: '[data-probier="tab-bild"]', fertig: function () { return seite === 'bild'; } },
    { ziel: '[data-probier="stil1"]', fertig: function () { return stilIndex() !== 0; } }
  ];
  function updateProbier() {
    qa('.tour-probier').forEach(function (p) { p.parentNode.removeChild(p); });
    while (schritt < SCHRITTE.length && SCHRITTE[schritt].fertig()) schritt += 1;
    if (schritt >= SCHRITTE.length || !menueOffen || startOffen) return;
    var t = q(SCHRITTE[schritt].ziel);
    if (!t) return;
    var p = mk('span', 'tour-probier');
    p.setAttribute('aria-hidden', 'true');
    p.appendChild(mk('i'));
    p.appendChild(mk('span', '', 'Try me'));
    t.appendChild(p);
  }

  // ---------------------------------------------------------------- Rasterisiertes „b“ (intro.swift)
  var B_PUNKTE = (function () {
    var p = [];
    for (var y = 0; y < 15; y++) {
      for (var x = 0; x < 12; x++) {
        var dx = x - 7, dy = y - 9.5, r = Math.sqrt(dx * dx + dy * dy);
        if (x < 3 || (y >= 5 && x >= 2 && r >= 2.3 && r <= 4.9)) p.push([x, y]);
      }
    }
    return p;
  })();
  var BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  function zeichneB(cv, sx) {
    var c = cv.getContext('2d');
    var W = cv.width, H = cv.height, cs = Math.min(W, H) / 18;
    c.clearRect(0, 0, W, H);
    c.fillStyle = '#F2F2F2';
    var d = cs * 0.72;
    B_PUNKTE.forEach(function (p) {
      var x = W / 2 + (p[0] - 5.5) * cs * sx, y = H / 2 + (p[1] - 7) * cs;
      var w = d * Math.max(0.15, Math.abs(sx));
      c.fillRect(Math.round(x - w / 2), Math.round(y - d / 2), Math.max(1, Math.round(w)), Math.round(d));
    });
  }

  function intro(weiter) {
    var cv = introCv, ctx = cv.getContext('2d');
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var W = app.clientWidth, H = app.clientHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cv.hidden = false;
    cv.classList.remove('weg');
    var cs = Math.max(5, Math.min(W, H) / 34), cx = W / 2, cy = H / 2;
    var gx = [0.0625, 0.28125, 0.65625, 0.875].map(function (f) { return Math.round(f * W) + 0.5; });  // raster.swift:273
    var gy = [0.0889, 0.5208, 0.9528].map(function (f) { return Math.round(f * H) + 0.5; });           // raster.swift:274
    var flieger = B_PUNKTE.map(function (p, i) {
      var senk = i % 2 === 0, sx, sy;
      if (senk) { sx = gx[i % 4]; sy = Math.random() * H; } else { sy = gy[i % 3]; sx = Math.random() * W; }
      return { sx: sx, sy: sy, tx: cx + (p[0] - 5.5) * cs, ty: cy + (p[1] - 7) * cs, t0: 0.34 + BAYER[p[1] % 4][p[0] % 4] / 16 * 0.38 + Math.random() * 0.05 };
    });
    var still = ruhig();
    var DAUER = still ? 0.45 : 1.5;
    var start = performance.now(), fertigFlag = false, raf = 0;
    function eOut(t) { return 1 - Math.pow(1 - t, 3); }
    function eIo(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
    function ende() {
      if (fertigFlag) return;
      fertigFlag = true;
      cancelAnimationFrame(raf);
      introLaeuft = null;
      cv.classList.add('weg');
      setTimeout(function () { cv.hidden = true; }, 380);
      weiter();
    }
    introLaeuft = ende;
    cv.onpointerdown = ende;
    function bild(now) {
      var t = (now - start) / 1000;
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, W, H);
      var d = cs * 0.72;
      if (still) {
        ctx.fillStyle = '#F2F2F2';
        flieger.forEach(function (f) { ctx.fillRect(Math.round(f.tx - d / 2), Math.round(f.ty - d / 2), Math.round(d), Math.round(d)); });
      } else {
        var k = clamp((t - 0.02) / 0.1);
        ctx.strokeStyle = 'rgba(255,255,255,' + (0.4 * k).toFixed(3) + ')';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cx - 7, cy + 0.5); ctx.lineTo(cx + 7, cy + 0.5);
        ctx.moveTo(cx + 0.5, cy - 7); ctx.lineTo(cx + 0.5, cy + 7);
        ctx.stroke();
        var l = eOut(clamp((t - 0.1) / 0.3));
        if (l > 0) {
          ctx.strokeStyle = 'rgba(255,255,255,.13)';
          ctx.beginPath();
          gx.forEach(function (x) { ctx.moveTo(x, cy - l * cy); ctx.lineTo(x, cy + l * (H - cy)); });
          gy.forEach(function (y) { ctx.moveTo(cx - l * cx, y); ctx.lineTo(cx + l * (W - cx), y); });
          ctx.stroke();
        }
        var dreh = clamp((t - 1.08) / 0.42);
        var skx = Math.cos(eIo(dreh) * Math.PI * 2);
        ctx.fillStyle = '#F2F2F2';
        flieger.forEach(function (f) {
          var p = clamp((t - f.t0) / 0.3);
          if (p <= 0) return;
          var e = eOut(p);
          var x = f.sx + (f.tx - f.sx) * e, y = f.sy + (f.ty - f.sy) * e;
          var w = d;
          if (dreh > 0) { x = cx + (f.tx - cx) * skx; w = d * Math.max(0.15, Math.abs(skx)); }
          ctx.globalAlpha = 0.45 + 0.55 * p;
          ctx.fillRect(Math.round(x - w / 2), Math.round(y - d / 2), Math.max(1, Math.round(w)), Math.round(d));
        });
        ctx.globalAlpha = 1;
      }
      if (t >= DAUER) { ende(); return; }
      raf = requestAnimationFrame(bild);
    }
    raf = requestAnimationFrame(bild);
  }

  // ---------------------------------------------------------------- Öffnen / Schließen
  var altOverflow = '', altBodyOverflow = '';
  function ruhig() { return !!z.ruhig || !!(bewegungMedia && bewegungMedia.matches); }

  function oeffnen() {
    if (offen) return;
    offen = true;
    altOverflow = document.documentElement.style.overflow;
    altBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    app.hidden = false;
    app.classList.remove('da');
    void app.offsetWidth;
    app.classList.add('da');
    if (!video.getAttribute('src')) {
      video.setAttribute('src', 'bilder/strand-120.mp4');
      videoOrig.setAttribute('src', 'bilder/strand-120.mp4');
    }
    var p = video.play();
    if (p && p.catch) p.catch(function () {});
    if (z.vollStart) vollbild();
    zeigeStart(false);
    zeigeMenue(true, false);
    renderSeite(seite);
    var weiter = function () {
      var t = tabEls.filter(function (b) { return b.classList.contains('an'); })[0];
      if (t) t.focus();
      updateProbier();
    };
    if (z.intro) intro(weiter);
    else { introCv.hidden = true; weiter(); }
    q('.tour-zu').focus();
  }

  function schliessen() {
    if (!offen) return;
    offen = false;
    if (introLaeuft) introLaeuft();
    var fe = document.fullscreenElement || document.webkitFullscreenElement;
    if (fe) { try { (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch (e) { /* egal */ } }
    video.pause(); videoOrig.pause();
    if (rec) { rec = false; clearInterval(recUhr); recEl.hidden = true; }
    app.hidden = true;
    app.classList.remove('da');
    document.documentElement.style.overflow = altOverflow;
    document.body.style.overflow = altBodyOverflow;
    if (launch) launch.focus();
  }

  if (launch) launch.addEventListener('click', oeffnen);
  qa('[data-tour-launch]', sek).forEach(function (b) { b.addEventListener('click', oeffnen); });

  app.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-aktion]') : null;
    if (!t || !app.contains(t)) return;
    tu(t.getAttribute('data-aktion'));
  });

  // Fokus im Dialog halten
  function fokusierbare() {
    return qa('button, input, select, [tabindex]').filter(function (e) {
      if (e.disabled || e.tabIndex < 0) return false;
      if (e.closest('[hidden]') || e.closest('[inert]')) return false;
      if (!e.getClientRects().length) return false;
      return window.getComputedStyle(e).visibility !== 'hidden';
    });
  }

  document.addEventListener('keydown', function (e) {
    if (!offen) return;
    if (introLaeuft) {
      if (e.key !== 'Tab' && e.key !== 'Shift') { e.preventDefault(); introLaeuft(); }
      return;
    }
    var ziel = e.target;
    var tippt = ziel && (ziel.tagName === 'INPUT' && ziel.type === 'text');
    if (e.key === 'Escape') {
      e.preventDefault();
      if (tippt) { ziel.blur(); tafel.focus(); return; }
      if (startOffen) zeigeStart(false);
      else if (menueOffen) zeigeMenue(false);
      else schliessen();
      return;
    }
    if (e.key === 'Tab') {
      if (!menueOffen && !startOffen && !e.shiftKey && !(ziel && ziel.closest && ziel.closest('.tour-leiste'))) {
        e.preventDefault();
        zeigeMenue(true, true);
        return;
      }
      var f = fokusierbare();
      if (!f.length) return;
      var i = f.indexOf(document.activeElement);
      if (e.shiftKey && (i <= 0)) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && (i === f.length - 1 || i < 0)) { e.preventDefault(); f[0].focus(); }
      return;
    }
    if (tippt || e.metaKey && e.key.toLowerCase() !== 'r' || e.ctrlKey || e.altKey) return;
    if (ziel && ziel.tagName === 'SELECT') return;
    var k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    var a = null;
    if (k === 'r' && e.shiftKey && e.metaKey) a = 'neustart';
    else if (e.metaKey) return;
    else if (k === 'r' && e.shiftKey) a = 'clip';
    else a = { e: 'menue-auf', q: 'quelle', f: 'voll', p: 'foto', r: 'aufnahme', i: 'stats', v: 'vergleich', m: 'stumm', '+': 'lauter', '=': 'lauter', '-': 'leiser', '−': 'leiser' }[k];
    if (k === 'o' && !e.repeat) {
      e.preventDefault();
      originalGehalten = true;
      refresh();
      return;
    }
    if (!a) return;
    e.preventDefault();
    if (a === 'menue-auf') { if (startOffen) zeigeStart(false); zeigeMenue(true, true); return; }
    tu(a);
  });
  document.addEventListener('keyup', function (e) {
    if (!offen) return;
    if ((e.key === 'o' || e.key === 'O') && originalGehalten) { originalGehalten = false; refresh(); }
  });
  document.addEventListener('focusin', function (e) {
    if (offen && !app.contains(e.target)) {
      var f = fokusierbare();
      if (f.length) f[0].focus();
    }
  });
  window.addEventListener('resize', function () { if (offen) rahmenMasse(); });

  // Startzustand
  zeigeMenue(true, false);
  renderSeite('quelle');
})();
