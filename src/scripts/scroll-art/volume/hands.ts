/**
 * Equal Volume: the hands. A pair of cupped hands comes out of a mirror
 * on its arm, the colour of the glass. It reaches the bowl, dips, and goes
 * back the way it came with a cupful of the gold in it, spilling a little.
 * It arrives at its mirror as the mirror flares.
 *
 * The page keeps the clock: each hand is one of its `threads`, `t` running
 * from 0 to about 1.4, and the mirror flares at 1.
 */
import { TAU, clamp01, lerp, reduce, rpos, seg, smooth } from '../kit';

interface Geom { w: number; h: number; cx: number; cy: number; y0: number }
interface Rect { x: number; y: number; w: number; h: number }

export function drawHands(c: CanvasRenderingContext2D, threads: { p: number; t: number }[], rects: Rect[], g: Geom, o: { H: number; cap: number }) {
  if (!threads.length || !(g.w > 2)) return;
  const cap = (v: number) => Math.min(o.cap, v);
  for (const th of threads) {
    const r = rects[th.p];
    if (!r) continue;
    const side = th.p < 3 ? -1 : 1;
    const ex = r.x + r.w / 2, ey = r.y + r.h * 0.55;
    const sx = g.cx + side * g.w * 0.3, sy = g.y0 + 4;
    const mx = (sx + ex) / 2, my = Math.min(sy, ey) - o.H * 0.18;
    /* 0 at the bowl, 1 at the mirror */
    const q = (u: number): [number, number] => [(1 - u) * (1 - u) * sx + 2 * (1 - u) * u * mx + u * u * ex, (1 - u) * (1 - u) * sy + 2 * (1 - u) * u * my + u * u * ey];
    const t = Math.max(0, th.t || 0);
    let u = 0, dip = 0, full = true, al = 1;
    if (reduce) al = clamp01(1 - (t - 1) / 0.4);
    else if (t < 0.42) { u = 1 - smooth(t / 0.42); full = false; al = smooth(seg(t, 0, 0.1)); }
    else if (t < 0.56) { dip = Math.sin(Math.PI * (t - 0.42) / 0.14); full = t > 0.49; }
    else { u = smooth(seg(t, 0.56, 1)); al = clamp01(1 - (t - 1) / 0.3); }
    if (al <= 0.01) continue;
    const [px, py] = q(u), hx = px, hy = py + dip * g.h * 0.2;
    const sz = Math.max(12, Math.min(26, g.w * 0.12)) * lerp(1, 0.62, u);
    /* drawn in its own frame: the wrist is on the mirror's side, the fingers on the other */
    const X = (k: number) => side * k * sz, Y = (k: number) => k * sz;
    c.save();
    c.lineCap = 'round'; c.lineJoin = 'round';
    /* the thread back to the glass it came out of */
    const [ax, ay] = q(Math.min(1, u + 0.14));
    if (u < 0.82) {
      c.strokeStyle = `rgba(176,194,226,${(0.18 * al).toFixed(3)})`; c.lineWidth = 1;
      c.beginPath(); c.moveTo(ax, ay);
      for (let i = 1; i <= 8; i++) { const [x, y] = q(lerp(Math.min(1, u + 0.14), 1, i / 8)); c.lineTo(x, y); }
      c.stroke();
    }
    /* the forearm: wide at the wrist, narrowing away to nothing */
    const wx = hx + X(1.2), wy = hy + Y(0.12), dx = ax - wx, dy = ay - wy, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
    c.beginPath();
    c.moveTo(wx + nx * sz * 0.2, wy + ny * sz * 0.2); c.lineTo(ax + nx * sz * 0.05, ay + ny * sz * 0.05);
    c.lineTo(ax - nx * sz * 0.05, ay - ny * sz * 0.05); c.lineTo(wx - nx * sz * 0.2, wy - ny * sz * 0.2);
    c.closePath();
    c.fillStyle = `rgba(190,206,232,${(cap(0.4) * al).toFixed(3)})`; c.fill();
    c.translate(hx, hy);
    /* what it carries, spilling */
    if (full && !reduce && t > 0.56) {
      for (let d = 0; d < 2; d++) {
        const k = ((t - 0.56) * 1.6 + d * 0.5) % 1;
        c.fillStyle = `rgba(232,200,110,${(cap(0.85) * (1 - k) * al).toFixed(3)})`;
        c.beginPath(); c.arc(X(d ? -0.5 : 0.1), Y(0.62 + k * 2.4), rpos(1.6 - k * 0.6), 0, TAU); c.fill();
      }
    }
    /* the cupped hand, from the side: heel of the palm, the hollow, fingers curling up at the far end */
    c.beginPath();
    c.moveTo(X(1.25), Y(-0.08));
    c.quadraticCurveTo(X(0.7), Y(-0.14), X(0.42), Y(0.02));
    c.quadraticCurveTo(X(-0.2), Y(0.36), X(-0.78), Y(-0.02));
    c.quadraticCurveTo(X(-0.98), Y(-0.2), X(-1.02), Y(-0.5));
    c.quadraticCurveTo(X(-1.2), Y(-0.52), X(-1.22), Y(-0.32));
    c.bezierCurveTo(X(-1.18), Y(0.5), X(-0.3), Y(0.82), X(0.5), Y(0.56));
    c.quadraticCurveTo(X(0.9), Y(0.42), X(1.25), Y(0.34));
    c.closePath();
    c.fillStyle = `rgba(204,216,238,${(cap(0.5) * al).toFixed(3)})`; c.fill();
    c.strokeStyle = `rgba(230,238,250,${(cap(0.72) * al).toFixed(3)})`; c.lineWidth = 1; c.stroke();
    /* the cupful, lying in the hollow */
    if (full) {
      c.beginPath();
      c.moveTo(X(0.36), Y(0.0)); c.quadraticCurveTo(X(-0.2), Y(0.34), X(-0.74), Y(-0.04)); c.closePath();
      c.fillStyle = `rgba(238,206,112,${(cap(0.95) * al).toFixed(3)})`; c.fill();
    }
    /* three lines part the fingers; the thumb stands on the near side */
    c.strokeStyle = `rgba(230,238,250,${(cap(0.62) * al).toFixed(3)})`; c.lineWidth = 1;
    c.beginPath();
    for (const f of [0.0, 1, 2]) { c.moveTo(X(-1.08 + f * 0.035), Y(-0.34 + f * 0.13)); c.quadraticCurveTo(X(-0.98 + f * 0.1), Y(0.2 + f * 0.1), X(-0.5 + f * 0.16), Y(0.42 + f * 0.08)); }
    c.stroke();
    c.beginPath();
    c.moveTo(X(0.62), Y(-0.1)); c.quadraticCurveTo(X(0.52), Y(-0.5), X(0.3), Y(-0.44)); c.quadraticCurveTo(X(0.22), Y(-0.2), X(0.42), Y(0.02)); c.closePath();
    c.fillStyle = `rgba(204,216,238,${(cap(0.5) * al).toFixed(3)})`; c.fill(); c.stroke();
    c.restore();
  }
}
