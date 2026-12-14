// The drawing kit: everything a slide shows is a pure function of the time handed to draw(t).
// No timers and no wall clock anywhere, so frame N is the same picture on every render.
export const W = 1080, H = 1350, TAU = Math.PI * 2;
export const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const lerp = (a, b, k) => a + (b - a) * k;
export const seg = (t, a, b) => clamp01((t - a) / (b - a || 1e-6));
export const easeOut = (x) => 1 - Math.pow(1 - clamp01(x), 3);
export const smooth = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };
export const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
/** True sine motion: amplitude, frequency in Hz, phase in radians. */
export const osc = (t, amp, freq, phase = 0) => amp * Math.sin(TAU * freq * t + phase);
/** A count that eases out and lands exactly on `b`. */
export const count = (t, t0, t1, a, b) => Math.round(lerp(a, b, easeOut(seg(t, t0, t1))));

const ui = () => document.getElementById('ui');
export function T(cls, html, style = '') { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; e.style.cssText = style; ui().append(e); return e; }
export function appear(e, t, t0, { dur = 0.5, dy = 28 } = {}) { const k = easeOut(seg(t, t0, t0 + dur)); e.style.opacity = k.toFixed(4); e.style.transform = `translateY(${((1 - k) * dy).toFixed(2)}px)`; }
export function stamp(e, t, t0, { dur = 0.26, from = 1.4 } = {}) { const k = easeOut(seg(t, t0, t0 + dur)); e.style.opacity = seg(t, t0, t0 + 0.07).toFixed(4); e.style.transform = `scale(${lerp(from, 1, k).toFixed(4)})`; }
/** Shrink a one-line element's type until its text is no wider than maxW. */
export function fit(e, maxW = 900) {
  const r = document.createRange(); r.selectNodeContents(e);
  let fs = parseFloat(getComputedStyle(e).fontSize);
  for (let i = 0; i < 80 && r.getBoundingClientRect().width > maxW; i++) { fs *= 0.975; e.style.fontSize = fs.toFixed(2) + 'px'; }
  return fs;
}
const cache = new Map();
export function img(url) {
  let p = cache.get(url);
  if (!p) {
    p = new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('image ' + url)); i.src = url; });
    cache.set(url, p);
    if (cache.size > 40 && /\/plates\/dome/.test(url)) for (const k of cache.keys()) { if (/\/plates\/dome/.test(k) && k !== url) { cache.delete(k); break; } }
  }
  return p;
}
export const pad4 = (n) => String(n).padStart(4, '0');

/* ---- night ground: the Mysteries wall, with a few fixed stars ---- */
export function night(c, t, tint = '40,58,78') {
  c.fillStyle = '#0c1016'; c.fillRect(0, 0, W, H);
  let g = c.createRadialGradient(W / 2, 0, 0, W / 2, 0, H * 0.75);
  g.addColorStop(0, `rgba(${tint},0.55)`); g.addColorStop(1, `rgba(${tint},0)`); c.fillStyle = g; c.fillRect(0, 0, W, H);
  g = c.createRadialGradient(W / 2, H, 0, W / 2, H, H * 0.8);
  g.addColorStop(0, 'rgba(156,92,232,0.08)'); g.addColorStop(1, 'rgba(156,92,232,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 70; i++) {
    const x = hash(i * 3.1 + 1) * W, y = hash(i * 7.3 + 2) * H, tw = 0.45 + 0.55 * Math.sin(t * (0.6 + hash(i) * 1.6) + i * 2.7);
    c.beginPath(); c.arc(x, y, 0.7 + hash(i + 5) * 1.3, 0, TAU); c.fillStyle = `rgba(226,232,240,${(0.1 + tw * 0.3).toFixed(3)})`; c.fill();
  }
}

/* ---- the fumigation, after src/scripts/museum-art/fumigation.ts: the same puff and the same five night colours ---- */
export const NIGHT = ['255,170,58', '214,58,78', '156,92,232', '64,206,176', '244,226,190'];
const h2 = (x, y, s) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
function vnoise(x, y, s) { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf); return lerp(lerp(h2(xi, yi, s), h2(xi + 1, yi, s), u), lerp(h2(xi, yi + 1, s), h2(xi + 1, yi + 1, s), u), v); }
const sprites = new Map();
export function puff(seed, rgb) {
  const key = seed + ':' + rgb; if (sprites.has(key)) return sprites.get(key);
  const S = 128, cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d');
  const im = c.createImageData(S, S), [r, g, b] = rgb.split(',').map(Number);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const nx = x / S, ny = y / S, d = Math.hypot(nx - 0.5, ny - 0.5) * 2; let n = 0, amp = 0.5, f = 3;
    for (let o = 0; o < 4; o++) { n += amp * vnoise(nx * f, ny * f, seed + o * 13); amp *= 0.5; f *= 2.1; }
    const a = clamp01((n - 0.3) * 2.1) * smooth(1 - d) * smooth((1 - d) * 2.4), i = (y * S + x) * 4;
    im.data[i] = r; im.data[i + 1] = g; im.data[i + 2] = b; im.data[i + 3] = Math.round(a * 255);
  }
  c.putImageData(im, 0, 0); sprites.set(key, cv); return cv;
}
/** Embers going up: each one sways on its own sine. `amount` 0..1 scales how many burn. */
export function embers(c, t, { n = 46, amount = 1, x0 = 0, x1 = W, y0 = 0, y1 = H, cols = NIGHT } = {}) {
  c.save(); c.globalCompositeOperation = 'lighter';
  for (let e = 0; e < n; e++) {
    if (hash(e * 1.7 + 3) > amount) continue;
    const sp = 0.05 + hash(e + 9) * 0.09, u = (hash(e * 9.1 + 5) + t * sp) % 1;
    const x = lerp(x0, x1, hash(e * 5.3 + 2)) + osc(t, 14 + hash(e) * 22, 0.18 + hash(e + 4) * 0.3, e * 2.1);
    const y = lerp(y1, y0, u), env = smooth(u / 0.1) * (1 - smooth((u - 0.6) / 0.4)), tw = 0.6 + 0.4 * Math.sin(t * (3 + hash(e) * 5) + e * 2.4), a = env * tw;
    if (a < 0.02) continue;
    const s = lerp(3.2, 1.3, u) * (0.7 + hash(e + 21) * 0.8), col = cols[e % cols.length];
    const g = c.createRadialGradient(x, y, 0, x, y, s * 6); g.addColorStop(0, `rgba(${col},${(a * 0.7).toFixed(3)})`); g.addColorStop(1, `rgba(${col},0)`);
    c.fillStyle = g; c.fillRect(x - s * 6, y - s * 6, s * 12, s * 12);
    c.beginPath(); c.ellipse(x, y, s * 0.8, s * 2.2, osc(t, 0.3, 0.4, e), 0, TAU); c.fillStyle = `rgba(255,244,214,${a.toFixed(3)})`; c.fill();
  }
  c.restore();
}
/** A curtain of smoke over a band of the frame. open 0: drawn shut; 1: parted to both sides and gone. */
export function curtain(c, t, open, { y0 = 300, y1 = 800, cols = NIGHT, dense = 1 } = {}) {
  if (open >= 1) return;
  c.save();
  const k = smooth(open), rows = 5, per = 9;
  c.globalCompositeOperation = 'lighter';
  for (let r = 0; r < rows; r++) for (let j = 0; j < per; j++) {
    const i = r * 31 + j, side = j % 2 ? 1 : -1, home = hash(i * 3.3 + 1) * (W / 2 + 60);
    const x = W / 2 + side * (home + k * (W * 0.62 + hash(i + 7) * 200)) + osc(t, 26, 0.11 + hash(i) * 0.12, i);
    const y = lerp(y0, y1, (r + hash(i * 2.2 + 5)) / rows) + osc(t, 18, 0.09 + hash(i + 3) * 0.1, i * 1.7) - t * 6;
    const size = (300 + hash(i + 31) * 260) * (1 + k * 0.3);
    c.globalAlpha = Math.min(1, 0.34 * dense * (1 - k) * (0.6 + hash(i + 3) * 0.6));
    c.save(); c.translate(x, y); c.rotate(i + osc(t, 0.25, 0.06, i)); c.scale(1.5, 1);
    c.drawImage(puff(i % 3 * 7 + 3, cols[i % cols.length]), -size / 2, -size / 2, size, size); c.restore();
  }
  c.restore();
}

/* ---- the Foyer dome, from the plates shot off the built homepage (lib/shoot.mjs) ---- */
let domeMeta;
export async function domeInfo() { return (domeMeta ||= await (await fetch('/plates/dome.json')).json()); }
/**
 * mark 0..1: how far the M has lit. refl 0..1: how much of its reflection has come into the water.
 * zoom scales about the eye. dark lays the night over the stone.
 */
export async function dome(c, t, { mark = 1, refl = 1, zoom = 1, dark = 0 } = {}) {
  const m = await domeInfo(), f = Math.min(m.frames - 1, Math.max(0, Math.round(t * 30)));
  const B = mark > 0 || refl > 0 ? await img(`/plates/domeB/${pad4(f)}.jpg`) : null, A = mark < 1 || refl < 1 ? await img(`/plates/domeA/${pad4(f)}.jpg`) : null;
  c.save(); c.translate(m.cx, m.cy); c.scale(zoom, zoom); c.translate(-m.cx, -m.cy);
  c.drawImage(A || B, 0, 0, W, H);
  if (A && B) {
    c.save(); c.beginPath(); c.arc(m.cx, m.cy, m.R0 + 1, 0, TAU); c.clip();
    if (mark > 0) { c.globalAlpha = mark; c.drawImage(B, m.cx - m.R0, m.cy - m.R0, m.R0 * 2, m.wl + 2 - (m.cy - m.R0), m.cx - m.R0, m.cy - m.R0, m.R0 * 2, m.wl + 2 - (m.cy - m.R0)); }
    if (refl > 0) {
      // the reflection comes in from the waterline down, each band of it moved by a sine that dies as it settles
      const depth = (m.cy + m.R0 - m.wl) * refl, band = 3; c.globalAlpha = 1;
      for (let y = 0; y < depth; y += band) {
        const v = y / Math.max(depth, 1), dx = Math.sin(y * 0.09 + t * 7) * (1 - refl) * 26 * (0.3 + v), a = clamp01((1 - v) * 3) * smooth(refl * 1.4);
        c.globalAlpha = a; c.drawImage(B, m.cx - m.R0, m.wl + 2 + y, m.R0 * 2, band, m.cx - m.R0 + dx, m.wl + 2 + y, m.R0 * 2, band);
      }
    }
    c.restore();
  }
  c.restore();
  if (dark > 0) { c.fillStyle = `rgba(5,7,11,${dark.toFixed(3)})`; c.fillRect(0, 0, W, H); }
  return m;
}
/** A scrim from clear at y0 to the wall colour at y1, so type reads over art. */
export function scrim(c, y0, y1, a = 0.92) { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, 'rgba(8,10,15,0)'); g.addColorStop(1, `rgba(8,10,15,${a})`); c.fillStyle = g; c.fillRect(0, y0, W, H - y0); }
export function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
