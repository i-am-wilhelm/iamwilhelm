/**
 * Everyone, Serialized: the engraver's pen.
 *
 * The page's inline script owns the scroll, the steps and the palette that
 * follows the descent. It leaves a small hook on `window.__serial`; the
 * drawing modules read the live palette from it and hang their exhibits on
 * it. Everything here is the plate idiom: outline, hatching whose weight
 * follows the tone, stipple, numbered lead lines. Ink is the page's own at
 * each depth; the one red is for what is read off the body.
 *
 * A plate that does not move is cut once into a layer and laid down from
 * there until the palette or the canvas changes.
 */
import { TAU, clamp01, hash, lerp, noise } from '../kit';

export type Ctx = CanvasRenderingContext2D;
export type Key = 'ink' | 'soft' | 'acc' | 'ok' | 'sheet' | 'bg';
export type Pt = number[];
export type Box = [number, number, number, number];
export type Scene = { k: number[]; step: number; n: number; name: string; at(i: number): number; only(i: number, j?: number): number; [x: string]: unknown };
export type Exhibit = (c: Ctx, s: Scene, t: number) => void;
type Host = {
  pal: Record<Key, number[]>;
  reduce: boolean;
  DRAW: Record<string, Exhibit>;
  hero?: (c: Ctx, w: number, h: number, t: number) => void;
  coda?: (c: Ctx, w: number, h: number, t: number) => void;
  redraw(): void;
};
export const host = (window as unknown as { __serial: Host }).__serial;
export const still = host.reduce;

export const MONO = '"Courier Prime","Courier New",Courier,monospace';
export const DISP = '"Big Shoulders Stencil Display","Big Shoulders Stencil","Avenir Next Condensed","Roboto Condensed","Arial Narrow",Impact,sans-serif';

/* ---------- colour ---------- */
export function C(n: Key, a = 1) { const c = host.pal[n]; return 'rgba(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ',' + a + ')'; }
/** A tone between two of the page's colours: 0 is `a`, 1 is `b`. */
export function mix(a: Key, b: Key, t: number, al = 1) {
  const p = host.pal[a], q = host.pal[b];
  return 'rgba(' + Math.round(lerp(p[0], q[0], t)) + ',' + Math.round(lerp(p[1], q[1], t)) + ',' + Math.round(lerp(p[2], q[2], t)) + ',' + al + ')';
}
/** True on the dark levels, where the ink is pale. */
export function night() { return host.pal.ink[0] > host.pal.bg[0]; }
function q(v: number[]) { return (v[0] >> 4) + '.' + (v[1] >> 4) + '.' + (v[2] >> 4); }
export function palKey() { const p = host.pal; return q(p.ink) + q(p.bg) + q(p.sheet) + q(p.acc); }

/* ---------- small helpers ---------- */
export { TAU, clamp01, hash, lerp, noise };
export function sub(v: number, a: number, b: number) { return clamp01((v - a) / (b - a)); }
export function ease(t: number) { t = clamp01(t); return t * t * (3 - 2 * t); }
export function gs(u: number, m: number, s: number) { const d = (u - m) / s; return Math.exp(-d * d); }
/** A line is never thinner than about a device pixel, however small the plate is shown. */
export function lw(c: Ctx, u: number) { const m = c.getTransform(); const k = Math.hypot(m.a, m.b) || 1; return Math.max(u, 0.85 / k); }
export function L(c: Ctx, x1: number, y1: number, x2: number, y2: number) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
export function tx(c: Ctx, s: string, x: number, y: number, size: number, col: string, o: { w?: number; f?: string; a?: CanvasTextAlign } = {}) {
  c.font = (o.w || 400) + ' ' + size + 'px ' + (o.f || MONO);
  c.fillStyle = col; c.textAlign = o.a || 'left'; c.textBaseline = 'alphabetic';
  c.fillText(s, x, y);
}
export function box(c: Ctx, x: number, y: number, w: number, h: number, r = 0) { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }
export function stamp(c: Ctx, s: string, x: number, y: number, size: number, rot: number, col: string, a: number) {
  if (a <= 0.01) return;
  c.save(); c.translate(x, y); c.rotate(rot);
  const z = 1 + (1 - a) * 0.3; c.scale(z, z); c.globalAlpha = c.globalAlpha * a;
  c.font = '800 ' + size + 'px ' + DISP; c.textAlign = 'center'; c.textBaseline = 'middle';
  const w = c.measureText(s).width;
  c.lineWidth = size * 0.075; c.strokeStyle = col; c.lineJoin = 'miter';
  c.strokeRect(-w / 2 - size * 0.28, -size * 0.6, w + size * 0.56, size * 1.2);
  c.fillStyle = col; c.fillText(s, 0, size * 0.05);
  c.restore();
}
/** ECG paper: a sheet with the fine and the heavy grid, in the page's red. */
export function paper(c: Ctx, x: number, y: number, w: number, h: number, step: number, edge = 0.5) {
  c.fillStyle = C('sheet'); c.fillRect(x, y, w, h);
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.lineWidth = lw(c, 1);
  let i = 0, p = x;
  for (; p <= x + w + 0.5; p += step, i++) { c.strokeStyle = C('acc', i % 5 ? 0.1 : 0.24); L(c, p, y, p, y + h); }
  for (i = 0, p = y; p <= y + h + 0.5; p += step, i++) { c.strokeStyle = C('acc', i % 5 ? 0.1 : 0.24); L(c, x, p, x + w, p); }
  c.restore();
  if (edge > 0) { c.strokeStyle = C('ink', edge); c.lineWidth = 2; c.strokeRect(x, y, w, h); }
}
export function tag(c: Ctx, s: string, x: number, y: number, rot: number, a: number) {
  if (a <= 0.01) return;
  c.save(); c.translate(x, y); c.rotate(rot); c.globalAlpha = a;
  c.font = '700 26px ' + MONO; const w = c.measureText(s).width;
  c.fillStyle = C('bg'); c.fillRect(-w / 2 - 14, -24, w + 28, 46);
  c.strokeStyle = C('soft'); c.lineWidth = 2; c.setLineDash([6, 5]); c.strokeRect(-w / 2 - 14, -24, w + 28, 46); c.setLineDash([]);
  c.fillStyle = C('ink'); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, 0, 0);
  c.restore();
}
export function bracket(c: Ctx, x: number, y: number, w: number, h: number, col: string, wd = 3) {
  const k = Math.min(w, h) * 0.28; c.strokeStyle = col; c.lineWidth = wd; c.beginPath();
  c.moveTo(x, y + k); c.lineTo(x, y); c.lineTo(x + k, y);
  c.moveTo(x + w - k, y); c.lineTo(x + w, y); c.lineTo(x + w, y + k);
  c.moveTo(x + w, y + h - k); c.lineTo(x + w, y + h); c.lineTo(x + w - k, y + h);
  c.moveTo(x + k, y + h); c.lineTo(x, y + h); c.lineTo(x, y + h - k);
  c.stroke();
}

/* ---------- signals ---------- */
export function ecg(u: number) { u -= Math.floor(u); return 0.12 * gs(u, 0.2, 0.028) - 0.1 * gs(u, 0.345, 0.009) + gs(u, 0.37, 0.011) - 0.24 * gs(u, 0.398, 0.011) + 0.3 * gs(u, 0.62, 0.05); }
export function rf(u: number) { return 0.5 * Math.sin(TAU * u * 1.7) + 0.3 * Math.sin(TAU * u * 4.3 + 1) + 0.2 * Math.sin(TAU * u * 9.1 + 2); }
export function bpm(u: number) { return 68 + 3 * Math.sin(u * 40) + 2 * Math.sin(u * 91 + 1) + 56 * (u < 0.58 ? gs(u, 0.58, 0.03) : gs(u, 0.58, 0.09)); }
/** A trace on the paper: the whole run faint, the part the head has passed in ink, the head in red. */
export function trace(c: Ctx, fn: (u: number) => number, x0: number, x1: number, y0: number, amp: number, beats: number, head: number, wd: number) {
  const hx = x0 + (x1 - x0) * head;
  c.lineWidth = wd; c.lineJoin = 'round'; c.lineCap = 'round';
  c.strokeStyle = C('ink', 0.22); c.beginPath();
  for (let x = x0; x <= x1; x += 2) { const y = y0 - amp * fn(((x - x0) / (x1 - x0)) * beats); if (x === x0) c.moveTo(x, y); else c.lineTo(x, y); }
  c.stroke();
  c.strokeStyle = C('ink'); c.beginPath();
  for (let x = x0; x <= hx; x += 2) { const y = y0 - amp * fn(((x - x0) / (x1 - x0)) * beats); if (x === x0) c.moveTo(x, y); else c.lineTo(x, y); }
  c.stroke();
  c.fillStyle = C('acc'); c.beginPath(); c.arc(hx, y0 - amp * fn(head * beats), wd * 2.2, 0, TAU); c.fill();
}

/* ---------- paths ---------- */
/** A smooth curve through points (Catmull-Rom), as a path. `k` below 1 tightens it toward the polygon. */
export function spl(pts: Pt[], closed = true, k = 1, into?: Path2D) {
  const p = into || new Path2D(), n = pts.length;
  const g = (i: number) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  p.moveTo(pts[0][0], pts[0][1]);
  const m = closed ? n : n - 1;
  for (let i = 0; i < m; i++) {
    const a = g(i - 1), b = g(i), d = g(i + 1), e = g(i + 2);
    p.bezierCurveTo(b[0] + ((d[0] - a[0]) / 6) * k, b[1] + ((d[1] - a[1]) / 6) * k, d[0] - ((e[0] - b[0]) / 6) * k, d[1] - ((e[1] - b[1]) / 6) * k, d[0], d[1]);
  }
  if (closed) p.closePath();
  return p;
}
export function poly(pts: Pt[], closed = true) {
  const p = new Path2D(); p.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) p.lineTo(pts[i][0], pts[i][1]);
  if (closed) p.closePath();
  return p;
}
/** The same curve as points, `per` to a span. */
export function samp(pts: Pt[], per = 8, closed = false) {
  const out: Pt[] = [], n = pts.length;
  const g = (i: number) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  const m = closed ? n : n - 1;
  for (let i = 0; i < m; i++) {
    const a = g(i - 1), b = g(i), d = g(i + 1), e = g(i + 2);
    for (let j = 0; j < per; j++) {
      const t = j / per, t2 = t * t, t3 = t2 * t;
      out.push([0.5 * (2 * b[0] + (d[0] - a[0]) * t + (2 * a[0] - 5 * b[0] + 4 * d[0] - e[0]) * t2 + (3 * b[0] - a[0] - 3 * d[0] + e[0]) * t3),
        0.5 * (2 * b[1] + (d[1] - a[1]) * t + (2 * a[1] - 5 * b[1] + 4 * d[1] - e[1]) * t2 + (3 * b[1] - a[1] - 3 * d[1] + e[1]) * t3)]);
    }
  }
  if (!closed) out.push(pts[n - 1].slice());
  return out;
}
export function bbox(pts: Pt[], pad = 0): Box {
  let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
  for (const p of pts) { if (p[0] < a) a = p[0]; if (p[1] < b) b = p[1]; if (p[0] > d) d = p[0]; if (p[1] > e) e = p[1]; }
  return [a - pad, b - pad, d + pad, e + pad];
}
/** Move a set of points: scale, turn, mirror, then place. */
export function tf(pts: Pt[], x: number, y: number, s = 1, rot = 0, flip = false) {
  const co = Math.cos(rot), si = Math.sin(rot), f = flip ? -1 : 1;
  return pts.map((p) => [x + (p[0] * co - p[1] * si) * s * f, y + (p[0] * si + p[1] * co) * s]);
}
export function put(c: Ctx, p: Path2D, fill: string | null, strokeCol: string | null = C('ink'), wd = 2) {
  if (fill) { c.fillStyle = fill; c.fill(p); }
  if (strokeCol) { c.strokeStyle = strokeCol; c.lineWidth = lw(c, wd); c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(p); }
}

/* ---------- tone ---------- */
export type Tone = (x: number, y: number) => number;
/**
 * The shade on a round form lit from the upper left: 0 in the light, 1 in
 * the dark. On the dark levels the ink is pale, so the marks go where the
 * light falls instead, as on a white-line block.
 */
export function ball(cx: number, cy: number, r: number, lo = 0, hi = 1): Tone {
  const n = night();
  return (x, y) => { const v = lo + (hi - lo) * (0.5 + ((x - cx) * 0.62 + (y - cy) * 0.74) / (r * 1.7)); return clamp01(n ? lo + hi - v : v); };
}
/** Shade running from one point (0) to another (1). */
export function ramp(x0: number, y0: number, x1: number, y1: number, lo = 0, hi = 1): Tone {
  const dx = x1 - x0, dy = y1 - y0, d = dx * dx + dy * dy || 1;
  const n = night();
  return (x, y) => { const v = clamp01(((x - x0) * dx + (y - y0) * dy) / d); return lerp(lo, hi, n ? 1 - v : v); };
}
type Hatch = { ang?: number; gap?: number; w?: number; a?: number; key?: Key; tone?: Tone; bow?: number; col?: string };
/**
 * Engraver's hatching inside a shape. Each line swells where `tone` is
 * dark, thins where it is light and breaks off in the highlights. `bow`
 * bends the lines round a form.
 */
export function hatch(c: Ctx, clip: Path2D | null, bb: Box, o: Hatch = {}) {
  const ang = o.ang ?? -0.9, gap = o.gap ?? 6, w = o.w ?? 1.1;
  const cx = (bb[0] + bb[2]) / 2, cy = (bb[1] + bb[3]) / 2, r = Math.hypot(bb[2] - bb[0], bb[3] - bb[1]) / 2;
  const ux = Math.cos(ang), uy = Math.sin(ang), vx = -uy, vy = ux, st = Math.max(3, Math.min(9, gap * 0.9));
  const P = [new Path2D(), new Path2D(), new Path2D()];
  for (let d = -r; d <= r; d += gap) {
    let pen = -1;
    for (let s = -r; s <= r + st; s += st) {
      const b = o.bow ? o.bow * (1 - (s / r) * (s / r)) * r * 0.25 : 0;
      const x = cx + ux * s + vx * (d + b), y = cy + uy * s + vy * (d + b);
      const inside = x >= bb[0] - st && x <= bb[2] + st && y >= bb[1] - st && y <= bb[3] + st;
      const tn = inside ? (o.tone ? o.tone(x, y) : 1) : 0;
      const k = tn <= 0.1 ? -1 : tn < 0.42 ? 0 : tn < 0.74 ? 1 : 2;
      if (k < 0) { pen = -1; continue; }
      if (k !== pen) { if (pen >= 0) P[pen].lineTo(x, y); P[k].moveTo(x, y); pen = k; } else P[k].lineTo(x, y);
    }
  }
  c.save(); if (clip) c.clip(clip);
  c.strokeStyle = o.col || C(o.key || 'ink', o.a ?? 0.8); c.lineCap = 'butt'; c.lineJoin = 'round';
  [0.55, 1, 1.7].forEach((m, i) => { c.lineWidth = lw(c, w * m); c.stroke(P[i]); });
  c.restore();
}
/** Stipple inside a shape: `n` tries, kept where the tone is dark. */
export function stipple(c: Ctx, clip: Path2D | null, bb: Box, n: number, o: { r?: number; a?: number; key?: Key; tone?: Tone; seed?: number; col?: string } = {}) {
  const r = o.r ?? 1.2, sd = o.seed ?? 1;
  c.save(); if (clip) c.clip(clip);
  c.fillStyle = o.col || C(o.key || 'ink', o.a ?? 0.85); c.beginPath();
  const rr = Math.max(r, 0.5 / (c.getTransform().a || 1));
  for (let i = 0; i < n; i++) {
    const x = lerp(bb[0], bb[2], hash(i * 2.13 + sd)), y = lerp(bb[1], bb[3], hash(i * 3.71 + sd * 7 + 0.5));
    if (o.tone && hash(i * 5.3 + sd * 3) > o.tone(x, y)) continue;
    c.moveTo(x + rr, y); c.arc(x, y, rr, 0, TAU);
  }
  c.fill(); c.restore();
}
/**
 * A vessel, a limb, a hose: a tube along a curve, tapering from `w0` to
 * `w1`, filled, outlined, and ringed with short strokes on its shaded side.
 */
export function tube(c: Ctx, pts: Pt[], w0: number, w1: number, o: { fill?: string; wd?: number; rings?: number; a?: number; per?: number; cap?: boolean; col?: string } = {}) {
  const s = samp(pts, o.per ?? 8), n = s.length, le: Pt[] = [], ri: Pt[] = [], nr: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const a = s[Math.max(0, i - 1)], b = s[Math.min(n - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, w = lerp(w0, w1, i / (n - 1)) / 2;
    le.push([s[i][0] + nx * w, s[i][1] + ny * w]); ri.push([s[i][0] - nx * w, s[i][1] - ny * w]); nr.push([nx, ny, w]);
  }
  const p = poly(le.concat(ri.reverse()), true);
  const col = o.col || C('ink');
  c.fillStyle = o.fill || C('sheet'); c.fill(p);
  if (o.rings !== 0) {
    const every = Math.max(1, Math.round((o.rings ?? 5) / (Math.hypot(s[1][0] - s[0][0], s[1][1] - s[0][1]) || 1)));
    c.strokeStyle = col; c.globalAlpha *= o.a ?? 0.7; c.lineWidth = lw(c, 1); c.lineCap = 'butt'; c.beginPath();
    for (let i = 1; i < n - 1; i += every) {
      const [nx, ny, w] = nr[i], sg = nx * 0.62 + ny * 0.74 >= 0 ? 1 : -1;
      c.moveTo(s[i][0] + nx * sg * w * 0.12, s[i][1] + ny * sg * w * 0.12); c.lineTo(s[i][0] + nx * sg * w, s[i][1] + ny * sg * w);
    }
    c.stroke(); c.globalAlpha /= o.a ?? 0.7;
  }
  c.strokeStyle = col; c.lineWidth = lw(c, o.wd ?? 2); c.lineJoin = 'round'; c.stroke(p);
  return p;
}
/** A patent lead line: a thin line from the part to its numeral, set off the drawing. */
export function lead(c: Ctx, x: number, y: number, lx: number, ly: number, label: string, size = 20, o: { a?: CanvasTextAlign; col?: string; w?: number } = {}) {
  c.strokeStyle = o.col || C('ink', 0.85); c.lineWidth = lw(c, 1.2); c.lineCap = 'round';
  c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(lerp(x, lx, 0.5) + (ly - y) * 0.12, lerp(y, ly, 0.5) - (lx - x) * 0.12, lx, ly); c.stroke();
  const al = o.a || (lx >= x ? 'left' : 'right');
  tx(c, label, lx + (al === 'left' ? 5 : al === 'right' ? -5 : 0), ly + size * 0.34, size, o.col || C('ink'), { a: al, w: o.w ?? 400 });
}

/* ---------- layers ---------- */
type Layer = { cv: HTMLCanvasElement; key: string; res: number; used: number; px: number };
const layers = new Map<string, Layer>();
let clock = 0;
const BUDGET = (window.innerWidth < 900 ? 9 : 26) * 1e6;
/**
 * A plate cut once and laid down from its own small canvas. It is cut again
 * when `key` or the palette changes, or when it is wanted larger than it was
 * cut. `up` cuts it larger than now shown, for a plate about to grow.
 */
export function layer(c: Ctx, name: string, key: string, bx: Box, paint: (c: Ctx) => void, up = 1) {
  const m = c.getTransform();
  let res = (Math.hypot(m.a, m.b) || 1) * up;
  const w = bx[2], h = bx[3];
  if (!(w >= 1 && h >= 1)) return;
  res = Math.min(res, 2600 / Math.max(w, h));
  const full = key + '|' + palKey();
  let e = layers.get(name);
  clock++;
  if (!e || e.key !== full || e.res < res * 0.9) {
    if (!e) { e = { cv: document.createElement('canvas'), key: '', res: 0, used: 0, px: 0 }; layers.set(name, e); }
    const c2 = e.cv.getContext('2d');
    if (!c2) { c.save(); paint(c); c.restore(); return; }
    const pw = Math.max(1, Math.round(w * res)), ph = Math.max(1, Math.round(h * res));
    if (e.cv.width !== pw || e.cv.height !== ph) { e.cv.width = pw; e.cv.height = ph; } else { c2.setTransform(1, 0, 0, 1, 0, 0); c2.clearRect(0, 0, pw, ph); }
    c2.setTransform(res, 0, 0, res, -bx[0] * res, -bx[1] * res);
    c2.globalAlpha = 1; c2.lineJoin = 'round'; c2.lineCap = 'round';
    try { paint(c2); } catch (err) { if (window.console) console.error(name, err); }
    e.key = full; e.res = res; e.px = pw * ph;
    let sum = 0; layers.forEach((v) => { sum += v.px; });
    while (sum > BUDGET) {
      let old: string | null = null, at = clock - 30;
      layers.forEach((v, k) => { if (v.px && v.used < at) { at = v.used; old = k; } });
      if (!old) break;
      const v = layers.get(old)!; sum -= v.px; v.cv.width = 1; v.cv.height = 1; v.px = 0; v.key = '';
    }
  }
  e.used = clock;
  c.drawImage(e.cv, bx[0], bx[1], w, h);
}
