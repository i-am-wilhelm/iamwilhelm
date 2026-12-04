/**
 * Equal Volume: through the windows. When a mirror has become a window
 * there is a country in it: ground under a horizon, far hills, a line of
 * trees, and a cloud going by. And at the line where the children find
 * the hall, three small figures walk in across its floor.
 */
import { TAU, cache, clamp01, hash, lerp, memo, noise, reach, reduce, rpos, seg, smooth } from '../kit';

interface Rect { x: number; y: number; w: number; h: number }
interface Panel { sky: number; phase: number }

/** One cloud, drawn once: every window shows a piece of it going by. */
function cloud(): HTMLCanvasElement | null {
  return memo('ev-cloud', () => {
    if (typeof document === 'undefined') return null;
    const cv = document.createElement('canvas'); cv.width = 96; cv.height = 40;
    const c = cv.getContext('2d');
    if (!c) return null;
    c.fillStyle = 'rgba(255,253,246,.92)';
    c.beginPath();
    c.arc(26, 26, 12, 0, TAU); c.arc(46, 19, 16, 0, TAU); c.arc(68, 25, 13, 0, TAU);
    c.rect(26, 26, 42, 12);
    c.fill();
    return cv;
  });
}

export function drawWindows(c: CanvasRenderingContext2D, panels: Panel[], rects: Rect[], t: number) {
  const cl = cloud(), tt = reduce ? 0 : Math.max(0, t);
  for (let i = 0; i < panels.length; i++) {
    const p = panels[i], r = rects[i];
    if (!p || !r || !(p.sky > 0.02) || !(r.w > 4 && r.h > 4)) continue;
    const sky = clamp01(p.sky);
    /* the cloud first, so the hills stand in front of it */
    if (cl) {
      const cw = Math.max(30, r.w * 0.95), chh = cw * 40 / 96, span = r.w + cw * 2.2;
      const x = r.x + 1 - cw + ((tt * r.w * 0.03 + ((p.phase || 0) / 6.28 + i * 0.37) * span) % span);
      const y = r.y + r.w * 0.5 + r.h * (0.06 + 0.16 * hash(i * 3.7));
      /* only the part of it that is inside this window */
      const x0 = Math.max(x, r.x + 1), x1 = Math.min(x + cw, r.x + r.w - 1);
      if (x1 - x0 > 1) {
        c.save(); c.globalAlpha = sky * 0.9;
        c.drawImage(cl, (x0 - x) / cw * 96, 0, (x1 - x0) / cw * 96, 40, x0, y, x1 - x0, chh);
        c.restore();
      }
    }
    /* the country: it holds still, so it is painted once for each window and kept */
    const bx = r.x + 1, by = r.y + r.h * 0.5, bw = r.w - 2, bh = r.h * 0.5;
    cache(c, 'ev-win' + i, `${Math.round(r.x)},${Math.round(r.y)},${Math.round(r.w)},${Math.round(r.h)}|${Math.round(sky * 25)}`, [bx, by, bw, bh], (c2) => {
      const hy = r.y + r.h * 0.74, n = 14;
      c2.save();
      c2.beginPath(); c2.rect(bx, by, bw, bh); c2.clip();
      /* far hills, a shade bluer than the sky behind them */
      c2.beginPath(); c2.moveTo(r.x, r.y + r.h);
      for (let k = 0; k <= n; k++) c2.lineTo(r.x + r.w * k / n, hy - r.h * (0.035 + 0.075 * noise(k * 0.6 + i * 9.1)));
      c2.lineTo(r.x + r.w, r.y + r.h); c2.closePath();
      c2.fillStyle = `rgba(128,152,176,${(0.75 * sky).toFixed(3)})`; c2.fill();
      /* the ground, rising a little to one side */
      const tilt = (hash(i * 2.3) - 0.5) * r.h * 0.03;
      c2.beginPath(); c2.moveTo(r.x, hy - tilt); c2.lineTo(r.x + r.w, hy + tilt); c2.lineTo(r.x + r.w, r.y + r.h); c2.lineTo(r.x, r.y + r.h); c2.closePath();
      const gg = c2.createLinearGradient(0, hy, 0, r.y + r.h);
      gg.addColorStop(0, `rgba(150,166,126,${sky.toFixed(3)})`); gg.addColorStop(1, `rgba(106,126,96,${sky.toFixed(3)})`);
      c2.fillStyle = gg; c2.fill();
      c2.strokeStyle = `rgba(236,236,214,${(0.55 * sky).toFixed(3)})`; c2.lineWidth = 1;
      c2.beginPath(); c2.moveTo(r.x, hy - tilt); c2.lineTo(r.x + r.w, hy + tilt); c2.stroke();
      /* a line of trees standing on the horizon */
      c2.fillStyle = `rgba(50,70,58,${(0.92 * sky).toFixed(3)})`;
      const trees = 3 + (i % 2);
      for (let k = 0; k < trees; k++) {
        const u = (k + 0.2 + 0.6 * hash(i * 5.1 + k * 2.7)) / trees;
        const x = r.x + r.w * u, base = lerp(hy - tilt, hy + tilt, u) + 1, th = r.h * (0.05 + 0.055 * hash(i + k * 4.3)), tw = Math.max(2.4, th * 0.3);
        c2.beginPath();
        c2.moveTo(x - tw * 0.3, base); c2.lineTo(x - tw, base - th * 0.36); c2.lineTo(x - tw * 0.6, base - th * 0.78); c2.lineTo(x, base - th);
        c2.lineTo(x + tw * 0.6, base - th * 0.78); c2.lineTo(x + tw, base - th * 0.36); c2.lineTo(x + tw * 0.3, base);
        c2.closePath(); c2.fill();
      }
      c2.restore();
    });
  }
}

let hall: Element | null = null, looked = false;

/** The children, coming in from the left. They stop in a row just past `x0`, where the little one is. */
export function drawChildren(c: CanvasRenderingContext2D, o: { W: number; H: number; t: number; x0: number }) {
  if (!looked && typeof document !== 'undefined') {
    looked = true;
    for (const el of Array.from(document.querySelectorAll('#sec3 .ln'))) if ((el.textContent || '').trim().indexOf('find a hall') === 0) { hall = el; break; }
  }
  const e = reach(hall, 0.9, 0.5);
  if (e <= 0.005) return;
  const { W, H } = o;
  if (!(W > 0 && H > 0)) return;
  const sc = Math.max(1, Math.min(1.5, H / 844)), hs = [27, 33, 23], tt = reduce ? 0 : Math.max(0, o.t);
  c.save();
  c.fillStyle = '#d9d2c3'; c.strokeStyle = '#d9d2c3';
  c.lineCap = 'round'; c.lineJoin = 'round';
  for (let k = 0; k < 3; k++) {
    const h = hs[k] * sc, p = reduce ? (e > 0.5 ? 1 : 0) : smooth(seg(e, k * 0.16, 0.62 + k * 0.16));
    if (p <= 0) continue;
    const tx = (isFinite(o.x0) ? o.x0 : W * 0.3) + 12 + (2 - k) * hs[1] * sc * 0.86, x = lerp(-h - k * 18, tx, p);
    const walking = p < 0.995, stride = walking ? Math.sin(p * 30 + k * 2) : 0;
    const y = H * 0.955 - (walking ? Math.abs(Math.sin(p * 30 + k * 2 + 0.6)) * h * 0.04 : 0);
    const r = h * 0.16, sway = walking ? 0 : Math.sin(tt * 0.8 + k * 2.1) * h * 0.01;
    c.globalAlpha = 0.82 * smooth(seg(p, 0, 0.12));
    /* head, tunic */
    c.beginPath(); c.arc(x + sway, y - h + r, rpos(r), 0, TAU); c.fill();
    c.beginPath();
    c.moveTo(x - h * 0.12, y - h + r * 2.1); c.lineTo(x + h * 0.12, y - h + r * 2.1);
    c.lineTo(x + h * 0.19, y - h * 0.24); c.lineTo(x - h * 0.19, y - h * 0.24); c.closePath(); c.fill();
    /* legs, in step while they walk */
    c.lineWidth = Math.max(1.5, h * 0.075);
    c.beginPath();
    c.moveTo(x - h * 0.07, y - h * 0.25); c.lineTo(x - h * 0.07 + stride * h * 0.12, y);
    c.moveTo(x + h * 0.07, y - h * 0.25); c.lineTo(x + h * 0.07 - stride * h * 0.12, y);
    /* arms: the one in front reaches back for the hand of the next */
    c.moveTo(x + h * 0.12, y - h * 0.58); c.lineTo(x + h * 0.2 + stride * h * 0.06, y - h * 0.38);
    c.moveTo(x - h * 0.12, y - h * 0.58); c.lineTo(x - h * 0.24 - stride * h * 0.06, y - h * 0.4);
    c.stroke();
  }
  c.restore();
}
