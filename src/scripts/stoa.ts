/**
 * The Painted Stoa (components/museum/rooms/Stoa.astro): the five newest
 * pieces on a colonnade.
 *
 * Without this script the five frames sit in a scroll-snap row and every
 * link works. With it (html.stoa-js, set inline by the component):
 *
 *   the colonnade  the centre painting at full size under its lit picture
 *                  light, its neighbours smaller and in shadow; six columns
 *                  in front travel a little faster than the paintings.
 *   the clock      one bar of 7/8 at the site tempo (meter.eighthMs × 7,
 *                  2.5s). Every bar the centre frame cross-fades to its
 *                  next still; every third bar the procession turns to the
 *                  next piece, and the gilt bar under the current row fills
 *                  over that turn.
 *   holding        the procession holds while the stage or the procession
 *                  is hovered or has keyboard focus, while the hold button
 *                  is pressed, while a drag is in progress, while the page
 *                  is hidden, and while the Stoa is off screen. The placard
 *                  is a polite live region only while held, so a reader
 *                  hears the piece they chose and not every turn.
 *   moving         drag or swipe (pointer capture after 7px; past 16% of a
 *                  painting's width moves one step; the ends give like a
 *                  rubber band), the arrow keys on the focused stage (left
 *                  and right only: up and down stay the page's), the
 *                  procession rows, the brass knobs and "Next". A side
 *                  frame comes to the centre when clicked; the centre frame
 *                  opens the piece. A drag never opens a link.
 *
 * Reduced motion: no autoplay, no reel, no drift, the bar shown full.
 */
import { meter } from '../design/tokens';

/** One bar of 7/8 at the site tempo. */
const BAR_MS = meter.eighthMs * 7;
const BARS_PER_TURN = 3;
/** Travel before a press becomes a drag. */
const CAPTURE_PX = 7;
/** A release past this share of a painting's width moves one step. */
const STEP_PCT = 16;
/** Pulling past either end gives this much. */
const RUBBER = 0.35;

function initStoa(): void {
  const root = document.querySelector<HTMLElement>('[data-stoa]');
  if (!root || root.dataset.stoaReady) return;
  const stage = root.querySelector<HTMLElement>('[data-stoa-stage]');
  const card = root.querySelector<HTMLElement>('[data-stoa-card]');
  const proc = root.querySelector<HTMLElement>('[data-stoa-proc]');
  const holdBtn = root.querySelector<HTMLButtonElement>('[data-stoa-hold]');
  const enter = card?.querySelector<HTMLAnchorElement>('[data-stoa-enter]');
  if (!stage || !card || !proc || !holdBtn || !enter) return;
  const slides = Array.from(stage.querySelectorAll<HTMLElement>('[data-stoa-slide]'));
  const frames = slides.map((s) => s.querySelector<HTMLAnchorElement>('[data-stoa-frame]'));
  const reels = slides.map((s) => Array.from(s.querySelectorAll<HTMLImageElement>('[data-stoa-still]')));
  const cols = Array.from(stage.querySelectorAll<HTMLElement>('[data-stoa-col]'));
  const rows = Array.from(proc.querySelectorAll<HTMLButtonElement>('[data-stoa-row]'));
  const n = slides.length;
  if (!n || frames.some((f) => !f) || rows.length !== n) return;
  root.dataset.stoaReady = '1';

  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const field = (key: string) => card.querySelector<HTMLElement>(`[data-stoa-text="${key}"]`);
  const nextTitle = card.querySelector<HTMLElement>('[data-stoa-next-title]');

  let active = 0;
  let frame = 0;
  let drag = 0;
  let held = false;
  let dragging = false;
  let keyFocus = false;
  let onScreen = false;
  let moved = false;
  const hovered = { stage: false, proc: false };
  let bar: Animation | null = null;
  let reelTimer = 0;

  const wrap = (i: number) => ((i % n) + n) % n;
  const titleOf = (i: number) => slides[i].dataset.title ?? '';

  /* ---- The stills ---- */

  /** Give a painting's stills their sources (only the first loads with the page). */
  function load(i: number): void {
    for (const img of reels[i]) {
      if (!img.getAttribute('src') && img.dataset.src) img.src = img.dataset.src;
    }
  }

  function showStill(i: number, f: number): void {
    reels[i].forEach((img, k) => {
      img.classList.remove('was-on');
      img.classList.toggle('is-on', k === f);
    });
  }

  /** One bar: the centre frame cross-fades to its next still, once it has loaded. */
  function advance(): void {
    if (still.matches || document.hidden || !onScreen) return;
    const imgs = reels[active];
    if (imgs.length < 2) return;
    const next = (frame + 1) % imgs.length;
    const img = imgs[next];
    if (!img.getAttribute('src')) load(active);
    if (!img.complete || !img.naturalWidth) return;
    imgs.forEach((x) => x.classList.remove('was-on'));
    imgs[frame].classList.replace('is-on', 'was-on');
    img.classList.add('is-on');
    frame = next;
  }

  function restartReel(): void {
    clearInterval(reelTimer);
    reelTimer = 0;
    frame = 0;
    if (!still.matches) reelTimer = window.setInterval(advance, BAR_MS);
  }

  /* ---- The colonnade ---- */

  function setDrag(pct: number): void {
    drag = pct;
    stage!.style.setProperty('--drag', `${pct.toFixed(2)}%`);
  }

  function place(): void {
    slides.forEach((s, i) => {
      const d = i - active;
      s.style.setProperty('--d', String(d));
      s.classList.toggle('is-on', d === 0);
      const a = frames[i]!;
      a.tabIndex = d === 0 ? 0 : -1;
      a.setAttribute('aria-label', d === 0 ? `Enter ${titleOf(i)}` : `Bring ${titleOf(i)} to the centre`);
      if (d !== 0) showStill(i, 0);
    });
    cols.forEach((c, j) => c.style.setProperty('--k', String(j - 1 + 0.5 - active)));
  }

  /** The placard and the procession, for the centre piece. */
  function fill(): void {
    const d = slides[active].dataset;
    card!.setAttribute('style', d.accentStyle ?? '');
    for (const key of ['label', 'hung', 'title', 'line', 'body', 'verb']) {
      const el = field(key);
      if (!el) continue;
      const value = d[key] ?? '';
      el.textContent = value;
      if (key === 'body' || key === 'verb') el.hidden = !value;
    }
    enter!.href = frames[active]!.href;
    if (nextTitle) nextTitle.textContent = titleOf(wrap(active + 1));
    rows.forEach((r, i) => {
      r.classList.toggle('is-on', i === active);
      if (i === active) r.setAttribute('aria-current', 'true');
      else r.removeAttribute('aria-current');
    });
  }

  /* ---- The clock ---- */

  const playing = () =>
    !still.matches && !held && !hovered.stage && !hovered.proc && !keyFocus && !dragging && !document.hidden && onScreen;

  function sync(): void {
    const on = playing();
    if (bar && bar.playState !== 'finished') {
      if (on) bar.play();
      else bar.pause();
    }
    card!.setAttribute('aria-live', on ? 'off' : 'polite');
    root!.classList.toggle('is-held', !on);
  }

  /** The gilt bar under the current row: it fills over one turn, and the turn comes when it is full. */
  function startBar(): void {
    bar?.cancel();
    bar = null;
    const el = rows[active].querySelector<HTMLElement>('[data-stoa-bar]');
    if (!el) return;
    if (still.matches || typeof el.animate !== 'function') {
      el.style.transform = 'none';
      return;
    }
    el.style.transform = '';
    const a = el.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], {
      duration: BAR_MS * BARS_PER_TURN,
      easing: 'linear',
      fill: 'both',
    });
    a.onfinish = () => {
      if (bar === a) go(active + 1);
    };
    bar = a;
    sync();
  }

  function go(i: number): void {
    const focusFrame = frames.includes(document.activeElement as HTMLAnchorElement);
    active = wrap(i);
    setDrag(0);
    place();
    showStill(active, 0);
    fill();
    if (onScreen) {
      load(active);
      load(wrap(active + 1));
    }
    restartReel();
    startBar();
    if (focusFrame) frames[active]!.focus({ preventScroll: true });
  }

  /* ---- Drag and swipe ---- */

  let ptr: { x: number; id: number; w: number; captured: boolean } | null = null;

  stage.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || !e.isPrimary) return;
    ptr = { x: e.clientX, id: e.pointerId, w: slides[active].offsetWidth || stage.clientWidth * 0.46, captured: false };
    moved = false;
  });
  stage.addEventListener('pointermove', (e) => {
    if (!ptr || e.pointerId !== ptr.id) return;
    const dx = e.clientX - ptr.x;
    if (!ptr.captured) {
      if (Math.abs(dx) <= CAPTURE_PX) return;
      ptr.captured = true;
      moved = true;
      dragging = true;
      try {
        stage.setPointerCapture(ptr.id);
      } catch {
        /* The pointer is already gone. */
      }
      stage.classList.add('is-drag');
      sync();
    }
    let pct = (dx / ptr.w) * 100;
    if ((active === 0 && pct > 0) || (active === n - 1 && pct < 0)) pct *= RUBBER;
    setDrag(pct);
  });
  const release = (e: PointerEvent) => {
    if (!ptr || e.pointerId !== ptr.id) return;
    const was = ptr;
    ptr = null;
    if (!was.captured) return;
    dragging = false;
    stage.classList.remove('is-drag');
    if (drag < -STEP_PCT && active < n - 1) go(active + 1);
    else if (drag > STEP_PCT && active > 0) go(active - 1);
    else setDrag(0);
    sync();
    /* The click that ends a drag has been swallowed below by now. */
    window.setTimeout(() => (moved = false), 0);
  };
  stage.addEventListener('pointerup', release);
  stage.addEventListener('pointercancel', release);
  /* No native drag of a link or a still out of the stage. */
  stage.addEventListener('dragstart', (e) => e.preventDefault());

  stage.addEventListener(
    'click',
    (e) => {
      if (moved) {
        e.preventDefault();
        e.stopPropagation();
        moved = false;
        return;
      }
      const a = (e.target as Element | null)?.closest?.<HTMLAnchorElement>('[data-stoa-frame]');
      if (!a) return;
      const i = frames.indexOf(a);
      if (i >= 0 && i !== active) {
        e.preventDefault();
        go(i);
      }
    },
    true,
  );

  stage.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      go(active + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      go(active - 1);
    }
  });

  /* ---- Buttons ---- */

  rows.forEach((r, i) => r.addEventListener('click', () => go(i)));
  root.querySelectorAll('[data-stoa-prev]').forEach((b) => b.addEventListener('click', () => go(active - 1)));
  root.querySelectorAll('[data-stoa-next]').forEach((b) => b.addEventListener('click', () => go(active + 1)));
  holdBtn.addEventListener('click', () => {
    held = !held;
    holdBtn.setAttribute('aria-pressed', String(held));
    holdBtn.textContent = held ? 'Resume the procession' : 'Hold the procession';
    sync();
  });

  /* ---- What holds the procession ---- */

  for (const [key, el] of [
    ['stage', stage],
    ['proc', proc],
  ] as const) {
    el.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse') return;
      hovered[key] = true;
      sync();
    });
    el.addEventListener('pointerleave', (e) => {
      if (e.pointerType !== 'mouse') return;
      hovered[key] = false;
      sync();
    });
  }

  /* Keyboard focus holds; a mouse click that leaves focus behind does not
     (the pointer holds while it is there, and lets go when it leaves). */
  const refocus = () => {
    const el = document.activeElement as HTMLElement | null;
    let visible = false;
    try {
      visible = !!el && el.matches(':focus-visible');
    } catch {
      visible = !!el;
    }
    keyFocus = !!el && visible && (stage.contains(el) || proc.contains(el));
    sync();
  };
  root.addEventListener('focusin', refocus);
  root.addEventListener('focusout', () => window.setTimeout(refocus, 0));
  document.addEventListener('visibilitychange', sync);

  new IntersectionObserver((entries) => {
    onScreen = entries.some((e) => e.isIntersecting);
    if (onScreen) {
      /* The first stills load lazily; make sure every painting has its own
         before it slides into view, and the centre has its reel. */
      reels.forEach((imgs) => {
        if (imgs[0]) imgs[0].loading = 'eager';
      });
      load(active);
      load(wrap(active + 1));
    }
    sync();
  }).observe(root);

  still.addEventListener('change', () => go(active));

  go(0);
}

initStoa();
