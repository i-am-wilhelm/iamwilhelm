/* The pager: the keys and buttons that walk any page of the site one part
   at a time. Plain script, no build step: the site mounts this file as it
   is (src/lib/scroll-kit.ts), and a prototype can paste it (npm run kit).
   docs/scrolly-standards.md has the rules.

   With a keyboard
     Up, Down            one part; held, the page cruises and settles on a
                         stop when the key is let go
     Page Up, Page Down  one part
     Space, Shift+Space  one part
     Home, End           the top, the foot
     Left, Right, Enter  whatever the piece on screen gives them (key
                         stages, below); nothing when it gives nothing
   On a touch screen: an up and a down button; held, the page cruises.

   The glide is drawn frame by frame from a critically damped spring, so a
   press never jolts, a second press bends the glide already under way, and
   everything a page ties to the scroll plays through at an even pace. The
   wheel, a finger or the scrollbar takes the page back at once.

   A stop is where the page comes to rest after a press:
     - anything marked data-stop
     - a bumper's rest point (data-bumper-rest, or .bumper > .rest)
     - a .step or [data-step] card, a section, a header, a footer
   A part shorter than the screen is centred; a taller one is set at the
   top, and a press inside it moves most of a screen, so nothing is skipped.
   Under a graphic pinned over the top of the screen (a sticky figure with
   its cards scrolling beneath it) a card comes to rest just below the
   graphic's foot, 34px clear of it, and a press inside a card taller than
   the room left under the graphic moves most of that room.
   data-pager-stage="off" on a sticky element keeps it from counting as one.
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
 * How much of the top of the screen a pinned graphic keeps at page position
 * `y`: its foot plus the gap a card leaves under it. `roofs` is a list of
 * [from, to, cover], the stretch of page each graphic is pinned over.
 */
function iwPagerRoof(y, roofs) {
  if (roofs) for (var i = 0; i < roofs.length; i++) if (y >= roofs[i][0] - 2 && y <= roofs[i][1] + 2) return roofs[i][2];
  return 0;
}

/**
 * The next resting place from `y`: the nearest stop in `dir`. When going
 * there would carry more than a sliver of the page past unread (the part
 * on screen runs on below the fold), the press moves most of a screen
 * instead. A bumper holds no text, so crossing one costs nothing: a press
 * at the edge of a big bumper glides the whole way to its rest point.
 * Under a pinned graphic (`roofs`) the reading room is what is left of the
 * screen below it, so "unread" and "most of a screen" are counted from
 * there.
 */
function iwPagerPick(stops, y, h, max, dir, gaps, roofs) {
  var eps = Math.max(24, h * 0.06), t = null, i;
  var room = Math.max(h * 0.25, h - iwPagerRoof(y, roofs));
  if (dir > 0) {
    for (i = 0; i < stops.length; i++) if (stops[i] > y + eps) { t = stops[i]; break; }
    if (t === null) t = max;
    if (t - y > h * 2.6 || iwPagerUncovered(y + h, t + iwPagerRoof(t, roofs), gaps) > room * 0.15) t = y + room * 0.85;
  } else {
    for (i = stops.length - 1; i >= 0; i--) if (stops[i] < y - eps) { t = stops[i]; break; }
    if (t === null) t = 0;
    if (y - t > h * 2.6 || iwPagerUncovered(t + h, y + iwPagerRoof(y, roofs), gaps) > room * 0.15) t = y - room * 0.85;
  }
  return Math.max(0, Math.min(max, Math.round(t)));
}

/** One spring step (critically damped): from position x and speed v toward t. w is the spring's rate, dt seconds. */
function iwPagerSpring(x, v, t, w, dt) {
  var d = x - t, e = Math.exp(-w * dt), c = (v + w * d) * dt;
  return [t + (d + c) * e, (v - w * c) * e];
}

(function () {
  if (typeof document === 'undefined' || window.__iwPager) return;
  var nav = document.querySelector('[data-iw-pager]');
  if (!nav) return;
  window.__iwPager = 1;

  var html = document.documentElement;
  var root = document.scrollingElement || html;
  var pad = nav.querySelector('.iw-pager__keys') || nav;
  var up = nav.querySelector('[data-iw-key="up"]'), down = nav.querySelector('[data-iw-key="down"]');
  var capL = nav.querySelector('[data-iw-key="left"]'), capR = nav.querySelector('[data-iw-key="right"]'), capE = nav.querySelector('[data-iw-key="enter"]');
  var hintEl = nav.querySelector('.iw-pager__hint');
  var baseHint = hintEl ? hintEl.textContent : '';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var keys = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches;
  var SEL = '[data-stop],[data-bumper-rest],.bumper>.rest,.step,[data-step],section,header,footer';
  var SKIP = '[data-iw-pager],[data-pager-skip],[hidden],dialog,.crumb-foot,.scroll-foot';
  /* A control that answers the arrows itself keeps them. */
  var OWN = 'input,textarea,select,[contenteditable=""],[contenteditable="true"],[role="slider"],[role="spinbutton"],[role="listbox"],[role="menu"],[role="menubar"],[role="radiogroup"],[role="tablist"],[role="grid"],[role="tree"],[role="combobox"],[role="application"],[aria-valuenow],dialog[open],[data-pager-keys="off"]';
  /* Something Space or Enter would press. */
  var PRESSABLE = 'button,a[href],summary,label,video,audio,[role="button"],[role="link"],[role="switch"],[role="checkbox"],[role="tab"],[role="option"]';
  var stops = [0], gaps = [], roofs = [], dirty = true, shown = false, inset = 0;
  var GAP = 34;   /* px a card leaves under a pinned graphic */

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

  /* A bar pinned across the top of the screen (the museum's nav): a tall
     part comes to rest under it. */
  function topBar() {
    if (!document.elementsFromPoint) return 0;
    var w = root.clientWidth, h = vh(), hits = document.elementsFromPoint(w / 2, 6);
    for (var i = 0; i < hits.length; i++) {
      for (var n = hits[i]; n && n !== document.body; n = n.parentElement) {
        var p = getComputedStyle(n).position;
        if (p !== 'fixed' && p !== 'sticky') continue;
        var r = n.getBoundingClientRect();
        if (r.top <= 1 && r.width >= w * 0.6 && r.height < h * 0.25 && r.height > 0) return Math.round(r.bottom);
      }
    }
    return 0;
  }

  /* The graphic pinned over a part while it is read: a sticky child of one
     of the part's ancestors that comes before it, spans most of the
     screen's width (so it sits above the text, not beside it) and keeps
     between a fifth and four fifths of the screen's height. `seen` holds
     what each ancestor has already been found to pin. */
  function stageFor(el, r, y0, h, w, seen) {
    for (var n = el.parentElement; n && n !== html; n = n.parentElement) {
      var list = null, k;
      for (k = 0; k < seen.length; k++) if (seen[k][0] === n) { list = seen[k][1]; break; }
      if (!list) {
        list = [];
        for (var c = n.firstElementChild; c; c = c.nextElementSibling) {
          if (c.getAttribute('data-pager-stage') === 'off' || c.matches(SKIP)) continue;
          var cs = getComputedStyle(c);
          if (cs.position !== 'sticky') continue;
          var st = parseFloat(cs.top);
          if (isNaN(st) || st < 0 || st > h * 0.2) continue;
          var cr = c.getBoundingClientRect();
          if (cr.width < w * 0.6 || cr.height < h * 0.2 || cr.height > h * 0.8) continue;
          var pr = n.getBoundingClientRect();
          /* The stretch of page it is pinned over: from where it catches to where its parent lets it go. */
          var from = (cr.top <= st + 1 ? pr.top : cr.top) + y0 - st, to = pr.bottom + y0 - st - cr.height;
          if (to - from < h * 0.25) continue;
          list.push({ el: c, foot: st + cr.height, from: from, to: to, left: cr.left, right: cr.right });
        }
        seen.push([n, list]);
      }
      for (k = 0; k < list.length; k++) {
        var s = list[k];
        if (s.el.contains(el) || !(s.el.compareDocumentPosition(el) & 4)) continue;
        if (Math.min(r.right, s.right) - Math.max(r.left, s.left) < r.width * 0.5) continue;
        return s;
      }
    }
    return null;
  }

  function measure() {
    dirty = false;
    var h = vh(), w = root.clientWidth, y0 = scrollY(), m = maxY(), out = [0, m], seen = [], cards = [], stage;
    inset = topBar();
    roofs = [];
    var els = document.querySelectorAll(SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.closest(SKIP)) continue;
      var r = el.getBoundingClientRect();
      var rest = el.matches('[data-bumper-rest],.bumper>.rest');
      if (!rest && (r.height < 32 || r.width < 32)) continue;
      if (pinned(el)) continue;
      var top = r.top + y0, y;
      stage = rest ? null : stageFor(el, r, y0, h, w, seen);
      if (rest) y = top - (parseFloat(getComputedStyle(el).scrollMarginTop) || h * 0.5);
      /* Under a pinned graphic: the card's top edge just below the graphic's foot. */
      else if (stage && Math.max(stage.from, top - stage.foot - GAP) <= stage.to + 1) { y = Math.max(stage.from, top - stage.foot - GAP); cards.push([top, top + r.height, stage]); }
      else if (r.height >= (h - inset) * 0.8) y = top - inset;
      else y = top - inset - (h - inset - r.height) / 2;
      out.push(Math.max(0, Math.min(m, Math.round(y))));
    }
    out.sort(function (a, b) { return a - b; });
    for (i = 0; i < seen.length; i++) for (var j = 0; j < seen[i][1].length; j++) roofs.push([seen[i][1][j].from, seen[i][1][j].to, seen[i][1][j].foot + GAP]);
    gaps = [];
    /* Under a pinned graphic the cards are the text: the stretch between one card and the next holds none. */
    cards.sort(function (a, b) { return a[0] - b[0]; });
    for (i = 0; i < cards.length; i++) {
      /* Nor does the stretch the graphic itself stands in, down to its first card. */
      if (i === 0 || cards[i][2] !== cards[i - 1][2]) gaps.push([cards[i][2].from, cards[i][0]]);
      else if (cards[i][0] > cards[i - 1][1]) gaps.push([cards[i - 1][1], cards[i][0]]);
    }
    var bs = document.querySelectorAll('[data-bumper],.bumper');
    for (i = 0; i < bs.length; i++) { var g = bs[i].getBoundingClientRect(); if (g.height) gaps.push([g.top + y0, g.bottom + y0]); }
    stops = [];
    for (i = 0; i < out.length; i++) if (!stops.length || out[i] - stops[stops.length - 1] > h * 0.45) stops.push(out[i]);
    if (stops[stops.length - 1] !== m) stops.push(m);
  }

  /* ---- The glide --------------------------------------------------------
     One loop moves the page. `glide` runs a spring to a resting place;
     `cruise` holds an even speed while a key or a button is held, then
     hands its speed to the spring, which settles on a stop. The loop owns
     the scroll only while it runs: any scroll it did not make ends it. */
  var mode = '', pos = 0, vel = 0, target = 0, rate = 6.5, cruiseDir = 0, lastT = 0, frame = 0, wrote = -1;
  var CRUISE = 0.92;   /* screens a second, held */

  function write(y) {
    wrote = y;
    try { window.scrollTo({ top: y, left: window.pageXOffset || 0, behavior: 'instant' }); } catch (e) { window.scrollTo(window.pageXOffset || 0, y); }
  }
  function begin() {
    if (!mode) { pos = scrollY(); vel = 0; wrote = -1; }
    if (!frame) {
      /* While the loop runs, the page neither snaps nor smooths under it. */
      html.classList.add('iw-gliding');
      lastT = 0;
      frame = requestAnimationFrame(step);
    }
  }
  function halt() {
    mode = ''; vel = 0; cruiseDir = 0;
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    html.classList.remove('iw-gliding');
  }
  function step(now) {
    frame = 0;
    if (!mode) return halt();
    /* Someone else moved the page (wheel, finger, scrollbar, a link): theirs now. */
    if (wrote >= 0 && Math.abs(scrollY() - wrote) > 3) return halt();
    var dt = lastT ? Math.min(0.05, (now - lastT) / 1000) : 1 / 60;
    lastT = now;
    var m = maxY();
    if (mode === 'cruise') {
      var want = cruiseDir * CRUISE * vh();
      vel += (want - vel) * (1 - Math.exp(-dt / 0.22));
      pos += vel * dt;
      if (pos <= 0 || pos >= m) { pos = Math.max(0, Math.min(m, pos)); write(pos); return halt(); }
    } else {
      if (target > m) target = m;
      var n = iwPagerSpring(pos, vel, target, rate, dt);
      pos = n[0]; vel = n[1];
      if (Math.abs(pos - target) < 0.5 && Math.abs(vel) < 6) { write(target); return halt(); }
    }
    write(pos);
    frame = requestAnimationFrame(step);
  }
  /* A long way takes a little longer, never a blur. */
  function rateFor(dist) {
    var s = Math.abs(dist) / vh();
    return s <= 1.2 ? 6.5 : Math.max(3.6, 6.5 - 1.1 * Math.log(s / 1.2) / Math.LN2);
  }
  function glideTo(t) {
    t = Math.max(0, Math.min(maxY(), t));
    if (reduce) { halt(); write(t); return; }
    begin();
    target = t; rate = rateFor(t - pos); mode = 'glide';
  }

  /* One part on: a press while the page is still gliding counts from where the glide is headed. */
  function go(dir) {
    if (dirty) measure();
    var from = mode === 'glide' ? target : scrollY();
    glideTo(iwPagerPick(stops, from, vh(), maxY(), dir, gaps, roofs));
  }
  function cruise(dir) {
    if (reduce) return go(dir);
    begin();
    mode = 'cruise'; cruiseDir = dir;
  }
  /* Let go: carry on to the stop just ahead when there is one near, else ease to a halt. */
  function settle() {
    if (mode !== 'cruise') return;
    if (dirty) measure();
    var h = vh(), dir = cruiseDir, ahead = pos + vel * 0.28, t = null, i;
    if (dir > 0) { for (i = 0; i < stops.length; i++) if (stops[i] >= ahead) { t = stops[i]; break; } }
    else { for (i = stops.length - 1; i >= 0; i--) if (stops[i] <= ahead) { t = stops[i]; break; } }
    if (t === null || Math.abs(t - pos) > h * 0.6) t = ahead;
    target = Math.max(0, Math.min(maxY(), t)); rate = 5; mode = 'glide'; cruiseDir = 0;
  }
  ['wheel', 'touchstart'].forEach(function (type) {
    window.addEventListener(type, function (e) { if (mode && !nav.contains(e.target)) halt(); }, { passive: true });
  });
  window.addEventListener('pointerdown', function (e) { if (mode && !nav.contains(e.target)) halt(); }, { passive: true });

  function flash(b) {
    if (!b) return;
    b.classList.add('is-press');
    setTimeout(function () { b.classList.remove('is-press'); }, 220);
  }

  /* The ends, and how far through: the button with nowhere to go stands down. */
  function ends() {
    var y = scrollY(), m = maxY();
    up.setAttribute('aria-disabled', y < 8 ? 'true' : 'false');
    down.setAttribute('aria-disabled', y > m - 8 ? 'true' : 'false');
    nav.style.setProperty('--iw-pager-progress', (m ? Math.max(0, Math.min(1, y / m)) : 0).toFixed(4));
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

  /* The dress follows the ground under the pager: light on a light part
     of the page, dark on a dark one. Read from whatever is painted behind
     the corner; a ground only a canvas knows falls back to the page's. */
  var light = null;
  function lum(c) {
    var m = c && c.match(/[\d.]+/g);
    if (!m || m.length < 3 || (m.length > 3 && +m[3] < 0.5)) return null;
    return (0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]) / 255;
  }
  function tone() {
    var L = null, r = pad.getBoundingClientRect();
    if (document.elementsFromPoint && r.width) {
      var hits = document.elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      for (var i = 0; i < hits.length && L === null; i++) {
        if (nav.contains(hits[i])) continue;
        if (hits[i].tagName === 'CANVAS' || hits[i].tagName === 'VIDEO' || hits[i].tagName === 'IMG') break;
        L = lum(getComputedStyle(hits[i]).backgroundColor);
      }
    }
    if (L === null) L = lum(getComputedStyle(document.body).backgroundColor);
    if (L === null) L = lum(getComputedStyle(html).backgroundColor);
    var want = L !== null && (light ? L > 0.5 : L > 0.62);
    if (want !== light) { light = want; nav.classList.toggle('iw-pager--light', want); }
  }

  /* A dialog over the page, or a page that has locked its own scroll (an
     overlay is up), has the keys and the floor: the pager waits. */
  function modal() {
    if (document.querySelector('dialog[open],[aria-modal="true"]:not([hidden])')) return true;
    return getComputedStyle(html).overflowY === 'hidden' || getComputedStyle(document.body).overflowY === 'hidden';
  }

  /* ---- The prompt -------------------------------------------------------
     Where there is a keyboard, one line beside the keycaps says what the
     keys do. It is said once per page until the reader has used the keys,
     then never again in this browser. A key stage's own line (below) is
     said the first time that stage comes on screen. */
  var KEY = 'iw:pager-keys', hintOff = 0;
  function knows() { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; } }
  function learned() { try { localStorage.setItem(KEY, '1'); } catch (e) { /* private mode */ } }
  function say(text, ms) {
    if (!keys || !hintEl) return;
    hintEl.textContent = text;
    nav.classList.add('is-hinting');
    clearTimeout(hintOff);
    hintOff = setTimeout(function () { nav.classList.remove('is-hinting'); }, ms);
  }
  function hint() {
    if (!keys || knows()) return;
    (function wait() {
      setTimeout(function () {
        if (knows() || stage) return;
        if (modal()) return wait();
        say(baseHint, 12000);
      }, 1400);
    })();
  }
  function hintDone() {
    if (knows()) return;
    learned();
    if (!stage) { clearTimeout(hintOff); hintOff = setTimeout(function () { nav.classList.remove('is-hinting'); }, 1100); }
  }

  /* ---- Key stages -------------------------------------------------------
     A piece gives Left, Right and Enter to an animation of its own by
     marking the part of the page it lives in:

       <figure data-keys="Left and Right turn the wheel"
               data-keys-lr="step:#wheel-range"        a range input, stepped
               data-keys-enter="click:#wheel-play">     a button, pressed

     Actions:  click:<selector>   press that control
               step:<selector>    step a range input or a role="slider" down or up
               cycle:<selector>   among those controls, press the one before or
                                  after the one that is on (aria-pressed,
                                  aria-selected, aria-current, .is-active,
                                  .active, .on)
               event              send `iw:key` from the stage ({ key }) for the
                                  piece's own script to answer
     data-keys-lr takes step:, cycle: or event; data-keys-left, -right and
     -enter take click: or event. A selector is looked up inside the stage
     first, then on the page. The stage in the middle of the screen has the
     keys; its line is said once, and its keycaps stand beside Up and Down
     while it is there. src/config/scroll-kit.ts lists stages for pages
     mounted from a source file. */
  var stages = [], stage = null, said = [];
  function readStages() {
    var cfg = nav.getAttribute('data-iw-stages');
    if (cfg) {
      try {
        JSON.parse(cfg).forEach(function (c) {
          var els;
          try { els = c.all ? [].slice.call(document.querySelectorAll(c.stage)) : [document.querySelector(c.stage)]; } catch (e) { els = []; }
          els.forEach(function (el) {
            if (!el || el.hasAttribute('data-keys')) return;
            el.setAttribute('data-keys', c.label || '');
            if (c.lr) el.setAttribute('data-keys-lr', c.lr);
            if (c.left) el.setAttribute('data-keys-left', c.left);
            if (c.right) el.setAttribute('data-keys-right', c.right);
            if (c.enter) el.setAttribute('data-keys-enter', c.enter);
          });
        });
      } catch (e) { /* a bad list gives no stages */ }
    }
    stages = [].slice.call(document.querySelectorAll('[data-keys]'));
  }
  function find(el, sel, all) {
    var inside = all ? [].slice.call(el.querySelectorAll(sel)) : el.querySelector(sel);
    if (all ? inside.length : inside) return inside;
    return all ? [].slice.call(document.querySelectorAll(sel)) : document.querySelector(sel);
  }
  function live(el) {
    if (!el || el.disabled || el.getAttribute('aria-disabled') === 'true') return false;
    var r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }
  function isOn(el) {
    return el.getAttribute('aria-pressed') === 'true' || el.getAttribute('aria-selected') === 'true' || el.getAttribute('aria-checked') === 'true' || el.hasAttribute('aria-current') || /(^|\s)(is-active|active|on|is-on|sel|selected|current)(\s|$)/.test(typeof el.className === 'string' ? el.className : '');
  }
  /* What a key does on a stage: true when something answered. */
  function act(el, key) {
    var dir = key === 'left' ? -1 : key === 'right' ? 1 : 0;
    var spec = el.getAttribute('data-keys-' + key) || (dir ? el.getAttribute('data-keys-lr') : null);
    if (!spec) return false;
    if (spec === 'event') {
      el.dispatchEvent(new CustomEvent('iw:key', { bubbles: true, detail: { key: key, dir: dir } }));
      return true;
    }
    var at = spec.indexOf(':'), kind = spec.slice(0, at), sel = spec.slice(at + 1), t;
    if (kind === 'click') {
      t = find(el, sel);
      if (!live(t)) return false;
      t.click();
      return true;
    }
    if (kind === 'step' && dir) {
      t = find(el, sel);
      if (!live(t)) return false;
      if (t.matches('input')) {
        var min = t.min === '' ? 0 : +t.min, max = t.max === '' ? 100 : +t.max;
        var st = +t.step > 0 ? +t.step : 1;
        /* A fine-grained range still crosses in about forty presses. */
        var jump = Math.max(st, Math.round((max - min) / 40 / st) * st);
        var v = Math.max(min, Math.min(max, +t.value + dir * jump));
        if (v === +t.value) return true;
        t.value = String(v);
        t.dispatchEvent(new Event('input', { bubbles: true }));
        t.dispatchEvent(new Event('change', { bubbles: true }));
      } else {
        /* A drawn slider answers the arrow keys itself: hand it the key. */
        var name = dir > 0 ? 'ArrowRight' : 'ArrowLeft';
        t.dispatchEvent(new KeyboardEvent('keydown', { key: name, code: name, bubbles: true, cancelable: true }));
      }
      return true;
    }
    if (kind === 'cycle' && dir) {
      var list = find(el, sel, true).filter(live);
      if (list.length < 2) return false;
      var cur = -1;
      for (var i = 0; i < list.length; i++) if (isOn(list[i])) { cur = i; break; }
      var next = cur < 0 ? (dir > 0 ? 0 : list.length - 1) : (cur + dir + list.length) % list.length;
      list[next].click();
      return true;
    }
    return false;
  }
  function has(el, key) {
    return !!(el.getAttribute('data-keys-' + key) || ((key === 'left' || key === 'right') && el.getAttribute('data-keys-lr')));
  }
  /* The stage on screen: the one nearest the middle with a fair share in view. */
  function pickStage() {
    if (!keys || !stages.length) return;
    var h = vh(), best = null, bestD = Infinity;
    for (var i = 0; i < stages.length; i++) {
      var r = stages[i].getBoundingClientRect();
      if (!r.width || !r.height) continue;
      var seen = Math.min(r.bottom, h) - Math.max(r.top, 0);
      if (seen < Math.min(r.height, h) * 0.5) continue;
      var d = r.top <= h / 2 && r.bottom >= h / 2 ? 0 : Math.min(Math.abs(r.top - h / 2), Math.abs(r.bottom - h / 2));
      if (d < bestD) { bestD = d; best = stages[i]; }
    }
    if (best === stage) return;
    stage = best;
    nav.classList.toggle('has-stage', !!stage);
    if (capL) capL.hidden = !(stage && has(stage, 'left'));
    if (capR) capR.hidden = !(stage && has(stage, 'right'));
    if (capE) capE.hidden = !(stage && has(stage, 'enter'));
    if (stage) {
      var line = stage.getAttribute('data-keys');
      if (line && said.indexOf(stage) < 0) { said.push(stage); say(line, 6500); }
    } else if (nav.classList.contains('is-hinting') && hintEl.textContent !== baseHint) {
      nav.classList.remove('is-hinting');
    }
    setTimeout(clear, 50);
  }
  function stageKey(key, cap) {
    if (!stage || !has(stage, key)) return false;
    if (!act(stage, key)) return false;
    flash(cap);
    return true;
  }

  /* Only a page with somewhere to go gets the pager. */
  function show() {
    var want = root.scrollHeight >= vh() * 1.6;
    if (want === shown) return;
    shown = want;
    nav.hidden = !want;
    if (want) { tone(); ends(); hint(); pickStage(); setTimeout(clear, 600); }
  }

  var idle = 0, raf = 0, tonedAt = 0;
  function onScroll() {
    if (!raf) raf = requestAnimationFrame(function () { raf = 0; ends(); pickStage(); if (Date.now() - tonedAt > 240) { tonedAt = Date.now(); tone(); } });
    nav.classList.remove('is-idle');
    clearTimeout(idle);
    idle = setTimeout(function () { nav.classList.add('is-idle'); clear(); tone(); }, 2600);
  }

  /* The buttons: a press is one part; held, the page cruises until let go. */
  var holdT = 0, held = false;
  nav.addEventListener('pointerdown', function (e) {
    var b = e.target.closest && e.target.closest('button');
    if (b !== up && b !== down) return;
    held = false;
    clearTimeout(holdT);
    holdT = setTimeout(function () { held = true; cruise(b === up ? -1 : 1); }, 380);
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (type) {
    nav.addEventListener(type, function () { clearTimeout(holdT); if (held) settle(); });
  });
  nav.addEventListener('contextmenu', function (e) { if (e.target.closest && e.target.closest('button')) e.preventDefault(); });
  nav.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('button');
    if (!b || !nav.contains(b)) return;
    nav.classList.remove('is-idle');
    if (held) { held = false; return; }
    if (b === up) go(-1);
    else if (b === down) go(1);
    else if (b === capL) stageKey('left', capL);
    else if (b === capR) stageKey('right', capR);
    else if (b === capE) stageKey('enter', capE);
  });

  /* A key the page answered when it went down stays the page's until it
     comes up, however long it is held. */
  var keyHeld = '', claimed = {};
  window.addEventListener('keydown', function (e) {
    if (e.defaultPrevented) { claimed[e.key] = 1; return; }
    if (claimed[e.key]) { if (e.repeat) return; delete claimed[e.key]; }
    if (!shown || e.altKey || e.ctrlKey || e.metaKey) return;
    var k = e.key, t = e.target, own = t && t.closest && t.closest(OWN);
    if (own || modal()) return;
    var pressable = t && t.closest && t.closest(PRESSABLE) && !nav.contains(t);

    if ((k === 'ArrowLeft' || k === 'ArrowRight') && !e.shiftKey) {
      if (stageKey(k === 'ArrowLeft' ? 'left' : 'right', k === 'ArrowLeft' ? capL : capR)) e.preventDefault();
      return;
    }
    if (k === 'Enter' && !e.shiftKey) {
      if (!pressable && !e.repeat && stageKey('enter', capE)) e.preventDefault();
      return;
    }

    var dir = 0, far = 0;
    if (k === 'ArrowDown' || k === 'PageDown') dir = 1;
    else if (k === 'ArrowUp' || k === 'PageUp') dir = -1;
    else if (k === ' ' || k === 'Spacebar') { if (pressable) return; dir = e.shiftKey ? -1 : 1; }
    else if (k === 'Home') far = -1;
    else if (k === 'End') far = 1;
    else return;
    if (e.shiftKey && k !== ' ' && k !== 'Spacebar') return;
    e.preventDefault();
    hintDone();
    if (far) { if (!e.repeat) { flash(far > 0 ? down : up); glideTo(far > 0 ? maxY() : 0); } return; }
    if (e.repeat) {
      /* Held: the arrows cruise; the bigger keys step again once the last step has landed. */
      if (k === 'ArrowDown' || k === 'ArrowUp') { if (mode !== 'cruise' || cruiseDir !== dir) { keyHeld = k; cruise(dir); } }
      else if (!mode && (k === 'PageDown' || k === 'PageUp')) go(dir);
      return;
    }
    flash(dir > 0 ? down : up);
    go(dir);
  });
  window.addEventListener('keyup', function (e) {
    delete claimed[e.key];
    if (e.key === keyHeld) { keyHeld = ''; settle(); }
  });
  window.addEventListener('blur', function () { if (mode === 'cruise') settle(); keyHeld = ''; });

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { dirty = true; pins = null; show(); ends(); pickStage(); clear(); });
  window.addEventListener('load', function () { dirty = true; readStages(); show(); pickStage(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { dirty = true; });
  if (window.ResizeObserver) new ResizeObserver(function () { dirty = true; show(); }).observe(document.body);
  readStages();
  show();
  idle = setTimeout(function () { nav.classList.add('is-idle'); }, 4200);
})();
