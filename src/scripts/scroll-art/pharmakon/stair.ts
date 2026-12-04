/**
 * PHARMAKON: the long stair up. In the sixth movement a flight of steps
 * climbs away from the torch, out of the near corner toward the far top
 * of the nave, each step smaller than the one below. It is a silhouette.
 * What shows of it is what the torch behind the walker lights: the faces
 * of the risers, and a line of light along each tread.
 */
import { clamp01, lerp, smooth } from '../kit';
import { EMBER, GOLD, L, rgba, span } from './nave';
import type { Nave } from './nave';

export function drawStair(N: Nave) {
  const { c, W, H } = N;
  const on = smooth(clamp01(N.torch * 1.4) * span(L('stair', 3), L('hearth', 2), 0.95, 0.6, 0.5, 0.1));
  if (on <= 0.01 || !(W > 0 && H > 0)) return;
  const n = N.slim ? 12 : 15, x0 = W * (N.slim ? 0.16 : 0.36), x1 = W * 1.04, yb = H + 2, yt = H * (N.slim ? 0.5 : 0.4);
  /* each step a little smaller than the last, so the flight goes away as it goes up */
  const ratio = 0.93, total = (1 - Math.pow(ratio, n)) / (1 - ratio), tread0 = (x1 - x0) / total, rise0 = (yb - yt) / total;
  const xs: number[] = [x0], ys: number[] = [yb];
  for (let i = 0; i < n; i++) { const k = Math.pow(ratio, i); xs.push(xs[i] + tread0 * k); ys.push(ys[i] - rise0 * k); }
  c.save();
  c.lineCap = 'butt'; c.lineJoin = 'miter';
  /* the flight, dark against the torchlit air */
  c.beginPath(); c.moveTo(x0, yb);
  for (let i = 0; i < n; i++) { c.lineTo(xs[i], ys[i + 1]); c.lineTo(xs[i + 1], ys[i + 1]); }
  c.lineTo(xs[n], yb); c.closePath();
  c.fillStyle = rgba([5, 3, 10], 0.88 * on); c.fill();
  /* the risers face the torch */
  for (let i = 0; i < n; i++) {
    const far = i / (n - 1), a = Math.min(N.cap, lerp(0.8, 0.18, far)) * on, w = Math.max(1.2, lerp(5, 1.4, far));
    const g = c.createLinearGradient(xs[i], 0, xs[i] + w * 2.4, 0);
    g.addColorStop(0, rgba(EMBER, a)); g.addColorStop(1, rgba(EMBER, 0));
    c.fillStyle = g; c.fillRect(xs[i], ys[i + 1], w * 2.4, ys[i] - ys[i + 1]);
    c.fillStyle = rgba(GOLD, a * 0.55); c.fillRect(xs[i], ys[i + 1], xs[i + 1] - xs[i], 1);
  }
  c.restore();
}
