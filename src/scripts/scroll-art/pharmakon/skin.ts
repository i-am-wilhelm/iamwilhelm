/**
 * PHARMAKON: the shed skin. At the line where the snake drops the winter
 * skin, tall grass stands along the near edge of the pool, and through
 * it lies what was left: a pale, empty tube with the pattern of the
 * scales still on it, torn open at the end the snake went out of.
 */
import { cache, hash, lerp, reach, reduce, TAU } from '../kit';
import { L, rgba, span } from './nave';
import type { Nave } from './nave';

export function drawSkin(N: Nave) {
  const { c, W, H, py } = N;
  const on = span(L('pharmakon', 6), L('pharmakon', 10), 0.94, 0.66, 0.5, 0.15), p = reach(L('pharmakon', 6), 0.92, 0.42);
  if (on <= 0.01 || !(W > 0 && H > 0)) return;
  const x0 = W * (N.slim ? 0.05 : 0.07), x1 = W * (N.slim ? 0.72 : 0.42), wide = x1 - x0, t = reduce ? 0 : N.t, a = Math.min(N.cap, 0.8) * on;
  /* the skin holds still: painted once for each step of its drawing-in */
  cache(c, 'ph-skin', `${Math.round(x0)},${Math.round(py)},${Math.round(wide)}|${Math.round(p * 40)}|${Math.round(a * 20)}`, [x0 - 14, py - 34, wide + 28, 44], (c2) => {
    const n = 64, half = (u: number) => lerp(N.slim ? 4.5 : 5.5, 0.8, Math.pow(u, 1.4));
    const at = (u: number): [number, number] => [x0 + wide * (0.06 + 0.9 * u), py - 8 - Math.sin(u * TAU * 1.55 + 0.6) * (7 - 3 * u) - 3 * Math.sin(u * 17)];
    const upto = Math.floor(n * Math.min(1, p * 1.15));
    c2.save();
    c2.lineCap = 'round'; c2.lineJoin = 'round';
    for (const side of [-1, 1, 0]) {
      c2.beginPath();
      for (let i = 0; i <= upto; i++) {
        const u = i / n, [x, y] = at(u), [xb, yb] = at(Math.min(1, u + 0.01)), d = Math.hypot(xb - x, yb - y) || 1, nx = -(yb - y) / d, ny = (xb - x) / d;
        if (side) { const px = x + nx * half(u) * side, pyy = y + ny * half(u) * side; i ? c2.lineTo(px, pyy) : c2.moveTo(px, pyy); }
        /* the scales: a small chevron across the tube every few points */
        else if (i % 2 === 0 && half(u) > 1.6) { c2.moveTo(x + nx * half(u), y + ny * half(u)); c2.lineTo(xb + (xb - x) * 2.5, yb + (yb - y) * 2.5); c2.lineTo(x - nx * half(u), y - ny * half(u)); }
      }
      c2.strokeStyle = rgba([234, 228, 244], (side ? 0.62 : 0.3) * a); c2.lineWidth = side ? 1 : 0.7; c2.stroke();
    }
    /* the torn mouth of it */
    if (upto > 2) {
      const [hx, hy] = at(0);
      c2.beginPath();
      for (let i = 0; i < 5; i++) { const ang = Math.PI * (0.62 + i * 0.19), r = 5 + 6 * hash(i * 3.1); c2.moveTo(hx, hy + (i - 2) * 2.2); c2.lineTo(hx + Math.cos(ang) * r, hy + (i - 2) * 2.2 + Math.sin(ang) * r * 0.6); }
      c2.strokeStyle = rgba([234, 228, 244], 0.5 * a); c2.lineWidth = 0.9; c2.stroke();
    }
    c2.restore();
  });
  /* the grass, standing in front of it and behind, moving a little: slow enough to be drawn twelve times a second and kept between */
  const n = N.slim ? 40 : 70, pose = reduce ? 0 : Math.floor(t * 12), tt = pose / 12, top = N.slim ? 70 : 96;
  cache(c, 'ph-grass', `${Math.round(x0)},${Math.round(py)},${Math.round(wide)}|${pose}|${Math.round(p * 30)}|${Math.round(a * 20)}`, [x0 - 30, py - top, wide + 60, top + 6], (c2) => {
    c2.save();
    c2.lineCap = 'round';
    for (const layer of [0, 1]) {
      c2.beginPath();
      for (let i = layer; i < n; i += 2) {
        const bx = x0 - 8 + (wide + 16) * hash(i * 2.7), hgt = (N.slim ? 20 : 26) + (N.slim ? 44 : 64) * hash(i * 5.3) * Math.min(1, p * 1.6 + 0.15);
        const lean = (hash(i * 9.1) - 0.5) * 22 + Math.sin(tt * 0.9 + i * 1.7) * 3.5;
        c2.moveTo(bx, py + 3); c2.quadraticCurveTo(bx + lean * 0.2, py - hgt * 0.55, bx + lean, py - hgt);
      }
      c2.strokeStyle = rgba(layer ? [176, 186, 172] : [140, 150, 168], (layer ? 0.34 : 0.22) * Math.min(1, a * 1.6)); c2.lineWidth = layer ? 1 : 0.8; c2.stroke();
    }
    c2.restore();
  });
}
