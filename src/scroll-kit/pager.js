/* The pager: two buttons that walk a scroll page one part at a time, and the
   Up and Down keys doing the same. Plain script, no build step: the site
   mounts this file as it is (src/lib/scroll-kit.ts), and a prototype can
   paste it (npm run kit). docs/scrolly-standards.md has the rules.

   A stop is where the page comes to rest after a press:
     - anything marked data-stop
     - a bumper's rest point (data-bumper-rest, or .bumper > .rest)
     - a .step or [data-step] card, a section, a header, a footer
   A part shorter than the screen is centred; a taller one is set at the
   top, and a press inside it moves most of a screen, so nothing is skipped.
   data-pager-skip on an element keeps it and everything in it out. */

/** How much of the stretch from `a` to `b` (page coordinates) is not inside a bumper. `gaps` is a list of [top, bottom]. */
function iwPagerUncovered(a, b, gaps) {
  if (b <= a) return 0;
  var left = b - a, i;
  if (!gaps) return left;
  for (i = 0; i < gaps.length; i++) {
    var lo = Math.max(a, gaps[i][0]), hi = Math.min(b, gaps[i][1]);
    if (hi > lo) left -= hi - lo;
  }
  return left < 0 ? 0 : left;
}

/**
 * The next resting place from `y`: the nearest stop in `dir`. When going
 * there would carry more than a sliver of the page past unread (the part
 * on screen runs on below the fold), the press moves most of a screen
 * instead. A bumper holds no text, so crossing one costs nothing: a press
 * at the edge of a big bumper glides the whole way to its rest point.
 */
function iwPagerPick(stops, y, h, max, dir, gaps) {
  var eps = Math.max(24, h * 0.06), t = null, i;
  if (dir > 0) {
    for (i = 0; i < stops.length; i++) if (stops[i] > y + eps) { t = stops[i]; break; }
    if (t === null) t = max;
    if (t - y > h * 2.6 || iwPagerUncovered(y + h, t, gaps) > h * 0.15) t = y + h * 0.85;
  } else {
    for (i = stops.length - 1; i >= 0; i--) if (stops[i] < y - eps) { t = stops[i]; break; }
    if (t === null) t = 0;
    if (y - t > h * 2.6 || iwPagerUncovered(t + h, y, gaps) > h * 0.15) t = y - h * 0.85;
  }
  return Math.max(0, Math.min(max, Math.round(t)));
}

(function () {
  if (typeof document === 'undefined' || window.__iwPager) return;
  var nav = document.querySelector('[data-iw-pager]');
  if (!nav) return;
  window.__iwPager = 1;

  var root = document.scrollingElement || document.documentElement;
  var pad = nav.querySelector('.iw-pager__keys') || nav;
  var btns = nav.querySelectorAll('button');
  var up = btns[0], down = btns[1];
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var keys = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches;
  var SEL = '[data-stop],[data-bumper-rest],.bumper>.rest,.step,[data-step],section,header,footer';
  var SKIP = '[data-iw-pager],[data-pager-skip],[hidden],dialog,.crumb-foot,.scroll-foot';
  var stops = [0], gaps = [], dirty = true, goal = null, goalAt = 0, shown = false;

  function vh() { return window.innerHeight || root.clientHeight; }
  function maxY() { return Math.max(0, root.scrollHeight - vh()); }
  function scrollY() { return window.pageYOffset || root.scrollTop || 0; }

  /* Pinned things (fixed, sticky) move with the screen: nothing in one is a stop. */
  function pinned(el) {
    for (var n = el; n && n !== document.body; n = n.parentElement) {
      var p = getComputedStyle(n).position;
      if (p === 'fixed' || p === 'sticky') return true;
    }
    return false;
  }

  function measure() {
    dirty = false;
    var h = vh(), y0 = scrollY(), m = maxY(), out = [0, m];
    var els = document.querySelectorAll(SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.closest(SKIP)) continue;
      var r = el.getBoundingClientRect();
      var rest = el.matches('[data-bumper-rest],.bumper>.rest');
      if (!rest && (r.height < 32 || r.width < 32)) continue;
      if (pinned(el)) continue;
      var top = r.top + y0, y;
      if (rest) y = top - (parseFloat(getComputedStyle(el).scrollMarginTop) || h * 0.5);
      else if (r.height >= h * 0.8) y = top;
      else y = top - (h - r.height) / 2;
      out.push(Math.max(0, Math.min(m, Math.round(y))));
    }
    out.sort(function (a, b) { return a - b; });
    gaps = [];
    var bs = document.querySelectorAll('[data-bumper],.bumper');
    for (i = 0; i < bs.length; i++) { var g = bs[i].getBoundingClientRect(); if (g.height) gaps.push([g.top + y0, g.bottom + y0]); }
    stops = [];
    for (i = 0; i < out.length; i++) if (!stops.length || out[i] - stops[stops.length - 1] > h * 0.45) stops.push(out[i]);
    if (stops[stops.length - 1] !== m) stops.push(m);
  }

  function go(dir) {
    if (dirty) measure();
    var now = Date.now();
    /* A second press while the page is still gliding counts from where the glide is headed. */
    var from = goal !== null && now - goalAt < 900 ? goal : scrollY();
    var t = iwPagerPick(stops, from, vh(), maxY(), dir, gaps);
    goal = t; goalAt = now;
    try { window.scrollTo({ top: t, behavior: reduce ? 'auto' : 'smooth' }); } catch (e) { window.scrollTo(0, t); }
  }

  function flash(b) {
    b.classList.add('is-press');
    setTimeout(function () { b.classList.remove('is-press'); }, 220);
  }

  /* The ends: the button that has nowhere to go stands down. */
  function ends() {
    var y = scrollY(), m = maxY();
    up.setAttribute('aria-disabled', y < 8 ? 'true' : 'false');
    down.setAttribute('aria-disabled', y > m - 8 ? 'true' : 'false');
  }

  /* A page already keeps something pinned in this corner (a sound switch, a
     dock, a readout along the bottom): the pager stands above it. The
     page's pinned things are listed once and again when the page changes
     size; the check is made where the pager would sit unlifted. */
  var lift = 0, pins = null, pinsAt = 0;
  function listPins() {
    pins = []; pinsAt = Date.now();
    var all = document.body.getElementsByTagName('*');
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (el === nav || nav.contains(el)) continue;
      if (getComputedStyle(el).position === 'fixed') pins.push(el);
    }
  }
  function clear() {
    if (!shown) return;
    if (!pins || Date.now() - pinsAt > 5000) listPins();
    var r = pad.getBoundingClientRect(), h = vh(), w = root.clientWidth;
    var box = { l: r.left - 6, r: r.right + 6, t: r.top + lift - 6, b: r.bottom + lift + 6 };
    var base = box.b, want = 0;
    for (var pass = 0; pass < 3; pass++) {
      var top = null;
      for (var i = 0; i < pins.length; i++) {
        var el = pins[i], c = el.getBoundingClientRect();
        if (!c.width || !c.height || c.height > h * 0.4 || (c.height > h * 0.2 && c.width > w * 0.6)) continue;
        if (c.right <= box.l || c.left >= box.r || c.bottom <= box.t || c.top >= box.b) continue;
        var cs = getComputedStyle(el);
        if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity < 0.05) continue;
        /* Something only painted behind the page (a glow, a grain) is no obstacle. */
        if (cs.pointerEvents === 'none' && !el.textContent.trim() && !el.querySelector('svg,img,canvas')) continue;
        top = top === null ? c.top : Math.min(top, c.top);
      }
      if (top === null) break;
      want = Math.min(h * 0.45, Math.max(0, base - top + 4));
      var d = (box.b - box.t);
      box.b = base - want; box.t = box.b - d;
    }
    if (Math.abs(want - lift) > 1) { lift = want; nav.style.setProperty('--iw-pager-lift', lift.toFixed(0) + 'px'); }
  }

  /* A light page takes the light dress. */
  function tone() {
    function lum(c) {
      var m = c && c.match(/[\d.]+/g);
      if (!m || m.length < 3 || (m.length > 3 && +m[3] === 0)) return null;
      return (0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]) / 255;
    }
    var L = lum(getComputedStyle(document.body).backgroundColor);
    if (L === null) L = lum(getComputedStyle(document.documentElement).backgroundColor);
    nav.classList.toggle('iw-pager--light', L !== null && L > 0.6);
  }

  /* The prompt, where there is a keyboard: said once per page until the
     reader has used the keys, then never again in this browser. */
  var KEY = 'iw:pager-keys', hintOff = 0;
  function knows() { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; } }
  function learned() { try { localStorage.setItem(KEY, '1'); } catch (e) { /* private mode */ } }
  function hint() {
    if (!keys || knows()) return;
    setTimeout(function () {
      if (knows()) return;
      nav.classList.add('is-hinting');
      hintOff = setTimeout(function () { nav.classList.remove('is-hinting'); }, 12000);
    }, 1400);
  }
  function hintDone() {
    learned();
    clearTimeout(hintOff);
    setTimeout(function () { nav.classList.remove('is-hinting'); }, 1100);
  }

  /* Only a page with somewhere to go gets the pager. */
  function show() {
    var want = root.scrollHeight >= vh() * 2.5;
    if (want === shown) return;
    shown = want;
    nav.hidden = !want;
    if (want) { tone(); ends(); hint(); setTimeout(clear, 600); }
  }

  var idle = 0, raf = 0;
  function onScroll() {
    if (!raf) raf = requestAnimationFrame(function () { raf = 0; ends(); });
    nav.classList.remove('is-idle');
    clearTimeout(idle);
    idle = setTimeout(function () { nav.classList.add('is-idle'); clear(); }, 2600);
  }

  nav.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('button');
    if (!b || !nav.contains(b)) return;
    go(b === up ? -1 : 1);
    nav.classList.remove('is-idle');
  });

  window.addEventListener('keydown', function (e) {
    if (!shown || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    var t = e.target;
    /* A control that answers the arrows itself keeps them. */
    if (t && t.closest && t.closest('input,textarea,select,[contenteditable=""],[contenteditable="true"],[role="slider"],[role="spinbutton"],[role="listbox"],[role="menu"],[role="menubar"],[role="radiogroup"],[role="tablist"],[role="grid"],[role="tree"],[role="combobox"],[role="application"],[aria-valuenow],dialog[open],[data-pager-keys="off"]')) return;
    if (e.repeat && Date.now() - goalAt < 320) { e.preventDefault(); return; }
    e.preventDefault();
    var dir = e.key === 'ArrowDown' ? 1 : -1;
    flash(dir > 0 ? down : up);
    go(dir);
    hintDone();
  });

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { dirty = true; pins = null; show(); ends(); clear(); });
  window.addEventListener('load', function () { dirty = true; show(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { dirty = true; });
  if (window.ResizeObserver) new ResizeObserver(function () { dirty = true; show(); }).observe(document.body);
  show();
  idle = setTimeout(function () { nav.classList.add('is-idle'); }, 4200);
})();
