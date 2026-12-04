/**
 * PHARMAKON: two altars facing each other. At the line that names them,
 * two altars stand at the edge of the pool with the censer between: each
 * a block on a moulded foot under a cornice, with steps coming down on
 * the side toward the other, and a fire on top. No one else is there.
 */
import { cache, line, reach, reduce, stroke } from '../kit';
import { flame } from '../flame';
import { censerAt, css, GOLD, mix, q, L, span, VENOM } from './nave';
import type { Nave } from './nave';

export function drawAltars(N: Nave) {
  const { c, W, H, py } = N;
  const first = q('section[data-mode="altars"] .altars .l');
  const on = span(first, L('sovereign', 3), 0.94, 0.62, 0.5, 0.15), p = reach(first, 0.92, 0.4);
  if (on <= 0.01 || !(W > 0 && H > 0)) return;
  const u = N.slim ? 46 : 78, mid = N.slim ? W * 0.5 : censerAt(N).x, off = N.slim ? W * 0.5 - u * 0.62 - 6 : Math.min(W * 0.17, 236), a = Math.min(N.cap, 0.85) * on, base = py - 1;
  const t = reduce ? 0 : N.t;
  for (const side of [-1, 1]) {
    const ax = mid + side * off, f = -side; /* f: which way it faces, toward the other */
    cache(c, side < 0 ? 'ph-altar-l' : 'ph-altar-r', `${Math.round(ax)},${Math.round(base)},${u}|${Math.round(p * 40)}|${Math.round(a * 20)}`, [ax - u * 1.12, base - u * 1.02, u * 2.24, u * 1.06], (c2) => {
      const X = (v: number) => ax + f * v * u, Y = (v: number) => base - v * u;
      c2.save();
      /* the block stands dark, so the pool does not show through it */
      c2.fillStyle = `rgba(8,6,16,${(0.86 * on).toFixed(3)})`;
      c2.fillRect(Math.min(X(-0.36), X(0.36)), Y(0.88), u * 0.72, u * 0.88);
      const ink = { rgb: '236,206,156', w: 1.1, a, glow: 0.6 };
      /* foot, die and cornice */
      stroke(c2, line().M(X(-0.36), Y(0)).L(X(-0.36), Y(0.08)).L(X(-0.3), Y(0.1)).L(X(-0.3), Y(0.76)).L(X(-0.38), Y(0.8)).L(X(-0.38), Y(0.88)).L(X(0.38), Y(0.88)).L(X(0.38), Y(0.8)).L(X(0.3), Y(0.76)).L(X(0.3), Y(0.1)).L(X(0.36), Y(0.08)).L(X(0.36), Y(0)), p, ink);
      stroke(c2, line().M(X(-0.3), Y(0.1)).L(X(0.3), Y(0.1)).M(X(-0.3), Y(0.76)).L(X(0.3), Y(0.76)), Math.max(0, p * 1.4 - 0.4), { ...ink, a: a * 0.6, glow: 0.3 });
      /* a panel on its face, and a garland hung across it */
      stroke(c2, line().M(X(-0.2), Y(0.2)).L(X(-0.2), Y(0.66)).L(X(0.2), Y(0.66)).L(X(0.2), Y(0.2)).L(X(-0.2), Y(0.2)).M(X(-0.2), Y(0.58)).Q(X(0), Y(0.36), X(0.2), Y(0.58)), Math.max(0, p * 1.5 - 0.5), { ...ink, w: 0.8, a: a * 0.42, glow: 0.2 });
      /* the horns of the altar */
      stroke(c2, line().M(X(-0.38), Y(0.88)).Q(X(-0.38), Y(0.98), X(-0.28), Y(0.94)).M(X(0.38), Y(0.88)).Q(X(0.38), Y(0.98), X(0.28), Y(0.94)), Math.max(0, p * 1.5 - 0.5), ink);
      /* the steps, on the side toward the other altar */
      stroke(c2, line().M(X(0.36), Y(0.36)).L(X(0.58), Y(0.36)).L(X(0.58), Y(0.24)).L(X(0.8), Y(0.24)).L(X(0.8), Y(0.12)).L(X(1.02), Y(0.12)).L(X(1.02), Y(0)), Math.max(0, p * 1.3 - 0.3), { ...ink, a: a * 0.8 });
      c2.restore();
    });
    /* its fire */
    if (p > 0.6) {
      const col = side < 0 ? GOLD : mix(GOLD, VENOM, 0.35);
      flame(c, ax, base - u * 0.9, u * 0.42, t, { rgb: css(col), core: css(mix(col, [255, 255, 255], 0.6)), a: a * Math.min(1, (p - 0.6) * 4), seed: side + 3, halo: 2.4, w: 1.2 });
    }
  }
}
