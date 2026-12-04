/**
 * The Keeper and the Flame: the salt-fogged panes. From the line that
 * says where she lives, the reader is close up against the lantern
 * glass: six lights in their bars, fogged with salt thickest at the
 * edges, runnels cleared through it by the wet, and the red flame large
 * behind it all, on her heartbeat.
 */
import { TAU, cache, hash, lerp, reduce, rpos } from '../kit';
import { ln, rgba, span } from './scene';
import type { Scene } from './scene';

export function drawPanes(K: Scene) {
  const { c, W, H } = K;
  const p = span(ln('flame', 3), ln('weather', 1), 0.92, 0.6, 0.6, 0.25) * (1 - K.d);
  if (p <= 0.01 || !(W > 0 && H > 0)) return;
  const pw = K.tight ? Math.min(W * 0.66, 290) : Math.min(H * 0.46, 360), ph = pw * 1.3;
  const cx = K.tight ? W * 0.5 : W * 0.63, cy = K.tight ? H * 0.46 : H * 0.48, x0 = cx - pw / 2, y0 = cy - ph / 2;
  const cap = K.cap, beat = K.beat, t = reduce ? 0 : K.t;
  c.save();
  /* behind the glass: the fire, out of focus */
  c.beginPath(); c.rect(x0, y0, pw, ph); c.clip();
  const fx = cx + pw * 0.04, fy = cy + ph * 0.16, fr = pw * 0.62 * (0.94 + 0.06 * beat);
  const g = c.createRadialGradient(fx, fy, 0, fx, fy, rpos(fr) || 1);
  g.addColorStop(0, rgba([255, 120, 70], Math.min(cap, 0.62) * p)); g.addColorStop(0.4, rgba([255, 58, 28], Math.min(cap, 0.34) * p)); g.addColorStop(1, rgba([255, 58, 28], 0));
  c.fillStyle = g; c.fillRect(x0, y0, pw, ph);
  const fh = ph * 0.46 * beat, sway = reduce ? 0 : Math.sin(t * 2.3) * pw * 0.02;
  for (const [k, a, col] of [[1, 0.2, [255, 70, 36]], [0.74, 0.3, [255, 110, 56]], [0.46, 0.42, [255, 196, 140]]] as [number, number, number[]][]) {
    const w = pw * 0.2 * k, base = fy + fh * 0.4, tip = base - fh * k;
    c.beginPath(); c.moveTo(fx, base);
    c.bezierCurveTo(fx + w * 1.6, base - fh * 0.16, fx + w * 0.8 + sway, tip + fh * 0.36 * k, fx + sway * 1.6, tip);
    c.bezierCurveTo(fx - w * 0.8 + sway, tip + fh * 0.36 * k, fx - w * 1.6, base - fh * 0.16, fx, base);
    c.closePath();
    c.fillStyle = rgba(col, Math.min(cap, a + 0.1) * p); c.fill();
  }
  c.restore();
  /* the glass itself holds still: salt, runnels, drops and bars, painted once for each step of its coming */
  cache(c, 'kf-panes', `${Math.round(x0)},${Math.round(y0)},${Math.round(pw)}|${Math.round(p * 20)}|${K.tight ? 1 : 0}`, [x0 - 6, y0 - 6, pw + 12, ph + 12], (c2) => {
    const cols = 2, rows = 3, cw = pw / cols, ch = ph / rows;
    c2.save();
    c2.lineCap = 'round'; c2.lineJoin = 'round';
    /* the fog of salt: a film over everything, and a crust that thickens to the edges of each light */
    c2.fillStyle = rgba([196, 206, 218], 0.07 * p); c2.fillRect(x0, y0, pw, ph);
    for (let i = 0; i < (K.tight ? 520 : 900); i++) {
      const col = Math.floor(hash(i * 1.3) * cols), row = Math.floor(hash(i * 2.9) * rows);
      /* pushed toward the nearest edge of its light */
      const u0 = hash(i * 4.1), v0 = hash(i * 6.7), u = u0 < 0.5 ? u0 * u0 * 2 : 1 - (1 - u0) * (1 - u0) * 2, v = v0 < 0.5 ? v0 * v0 * 2 : 1 - (1 - v0) * (1 - v0) * 2;
      const s = hash(i * 8.3) > 0.8 ? 2 : 1;
      c2.fillStyle = rgba([226, 232, 240], (0.1 + 0.2 * hash(i * 3.7)) * p);
      c2.fillRect(x0 + (col + u) * cw, y0 + (row + v) * ch, s, s);
    }
    /* runnels: where a drop has run down, the salt is gone, and the track has a wet edge and a bead at its foot */
    for (let i = 0; i < 9; i++) {
      const x = x0 + pw * (0.07 + 0.86 * hash(i * 5.9)), ya = y0 + ph * (0.02 + 0.5 * hash(i * 2.2)), yb = Math.min(y0 + ph - 6, ya + ph * (0.16 + 0.34 * hash(i * 7.4)));
      const track = (off: number) => {
        c2.beginPath();
        for (let k = 0; k <= 10; k++) { const y = lerp(ya, yb, k / 10), xx = x + off + Math.sin(k * 1.1 + i * 3) * 2.2 + (hash(i * 11 + k) - 0.5) * 1.6; k ? c2.lineTo(xx, y) : c2.moveTo(xx, y); }
      };
      track(0); c2.strokeStyle = rgba([0, 0, 0], 0.26 * p); c2.lineWidth = 3.2; c2.stroke();
      track(1.4); c2.strokeStyle = rgba([236, 240, 248], Math.min(cap, 0.36) * p); c2.lineWidth = 1; c2.stroke();
      c2.fillStyle = rgba([236, 240, 248], Math.min(cap, 0.5) * p);
      c2.beginPath(); c2.arc(x + Math.sin(10 * 1.1 + i * 3) * 2.2, yb + 2, 2.2, 0, TAU); c2.fill();
    }
    /* drops that have not run yet */
    for (let i = 0; i < 22; i++) {
      const x = x0 + pw * (0.05 + 0.9 * hash(i * 3.1 + 40)), y = y0 + ph * (0.05 + 0.9 * hash(i * 5.3 + 40)), r = 1.2 + 1.8 * hash(i * 9.9);
      c2.strokeStyle = rgba([236, 240, 248], Math.min(cap, 0.4) * p); c2.lineWidth = 1;
      c2.beginPath(); c2.arc(x, y, r, 0, TAU); c2.stroke();
      c2.fillStyle = rgba([255, 255, 255], Math.min(cap, 0.5) * p); c2.fillRect(x - r * 0.4, y - r * 0.5, 1, 1);
    }
    /* the bars: a frame, one upright, two transoms; lit on the side toward the fire */
    const bar = Math.max(3, pw * 0.022);
    c2.strokeStyle = rgba([10, 11, 16], 0.9 * p); c2.lineWidth = bar;
    c2.beginPath();
    c2.rect(x0, y0, pw, ph);
    c2.moveTo(cx, y0); c2.lineTo(cx, y0 + ph);
    for (let r = 1; r < rows; r++) { c2.moveTo(x0, y0 + r * ch); c2.lineTo(x0 + pw, y0 + r * ch); }
    c2.stroke();
    c2.strokeStyle = rgba([222, 190, 160], Math.min(cap, 0.42) * p); c2.lineWidth = 1;
    c2.beginPath();
    c2.rect(x0 + bar / 2 + 0.5, y0 + bar / 2 + 0.5, pw - bar - 1, ph - bar - 1);
    c2.moveTo(cx + bar / 2 + 0.5, y0); c2.lineTo(cx + bar / 2 + 0.5, y0 + ph);
    for (let r = 1; r < rows; r++) { c2.moveTo(x0, y0 + r * ch + bar / 2 + 0.5); c2.lineTo(x0 + pw, y0 + r * ch + bar / 2 + 0.5); }
    c2.stroke();
    c2.restore();
  });
}
