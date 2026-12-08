/**
 * The colophon: the portico, on the way out.
 *
 * The page ends where a museum does, under its porch. An entablature runs
 * across the head of the section, fluted columns stand in the margins either
 * side of the words (two a side where there is room, one where there is
 * less, a sliver of shaft at each edge on a phone), and the steps go down
 * to the footer with the late sun low between them. Painted once per size;
 * only the sun's breathing and the dust move.
 */
import { TAU, hash, reduce } from '../scroll-art/kit';
import { layer, mountStage, rgba } from './stage';

const SHADE = '70,52,24', GILT = '176,138,67';

function column(c: CanvasRenderingContext2D, cx: number, top: number, foot: number, d: number, depth: number) {
  const capH = d * 0.42, baseH = d * 0.34, y0 = top + capH, y1 = foot - baseH, r = d / 2;
  const fade = 1 - depth * 0.35;
  /* the shaft, a touch narrower at the neck */
  const shaft = () => { c.beginPath(); c.moveTo(cx - r * 0.86, y0); c.lineTo(cx + r * 0.86, y0); c.lineTo(cx + r, y1); c.lineTo(cx - r, y1); c.closePath(); };
  const g = c.createLinearGradient(cx - r, 0, cx + r, 0);
  g.addColorStop(0, '#e9dfca'); g.addColorStop(0.16, '#fbf6ea'); g.addColorStop(0.5, '#eee5d2'); g.addColorStop(0.84, '#cdbfa2'); g.addColorStop(1, '#b6a685');
  shaft(); c.fillStyle = g; c.fill();
  c.save(); shaft(); c.clip();
  /* flutes: closer together as the shaft turns away */
  for (let i = 1; i < 12; i++) {
    const a = (i / 12) * Math.PI, x = cx - Math.cos(a) * r * 0.97, lit = Math.cos(a) > 0 ? 1 : 0.6;
    c.fillStyle = rgba(SHADE, 0.2 * fade * (1.2 - lit * 0.4)); c.fillRect(x - 0.8, y0, 1.4, y1 - y0);
    c.fillStyle = 'rgba(255,252,242,' + (0.55 * lit * fade).toFixed(3) + ')'; c.fillRect(x + 0.8, y0, 1.1, y1 - y0);
  }
  /* shadow under the capital */
  const sh = c.createLinearGradient(0, y0, 0, y0 + d * 0.5);
  sh.addColorStop(0, rgba(SHADE, 0.34)); sh.addColorStop(1, rgba(SHADE, 0));
  c.fillStyle = sh; c.fillRect(cx - r, y0, d, d * 0.5);
  c.restore();
  /* the capital: necking, a cushion, the two scrolls, the slab */
  const stone = (x: number, y: number, w: number, h: number, l = '#f6f0e2', k = '#cfc2a6') => {
    const lg = c.createLinearGradient(x, 0, x + w, 0); lg.addColorStop(0, l); lg.addColorStop(1, k);
    c.fillStyle = lg; c.fillRect(x, y, w, h); c.strokeStyle = rgba(SHADE, 0.28); c.lineWidth = 0.8; c.strokeRect(x + 0.4, y + 0.4, w - 0.8, h - 0.8);
  };
  stone(cx - r * 0.92, y0 - capH * 0.2, r * 1.84, capH * 0.2);
  stone(cx - r * 1.12, top + capH * 0.34, r * 2.24, capH * 0.46);
  for (const s of [-1, 1]) {
    const vx = cx + s * r * 1.12, vy = top + capH * 0.6, vr = capH * 0.34;
    c.beginPath(); c.arc(vx, vy, vr, 0, TAU); c.fillStyle = s < 0 ? '#f4eddc' : '#d6c9ad'; c.fill(); c.strokeStyle = rgba(SHADE, 0.4); c.lineWidth = 0.9; c.stroke();
    c.beginPath();
    for (let k = 0; k <= 60; k++) { const a = (k / 60) * TAU * 2.2 * s + Math.PI / 2, rr = vr * (1 - k / 66); const x = vx + Math.cos(a) * rr, y = vy + Math.sin(a) * rr; if (k) c.lineTo(x, y); else c.moveTo(x, y); }
    c.strokeStyle = rgba(SHADE, 0.5); c.lineWidth = 0.9; c.stroke();
    c.beginPath(); c.arc(vx, vy, vr * 0.12, 0, TAU); c.fillStyle = 'rgb(' + GILT + ')'; c.fill();
  }
  stone(cx - r * 1.3, top, r * 2.6, capH * 0.3);
  /* the base: two rolls and a plinth */
  stone(cx - r * 1.08, y1, r * 2.16, baseH * 0.26);
  stone(cx - r * 1.2, y1 + baseH * 0.26, r * 2.4, baseH * 0.3);
  stone(cx - r * 1.36, y1 + baseH * 0.56, r * 2.72, baseH * 0.44);
  if (depth) { c.fillStyle = 'rgba(244,238,226,' + (depth * 0.3).toFixed(3) + ')'; c.fillRect(cx - r * 1.5, top, r * 3, foot - top); }
}

function paint(c: CanvasRenderingContext2D, w: number, h: number) {
  const m = (w - Math.min(896, w - 32)) / 2, eh = Math.max(46, Math.min(84, w * 0.07)), steps = Math.max(34, Math.min(64, h * 0.07));
  const top = eh, foot = h - steps;
  /* the late sun, low between the columns */
  const sun = c.createRadialGradient(w / 2, h + h * 0.1, 0, w / 2, h + h * 0.1, Math.max(w * 0.55, h * 0.8));
  sun.addColorStop(0, 'rgba(240,196,120,0.42)'); sun.addColorStop(0.45, 'rgba(240,206,150,0.14)'); sun.addColorStop(1, 'rgba(240,206,150,0)');
  c.fillStyle = sun; c.fillRect(0, 0, w, h);
  /* the columns */
  const cols: [number, number, number][] = [];
  if (m >= 230) { const d = Math.min(96, m * 0.3); cols.push([m * 0.68, d * 0.74, 1], [m * 0.25, d, 0]); }
  else if (m >= 96) cols.push([m * 0.46, Math.min(84, m * 0.5), 0]);
  else cols.push([-13, 54, 0]);
  for (const [x, d, depth] of cols) { column(c, x, top - 1, foot + (depth ? -steps * 0.0 : 0), d, depth); column(c, w - x, top - 1, foot, d, depth); }
  /* the entablature: two fasciae, a plain frieze with gilt bosses, dentils, the cornice */
  const band = (y: number, hh: number, l: string, k: string) => { const lg = c.createLinearGradient(0, y, 0, y + hh); lg.addColorStop(0, l); lg.addColorStop(1, k); c.fillStyle = lg; c.fillRect(0, y, w, hh); c.fillStyle = rgba(SHADE, 0.22); c.fillRect(0, y + hh - 1, w, 1); c.fillStyle = 'rgba(255,253,246,0.8)'; c.fillRect(0, y, w, 1); };
  band(0, eh * 0.16, '#efe6d3', '#e2d7c0');
  const dy = eh * 0.16, dh = eh * 0.14, dw = dh * 0.8;
  c.fillStyle = '#d2c5a8'; c.fillRect(0, dy, w, dh);
  for (let x = (w / 2) % (dw * 2) - dw * 2; x < w; x += dw * 2) { c.fillStyle = '#f3ecdc'; c.fillRect(x, dy, dw, dh - 1); c.fillStyle = rgba(SHADE, 0.3); c.fillRect(x + dw, dy, 1.2, dh - 1); }
  band(dy + dh, eh * 0.34, '#f1e9d8', '#e6dcc7');
  const fy = dy + dh + eh * 0.17, gap = Math.max(64, w / 14);
  for (let x = (w / 2) % gap; x < w; x += gap) {
    const s = eh * 0.085, rg = c.createRadialGradient(x - s * 0.3, fy - s * 0.3, 0, x, fy, s);
    rg.addColorStop(0, '#fbeec4'); rg.addColorStop(0.6, 'rgb(' + GILT + ')'); rg.addColorStop(1, '#6b4f1c');
    c.beginPath(); c.arc(x + 1, fy + 1.5, s * 1.1, 0, TAU); c.fillStyle = rgba(SHADE, 0.3); c.fill();
    c.beginPath(); c.arc(x, fy, s, 0, TAU); c.fillStyle = rg; c.fill();
  }
  band(dy + dh + eh * 0.34, eh * 0.18, '#ece3cf', '#ddd1b8'); band(dy + dh + eh * 0.52, eh * 0.18, '#e9dfca', '#d8cbb0');
  const un = c.createLinearGradient(0, eh, 0, eh + 46); un.addColorStop(0, rgba(SHADE, 0.3)); un.addColorStop(1, rgba(SHADE, 0));
  c.fillStyle = un; c.fillRect(0, eh, w, 46);
  /* three steps down to the footer */
  for (let i = 0; i < 3; i++) {
    const y = foot + (i * steps) / 3, hh = steps / 3;
    const lg = c.createLinearGradient(0, y, 0, y + hh); lg.addColorStop(0, '#f8f2e4'); lg.addColorStop(0.2, '#ebe2ce'); lg.addColorStop(1, '#d5c8ab');
    c.fillStyle = lg; c.fillRect(0, y, w, hh); c.fillStyle = rgba(SHADE, 0.3); c.fillRect(0, y + hh - 1, w, 1);
  }
}

export function mountPortico(cv: HTMLCanvasElement | null) {
  if (!cv) return;
  const still: { cv?: HTMLCanvasElement; key?: string } = {};
  const stage = mountStage(cv, (c, w, h, t) => {
    const dpr = c.getTransform().a || 1;
    const night = document.documentElement.dataset.mode === 'mysteries';
    c.drawImage(layer(still, w + 'x' + h + (night ? 'n' : 'd'), w, h, dpr, (c2) => {
      paint(c2, w, h);
      /* under night the stone keeps its carving and loses its day */
      if (night) { c2.globalCompositeOperation = 'source-atop'; c2.fillStyle = 'rgba(16,22,40,0.74)'; c2.fillRect(0, 0, w, h); c2.globalCompositeOperation = 'source-over'; }
    }), 0, 0, w, h);
    if (reduce) return;
    const b = 0.5 + 0.5 * Math.sin(t * 0.35);
    const g = c.createRadialGradient(w / 2, h, 0, w / 2, h, w * 0.4);
    g.addColorStop(0, 'rgba(255,214,140,' + (0.1 * b).toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,214,140,0)');
    c.fillStyle = g; c.fillRect(0, h * 0.4, w, h * 0.6);
    for (let i = 0; i < 30; i++) {
      const sp = 0.006 + hash(i + 20) * 0.01, x = ((hash(i * 1.7 + 4) + t * sp * 0.4) % 1) * w, y = ((hash(i * 2.9 + 8) + 1 - ((t * sp) % 1)) % 1) * h;
      c.beginPath(); c.arc(x, y, 0.7 + hash(i + 2) * 1.3, 0, TAU);
      c.fillStyle = rgba(GILT, 0.18 + 0.3 * (0.5 + 0.5 * Math.sin(t * 0.8 + i))); c.fill();
    }
  }, { fps: 24 });
  addEventListener('iw:mode', () => stage?.redraw());
  cv.closest('.colophon')?.classList.add('is-art');
}
