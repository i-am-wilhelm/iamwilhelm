/**
 * PHARMAKON: the pool. Its top edge is no longer a ruled line: the water
 * comes up out of the dark. The stars above it lie in it, faintly. And
 * the moon's track is water too: when a ring from a tipped vial crosses
 * it, the track bends with the ring and straightens behind it.
 */
import { reduce } from '../kit';
import { mix, rgba, VENOM } from './nave';
import type { Nave } from './nave';

type Star = { x: number; y: number; r: number; tw: number; k: number };
type Drop = { x: number; y0: number; t0: number; kind: number };

/** `tms` is the page's clock, the one the drops are timed on. */
export function drawPool(N: Nave, stars: Star[], drops: Drop[], tms: number) {
  const { c, W, H, py, mx, R } = N;
  if (!(W > 0 && H > py)) return;
  const t = reduce ? 0 : N.t, sm = reduce ? 0 : 1;
  /* the edge: the pool's own colour, coming up through the last of the dark above it */
  const top = mix([10, 7, 22], VENOM, 0.18 * N.venom), soft = c.createLinearGradient(0, py - 18, 0, py + 1);
  soft.addColorStop(0, rgba(top, 0)); soft.addColorStop(1, rgba(top, 0.9));
  c.fillStyle = soft; c.fillRect(0, py - 18, W, 19);
  const sheen = c.createLinearGradient(0, py - 3, 0, py + 9);
  sheen.addColorStop(0, rgba(N.mcol, 0)); sheen.addColorStop(0.4, rgba(N.mcol, 0.07 * N.pool)); sheen.addColorStop(1, rgba(N.mcol, 0));
  c.fillStyle = sheen; c.fillRect(0, py - 3, W, 12);
  /* the stars in it: each a short stroke, lying where a mirror would put it, never quite still */
  const depth = H - py, lit = Math.min(N.cap, 1) * N.pool * (1 - 0.45 * N.veil);
  for (const s of stars) {
    const ry = py + 3 + (py - s.y * H) * 0.3;
    if (ry > H - 2 || s.k > 0.8) continue;
    const far = (ry - py) / depth, tw = reduce ? 0.8 : 0.5 + 0.5 * Math.sin(t * (0.9 + s.k) + s.tw * 3);
    c.fillStyle = rgba(N.mcol, (0.07 + 0.2 * tw) * lit * (1 - 0.5 * far));
    c.fillRect(s.x * W + Math.sin(t * 0.8 + s.tw) * 1.5 * sm, ry, 1, 2 + s.r * 1.6 + 2 * far);
  }
  /* the moon's track, row by row as the page laid it, each row moved by any ring that is passing through it */
  for (let i = 0; i < 26; i++) {
    const yy = py + 6 + i * (depth / 26);
    let bend = 0;
    for (const d of drops) {
      const age = (tms - d.t0) / 2200;
      if (age < 0.28 || age > 1) continue;
      const k = (age - 0.28) / 0.72, r = 10 + k * W * 0.13, ex = (mx - d.x) / r, ey = (yy - (py + 8 + k * 14)) / (r * 0.26 || 1);
      const off = Math.sqrt(ex * ex + ey * ey) - 1;
      if (off > 0.8 || off < -0.8) continue;
      bend += Math.sin(off * 7) * Math.exp(-off * off * 9) * (1 - k) * R * 0.55 * (ex < 0 ? -1 : 1);
    }
    const wob = Math.sin(t / 0.9 + i * 0.8) * 10 * sm, wid = R * (0.5 + i * 0.06) * (0.7 + 0.3 * Math.sin(t / 0.7 + i) * sm);
    c.fillStyle = rgba(N.mcol, (0.11 - i * 0.0035) * N.moon * N.pool);
    c.fillRect(mx + wob + bend - wid / 2, yy, wid, 1.5);
  }
}
