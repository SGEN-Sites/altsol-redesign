/* shops.js: SHOPS lane behaviour. Vanilla, no dependencies, loaded only on the lane's pages.
   - preview forms: never send; show the live success line plus "Preview: …" (form[data-shp-preview])
   - the locator: search, Near me, the two live toggles, list/grid, pin <-> row, zoom on the engraved map ([data-shp-loc])
   - the hero globe: AltSol's earth loop is lazy-played by fx.js (video[data-src]); this adds the pause button
   - the drop shelf: a coverflow you can drag, click, arrow and key through ([data-shp-flow])
   Market state comes from site.js: html[data-mkt] and the "altsol:market" event. */
(function () {
  'use strict';
  var d = document, root = d.documentElement, W = window;
  var RM = W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  var mkt = function () { return root.dataset.mkt === 'wv' ? 'wv' : 'dc'; };
  var esc = function (s) { return W.CSS && CSS.escape ? CSS.escape(s) : String(s).replace(/["\\]/g, '\\$&'); };
  var pad2 = function (n) { return (n < 10 ? '0' : '') + n; };

  /* ---------------- preview forms: nothing leaves the page ---------------- */
  $$('form[data-shp-preview]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (f.checkValidity && !f.checkValidity()) { f.reportValidity(); return; }
      f.classList.add('is-sent');
      var ok = $('[data-shp-ok]', f), msg = $('[data-shp-msg]', f);
      if (ok) { ok.hidden = false; ok.focus({ preventScroll: true }); }
      if (msg) { msg.textContent = f.getAttribute('data-shp-preview'); msg.hidden = false; }
    });
  });

  /* ---------------- hero globe: a visible pause for AltSol's earth loop ---------------- */
  $$('[data-shp-globe]').forEach(function (g) {
    var v = $('video', g), btn = $('[data-shp-globe-btn]', g); if (!v || !btn) return;
    var txt = $('span', btn);
    function sync() { var p = v.paused; g.classList.toggle('is-paused', p); if (txt) txt.textContent = p ? 'Play' : 'Pause'; btn.setAttribute('aria-label', p ? 'Play the globe' : 'Pause the globe'); }
    v.addEventListener('playing', function () { g.classList.add('is-playing'); btn.hidden = false; sync(); });
    v.addEventListener('pause', sync);
    btn.addEventListener('click', function () {
      if (v.paused) { delete v.dataset.userPaused; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      else { v.dataset.userPaused = '1'; v.pause(); }
      sync();
    });
  });

  /* ---------------- the locator ---------------- */
  $$('[data-shp-loc]').forEach(function (loc) {
    var qIn = $('[data-shp-q]', loc), count = $('[data-shp-count]', loc), status = $('[data-shp-status]', loc);
    var empty = $('[data-shp-empty]', loc), term = $('[data-shp-term]', loc), tip = $('[data-shp-tip]', loc);
    var resetBtn = $('[data-shp-reset]', loc), mapToggle = $('[data-shp-maptoggle]', loc), sticky = $('.shp-loc__mapsticky', loc);
    var params = new URLSearchParams(location.search);
    var st = { view: params.get('view') === 'drop' ? 'drop' : 'all', layout: 'list', origin: null, sel: null };
    if (params.get('q')) qIn.value = params.get('q');
    var vb = {};

    var list = function (m) { return $('[data-shp-list="' + (m || mkt()) + '"]', loc); };
    var map = function (m) { return $('[data-shp-map="' + (m || mkt()) + '"]', loc); };
    var rows = function (m) { var l = list(m); return l ? $$('.shp-row', l) : []; };
    var nameOf = function (r) { var a = $('.shp-row__name', r); return a ? a.textContent : ''; };
    function miles(a, lat, lng) { var r = Math.PI / 180, dLat = (lat - a.lat) * r, dLng = (lng - a.lng) * r; var h = Math.pow(Math.sin(dLat / 2), 2) + Math.cos(a.lat * r) * Math.cos(lat * r) * Math.pow(Math.sin(dLng / 2), 2); return 2 * 3958.8 * Math.asin(Math.sqrt(h)); }
    var fmt = function (m) { return (m < 10 ? m.toFixed(1) : Math.round(m)) + ' mi'; };
    function say(t, extra) { status.textContent = t; if (extra) status.appendChild(extra); status.hidden = !t; }

    function apply() {
      var q = qIn.value.trim().toLowerCase(), words = q.split(/\s+/).filter(Boolean), n = 0, on = {};
      rows().forEach(function (r) {
        var ok = (st.view === 'all' || r.hasAttribute('data-drop')) && words.every(function (w) { return r.dataset.q.indexOf(w) > -1; });
        r.hidden = !ok; if (ok) { n++; on[r.dataset.shop] = 1; }
      });
      var m = map(); if (m) $$('.shp-pin', m).forEach(function (p) { p.classList.toggle('is-off', !on[p.dataset.pin]); });
      count.textContent = q ? n + (n === 1 ? ' store matches' : ' stores match')
        : st.view === 'drop' ? n + (n === 1 ? ' store carries' : ' stores carry') + ' this week’s drop'
        : n + (n === 1 ? ' store' : ' stores');
      empty.hidden = n > 0;
      if (!n) { term.textContent = qIn.value.trim(); var hint = $('.muted', empty); if (hint) hint.textContent = st.view === 'drop' ? 'Check the spelling, or look through every AltSol store.' : 'Check the spelling, or clear the search to see every AltSol store.'; }
      loc.dataset.view = st.view; loc.dataset.layout = st.layout;
      $$('[data-shp-view]', loc).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.shpView === st.view)); });
      $$('[data-shp-layout]', loc).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.shpLayout === st.layout)); });
      if (st.origin) report();
    }

    // ----- map: viewBox zoom, pins and labels repositioned in percent of the current view -----
    function full(m) { return { x: 0, y: 0, w: +m.dataset.w, h: +m.dataset.h }; }
    function cur(m) { return vb[m.dataset.shpMap] || full(m); }
    function setVB(m, v) {
      vb[m.dataset.shpMap] = v;
      $('svg', m).setAttribute('viewBox', v.x.toFixed(1) + ' ' + v.y.toFixed(1) + ' ' + v.w.toFixed(1) + ' ' + v.h.toFixed(1));
      $$('[data-x]', m).forEach(function (el) { el.style.left = ((el.dataset.x - v.x) / v.w * 100).toFixed(2) + '%'; el.style.top = ((el.dataset.y - v.y) / v.h * 100).toFixed(2) + '%'; });
      var s = (v.w / +m.dataset.w).toFixed(3); $$('pattern[data-pt]', m).forEach(function (pt) { pt.setAttribute('patternTransform', (pt.getAttribute('data-pt') + ' scale(' + s + ')').trim()); });
      var z = v.w < +m.dataset.w - 1; m.classList.toggle('is-zoomed', z); if (m === map()) resetBtn.hidden = !z;
    }
    function zoom(m, to) {
      var from = cur(m); cancelAnimationFrame(m._raf);
      if (RM) { setVB(m, to); return; }
      var t0 = performance.now(), D = 620;
      (function step(t) { var k = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - k, 3);
        setVB(m, { x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e, w: from.w + (to.w - from.w) * e, h: from.h + (to.h - from.h) * e });
        if (k < 1) m._raf = requestAnimationFrame(step); })(t0);
    }
    function zoomAt(m, x, y) {
      var F = full(m), w = F.w * (m.dataset.shpMap === 'dc' ? 0.36 : 0.26), h = w * F.h / F.w;
      zoom(m, { x: Math.max(0, Math.min(F.w - w, x - w / 2)), y: Math.max(0, Math.min(F.h - h, y - h / 2)), w: w, h: h });
    }

    function select(slug, how) {
      st.sel = slug;
      $$('.shp-row.is-sel, .shp-pin.is-sel', loc).forEach(function (el) { el.classList.remove('is-sel'); });
      var r = $('.shp-row[data-shop="' + esc(slug) + '"]', list()), m = map(), p = m && $('.shp-pin[data-pin="' + esc(slug) + '"]', m);
      if (r) { r.classList.add('is-sel'); if (how === 'pin') r.scrollIntoView({ block: 'nearest', behavior: RM ? 'auto' : 'smooth' }); }
      if (p) { p.classList.add('is-sel'); zoomAt(m, +p.dataset.x, +p.dataset.y); }
      if (how === 'row' && W.matchMedia('(max-width: 900px)').matches) { openMap(true); var mc = $('[data-shp-mapcol]', loc); if (mc) mc.scrollIntoView({ block: 'start', behavior: RM ? 'auto' : 'smooth' }); }
    }

    // ----- Near me -----
    function report() {
      var o = st.origin; if (!o) return;
      var L = list(), best = null;
      var sorted = rows().map(function (r) { var dd = miles(o, +r.dataset.lat, +r.dataset.lng); r.dataset.d = dd; var dl = $('[data-shp-dist]', r); if (dl) { dl.textContent = fmt(dd); dl.hidden = false; } return { r: r, d: dd }; }).sort(function (a, b) { return a.d - b.d; });
      sorted.forEach(function (x) { L.appendChild(x.r); if (!x.r.hidden && !best) best = x; });
      var other = mkt() === 'dc' ? 'wv' : 'dc', ob = Infinity;
      rows(other).forEach(function (r) { var dd = miles(o, +r.dataset.lat, +r.dataset.lng); if (dd < ob) ob = dd; });
      var t = best ? (st.view === 'drop' ? 'Closest with the drop: ' : 'Closest AltSol store: ') + nameOf(best.r) + ', ' + fmt(best.d) + '. Sorted by straight-line distance.' : 'No store in this view yet. Try All AltSol stores.';
      var sw = null;
      if (ob + 5 < (best ? best.d : Infinity)) { sw = d.createElement('button'); sw.type = 'button'; sw.className = 'shp-switch'; sw.setAttribute('data-set-market', other); sw.textContent = 'You look closer to ' + (other === 'wv' ? 'West Virginia' : 'Washington, D.C.') + ': switch market'; }
      say(t + ' ', sw);
      you();
    }
    function you() {
      $$('.shp-you', loc).forEach(function (y) { y.remove(); });
      var o = st.origin, m = map(); if (!o || !m) return;
      var x = (o.lng - +m.dataset.x0) * +m.dataset.kx, y = (+m.dataset.y1 - o.lat) * +m.dataset.ky;
      if (x < 0 || y < 0 || x > +m.dataset.w || y > +m.dataset.h) return;
      var el = d.createElement('span'); el.className = 'shp-you'; el.dataset.x = x.toFixed(1); el.dataset.y = y.toFixed(1); el.title = 'You are here';
      $('.shp-map__pins', m).appendChild(el); setVB(m, cur(m));
    }
    $('[data-shp-near]', loc).addEventListener('click', function () {
      if (!navigator.geolocation) { say('This browser cannot share a location. Search a town or ZIP instead.'); return; }
      say('Finding shops near you…');
      navigator.geolocation.getCurrentPosition(function (pos) {
        st.origin = { lat: pos.coords.latitude, lng: pos.coords.longitude }; report();
      }, function (err) {
        say(err && err.code === 1 ? 'Location is off for this site, so the list stays A to Z. Search a town or ZIP instead.' : 'Your location could not be found just now. Search a town or ZIP instead.');
      }, { enableHighAccuracy: false, timeout: 12000, maximumAge: 300000 });
    });

    // ----- controls -----
    qIn.addEventListener('input', apply);
    $('[data-shp-clear]', loc).addEventListener('click', function () { qIn.value = ''; apply(); qIn.focus(); });
    $$('[data-shp-view]', loc).forEach(function (b) { b.addEventListener('click', function () { st.view = b.dataset.shpView; apply(); }); });
    $$('[data-shp-layout]', loc).forEach(function (b) { b.addEventListener('click', function () { st.layout = b.dataset.shpLayout; apply(); }); });
    resetBtn.addEventListener('click', function () { var m = map(); if (m) zoom(m, full(m)); $$('.is-sel', loc).forEach(function (el) { el.classList.remove('is-sel'); }); st.sel = null; });
    function openMap(on) { loc.classList.toggle('is-mapopen', on); if (mapToggle) { mapToggle.setAttribute('aria-expanded', String(on)); $('span', mapToggle).textContent = on ? 'Hide the map' : 'Show the map'; } }
    if (mapToggle) { mapToggle.hidden = false; mapToggle.addEventListener('click', function () { openMap(!loc.classList.contains('is-mapopen')); }); }

    loc.addEventListener('click', function (e) {
      var pin = e.target.closest('.shp-pin');
      if (pin) { e.preventDefault(); select(pin.dataset.pin, 'pin'); return; }
      var show = e.target.closest('[data-shp-show]');
      if (show) { select(show.dataset.shpShow, 'row'); return; }
      var row = e.target.closest('.shp-row');
      if (row && !e.target.closest('a, button')) select(row.dataset.shop, 'tap');
    });
    // pin tooltip (fine pointers)
    loc.addEventListener('pointerover', function (e) {
      var pin = e.target.closest && e.target.closest('.shp-pin'); if (!pin || !tip || e.pointerType === 'touch') return;
      var r = $('.shp-row[data-shop="' + esc(pin.dataset.pin) + '"]', list());
      tip.textContent = ''; var b = d.createElement('b'); b.textContent = pin.title || (r ? nameOf(r) : ''); tip.appendChild(b);
      var s = d.createElement('span'); s.className = 'label'; s.textContent = pin.classList.contains('shp-pin--drop') ? 'Has this week’s drop' : 'Carries AltSol'; tip.appendChild(s);
      var pr = pin.getBoundingClientRect(), sr = sticky.getBoundingClientRect();
      tip.style.left = (pr.left - sr.left + pr.width / 2) + 'px'; tip.style.top = (pr.top - sr.top) + 'px'; tip.hidden = false;
    });
    loc.addEventListener('pointerout', function (e) { if (e.target.closest && e.target.closest('.shp-pin') && tip) tip.hidden = true; });

    d.addEventListener('altsol:market', function () { st.sel = null; $$('.is-sel', loc).forEach(function (el) { el.classList.remove('is-sel'); }); apply(); var m = map(); if (m) setVB(m, cur(m)); you(); });
    $$('[data-shp-map]', loc).forEach(function (m) { setVB(m, full(m)); });
    apply();
  });

  /* ---------------- the drop shelf (coverflow) ---------------- */
  $$('[data-shp-flow]').forEach(function (fl) {
    var stage = $('[data-shp-flow-stage]', fl), cards = $$('[data-shp-card]', fl), n = cards.length, i = 0, pos = $('[data-shp-pos]', fl);
    if (!n) return;
    fl.classList.add('is-flow');
    // the shelf only shuffles through the cards it has: it wraps (no end stops) and never leaves an empty side.
    // Two cards form a centred deck (front card, the other peeking behind); three or more fill both sides.
    function go(k) {
      i = ((k % n) + n) % n;
      cards.forEach(function (c, j) {
        var o = j - i; if (n > 1) o = o - Math.round(o / n) * n;
        var a = Math.abs(o), ox = o;
        if (n === 2) {   // deck: the pair sits centred, the front card fully visible, the back card peeking inside the frame
          var cw = c.offsetWidth || 300, half = (stage.clientWidth || cw * 2) / 2, ch = cw / 2, f = W.matchMedia('(max-width: 640px)').matches ? .76 : .64;
          var fx0 = -Math.min(cw * .26, Math.max(0, half - ch - 6)), bx = Math.max(fx0 + cw * .14, Math.min(cw * .36, half - ch * .88 - 6));
          ox = (a ? bx : fx0) / (f * cw);
        }
        c.style.setProperty('--o', ox); c.style.setProperty('--a', a);
        c.classList.toggle('is-front', a === 0); c.setAttribute('aria-hidden', a === 0 ? 'false' : 'true');
        $$('a, button', c).forEach(function (x) { x.tabIndex = a === 0 ? 0 : -1; });
      });
      if (pos) pos.textContent = pad2(i + 1) + ' / ' + pad2(n);
      var pv = $('[data-shp-prev]', fl), nx = $('[data-shp-next]', fl); if (pv) pv.disabled = n < 2; if (nx) nx.disabled = n < 2;
    }
    $('[data-shp-prev]', fl).addEventListener('click', function () { go(i - 1); });
    $('[data-shp-next]', fl).addEventListener('click', function () { go(i + 1); });
    fl.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') { e.preventDefault(); go(i - 1); } else if (e.key === 'ArrowRight') { e.preventDefault(); go(i + 1); } });
    // drag: the shelf follows the pointer, a flick of 50px or more turns it
    var sx = null, dx = 0, moved = false;
    stage.addEventListener('pointerdown', function (e) { if (e.button !== 0) return; sx = e.clientX; dx = 0; moved = false; });
    W.addEventListener('pointermove', function (e) { if (sx == null) return; dx = e.clientX - sx; if (Math.abs(dx) > 8) { moved = true; fl.classList.add('is-drag'); stage.style.setProperty('--drag', dx.toFixed(0)); } });
    W.addEventListener('pointerup', function () { if (sx == null) return; sx = null; fl.classList.remove('is-drag'); stage.style.setProperty('--drag', 0); if (moved) { if (dx < -50) go(i + 1); else if (dx > 50) go(i - 1); } });
    stage.addEventListener('click', function (e) {
      if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; return; }
      var c = e.target.closest('[data-shp-card]'); if (c && !c.classList.contains('is-front')) { e.preventDefault(); e.stopPropagation(); go(cards.indexOf(c)); }
    }, true);
    stage.addEventListener('dragstart', function (e) { e.preventDefault(); });
    W.addEventListener('resize', function () { go(i); });
    go(0);
  });
})();
