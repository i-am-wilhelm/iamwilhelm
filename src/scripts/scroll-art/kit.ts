/**
 * Scroll art: the shared drawing kit of the first eight scrollies.
 *
 * The house style is a line drawing that draws itself in as the scroll
 * reaches the line it belongs to, luminous on the page's own night, with a
 * soft underglow. A drawing is a `Line` (a pen path sampled to points, so
 * any fraction of it can be shown) put down with `stroke()`.
 *
 * Nothing here may stop a page's animation: radii and time deltas are
 * clamped at zero and `guardLoop` books the next frame before it draws.
 */

export const TAU = Math.PI * 2;
export const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export function clamp01(v: number) { return v < 0 ? 0 : v > 1 ? 1 : v; }
export function lerp(a: number, b: number, t: number) { return a + (b - a) * t; }
export function smooth(t: number) { t = clamp01(t); return t * t * (3 - 2 * t); }
/** The part of `p` that falls between `a` and `b`, as 0..1. */
export function seg(p: number, a: number, b: number) { return clamp01((p - a) / (b - a || 1e-6)); }
/** A radius is never negative: a negative one makes arc and ellipse throw. */
export function rpos(v: number) { return v > 0 && isFinite(v) ? v : 0; }
/** Cheap repeatable noise in 0..1 from an integer seed. */
export function hash(n: number) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
/** Smooth 1D value noise in 0..1. */
export function noise(x: number) { const i = Math.floor(x), f = x - i; return lerp(hash(i), hash(i + 1), f * f * (3 - 2 * f)); }

/* ------------------------------------------------------------------ */
/* the pen                                                             */
/* ------------------------------------------------------------------ */

/** A pen path sampled into points, with its running length, so it can be shown in part. */
export class Line {
  x: number[] = [];
  y: number[] = [];
  /** 1 where the pen was lifted before this point. */
  up: number[] = [];
  cum: number[] = [];
  len = 0;
  private add(px: number, py: number, lift: number) {
    const n = this.x.length;
    if (n && !lift) this.len += Math.hypot(px - this.x[n - 1], py - this.y[n - 1]);
    this.x.push(px); this.y.push(py); this.up.push(lift); this.cum.push(this.len);
  }
  M(px: number, py: number) { this.add(px, py, 1); return this; }
  L(px: number, py: number) { this.add(px, py, this.x.length ? 0 : 1); return this; }
  Q(cx: number, cy: number, px: number, py: number, n = 12) {
    const k = this.x.length - 1, x0 = this.x[k], y0 = this.y[k];
    for (let i = 1; i <= n; i++) {
      const t = i / n, u = 1 - t;
      this.add(u * u * x0 + 2 * u * t * cx + t * t * px, u * u * y0 + 2 * u * t * cy + t * t * py, 0);
    }
    return this;
  }
  C(ax: number, ay: number, bx: number, by: number, px: number, py: number, n = 16) {
    const k = this.x.length - 1, x0 = this.x[k], y0 = this.y[k];
    for (let i = 1; i <= n; i++) {
      const t = i / n, u = 1 - t;
      this.add(u * u * u * x0 + 3 * u * u * t * ax + 3 * u * t * t * bx + t * t * t * px,
        u * u * u * y0 + 3 * u * u * t * ay + 3 * u * t * t * by + t * t * t * py, 0);
    }
    return this;
  }
  /** An elliptical arc from angle a0 to a1; `join` carries the pen to its start instead of lifting. */
  A(cx: number, cy: number, rx: number, ry: number, a0 = 0, a1 = TAU, join = false, n = 0) {
    const steps = n || Math.max(8, Math.ceil((Math.abs(a1 - a0) / TAU) * 40));
    for (let i = 0; i <= steps; i++) {
      const a = a0 + ((a1 - a0) * i) / steps;
      this.add(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, i === 0 && !(join && this.x.length) ? 1 : 0);
    }
    return this;
  }
  /** Close back to the start of the current stroke. */
  Z() {
    let k = this.x.length - 1;
    while (k > 0 && !this.up[k]) k--;
    this.add(this.x[k], this.y[k], 0);
    return this;
  }
  /** The point and heading a fraction of the way along. */
  at(f: number): [number, number, number] {
    const n = this.x.length;
    if (!n) return [0, 0, 0];
    const d = clamp01(f) * this.len;
    let i = 1;
    while (i < n - 1 && this.cum[i] < d) i++;
    if (n === 1) return [this.x[0], this.y[0], 0];
    const span = this.cum[i] - this.cum[i - 1];
    const t = this.up[i] || span <= 0 ? 1 : (d - this.cum[i - 1]) / span;
    const ang = Math.atan2(this.y[i] - this.y[i - 1], this.x[i] - this.x[i - 1]);
    return [lerp(this.x[i - 1], this.x[i], clamp01(t)), lerp(this.y[i - 1], this.y[i], clamp01(t)), ang];
  }
}
export function line() { return new Line(); }

/** Lay the first fraction `p` of a line into the context's current path. */
export function trace(c: CanvasRenderingContext2D, ln: Line, p = 1) {
  const n = ln.x.length;
  if (!n || p <= 0) return;
  const d = clamp01(p) * ln.len;
  for (let i = 0; i < n; i++) {
    if (ln.up[i]) { if (ln.cum[i] > d) break; c.moveTo(ln.x[i], ln.y[i]); continue; }
    if (ln.cum[i] <= d) { c.lineTo(ln.x[i], ln.y[i]); continue; }
    const span = ln.cum[i] - ln.cum[i - 1];
    const t = span > 0 ? (d - ln.cum[i - 1]) / span : 0;
    c.lineTo(lerp(ln.x[i - 1], ln.x[i], t), lerp(ln.y[i - 1], ln.y[i], t));
    break;
  }
}

/** An ink: colour as an "r,g,b" triple, width, strength, and how far the underglow spreads. */
export type Ink = { rgb: string; w?: number; a?: number; glow?: number };

/** Draw the first fraction `p` of a line: a soft underglow, then the stroke itself. */
export function stroke(c: CanvasRenderingContext2D, ln: Line, p: number, ink: Ink) {
  if (p <= 0 || !ln.x.length) return;
  const w = ink.w ?? 1.2, a = clamp01(ink.a ?? 1), glow = ink.glow ?? 1;
  if (a <= 0.003) return;
  c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath(); trace(c, ln, p);
  if (glow > 0) {
    c.strokeStyle = 'rgba(' + ink.rgb + ',' + (a * 0.1 * glow).toFixed(3) + ')'; c.lineWidth = w + 7 * glow; c.stroke();
    c.strokeStyle = 'rgba(' + ink.rgb + ',' + (a * 0.2 * glow).toFixed(3) + ')'; c.lineWidth = w + 2.6 * glow; c.stroke();
  }
  c.strokeStyle = 'rgba(' + ink.rgb + ',' + a.toFixed(3) + ')'; c.lineWidth = w; c.stroke();
}

/** Fill a closed line as a flat silhouette, the way a vase painter fills a figure. */
export function fillOf(c: CanvasRenderingContext2D, ln: Line, rgb: string, a: number) {
  if (a <= 0.003 || !ln.x.length) return;
  c.beginPath(); trace(c, ln, 1);
  c.fillStyle = 'rgba(' + rgb + ',' + clamp01(a).toFixed(3) + ')'; c.fill();
}

/** A soft round light. */
export function halo(c: CanvasRenderingContext2D, x: number, y: number, r: number, rgb: string, a: number) {
  r = rpos(r);
  if (r <= 0 || a <= 0.003) return;
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, 'rgba(' + rgb + ',' + clamp01(a).toFixed(3) + ')');
  g.addColorStop(1, 'rgba(' + rgb + ',0)');
  c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
}

/** A point of light: a small disc inside its own glow. */
export function spark(c: CanvasRenderingContext2D, x: number, y: number, r: number, rgb: string, a: number) {
  if (a <= 0.003) return;
  halo(c, x, y, r * 5, rgb, a * 0.35);
  c.beginPath(); c.arc(x, y, rpos(r), 0, TAU);
  c.fillStyle = 'rgba(' + rgb + ',' + clamp01(a).toFixed(3) + ')'; c.fill();
}

/** Build a drawing once per key (usually the canvas size) and reuse it every frame. */
const made = new Map<string, unknown>();
export function memo<T>(key: string, build: () => T): T {
  if (!made.has(key)) {
    if (made.size > 400) made.clear();
    made.set(key, build());
  }
  return made.get(key) as T;
}

/**
 * A drawing that only changes now and then is painted once into a small
 * canvas of its own and laid down from there until its key changes. Small
 * curved paths redrawn sixty times a second are what cost a phone its
 * frames; this keeps them to the frames where something moved. `box` is
 * the part of the picture it covers, in the caller's units. If no second
 * canvas can be had, it is painted straight onto `c`.
 */
const caches = new Map<string, { cv: HTMLCanvasElement; key: string }>();
export function cache(c: CanvasRenderingContext2D, name: string, key: string, box: [number, number, number, number], paint: (c2: CanvasRenderingContext2D) => void) {
  const dpr = c.getTransform().a || 1;
  const bx = Math.floor(box[0]), by = Math.floor(box[1]), bw = Math.ceil(box[2]), bh = Math.ceil(box[3]);
  if (!(bw >= 1 && bh >= 1 && bw < 8192 && bh < 8192)) return;
  const w = Math.round(bw * dpr), h = Math.round(bh * dpr);
  let L = caches.get(name);
  if (!L) { L = { cv: document.createElement('canvas'), key: '' }; caches.set(name, L); }
  const full = `${w}x${h}@${bx},${by}:${key}`;
  if (L.key !== full) {
    const c2 = L.cv.getContext('2d');
    if (!c2) { paint(c); return; }
    /* same size as last time: wipe it and keep the canvas, since a new one each repaint is what stalls a frame */
    if (L.cv.width !== w || L.cv.height !== h) { L.cv.width = w; L.cv.height = h; }
    else { c2.setTransform(1, 0, 0, 1, 0, 0); c2.clearRect(0, 0, w, h); }
    c2.setTransform(dpr, 0, 0, dpr, -bx * dpr, -by * dpr);
    paint(c2);
    L.key = full;
  }
  c.drawImage(L.cv, bx, by, bw, bh);
}

/* ------------------------------------------------------------------ */
/* the scroll                                                          */
/* ------------------------------------------------------------------ */

/** The range of a phrase inside an element's own text, so a drawing can be tied to its line without touching the markup. */
export function phrase(root: Element | null, words: string): Range | null {
  if (!root) return null;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let node: Node | null;
  while ((node = walker.nextNode())) {
    const at = (node.nodeValue || '').indexOf(words);
    if (at >= 0) {
      const r = document.createRange();
      r.setStart(node, at); r.setEnd(node, at + words.length);
      return r;
    }
  }
  return null;
}

/**
 * How far the scroll has reached a line: 0 while its top is still below
 * `from` (a fraction of the viewport height), 1 once it has risen to `to`.
 */
export function reach(target: Element | Range | null, from = 0.92, to = 0.5) {
  if (!target) return 0;
  const r = target.getBoundingClientRect();
  if (!r.width && !r.height && !r.top) return 0;
  const vh = window.innerHeight || 1;
  return clamp01((from * vh - r.top) / ((from - to) * vh || 1));
}

/**
 * A frame loop that cannot be stopped by its own drawing: the next frame is
 * booked first, the delta is clamped at zero, and a throw is swallowed.
 * Under reduced motion there is no loop: `once()` draws a still.
 */
export function guardLoop(draw: (t: number, dt: number) => void) {
  let on = false, last = 0, t = 0, id = 0;
  const safe = (dt: number) => { try { draw(t, dt); } catch { /* one bad frame must not end the picture */ } };
  const tick = (now: number) => {
    if (!on) return;
    id = requestAnimationFrame(tick);
    const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
    last = now; t += dt;
    safe(dt);
  };
  return {
    start() { if (on || reduce) { if (reduce) safe(0); return; } on = true; last = performance.now(); id = requestAnimationFrame(tick); },
    stop() { on = false; cancelAnimationFrame(id); },
    once() { safe(0); },
  };
}

export type PlateDraw = (c: CanvasRenderingContext2D, w: number, h: number, p: number, t: number) => void;

/**
 * A plate: a canvas set in a gap of the page, whose drawing comes in as the
 * scroll reaches it (or reaches `anchor`, the line it belongs to) and then
 * stays. Runs only while on screen. Under reduced motion it is drawn whole,
 * once, and holds still.
 */
export function mountPlate(cv: HTMLCanvasElement | null, draw: PlateDraw, opts: { anchor?: Element | Range | null; from?: number; to?: number; still?: boolean } = {}) {
  if (!cv) return null;
  const c = cv.getContext('2d');
  if (!c) return null;
  let w = 0, h = 0, dpr = 1, p = reduce ? 1 : 0, seen = false;
  const fit = () => {
    const r = cv.getBoundingClientRect();
    /* a phone's plate is drawn a little under its full density: the lines are soft already, and it halves the fill */
    dpr = Math.min(r.width < 520 ? 1.5 : 2, window.devicePixelRatio || 1);
    w = Math.max(1, Math.round(r.width)); h = Math.max(1, Math.round(r.height));
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
  };
  /* a plate must never cost the page its frame rate: a costly drawing sits out frames in proportion, and a finished one repaints slowly */
  let skip = 0, owed = 0;
  const loop = guardLoop((t, dt) => {
    if (!w || !h) return;
    owed += dt;
    if (skip > 0) { skip--; return; }
    if (!reduce) {
      const goal = reach(opts.anchor || cv, opts.from ?? 0.95, opts.to ?? 0.42);
      if (goal > p) p = Math.min(goal, p + Math.max(owed, 0.016) * 0.9); /* the hand has a speed: it never jumps */
    }
    owed = 0;
    const t0 = performance.now();
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    c.clearRect(0, 0, w, h);
    draw(c, w, h, p, reduce ? 0 : t);
    if (opts.still && p >= 1 && !reduce) { loop.stop(); return; }
    const owe = Math.floor((performance.now() - t0) / 3.5);
    skip = p >= 1 ? Math.max(5, Math.min(14, owe)) : Math.max(0, Math.min(6, owe));
  });
  fit();
  if ('ResizeObserver' in window) new ResizeObserver(() => { fit(); if (reduce || !seen) loop.once(); }).observe(cv);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((es) => {
      es.forEach((e) => { seen = e.isIntersecting; if (seen) loop.start(); else loop.stop(); });
    }, { rootMargin: '10% 0px 10% 0px' }).observe(cv);
  } else loop.start();
  if (reduce) loop.once();
  /* for a plate whose picture changes after it has finished (a seed taken): paint it again */
  return { redraw() { skip = 0; if (seen || reduce) loop.once(); } };
}
