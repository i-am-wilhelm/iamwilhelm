/**
 * The Pretty Toy: what the flower stands on, and what stands in for it.
 *
 *   drawBulb     the bulb in its tunic and the roots under it, in the soil
 *                below the waterline, shown as the page sinks
 *   drawFissure  the ground opening from the foot of the stem
 *   drawFaces    the reflection ceasing to be the flower's: a girl's face,
 *                then the twin sister's
 *   drawMarble   the boy as a statue bent over the pool, and still there in
 *                the dark water at the bottom of the page
 */
import { clamp01, fillOf, halo, hash, lerp, line, seg, smooth, stroke } from '../kit';
import { mirrorY } from './scene';
import type { Scene } from './scene';

const TUNIC = '214,178,120', ROOT = '233,227,212', PETAL = '241,232,194', MARBLE = '226,226,220', CUP = '227,154,60';

/* ---------------- the bulb ---------------- */
export function drawBulb(S: Scene) {
  const { c, t } = S;
  const p = seg(S.depth, 0.24, 0.62);
  if (p <= 0) return;
  const a = S.cap * 0.9;
  const R = Math.max(13, S.r * 0.62);
  const x = S.bx, y0 = S.by, cy = y0 + R * 1.7;
  /* the neck comes down from the stem's foot and swells into the bulb */
  const left = line().M(x - R * 0.14, y0).C(x - R * 0.2, y0 + R * 0.7, x - R * 1.05, cy - R * 0.5, x - R * 0.95, cy + R * 0.25).C(x - R * 0.85, cy + R * 0.85, x - R * 0.3, cy + R * 0.95, x, cy + R * 0.95);
  const right = line().M(x + R * 0.14, y0).C(x + R * 0.2, y0 + R * 0.7, x + R * 1.05, cy - R * 0.5, x + R * 0.95, cy + R * 0.25).C(x + R * 0.85, cy + R * 0.85, x + R * 0.3, cy + R * 0.95, x, cy + R * 0.95);
  halo(c, x, cy, R * 2.6, TUNIC, 0.1 * a * p);
  const bp = seg(p, 0, 0.55);
  stroke(c, left, bp, { rgb: TUNIC, w: 1.3, a, glow: 1 });
  stroke(c, right, bp, { rgb: TUNIC, w: 1.3, a, glow: 1 });
  /* the tunic: papery skins, lines running neck to base */
  for (let i = -1; i <= 1; i++) {
    stroke(c, line().M(x + i * R * 0.05, y0 + R * 0.5).C(x + i * R * 0.62, cy - R * 0.5, x + i * R * 0.56, cy + R * 0.5, x + i * R * 0.12, cy + R * 0.92), seg(p, 0.3, 0.7), { rgb: TUNIC, w: 0.8, a: a * 0.5, glow: 0 });
  }
  /* the basal plate, then the roots feeling down from it */
  stroke(c, line().M(x - R * 0.36, cy + R * 0.9).Q(x, cy + R * 1.06, x + R * 0.36, cy + R * 0.9), seg(p, 0.4, 0.7), { rgb: TUNIC, w: 1.1, a: a * 0.8, glow: 0.4 });
  const n = S.tight ? 8 : 12;
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n - 0.5, len = R * (1.8 + hash(i * 3.7) * 2.4), rp = seg(p, 0.45 + hash(i) * 0.2, 1);
    if (rp <= 0) continue;
    const sx = x + u * R * 0.66, sy = cy + R * 0.95;
    const drift = t ? Math.sin(t * 0.5 + i) * 1.5 : 0;
    const root = line().M(sx, sy).C(sx + u * R * 1.2, sy + len * 0.3, sx + u * R * 2.6 + (hash(i * 9) - 0.5) * R + drift, sy + len * 0.62, sx + u * R * 3.2 + (hash(i * 5) - 0.5) * R * 1.4, sy + len);
    stroke(c, root, rp, { rgb: ROOT, w: 0.9, a: a * (0.34 + hash(i * 2) * 0.3), glow: 0.4 });
  }
}

