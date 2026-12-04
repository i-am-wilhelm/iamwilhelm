/**
 * The Dual Thing: the toys. Along the mirror's edge, in the order
 * Clement lists them: a top, a bull-roarer, a jointed doll, apples, a
 * tuft of wool, and the mirror. Each is a fine line drawing that lights
 * as the list is read, one after the other.
 */
import { hash, halo, line, memo, phrase, reduce, seg, smooth, stroke, TAU } from '../kit';
import type { Line } from '../kit';
import { GOLD, BONE, childAt, come, mirrorAt, para } from './sky';
import type { Sky } from './sky';

/** Each toy is drawn about the point it stands on, one unit tall or so. */
function toy(i: number, u: number): Line {
  return memo(`dt-toy-${i}-${Math.round(u)}`, () => {
    const ln = line(), X = (x: number) => x * u, Y = (y: number) => -y * u;
    if (i === 0) {
      /* the top, leaning as it spins, and the trace of its foot */
      const k = 0.22, R = (x: number, y: number): [number, number] => [X(x * Math.cos(k) + y * Math.sin(k)), Y(-x * Math.sin(k) + y * Math.cos(k))];
      const P = (f: 'M' | 'L', x: number, y: number) => { const [a, b] = R(x, y); f === 'M' ? ln.M(a, b) : ln.L(a, b); };
      const Q = (cx: number, cy: number, x: number, y: number) => { const [a, b] = R(cx, cy), [d, e] = R(x, y); ln.Q(a, b, d, e); };
      P('M', 0, 0); P('L', -0.32, 0.55); Q(-0.4, 0.66, -0.34, 0.74); Q(0, 1.02, 0.34, 0.74); Q(0.4, 0.66, 0.32, 0.55); P('L', 0, 0);
      P('M', -0.32, 0.55); Q(0, 0.47, 0.32, 0.55); P('M', -0.37, 0.67); Q(0, 0.58, 0.37, 0.67); P('M', 0, 0.9); P('L', 0, 1.1);
      ln.A(X(0.05), Y(0), u * 0.42, u * 0.08, 0.3, 2.7);
    } else if (i === 1) {
      /* the bull-roarer: a slat on its cord */
      ln.M(X(-0.42), Y(0.42)).L(X(0), Y(0.64)).L(X(0.42), Y(0.52)).L(X(0), Y(0.3)).Z().M(X(-0.3), Y(0.43)).L(X(0.3), Y(0.51));
      ln.A(X(0.31), Y(0.51), u * 0.03, u * 0.03);
      ln.M(X(0.33), Y(0.53)).C(X(0.75), Y(0.85), X(0.5), Y(1.25), X(0.05), Y(1.1)).C(X(-0.3), Y(1.0), X(-0.22), Y(0.76), X(0), Y(0.82));
    } else if (i === 2) {
      /* the doll, hung at shoulder, hip and knee */
      ln.A(X(0), Y(1.14), u * 0.11, u * 0.11).M(X(-0.07), Y(1.25)).L(X(-0.05), Y(1.32)).L(X(0.05), Y(1.32)).L(X(0.07), Y(1.25));
      ln.M(X(-0.17), Y(1.0)).L(X(-0.1), Y(0.64)).L(X(-0.15), Y(0.52)).L(X(0.15), Y(0.52)).L(X(0.1), Y(0.64)).L(X(0.17), Y(1.0)).Z();
      ln.M(X(-0.2), Y(0.97)).L(X(-0.3), Y(0.74)).L(X(-0.27), Y(0.52)).M(X(0.2), Y(0.97)).L(X(0.36), Y(0.84)).L(X(0.46), Y(1.02));
      ln.M(X(-0.08), Y(0.5)).L(X(-0.11), Y(0.27)).L(X(-0.14), Y(0.02)).M(X(0.08), Y(0.5)).L(X(0.15), Y(0.28)).L(X(0.13), Y(0.02));
      for (const [x, y] of [[-0.2, 0.97], [0.2, 0.97], [-0.08, 0.5], [0.08, 0.5], [-0.11, 0.27], [0.15, 0.28]]) ln.A(X(x), Y(y), u * 0.024, u * 0.024);
    } else if (i === 3) {
      /* the apples */
      for (const [x, y] of [[-0.22, 0.2], [0.21, 0.2], [0, 0.55]]) {
        ln.A(X(x), Y(y), u * 0.2, u * 0.2).M(X(x - 0.05), Y(y + 0.17)).Q(X(x), Y(y + 0.13), X(x + 0.05), Y(y + 0.17)).M(X(x), Y(y + 0.15)).L(X(x + 0.03), Y(y + 0.27));
      }
      ln.M(X(0.03), Y(0.82)).Q(X(0.16), Y(0.92), X(0.22), Y(0.8)).Q(X(0.1), Y(0.76), X(0.03), Y(0.82));
    } else if (i === 4) {
      /* the tuft of wool: curls, one over another */
      for (let k = 0; k < 15; k++) {
        const ang = hash(k * 1.9) * TAU, r = Math.sqrt(hash(k * 4.3)), cx = Math.cos(ang) * r * 0.3, cy = 0.3 + Math.sin(ang) * r * 0.2, a0 = hash(k * 7.7) * TAU;
        ln.A(X(cx), Y(cy), u * 0.11, u * 0.1, a0, a0 + TAU * 0.78);
      }
    } else {
      /* the mirror: a disc, its rim, a grip */
      ln.A(0, 0, u * 0.3, u * 0.3).A(0, 0, u * 0.24, u * 0.24).M(X(-0.08), Y(-0.3)).L(X(0.08), Y(-0.3)).M(X(0), Y(-0.3)).L(X(0.05), Y(-0.62));
      ln.A(0, 0, u * 0.17, u * 0.17, -2.5, -1.7);
    }
    return ln;
  });
}

export function drawToys(S: Sky) {
  const { c, W, H, P } = S;
  const on = smooth(seg(P.mirror, 0.2, 0.7));
  if (on <= 0.01 || !(W > 0 && H > 0)) return;
  const lede = para('mirrored', 0), base = come(memo('dt-clement', () => phrase(lede, 'Clement lists them')) || lede, 0.8, 0.4);
  if (base <= 0) return;
  const u = S.slim ? 30 : 48, a = on * (S.cap < 1 ? 0.5 : 0.9), kid = childAt(S), mir = mirrorAt(S);
  const xa = S.slim ? W * 0.09 : S.cap < 1 ? W * 0.16 : S.SX - W * 0.1, xb = kid.x - kid.u * 0.95;
  for (let i = 0; i < 6; i++) {
    let p = smooth(seg(base, i * 0.15, i * 0.15 + 0.25));
    if (reduce) p = 1;
    if (p <= 0) continue;
    const x = i < 5 ? xa + ((xb - xa) * i) / 4 : mir.x, y = i < 5 ? S.horizon - 2 : mir.y, s = i < 5 ? u : kid.u * 0.62;
    halo(c, x, i < 5 ? y - s * 0.5 : y, s * 1.3, GOLD, 0.13 * a * p);
    c.save(); c.translate(x, y);
    if (i === 5) c.rotate(-0.12);
    /* it lights gold as it is named, then settles */
    stroke(c, toy(i, s), p, { rgb: p < 1 ? GOLD : i === 5 ? GOLD : BONE, w: 1, a: i === 5 ? a : a * (1 - 0.25 * p), glow: 0.5 + 0.5 * Math.sin(Math.PI * p) });
    c.restore();
  }
}
