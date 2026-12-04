/**
 * The Keeper and the Flame: weather. It arrives twice: at the line where
 * love comes in like weather, and at the storms that drown the lamps of
 * open country. A fog bank moves in along the horizon, rain comes down
 * on a slant, and the sea gets up: steeper water, running faster, with
 * white on it.
 */
import { clamp01, hash, lerp, memo, reduce } from '../kit';
import { ln, rgba, shoreX, span } from './scene';
import type { Scene } from './scene';

/** One soft bank of fog, drawn once; the weather is this, laid down several times over. */
function bank(): HTMLCanvasElement | null {
  return memo('kf-fog', () => {
    if (typeof document === 'undefined') return null;
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64;
    const c = cv.getContext('2d');
    if (!c) return null;
    c.save(); c.scale(1, 0.25);
    const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, 'rgba(206,214,226,1)'); g.addColorStop(0.55, 'rgba(206,214,226,.5)'); g.addColorStop(1, 'rgba(206,214,226,0)');
    c.fillStyle = g; c.fillRect(0, 0, 256, 256);
    c.restore();
    return cv;
  });
}

export function drawWeather(K: Scene) {
  const { c, W, H, hz } = K;
  const storm = clamp01(Math.max(span(ln('weather', 2), ln('weather', 5)), span(ln('secret', 6), ln('water', 3)))) * (1 - K.d);
  if (storm <= 0.01 || !(W > 0 && H > 0)) return;
  const t = reduce ? 0 : K.t;
  c.save();
  c.lineCap = 'round'; c.lineJoin = 'round';
  /* the sea getting up: long steep swells, and white where they break */
  const span0 = H - hz;
  for (let i = 0; i < 4; i++) {
    const f = (i + 0.7) / 4, y = hz + span0 * Math.pow(f, 1.5), edge = shoreX(K, y) - 8, amp = (2.5 + 7 * f) * storm, step = Math.max(14, W / 50);
    c.beginPath();
    for (let x = -step; x <= edge; x += step) {
      const yy = y + Math.sin(x * (0.022 - 0.008 * f) + t * (1.5 + f) + i * 2) * amp + Math.sin(x * 0.05 + t * 2.3) * amp * 0.3;
      x < 0 ? c.moveTo(x, yy) : c.lineTo(x, yy);
    }
    c.strokeStyle = rgba([150, 168, 200], (0.14 + 0.16 * f) * storm); c.lineWidth = 1 + f; c.stroke();
  }
  c.beginPath();
  for (let i = 0; i < (K.tight ? 14 : 22); i++) {
    const f = hash(i * 3.3), y = hz + 6 + span0 * 0.92 * f, edge = shoreX(K, y) - 12;
    const x = ((hash(i * 7.1) * edge + t * (16 + 30 * f)) % Math.max(40, edge));
    if (0.5 + 0.5 * Math.sin(t * 1.4 + i * 2.2) < 0.45) continue;
    const w = 4 + 9 * f;
    c.moveTo(x - w, y + 1.5); c.lineTo(x - w * 0.3, y - 1.2 - f); c.lineTo(x + w * 0.4, y); c.lineTo(x + w, y + 1.5);
  }
  c.strokeStyle = rgba([226, 234, 246], Math.min(K.cap, 0.55) * storm); c.lineWidth = 1.2; c.stroke();
  /* the fog bank on the horizon, coming in from seaward */
  const fog = bank();
  if (fog) {
    c.globalAlpha = (K.tight ? 0.2 : 0.27) * storm;
    for (let i = 0; i < (K.tight ? 3 : 4); i++) {
      const w = W * (0.55 + 0.5 * hash(i * 2.9)), h = H * (0.1 + 0.12 * hash(i * 4.3)), lane = W + w;
      const x = lane - ((hash(i * 6.1) * lane + t * (7 + 6 * hash(i * 1.7))) % lane) - w;
      /* it has to come: before the storm is in, the bank lies off to the left */
      c.drawImage(fog, x - (1 - storm) * W * 0.5, hz - h * (0.78 - 0.3 * hash(i * 8.3)), w, h);
    }
    c.globalAlpha = 1;
  }
  /* rain, on the wind */
  const n = K.tight ? 44 : 96;
  c.beginPath();
  for (let i = 0; i < n; i++) {
    const sp = 520 + 300 * hash(i * 1.9), len = 11 + 12 * hash(i * 4.7);
    const y = ((hash(i * 9.1) * (H + 60) + t * sp) % (H + 60)) - 30, x = ((hash(i * 2.3) * (W + 120) - t * sp * 0.3) % (W + 120) + (W + 120)) % (W + 120) - 40;
    c.moveTo(x, y); c.lineTo(x - len * 0.3, y + len);
  }
  c.strokeStyle = rgba([196, 210, 230], lerp(0.1, 0.26, storm) * storm); c.lineWidth = 1; c.stroke();
  c.restore();
}
