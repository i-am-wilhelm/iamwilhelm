/**
 * PHARMAKON: the coin. At the words that put her name in his mouth like
 * a coin of gold, a coin lies in the pool: seen at a slant through the
 * water, rocking a little, and every so often catching the moon.
 */
import { TAU, reduce, rpos } from '../kit';
import { star } from '../constellation';
import { L, q, rgba, span } from './nave';
import type { Nave } from './nave';

export function drawCoin(N: Nave) {
  const { c, W, H, py } = N;
  const a = Math.min(N.cap, 0.95) * span(q('section[data-mode="offering"] .coin'), L('stair', 2), 0.92, 0.6, 0.6, 0.2);
  if (a <= 0.01 || !(H > py)) return;
  const t = reduce ? 0 : N.t, rx = N.slim ? 10 : 13, ry = rx * 0.4;
  const x = W * (N.slim ? 0.3 : 0.52) + Math.sin(t * 0.9) * 1.6, y = py + (H - py) * 0.48 + Math.sin(t * 1.3) * 0.8;
  c.save();
  /* the light it throws up through the water */
  const g = c.createRadialGradient(x, y, 0, x, y, rpos(rx * 4.5) || 1);
  g.addColorStop(0, rgba([230, 185, 79], 0.26 * a)); g.addColorStop(1, rgba([230, 185, 79], 0));
  c.fillStyle = g; c.fillRect(x - rx * 4.5, y - rx * 4.5, rx * 9, rx * 9);
  /* the coin: its face, its thickness, a rim and one mark struck on it */
  c.fillStyle = rgba([120, 86, 30], 0.8 * a);
  c.beginPath(); c.ellipse(x, y + 1.6, rx, ry, 0, 0, TAU); c.fill();
  const face = c.createLinearGradient(x - rx, y - ry, x + rx, y + ry);
  face.addColorStop(0, rgba([255, 232, 160], 0.95 * a)); face.addColorStop(1, rgba([204, 150, 56], 0.95 * a));
  c.fillStyle = face; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill();
  c.strokeStyle = rgba([255, 244, 200], 0.7 * a); c.lineWidth = 0.9;
  c.beginPath(); c.ellipse(x, y, rx * 0.78, ry * 0.78, 0, 0, TAU); c.stroke();
  c.beginPath(); c.ellipse(x, y, rx * 0.3, ry * 0.3, 0, 0, TAU); c.stroke();
  /* a slow ring of water over it */
  c.strokeStyle = rgba([230, 185, 79], 0.2 * a); c.lineWidth = 1;
  const k = reduce ? 0.5 : (t * 0.25) % 1;
  c.beginPath(); c.ellipse(x, y, rx * (1.6 + 2.2 * k), ry * (1.6 + 2.2 * k), 0, 0, TAU); c.globalAlpha = 1 - k; c.stroke(); c.globalAlpha = 1;
  c.restore();
  /* the glint */
  const flash = reduce ? 0.7 : Math.pow(Math.max(0, Math.sin(t * 1.25)), 6);
  star(c, x - rx * 0.42, y - ry * 0.45, 1.1 + 1.5 * flash, '255,244,204', a * (0.3 + 0.7 * flash));
}
