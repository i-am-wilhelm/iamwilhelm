/**
 * The Dual Thing: the marker. Where the same syllables say grave and
 * say sign, a small grave stele stands at the foot of the sky: a slab on
 * two steps, a palmette for its crown, and a fillet tied round the shaft.
 */
import { cache, line, reduce, seg, smooth, stroke, fillOf, TAU } from '../kit';
import { BONE, GOLD, STEEL, come, para } from './sky';
import type { Sky } from './sky';

export function drawStele(S: Sky) {
  const { c, W, H, P } = S;
  const on = smooth(seg(P.bottle, 0.25, 0.7));
  let p = come(para('kept', 1), 1.05, 0.68);
  if (reduce) p = p > 0 ? 1 : 0;
  if (on <= 0.01 || p <= 0.01 || !(W > 0 && H > 0)) return;
  const h = S.slim ? H * 0.2 : H * 0.27, x0 = S.slim ? W * 0.5 : S.SX + W * 0.06, yb = H * (S.slim ? 0.95 : 0.92);
  const a = on * (S.cap < 1 ? 0.5 : 0.8);
  cache(c, 'dt-stele', `${Math.round(x0)},${Math.round(yb)},${Math.round(h)}|${Math.round(p * 40)}|${Math.round(a * 25)}`, [x0 - h * 0.6, yb - h * 1.08, h * 1.2, h * 1.14], (c2) => {
    const X = (u: number) => x0 + u * h, Y = (v: number) => yb - v * h;
    /* the ground, a low mound */
    const ground = line().M(X(-0.55), Y(0)).Q(X(0), Y(0.03), X(0.55), Y(0));
    stroke(c2, ground, seg(p, 0, 0.25), { rgb: STEEL, w: 0.8, a: a * 0.5, glow: 0 });
    /* two steps and the slab, narrowing as it rises */
    const slab = line()
      .M(X(-0.2), Y(0)).L(X(-0.2), Y(0.05)).L(X(-0.15), Y(0.05)).L(X(-0.15), Y(0.1)).L(X(-0.1), Y(0.1))
      .L(X(-0.085), Y(0.74)).L(X(-0.105), Y(0.74)).L(X(-0.105), Y(0.775)).L(X(0.105), Y(0.775)).L(X(0.105), Y(0.74)).L(X(0.085), Y(0.74))
      .L(X(0.1), Y(0.1)).L(X(0.15), Y(0.1)).L(X(0.15), Y(0.05)).L(X(0.2), Y(0.05)).L(X(0.2), Y(0)).Z();
    const ps = seg(p, 0.05, 0.6);
    fillOf(c2, slab, STEEL, 0.08 * a * ps);
    stroke(c2, slab, ps, { rgb: BONE, w: 1.1, a, glow: 1.2 });
    /* the crown: two volutes, and a palmette opening above them */
    const crown = line();
    for (const sd of [-1, 1]) {
      crown.M(X(0), Y(0.775));
      for (let i = 1; i <= 22; i++) { const th = (i / 22) * TAU * 1.25, r = 0.05 * (1 - i / 30); crown.L(X(sd * (0.055 - Math.cos(th) * r)), Y(0.815 + Math.sin(th) * r * 0.9)); }
    }
    for (let k = -3; k <= 3; k++) {
      const ang = (k / 3) * 1.05, len = 0.2 - Math.abs(k) * 0.022, tx = Math.sin(ang) * len, ty = Math.cos(ang) * len;
      crown.M(X(0), Y(0.8)).Q(X(tx * 0.9 - Math.cos(ang) * 0.03), Y(0.8 + ty * 0.5), X(tx), Y(0.8 + ty)).Q(X(tx * 0.5 + Math.cos(ang) * 0.03), Y(0.8 + ty * 0.6), X(0), Y(0.8));
    }
    stroke(c2, crown, seg(p, 0.45, 0.9), { rgb: BONE, w: 0.9, a: a * 0.9, glow: 0.5 });
    /* the fillet, knotted, its two ends hanging */
    const band = line().M(X(-0.094), Y(0.5)).Q(X(0), Y(0.485), X(0.094), Y(0.5)).M(X(-0.093), Y(0.465)).Q(X(0), Y(0.45), X(0.093), Y(0.465))
      .M(X(0.094), Y(0.485)).Q(X(0.15), Y(0.4), X(0.125), Y(0.3)).M(X(0.094), Y(0.48)).Q(X(0.2), Y(0.43), X(0.185), Y(0.34));
    stroke(c2, band, seg(p, 0.7, 1), { rgb: GOLD, w: 1, a: a * 0.95, glow: 0.8 });
  });
}
