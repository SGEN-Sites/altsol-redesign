/* site.js: the working parts. Market state, header + mega menus, drawer, the 21+ gate (age → market → where to),
   the drop bar, the drop countdown, the where-to-buy sheet, filters, reveals, preview forms.
   Every URL is read from the page (window.ALTSOL.base or element attributes), so the site works under any base path. */
(function () {
  'use strict';
  var d = document, W = window, root = d.documentElement;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  var RM = W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var BASE = (W.ALTSOL && W.ALTSOL.base) || '/';
  var ls = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  var ss = { get: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} } };
  var MKT = { dc: { ui: 'DC', name: 'Washington, D.C.', short: 'D.C.' }, wv: { ui: 'WV', name: 'West Virginia', short: 'W.Va.' } };
  // the weekly drop rhythm, inferred from the live drop windows (D.C. weeks start Wednesdays, W.Va. Fridays)
  var RHYTHM = { dc: { weekday: 3, hourET: 0, label: 'Wednesdays' }, wv: { weekday: 5, hourET: 0, label: 'Fridays' } };
  var dropData = {}; try { dropData = JSON.parse(($('#drop-data') || {}).textContent || '{}'); } catch (e) {}

  /* ---------------- market ---------------- */
  function mkt() { return root.dataset.mkt === 'wv' ? 'wv' : 'dc'; }
  function setMarket(m, quiet) {
    if (m !== 'dc' && m !== 'wv') return;
    root.dataset.mkt = m; ls.set('altsol.market', m);
    $$('[data-set-market]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.setMarket === m ? 'true' : 'false'); });
    $$('[data-mkt-ui]').forEach(function (el) { el.textContent = MKT[m].ui; });
    $$('[data-mkt-name]').forEach(function (el) { el.textContent = MKT[m].name; });
    var dd = dropData[m]; if (dd) { $$('[data-dbar-drop]').forEach(function (el) { el.textContent = dd.names.join(' · '); }); $$('[data-dbar-label]').forEach(function (el) { el.textContent = 'This week · ' + dd.range; }); }
    tick();
    if (!quiet) d.dispatchEvent(new CustomEvent('altsol:market', { detail: { mkt: m } }));
  }
  d.addEventListener('click', function (e) { var b = e.target.closest('[data-set-market]'); if (b) { e.preventDefault(); setMarket(b.dataset.setMarket); return; } if (e.target.closest('[data-toggle-market]')) { e.preventDefault(); setMarket(mkt() === 'dc' ? 'wv' : 'dc'); } });
  setMarket(mkt(), true);

  /* ---------------- header: scrolled, hide on the way down, mega menus ---------------- */
  var hdr = $('[data-hdr]'); var lastY = W.scrollY, ticking = false;
  function onScroll() {
    var y = W.scrollY;
    if (hdr) {
      hdr.classList.toggle('is-scrolled', y > 40);
      var open = hdr.classList.contains('mega-open') || d.body.classList.contains('drawer-open');
      if (!open) { if (y < 140) hdr.classList.remove('is-hidden'); else if (y > lastY + 8) hdr.classList.add('is-hidden'); else if (y < lastY - 8) hdr.classList.remove('is-hidden'); }
    }
    lastY = y; ticking = false; evalBar();
  }
  W.addEventListener('scroll', function () { if (!ticking) { ticking = true; W.requestAnimationFrame(onScroll); } }, { passive: true });

  var megaTimer = 0, openMega = null;
  function showMega(key) {
    clearTimeout(megaTimer);
    if (openMega === key) return;
    hideMega(true);
    var panel = $('#mega-' + key), trig = $('[data-mega-trigger="' + key + '"]');
    if (!panel || !trig) return;
    panel.hidden = false; requestAnimationFrame(function () { panel.classList.add('is-open'); });
    trig.setAttribute('aria-expanded', 'true'); hdr.classList.add('mega-open'); openMega = key;
  }
  function hideMega(now) {
    var close = function () { $$('.mega').forEach(function (p) { p.classList.remove('is-open'); p.hidden = true; }); $$('[data-mega-trigger]').forEach(function (t) { t.setAttribute('aria-expanded', 'false'); }); if (hdr) hdr.classList.remove('mega-open'); openMega = null; };
    clearTimeout(megaTimer); if (now) close(); else megaTimer = setTimeout(close, 200);
  }
  var finePointer = W.matchMedia && W.matchMedia('(hover: hover) and (pointer: fine)').matches;
  $$('[data-mega-trigger]').forEach(function (t) {
    var key = t.dataset.megaTrigger, li = t.closest('li'), panel = $('#mega-' + key);
    if (finePointer) {
      li.addEventListener('mouseenter', function () { clearTimeout(megaTimer); megaTimer = setTimeout(function () { showMega(key); }, 90); });
      li.addEventListener('mouseleave', function () { hideMega(); });
      if (panel) { panel.addEventListener('mouseenter', function () { clearTimeout(megaTimer); }); panel.addEventListener('mouseleave', function () { hideMega(); }); }
    }
    t.addEventListener('click', function (e) { if (openMega === key && !finePointer) return; if (!finePointer || e.detail === 0) { e.preventDefault(); openMega === key ? hideMega(true) : showMega(key); } });
    t.addEventListener('keydown', function (e) { if (e.key === 'ArrowDown') { e.preventDefault(); showMega(key); var a = panel && panel.querySelector('a'); if (a) a.focus(); } });
  });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && openMega) { var t = $('[data-mega-trigger="' + openMega + '"]'); hideMega(true); if (t) t.focus(); } });
  d.addEventListener('focusin', function (e) { if (openMega && hdr && !hdr.contains(e.target)) hideMega(true); });
  d.addEventListener('click', function (e) { if (openMega && hdr && !hdr.contains(e.target)) hideMega(true); });
  if (/[?&]mega=(shop|genetics|story)/.test(location.search)) showMega(location.search.match(/mega=(\w+)/)[1]);

  /* ---------------- drawer ---------------- */
  var drawer = $('[data-drawer]'), burger = $('.hdr__burger');
  function setDrawer(open) {
    if (!drawer) return;
    drawer.hidden = !open; d.body.classList.toggle('drawer-open', open);
    if (burger) { burger.setAttribute('aria-expanded', String(open)); burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); }
    if (hdr) { hdr.classList.remove('is-hidden'); hdr.classList.toggle('is-scrolled', open || W.scrollY > 40); }
    if (open) { var f = drawer.querySelector('button, a'); if (f) f.focus({ preventScroll: true }); }
    evalBar();
  }
  d.addEventListener('click', function (e) {
    if (e.target.closest('[data-drawer-open]')) { e.preventDefault(); setDrawer(drawer.hidden); return; }
    if (drawer && !drawer.hidden && e.target.closest('[data-drawer] a')) setDrawer(false);
  });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && drawer && !drawer.hidden) { setDrawer(false); if (burger) burger.focus(); } });
  W.addEventListener('resize', function () { if (drawer && !drawer.hidden && W.innerWidth > 1100) setDrawer(false); });

  /* ---------------- the gate: 21+ → market → where to ---------------- */
  var gate = $('[data-gate]');
  function trap(e) {
    if (e.key !== 'Tab' || !gate || gate.hidden) return;
    var f = $$('button:not([hidden]), a[href]', gate).filter(function (el) { return el.offsetParent !== null; });
    if (!f.length) return; var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && d.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && d.activeElement === last) { e.preventDefault(); first.focus(); }
  }
  function step(name) { $$('[data-step]', gate).forEach(function (s) { s.hidden = s.dataset.step !== name; }); var b = $('[data-step="' + name + '"] button, [data-step="' + name + '"] a', gate); if (b) b.focus({ preventScroll: true }); }
  function closeGate() { gate.classList.add('is-leaving'); d.body.classList.remove('gate-open'); setTimeout(function () { gate.hidden = true; gate.classList.remove('is-leaving'); evalBar(); d.dispatchEvent(new CustomEvent('altsol:gate-closed')); }, 560); }
  if (gate && !root.classList.contains('age-ok') && !/[?&]gate=off/.test(location.search)) {
    gate.hidden = false; d.body.classList.add('gate-open'); d.addEventListener('keydown', trap); step('age');
    $('[data-gate-yes]', gate).addEventListener('click', function () { ls.set('altsol.age21', String(Date.now())); root.classList.add('age-ok'); d.dispatchEvent(new CustomEvent('altsol:agepass')); step('market'); });
    $('[data-gate-no]', gate).addEventListener('click', function () { var deny = $('[data-gate-deny]', gate); $('.gate__acts', gate).hidden = true; deny.hidden = false; deny.focus(); });
    $$('[data-gate-market]', gate).forEach(function (b) { b.addEventListener('click', function () { setMarket(b.dataset.gateMarket); var l = $('[data-gate-mktlabel]', gate); if (l) l.textContent = MKT[b.dataset.gateMarket].name; step('intent'); }); });
    $$('[data-gate-go]', gate).forEach(function (a) { a.addEventListener('click', function (e) { ss.set('altsol.intro', '1'); if (a.pathname === location.pathname) { e.preventDefault(); closeGate(); } }); });
    $('[data-gate-stay]', gate).addEventListener('click', closeGate);
  } else if (gate) { gate.hidden = true; }

  /* ---------------- drop countdown (rhythm per market, Eastern time) ---------------- */
  function etNow() { var s = new Date().toLocaleString('en-US', { timeZone: 'America/New_York' }); return new Date(s); }
  function nextDrop(m) {
    var r = RHYTHM[m], now = etNow(), t = new Date(now); t.setHours(r.hourET, 0, 0, 0);
    var add = (r.weekday - now.getDay() + 7) % 7; t.setDate(t.getDate() + add); if (t <= now) t.setDate(t.getDate() + 7);
    return { ms: t - now, at: t, label: r.label };
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function tick() {
    var m = mkt(), nd = nextDrop(m), s = Math.max(0, Math.floor(nd.ms / 1000));
    var D = Math.floor(s / 86400), H = Math.floor(s % 86400 / 3600), M = Math.floor(s % 3600 / 60), S = s % 60;
    $$('[data-ticker]').forEach(function (t) {
      var set = function (k, v) { var el = t.querySelector('[data-t="' + k + '"]'); if (el && el.textContent !== v) el.textContent = v; };
      set('d', pad(D)); set('h', pad(H)); set('m', pad(M)); set('s', pad(S));
      set('when', 'New drop week starts ' + nd.at.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' }) + ' · ' + MKT[m].short);
    });
    $$('[data-countdown]').forEach(function (el) { el.textContent = D + 'd ' + pad(H) + 'h ' + pad(M) + 'm ' + pad(S) + 's'; });
  }
  tick(); setInterval(tick, 1000);

  /* ---------------- drop bar ---------------- */
  var bar = $('[data-dbar]'), ftr = $('[data-ftr]'), footerIn = false, typing = false, barOff = ss.get('altsol.bar') === 'off';
  function evalBar() {
    if (!bar) return;
    var sheetOpen = d.body.classList.contains('sheet-open');
    var on = !barOff && W.scrollY > W.innerHeight * 0.7 && !footerIn && !typing && (!drawer || drawer.hidden) && (!gate || gate.hidden) && !sheetOpen;
    if (on) { bar.hidden = false; requestAnimationFrame(function () { bar.classList.add('is-on'); }); root.style.setProperty('--bottom-stack', (bar.offsetHeight || 76) + 'px'); }
    else { bar.classList.remove('is-on'); root.style.setProperty('--bottom-stack', '0px'); }
  }
  if (bar) {
    bar.hidden = false;
    $('[data-dbar-close]', bar).addEventListener('click', function () { barOff = true; ss.set('altsol.bar', 'off'); evalBar(); });
    if (ftr && 'IntersectionObserver' in W) new IntersectionObserver(function (en) { footerIn = en[0].isIntersecting; evalBar(); }, { rootMargin: '0px 0px -25% 0px' }).observe(ftr);
    d.addEventListener('focusin', function (e) { if (e.target.matches('input, textarea, select')) { typing = true; evalBar(); } });
    d.addEventListener('focusout', function (e) { if (e.target.matches('input, textarea, select')) { typing = false; setTimeout(evalBar, 120); } });
    evalBar();
  }

  /* ---------------- where to buy (one sheet, the market's partner shops, this week's stock first) ---------------- */
  var sheet = $('[data-wtb-sheet]'), shopData = null, loading = null, cur = null, near = null;
  function loadShops() { if (shopData) return Promise.resolve(shopData); if (!loading) loading = fetch(BASE + 'assets/data/shops.json').then(function (r) { return r.json(); }).then(function (j) { shopData = j; return j; }); return loading; }
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var ICO = { route: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="5" r="2.5"/><path d="M8.5 19H16a3.5 3.5 0 0 0 0-7H8a3.5 3.5 0 0 1 0-7h7.5"/></svg>', phone: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>', ne: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>', leaf: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 20c0-7 4-12 13-15-1 9-6 14-13 15z"/><path d="M6 20l6-7"/></svg>' };
  function dist(a, b) { var R = 3958.8, r = Math.PI / 180, dl = (b.la - a.la) * r, dn = (b.ln - a.ln) * r; var x = Math.sin(dl / 2) * Math.sin(dl / 2) + Math.cos(a.la * r) * Math.cos(b.la * r) * Math.sin(dn / 2) * Math.sin(dn / 2); return 2 * R * Math.asin(Math.sqrt(x)); }
  function row(s, has) {
    var dir = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(s.n + ' ' + s.a);
    var menu = s.m || s.w;
    return '<li class="shoprow' + (has ? ' is-hot' : '') + '"><div class="shoprow__main"><span class="shoprow__name">' + esc(s.n) + '</span><span class="shoprow__addr">' + esc(s.a) + '</span>' +
      (has ? '<span class="shoprow__has label">' + ICO.leaf + ' ' + esc(has) + '</span>' : '') + (s._d != null ? '<span class="shoprow__dist">' + s._d.toFixed(1) + ' mi</span>' : '') + '</div><div class="shoprow__acts">' +
      (menu ? '<a class="btn btn--quiet btn--sm" href="' + esc(menu) + '" target="_blank" rel="noopener">' + (s.m ? 'Menu' : 'Website') + ' ' + ICO.ne + '</a>' : '') +
      '<a class="shoprow__ic" href="' + esc(dir) + '" target="_blank" rel="noopener" aria-label="Directions to ' + esc(s.n) + '">' + ICO.route + '</a>' +
      (s.p ? '<a class="shoprow__ic" href="tel:' + esc(s.p.replace(/[^0-9+]/g, '')) + '" aria-label="Call ' + esc(s.n) + '">' + ICO.phone + '</a>' : '') + '</div></li>';
  }
  function renderSheet() {
    if (!cur || !shopData) return;
    var m = mkt(), list = (shopData[m] || []).slice(), ids = (cur['ids' + m.toUpperCase()] || '').split(',').filter(Boolean);
    var q = (($('[data-wtb-q]', sheet) || {}).value || '').trim().toLowerCase();
    if (q) list = list.filter(function (s) { return (s.n + ' ' + s.a + ' ' + s.c).toLowerCase().indexOf(q) > -1; });
    if (near) { list.forEach(function (s) { s._d = dist(near, s); }); list.sort(function (a, b) { return a._d - b._d; }); } else list.forEach(function (s) { s._d = null; });
    var sizes = function (s) { var z = ids.filter(function (id) { return s.k.indexOf(id) > -1; }).map(function (id) { var p = shopData.products[id]; return p && p.z ? p.z : (p ? p.f : ''); }).filter(Boolean); return z.length ? 'In stock this week · ' + z.join(' · ') : 'In stock this week'; };
    var hot = ids.length ? list.filter(function (s) { return ids.some(function (id) { return s.k.indexOf(id) > -1; }); }) : [];
    var rest = list.filter(function (s) { return hot.indexOf(s) < 0; });
    var html = '';
    $('[data-wtb-sub]', sheet).textContent = (cur.format || 'Flower') + ' · ' + MKT[m].name + (ids.length ? ' · this week’s drop (' + shopData.range[m] + ')' : '');
    if (ids.length) html += '<div class="sheet__grp"><p class="label"><span>In stock this week</span><span>' + hot.length + ' shops</span></p><ul class="shoplist">' + (hot.map(function (s) { return row(s, sizes(s)); }).join('') || '<li class="muted" style="padding:14px 0">No match for that search.</li>') + '</ul></div>';
    var limit = ids.length ? 6 : 12, more = rest.length > limit;
    html += '<div class="sheet__grp"><p class="label"><span>' + (ids.length ? 'Other AltSol partner shops · call ahead' : 'AltSol partner shops in ' + MKT[m].short + ' · call ahead') + '</span><span>' + rest.length + '</span></p><ul class="shoplist" data-rest>' + rest.slice(0, more ? limit : rest.length).map(function (s) { return row(s, ''); }).join('') + '</ul>' +
      (more ? '<button type="button" class="btn btn--quiet btn--sm sheet__more" data-wtb-all>Show all ' + rest.length + ' shops</button>' : '') + '</div>';
    html += '<p class="preview-note" style="margin-top:18px">Shops and this week’s stock from AltSol’s locator, week of ' + esc(shopData.weekOf[m]) + '. <a href="' + BASE + 'locator">Open the map</a>.</p>';
    var box = $('[data-wtb-list]', sheet); box.innerHTML = html;
    var all = $('[data-wtb-all]', box); if (all) all.addEventListener('click', function () { $('[data-rest]', box).innerHTML = rest.map(function (s) { return row(s, ''); }).join(''); all.remove(); });
  }
  var lastFocus = null;
  function openSheet(btn) {
    if (!sheet) return;
    cur = { name: btn.dataset.name, idsDC: btn.dataset.idsDc || '', idsWV: btn.dataset.idsWv || '', format: btn.dataset.format };
    $('[data-wtb-name]', sheet).textContent = cur.name || 'AltSol';
    lastFocus = btn; sheet.hidden = false; d.body.classList.add('sheet-open'); evalBar();
    var q = $('[data-wtb-q]', sheet); if (q) q.value = '';
    $('[data-wtb-list]', sheet).innerHTML = '<p class="muted">Loading partner shops…</p>';
    loadShops().then(renderSheet).catch(function () { $('[data-wtb-list]', sheet).innerHTML = '<p class="muted">The shop list did not load. <a href="' + BASE + 'locator">Open Find a Shop</a>.</p>'; });
    setTimeout(function () { var x = $('.sheet__x', sheet); if (x) x.focus(); }, 50);
  }
  function closeSheet() { if (!sheet || sheet.hidden) return; sheet.hidden = true; d.body.classList.remove('sheet-open'); evalBar(); if (lastFocus) lastFocus.focus(); }
  d.addEventListener('click', function (e) { var b = e.target.closest('[data-wtb]'); if (b) { e.preventDefault(); openSheet(b); return; } if (e.target.closest('[data-wtb-close]')) closeSheet(); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSheet(); });
  if (sheet) {
    var qi = $('[data-wtb-q]', sheet); if (qi) qi.addEventListener('input', renderSheet);
    var nb = $('[data-wtb-near]', sheet);
    if (nb) nb.addEventListener('click', function () {
      if (!navigator.geolocation) { nb.textContent = 'Location unavailable'; return; }
      nb.disabled = true; navigator.geolocation.getCurrentPosition(function (p) { near = { la: p.coords.latitude, ln: p.coords.longitude }; nb.disabled = false; renderSheet(); }, function () { nb.disabled = false; nb.textContent = 'Location blocked'; }, { timeout: 8000 });
    });
  }
  d.addEventListener('altsol:market', renderSheet);

  /* ---------------- filters: [data-filter-group] ---------------- */
  $$('[data-filter-group]').forEach(function (g) {
    var scope = g.closest('[data-filter-scope]') || g.parentElement;
    var items = $$('[data-strain-card]', scope), q = $('[data-filter-q]', g), count = $('[data-filter-count]', scope), empty = $('[data-filter-empty]', scope);
    function apply() {
      var sel = {}; $$('[data-filter][aria-pressed="true"]', g).forEach(function (b) { var kv = b.dataset.filter.split(':'); (sel[kv[0]] = sel[kv[0]] || []).push(kv[1]); });
      var text = q ? q.value.trim().toLowerCase() : '', m = mkt(), shown = 0;
      items.forEach(function (it) {
        var mk = (it.dataset.mkts || '').split(' ').filter(Boolean);
        var ok = !mk.length || mk.indexOf(m) > -1;
        if (ok && sel.type) ok = sel.type.indexOf(it.dataset.type) > -1;
        if (ok && sel.format) ok = sel.format.indexOf(it.dataset.format) > -1;
        if (ok && sel.nose) ok = sel.nose.some(function (n) { return (' ' + it.dataset.nose + ' ').indexOf(' ' + n + ' ') > -1; });
        if (ok && sel.drop) ok = (it.dataset.drop || '').split(' ').indexOf(m) > -1;
        if (ok && text) ok = (it.dataset.name || '').indexOf(text) > -1;
        it.classList.toggle('is-filtered-out', !ok); if (ok) shown++;
      });
      if (count) count.textContent = shown + (shown === 1 ? ' strain' : ' strains');
      if (empty) empty.hidden = shown > 0;
    }
    g.addEventListener('click', function (e) {
      var b = e.target.closest('[data-filter]'); if (b) { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); apply(); }
      if (e.target.closest('[data-filter-reset]')) { $$('[data-filter]', g).forEach(function (x) { x.setAttribute('aria-pressed', 'false'); }); if (q) q.value = ''; apply(); }
    });
    if (q) q.addEventListener('input', apply);
    d.addEventListener('altsol:market', apply);
    var pre = (location.hash.match(/#filter=([a-z]+:[a-z-]+)/) || [])[1]; if (pre) { var pb = $('[data-filter="' + pre + '"]', g); if (pb) pb.setAttribute('aria-pressed', 'true'); }
    apply();
  });

  /* ---------------- reveals ("lights on") + count-up, with a fail-safe ---------------- */
  var revs = $$('[data-reveal]');
  function countUp(el) {
    if (el.dataset.counted) return; el.dataset.counted = '1';
    var target = parseFloat(el.dataset.count), suffix = el.textContent.replace(/^[\d.,]+/, ''); if (isNaN(target) || RM) return;
    var t0 = performance.now(), dur = 1400;
    (function f(now) { var p = Math.min(1, (now - t0) / dur), v = Math.round(target * (1 - Math.pow(1 - p, 3))); el.textContent = v + suffix; if (p < 1) requestAnimationFrame(f); })(t0);
  }
  if ('IntersectionObserver' in W && !RM) {
    var io = new IntersectionObserver(function (en) { en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); $$('[data-count]', e.target).concat(e.target.matches('[data-count]') ? [e.target] : []).forEach(countUp); io.unobserve(e.target); } }); }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });
    revs.forEach(function (el) { io.observe(el); });
    $$('[data-count]').forEach(function (el) { if (!el.closest('[data-reveal]')) io.observe(el); });
    setTimeout(function () { root.classList.add('reveal-all'); }, 2600);
  } else root.classList.add('reveal-all');

  /* ---------------- lights on: each section's backdrop rises from dim as its top crosses 85% of the screen ---------------- */
  var secs = $$('main > section');
  if ('IntersectionObserver' in W && !RM && secs.length) {
    root.classList.add('seams-on');
    var lio = new IntersectionObserver(function (en) { en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-lit'); lio.unobserve(e.target); } }); }, { threshold: 0, rootMargin: '0px 0px -15% 0px' });
    secs.forEach(function (s) { lio.observe(s); });
  }

  /* ---------------- preview forms never send ---------------- */
  $$('form[data-preview-form]').forEach(function (f) {
    f.addEventListener('submit', function (e) { e.preventDefault(); if (f.checkValidity && !f.checkValidity()) { f.reportValidity(); return; } f.classList.add('is-sent'); var ok = f.querySelector('.form-ok'); if (ok) { ok.setAttribute('tabindex', '-1'); ok.focus(); } });
  });

  /* ---------------- footer columns fold on phones ---------------- */
  var cols = $$('.ftr__col');
  if (cols.length && W.matchMedia) { var narrow = W.matchMedia('(max-width: 640px)'); var fold = function () { cols.forEach(function (c) { c.open = !narrow.matches; }); }; fold(); if (narrow.addEventListener) narrow.addEventListener('change', fold); }
  $$('.ftr__col summary').forEach(function (s) { s.addEventListener('click', function (e) { if (!(W.matchMedia && W.matchMedia('(max-width: 640px)').matches)) e.preventDefault(); }); });

  /* ---------------- video pause controls ---------------- */
  $$('[data-vidctl]').forEach(function (b) {
    var v = d.getElementById(b.getAttribute('aria-controls')); if (!v) return;
    b.addEventListener('click', function () {
      if (v.paused) { delete v.dataset.userPaused; if (!v.src && v.dataset.src) v.src = v.dataset.src; v.play(); b.setAttribute('aria-label', 'Pause video'); b.classList.remove('is-paused'); }
      else { v.dataset.userPaused = '1'; v.pause(); b.setAttribute('aria-label', 'Play video'); b.classList.add('is-paused'); }
    });
  });
  W.ALTSOL = W.ALTSOL || {}; W.ALTSOL.setMarket = setMarket; W.ALTSOL.mkt = mkt; W.ALTSOL.openWtb = openSheet;
})();
