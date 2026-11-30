/* library.js (LIBRARY lane): the archive drawers and gallery filmstrips (previous/next for sideways rails), the
   ledger search ("find a name" across all 360) and the sticky letter index that follows your place.
   Filtering of strain walls is MAIN's site.js ([data-filter-group]); this file never touches it.
   Everything degrades: without JS the rails scroll natively and the ledger is a plain A to Z list. */
(function () {
  'use strict';
  var d = document, W = window;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  var RM = W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- rails: drawers + filmstrips ---------------- */
  $$('[data-lib-rail]').forEach(function (box) {
    var track = $('[data-lib-track]', box), prev = $('[data-lib-prev]', box), next = $('[data-lib-next]', box);
    if (!track || !prev || !next) return;
    function state() {
      var max = track.scrollWidth - track.clientWidth - 2;
      var none = max <= 0;
      box.classList.toggle('is-static', none);
      prev.disabled = none || track.scrollLeft <= 2;
      next.disabled = none || track.scrollLeft >= max;
    }
    function go(dir) {
      var step = Math.max(240, Math.round(track.clientWidth * 0.85));
      track.scrollBy({ left: dir * step, behavior: RM ? 'auto' : 'smooth' });
    }
    prev.addEventListener('click', function () { go(-1); });
    next.addEventListener('click', function () { go(1); });
    var raf = 0;
    track.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; state(); }); }, { passive: true });
    W.addEventListener('resize', state);
    W.addEventListener('load', state);
    state();
  });

  /* ---------------- the ledger: find a name, follow your letter ---------------- */
  var led = $('[data-lib-ledger]');
  if (led) {
    var q = $('[data-lib-q]', led), countEl = $('[data-lib-count]', led), empty = $('[data-lib-empty]', led);
    var letters = $$('[data-lib-letter]', led);
    var total = parseInt((countEl && countEl.getAttribute('data-total')) || '0', 10);
    var jumps = {}; $$('[data-lib-jump]', led).forEach(function (a) { jumps[a.getAttribute('data-lib-jump')] = a; });
    var items = letters.map(function (L) {
      return { el: L, n: $('[data-lib-letter-n]', L), names: $$('li[data-lib-name]', L).map(function (li) { return { li: li, t: li.getAttribute('data-lib-name') || '' }; }) };
    });
    function apply() {
      var t = q ? q.value.trim().toLowerCase() : '', shown = 0;
      items.forEach(function (it) {
        var k = 0;
        it.names.forEach(function (x) { var ok = !t || x.t.indexOf(t) > -1; x.li.hidden = !ok; if (ok) k++; });
        it.el.hidden = k === 0;
        if (it.n) it.n.textContent = String(k);
        var j = jumps[it.el.id]; if (j) { j.classList.toggle('is-off', k === 0); if (k === 0) j.setAttribute('aria-disabled', 'true'); else j.removeAttribute('aria-disabled'); }
        shown += k;
      });
      if (countEl) countEl.textContent = t ? shown + ' of ' + total + ' names' : total + ' names';
      if (empty) empty.hidden = shown > 0;
    }
    if (q) q.addEventListener('input', apply);
    led.addEventListener('click', function (e) { var a = e.target.closest('[data-lib-jump]'); if (a && a.getAttribute('aria-disabled') === 'true') e.preventDefault(); });

    // the index follows the letter under the sticky bar
    if ('IntersectionObserver' in W) {
      var current = null;
      var io = new IntersectionObserver(function (en) {
        en.forEach(function (e) { if (e.isIntersecting) { var j = jumps[e.target.id]; if (j && j !== current) { if (current) { current.classList.remove('is-on'); current.removeAttribute('aria-current'); } j.classList.add('is-on'); j.setAttribute('aria-current', 'location'); current = j; keepInView(j); } } });
      }, { rootMargin: '-28% 0px -64% 0px' });
      letters.forEach(function (L) { io.observe(L); });
    }
    // keep the active letter visible in the index when it scrolls sideways (phones)
    function keepInView(a) {
      var nav = a.parentElement; if (!nav || nav.scrollWidth <= nav.clientWidth) return;
      var l = a.offsetLeft - nav.clientWidth / 2 + a.offsetWidth / 2;
      nav.scrollTo({ left: Math.max(0, l), behavior: RM ? 'auto' : 'smooth' });
    }
  }
})();
