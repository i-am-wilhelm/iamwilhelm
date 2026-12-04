/**
 * PHARMAKON: the veil, as cloth. Under the page's own dimming there is
 * now a gauze: fine warp threads and weft threads, open-woven, hanging in
 * slow folds that travel across it. Where the hand is, the threads are
 * pushed aside and crowd at the edge of the opening.
 */
import { cache, reduce, seg, smooth } from '../kit';
import type { Nave } from './nave';

/** `hx, hy` is the hand; `hole` is how wide the page has the veil open there. */
export function drawVeil(N: Nave, hx: number, hy: number, hole: number) {
  const { c, W, H } = N;
  /* cloth only where the page has the veil well down; a trace of it elsewhere */
  const v = smooth(seg(N.veil, 0.34, 0.95));
  if (v <= 0.02 || !(W > 0 && H > 0)) return;
  /* cloth moves slowly: it is woven ten times a second into a canvas of its own, and laid down from there */
  const pose = reduce ? 0 : Math.floor(N.t * 10), t = pose / 10, gap = N.slim ? 7 : 6.5, run = 26;
  const r2 = Math.max(400, hole * hole * 0.5), push = Math.max(10, hole) * 0.55;
  cache(c, 'ph-veil', `${pose}|${Math.round(hx / 4)},${Math.round(hy / 4)},${Math.round(hole / 6)}|${Math.round(v * 30)}`, [0, 0, W, H], (c2) => {
    c2.save();
    c2.lineCap = 'butt'; c2.lineJoin = 'round';
    /* the warp hangs; the folds gather it, so the threads lie thick in one place and thin in the next */
    c2.beginPath();
    for (let x0 = -gap * 3; x0 <= W + gap * 3; x0 += gap) {
      for (let y0 = -run; y0 <= H + run; y0 += run) {
        let x = x0 + Math.sin(x0 * 0.021 + y0 * 0.004 + t * 0.35) * 9 + Math.sin(x0 * 0.057 - t * 0.2 + y0 * 0.002) * 4, y = y0;
        const dx = x - hx, dy = y - hy, d2 = dx * dx + dy * dy, k = push * Math.exp(-d2 / r2) / (Math.sqrt(d2) || 1);
        x += dx * k; y += dy * k;
        y0 === -run ? c2.moveTo(x, y) : c2.lineTo(x, y);
      }
    }
    c2.strokeStyle = `rgba(206,196,232,${((N.slim ? 0.085 : 0.1) * v).toFixed(3)})`; c2.lineWidth = 0.6; c2.stroke();
    /* the weft crosses it, sagging with the same folds */
    c2.beginPath();
    for (let y0 = -gap * 3; y0 <= H + gap * 3; y0 += gap * 1.5) {
      for (let x0 = -run; x0 <= W + run; x0 += run) {
        let x = x0, y = y0 + Math.sin(x0 * 0.006 + t * 0.3 + y0 * 0.013) * 6 + Math.sin(x0 * 0.021 - t * 0.17) * 2.5;
        const dx = x - hx, dy = y - hy, d2 = dx * dx + dy * dy, k = push * Math.exp(-d2 / r2) / (Math.sqrt(d2) || 1);
        x += dx * k; y += dy * k;
        x0 === -run ? c2.moveTo(x, y) : c2.lineTo(x, y);
      }
    }
    c2.strokeStyle = `rgba(206,196,232,${((N.slim ? 0.05 : 0.06) * v).toFixed(3)})`; c2.lineWidth = 0.6; c2.stroke();
    c2.restore();
  });
}
