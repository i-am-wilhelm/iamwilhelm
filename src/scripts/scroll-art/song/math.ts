/**
 * The Song That Cannot Close: the math with no canvas in it, so the tests
 * can hold it to the build spec's own numbers (tests/the-song/). Lengths are
 * in U unless marked; angles in radians; y is up.
 */
export type Pt = [number, number];
export const TAU = Math.PI * 2;

export const clamp = (x: number, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const mix = (a: number, b: number, q: number) => a + (b - a) * q;
/** The spec's two easings: S(q) = 6q^5 - 15q^4 + 10q^3 and E(q) = 1 - (1 - q)^3. */
export const S = (q: number) => { const x = clamp(q); return x * x * x * (x * (x * 6 - 15) + 10); };
export const E = (q: number) => 1 - (1 - clamp(q)) ** 3;

/* ---- The line ------------------------------------------------------- */

/** A polyline resampled to n points at equal arc length. A figure of no length gives n copies of its point. */
export function resample(pts: Pt[], n: number): Pt[] {
  if (!pts.length) return Array.from({ length: n }, () => [0, 0] as Pt);
  const at = new Float64Array(pts.length);
  for (let i = 1; i < pts.length; i++) at[i] = at[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  const len = at[at.length - 1];
  const out: Pt[] = new Array(n);
  let j = 1;
  for (let i = 0; i < n; i++) {
    if (len < 1e-9) { out[i] = [pts[0][0], pts[0][1]]; continue; }
    const d = (len * i) / (n - 1);
    while (j < pts.length - 1 && at[j] < d) j++;
    const seg = at[j] - at[j - 1];
    const f = seg > 0 ? clamp((d - at[j - 1]) / seg) : 0;
    out[i] = [mix(pts[j - 1][0], pts[j][0], f), mix(pts[j - 1][1], pts[j][1], f)];
  }
  return out;
}

/** The hand-off: Line(u) = mix(Fa(u), Fb(u), S(q)). */
export function handoff(a: Pt[], b: Pt[], q: number, n: number): Pt[] {
  const A = resample(a, n), B = resample(b, n), k = S(q);
  return A.map((p, i) => [mix(p[0], B[i][0], k), mix(p[1], B[i][1], k)] as Pt);
}

/** Where the hand-off at a boundary stands, 0 to 1: the last 12% of a's track (na cards) and the first 12% of b's. `d` is cards past the boundary. */
export function handoffAt(d: number, na: number, nb: number): number {
  return clamp(d < 0 ? 0.5 + (0.5 * d) / (0.12 * na) : 0.5 + (0.5 * d) / (0.12 * nb));
}

/* ---- The prologue's dot --------------------------------------------- */

/** Grid units (U / 4). The ratio of the two rates is the square root of two, so it never repeats. */
export const dot = (t: number): Pt => [2.48 * Math.sin(TAU * 0.11 * t), 1.76 * Math.sin(TAU * 0.11 * Math.SQRT2 * t + Math.PI / 4)];

/* ---- The Count ------------------------------------------------------ */

export const countAt = (p: number) => Math.floor(10 ** (6 * S(p)) + 1e-6);
/** Clicks a second from scroll speed in px a second. */
export const pace = (pxPerSec: number) => clamp(Math.abs(pxPerSec) / 8, 0, 880);

/* ---- Root two, to any depth ----------------------------------------- */

function isqrt(n: bigint): bigint {
  if (n < 2n) return n;
  let x = 1n << BigInt((n.toString(2).length + 1) >> 1);
  for (;;) {
    const y = (x + n / x) >> 1n;
    if (y >= x) return x;
    x = y;
  }
}
let digits = '';
/** The first n decimals of root two ("41421356..."), found fifty at a time. */
export function root2(n: number): string {
  if (digits.length < n) {
    const m = Math.ceil(n / 50) * 50;
    digits = isqrt(2n * 10n ** BigInt(2 * m)).toString().slice(1);
  }
  return digits.slice(0, n);
}
/** The m-place tick below root two, the tick above it, and where between them (0 to 1) the landing point sits. */
export function landing(m: number): { below: string; above: string; f: number } {
  const d = root2(m + 16);
  const v = BigInt(`1${d.slice(0, m)}`);
  const show = (x: bigint) => { const s = x.toString(); return m ? `${s[0]}.${s.slice(1)}` : s; };
  return { below: show(v), above: show(v + 1n), f: Number(`0.${d.slice(m)}`) };
}
export const MISSES: [number, number][] = [[7, 5], [17, 12], [41, 29], [99, 70]];

/* ---- Cantor's list -------------------------------------------------- */

export function mulberry(seed: number) {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function cantorList(seed = 1874, n = 10): number[][] {
  const r = mulberry(seed);
  return Array.from({ length: n }, () => Array.from({ length: n }, () => Math.floor(r() * 10)));
}
export const flip = (d: number) => (d === 5 ? 6 : 5);

/* ---- Gamma's stairs -------------------------------------------------- */

const H: number[] = [0];
/** 1 + 1/2 + ... + 1/n. */
export function harmonic(n: number): number {
  for (let k = H.length; k <= n; k++) H.push(H[k - 1] + 1 / k);
  return H[n];
}

/* ---- Voices ---------------------------------------------------------- */

/** A number folded into one octave above the root: cents, 0 to 1200. */
export const cents = (x: number) => { const c = (1200 * Math.log2(x)) % 1200; return c < 0 ? c + 1200 : c; };
export const hertz = (x: number) => 220 * 2 ** (cents(x) / 1200);
/** A click signature: the voice 110 times slower. */
export const clickRate = (x: number) => hertz(x) / 110;

/* ---- The progress spiral --------------------------------------------- */

export const SPIRAL_DEG = 2527.04;
export const FIFTH_DEG = 210.587;
/** Degrees and px radius at page progress P. */
export const spiral = (P: number) => ({ deg: SPIRAL_DEG * P, r: 8 + 16 * P });

/* ---- Sigils: one stroke, in a box from -1 to 1 ------------------------ */

const arc = (f: (u: number) => Pt, n = 120): Pt[] => Array.from({ length: n + 1 }, (_, i) => f(i / n));

function stairs(): Pt[] {
  const p: Pt[] = [[1, 0]];
  for (let n = 1; n <= 5; n++) p.push([n, harmonic(n)], [n + 1, harmonic(n)]);
  for (let i = 0; i <= 60; i++) { const x = mix(6, 1, i / 60); p.push([x, Math.log(x)]); }
  const top = harmonic(5);
  return p.map(([x, y]) => [((x - 1) / 5) * 2 - 1, (y / top) * 1.6 - 0.8]);
}

export type GodId = 'zero' | 'one' | 'heretic' | 'infinity' | 'gamma';
export interface God {
  id: GodId;
  /** The card it enters on. */
  card: string;
  /** The plate: number, name, epithet, as the approved copy names them. */
  plate: [string, string?, string?];
  sigil: Pt[];
  /** Clicks a second; absent for Zero, whose voice is a rest. */
  rate?: number;
  /** Click level, dB. */
  db?: number;
}
export const GODS: God[] = [
  { id: 'zero', card: 'M1.01', plate: ['0', 'Zero', 'the Hollow'], sigil: arc((u) => [Math.cos(TAU * u), Math.sin(TAU * u)]) },
  { id: 'one', card: 'M1.05', plate: ['1', 'One', 'the Step'], sigil: [[0, -1], [0, 1]], rate: clickRate(1), db: -14 },
  { id: 'heretic', card: 'M2.05', plate: ['1.41421…', 'Root Two', 'the Heretic'], sigil: [[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1], [1, 1]], rate: clickRate(Math.SQRT2), db: -14 },
  /* Infinity has no number to fold: her click is her 110 Hz drone, 110 times slower. */
  { id: 'infinity', card: 'M2.09', plate: ['∞', 'Infinity'], sigil: arc((u) => { const a = TAU * u, d = 1 + Math.sin(a) ** 2; return [Math.cos(a) / d, (Math.sin(a) * Math.cos(a)) / d]; }), rate: 1, db: -26 },
  { id: 'gamma', card: 'M2.11', plate: ['0.5772…', 'Gamma'], sigil: stairs(), rate: clickRate(0.5772156649), db: -14 },
];
