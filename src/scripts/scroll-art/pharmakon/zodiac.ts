/**
 * PHARMAKON: the Fish and the Maiden. Pisces on one side of the moon and
 * Virgo on the other, from the kit's real star positions: their stars
 * come out and their lines are drawn in as the line that names them
 * arrives. On a phone the moon stands in the corner with no sky to its
 * right, so the Maiden hangs just under it.
 */
import { reach, reduce } from '../kit';
import { constellation } from '../constellation';
import { L } from './nave';
import type { Nave } from './nave';

export function drawZodiac(N: Nave) {
  const { c, W, H, mx, my, R } = N;
  const p = reach(L('born', 4), 0.92, 0.38), keep = 1 - 0.7 * reach(L('veil', 1), 0.85, 0.4), gone = 1 - reach(L('pharmakon', 1), 0.9, 0.5);
  const a = Math.min(N.cap, 0.9) * keep * gone;
  if (p <= 0 || a <= 0.01) return;
  const t = reduce ? 0 : N.t, o = { rgb: '243,236,216', a, t, w: 0.8, lines: 0.55 };
  if (N.slim) {
    constellation(c, 'pisces', W * 0.06, H * 0.05, W * 0.62, H * 0.15, p, o);
    constellation(c, 'virgo', W * 0.5, my + R * 1.9, W * 0.44, H * 0.12, p, o);
  } else {
    const w = Math.min(R * 3.6, mx - R * 1.6 - W * 0.42);
    constellation(c, 'pisces', mx - R * 1.5 - w, my - R * 1.25, w, R * 2.5, p, o);
    constellation(c, 'virgo', mx + R * 1.45, my - R * 1.1, Math.min(R * 2.9, W - mx - R * 1.6), R * 2.2, p, o);
  }
}
