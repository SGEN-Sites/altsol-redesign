/* fx.js: the signature layer. Everything here is decoration over a complete page: with no JS, reduced motion or a
   touch screen the page is whole. One shared rAF loop, work only for what is on screen, pointer effects only for a
   fine pointer.
   The Spotlight (lamp, key light, rim light, trichome glints) · The Guilloche (ripple canvas, seams, intro)
   · D.C. after dark (motes, parallax) · depth (tilt, magnetic) · the jar rise, the word roller, the drop coverflow. */
(function () {
  'use strict';
  var d = document, W = window, root = d.documentElement;
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  var RM = W.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FINE = W.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var SMALL = W.innerWidth < 760;
  var DPR = Math.min(W.devicePixelRatio || 1, 1.75);
  var P = { x: -999, y: -999, t: 0, inside: false };
  var tasks = new Set(), running = false;
  function loop(now) { running = true; tasks.forEach(function (fn) { try { fn(now); } catch (e) { tasks.delete(fn); } }); if (tasks.size) requestAnimationFrame(loop); else running = false; }
  function add(fn) { tasks.add(fn); if (!running) requestAnimationFrame(loop); }
  function seen(el, cb, margin) { if (!('IntersectionObserver' in W)) { cb(true); return; } new IntersectionObserver(function (en) { cb(en[0].isIntersecting); }, { rootMargin: margin || '120px' }).observe(el); }
  W.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return; P.x = e.clientX; P.y = e.clientY; P.t = performance.now(); P.inside = true; }, { passive: true });
  d.addEventListener('mouseleave', function () { P.inside = false; });

  /* ---------------- the lamp: the cursor is the spotlight ---------------- */
  var lamp = d.querySelector('.lamp');
  if (lamp && FINE && !RM) {
    var lx = -999, ly = -999;
    root.classList.add('lamp-on');
    add(function () { if (!P.inside) return; lx += (P.x - lx) * 0.16; ly += (P.y - ly) * 0.16; lamp.style.setProperty('--lamp-x', lx.toFixed(1) + 'px'); lamp.style.setProperty('--lamp-y', ly.toFixed(1) + 'px'); });
  }

  /* ---------------- key light per section ---------------- */
  if (FINE && !RM) $$('[data-spot]').forEach(function (s) {
    var vis = false, cx = 50, cy = 30; seen(s, function (v) { vis = v; });
    add(function () { if (!vis || !P.inside) return; var r = s.getBoundingClientRect(); if (P.y < r.top || P.y > r.bottom) return; var tx = (P.x - r.left) / r.width * 100, ty = (P.y - r.top) / r.height * 100; cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08; s.style.setProperty('--lx', cx.toFixed(1) + '%'); s.style.setProperty('--ly', cy.toFixed(1) + '%'); });
  });

  /* ---------------- tilt + glare ---------------- */
  if (FINE && !RM) $$('[data-tilt]').forEach(function (el) {
    var max = parseFloat(el.dataset.tilt) || 7, rx = 0, ry = 0, tx = 0, ty = 0, on = false, raf = 0;
    function frame() { rx += (tx - rx) * 0.14; ry += (ty - ry) * 0.14; el.style.transform = 'perspective(1000px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg)'; if (Math.abs(tx - rx) > .01 || Math.abs(ty - ry) > .01 || on) raf = requestAnimationFrame(frame); else { raf = 0; if (!on) el.style.transform = ''; } }
    el.addEventListener('pointermove', function (e) { var r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height; ty = (px - .5) * 2 * max; tx = -(py - .5) * 2 * max; el.style.setProperty('--mx', (px * 100).toFixed(1) + '%'); el.style.setProperty('--my', (py * 100).toFixed(1) + '%'); on = true; if (!raf) raf = requestAnimationFrame(frame); });
    el.addEventListener('pointerleave', function () { on = false; tx = 0; ty = 0; if (!raf) raf = requestAnimationFrame(frame); });
  });

  /* ---------------- gold rim light: the edge facing the cursor catches the light ---------------- */
  if (FINE && !RM) {
    var rims = []; $$('[data-rim]').forEach(function (img) { var o = { el: img, vis: false, ax: 0, ay: 0 }; rims.push(o); seen(img, function (v) { o.vis = v; }); });
    add(function (now) {
      if (!P.inside || now - P.t > 2500) return;
      for (var i = 0; i < rims.length; i++) {
        var o = rims[i]; if (!o.vis) continue;
        var r = o.el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, dx = P.x - cx, dy = P.y - cy, len = Math.hypot(dx, dy) || 1;
        var k = Math.max(0, 1 - len / 900), tx = dx / len * 5 * k, ty = dy / len * 5 * k;
        o.ax += (tx - o.ax) * .12; o.ay += (ty - o.ay) * .12;
        o.el.style.filter = 'drop-shadow(' + o.ax.toFixed(2) + 'px ' + o.ay.toFixed(2) + 'px 1.5px rgba(246,226,170,' + (0.25 + .55 * k).toFixed(2) + ')) drop-shadow(' + (-o.ax * 3).toFixed(1) + 'px ' + (18 - o.ay * 2).toFixed(1) + 'px 22px rgba(0,0,0,.85))';
      }
    });
  }

  /* ---------------- trichome glints: sparkles where the light lands on flower ---------------- */
  if (FINE && !RM) (function () {
    var cv = d.createElement('canvas'); cv.className = 'glints'; cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:6';
    d.body.appendChild(cv); var g = cv.getContext('2d'), parts = [], alphaCache = new WeakMap(), last = 0;
    function size() { cv.width = innerWidth * DPR; cv.height = innerHeight * DPR; } size(); W.addEventListener('resize', size);
    function opaqueAt(img, x, y) {
      var m = alphaCache.get(img);
      if (!m) { try { var w = 48, h = Math.max(1, Math.round(48 * img.naturalHeight / img.naturalWidth)), c = d.createElement('canvas'); c.width = w; c.height = h; var cx = c.getContext('2d'); cx.drawImage(img, 0, 0, w, h); m = { w: w, h: h, a: cx.getImageData(0, 0, w, h).data }; alphaCache.set(img, m); } catch (e) { m = { w: 0 }; alphaCache.set(img, m); } }
      if (!m.w) return true;
      var r = img.getBoundingClientRect(); var iw = r.width, ih = r.height, nr = img.naturalWidth / img.naturalHeight, br = iw / ih, dw = iw, dh = ih, ox = 0, oy = 0;
      if (getComputedStyle(img).objectFit === 'contain') { if (nr > br) { dh = iw / nr; oy = (ih - dh) / 2; } else { dw = ih * nr; ox = (iw - dw) / 2; } }
      var u = (x - r.left - ox) / dw, v = (y - r.top - oy) / dh; if (u < 0 || v < 0 || u > 1 || v > 1) return false;
      return m.a[(Math.floor(v * (m.h - 1)) * m.w + Math.floor(u * (m.w - 1))) * 4 + 3] > 140;
    }
    d.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return; var t = performance.now(); if (t - last < 34) return; last = t;
      var img = e.target.closest && e.target.closest('[data-glint]');
      if (!img) { var card = e.target.closest && e.target.closest('.scard, .ftile, [data-glint-zone]'); img = card && card.querySelector('[data-rim], [data-glint]'); }
      if (!img || !img.complete || !opaqueAt(img, e.clientX, e.clientY)) return;
      for (var i = 0; i < 2; i++) parts.push({ x: e.clientX + (Math.random() - .5) * 26, y: e.clientY + (Math.random() - .5) * 26, r: 1.2 + Math.random() * 2.6, life: 0, max: 520 + Math.random() * 520, vy: -.02 - Math.random() * .03, hue: Math.random() < .25 ? 1 : 0 });
      if (parts.length > 70) parts.splice(0, parts.length - 70);
      if (!tasks.has(draw)) add(draw);
    }, { passive: true });
    var prev = 0;
    function draw(now) {
      var dt = prev ? Math.min(50, now - prev) : 16; prev = now; g.setTransform(DPR, 0, 0, DPR, 0, 0); g.clearRect(0, 0, innerWidth, innerHeight);
      for (var i = parts.length - 1; i >= 0; i--) {
        var p = parts[i]; p.life += dt; p.y += p.vy * dt; var k = p.life / p.max; if (k >= 1) { parts.splice(i, 1); continue; }
        var a = Math.sin(k * Math.PI), s = p.r * (0.6 + a);
        g.globalCompositeOperation = 'lighter'; g.fillStyle = p.hue ? 'rgba(210,255,160,' + (a * .55) + ')' : 'rgba(255,236,190,' + (a * .8) + ')';
        g.beginPath(); g.moveTo(p.x, p.y - s * 2.6); g.lineTo(p.x + s * .35, p.y - s * .35); g.lineTo(p.x + s * 2.6, p.y); g.lineTo(p.x + s * .35, p.y + s * .35); g.lineTo(p.x, p.y + s * 2.6); g.lineTo(p.x - s * .35, p.y + s * .35); g.lineTo(p.x - s * 2.6, p.y); g.lineTo(p.x - s * .35, p.y - s * .35); g.closePath(); g.fill();
        var gr = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, s * 4); gr.addColorStop(0, 'rgba(255,220,150,' + (a * .35) + ')'); gr.addColorStop(1, 'rgba(255,220,150,0)'); g.fillStyle = gr; g.beginPath(); g.arc(p.x, p.y, s * 4, 0, 6.283); g.fill();
      }
      if (!parts.length) { g.clearRect(0, 0, innerWidth, innerHeight); prev = 0; tasks.delete(draw); }
    }
  })();

  /* ---------------- the guilloche rosette: banknote engraving from the jar label, drawn in, then slowly turning ---------------- */
  function rosette(cv) {
    var g = cv.getContext('2d'), size = 0, start = 0, dur = RM ? 0 : (+cv.dataset.dur || 2600), col = cv.dataset.color || '200,162,74';
    var rings = [ // [radius, amplitude, lobes, curves, alpha, width]
      [0.40, 0.050, 22, 14, .55, .7], [0.58, 0.090, 14, 22, .7, .7], [0.78, 0.060, 30, 16, .55, .6], [0.93, 0.025, 48, 10, .5, .5], [0.25, 0.035, 12, 10, .45, .6]
    ];
    var cache = d.createElement('canvas'), k = Math.min(DPR, 1.5);
    function sizeIt() {
      var r = cv.getBoundingClientRect(); size = Math.max(10, Math.min(r.width, r.height)); cv.width = cache.width = size * k; cv.height = cache.height = size * k;
      var cg = cache.getContext('2d'); cg.setTransform(k, 0, 0, k, 0, 0); cg.clearRect(0, 0, size, size);
      var c = size / 2, R = size / 2 * .98, step = Math.PI * 2 / 720;
      rings.forEach(function (rg, ri) {
        for (var i = 0; i < rg[3]; i++) {
          var ph = i / rg[3] * Math.PI * 2 / rg[2] * 2; cg.beginPath();
          for (var t = 0; t <= Math.PI * 2 + 1e-6; t += step) { var rr = R * (rg[0] + rg[1] * Math.sin(rg[2] * t + ph * rg[2] / 2)); var x = c + rr * Math.cos(t + ri * .07), y = c + rr * Math.sin(t + ri * .07); t === 0 ? cg.moveTo(x, y) : cg.lineTo(x, y); }
          cg.strokeStyle = 'rgba(' + col + ',' + (rg[4] * (.55 + .45 * Math.sin(i))).toFixed(3) + ')'; cg.lineWidth = rg[5]; cg.stroke();
        }
      });
    }
    // the engraving is cut once into a buffer; the draw-in is a sweeping wedge that reveals it (cheap per frame)
    function draw(p) {
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
      if (p >= 1) { g.drawImage(cache, 0, 0); return; }
      var c = cv.width / 2; g.save(); g.beginPath(); g.moveTo(c, c); g.arc(c, c, c * 1.5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p); g.closePath(); g.clip(); g.drawImage(cache, 0, 0); g.restore();
    }
    function frame(now) { if (!start) start = now; var p = dur ? Math.min(1, (now - start) / dur) : 1; draw(1 - Math.pow(1 - p, 3)); if (p >= 1) tasks.delete(frame); }
    sizeIt(); if (dur) add(frame); else draw(1);
    W.addEventListener('resize', function () { sizeIt(); draw(1); });
  }
  $$('canvas[data-rosette]').forEach(function (cv) { if (cv.closest('[data-gate]') && cv.closest('[data-gate]').hidden) return; rosette(cv); });
  d.addEventListener('altsol:gate-closed', function () {});
  W.ALTSOL = W.ALTSOL || {}; W.ALTSOL.rosette = rosette;

  /* ---------------- the guilloche: engraved wave lines that ripple out from the cursor ---------------- */
  $$('[data-guilloche]').forEach(function (sec) {
    var cv = sec.querySelector('canvas.guilloche'); if (!cv) return;
    var g = cv.getContext('2d'), vis = false, w = 0, h = 0, ripples = [], lastP = 0, t0 = performance.now();
    var LINES = SMALL ? 14 : 22, color = sec.dataset.guilloche || '200,162,74';
    function size() { var r = cv.getBoundingClientRect(); w = r.width; h = r.height; cv.width = Math.max(1, w * DPR); cv.height = Math.max(1, h * DPR); render(performance.now()); }
    function render(now) {
      if (!w) return; g.setTransform(DPR, 0, 0, DPR, 0, 0); g.clearRect(0, 0, w, h);
      var t = RM ? 0 : (now - t0) / 1000, r = sec.getBoundingClientRect();
      var mx = P.x - r.left, my = P.y - r.top;
      if (FINE && P.inside && P.t > lastP + 60 && mx > 0 && my > 0 && mx < w && my < h) { ripples.push({ x: mx, y: my, t: now }); lastP = P.t; if (ripples.length > 6) ripples.shift(); }
      for (var i = 0; i < LINES; i++) {
        var ph = i / LINES * Math.PI * 2, base = h * (0.18 + 0.64 * (i / (LINES - 1)));
        g.beginPath();
        for (var x = 0; x <= w + 8; x += 8) {
          var y = base + Math.sin(x / 140 + ph + t * .35) * 16 + Math.sin(x / 57 - ph * 2 + t * .21) * 6;
          for (var k = 0; k < ripples.length; k++) { var rp = ripples[k], age = (now - rp.t) / 1000, dd = Math.hypot(x - rp.x, y - rp.y), front = age * 260; var amp = 14 * Math.max(0, 1 - age / 1.6) * Math.exp(-Math.pow((dd - front) / 60, 2)); y += amp * Math.sin(dd / 18 - age * 9); }
          x === 0 ? g.moveTo(x, y) : g.lineTo(x, y);
        }
        var a = 0.10 + 0.22 * (0.5 + 0.5 * Math.sin(i * 1.7 + t * .5));
        g.strokeStyle = 'rgba(' + color + ',' + a.toFixed(3) + ')'; g.lineWidth = i % 4 === 0 ? 1.1 : .6; g.stroke();
      }
      ripples = ripples.filter(function (rp) { return now - rp.t < 1700; });
    }
    seen(sec, function (v) { vis = v; if (v) { size(); if (!RM) add(tick); } });
    var fpsT = 0; function tick(now) { if (!vis) { tasks.delete(tick); return; } if (now - fpsT < 33) return; fpsT = now; render(now); }
    W.addEventListener('resize', function () { if (vis) size(); });
  });

  /* ---------------- motes: pollen and trichome dust drifting in front of and behind the skyline ---------------- */
  $$('canvas[data-motes]').forEach(function (cv) {
    var g = cv.getContext('2d'), vis = false, w = 0, h = 0, ps = [], kind = cv.dataset.motes;
    function size() { var r = cv.getBoundingClientRect(); w = r.width; h = r.height; cv.width = Math.max(1, w * DPR); cv.height = Math.max(1, h * DPR); var n = Math.min(SMALL ? 26 : 64, Math.round(w * h / (kind === 'front' ? 26000 : 16000))); ps = []; for (var i = 0; i < n; i++) ps.push(seed(true)); }
    function seed(any) { var front = kind === 'front'; return { x: Math.random() * w, y: any ? Math.random() * h : h + 10, r: front ? 1 + Math.random() * 2.2 : .4 + Math.random() * 1.3, vx: (Math.random() - .5) * .12, vy: -(.05 + Math.random() * (front ? .22 : .12)), a: .15 + Math.random() * (front ? .5 : .35), tw: Math.random() * 6.28, leaf: Math.random() < .18 }; }
    function draw(now) {
      if (!vis) { tasks.delete(draw); return; }
      g.setTransform(DPR, 0, 0, DPR, 0, 0); g.clearRect(0, 0, w, h);
      for (var i = 0; i < ps.length; i++) {
        var p = ps[i]; if (!RM) { p.x += p.vx + Math.sin(now / 2400 + p.tw) * .08; p.y += p.vy; } if (p.y < -10 || p.x < -10 || p.x > w + 10) ps[i] = p = seed(false);
        var tw = .55 + .45 * Math.sin(now / 900 + p.tw);
        g.fillStyle = p.leaf ? 'rgba(168,232,75,' + (p.a * tw * .6).toFixed(3) + ')' : 'rgba(255,225,170,' + (p.a * tw).toFixed(3) + ')';
        g.beginPath(); g.arc(p.x, p.y, p.r, 0, 6.283); g.fill();
      }
    }
    seen(cv, function (v) { vis = v; if (v) { if (!w) size(); if (RM) draw(performance.now()); else add(draw); } });
    W.addEventListener('resize', function () { size(); });
  });

  /* ---------------- parallax depth (transform only, off on phones) ---------------- */
  if (!RM && !SMALL) {
    var deps = $$('[data-depth]').map(function (el) { var o = { el: el, k: parseFloat(el.dataset.depth) || .1, vis: false }; seen(el, function (v) { o.vis = v; }, '200px'); return o; });
    if (deps.length) { var lastS = -1; add(function () { var y = W.scrollY; if (y === lastS) return; lastS = y; var vh = innerHeight; deps.forEach(function (o) { if (!o.vis) return; var r = o.el.getBoundingClientRect(), c = r.top + r.height / 2 - vh / 2; o.el.style.transform = 'translate3d(0,' + (-c * o.k).toFixed(1) + 'px,0)'; }); }); }
  }

  /* ---------------- seams: the guilloche wipes across as a section enters ---------------- */
  $$('[data-seam]').forEach(function (s) { seen(s, function (v) { if (v) s.classList.add('is-in'); }, '-10% 0px'); });

  /* ---------------- magnetic primary buttons ---------------- */
  if (FINE && !RM) $$('[data-magnetic]').forEach(function (b) {
    b.addEventListener('pointermove', function (e) { var r = b.getBoundingClientRect(); b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * .14).toFixed(1) + 'px,' + ((e.clientY - r.top - r.height / 2) * .22).toFixed(1) + 'px)'; });
    b.addEventListener('pointerleave', function () { b.style.transform = ''; });
  });

  /* ---------------- foil sheen on the script logo when the light comes near ---------------- */
  if (FINE && !RM) { var foils = $$('.fx-foil'); add(function (now) { if (!P.inside || now - P.t > 600) return; foils.forEach(function (el) { var r = el.getBoundingClientRect(); if (!r.width) return; var near = Math.hypot(P.x - (r.left + r.width / 2), P.y - (r.top + r.height / 2)) < Math.max(r.width, r.height) * .6 + 60; el.classList.toggle('is-near', near); if (near) { el.style.setProperty('--sx', ((P.x - r.left) / r.width * 100).toFixed(1) + '%'); el.style.setProperty('--sy', ((P.y - r.top) / r.height * 100).toFixed(1) + '%'); } }); }); }

  /* ---------------- the word roller (the live hero's "We are …") ---------------- */
  $$('[data-roller]').forEach(function (el) {
    var words = []; try { words = JSON.parse(el.dataset.roller); } catch (e) {} if (words.length < 2 || RM) return;
    var i = 0, word = el.querySelector('.roller__word');
    (function next() {
      var hold = words[i].gold ? 3600 : 2000;
      setTimeout(function () {
        word.classList.add('is-out');
        setTimeout(function () { i = (i + 1) % words.length; word.textContent = words[i].w; word.classList.toggle('is-gold', !!words[i].gold); word.classList.remove('is-out'); word.classList.add('is-in'); requestAnimationFrame(function () { requestAnimationFrame(function () { word.classList.remove('is-in'); }); }); next(); }, 420);
      }, hold);
    })();
  });

  /* ---------------- the jar rise: AltSol's own render, frame by frame, then it floats ---------------- */
  $$('[data-jar]').forEach(function (box) {
    var cv = box.querySelector('canvas'), still = box.querySelector('.jar__still'); if (!cv || !still) return;
    var first = +box.dataset.first || 3, last = +box.dataset.last || 72, src = box.dataset.frames;
    var crop = (box.dataset.crop || '0,0,1920,1080').split(',').map(Number), boxes = [];
    try { boxes = JSON.parse(box.dataset.box || '[]'); } catch (e) {}
    var g = cv.getContext('2d');
    var settle = function () { box.classList.add('is-settled'); };
    var drawStill = function () { if (still.complete && still.naturalWidth) { g.clearRect(0, 0, cv.width, cv.height); g.drawImage(still, 0, 0, cv.width, cv.height); } };
    if (RM || !src || !boxes.length) { box.classList.add('is-static'); settle(); return; }
    var frames = [], loaded = 0, n = last - first + 1;
    for (var i = 0; i < n; i++) (function (k) { var im = new Image(); im.decoding = 'async'; im.onload = im.onerror = function () { loaded++; }; im.src = src.replace('###', ('00' + (first + k)).slice(-3)); frames[k] = im; })(i);
    function play() {
      box.classList.add('is-rising'); var t0 = performance.now(), fps = 30;
      (function f(now) {
        var k = Math.min(n - 1, Math.floor((now - t0) / 1000 * fps)), im = frames[k], bx = boxes[k];
        if (im && im.complete && im.naturalWidth && bx) { g.clearRect(0, 0, cv.width, cv.height); g.drawImage(im, bx[0] - crop[0], bx[1] - crop[1], bx[2], bx[3]); }
        if (k < n - 1) requestAnimationFrame(f); else { drawStill(); box.classList.add('is-landed'); setTimeout(settle, 40); }
      })(t0);
    }
    var go = function () { var start = performance.now(); (function wait() { if (loaded >= Math.min(n, 30) || performance.now() - start > 1800) play(); else setTimeout(wait, 60); })(); };
    var gate = d.querySelector('[data-gate]');
    if (root.classList.contains('age-ok') && (!gate || gate.hidden)) setTimeout(go, 300);
    else d.addEventListener('altsol:gate-closed', go, { once: true });
  });

  /* ---------------- the drop coverflow: cards that tilt and catch the light ---------------- */
  $$('[data-coverflow]').forEach(function (cf) {
    var items = $$('[data-cf-item]', cf), n = items.length, cur = 0, pos = 0, raf = 0; if (!n) return;
    var prev = cf.querySelector('[data-cf-prev]'), next = cf.querySelector('[data-cf-next]'), cnt = cf.querySelector('[data-cf-count]');
    // it only shuffles through the cards it has: positions wrap, so no side is ever left empty. Two cards form a
    // centred deck (the front card and the other peeking behind it, swapping on each step); three or more fill both sides.
    function layout(p) {
      var w = items[0].offsetWidth || 300, gap = w * (SMALL ? .78 : .92);
      items.forEach(function (it, i) {
        var o = i - p; if (n > 1) o = o - Math.round(o / n) * n; var a = Math.abs(o);
        if (n === 2) {
          // measured, so the front card always shows in full and the back card peeks inside the frame on any width
          var half = (cf.clientWidth || w * 2) / 2, ch = w / 2;
          var fx0 = -Math.min(w * .26, Math.max(0, half - ch - 6));
          var bx = Math.max(fx0 + w * .14, Math.min(w * .36, half - ch * .87 - 6));
          var t2 = Math.min(1, a), x = fx0 + (bx - fx0) * t2, lift = -Math.sin(t2 * Math.PI) * (SMALL ? 14 : 26);
          it.style.transform = 'translateX(' + x.toFixed(1) + 'px) translateY(' + lift.toFixed(1) + 'px) translateZ(' + (-a * 170).toFixed(0) + 'px) rotateY(' + (-a * 22).toFixed(1) + 'deg) rotateZ(' + (a * 2.5).toFixed(2) + 'deg) scale(' + (1 - a * .13).toFixed(3) + ')';
          it.style.opacity = (1 - a * .22).toFixed(2); it.style.zIndex = 100 - Math.round(a * 10);
        } else {
          it.style.transform = 'translateX(' + (o * gap).toFixed(1) + 'px) translateZ(' + (-a * 180).toFixed(0) + 'px) rotateY(' + (-Math.max(-1, Math.min(1, o)) * 28).toFixed(1) + 'deg) scale(' + Math.max(.62, 1 - a * .18).toFixed(3) + ')';
          it.style.opacity = a > 2.2 ? 0 : (1 - a * .32).toFixed(2); it.style.zIndex = 100 - Math.round(a * 10);
        }
        it.classList.toggle('is-center', a < .5); it.setAttribute('aria-hidden', a < .5 ? 'false' : 'true');
        $$('a, button', it).forEach(function (x) { x.tabIndex = a < .5 ? 0 : -1; });
      });
      if (cnt) cnt.textContent = ('0' + ((Math.round(p) % n + n) % n + 1)).slice(-2) + ' / ' + ('0' + n).slice(-2);
    }
    function go(to) { cur = to; var from = pos, dist = to - from, t0 = performance.now(), dur = RM ? 1 : 520; cancelAnimationFrame(raf); (function f(now) { var k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3); pos = from + dist * e; layout(pos); if (k < 1) raf = requestAnimationFrame(f); })(t0); }
    if (prev) prev.addEventListener('click', function () { go(cur - 1); });
    if (next) next.addEventListener('click', function () { go(cur + 1); });
    cf.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1); } if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1); } });
    var sx = null, sp = 0; cf.addEventListener('pointerdown', function (e) { if (e.target.closest('a, button')) return; sx = e.clientX; sp = pos; cf.setPointerCapture(e.pointerId); });
    cf.addEventListener('pointermove', function (e) { if (sx == null) return; pos = sp - (e.clientX - sx) / ((items[0].offsetWidth || 300) * .9); layout(pos); });
    var up = function () { if (sx == null) return; sx = null; go(Math.round(pos)); }; cf.addEventListener('pointerup', up); cf.addEventListener('pointercancel', up);
    items.forEach(function (it, i) { it.addEventListener('click', function (e) { if (Math.round(pos) !== i && !e.target.closest('a, button')) go(i); }); });
    // the stage is as tall as its tallest card, so a card never covers the controls below it
    var stage = cf.querySelector('.cflow__stage');
    function fit() { var hm = 0; items.forEach(function (it) { hm = Math.max(hm, it.offsetHeight); }); if (stage && hm) stage.style.height = (hm + 34) + 'px'; }
    cf.classList.add('is-ready'); fit(); layout(0);
    W.addEventListener('resize', function () { fit(); layout(pos); });
    d.addEventListener('altsol:market', function () { requestAnimationFrame(function () { fit(); layout(pos); }); });
    W.addEventListener('load', function () { fit(); layout(pos); });
  });

  /* ---------------- videos: fetched only on screen, never under reduced motion or Save-Data ---------------- */
  var saveData = navigator.connection && navigator.connection.saveData;
  $$('video[data-src]').forEach(function (v) {
    if (RM || saveData) { v.removeAttribute('autoplay'); return; }
    seen(v, function (on) {
      if (on) { if (!v.src) { v.src = v.dataset.src; } if (v.dataset.userPaused) return; var pr = v.play(); if (pr && pr.catch) pr.catch(function () { W.addEventListener('pointerdown', function () { v.play(); }, { once: true }); }); }
      else if (v.src) v.pause();
    }, '200px');
  });

  /* ---------------- intro: once per visit, the guilloche draws and the page lights on ---------------- */
  (function () {
    if (RM) return; var gate = d.querySelector('[data-gate]');
    if (!root.classList.contains('age-ok') || (gate && !gate.hidden)) return;
    try { if (sessionStorage.getItem('altsol.intro')) return; sessionStorage.setItem('altsol.intro', '1'); } catch (e) { return; }
    var logo = d.querySelector('.hdr__logo .logo');
    var c = d.createElement('div'); c.className = 'curtain'; c.setAttribute('aria-hidden', 'true');
    c.innerHTML = '<canvas class="curtain__rosette" data-dur="1300"></canvas>' + (logo ? '<img class="curtain__logo" src="' + logo.getAttribute('src') + '" alt="">' : '') + '<span class="curtain__sweep"></span>';
    d.body.appendChild(c); rosette(c.querySelector('canvas'));
    var done = function () { c.classList.add('is-out'); setTimeout(function () { c.remove(); }, 900); };
    var t = setTimeout(done, 1500); ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(function (ev) { W.addEventListener(ev, function () { clearTimeout(t); done(); }, { once: true, passive: true }); });
  })();
})();
