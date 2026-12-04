/**
 * Equal Volume: the cracks. Each one starts as a hairline at the rim.
 * With every hand that reaches in, the ones already there run on, fork,
 * and a new one starts beside them.
 *
 * A crack is kept in the bowl's own units (x in widths from the centre,
 * y in heights down from the lip) so the gold can be laid along the very
 * same lines later.
 */
import { clamp01, hash, lerp, memo, reduce } from '../kit';

interface Geom { w: number; h: number; cx: number; cy: number; y0: number }
export interface Crack { main: number[][]; cum: number[]; len: number; twigs: { at: number; pts: number[][] }[] }

export function cracks(): Crack[] {
  return memo('ev-cracks', () => {
    const starts = [-0.3, 0.22, -0.05, 0.38, -0.42];
    return starts.map((sx, j) => {
      /* it begins on the near edge of the lip */
      const sy = 0.113 * Math.sqrt(Math.max(0, 1 - 4 * sx * sx));
      const ex = sx * 0.4 + (hash(j * 3.3) - 0.5) * 0.16, ey = 0.52 + 0.26 * hash(j * 7.9 + 1);
      const main: number[][] = [], n = 11;
      for (let i = 0; i <= n; i++) {
        const t = i / n, jit = i && i < n ? (hash(j * 31 + i * 5.3) - 0.5) * 0.055 : 0;
        main.push([lerp(sx, ex, t) + jit, lerp(sy, ey, t) + jit * 0.35]);
      }
      const cum = [0];
      for (let i = 1; i <= n; i++) cum.push(cum[i - 1] + Math.hypot(main[i][0] - main[i - 1][0], (main[i][1] - main[i - 1][1]) * 0.62));
      const len = cum[n] || 1, out = sx < 0 ? -1 : 1;
      const twigs = [4, 7].map((i, q) => {
        const [x, y] = main[i], dir = q === 0 ? -out : out, L = q === 0 ? 0.12 : 0.065;
        return { at: cum[i] / len, pts: [[x, y], [x + dir * L * 0.45, y + L * 0.5 + (hash(j * 13 + q) - 0.5) * 0.03], [x + dir * L, y + L * 0.62]] };
      });
      return { main, cum, len, twigs };
    });
  });
}

/** Lay the path of one crack, as far as it has run, onto the context. */
export function seam(c: CanvasRenderingContext2D, g: Geom, cr: Crack, f: number, ox = 0, oy = 0, twigs = true) {
  const X = (p: number[]) => g.cx + p[0] * g.w + ox, Y = (p: number[]) => g.y0 + p[1] * g.h + oy;
  const run = clamp01(f) * cr.len, m = cr.main;
  c.beginPath(); c.moveTo(X(m[0]), Y(m[0]));
  for (let i = 1; i < m.length; i++) {
    if (cr.cum[i] <= run) { c.lineTo(X(m[i]), Y(m[i])); continue; }
    const k = (run - cr.cum[i - 1]) / ((cr.cum[i] - cr.cum[i - 1]) || 1);
    if (k > 0) c.lineTo(lerp(X(m[i - 1]), X(m[i]), k), lerp(Y(m[i - 1]), Y(m[i]), k));
    break;
  }
  if (!twigs) return;
  for (const tw of cr.twigs) {
    const k = clamp01((f - tw.at) * 4);
    if (k <= 0) continue;
    const p = tw.pts, k1 = clamp01(k * 2), k2 = clamp01(k * 2 - 1);
    c.moveTo(X(p[0]), Y(p[0]));
    c.lineTo(lerp(X(p[0]), X(p[1]), k1), lerp(Y(p[0]), Y(p[1]), k1));
    if (k2 > 0) c.lineTo(lerp(X(p[1]), X(p[2]), k2), lerp(Y(p[1]), Y(p[2]), k2));
  }
}

/** A point part of the way along a crack. */
export function pointAt(g: Geom, cr: Crack, f: number): [number, number] {
  const run = clamp01(f) * cr.len, m = cr.main;
  for (let i = 1; i < m.length; i++) {
    if (cr.cum[i] < run) continue;
    const k = (run - cr.cum[i - 1]) / ((cr.cum[i] - cr.cum[i - 1]) || 1);
    return [g.cx + lerp(m[i - 1][0], m[i][0], k) * g.w, g.y0 + lerp(m[i - 1][1], m[i][1], k) * g.h];
  }
  const e = m[m.length - 1];
  return [g.cx + e[0] * g.w, g.y0 + e[1] * g.h];
}

let grown = 0, seen = 0;

/** `n` hands have reached in so far. The cracks run on toward that count. */
export function drawCracks(c: CanvasRenderingContext2D, g: Geom, n: number, gold: number) {
  const now = typeof performance !== 'undefined' ? performance.now() : 0;
  const dt = Math.min(0.05, Math.max(0, (now - seen) / 1000)); seen = now;
  const want = Math.max(0, Math.min(6, n || 0));
  grown = reduce ? want : grown + (want - grown) * (1 - Math.pow(0.06, dt));
  /* once the gold goes in, the dark gives way to it */
  const a = clamp01(1 - (gold || 0) * 4);
  if (a <= 0.01 || grown <= 0.01 || !(g.w > 2)) return;
  const s = Math.max(1, Math.min(1.6, g.w / 170));
  c.save();
  c.lineCap = 'round'; c.lineJoin = 'round';
  cracks().forEach((cr, j) => {
    const f = clamp01((grown - j) * 0.45);
    if (f <= 0) return;
    /* the far lip of the crack, lit */
    seam(c, g, cr, f, 0.9, 0.5);
    c.strokeStyle = `rgba(230,176,144,${(0.26 * a).toFixed(3)})`; c.lineWidth = 0.8 * s; c.stroke();
    /* the crack: a hairline at its tip, wider where it has been open longest */
    seam(c, g, cr, f);
    c.strokeStyle = `rgba(16,8,6,${(0.94 * a).toFixed(3)})`; c.lineWidth = 0.75 * s; c.stroke();
    seam(c, g, cr, f * 0.6, 0, 0, false);
    c.lineWidth = 1.6 * s; c.stroke();
  });
  c.restore();
}
