/**
 * The opening: the sea from above. Swell lines run back to a horizon and
 * close up as they go, the sun stands low over it and lays a glitter path
 * down the water, and the six meme cards of the feed ride the swell as
 * flotsam, each lying flat on the water with its broken reflection under it.
 */
import { TAU, cache, clamp01, hash, lerp, memo, noise } from '../kit';
import { INK, boxOf, col, glow, lin, markEl, seen } from './stage';
import type { Stage } from './stage';
import type { Part } from './mount';

const CARDS = [
  { g: ['#ff9a8b', '#ffc3a0'], n: '♥ 48.2K', r: -0.12 },
  { g: ['#a1c4fd', '#c2e9fb'], n: '♥ 1.1M', r: 0.07 },
  { g: ['#f6d365', '#fda085'], n: '♥ 312K', r: -0.07 },
  { g: ['#fbc2eb', '#a6c1ee'], n: '♥ 9.8K', r: 0.1 },
  { g: ['#d4fc79', '#96e6a1'], n: '♥ 77K', r: -0.05 },
  { g: ['#ffecd2', '#fcb69f'], n: '♥ 2.4M', r: 0.14 },
];
/* where each card floats, as shares of the cover: desk, then phone */
const DESK: [number, number][] = [[0.085, 0.3], [0.2, 0.56], [0.1, 0.86], [0.925, 0.33], [0.765, 0.6], [0.9, 0.88]];
const PHONE: [number, number][] = [[0.16, 0.115], [0.5, 0.1], [0.86, 0.125], [0.14, 0.86], [0.5, 0.93], [0.84, 0.84]];
const CW = 116, CH = 108;

/** One card, painted once: the white tile, its picture, its caption bar and its count. */
function sprite(i: number): HTMLCanvasElement {
  return memo('sea-card-' + i, () => {
    const cv = document.createElement('canvas'); cv.width = CW * 2; cv.height = CH * 2;
    const c = cv.getContext('2d');
    if (!c) return cv;
    c.scale(2, 2);
    const k = CARDS[i];
    c.fillStyle = 'rgba(255,255,255,.94)'; c.beginPath(); c.roundRect(0, 0, CW, CH, 13); c.fill();
    const g = c.createLinearGradient(7, 7, CW - 7, 74); g.addColorStop(0, k.g[0]); g.addColorStop(1, k.g[1]);
    c.fillStyle = g; c.beginPath(); c.roundRect(7, 7, CW - 14, 67, 9); c.fill();
    /* a sheen across the picture, as on a wet print */
    c.fillStyle = 'rgba(255,255,255,.28)'; c.beginPath(); c.moveTo(14, 74); c.lineTo(52, 7); c.lineTo(74, 7); c.lineTo(36, 74); c.fill();
    c.fillStyle = 'rgba(13,26,32,.14)'; c.beginPath(); c.roundRect(7, 80, (CW - 14) * 0.72, 5, 3); c.fill();
    c.fillStyle = 'rgba(13,26,32,.6)'; c.font = '600 9.5px "Martian Mono",ui-monospace,monospace'; c.textBaseline = 'alphabetic'; c.fillText(k.n, 7, 100);
    return cv;
  });
}

/** The height of the swell at a place and time, in units of its own amplitude. */
export function swell(x: number, row: number, t: number) {
  return Math.sin(x * 0.011 / (0.4 + row) + row * 9.1 + t * 0.5) * 0.62 + Math.sin(x * 0.027 / (0.4 + row) - row * 5.3 + t * 0.83) * 0.38;
}

function front(S: Stage) {
  const b = boxOf(S, 'cover');
  if (!seen(S, b, 0)) return;
  const { c, W, t } = S, Hc = b.h, soft = S.phone ? 0.62 : 1;
  const hor = Hc * (S.phone ? 0.058 : 0.105);
  const sunX = S.phone ? W * 0.72 : (S.colR + W) / 2 + 20;
  c.translate(0, Math.round(b.y));
  const spread = (f: number) => lerp(10, S.phone ? 150 : 250, f);

  /* what does not move is painted once: the sky, the far water, the sun, the band under it */
  cache(c, 'sea-cover', `${W}x${Math.round(Hc)}`, [0, 0, W, Hc], (c) => {
  /* the sky to the horizon, the far water under it */
  c.fillStyle = lin(c, 0, 0, 0, hor, [[0, 'rgba(150,188,204,.34)'], [1, 'rgba(255,240,214,.5)']]); c.fillRect(0, 0, W, hor);
  c.fillStyle = lin(c, 0, hor, 0, Hc, [[0, 'rgba(46,104,130,.42)'], [0.06, 'rgba(70,128,150,.2)'], [0.35, 'rgba(70,128,150,.1)'], [0.8, 'rgba(60,118,140,.17)'], [1, 'rgba(60,118,140,0)']]);
  c.fillRect(0, hor, W, Hc - hor);
  /* the sun, low, and its warmth on the far water */
  glow(c, sunX, hor - Hc * 0.035, Hc * 0.26, '255,226,170', 0.6);
  c.fillStyle = 'rgba(255,252,240,.96)'; c.beginPath(); c.arc(sunX, hor - Hc * 0.035, Math.max(9, Hc * 0.017), 0, TAU); c.fill();
  c.strokeStyle = col(INK, 0.3); c.lineWidth = 1; c.beginPath(); c.moveTo(0, hor); c.lineTo(W, hor); c.stroke();
  /* the glitter path: a band of water darkened a little under the sun */
  const bands = 22, bh = (Hc - hor) / bands;
  for (let j = 0; j < bands; j++) {
    const f = (j + 0.5) / bands, half = spread(f) * 1.7, y = hor + j * bh;
    for (const [rgb, a] of [['40,96,120', 0.17 * (1 - f * 0.7)], ['244,170,70', 0.4 * Math.pow(1 - f, 5)]] as [string, number][]) {
      if (a < 0.01) continue;
      c.fillStyle = lin(c, sunX - half, 0, sunX + half, 0, [[0, col(rgb, 0)], [0.3, col(rgb, a * 0.55)], [0.5, col(rgb, a)], [0.7, col(rgb, a * 0.55)], [1, col(rgb, 0)]]);
      c.fillRect(sunX - half, y, half * 2, bh + 0.5);
    }
  }
  });

  /* the swell: each line a crest, shaded above and lit below, closer together toward the horizon */
  const N = S.phone ? 24 : 34, step = S.phone ? 13 : 16;
  const rowY = (k: number) => hor + (Hc * 1.02 - hor) * Math.pow(k / N, 1.75);
  for (let k = 1; k <= N; k++) {
    const f = k / N, y = rowY(k), amp = 1 + 10 * f;
    if (b.y + y < -30 || b.y + y > S.H + 30) continue;
    for (let pass = 0; pass < 2; pass++) {
      c.beginPath();
      /* a crest runs a way and gives out: the line is lifted where the noise is low */
      let down = false;
      for (let x = -step; x <= W + step; x += step) {
        const yy = y + swell(x, f, t) * amp + (pass ? 1.2 + 2.2 * f : 0);
        const on = noise(x * 0.0042 / (0.35 + f) + k * 5.7 + t * 0.03) > 0.34;
        if (on && down) c.lineTo(x, yy); else if (on) c.moveTo(x, yy);
        down = on;
      }
      c.strokeStyle = pass ? `rgba(255,255,255,${(0.5 * soft).toFixed(3)})` : col(INK, (0.05 + 0.13 * f) * soft);
      c.lineWidth = pass ? 0.8 + f : 0.6 + 0.9 * f; c.stroke();
    }
  }

  /* the glints on the glitter path */
  const G = S.phone ? 120 : 300;
  for (let i = 0; i < G; i++) {
    const f = Math.pow(hash(i * 3.1), 1.9), y = hor + (Hc - hor) * f * 0.97 + 2;
    if (b.y + y < -10 || b.y + y > S.H + 10) continue;
    const tw = Math.max(0, Math.sin(t * (1.2 + hash(i) * 2.6) + i * 1.7)), a = tw * tw * (0.9 - 0.45 * f);
    if (a < 0.03) continue;
    const g1 = hash(i * 7.7) + hash(i * 1.3) - 1, x = sunX + g1 * spread(f), w = (2.5 + 20 * f) * (0.5 + hash(i * 5.9));
    const yy = y + swell(x, f, t) * (1 + 10 * f);
    c.strokeStyle = i % 3 ? `rgba(255,255,255,${a.toFixed(3)})` : `rgba(246,190,96,${a.toFixed(3)})`;
    c.lineWidth = 1.2 + 2.2 * f; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x - w, yy); c.lineTo(x + w, yy); c.stroke();
  }

  /* the feed as flotsam */
  const at = S.phone ? PHONE : DESK;
  CARDS.forEach((k, i) => {
    const fx = at[i][0], fy = at[i][1], x = fx * W, y0 = fy * Hc;
    if (b.y + y0 < -160 || b.y + y0 > S.H + 160) return;
    const f = clamp01((y0 - hor) / (Hc - hor)), sc = lerp(0.42, 1.5, f) * (S.phone ? 0.66 : 1);
    const amp = 1 + 10 * f, rise = swell(x, f, t) * amp, slope = (swell(x + 30, f, t) - swell(x - 30, f, t)) * amp / 60;
    const y = y0 + rise, flat = 0.52, w = CW * sc, h = CH * sc * flat;
    const img = sprite(i);
    c.save(); c.translate(x, y); c.rotate(k.r + slope * 1.4 + Math.sin(t * 0.4 + i) * 0.02);
    /* the water it presses down: a darker ring, and two rings going out */
    c.fillStyle = col(INK, 0.2); c.beginPath(); c.ellipse(0, h * 0.52, w * 0.56, h * 0.2, 0, 0, TAU); c.fill();
    for (let r = 0; r < 2; r++) {
      const q = ((t * 0.16 + r * 0.5 + i * 0.37) % 1);
      c.strokeStyle = col(INK, 0.16 * (1 - q)); c.lineWidth = 1;
      c.beginPath(); c.ellipse(0, h * 0.2, w * (0.62 + q * 0.5), h * (0.62 + q * 0.5), 0, 0, TAU); c.stroke();
    }
    /* its reflection, in strips that slide with the ripples */
    const strips = 6;
    for (let s = 0; s < strips; s++) {
      const dx = Math.sin(t * 1.3 + s * 1.9 + i) * (2 + s * 0.9) * sc, sh = (CH * 2) / strips;
      c.globalAlpha = 0.24 * (1 - s / strips);
      c.drawImage(img, 0, CH * 2 - (s + 1) * sh, CW * 2, sh, -w / 2 + dx * 1.6, h * 0.56 + s * (h * 0.9 / strips), w, h * 0.55 / strips);
    }
    c.globalAlpha = 0.96;
    c.drawImage(img, -w / 2, -h / 2, w, h);
    c.strokeStyle = col(INK, 0.32); c.lineWidth = 1; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 13 * sc * flat); c.stroke();
    c.globalAlpha = 1;
    /* a wet edge where the near side has gone under */
    c.fillStyle = lin(c, 0, h * 0.2, 0, h * 0.5, [[0, 'rgba(170,205,216,0)'], [1, 'rgba(170,205,216,.6)']]);
    c.beginPath(); c.roundRect(-w / 2, h * 0.2, w, h * 0.3, [0, 0, 13 * sc * flat, 13 * sc * flat]); c.fill();
    c.restore();
  });
}

export const cover: Part = { setup() { markEl('cover', '.cover'); }, front };
