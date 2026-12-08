/**
 * True Amazons, the depth pass: what every painted scene on the page shares.
 *
 * The page's first pass drew each step as flat line work in SVG. This pass
 * puts a painted canvas under (or in place of) each drawing: volumes lit
 * from two sides, ground, shadow, things at three depths that slide
 * against the scroll. The page's own inline script still runs every game;
 * the scenes only read what it decides (a class, a slider's value, a
 * counter's text) and paint it.
 *
 *   palette     the page's own colours as "r,g,b" triples
 *   live()      a canvas in the column: painted every frame while it is on
 *               screen, handed how far the scroll has brought it in (`p`),
 *               where it stands on the screen (`par`, for parallax) and the
 *               time. Under reduced motion nothing loops: it is painted
 *               whole, and again on scroll or a touched control.
 *   bump        how far each named bumper has been crossed, 0 to 1
 *   serpent()   a snake with a body: thickness, a belly line, scale
 *               hatching, the adder's zigzag and speckle, a head with eyes
 *               and a tongue. One routine for the Gorgon's hair, Echidna,
 *               the vipers of the recipe and the snakes of Libya, so the
 *               family resemblance holds.
 */
import { TAU, clamp01, guardLoop, hash, reach, reduce, rpos, smooth, seg } from '../kit';

/* the page's palette (true-amazons.astro :root) */
export const INK = '11,12,10', INK2 = '20,22,15', INK3 = '28,31,22';
export const BONE = '228,221,200', BONE_DIM = '154,148,128';
export const BRONZE = '183,132,58', BRONZE_HI = '226,183,106', BRONZE_LO = '90,58,20';
export const VERD = '78,168,138', VERD_HI = '127,211,180', VERD_LO = '47,122,102';
export const TYR = '107,31,74', TYR_HI = '201,138,168', TYR_MID = '154,58,120';

export const rgba = (rgb: string, a: number) => 'rgba(' + rgb + ',' + clamp01(a).toFixed(3) + ')';
/** Mix two "r,g,b" triples. */
export function mix(a: string, b: string, t: number) {
  const pa = a.split(',').map(Number), pb = b.split(',').map(Number), k = clamp01(t);
  return pa.map((v, i) => Math.round(v + (pb[i] - v) * k)).join(',');
}
/** Move `cur` toward `goal` at `rate` per second; under reduced motion it is simply there. */
export function ease(cur: number, goal: number, dt: number, rate = 3) {
  return reduce ? goal : cur + (goal - cur) * Math.min(1, Math.max(0, dt) * rate);
}
/** Move `cur` toward `goal` at a steady speed (units per second). */
export function toward(cur: number, goal: number, dt: number, speed = 1) {
  if (reduce) return goal;
  const d = goal - cur, s = Math.max(0, dt) * speed;
  return Math.abs(d) <= s ? goal : cur + Math.sign(d) * s;
}
export const poly = (c: CanvasRenderingContext2D, pts: number[]) => { c.beginPath(); for (let i = 0; i < pts.length; i += 2) { if (i) c.lineTo(pts[i], pts[i + 1]); else c.moveTo(pts[i], pts[i + 1]); } c.closePath(); };

/* ------------------------------------------------------------------ */
/* bumpers                                                             */
/* ------------------------------------------------------------------ */

/** How far each named bumper has been crossed, 0 to 1 (0 before it, 1 after). */
export const bump: Record<string, number> = {};
const bumpers: (() => void)[] = [];
export function onBump(fn: () => void) { bumpers.push(fn); }
/** The part of a bumper's travel the art uses: finished a little before the rest point (88%), so the reader settles on the completed picture. */
export function move(name: string, a = 0.06, b = 0.84) { return smooth(seg(bump[name] ?? 0, a, b)); }

/* ------------------------------------------------------------------ */
/* a canvas in the column                                              */
/* ------------------------------------------------------------------ */

export type Frame = {
  /** The canvas in CSS pixels. */
  w: number; h: number;
  /** How far the scroll has brought the picture in, 0 to 1; it comes up at the hand's own speed and stays. */
  p: number;
  /** Where the canvas stands on the screen: -1 a screen above the middle, 0 at the middle, 1 a screen below. Read every frame, so it holds at any scroll speed, both ways. */
  par: number;
  /** Seconds, and the last frame's share of one. Both 0 under reduced motion. */
  t: number; dt: number;
};
export type Paint = (c: CanvasRenderingContext2D, f: Frame) => void;

const stills: (() => void)[] = [];
let stillsBound = false;
function bindStills() {
  if (stillsBound) return;
  stillsBound = true;
  let raf = 0;
  const now = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; stills.forEach((f) => f()); }); };
  /* the page's games settle on short timers, so a touched control is painted again once they have */
  const soon = () => { now(); setTimeout(now, 140); setTimeout(now, 520); setTimeout(now, 1200); };
  addEventListener('scroll', now, { passive: true });
  addEventListener('resize', now);
  ['input', 'change', 'click', 'keyup', 'pointerup', 'focusin'].forEach((ev) => document.addEventListener(ev, soon));
  document.addEventListener('iw:bumper', now);
}

/**
 * Paint a canvas every frame while it is on screen. Its size comes from
 * CSS (give it a width and an aspect-ratio or a height). Returns `redraw`
 * for a picture that must be painted again from outside.
 */
export function live(cv: HTMLCanvasElement | null, paint: Paint, o: { from?: number; to?: number; speed?: number; margin?: string; maxDpr?: number } = {}) {
  if (!cv) return null;
  const c = cv.getContext('2d');
  if (!c) return null;
  let w = 0, h = 0, dpr = 1, p = reduce ? 1 : 0, seen = false;
  const fit = () => {
    const r = cv.getBoundingClientRect();
    dpr = Math.min(o.maxDpr ?? (r.width < 520 ? 1.75 : 2), window.devicePixelRatio || 1);
    w = Math.max(1, Math.round(r.width)); h = Math.max(1, Math.round(r.height));
    const W = Math.round(w * dpr), H = Math.round(h * dpr);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  };
  const loop = guardLoop((t, dt) => {
    if (!w || !h) return;
    const r = cv.getBoundingClientRect(), vh = window.innerHeight || 1;
    if (!reduce) { const goal = reach(cv, o.from ?? 0.95, o.to ?? 0.45); if (goal > p) p = Math.min(goal, p + Math.max(dt, 0.016) * (o.speed ?? 0.7)); }
    const par = Math.max(-1, Math.min(1, (r.top + r.height / 2 - vh / 2) / vh));
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    c.clearRect(0, 0, w, h);
    paint(c, { w, h, p, par, t: reduce ? 0 : t, dt: reduce ? 0 : dt });
  });
  fit();
  if ('ResizeObserver' in window) new ResizeObserver(() => { fit(); loop.once(); }).observe(cv);
  if ('IntersectionObserver' in window) new IntersectionObserver((es) => es.forEach((e) => { seen = e.isIntersecting; if (seen) loop.start(); else loop.stop(); }), { rootMargin: o.margin ?? '12% 0px 12% 0px' }).observe(cv);
  else loop.start();
  loop.once();
  if (reduce) { stills.push(() => loop.once()); bindStills(); }
  return { redraw() { loop.once(); } };
}

document.addEventListener('iw:bumper', (e) => {
  const d = (e as CustomEvent).detail || {};
  if (!d.name) return;
  bump[d.name] = d.state === 'before' ? 0 : d.state === 'after' ? 1 : +d.p || 0;
  bumpers.forEach((f) => f());
});

/* ------------------------------------------------------------------ */
/* the serpent                                                         */
/* ------------------------------------------------------------------ */

export type SerpentOpts = {
  /** Body radius at its thickest, in the caller's units. */
  r: number;
  /** One CSS pixel in the caller's units (line weights). Default 1. */
  px?: number;
  a?: number;
  /** Colours as "r,g,b": the flank, the lit back, the belly, the adder's zigzag, the outline, the eye, the tongue. */
  body?: string; back?: string; belly?: string; mark?: string; edge?: string; eye?: string; tongue?: string; speck?: string;
  /** A head at the last point (default true). */
  head?: boolean;
  /** How far the tongue is out, 0 to 1. */
  flick?: number;
  /** The first point is a tail tip, tapering to nothing; otherwise it is a root hidden behind something. */
  tail?: boolean;
  /** 0 to 1: scales, zigzag and speckle are left off small or far snakes. */
  detail?: number;
  /** 0 to 1: the body swells toward its middle and narrows to the neck, so it has weight. */
  swell?: number;
  seed?: number;
};

/**
 * A snake along a spine of points (root or tail first, head last). The +normal
 * side of the spine is its back, the other its belly.
 */
export function serpent(c: CanvasRenderingContext2D, xs: number[], ys: number[], o: SerpentOpts) {
  const n = Math.min(xs.length, ys.length), a = clamp01(o.a ?? 1);
  if (n < 3 || a <= 0.003 || !(o.r > 0)) return;
  const px = o.px ?? 1, r = o.r, head = o.head !== false, det = o.detail ?? 1, seed = o.seed ?? 0;
  const body = o.body ?? '31,74,60', back = o.back ?? VERD, belly = o.belly ?? '196,190,150', mark = o.mark ?? '14,20,16';
  const edge = o.edge ?? '6,8,6', eye = o.eye ?? '236,214,140', tongue = o.tongue ?? '214,96,140', speck = o.speck ?? BONE;
  const nx: number[] = [], ny: number[] = [], wv: number[] = [];
  for (let i = 0; i < n; i++) {
    const i0 = Math.max(0, i - 1), i1 = Math.min(n - 1, i + 1);
    const dx = xs[i1] - xs[i0], dy = ys[i1] - ys[i0], l = Math.hypot(dx, dy) || 1, u = i / (n - 1);
    nx.push(-dy / l); ny.push(dx / l);
    let w = o.tail ? Math.pow(Math.min(1, u * 2.4 + 0.02), 0.6) : 0.82 + 0.18 * Math.min(1, u * 4);
    if (o.swell) w *= 1 + o.swell * (Math.sin(Math.PI * Math.pow(u, 0.8)) - 0.45);
    if (head) w *= 1 - 0.36 * smooth(seg(u, 0.7, 0.94));
    else w *= 1 - 0.9 * smooth(seg(u, 0.55, 1));
    wv.push(r * w);
  }
  const X = (i: number, k: number) => xs[i] + nx[i] * wv[i] * k, Y = (i: number, k: number) => ys[i] + ny[i] * wv[i] * k;
  const band = (k0: number, k1: number) => {
    c.beginPath();
    for (let i = 0; i < n; i++) { if (i) c.lineTo(X(i, k1), Y(i, k1)); else c.moveTo(X(i, k1), Y(i, k1)); }
    for (let i = n - 1; i >= 0; i--) c.lineTo(X(i, k0), Y(i, k0));
    c.closePath();
  };
  const rail = (k: number) => { c.beginPath(); for (let i = 0; i < n; i++) { if (i) c.lineTo(X(i, k), Y(i, k)); else c.moveTo(X(i, k), Y(i, k)); } };
  c.save();
  c.lineJoin = 'round'; c.lineCap = 'round';
  /* the body: an outline, the flank, the lit back, the pale belly */
  band(-1, 1); c.fillStyle = rgba(edge, a); c.fill(); c.strokeStyle = rgba(edge, a); c.lineWidth = px * 1.4; c.stroke();
  band(-0.86, 0.86); c.fillStyle = rgba(body, a); c.fill();
  band(0.12, 0.8); c.fillStyle = rgba(back, a * 0.5); c.fill();
  band(-0.86, -0.46); c.fillStyle = rgba(belly, a * 0.42); c.fill();
  rail(-0.46); c.strokeStyle = rgba(belly, a * 0.75); c.lineWidth = Math.max(px * 0.8, r * 0.08); c.stroke();
  if (det > 0.3 && r > px * 2.6) {
    /* belly scutes, and the scale rows across the back as a lattice of diagonals */
    c.beginPath();
    for (let i = 1; i < n - 1; i++) { c.moveTo(X(i, -0.86), Y(i, -0.86)); c.lineTo(X(i, -0.5), Y(i, -0.5)); }
    c.strokeStyle = rgba(edge, a * 0.5); c.lineWidth = px * 0.7; c.stroke();
    c.beginPath();
    for (let i = 0; i < n - 1; i++) {
      c.moveTo(X(i, -0.3), Y(i, -0.3)); c.lineTo(X(i + 1, 0.84), Y(i + 1, 0.84));
      if (det > 0.6) { c.moveTo(X(i + 1, -0.3), Y(i + 1, -0.3)); c.lineTo(X(i, 0.84), Y(i, 0.84)); }
    }
    c.strokeStyle = rgba(edge, a * 0.34); c.lineWidth = px * 0.7; c.stroke();
  }
  /* a light along the back */
  rail(0.6); c.strokeStyle = rgba(mix(back, BONE, 0.45), a * 0.5); c.lineWidth = Math.max(px * 0.7, r * 0.13); c.stroke();
  if (det > 0.15) {
    /* the adder's zigzag down the back, as on the painted shafts */
    c.beginPath();
    const i1 = head ? Math.floor(n * 0.9) : n - 2;
    for (let i = 1; i < i1; i++) { const k = i % 2 ? 0.52 : -0.12; if (i === 1) c.moveTo(X(i, k), Y(i, k)); else c.lineTo(X(i, k), Y(i, k)); }
    c.lineJoin = 'miter'; c.strokeStyle = rgba(mark, a * 0.85); c.lineWidth = Math.max(px * 0.9, r * 0.24); c.stroke(); c.lineJoin = 'round';
    /* speckle: a pale spot in each bay, a few dark ones */
    for (let i = 2; i < i1; i++) {
      const k = i % 2 ? -0.1 : 0.56, dk = hash(i * 3.7 + seed) > 0.7;
      c.beginPath(); c.arc(X(i, k), Y(i, k), rpos(Math.max(px * 0.55, r * (0.09 + hash(i + seed) * 0.07))), 0, TAU);
      c.fillStyle = rgba(dk ? mark : speck, a * (dk ? 0.8 : 0.78)); c.fill();
    }
  }
  /* the head: a viper's, broad at the jaw, with the V behind the eyes */
  if (head) {
    const ang = Math.atan2(ys[n - 1] - ys[n - 3], xs[n - 1] - xs[n - 3]), hs = Math.max(r * 0.66, px * 1.5);
    c.translate(xs[n - 1], ys[n - 1]); c.rotate(ang); c.scale(hs, hs);
    const flick = clamp01(o.flick ?? 0);
    if (flick > 0.02) {
      c.beginPath(); c.moveTo(3.0, 0); c.lineTo(3.2 + 1.5 * flick, 0);
      c.moveTo(3.2 + 1.5 * flick, 0); c.lineTo(3.2 + 2.3 * flick, -0.5 * flick);
      c.moveTo(3.2 + 1.5 * flick, 0); c.lineTo(3.2 + 2.3 * flick, 0.5 * flick);
      c.strokeStyle = rgba(tongue, a); c.lineWidth = Math.max(0.16, (px * 1.1) / hs); c.stroke();
    }
    const shape = () => { c.beginPath(); c.moveTo(-0.5, -0.95); c.bezierCurveTo(0.3, -1.65, 1.2, -1.65, 1.7, -1.25); c.bezierCurveTo(2.4, -0.95, 3.1, -0.6, 3.25, 0); c.bezierCurveTo(3.1, 0.6, 2.4, 0.95, 1.7, 1.25); c.bezierCurveTo(1.2, 1.65, 0.3, 1.65, -0.5, 0.95); c.closePath(); };
    shape(); c.fillStyle = rgba(body, a); c.fill(); c.strokeStyle = rgba(edge, a); c.lineWidth = (px * 1.2) / hs; c.stroke();
    c.save(); c.translate(0.5, 0.18); c.scale(0.74, 0.62); shape(); c.fillStyle = rgba(back, a * 0.55); c.fill(); c.restore();
    c.beginPath(); c.moveTo(0.1, -0.8); c.lineTo(1.35, 0); c.lineTo(0.1, 0.8);
    c.strokeStyle = rgba(mark, a * 0.85); c.lineWidth = Math.max(0.2, (px * 0.9) / hs); c.stroke();
    for (const s of [-1, 1]) {
      c.beginPath(); c.arc(2.0, s * 0.84, 0.33, 0, TAU); c.fillStyle = rgba(eye, a); c.fill();
      c.strokeStyle = rgba(edge, a); c.lineWidth = (px * 0.7) / hs; c.stroke();
      c.beginPath(); c.ellipse(2.02, s * 0.84, 0.3, 0.08, 0, 0, TAU); c.fillStyle = rgba(edge, a); c.fill();
      c.beginPath(); c.moveTo(1.5, s * 1.12); c.quadraticCurveTo(2.05, s * 1.32, 2.5, s * 0.98);
      c.strokeStyle = rgba(edge, a * 0.9); c.lineWidth = (px * 1) / hs; c.stroke();
      c.beginPath(); c.arc(3.0, s * 0.22, 0.07, 0, TAU); c.fillStyle = rgba(edge, a); c.fill();
    }
  }
  c.restore();
}

/**
 * A spine that writhes: from (x, y) heading `ang`, `len` long in `n` steps.
 * `curl` turns it steadily, `wave` and `freq` snake it, `t` moves the wave
 * along the body. Returns [xs, ys].
 */
export function writhe(x: number, y: number, ang: number, len: number, n: number, o: { curl?: number; wave?: number; freq?: number; t?: number; phase?: number; sway?: number } = {}): [number[], number[]] {
  const xs = [x], ys = [y], ds = len / (n - 1), t = o.t ?? 0, ph = o.phase ?? 0;
  let a = ang + (o.sway ?? 0) * Math.sin(t * 0.37 + ph * 1.7);
  for (let i = 1; i < n; i++) {
    const u = i / (n - 1);
    a += ((o.curl ?? 0) + (o.wave ?? 0.9) * Math.cos(u * (o.freq ?? 2.2) * TAU * 0.5 + ph - t) * (0.35 + 0.65 * u)) * (TAU / (n * 1.9));
    x += Math.cos(a) * ds; y += Math.sin(a) * ds;
    xs.push(x); ys.push(y);
  }
  return [xs, ys];
}
