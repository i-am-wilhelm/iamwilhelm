/**
 * Equal Volume: the mend. Gold is laid along the same cracks the hands
 * left, forks and all: a dark bed of lacquer, the gold on it, and a thin
 * light along one side so the seam stands up from the clay as a bead.
 * While the reader holds, a glint travels each seam.
 */
import { TAU, cache, clamp01, halo, reduce, rpos } from '../kit';
import { cracks, pointAt, seam } from './cracks';

interface Geom { w: number; h: number; cx: number; cy: number; y0: number }

export function drawGold(c: CanvasRenderingContext2D, g: Geom, gold: number, holding: boolean, t: number) {
  const a = clamp01(gold);
  if (a <= 0.02 || !(g.w > 2) || !isFinite(g.cx + g.y0)) return;
  const list = cracks(), s = Math.max(1, Math.min(1.7, g.w / 170)), pad = 10;
  /* the seams hold still: painted when the gold has moved a step, then kept */
  cache(c, 'ev-gold', `${Math.round(g.cx * 4)},${Math.round(g.y0 * 4)},${Math.round(g.w * 4)}|${Math.round(a * 50)}`,
    [g.cx - g.w / 2 - pad, g.y0 - pad, g.w + pad * 2, g.h + pad * 2], (c2) => {
      c2.save();
      c2.lineCap = 'round'; c2.lineJoin = 'round';
      for (const cr of list) {
        seam(c2, g, cr, 1);
        c2.strokeStyle = `rgba(112,74,22,${(0.85 * a).toFixed(3)})`; c2.lineWidth = 3.3 * s; c2.stroke();
        seam(c2, g, cr, 1);
        c2.strokeStyle = `rgba(214,170,78,${a.toFixed(3)})`; c2.lineWidth = 1.9 * s; c2.stroke();
        seam(c2, g, cr, 1, -0.55 * s, -0.6 * s);
        c2.strokeStyle = `rgba(255,240,196,${(0.8 * a).toFixed(3)})`; c2.lineWidth = 0.7 * s; c2.stroke();
        /* where a seam forks or ends, the gold pools into a bead */
        const ends: number[][] = [cr.main[cr.main.length - 1]];
        for (const tw of cr.twigs) { ends.push(tw.pts[0], tw.pts[2]); }
        for (const p of ends) {
          const x = g.cx + p[0] * g.w, y = g.y0 + p[1] * g.h;
          c2.fillStyle = `rgba(226,186,96,${a.toFixed(3)})`;
          c2.beginPath(); c2.arc(x, y, rpos(1.7 * s), 0, TAU); c2.fill();
          c2.fillStyle = `rgba(255,244,210,${(0.85 * a).toFixed(3)})`;
          c2.beginPath(); c2.arc(x - 0.5 * s, y - 0.5 * s, rpos(0.6 * s), 0, TAU); c2.fill();
        }
      }
      c2.restore();
    });
  if (!holding) return;
  /* the glint: one to a seam, each a little behind the last */
  list.forEach((cr, j) => {
    const f = reduce ? 0.5 : ((Math.max(0, t) * 0.42 + j * 0.21) % 1);
    const [x, y] = pointAt(g, cr, f), fade = Math.sin(Math.PI * f);
    halo(c, x, y, rpos(8 * s), '255,240,200', 0.85 * a * fade);
    c.fillStyle = `rgba(255,252,240,${(0.95 * a * fade).toFixed(3)})`;
    c.beginPath(); c.arc(x, y, rpos(1.5 * s), 0, TAU); c.fill();
  });
}
