/**
 * The men with no close friends. Each of the two grids of a hundred dots
 * is now a hundred fish: a shoal holding together, and the ones the figure
 * counts swimming apart from it, lit. Three in 1990. Fifteen in 2021.
 * They leave the shoal as the plate comes in.
 */
import { TAU, hash, lerp, mountPlate, smooth } from '../kit';
import { BIO, col, curve } from './stage';
import type { Pt } from './stage';

const FISH: Pt[] = [[-0.5, 0], [-0.28, -0.14], [0.02, -0.17], [0.3, -0.08], [0.42, -0.03], [0.54, -0.16], [0.49, 0], [0.54, 0.16], [0.42, 0.03], [0.3, 0.08], [0.02, 0.16], [-0.28, 0.13]];

export function mountFriends() {
  const path = curve(FISH, true, 0.14);
  document.querySelectorAll<HTMLElement>('.units.sm').forEach((el, k) => {
    const n = +(el.dataset.n || 0);
    const cv = document.createElement('canvas');
    cv.setAttribute('aria-hidden', 'true');
    el.appendChild(cv);
    mountPlate(cv, (c, w, h, p, t) => {
      const len = Math.max(8, w * 0.07), cx = w * 0.5, cy = h * 0.5, rx = w * 0.24, ry = h * 0.22;
      const out = smooth(p);
      for (let i = 99; i >= 0; i--) {
        const alone = i < n;
        /* its place in the shoal: rows that slide against each other, as fish keep station */
        const a = hash(i * 3.7 + k) * TAU, r = Math.sqrt(hash(i * 9.1 + k * 2));
        const sx = cx + Math.cos(a) * rx * r + Math.sin(t * 0.9 + i) * 1.5, sy = cy + Math.sin(a) * ry * r + Math.cos(t * 0.7 + i * 1.3) * 1.2;
        let x = sx, y = sy, rot = Math.sin(t * 1.1 + i) * 0.08, dir = 1;
        if (alone) {
          /* its place apart: out past the edge of the shoal, each on its own heading */
          const b = (i / n) * TAU + 0.5 + (hash(i * 5.3) - 0.5) * 0.25, far = 0.82 + hash(i * 2.9) * 0.18;
          const ox = Math.max(len, Math.min(w - len, cx + Math.cos(b) * w * 0.47 * far + Math.sin(t * 0.5 + i) * 2.5)), oy = Math.max(len * 0.6, Math.min(h - len * 0.6, cy + Math.sin(b) * h * 0.47 * far + Math.cos(t * 0.4 + i) * 2));
          x = lerp(sx, ox, out); y = lerp(sy, oy, out);
          dir = Math.cos(b) >= 0 ? 1 : -1; rot = lerp(rot, Math.sin(b) * 0.5 * dir, out);
        }
        c.save(); c.translate(x, y); c.rotate(rot); c.scale(-dir * len * (alone ? 1.12 : 1), len * (alone ? 1.12 : 1));
        if (alone) { c.fillStyle = col(BIO, 0.13 * out); c.beginPath(); c.ellipse(0, 0, 0.8, 0.42, 0, 0, TAU); c.fill(); }
        c.fillStyle = alone ? col(BIO, lerp(0.4, 1, out)) : col('127,208,255', 0.3 + 0.12 * hash(i * 7.7));
        c.fill(path);
        c.restore();
      }
    }, { from: 0.9, to: 0.5 });
  });
}
