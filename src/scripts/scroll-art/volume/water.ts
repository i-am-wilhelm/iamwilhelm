/**
 * Equal Volume: the deep water. As the line that asks for it comes up,
 * water rises across the hall floor. A handrail stands along the floor;
 * by the line that says to let go of it, it has gone under. The water
 * goes out again as the gold goes into the vessel.
 */
import { clamp01, hash, lerp, reach, reduce, seg, smooth } from '../kit';

let deep: Element | null = null, rail: Element | null = null, looked = false;

export function drawWater(c: CanvasRenderingContext2D, o: { W: number; H: number; t: number; gold: number; tight: boolean }) {
  if (!looked && typeof document !== 'undefined') {
    looked = true;
    deep = document.querySelector('#sec3 p:nth-of-type(3)');
    rail = document.querySelector('#sec3 p:nth-of-type(7)');
  }
  /* both lines have done their work before the hold opens, a few lines further down */
  const rise = smooth(reach(deep, 0.95, 0.62)) * 0.5 + smooth(reach(rail, 0.95, 0.74)) * 0.5;
  const amt = clamp01(1 - seg(o.gold || 0, 0.45, 0.9));
  if (rise <= 0.01 || amt <= 0.01) return;
  const { W, H } = o, t = reduce ? 0 : Math.max(0, o.t);
  if (!(W > 0 && H > 0)) return;
  const a = amt * seg(rise, 0, 0.1);
  const ys = lerp(H * 1.02, H * 0.66, rise), floor = H * 0.95;
  const wave = (x: number) => ys + Math.sin(x * 0.021 + t * 0.9) * 2.6 + Math.sin(x * 0.047 - t * 0.6) * 1.4;
  const step = Math.max(14, W / 64);
  c.save();
  c.lineCap = 'round'; c.lineJoin = 'round';

  /* the rail: a top bar, a lower bar, posts down to the floor */
  const top = (x: number) => H * 0.795 + (x / W) * H * 0.012, low = (x: number) => top(x) + H * 0.045;
  const gapX = Math.max(84, W / 5), brass = '208,188,152';
  const dry = seg(rise, 0, 0.12) * amt;
  /* above the water it is plain */
  const bar = (f: (x: number) => number, w: number) => {
    c.beginPath();
    let pen = false;
    for (let x = -step; x <= W + step; x += step) {
      if (f(x) < wave(x)) { pen ? c.lineTo(x, f(x)) : c.moveTo(x, f(x)); pen = true; } else pen = false;
    }
    c.strokeStyle = `rgba(${brass},${(0.46 * dry).toFixed(3)})`; c.lineWidth = w; c.stroke();
    /* under it, the same bar, dim and bent by the water */
    c.beginPath(); pen = false;
    for (let x = -step; x <= W + step; x += step) {
      const y = f(x) + Math.sin(x * 0.05 + t * 1.5) * 1.6;
      if (f(x) >= wave(x)) { pen ? c.lineTo(x, y) : c.moveTo(x, y); pen = true; } else pen = false;
    }
    c.strokeStyle = `rgba(${brass},${(0.17 * dry).toFixed(3)})`; c.stroke();
  };
  bar(top, 2.2); bar(low, 1.2);
  for (let x = gapX * 0.4; x < W; x += gapX) {
    const y0 = top(x), yw = wave(x);
    if (yw > y0) {
      c.beginPath(); c.moveTo(x, y0); c.lineTo(x, Math.min(floor, yw));
      c.strokeStyle = `rgba(${brass},${(0.46 * dry).toFixed(3)})`; c.lineWidth = 2; c.stroke();
    }
    if (yw < floor) {
      c.beginPath();
      const from = Math.max(y0, yw);
      for (let k = 0; k <= 6; k++) { const y = lerp(from, floor, k / 6), xx = x + Math.sin(y * 0.09 + t * 1.6) * 2.2 * (k ? 1 : 0); k ? c.lineTo(xx, y) : c.moveTo(xx, y); }
      c.strokeStyle = `rgba(${brass},${(0.17 * dry).toFixed(3)})`; c.lineWidth = 2; c.stroke();
      /* where a post stands in the water, the surface breaks round it */
      if (yw > y0) {
        c.beginPath(); c.moveTo(x - 9, yw + 1); c.lineTo(x + 9, yw + 1); c.moveTo(x - 5, yw + 5); c.lineTo(x + 5, yw + 5);
        c.strokeStyle = `rgba(206,222,242,${(0.42 * a).toFixed(3)})`; c.lineWidth = 1; c.stroke();
      }
    }
  }

  /* the water itself */
  c.beginPath(); c.moveTo(-step, H + 4);
  for (let x = -step; x <= W + step; x += step) c.lineTo(x, wave(x));
  c.lineTo(W + step, H + 4); c.closePath();
  const gr = c.createLinearGradient(0, ys, 0, H);
  gr.addColorStop(0, `rgba(104,138,184,${(0.2 * a).toFixed(3)})`); gr.addColorStop(1, `rgba(40,62,104,${(0.4 * a).toFixed(3)})`);
  c.fillStyle = gr; c.fill();
  c.beginPath();
  for (let x = -step; x <= W + step; x += step) x < 0 ? c.moveTo(x, wave(x)) : c.lineTo(x, wave(x));
  c.strokeStyle = `rgba(200,218,242,${((o.tight ? 0.5 : 0.62) * a).toFixed(3)})`; c.lineWidth = 1.3; c.stroke();
  /* light lying on it further down: short level strokes that drift */
  c.beginPath();
  for (let r = 1; r <= 4; r++) {
    const y = ys + r * r * 6 + 4;
    if (y > H) break;
    for (let k = 0; k < 5; k++) {
      const x = ((hash(r * 5.3 + k * 2.1) * (W + 160) + t * (8 + r * 3)) % (W + 160)) - 80, len = 26 + 50 * hash(r + k * 3.9);
      c.moveTo(x, y); c.lineTo(x + len, y);
    }
  }
  c.strokeStyle = `rgba(200,218,242,${(0.2 * a).toFixed(3)})`; c.lineWidth = 1; c.stroke();
  c.restore();
}
