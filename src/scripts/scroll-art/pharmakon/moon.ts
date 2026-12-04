/**
 * PHARMAKON: the moon. The page's disc gets a face: the dark seas where
 * they lie on the full moon, a limb that falls away into shadow, one
 * rayed crater. And in the first movement the hairline down its middle
 * opens into the gutter of a book: two pages curving into the fold, ruled
 * for a text.
 */
import { TAU, cache, clamp01, rpos, smooth } from '../kit';
import { L, rgba, span } from './nave';
import type { Nave } from './nave';

/* The seas, on a unit disc with north up: [x, y, rx, ry, turn, depth] */
const MARIA: number[][] = [
  [-0.3, -0.4, 0.27, 0.22, 0.2, 1], /* Imbrium */
  [0.17, -0.3, 0.16, 0.15, 0, 0.9], /* Serenitatis */
  [0.33, -0.07, 0.2, 0.15, -0.3, 1], /* Tranquillitatis */
  [0.62, -0.2, 0.09, 0.07, 0.2, 0.9], /* Crisium */
  [0.52, 0.14, 0.11, 0.15, 0.1, 0.8], /* Fecunditatis */
  [0.32, 0.25, 0.08, 0.08, 0, 0.8], /* Nectaris */
  [-0.56, -0.02, 0.25, 0.4, 0.15, 0.85], /* Procellarum */
  [-0.18, 0.38, 0.22, 0.15, -0.2, 0.8], /* Nubium */
  [-0.48, 0.37, 0.1, 0.1, 0, 0.9], /* Humorum */
  [-0.04, -0.68, 0.4, 0.06, 0.05, 0.6], /* Frigoris */
];

export function drawMoon(N: Nave) {
  const { c, mx, my, R } = N, a = clamp01(N.moon) * (N.slim ? 0.5 : 1);
  if (a <= 0.01 || !(R > 2)) return;
  /* the book opens at the line that splits him, and closes as the second movement comes */
  const open = smooth(span(L('born', 3), L('veil', 1), 0.88, 0.5, 0.9, 0.5));
  cache(c, 'ph-moon', `${Math.round(mx)},${Math.round(my)},${Math.round(R)}|${Math.round(a * 20)}|${Math.round(open * 30)}`, [mx - R - 2, my - R - 2, R * 2 + 4, R * 2 + 4], (c2) => {
    c2.save();
    c2.beginPath(); c2.arc(mx, my, rpos(R), 0, TAU); c2.clip();
    /* the seas */
    for (const [u, v, ru, rv, turn, depth] of MARIA) {
      c2.save();
      c2.translate(mx + u * R, my + v * R); c2.rotate(turn); c2.scale(rpos(ru * R) || 1, rpos(rv * R) || 1);
      const g = c2.createRadialGradient(0, 0, 0, 0, 0, 1);
      g.addColorStop(0, rgba([44, 40, 72], 0.4 * depth * a)); g.addColorStop(0.6, rgba([44, 40, 72], 0.3 * depth * a)); g.addColorStop(1, rgba([44, 40, 72], 0));
      c2.fillStyle = g; c2.fillRect(-1, -1, 2, 2);
      c2.restore();
    }
    /* one rayed crater in the south, and a small bright one by the western sea */
    c2.strokeStyle = rgba([255, 252, 240], 0.2 * a); c2.lineWidth = 0.8;
    c2.beginPath();
    for (let i = 0; i < 9; i++) { const ang = -Math.PI * 0.5 + (i - 4) * 0.36, r0 = R * 0.05, r1 = R * (0.3 + 0.16 * ((i * 7) % 3)); c2.moveTo(mx - R * 0.1 + Math.cos(ang) * r0, my + R * 0.7 + Math.sin(ang) * r0); c2.lineTo(mx - R * 0.1 + Math.cos(ang) * r1, my + R * 0.7 + Math.sin(ang) * r1); }
    c2.stroke();
    c2.fillStyle = rgba([255, 252, 240], 0.5 * a);
    c2.beginPath(); c2.arc(mx - R * 0.1, my + R * 0.7, Math.max(1, R * 0.03), 0, TAU); c2.fill();
    c2.beginPath(); c2.arc(mx - R * 0.34, my - R * 0.06, Math.max(0.8, R * 0.022), 0, TAU); c2.fill();
    /* the limb: the disc is a ball, and its edge turns away */
    const limb = c2.createRadialGradient(mx - R * 0.16, my - R * 0.18, R * 0.35, mx, my, R * 1.02);
    limb.addColorStop(0, rgba([14, 10, 30], 0)); limb.addColorStop(0.72, rgba([14, 10, 30], 0.14 * a)); limb.addColorStop(1, rgba([14, 10, 30], 0.62 * a));
    c2.fillStyle = limb; c2.fillRect(mx - R, my - R, R * 2, R * 2);
    /* the psalter: pages curving into a gutter, ruled */
    if (open > 0.01) {
      const g = R * 0.13 * open;
      for (const side of [-1, 1]) {
        const page = c2.createLinearGradient(mx, 0, mx + side * R * 0.42, 0);
        page.addColorStop(0, rgba([10, 7, 22], 0.6 * open * a)); page.addColorStop(1, rgba([10, 7, 22], 0));
        c2.fillStyle = page; c2.fillRect(side > 0 ? mx : mx - R * 0.42, my - R, R * 0.42, R * 2);
        /* the ruling: each line dips as it runs into the fold */
        c2.strokeStyle = rgba([40, 30, 66], 0.34 * a); c2.lineWidth = Math.max(0.6, R * 0.012);
        c2.beginPath();
        for (let i = 0; i < 9; i++) {
          if (open < 0.25 + (i / 9) * 0.6) continue;
          const y = my + (i - 4) * R * 0.15, half = Math.sqrt(Math.max(0, R * R - (y - my) * (y - my))) - R * 0.14;
          if (half < R * 0.2) continue;
          c2.moveTo(mx + side * half, y); c2.quadraticCurveTo(mx + side * R * 0.2, y, mx + side * (g * 0.5 + R * 0.05), y + R * 0.05);
        }
        c2.stroke();
      }
      /* the gutter itself, widest at the middle of the spine */
      c2.fillStyle = rgba([7, 5, 14], 0.9 * a);
      c2.beginPath(); c2.moveTo(mx, my - R); c2.quadraticCurveTo(mx - g, my, mx, my + R); c2.quadraticCurveTo(mx + g, my, mx, my - R); c2.fill();
      c2.strokeStyle = rgba([255, 244, 214], 0.3 * open * a); c2.lineWidth = 0.8;
      c2.beginPath(); c2.moveTo(mx, my - R); c2.quadraticCurveTo(mx - g, my, mx, my + R); c2.moveTo(mx, my - R); c2.quadraticCurveTo(mx + g, my, mx, my + R); c2.stroke();
    }
    c2.restore();
  });
}
