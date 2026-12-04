/**
 * The Keeper and the Flame: the ships. Three of them, hull down on the
 * horizon, crossing slowly. Each shows a light or two. When the beam
 * comes round to one, its hull stands out for a moment and its lights
 * answer: they know him only as the shining.
 */
import { TAU, clamp01, hash, reach, reduce } from '../kit';
import { ln, mix, rgba, shoreX } from './scene';
import type { Scene } from './scene';

export function drawShips(K: Scene) {
  const { c, W, hz, lx, ly, d } = K;
  /* they come into it at the line that names them, and stay */
  const here = reach(ln('born', 7), 0.95, 0.6);
  if (here <= 0.01) return;
  const t = reduce ? 0 : K.t, right = shoreX(K, hz) - 14, lane = right + 40;
  if (!(lane > 60)) return;
  const spokes = K.wheel > 0.3 ? 12 : 1;
  c.save();
  for (let i = 0; i < 3; i++) {
    const dir = i === 1 ? -1 : 1, speed = (3.2 + 1.8 * hash(i * 2.7)) * dir;
    const x = ((((hash(i * 5.1 + 0.4) * lane + t * speed) % lane) + lane) % lane) - 20;
    if (x > right) continue;
    const len = (K.tight ? 13 : 19) + i * 3.5, y = hz - 0.5 - i * 0.6;
    /* how squarely the nearest ray of the light is on it */
    const to = Math.atan2(y - ly, x - lx);
    let lit = 0;
    for (let k = 0; k < spokes; k++) {
      const off = Math.atan2(Math.sin(to - K.theta - (k / spokes) * TAU), Math.cos(to - K.theta - (k / spokes) * TAU)) / 0.075;
      lit = Math.max(lit, (k ? 0.5 : 1) * Math.exp(-off * off));
    }
    lit *= clamp01(K.beam) * (1 - d);
    const edge = clamp01((right - x) / 30) * clamp01((x + 20) / 30) * here;
    /* on a wide sea she is drawn half as large again, about the point where she meets the water */
    c.save();
    if (!K.tight) { c.translate(x, y); c.scale(1.5, 1.5); c.translate(-x, -y); }
    /* the hull, and a house and a mast on it */
    const hull = mix(mix([6, 8, 14], K.col, lit * 0.55), [58, 54, 52], d);
    c.fillStyle = rgba(hull, (0.9 + 0.1 * lit) * edge);
    c.beginPath();
    c.moveTo(x - len / 2, y - 3.4); c.lineTo(x + len / 2 + dir * 1.5, y - 3.4); c.lineTo(x + len / 2 - 1.5, y); c.lineTo(x - len / 2 + 1.5, y); c.closePath(); c.fill();
    c.fillRect(x - dir * len * 0.22 - 2.2, y - 6.4, 4.4, 3);
    c.fillRect(x + dir * len * 0.12 - 0.5, y - 10.4, 1, 7);
    /* her lights: a masthead light, and one low on the hull, with its mark on the water */
    const lamp = Math.min(K.tight ? 0.5 : 1, 0.44 + 0.56 * lit) * edge * (1 - d);
    if (lamp > 0.01) {
      c.fillStyle = rgba([255, 228, 170], lamp);
      c.fillRect(x + dir * len * 0.12 - 1.25, y - 12, 2.5, 2.5);
      c.fillStyle = rgba(i === 1 ? [140, 230, 170] : [255, 120, 96], lamp);
      c.fillRect(x - dir * len * 0.3 - 1, y - 5, 2, 2);
      c.fillStyle = rgba([255, 228, 170], lamp * 0.45);
      c.fillRect(x + dir * len * 0.12 - 0.5, y + 1.5, 1, 3 + 4 * lit);
      if (lit > 0.05) {
        const r = 5 + 7 * lit, g = c.createRadialGradient(x + dir * len * 0.12, y - 10.8, 0, x + dir * len * 0.12, y - 10.8, r);
        g.addColorStop(0, rgba([255, 236, 190], Math.min(K.cap, 0.7) * lit * edge)); g.addColorStop(1, rgba([255, 236, 190], 0));
        c.fillStyle = g; c.fillRect(x + dir * len * 0.12 - r, y - 10.8 - r, r * 2, r * 2);
      }
    }
    c.restore();
  }
  c.restore();
}
