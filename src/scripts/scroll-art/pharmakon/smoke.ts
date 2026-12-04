/**
 * PHARMAKON: the fumigation. One censer stands at the edge of the pool,
 * and the smoke goes up from it in ribbons. Each ribbon is a line drawn
 * through a slowly rising field of eddies (the curl of a noise, so it
 * turns and never bunches), thin and bright at the censer, wide and faint
 * by the time it is lost in the roof. Violet while the venom has the
 * room, gold as the antidote takes it: the colour the page already mixes.
 */
import { cache, lerp, memo, reduce } from '../kit';
import { censerAt, rgba } from './nave';
import type { Nave } from './nave';

const h2 = (i: number, j: number) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
function n2(x: number, y: number) {
  const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  return lerp(lerp(h2(i, j), h2(i + 1, j), u), lerp(h2(i, j + 1), h2(i + 1, j + 1), u), v);
}

const STEPS = 46;

/** One soft puff in the smoke's colour. A ribbon is this, laid down along its line: wide soft strokes cost a phone its frames, and stamps do not. */
function puff(col: number[]): HTMLCanvasElement | null {
  const r = col[0] >> 3 << 3, g = col[1] >> 3 << 3, b = col[2] >> 3 << 3;
  return memo(`ph-puff-${r},${g},${b}`, () => {
    if (typeof document === 'undefined') return null;
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 64;
    const c = cv.getContext('2d');
    if (!c) return null;
    const gr = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, `rgba(${r},${g},${b},1)`); gr.addColorStop(0.35, `rgba(${r},${g},${b},.5)`); gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
    c.fillStyle = gr; c.fillRect(0, 0, 64, 64);
    return cv;
  });
}
const xs = new Float32Array(STEPS + 1), ys = new Float32Array(STEPS + 1);

export function drawSmoke(N: Nave) {
  const { c, W, H } = N, a = N.smoke;
  if (!(W > 0 && H > 0)) return;
  const at = censerAt(N), t = reduce ? 0 : N.t, col = N.scol;
  if (a > 0.01) {
    const cell = Math.max(90, Math.min(W, H) * 0.2), F = 1 / cell, eps = 5, rise = (at.y + H * 0.06) / STEPS, n = N.slim ? 4 : 5;
    /* the field: two sizes of eddy, both drifting upward */
    const psi = (x: number, y: number, s: number) => n2(x * F + s, y * F + t * 0.16) + 0.5 * n2(x * F * 2.3 + 7.1 + s, y * F * 2.3 + t * 0.27);
    const sprite = puff(col);
    c.save();
    for (let r = 0; r < n; r++) {
      const seed = r * 0.19;
      let x = at.x + (r - (n - 1) / 2) * 1.6, y = at.y - 9;
      xs[0] = x; ys[0] = y;
      for (let k = 1; k <= STEPS; k++) {
        const s = k / STEPS, curl = (psi(x, y + eps, seed) - psi(x, y - eps, seed)) / (2 * eps * F);
        x += curl * rise * (0.12 + 1.5 * s); y -= rise;
        xs[k] = x; ys[k] = y;
      }
      /* laid down as puffs along the line, each wider and fainter than the one under it, close enough to run together */
      if (!sprite) continue;
      const tone = 0.75 + 0.25 * ((r * 5) % 3) / 2;
      for (let k = 0; k < STEPS; k++) {
        const s0 = k / STEPS, rad = lerp(3.2, N.slim ? 15 : 20, Math.pow(s0, 0.8)), m = Math.max(1, Math.ceil(rise / (rad * 1.05)));
        c.globalAlpha = Math.min(N.cap, 0.3) * a * Math.pow(1 - s0, 1.25) * tone / Math.sqrt(m) * (s0 < 0.2 ? 1.6 : 1);
        for (let j = 0; j < m; j++) { const f = j / m, x1 = lerp(xs[k], xs[k + 1], f), y1 = lerp(ys[k], ys[k + 1], f); c.drawImage(sprite, x1 - rad, y1 - rad, rad * 2, rad * 2); }
      }
    }
    c.restore();
  }
  /* the censer: a footed bowl with a pierced lid, and the coal showing through */
  const s = N.slim ? 0.8 : 1, on = Math.min(N.cap, 0.3 + 0.5 * Math.min(1, a));
  cache(c, 'ph-censer', `${Math.round(at.x)},${Math.round(at.y)}|${Math.round(on * 20)}|${col.join(',')}`, [at.x - 22 * s, at.y - 26 * s, 44 * s, 30 * s], (c2) => {
    const x = at.x, y = at.y;
    c2.save();
    c2.lineCap = 'round'; c2.lineJoin = 'round';
    const g = c2.createRadialGradient(x, y - 9 * s, 0, x, y - 9 * s, 16 * s);
    g.addColorStop(0, rgba(col, 0.5 * on)); g.addColorStop(1, rgba(col, 0));
    c2.fillStyle = g; c2.fillRect(x - 16 * s, y - 25 * s, 32 * s, 32 * s);
    c2.fillStyle = rgba([10, 7, 18], 0.92);
    c2.beginPath(); c2.moveTo(x - 9 * s, y - 9 * s); c2.quadraticCurveTo(x - 9 * s, y - 2 * s, x - 2.5 * s, y - 2 * s); c2.lineTo(x - 4 * s, y); c2.lineTo(x + 4 * s, y); c2.lineTo(x + 2.5 * s, y - 2 * s); c2.quadraticCurveTo(x + 9 * s, y - 2 * s, x + 9 * s, y - 9 * s); c2.closePath(); c2.fill();
    c2.strokeStyle = rgba([214, 178, 110], on); c2.lineWidth = 1;
    c2.stroke();
    c2.beginPath(); c2.moveTo(x - 9 * s, y - 9 * s); c2.quadraticCurveTo(x, y - 20 * s, x + 9 * s, y - 9 * s); c2.moveTo(x - 10.5 * s, y - 9 * s); c2.lineTo(x + 10.5 * s, y - 9 * s); c2.moveTo(x, y - 14.5 * s); c2.lineTo(x, y - 17.5 * s); c2.stroke();
    c2.fillStyle = rgba([255, 214, 150], Math.min(1, on * 1.4));
    for (const dx of [-4.5, 0, 4.5]) c2.fillRect(x + dx * s - 0.8, y - 11.5 * s - (dx ? 0 : 1.5 * s), 1.6, 1.6);
    c2.restore();
  });
}
