/**
 * The Song That Cannot Close, Act III: its math with no canvas in it, held
 * to the build spec's numbers by tests/the-song/act-3.test.ts. Lengths are
 * in U unless marked.
 */
import { S, TAU, clamp, mix, type Pt } from './math.ts';
import * as K from './constants.js';
import SKY from './sky.json' with { type: 'json' };
import OMEGA from './omega.json' with { type: 'json' };

/* ---- Movement 5 ------------------------------------------------------------- */

/** Seconds light takes to cross from the Sun to Earth: 499. */
export const SUNLIGHT = K.AU / K.c;
/** Minutes a moon of Jupiter runs behind the tables, `y` of a year after Earth stood nearest. */
export const lateness = (y: number) => { const j = SKY.jupiter.au; return ((Math.sqrt(1 + j * j - 2 * j * Math.cos(TAU * y)) - (j - 1)) * SUNLIGHT) / 60; };
/** How much a clock slows and a ruler shrinks at b of light's pace. */
export const gamma = (b: number) => 1 / Math.sqrt(1 - b * b);

/** Planck's law at w nm and T kelvin, and the smooth sum that failed. */
export const planck = (w: number, T: number) => { const m = w * 1e-9; return (2 * K.h * K.c ** 2) / m ** 5 / Math.expm1((K.h * K.c) / (m * K.k * T)); };
export const smoothSum = (w: number, T: number) => (2 * K.c * K.k * T) / (w * 1e-9) ** 4;
export const peak = (T: number) => 2897772 / T;
const HEAT: [number, string][] = [[800, '#FF0000'], [1000, '#FF2F00'], [1500, '#FF6A00'], [2000, '#FF8D15'], [2500, '#FFA64A'], [3000, '#FFB96E'], [4000, '#FFD4A5'], [5000, '#FFE7D0'], [5772, '#FFF1EA'], [6500, '#FFF9FE'], [8000, '#E3E7FF'], [10000, '#CDD9FF']];
/** The color of heat, mixed in linear light between the table's rows, and how strongly it glows. */
export function heat(T: number): { color: string; alpha: number } {
  const i = clamp(HEAT.findIndex(([t]) => t >= T), 1, HEAT.length - 1), [a, x] = HEAT[i - 1], [b, y] = HEAT[i], q = clamp((T - a) / (b - a));
  const lin = (s: string, k: number) => { const v = parseInt(s.slice(1 + 2 * k, 3 + 2 * k), 16) / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  const color = `#${[0, 1, 2].map((k) => { const v = mix(lin(x, k), lin(y, k), q); return Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055)).toString(16).padStart(2, '0'); }).join('')}`;
  return { color, alpha: Math.max(0.12, (T / 10000) ** 1.5) };
}

/** The squeeze: a packet s wide in place, and its spread of pitches, 1 / (2 s) wide. */
export const PITCH = TAU * 6;
export const packet = (x: number, s: number) => Math.exp((-x * x) / (4 * s * s)) * Math.cos(PITCH * x);
export const spread = (dk: number, s: number) => Math.exp(-s * s * dk * dk);
/** The burst that sounds it: seconds long, and hertz wide, at the slider's q. */
export const burst = (q: number) => { const st = 0.0005 * 800 ** q; return { st, sf: 1 / (4 * Math.PI * st) }; };

/** Balmer's four: whole number, nanometers in air, color, and the light's pitch forty octaves down. */
export const BALMER: { n: number; nm: number; color: string; hz: number; said: string }[] = [
  { n: 3, nm: 656.28, color: '#FF0000', hz: 415.35, said: 'red' },
  { n: 4, nm: 486.13, color: '#00C1FF', hz: 560.72, said: 'blue-green' },
  { n: 5, nm: 434.05, color: '#6300FF', hz: 628.01, said: 'violet' },
  { n: 6, nm: 410.17, color: '#8700FF', hz: 664.56, said: 'violet' },
];
export const balmer = (n: number) => (364.6 * n * n) / (n * n - 4);
/** The wave on a ring: whole numbers meet their own tail, anything between misses at the seam. */
export const onRing = (a: number, n: number, t: number) => 0.6 + 0.08 * Math.cos(n * a) * Math.cos(TAU * t);

/** Alpha's ring: 137 whole steps, and 9.46 degrees left open (a hundred times too wide). */
export function alphaRing(ripple = true, per = ripple ? 8 : 1): Pt[] {
  return Array.from({ length: 137 * per + 1 }, (_, i) => { const s = i / per, a = ((90 - 2.5587 * s) * Math.PI) / 180, r = ripple ? 0.85 + 0.05 * Math.cos(TAU * s) : 0.9; return [r * Math.cos(a), r * Math.sin(a)] as Pt; });
}
export const PULLS = K.e ** 2 / (4 * Math.PI * K.eps0 * K.G * K.mp * K.me);
/** The beam's tilt, degrees, with n electrons against one proton, `t` seconds after the last change. */
export const beam = (n: number, t: number) => 14 * (1 - n / 1836.15) + 2 * Math.exp(-t / 0.8) * Math.cos(TAU * 1.2 * t);

/* ---- Movement 6 --------------------------------------------------------------- */

export const TV = SKY.venus.days, TE = SKY.earth.days;
export const venus = (t: number, R = 1): Pt => { const a = (TAU * t) / TV; return [SKY.venus.au * R * Math.cos(a), SKY.venus.au * R * Math.sin(a)]; };
export const earth = (t: number, R = 1): Pt => { const a = (TAU * t) / TE; return [R * Math.cos(a), R * Math.sin(a)]; };
/** Days from one meeting of the two to the next, and the turn, in degrees, a whole rose of five falls short by. */
export const MEETING = 1 / (1 / TV - 1 / TE);
export const ROSE_TURN = 360 * (8 - (5 * MEETING) / TE);
/** Venus as Earth sees her: five loops. */
export const loops = (u: number): Pt => { const t = 8 * TE * u, [a, b] = earth(t), [c, d] = venus(t); return [a - c, b - d]; };

/** The swing: a'' + 2 (0.02) w a' + w^2 a = 0, one step of dt by RK4. */
export function sway([a, v]: [number, number], dt: number): [number, number] {
  const w = TAU * 0.5, f = (x: number, y: number) => -2 * 0.02 * w * y - w * w * x;
  const k1 = f(a, v), k2 = f(a + (v * dt) / 2, v + (k1 * dt) / 2), k3 = f(a + (v * dt) / 2 + (k1 * dt * dt) / 4, v + (k2 * dt) / 2), k4 = f(a + v * dt + (k2 * dt * dt) / 2, v + k3 * dt);
  return [a + v * dt + ((k1 + k2 + k3) * dt * dt) / 6, v + ((k1 + 2 * k2 + 2 * k3 + k4) * dt) / 6];
}

/** Pluto from Neptune's seat, AU, `t` years on: Neptune stands at (30.07, 0). */
export function pluto(t: number): Pt {
  const { e, au, years } = SKY.pluto, M = (TAU * t) / years; let ecc = M;
  for (let i = 0; i < 6; i++) ecc -= (ecc - e * Math.sin(ecc) - M) / (1 - e * Math.cos(ecc));
  const r = au * (1 - e * Math.cos(ecc)), v = 2 * Math.atan2(Math.sqrt(1 + e) * Math.sin(ecc / 2), Math.sqrt(1 - e) * Math.cos(ecc / 2));
  const a = v - (TAU * t) / SKY.neptune.years + Math.PI / 2;
  return [r * Math.cos(a), r * Math.sin(a)];
}
/** Kirkwood's lanes: laps of the rock to laps of Jupiter, distance, and how wide the model sweeps. */
export const LANES = ([[3, 1, 0.03], [5, 2, 0.015], [7, 3, 0.01], [2, 1, 0.04]] as const).map(([p, q, w]) => ({ p, q, w, a: SKY.jupiter.au * (q / p) ** (2 / 3) }));

export const PHI = (1 + Math.sqrt(5)) / 2;
/** How badly p/q names x, weighed by q: smaller means the fraction caught it. No number holds more than 1/sqrt(5) for good. */
export const bargain = (x: number, p: number, q: number) => q * q * Math.abs(x - p / q);
export const FLOOR = 1 / Math.sqrt(5);
export const LADDER = [1, 1, 2, 3, 5, 8, 13];
export const GOLDEN_ANGLE = 360 / PHI ** 2;
export const seed = (k: number, angle: number, n = 900): Pt => { const r = 0.9 * Math.sqrt(k / n), a = (k * angle * Math.PI) / 180; return [r * Math.cos(a), r * Math.sin(a)]; };

/* ---- Movement 7 ----------------------------------------------------------------- */

export const count = (r: number, x: number) => r * x * (1 - x);
/** Years to repeat at dial r, up to 32; 0 when it never does. */
export function cycle(r: number): number {
  let x = 0.4; for (let i = 0; i < 6000; i++) x = count(r, x);
  const x0 = x; for (let n = 1; n <= 32; n++) { x = count(r, x); if (Math.abs(x - x0) < 1e-5) return n; }
  return 0;
}
/** Two forecasts a ten-billionth apart. */
export function twins(n = 50): [number[], number[]] {
  const a = [0.4], b = [0.4 + 1e-10];
  for (let i = 1; i <= n; i++) { a.push(count(4, a[i - 1])); b.push(count(4, b[i - 1])); }
  return [a, b];
}
export const BITS = [...OMEGA.digits].map(Number);
export const omegaValue = BITS.reduce((s, b, i) => s + b / 2 ** (i + 1), 0);
/** The wobble of a helium roll with J + 1 paces in it, J running 0 to 4. */
export const wobble = (t: number, J: number) => { let d = 0; for (let j = 0; j <= Math.ceil(J); j++) d += clamp(J - j + 1) * 0.04 * 2 ** (-j / 2) * Math.sin((TAU * 2 * t) / 2 ** j); return d; };
/** The stage's stretch, and its twin if her push is weakening. */
export const stretch = (p: number) => Math.exp(1.1 * p);
export const weakening = (p: number) => Math.exp(1.1 * p - 0.35 * p * p);

/** How wide the bell over the tones is, in stage widths. The build spec's 0.12 leaves the shape 0.4 wide only at half its height and still moving well outside; at 0.065 it is 0.4 wide altogether, and flat outside, as the card says. */
export const LONG = 0.065;
/** The bounded sound: J tones either side of the first, x in stage widths. A part of a tone may be on its way in. */
export function bounded(x: number, J: number): number {
  const k0 = TAU * 8, dk = TAU / 6, s = LONG; let y = Math.cos(k0 * x), W = 1;
  for (let j = 1; j <= Math.ceil(J); j++) { const w = clamp(J - j + 1) * Math.exp(-((j * dk * s) ** 2)); y += 2 * w * Math.cos(k0 * x) * Math.cos(j * dk * x); W += 2 * w; }
  return y / W;
}
export const joined = (q: number) => 32 * S(q);
