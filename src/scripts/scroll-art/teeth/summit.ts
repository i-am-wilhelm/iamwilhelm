/**
 * Questions Wearing Teeth: the summit. The last of the night is still in
 * the top of the sky when the ceiling comes off: Capricornus, the goat
 * with a fish's tail, the sign the sun is in at midwinter when it turns and
 * starts back. Its lines go first and then its stars, faintest first, as
 * the morning comes on. At the very top the light on everything is gold.
 */
import { env } from './env';
import { constellation } from '../constellation';
import { TAU, hash, rgb, ss } from './pen';

export function summitSky(s: number) {
  const appear = ss(9.98, 10.4, s); if (appear < 0.01) return;
  const e = env(), c = e.ctx, { W, H } = e, T = e.reduce ? 0 : e.T, out = ss(10.5, 11.2, s), p = appear * (1 - out);
  if (p < 0.01) return;
  /* a few of the night's other stars, going out one at a time */
  for (let i = 0; i < 46; i++) {
    const x = hash(i * 3.3) * W, y = hash(i * 7.1) * H * 0.42, gone = ss(hash(i * 5.9) * 0.8, hash(i * 5.9) * 0.8 + 0.2, out), tw = e.reduce ? 1 : 0.75 + 0.25 * Math.sin(T * (1 + hash(i)) + i);
    const al = appear * (1 - gone) * tw * (0.35 + 0.5 * hash(i * 1.3)); if (al < 0.02) continue;
    c.fillStyle = rgb([255, 240, 214], al); c.beginPath(); c.arc(x, y, 0.6 + hash(i * 2.7) * 0.9, 0, TAU); c.fill();
  }
  const bx = e.wide ? W * 0.43 : W * 0.1, by = e.wide ? H * 0.07 : H * 0.11, bw = e.wide ? W * 0.21 : W * 0.56, bh = e.wide ? H * 0.2 : H * 0.14;
  constellation(c, 'capricornus', bx, by, bw, bh, p, { rgb: '255,236,204', a: 0.95, t: T, lines: 0.55, w: 0.8 });
}

/** Gold over everything: the whole picture gilded from the sun's side, at the top and not before. */
export function summitGold(s: number, _dawn: number, morning: number) {
  const g = ss(10.95, 11.45, s); if (g < 0.01) return;
  const e = env(), c = e.ctx, { W, H, M } = e, sx = (e.wide ? 0.74 : 0.7) * W, sy = H * (e.wide ? 0.36 : 0.3);
  c.save();
  /* the colour of gold laid over the picture's own lights and darks, strongest toward the sun */
  c.globalCompositeOperation = 'color';
  const lg = c.createRadialGradient(sx, sy, 0, sx, sy, Math.hypot(W, H) * 0.9); lg.addColorStop(0, rgb([255, 200, 96], 0.9 * g)); lg.addColorStop(0.45, rgb([250, 186, 84], 0.72 * g)); lg.addColorStop(1, rgb([236, 160, 76], 0.3 * g));
  c.fillStyle = lg; c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = 'lighter';
  const rg = c.createRadialGradient(sx, sy, 0, sx, sy, M * 1.1); rg.addColorStop(0, rgb([255, 220, 140], 0.16 * g)); rg.addColorStop(1, rgb([255, 200, 110], 0)); c.fillStyle = rg; c.fillRect(0, 0, W, H);
  /* gold leaf coming down through the light, slowly */
  if (!e.reduce) for (let i = 0; i < 36; i++) {
    const t = (e.T * (0.018 + 0.02 * hash(i)) + hash(i * 3.7)) % 1, x = (hash(i * 9.1) + Math.sin(e.T * 0.3 + i) * 0.02) * W, y = t * H, tw = 0.5 + 0.5 * Math.sin(e.T * (2 + hash(i) * 3) + i * 4);
    c.fillStyle = rgb([255, 226, 150], 0.7 * g * tw * (1 - t * 0.6)); c.beginPath(); c.ellipse(x, y, 1.6 + hash(i) * 1.4, (0.5 + hash(i * 2) * 1.2) * tw + 0.3, hash(i) * 3, 0, TAU); c.fill();
  }
  c.restore(); void morning;
}
