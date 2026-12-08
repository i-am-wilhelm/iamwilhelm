/**
 * True Amazons, step VIII: her hair, strand by strand, for the painted
 * portrait (scene-portrait.ts draws it).
 *
 * The hair falls in three layers: a back layer behind the neck and the far
 * shoulder, a middle one off the back of the skull, and the front locks
 * that come down past the ear and over the near shoulder. Every strand is
 * a pen path sampled from root to tip with its running length, so any part
 * of it can be drawn: the stain enters at the root and travels to the tip,
 * the front locks first and brightest, the back layer last and darkest.
 *
 * Drawn in the portrait's own units, 240 wide by 300 tall.
 */
import { clamp01, hash, lerp } from '../kit';

type P = [number, number];
type Guide = [P, P, P, P];
export type Strand = {
  x: number[]; y: number[]; cum: number[]; len: number;
  /** 0 the back layer, 1 the middle, 2 the front locks. */
  layer: number;
  /** How late the stain reaches this strand, 0 to 1. */
  k: number;
  /** A lighter or a darker hair. */
  tone: number;
};

const bez = (g: Guide, t: number): P => {
  const u = 1 - t;
  return [u * u * u * g[0][0] + 3 * u * u * t * g[1][0] + 3 * u * t * t * g[2][0] + t * t * t * g[3][0], u * u * u * g[0][1] + 3 * u * u * t * g[1][1] + 3 * u * t * t * g[2][1] + t * t * t * g[3][1]];
};
const between = (a: Guide, b: Guide, u: number): Guide => a.map((p, i) => [lerp(p[0], b[i][0], u), lerp(p[1], b[i][1], u)]) as Guide;

const quad = (r: [P, P, P], t: number): P => { const u = 1 - t; return [u * u * r[0][0] + 2 * u * t * r[1][0] + t * t * r[2][0], u * u * r[0][1] + 2 * u * t * r[1][1] + t * t * r[2][1]]; };

/*
 * Each layer runs between two edge strands; `late` is when the stain gets
 * to it. The middle and front layers are rooted along the line of the
 * skull (`roots`, forehead to crown), so the top of the hair is the dome
 * of the head and every strand turns over it before it falls.
 */
type Layer = { a: Guide; b: Guide; roots?: [P, P, P]; n: number; late: [number, number] };
export const LAYERS: Layer[] = [
  { a: [[144, 96], [112, 150], [80, 196], [56, 258]], b: [[186, 96], [220, 140], [214, 214], [221, 284]], n: 26, late: [0.6, 1] },
  { a: [[110, 50], [150, 66], [163, 170], [151, 291]], b: [[158, 40], [208, 46], [207, 160], [203, 287]], roots: [[110, 50], [128, 33], [158, 40]], n: 28, late: [0.25, 0.66] },
  { a: [[98, 69], [116, 90], [133, 170], [113, 284]], b: [[116, 46], [150, 100], [153, 196], [142, 293]], roots: [[98, 69], [100, 55], [116, 46]], n: 18, late: [0, 0.3] },
];

const M = 28;
function build(layer: number, i: number): Strand {
  const L = LAYERS[layer], seed = layer * 100 + i;
  const u = clamp01((i + 0.5 + (hash(seed) - 0.5) * 0.7) / L.n), g = between(L.a, L.b, u);
  if (L.roots) g[0] = quad(L.roots, u);
  /* a wave that grows toward the tip, so the hair falls in locks and not in wires */
  const amp = 1.2 + hash(seed * 3.1) * 2.6, freq = 5 + hash(seed * 5.3) * 5, ph = hash(seed * 7.7) * 6.28 + Math.floor(i / 3) * 1.3;
  const x: number[] = [], y: number[] = [], cum: number[] = [];
  let len = 0;
  for (let j = 0; j < M; j++) {
    const t = j / (M - 1), p = bez(g, t), q = bez(g, Math.min(1, t + 0.02)), r = bez(g, Math.max(0, t - 0.02));
    const dx = q[0] - r[0], dy = q[1] - r[1], l = Math.hypot(dx, dy) || 1, w = Math.sin(t * freq + ph) * amp * Math.pow(t, 1.3);
    x.push(p[0] - (dy / l) * w); y.push(p[1] + (dx / l) * w);
    if (j) len += Math.hypot(x[j] - x[j - 1], y[j] - y[j - 1]);
    cum.push(len);
  }
  return { x, y, cum, len, layer, k: lerp(L.late[0], L.late[1], hash(seed * 12.9)), tone: hash(seed * 2.3) };
}

export const STRANDS: Strand[][] = LAYERS.map((L, layer) => Array.from({ length: L.n }, (_, i) => build(layer, i)));

/** The outline of a layer's whole mass: down one edge strand and back up the other. */
export function mass(c: CanvasRenderingContext2D, layer: number, grow = 3) {
  const L = LAYERS[layer];
  c.beginPath();
  for (let j = 0; j <= 24; j++) { const p = bez(L.a, j / 24), q = bez(L.b, j / 24), l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; const X = p[0] - ((q[0] - p[0]) / l) * grow, Y = p[1] - ((q[1] - p[1]) / l) * grow; if (j) c.lineTo(X, Y); else c.moveTo(X, Y); }
  for (let j = 24; j >= 0; j--) { const p = bez(L.a, j / 24), q = bez(L.b, j / 24), l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; c.lineTo(q[0] + ((q[0] - p[0]) / l) * grow, q[1] + ((q[1] - p[1]) / l) * grow); }
  if (L.roots) for (let j = 11; j >= 1; j--) { const p = quad(L.roots, j / 12); c.lineTo(p[0] - grow * 0.4, p[1] - grow * 0.8); }
  c.closePath();
}

/** Lay the part of a strand between fractions `a` and `b` of its length into the current path. */
export function part(c: CanvasRenderingContext2D, s: Strand, a: number, b: number, dx = 0, dy = 0) {
  if (b - a < 0.004) return;
  const A = a * s.len, B = b * s.len, n = s.x.length;
  let open = false;
  for (let i = 1; i < n; i++) {
    const c0 = s.cum[i - 1], c1 = s.cum[i];
    if (c1 < A) continue;
    if (c0 > B) break;
    const d = c1 - c0 || 1e-6, t0 = c0 < A ? (A - c0) / d : 0, t1 = c1 > B ? (B - c0) / d : 1;
    if (!open) { c.moveTo(lerp(s.x[i - 1], s.x[i], t0) + dx, lerp(s.y[i - 1], s.y[i], t0) + dy); open = true; }
    c.lineTo(lerp(s.x[i - 1], s.x[i], t1) + dx, lerp(s.y[i - 1], s.y[i], t1) + dy);
  }
}

/** How far down a strand the stain has come when the stain as a whole is `d` of the way in. */
export const front = (d: number, k: number) => clamp01(d * 1.9 - k * 0.9);
