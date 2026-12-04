/**
 * The Only Sighted One: what crosses the sky. A sun that comes up out of
 * the east and climbs as the page goes to day, and a thin moon that rides
 * the night and sinks as the dawn comes on. Drawn behind the ranges, so
 * each one rises from behind them.
 */
import { TAU, clamp01, lerp, rpos, seg } from '../kit';
import { rgba } from './scene';
import type { Scene } from './scene';

export function drawSky(S: Scene) {
  const { c, W, H, d, hor } = S;

  /* the moon: high in the dark, lower and fainter as the day comes */
  const ma = (1 - seg(d, 0.18, 0.55)) * (S.tight ? 0.7 : 0.9);
  if (ma > 0.01) {
    const k = seg(d, 0, 0.55);
    const mx = lerp(W * 0.44, W * 0.2, k), my = lerp(H * 0.13, hor - H * 0.06, k * k), r = rpos(Math.max(11, Math.min(W, H) * 0.028));
    const g = c.createRadialGradient(mx, my, 0, mx, my, r * 5);
    g.addColorStop(0, rgba(190, 200, 226, 0.16 * ma)); g.addColorStop(1, rgba(190, 200, 226, 0));
    c.fillStyle = g; c.beginPath(); c.arc(mx, my, r * 5, 0, TAU); c.fill();
    /* a crescent: the lit limb, and the old moon faint in its arms */
    c.save(); c.translate(mx, my); c.rotate(-0.5);
    c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fillStyle = rgba(150, 160, 190, 0.1 * ma); c.fill();
    c.beginPath(); c.arc(0, 0, r, -Math.PI / 2, Math.PI / 2, false);
    c.ellipse(0, 0, r * 0.52, r, 0, Math.PI / 2, -Math.PI / 2, true);
    c.fillStyle = rgba(233, 227, 213, 0.92 * ma); c.fill();
    c.restore();
  }

  /* the sun: up from the east horizon, climbing with the day */
  const sa = seg(d, 0.3, 0.6);
  if (sa > 0.01) {
    const k = seg(d, 0.3, 1);
    const sx = lerp(W * 0.13, W * 0.34, k), sy = lerp(hor + H * 0.02, H * 0.2, Math.sin(k * Math.PI / 2)), r = rpos(Math.max(13, Math.min(W, H) * 0.034));
    const g = c.createRadialGradient(sx, sy, 0, sx, sy, r * 7);
    g.addColorStop(0, rgba(255, 214, 150, 0.5 * sa * (S.tight ? 0.7 : 1))); g.addColorStop(0.3, rgba(240, 150, 76, 0.16 * sa)); g.addColorStop(1, rgba(226, 128, 58, 0));
    c.fillStyle = g; c.beginPath(); c.arc(sx, sy, r * 7, 0, TAU); c.fill();
    c.beginPath(); c.arc(sx, sy, r, 0, TAU);
    c.fillStyle = rgba(255, 226, 176, clamp01(0.92 * sa) * (S.tight ? 0.6 : 1)); c.fill();
    /* the path it is on: a few faint dashes of its arc ahead of it */
    c.strokeStyle = rgba(255, 214, 150, 0.16 * sa * S.cap); c.lineWidth = 1; c.setLineDash([2, 9]);
    c.beginPath();
    for (let i = 0; i <= 24; i++) { const q = i / 24, x = lerp(W * 0.13, W * 0.34, q), y = lerp(hor + H * 0.02, H * 0.2, Math.sin(q * Math.PI / 2)); if (i) c.lineTo(x, y); else c.moveTo(x, y); }
    c.stroke(); c.setLineDash([]);
  }
}
