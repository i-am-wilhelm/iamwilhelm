/**
 * The water itself, at whatever depth the reader is: shafts of sunlight
 * that fan from one sun and die away as they go down, plankton in the lit
 * water, marine snow from the twilight on, the small living lights of the
 * dark, and the reader's own light where a tap lands.
 */
import { TAU, cache, clamp01, hash, memo, noise, reduce } from '../kit';
import { BIO, col, glow, lin } from './stage';
import type { Stage } from './stage';
import type { Part } from './mount';

const R = (a: number, b: number) => a + Math.random() * (b - a);
type Mote = { x: number; y: number; z: number; k: number; ph: number };
const motes = (n: number): Mote[] => Array.from({ length: n }, (_, i) => ({ x: Math.random(), y: Math.random(), z: R(0.25, 1), k: i, ph: R(0, TAU) }));
const plankton = motes(64), snow = motes(70), lights = motes(34);
const bursts: { x: number; y: number; vx: number; vy: number; life: number; max: number; s: number; gold: boolean }[] = [];
let lastSy = -1;

function dot(rgb: string) {
  return memo('sea-dot-' + rgb, () => {
    const s = document.createElement('canvas'); s.width = s.height = 64;
    const c = s.getContext('2d');
    if (c) {
      const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, col(rgb, 1)); g.addColorStop(0.22, col(rgb, 0.6)); g.addColorStop(0.55, col(rgb, 0.14)); g.addColorStop(1, col(rgb, 0));
      c.fillStyle = g; c.fillRect(0, 0, 64, 64);
    }
    return s;
  });
}
const GOLD = '242,198,122';

/** How much of each thing there is at this depth. */
export function weights(S: Stage) {
  const d = S.depth, up = S.up;
  return {
    rays: up ? clamp01(1 - d / 320) * clamp01(d / 12) : d > 0 ? clamp01(1 - d / 230) : 0,
    plankton: d > 2 ? clamp01(1 - d / 300) : 0,
    snow: clamp01((d - 120) / 900),
    lights: clamp01((d - 800) / 1800),
  };
}

function wrap(p: Mote) {
  if (p.y < -0.05) p.y += 1.1; else if (p.y > 1.05) p.y -= 1.1;
  if (p.x < -0.05) p.x += 1.1; else if (p.x > 1.05) p.x -= 1.1;
}
/**
 * The shafts: wedges from one sun far above, brightest at the top, gone
 * within a screen. They are painted once, in two sets, and each set is laid
 * down with its own slow flicker and drift, so a frame costs two pictures
 * and not a fan of gradients.
 */
function paintShafts(c: CanvasRenderingContext2D, W: number, H: number, sunX: number, rgb: string, gold: boolean, set: number, n: number) {
  const sx = sunX, sy = -H * 0.75;
  if (!set) { c.fillStyle = lin(c, 0, 0, 0, H * 0.8, [[0, col(rgb, 0.16)], [0.5, col(rgb, 0.05)], [1, col(rgb, 0)]]); c.fillRect(-40, 0, W + 80, H); }
  c.globalCompositeOperation = 'lighter';
  for (let i = set; i < n; i += 2) {
    const a0 = -0.62 + (1.24 * (i + 0.5)) / n + (hash(i * 7.3) - 0.5) * 0.1;
    const wd = 0.016 + 0.034 * hash(i * 3.7), len = H * (1.5 + 0.5 * hash(i * 9.1)), a = (gold ? 0.2 : 0.15) * (0.75 + 0.25 * hash(i * 13.1));
    const ax = Math.sin(a0 - wd), ay = Math.cos(a0 - wd), bx = Math.sin(a0 + wd), by = Math.cos(a0 + wd);
    const g = c.createLinearGradient(sx, sy, sx + Math.sin(a0) * len, sy + Math.cos(a0) * len);
    g.addColorStop(0, col(rgb, a)); g.addColorStop(0.45, col(rgb, a)); g.addColorStop(0.62, col(rgb, a * 0.42)); g.addColorStop(0.82, col(rgb, a * 0.1)); g.addColorStop(1, col(rgb, 0));
    c.fillStyle = g; c.beginPath();
    c.moveTo(sx + ax * H * 0.6, sy + ay * H * 0.6); c.lineTo(sx + bx * H * 0.6, sy + by * H * 0.6);
    c.lineTo(sx + bx * len, sy + by * len); c.lineTo(sx + ax * len, sy + ay * len); c.closePath(); c.fill();
  }
  c.globalCompositeOperation = 'source-over';
}
export function shafts(S: Stage, w: number, sunX: number, top = 0) {
  if (w < 0.01) return;
  const { c, W, H, t } = S, gold = S.up, rgb = gold ? '246,206,138' : '214,240,246', n = S.phone ? 6 : 9;
  for (let set = 0; set < 2; set++) {
    c.save();
    c.globalAlpha = clamp01(w * (set ? 0.55 + 0.45 * noise(t * 0.32 + 13.1) : 1));
    c.translate(Math.round((noise(t * 0.05 + set * 7.3) - 0.5) * 60), Math.round(top));
    cache(c, 'sea-shafts-' + set, (gold ? 'g' : 'p') + Math.round(sunX), [-40, 0, W + 80, H], (k) => paintShafts(k, W, H, sunX, rgb, gold, set, n));
    c.restore();
  }
}

function front(S: Stage) {
  const { c, W, H, t, dt } = S, w = weights(S);
  /* on the way up the water falls past the other way */
  const dir = S.up ? -1 : 1;
  const sd = lastSy < 0 ? 0 : (S.sy - lastSy) / Math.max(1, H); lastSy = S.sy;

  shafts(S, w.rays * (S.depth < 60 && !S.up ? clamp01(S.depth / 40) : 1), W * 0.6);

  /* plankton: specks, chains of cells, and copepods that hop */
  if (w.plankton > 0.01) {
    c.lineCap = 'round';
    for (const p of plankton) {
      const hop = p.k % 4 === 0 ? Math.pow(Math.max(0, Math.sin(t * 0.9 + p.ph)), 24) : 0;
      p.y += (0.004 * dt - sd * p.z * 0.6) - hop * 0.0016; p.x += Math.sin(t * 0.3 + p.ph) * 0.00025 + hop * 0.0008; wrap(p);
      const x = p.x * W, y = p.y * H, a = (0.2 + 0.4 * p.z) * w.plankton * (S.phone ? 0.7 : 1), s = 0.6 + p.z;
      c.fillStyle = col('226,248,238', a); c.strokeStyle = col('226,248,238', a * 0.8); c.lineWidth = 0.7;
      if (p.k % 4 === 0) {
        /* a copepod: a teardrop, two long feelers swept back, a forked tail */
        c.save(); c.translate(x, y); c.rotate(-0.9 + Math.sin(p.ph) * 0.5); c.scale(s, s);
        c.beginPath(); c.ellipse(0, 0, 1.5, 3.2, 0, 0, TAU); c.fill();
        c.beginPath(); c.moveTo(0, -2.6); c.quadraticCurveTo(-6, -3.2, -8, 2.5 - hop * 5); c.moveTo(0, -2.6); c.quadraticCurveTo(6, -3.2, 8, 2.5 - hop * 5);
        c.moveTo(0, 3); c.lineTo(-1.2, 6.5); c.moveTo(0, 3); c.lineTo(1.2, 6.5); c.stroke();
        c.restore();
      } else if (p.k % 4 === 1) {
        /* a chain of diatoms */
        const an = p.ph + t * 0.05, n = 3 + (p.k % 3);
        for (let i = 0; i < n; i++) { c.beginPath(); c.arc(x + Math.cos(an) * i * 3.4 * s, y + Math.sin(an) * i * 3.4 * s, 1.1 * s, 0, TAU); c.fill(); }
      } else { c.beginPath(); c.arc(x, y, 0.5 + 0.8 * p.z, 0, TAU); c.fill(); }
    }
  }

  /* marine snow: what falls from the lit water, nearer flakes larger and faster against the scroll */
  if (w.snow > 0.01) {
    for (const p of snow) {
      p.y += (0.006 + 0.014 * p.z) * dt - sd * p.z * 0.7 * dir; p.x += Math.sin(t * 0.3 + p.ph) * 0.0004; wrap(p);
      const a = (0.1 + 0.34 * p.z) * w.snow * (S.phone ? 0.75 : 1), r = 0.4 + 1.3 * p.z * p.z;
      c.fillStyle = col('214,228,234', a);
      c.beginPath(); c.arc(p.x * W, p.y * H, r, 0, TAU);
      if (p.k % 3 === 0) c.arc(p.x * W + r * 1.3, p.y * H + r * 0.8, r * 0.6, 0, TAU);
      c.fill();
    }
  }

  /* the small lights of the dark */
  c.globalCompositeOperation = 'lighter';
  if (w.lights > 0.01) {
    const spr = dot(S.up && S.depth < 2600 ? GOLD : BIO);
    for (const p of lights) {
      p.y += (p.z - 0.6) * 0.006 * dt - sd * p.z * 0.4 * dir; wrap(p);
      const k = 0.5 + 0.5 * Math.sin(t * (0.6 + p.z * 1.2) + p.ph), a = w.lights * (0.12 + 0.6 * k * k) * p.z;
      if (a < 0.02) continue;
      const s = (3 + 9 * p.z) * (0.7 + 0.3 * k);
      c.globalAlpha = a; c.drawImage(spr, p.x * W - s, p.y * H - s, s * 2, s * 2);
    }
    c.globalAlpha = 1;
  }

  /* the reader's light: a pool that opens and fades, and the sparks it throws */
  for (const tp of S.taps) {
    const k = Math.max(0, 1 - tp.age / 4.2), open = S.still ? 1 : Math.min(1, tp.age * 5);
    glow(c, tp.x, tp.y, 230 * (0.4 + 0.6 * open), tp.gold ? GOLD : BIO, 0.34 * k * k);
    glow(c, tp.x, tp.y, 26, '255,255,255', 0.8 * k * k * k);
    if (S.still) for (let i = 0; i < 12; i++) { const a = i * 2.4, r = 24 + hash(i) * 70; c.globalAlpha = 0.7; const s = 3 + hash(i * 3) * 6; c.drawImage(dot(tp.gold ? GOLD : BIO), tp.x + Math.cos(a) * r - s, tp.y + Math.sin(a) * r - s, s * 2, s * 2); }
  }
  for (let i = bursts.length - 1; i >= 0; i--) {
    const b = bursts[i]; b.life -= dt;
    if (b.life <= 0) { bursts.splice(i, 1); continue; }
    b.x += b.vx * dt; b.y += b.vy * dt - sd * H; b.vx *= 0.965; b.vy *= 0.965; b.vy -= 6 * dt;
    const a = Math.pow(b.life / b.max, 1.3), s = b.s * (0.6 + 0.4 * a);
    c.globalAlpha = a; c.drawImage(dot(b.gold ? GOLD : BIO), b.x - s, b.y - s, s * 2, s * 2);
  }
  c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
}

function setup() {
  window.addEventListener('mm:tap', (e) => {
    const d = (e as CustomEvent).detail;
    if (reduce) return;
    for (let i = 0; i < 20; i++) {
      const a = R(0, TAU), v = R(20, 150), l = R(1, 2.2);
      bursts.push({ x: d.x, y: d.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: l, max: l, s: R(4, 13), gold: !!d.gold });
    }
    if (bursts.length > 160) bursts.splice(0, bursts.length - 160);
  });
}

export const water: Part = { setup, front };
