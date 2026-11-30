/* story.js: STORY lane behaviour (loaded only on its pages via p.scripts).
   1. The walk-through (/about): on wide screens with motion allowed, the stacked stops become one pinned stage.
      Scroll progress drives --p, the veg-to-bloom light (--warm, --lc), the active stop, the rail and the timeline.
      Phones, reduced motion and no-JS keep the stacked sequence the HTML already is.
   2. The specimen sheet key (/learn/): pointing at a field lights its explanation, and the reverse.
   3. Journal posts: a thin reading-progress line.
   Every lookup is guarded: a page without the markup does nothing. */
(function () {
  'use strict';
  var d = document, W = window;
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  var mq = function (q) { return W.matchMedia ? W.matchMedia(q) : { matches: false }; };
  var onChange = function (q, fn) { if (q.addEventListener) q.addEventListener('change', fn); else if (q.addListener) q.addListener(fn); };
  var RM = mq('(prefers-reduced-motion: reduce)');

  /* ---------------- 1. the walk-through ---------------- */
  var walk = d.querySelector('[data-story-walk]');
  if (walk) (function () {
    var track = walk.querySelector('.story-walk__track');
    var stops = $$('[data-walk-stop]', walk), ticks = $$('[data-walk-tick]', walk), eras = $$('[data-walk-era]', walk);
    var n = stops.length; if (!track || !n) return;
    var WIDE = mq('(min-width: 900px) and (min-height: 560px)');
    var VEG = [143, 184, 255], AMB = [255, 179, 71];
    var pinned = false, raf = 0, cur = -1;
    // an "r g b" triplet, the same format the HTML carries, so CSS can write rgb(var(--lc) / .3)
    var light = function (t) { return VEG.map(function (v, k) { return Math.round(v + (AMB[k] - v) * t); }).join(' '); };

    function setStop(i) {
      if (i === cur) return; cur = i;
      var era = +stops[i].getAttribute('data-era') || 0;
      stops.forEach(function (s, k) { s.classList.toggle('is-on', k === i); s.classList.toggle('is-past', k < i); });
      ticks.forEach(function (t, k) {
        t.classList.toggle('is-on', k === i); t.classList.toggle('is-past', k < i);
        if (k === i) t.setAttribute('aria-current', 'step'); else t.removeAttribute('aria-current');
      });
      eras.forEach(function (e, k) { e.classList.toggle('is-on', k === era); e.classList.toggle('is-past', k < era); });
    }
    function progress() {
      var r = track.getBoundingClientRect(), total = Math.max(1, r.height - W.innerHeight);
      return Math.min(1, Math.max(0, -r.top / total));
    }
    function update() {
      raf = 0; if (!pinned) return;
      var p = progress();
      var warm = Math.min(1, Math.max(0, (p - 0.1) / 0.7)); // cool through the mother room, bloom from the flowering rooms on
      walk.style.setProperty('--p', p.toFixed(4));
      walk.style.setProperty('--warm', warm.toFixed(3));
      walk.style.setProperty('--lc', light(warm));
      setStop(Math.min(n - 1, Math.floor(p * n)));
    }
    function onScroll() { if (!raf) raf = requestAnimationFrame(update); }
    function yFor(k) {
      var r = track.getBoundingClientRect(), total = Math.max(0, r.height - W.innerHeight);
      return W.pageYOffset + r.top + total * ((k + 0.5) / n);
    }
    function mode() {
      var want = !!(WIDE.matches && !RM.matches);
      if (want !== pinned) {
        pinned = want;
        walk.classList.toggle('is-pinned', pinned);
        if (!pinned) {
          cur = -1;
          stops.concat(ticks, eras).forEach(function (el) { el.classList.remove('is-on', 'is-past'); el.removeAttribute('aria-current'); });
          walk.style.removeProperty('--p'); walk.style.removeProperty('--warm'); walk.style.setProperty('--lc', light(0));
        }
      }
      update();
    }
    ticks.forEach(function (t, k) {
      t.addEventListener('click', function (e) {
        if (!pinned) return;
        e.preventDefault();
        W.scrollTo({ top: yFor(k), behavior: RM.matches ? 'auto' : 'smooth' });
      });
    });
    W.addEventListener('scroll', onScroll, { passive: true });
    W.addEventListener('resize', onScroll);
    onChange(WIDE, mode); onChange(RM, mode);
    mode();
    // a deep link to a stop (#stop-cure) lands on that stop's slice of the pinned scroll
    var hashStop = function () {
      if (!pinned || !location.hash) return;
      var k = stops.map(function (s) { return '#' + s.id; }).indexOf(location.hash);
      if (k > -1) W.scrollTo({ top: yFor(k), behavior: 'auto' });
    };
    W.addEventListener('hashchange', hashStop);
    if (location.hash) W.addEventListener('load', hashStop);
  })();

  /* ---------------- 2. specimen sheet key ---------------- */
  var sheet = d.querySelector('.story-sheet__grid');
  if (sheet) (function () {
    var all = $$('[data-pair]', sheet);
    var hot = function (id) { all.forEach(function (el) { el.classList.toggle('is-hot', !!id && el.getAttribute('data-pair') === id); }); };
    all.forEach(function (el) {
      var id = el.getAttribute('data-pair');
      el.addEventListener('pointerenter', function () { hot(id); });
      el.addEventListener('pointerleave', function () { hot(null); });
      el.addEventListener('focusin', function () { hot(id); });
      el.addEventListener('focusout', function () { hot(null); });
    });
  })();

  /* ---------------- 3. reading progress (journal posts) ---------------- */
  var bar = d.querySelector('[data-story-progress]'), art = d.querySelector('[data-story-article]');
  if (bar && art) (function () {
    var fill = bar.firstElementChild, raf = 0;
    function update() {
      raf = 0;
      var r = art.getBoundingClientRect(), total = Math.max(1, r.height - W.innerHeight * 0.6);
      var p = Math.min(1, Math.max(0, (W.innerHeight * 0.2 - r.top) / total));
      if (fill) fill.style.transform = 'scaleX(' + p.toFixed(4) + ')';
      bar.classList.toggle('is-on', r.top < W.innerHeight * 0.5 && r.bottom > 0);
    }
    W.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(update); }, { passive: true });
    W.addEventListener('resize', update);
    update();
  })();
})();
