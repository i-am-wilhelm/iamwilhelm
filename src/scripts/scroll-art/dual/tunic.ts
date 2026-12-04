/**
 * The Dual Thing: the tunic. Inside the sheath the page already draws, an
 * empty chiton hangs round the rising breath: pinned at the shoulders,
 * belted, bloused over the belt, its folds falling to the hem and moving
 * a little as the breath goes up through the neck of it.
 */
import { cache, line, reduce, seg, smooth, stroke } from '../kit';
import { BONE, GOLD, come, para, rgba } from './sky';
import type { Sky } from './sky';

export function drawTunic(S: Sky) {
  const { c, W, H, P } = S;
  const on = smooth(seg(P.sheath, 0.2, 0.75));
  let p = come(para('clothed', 0), 0.9, 0.35);
  if (reduce) p = p > 0 ? 1 : 0;
  if (on <= 0.01 || p <= 0.01 || !(W > 0 && H > 0)) return;
  const rx = Math.min(W, H) * 0.2, ry = rx * 1.22, x0 = S.SX, y0 = S.ecy, a = on * (S.cap < 1 ? 0.5 : 0.78);
  const X = (u: number) => x0 + u * rx, Y = (v: number) => y0 + v * ry;
  cache(c, 'dt-tunic', `${Math.round(x0)},${Math.round(y0)},${Math.round(rx)}|${Math.round(p * 40)}|${Math.round(a * 25)}`, [x0 - rx, y0 - ry * 1.02, rx * 2, ry * 2.1], (c2) => {
    const body = line();
    for (const sd of [-1, 1]) {
      /* neck to shoulder, the short sleeve, down the side to the belt, the overfold, the skirt */
      body.M(X(0), Y(-0.74)).Q(X(sd * 0.14), Y(-0.76), X(sd * 0.2), Y(-0.9)).L(X(sd * 0.6), Y(-0.9))
        .Q(X(sd * 0.82), Y(-0.78), X(sd * 0.86), Y(-0.55)).L(X(sd * 0.62), Y(-0.5))
        .Q(X(sd * 0.55), Y(-0.3), X(sd * 0.56), Y(-0.06))
        .Q(X(sd * 0.72), Y(0.04), X(sd * 0.6), Y(0.15))
        .Q(X(sd * 0.66), Y(0.6), X(sd * 0.76), Y(0.95));
    }
    /* the hem, scalloped where the folds end */
    body.M(X(-0.76), Y(0.95));
    for (let i = 0; i < 8; i++) { const u0 = -0.76 + (1.52 * i) / 8, u1 = u0 + 1.52 / 8; body.Q(X((u0 + u1) / 2), Y(i % 2 ? 1.0 : 0.97), X(u1), Y(0.95)); }
    stroke(c2, body, seg(p, 0, 0.7), { rgb: BONE, w: 1.2, a, glow: 1.2 });
    /* the belt and the edge of the overfold */
    const belt = line().M(X(-0.56), Y(-0.06)).Q(X(0), Y(-0.01), X(0.56), Y(-0.06)).M(X(-0.6), Y(0.15));
    for (let i = 0; i < 6; i++) { const u0 = -0.6 + (1.2 * i) / 6, u1 = u0 + 0.2; belt.Q(X((u0 + u1) / 2), Y(i % 2 ? 0.2 : 0.13), X(u1), Y(0.15)); }
    stroke(c2, belt, seg(p, 0.5, 0.95), { rgb: BONE, w: 0.9, a: a * 0.8, glow: 0.3 });
    /* the two pins */
    const pins = line();
    for (const sd of [-1, 1]) pins.A(X(sd * 0.42), Y(-0.9), rx * 0.035, rx * 0.035);
    stroke(c2, pins, seg(p, 0.6, 1), { rgb: GOLD, w: 1, a, glow: 0.8 });
  });
  /* the folds: drawn each frame, since they move */
  const t = reduce ? 0 : S.t, pf = seg(p, 0.4, 1);
  if (pf <= 0) return;
  c.save();
  c.lineCap = 'round';
  c.beginPath();
  for (let i = 0; i < 9; i++) {
    const u = -0.52 + (1.04 * i) / 8, sway = Math.sin(t * 0.7 + i * 1.3) * rx * 0.018;
    c.moveTo(X(u * 0.98), Y(0.2)); c.quadraticCurveTo(X(u * 1.1) + sway * 0.4, Y(0.2 + 0.4 * pf), X(u * 1.28) + sway, Y(0.2 + 0.72 * pf));
  }
  for (let i = 0; i < 5; i++) {
    const u = -0.4 + (0.8 * i) / 4;
    c.moveTo(X(u), Y(-0.86)); c.quadraticCurveTo(X(u * 0.8), Y(-0.86 + 0.4 * pf), X(u * 0.9), Y(-0.86 + 0.76 * pf));
  }
  c.strokeStyle = rgba(BONE, 0.3 * a * pf); c.lineWidth = 0.8; c.stroke();
  c.restore();
}
