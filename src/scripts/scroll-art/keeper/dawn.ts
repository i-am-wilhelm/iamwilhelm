/**
 * The Keeper and the Flame: the dawn. A sun lifts off the horizon where
 * the page's morning glow already is, lays a path on the water, and the
 * beam, as it fades, comes round to it and stays.
 */
import { TAU, reduce, rpos, seg, smooth } from '../kit';
import { rgba } from './scene';
import type { Scene } from './scene';

const sunAt = (W: number, H: number, hz: number, d: number) => { const r = Math.min(W, H) * 0.055; return { x: W * 0.3, y: hz + r * 1.15 - smooth(d) * r * 2.5, r }; };

/** The disc. It goes down before the sea is painted, so the sea is what it rises out of. */
export function drawSun(K: Scene) {
  const { c, W, H, hz, d } = K;
  if (d <= 0.01) return;
  const s = sunAt(W, H, hz, d), a = Math.min(K.cap, 0.95) * smooth(seg(d, 0, 0.5));
  if (s.y - s.r > hz) return;
  c.save();
  c.beginPath(); c.rect(0, 0, W, hz); c.clip();
  const g = c.createRadialGradient(s.x, s.y, 0, s.x, s.y, rpos(s.r * 3.2) || 1);
  g.addColorStop(0, rgba([255, 226, 180], a * 0.5)); g.addColorStop(1, rgba([255, 190, 120], 0));
  c.fillStyle = g; c.fillRect(s.x - s.r * 3.2, s.y - s.r * 3.2, s.r * 6.4, s.r * 6.4);
  const disc = c.createLinearGradient(0, s.y - s.r, 0, s.y + s.r);
  disc.addColorStop(0, rgba([255, 246, 222], a)); disc.addColorStop(1, rgba([255, 196, 128], a));
  c.fillStyle = disc; c.beginPath(); c.arc(s.x, s.y, rpos(s.r), 0, TAU); c.fill();
  c.strokeStyle = rgba([255, 250, 236], a * 0.8); c.lineWidth = 1; c.stroke();
  c.restore();
}

/** Its road on the water. Goes down after the sea. */
export function drawSunPath(K: Scene) {
  const { c, W, H, hz, d } = K;
  if (d <= 0.05) return;
  const s = sunAt(W, H, hz, d), up = smooth(seg(d, 0.2, 0.9)), t = reduce ? 0 : K.t, N = 16, span = H - hz;
  for (let i = 0; i < N; i++) {
    const f = i / (N - 1), y = hz + 2 + span * 0.8 * Math.pow(f, 1.6), hw = s.r * (0.5 + 2.4 * f);
    const sh = reduce ? 1 : 0.65 + 0.35 * Math.sin(t * 1.7 + i * 2.1);
    c.fillStyle = rgba([255, 214, 160], Math.min(K.cap, 0.6) * up * (1 - f) * sh);
    c.fillRect(s.x - hw * sh, y, hw * 2 * sh, 1.2 + 1.6 * f);
  }
}

/**
 * How far to turn the beam this frame so that, as the morning comes, it
 * stops sweeping and settles on the sun. Nothing while a hand is steering.
 */
export function toSun(theta: number, L: { x: number; y: number }, W: number, H: number, d: number, dt: number) {
  const s = smooth(seg(d, 0.3, 0.95));
  if (s <= 0 || reduce) return 0;
  const sun = sunAt(W, H, H * 0.66, d), want = Math.atan2(sun.y - L.y, sun.x - L.x);
  const diff = Math.atan2(Math.sin(want - theta), Math.cos(want - theta));
  return (diff * Math.min(1, dt * 2.5) - (TAU / 7) * dt) * s;
}
