/**
 * Fumigation: smoke and embers going up to the eye of the dome.
 *
 * The Orphic hymns each name what is to be burned with them (storax,
 * frankincense, myrrh, saffron, aromatic herbs). Seen from the floor of a
 * rotunda, smoke that rises goes toward the eye: it starts wide and close
 * at the edges of the view, winds inward as one slow vortex, and thins out
 * as it reaches the rim. Embers ride the same draught, faster.
 *
 * By day the smoke is gold and grey on the stone. In the Mysteries it is
 * light, and each plume burns its own colour.
 *
 * Every particle's place is a pure function of the time, so a still (under
 * reduced motion) is the same picture each time it is drawn.
 */
import { TAU, clamp01, hash, lerp, smooth } from '../scroll-art/kit';

export const DAY = ['92,84,72', '170,124,36', '112,104,92', '186,142,52'];
/* saffron, myrrh, the purple of the fumigation, herbs, frankincense */
export const NIGHT = ['255,170,58', '214,58,78', '156,92,232', '64,206,176', '244,226,190'];

/* two-dimensional value noise, for the body of a puff */
const h2 = (x: number, y: number, s: number) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
function vnoise(x: number, y: number, s: number) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  return lerp(lerp(h2(xi, yi, s), h2(xi + 1, yi, s), u), lerp(h2(xi, yi + 1, s), h2(xi + 1, yi + 1, s), u), v);
}

const SIZE = 112;
function puff(seed: number, rgb: string) {
  const cv = document.createElement('canvas'); cv.width = cv.height = SIZE;
  const c = cv.getContext('2d');
  if (!c) return cv;
  const img = c.createImageData(SIZE, SIZE), [r, g, b] = rgb.split(',').map(Number);
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    const nx = x / SIZE, ny = y / SIZE, d = Math.hypot(nx - 0.5, ny - 0.5) * 2;
    let n = 0, amp = 0.5, f = 3;
    for (let o = 0; o < 4; o++) { n += amp * vnoise(nx * f, ny * f, seed + o * 13); amp *= 0.5; f *= 2.1; }
    const a = clamp01((n - 0.3) * 2.1) * smooth(1 - d) * smooth((1 - d) * 2.4);
    const i = (y * SIZE + x) * 4;
    img.data[i] = r; img.data[i + 1] = g; img.data[i + 2] = b; img.data[i + 3] = Math.round(a * 255);
  }
  c.putImageData(img, 0, 0);
  return cv;
}

export type Draught = { cx: number; cy: number; R0: number; w: number; h: number; t: number; night: boolean };

/** Puffs of each colour, made the first time they are asked for and kept. */
export function spriteBank() {
  const sprites = new Map<string, HTMLCanvasElement>();
  return (rgb: string, k: number) => {
    const key = rgb + ':' + k;
    let s = sprites.get(key);
    if (!s) { s = puff(k * 7 + 3, rgb); sprites.set(key, s); }
    return s;
  };
}

export function makeFumigation() {
  const sprite = spriteBank();
  return function draw(c: CanvasRenderingContext2D, o: Draught) {
    const cols = o.night ? NIGHT : DAY, P = cols.length, small = o.w < 640;
    const per = small ? 11 : 20, far = Math.hypot(o.w, o.h) / 2 * 1.08, near = o.R0 * 0.7;
    const place = (i: number, k: number, speed: number, jitter: number) => {
      const T = (15 + hash(i * 3.7 + 1) * 12) / speed, u = (hash(i * 9.1 + 5) + o.t / T) % 1;
      const r = lerp(far, near, Math.pow(u, 0.85)) * (1 + (hash(i + 77) - 0.5) * jitter);
      const th = (k / P) * TAU + 0.6 + (hash(i * 5.3 + 2) - 0.5) * 0.5 + Math.pow(u, 1.4) * 2.1 + Math.sin(o.t * 0.17 + i * 1.3) * 0.07;
      return { u, r, th, x: o.cx + Math.cos(th) * r, y: o.cy + Math.sin(th) * r };
    };
    c.save();
    c.globalCompositeOperation = o.night ? 'lighter' : 'source-over';
    /* the smoke */
    for (let k = 0; k < P; k++) for (let j = 0; j < per; j++) {
      const i = k * 97 + j, p = place(i, k, 1, 0.1);
      const env = smooth(p.u / 0.14) * (1 - smooth((p.u - 0.55) / 0.45));
      if (env <= 0.01) continue;
      const size = o.R0 * lerp(1.15, 0.4, p.u) * (0.8 + hash(i + 31) * 0.6);
      c.globalAlpha = env * (o.night ? 0.3 : 0.5) * (0.7 + hash(i + 3) * 0.5);
      c.save(); c.translate(p.x, p.y); c.rotate(p.th + 1.9 + Math.sin(o.t * 0.1 + i) * 0.4); c.scale(1.7, 1);
      c.drawImage(sprite(cols[k], i % 3), -size / 2, -size / 2, size, size);
      c.restore();
    }
    /* the embers: faster, on the same draught, each with a short tail */
    const nE = small ? 26 : 54;
    for (let e = 0; e < nE; e++) {
      const k = e % P, i = 4000 + e * 11, p = place(i, k, 2.3 + hash(e + 9) * 1.4, 0.34);
      const env = smooth(p.u / 0.08) * (1 - smooth((p.u - 0.62) / 0.38));
      const tw = 0.55 + 0.45 * Math.sin(o.t * (3 + hash(e) * 5) + e * 2.4);
      const a = env * tw;
      if (a <= 0.02) continue;
      const s = lerp(2.6, 1, p.u) * (0.7 + hash(e + 21) * 0.7);
      const glow = o.night ? cols[k] : '255,150,50', core = o.night ? '255,244,214' : '206,84,22';
      const g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, s * 6);
      g.addColorStop(0, 'rgba(' + glow + ',' + (a * (o.night ? 0.7 : 0.5)).toFixed(3) + ')'); g.addColorStop(1, 'rgba(' + glow + ',0)');
      c.globalAlpha = 1; c.fillStyle = g; c.fillRect(p.x - s * 6, p.y - s * 6, s * 12, s * 12);
      c.save(); c.translate(p.x, p.y); c.rotate(p.th + 2.2);
      c.beginPath(); c.ellipse(0, 0, s * 2.4, s * 0.7, 0, 0, TAU); c.fillStyle = 'rgba(' + core + ',' + a.toFixed(3) + ')'; c.fill();
      c.restore();
    }
    c.restore();
  };
}
