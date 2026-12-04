/**
 * The Dual Thing: the shell. The egg had only its glow and the dust on
 * its surface; now it has a faint ovoid shell in two halves that meet
 * along a jagged seam. The page's crack runs down that seam, and as it
 * grows the halves lean apart from the foot.
 */
import { hash, line, reduce, seg, smooth, stroke } from '../kit';
import type { Sky } from './sky';

export function drawEgg(S: Sky) {
  const { c, P } = S, a = P.egg * (S.slim ? 0.3 : 0.38);
  if (a <= 0.01 || !(S.R > 4)) return;
  const rx = S.R * 0.78, ry = S.R * 1.02, p = reduce ? 1 : smooth(S.t / 2.4);
  const open = smooth(seg(P.crack, 0.15, 0.9)), deep = ry * (0.25 + 1.1 * open), m = 9;
  for (const side of [-1, 1]) {
    for (const f of [1, 0.94]) {
      const ln = line(), ang = side * open * 0.05, ca = Math.cos(ang), sa = Math.sin(ang);
      const put = (x: number, y: number, first: boolean) => {
        /* each half turns about the foot of the egg */
        const dy = y - ry, X = S.ecx + side * open * S.R * 0.03 + x * ca - dy * sa, Y = S.ecy + ry + x * sa + dy * ca;
        first ? ln.M(X, Y) : ln.L(X, Y);
      };
      /* the broken edge, from the depth the crack has reached up to the crown: the same teeth on both halves */
      if (f === 1) for (let j = m; j >= 1; j--) put((hash(j * 3.7) - 0.5) * rx * 0.1, -ry + (deep * j) / m, j === m);
      /* then round the outside, a little narrower at the crown than at the foot */
      const n = 44;
      for (let i = 0; i <= n; i++) {
        const th = (Math.PI * i) / n, wide = 1 - 0.1 * Math.cos(th);
        put(side * rx * f * Math.sin(th) * wide, -ry * f * Math.cos(th), f !== 1 && i === 0);
      }
      stroke(c, ln, p, { rgb: '255,236,190', w: f === 1 ? 1 : 0.6, a: f === 1 ? a : a * 0.3, glow: f === 1 ? 0.6 : 0 });
    }
  }
}
