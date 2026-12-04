/**
 * The Keeper and the Flame: the Ram. At the line that gives him a ram's
 * heart, Aries is drawn into the stars: its four stars and the bent line
 * that joins them, and round them, faintly, the animal the old charts
 * drew there, lying down with its head turned back.
 */
import { TAU, cache, clamp01, line, reach, rpos, seg, smooth, stroke } from '../kit';
import { ln } from './scene';
import type { Scene } from './scene';

/* The figure in a unit box. East is left, as on a chart: 41 Arietis, then Hamal, Sheratan, Mesarthim. */
const STARS: [number, number, number][] = [[0.06, 0.24, 1.5], [0.62, 0.4, 2.4], [0.8, 0.6, 1.9], [0.88, 0.8, 1.4]];

export function drawRam(K: Scene) {
  const { c, W, H } = K;
  const come = reach(ln('born', 3), 0.92, 0.5), go = reach(ln('liturgy', 1), 0.6, 0.2);
  const a = smooth(seg(come, 0, 0.25)) * (1 - 0.8 * go) * (1 - K.d);
  if (a <= 0.01 || !(W > 0 && H > 0)) return;
  const bw = K.tight ? W * 0.56 : Math.min(W * 0.22, 330), bh = bw * 0.62;
  const bx = K.tight ? W * 0.36 : W * 0.56, by = K.tight ? H * 0.045 : H * 0.09;
  const X = (u: number) => bx + u * bw, Y = (v: number) => by + v * bh, cap = K.cap;
  /* it draws itself in as the line comes up, and then it is a fixed thing in the sky */
  cache(c, 'kf-ram', `${Math.round(bx)},${Math.round(by)},${Math.round(bw)}|${Math.round(come * 60)}|${Math.round(a * 30)}`, [bx - 18, by - 14, bw + 36, bh + 30], (c2) => {
    c2.save();
    /* the animal, in profile, head down: back and rump, belly, the neck and the long face, four legs, a tail */
    const back = line().M(X(0.0), Y(0.46)).Q(X(-0.02), Y(0.3), X(0.06), Y(0.24)).C(X(0.2), Y(0.12), X(0.42), Y(0.14), X(0.56), Y(0.22))
      .C(X(0.66), Y(0.26), X(0.76), Y(0.36), X(0.82), Y(0.52)).L(X(0.93), Y(0.78)).Q(X(0.95), Y(0.88), X(0.88), Y(0.88)).L(X(0.74), Y(0.74))
      .Q(X(0.66), Y(0.7), X(0.6), Y(0.6));
    const belly = line().M(X(0.6), Y(0.6)).Q(X(0.56), Y(0.7), X(0.5), Y(0.68)).C(X(0.4), Y(0.74), X(0.28), Y(0.72), X(0.2), Y(0.66)).Q(X(0.1), Y(0.66), X(0.05), Y(0.56)).Q(X(0.0), Y(0.52), X(0.0), Y(0.46));
    const legs = line();
    for (const [u, lean] of [[0.09, -0.03], [0.18, 0.02], [0.44, -0.02], [0.52, 0.03]]) legs.M(X(u), Y(0.64)).L(X(u + lean * 0.4), Y(0.84)).L(X(u + lean), Y(1.02)).L(X(u + lean + 0.035), Y(1.02));
    legs.M(X(0.01), Y(0.3)).Q(X(-0.05), Y(0.36), X(-0.03), Y(0.48));
    /* the horn, wound once and a half round the ear */
    const horn = line().M(X(0.6), Y(0.26));
    for (let i = 1; i <= 40; i++) { const k = i / 40, ang = -2.5 + k * 8.2, r = bw * 0.125 * (1 - k * 0.78); horn.L(X(0.7) + Math.cos(ang) * r, Y(0.5) + Math.sin(ang) * r); }
    stroke(c2, back, seg(come, 0.2, 0.75), { rgb: '246,231,178', w: 1.1, a: Math.min(cap, 0.34) * a });
    stroke(c2, belly, seg(come, 0.4, 0.85), { rgb: '246,231,178', w: 1.1, a: Math.min(cap, 0.3) * a });
    stroke(c2, legs, seg(come, 0.55, 1), { rgb: '246,231,178', w: 1, a: Math.min(cap, 0.28) * a });
    stroke(c2, horn, seg(come, 0.45, 1), { rgb: '246,231,178', w: 1.2, a: Math.min(cap, 0.44) * a });
    /* the line that joins the four */
    const join = line().M(X(STARS[0][0]), Y(STARS[0][1]));
    for (let i = 1; i < STARS.length; i++) join.L(X(STARS[i][0]), Y(STARS[i][1]));
    stroke(c2, join, seg(come, 0.05, 0.6), { rgb: '255,240,200', w: 1.2, a: Math.min(cap, 0.6) * a });
    /* and the four stars, each with a short cross of light */
    STARS.forEach(([u, v, r], i) => {
      const on = clamp01(seg(come, 0.02 + i * 0.12, 0.2 + i * 0.12)) * a;
      if (on <= 0.01) return;
      const x = X(u), y = Y(v), R = r * (K.tight ? 1 : 1.25);
      c2.fillStyle = `rgba(255,244,214,${(Math.min(cap, 0.95) * on).toFixed(3)})`;
      c2.beginPath(); c2.arc(x, y, rpos(R), 0, TAU); c2.fill();
      c2.strokeStyle = `rgba(255,244,214,${(Math.min(cap, 0.5) * on).toFixed(3)})`; c2.lineWidth = 1;
      c2.beginPath(); c2.moveTo(x - R * 3.2, y); c2.lineTo(x + R * 3.2, y); c2.moveTo(x, y - R * 3.2); c2.lineTo(x, y + R * 3.2); c2.stroke();
    });
    c2.restore();
  });
}
