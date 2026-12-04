/**
 * The Keeper and the Flame: the beam, as light in air. It is brightest
 * along its axis and at the lantern and falls away to the sides and with
 * distance. The air has dust and spray in it: motes that hang where they
 * are, and show only while the beam is passing through them.
 */
import { hash, reduce } from '../kit';
import { rgba } from './scene';
import type { Scene } from './scene';

/** `a` is where it points, `alpha` the page's own strength for it. */
export function drawBeam(K: Scene, a: number, alpha: number) {
  const { c, lx, ly, W, H, col } = K;
  if (!(alpha > 0.001)) return;
  const R = Math.max(W, H) * 1.6, ex = lx + Math.cos(a) * R, ey = ly + Math.sin(a) * R;
  /* three cones, one inside the next: a wide faint skirt, the body, a core */
  const cones: [number, number, number, number][] = [[0.095, 0.55, 0.18, 0.8], [0.055, 1.2, 0.72, 1], [0.02, 1.5, 0.9, 0.62]];
  for (const [half, near, mid, far] of cones) {
    const g = c.createLinearGradient(lx, ly, lx + Math.cos(a) * R * far, ly + Math.sin(a) * R * far);
    g.addColorStop(0, rgba(col, alpha * near)); g.addColorStop(0.3, rgba(col, alpha * mid)); g.addColorStop(1, rgba(col, 0));
    c.fillStyle = g;
    c.beginPath(); c.moveTo(lx, ly);
    c.lineTo(lx + Math.cos(a - half) * R, ly + Math.sin(a - half) * R);
    c.lineTo(ex, ey);
    c.lineTo(lx + Math.cos(a + half) * R, ly + Math.sin(a + half) * R);
    c.closePath(); c.fill();
  }
  /* the haze: each mote keeps its place and drifts a little; the beam finds it */
  const n = K.tight ? 120 : 220, t = reduce ? 0 : K.t, reachR = Math.max(W, H) * 0.95, lift = Math.min(K.cap, 1);
  for (let i = 0; i < n; i++) {
    const x = ((hash(i * 3.17) * (W + 80) + t * (3 + 5 * hash(i * 1.3))) % (W + 80)) - 40;
    const y = hash(i * 7.91) * H * 0.98 + Math.sin(t * 0.35 + i) * 5;
    const dx = x - lx, dy = y - ly, dist = Math.hypot(dx, dy);
    if (dist < 14 || dist > reachR) continue;
    const off = Math.atan2(Math.sin(Math.atan2(dy, dx) - a), Math.cos(Math.atan2(dy, dx) - a)) / 0.062;
    if (off > 1 || off < -1) continue;
    const lit = (1 - off * off) * (1 - dist / reachR) * (0.6 + 0.4 * hash(i * 9.3));
    const s = 1 + (hash(i * 5.5) > 0.7 ? 1 : 0);
    c.fillStyle = rgba(col, Math.min(lift, alpha * 5.5 * lit));
    c.fillRect(x, y, s, s);
  }
}
