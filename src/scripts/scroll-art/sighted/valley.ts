/**
 * The Only Sighted One: the valley. Once the fire is down, hearths are
 * lit below, one after another outward from the place it arrived: a
 * point of light under a roof. In the blind-hopes section each one
 * loses its roof and its point and is only a soft blur of warmth, which
 * is all the people in the houses can see of it.
 */
import { TAU, clamp01, hash, lerp, memo, rpos } from '../kit';
import { valleyFloor } from './fire';
import { rgba, ridgeY } from './scene';
import type { Scene } from './scene';

type Hearth = { x: number; y: number; s: number; k: number };

function hearths(S: Scene): Hearth[] {
  return memo(`sighted-hearths-${S.W}x${S.H}`, () => {
    const n = S.tight ? 14 : 26, [vx, vy] = valleyFloor(S), xr = Math.max(S.W * 0.2, S.fx - S.u * 2.5);
    const out: Hearth[] = [{ x: vx, y: vy, s: 1, k: 0.3 }];
    for (let i = 1; i < n; i++) {
      const x = lerp(S.W * 0.035, xr, ((i * 5) % n + 0.2 + 0.6 * hash(i * 1.31 + 0.2)) / n), top = ridgeY(S, x, 0) + S.H * 0.03, v = hash(i * 2.71 + 0.5);
      out.push({ x, y: lerp(top, S.H * 0.955, v), s: lerp(0.6, 1.25, v), k: hash(i * 4.4) });
    }
    /* lit in order of distance from where the fire came down */
    return out.sort((a, b) => Math.hypot(a.x - vx, a.y - vy) - Math.hypot(b.x - vx, b.y - vy));
  });
}

export function drawValley(S: Scene) {
  const { c, u } = S, h = clamp01(S.P.hearths);
  if (h <= 0.005) return;
  const list = hearths(S), b = clamp01(S.P.blur), lit = h * list.length;
  c.save();
  c.lineCap = 'round'; c.lineJoin = 'round';
  for (let i = 0; i < list.length; i++) {
    const k = clamp01(lit - i); if (k <= 0) break;
    const p = list[i], s = u * 0.11 * p.s;
    const fl = S.held ? 1 : 0.86 + 0.14 * Math.sin(S.t * (2.6 + p.k * 3) + p.k * 40);
    /* the warmth: tight round a hearth that can be seen, wide and soft round one that cannot */
    const r = rpos(s * lerp(3.2, 8, b));
    const g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
    g.addColorStop(0, rgba(255, 170, 84, lerp(0.5, 0.2, b) * k * fl)); g.addColorStop(0.35, rgba(255, 130, 60, lerp(0.16, 0.1, b) * k * fl)); g.addColorStop(1, rgba(255, 120, 50, 0));
    c.fillStyle = g; c.beginPath(); c.arc(p.x, p.y, r, 0, TAU); c.fill();
    const sharp = (1 - b) * k;
    if (sharp > 0.02) {
      c.fillStyle = rgba(255, 224, 170, sharp * fl * (S.tight ? 0.5 : 0.95));
      c.beginPath(); c.arc(p.x, p.y, rpos(Math.max(1, s * 0.3)), 0, TAU); c.fill();
      /* the roof over it, and the two posts */
      c.strokeStyle = rgba(236, 196, 150, 0.6 * sharp * S.cap); c.lineWidth = Math.max(1, s * 0.16);
      c.beginPath();
      c.moveTo(p.x - s * 1.25, p.y - s * 0.5); c.lineTo(p.x, p.y - s * 1.5); c.lineTo(p.x + s * 1.25, p.y - s * 0.5);
      c.moveTo(p.x - s * 0.95, p.y - s * 0.62); c.lineTo(p.x - s * 0.95, p.y + s * 0.5);
      c.moveTo(p.x + s * 0.95, p.y - s * 0.62); c.lineTo(p.x + s * 0.95, p.y + s * 0.5);
      c.stroke();
    }
  }
  c.restore();
}
