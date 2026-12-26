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

/** Twelve fifths against seven octaves, in cents: 23.46. */
export const COMMA = 1200 * Math.log2(1.5 ** 12 / 2 ** 7);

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

/** Points in any box, fitted to the sigil's own, -1 to 1, keeping their shape. */
function fit(p: Pt[]): Pt[] {
  const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), k = 2 / Math.max(x1 - x0, y1 - y0);
  return p.map(([x, y]) => [(x - (x0 + x1) / 2) * k, (y - (y0 + y1) / 2) * k]);
}
/** A circle of width 1, then its rim rolled flat into a line pi widths long. */
const rolled = (): Pt[] => fit([...arc((u) => [0.5 * Math.sin(-TAU * u), 0.5 - 0.5 * Math.cos(TAU * u)] as Pt), [Math.PI / 2, 0], [-Math.PI / 2, 0]]);
/** Rows of sin 2x, sin 3x and sin 5x, drawn back and forth. */
const three = (): Pt[] => [2, 3, 5].flatMap((k, r) => arc((u) => { const x = r % 2 ? 1 - 2 * u : 2 * u - 1; return [x, 0.66 * (r - 1) + 0.24 * Math.sin(k * Math.PI * x)] as Pt; }, 80));
/** An upright line with a small loop at each of the first five zeros' heights. */
const singers = (): Pt[] => {
  const p: Pt[] = [[0, -1]];
  for (const h of [14.13, 21.02, 25.01, 30.42, 32.94]) { const y = -1 + (h / 35) * 2; p.push(...arc((u) => [0.1 - 0.1 * Math.cos(TAU * u), y + 0.1 * Math.sin(TAU * u)] as Pt, 24)); }
  p.push([0, 1]);
  return p;
};
/** One turn that overshoots: r = 1 + 0.06 a / 360, a from 0 to 367.04 degrees, from the top, clockwise. */
export const unclosed = (n = 160): Pt[] => arc((u) => { const a = 367.04 * u, r = (1 + (0.06 * a) / 360) / 1.0612, t = ((90 - a) * Math.PI) / 180; return [r * Math.cos(t), r * Math.sin(t)]; }, n);

/** A number's own voice, struck once as it enters. */
const pitched = (x: number) => ({ cents: cents(x), tones: [[hertz(x), 1]] as [number, number][] });
/** A beam tilted 14 degrees on a three-cornered rest. */
const balance = (): Pt[] => { const c = Math.cos(0.244), s = Math.sin(0.244); return [[-c, s + 0.25], [c, 0.25 - s], [0, 0.25], [-0.42, -0.7], [0.42, -0.7], [0, 0.25]]; };
/** An oval, r = 0.75 / (1 + 0.5 cos a), with a small loop at its focus. */
const orbit = (): Pt[] => fit([...arc((u) => { const a = TAU * u, r = 0.75 / (1 + 0.5 * Math.cos(a)); return [r * Math.cos(a), r * Math.sin(a)]; }), ...arc((u) => [0.12 * Math.cos(TAU * u), 0.12 * Math.sin(TAU * u)] as Pt, 32)]);
/** One road into two into four, pen down: each stretch `sooner` times shorter, each pair `closer` times narrower. */
const forked = (deep: number, sooner: number, closer: number): Pt[] => {
  const go = (x: number, y: number, len: number, wide: number, n: number): Pt[] => {
    const end: Pt = [x + len, y], out: Pt[] = [[x, y], end];
    if (n > 1) for (const k of [1, -1]) out.push([x + len, y + k * wide], ...go(x + len, y + k * wide, len / sooner, wide / closer, n - 1).slice(1), end);
    out.push([x, y]);
    return out;
  };
  return go(0, 0, 1, 0.42, deep);
};
/** Omega's first sixteen digits as a square wave. */
const digitWave = (): Pt[] => [...'0000001000000100'].flatMap((d, i) => { const y = d === '1' ? 0.45 : -0.35, x = (i / 16) * 1.5 - 1; return [[x, y], [x + 1.5 / 16, y]] as Pt[]; });
/** Out along y = 0.12 e^(1.1 (x + 1)), and back along its mirror. */
const horn = (): Pt[] => fit([...arc((u) => [2 * u - 1, 0.12 * Math.exp(2.2 * u)] as Pt, 40), ...arc((u) => [1 - 2 * u, -0.12 * Math.exp(2.2 * (1 - u))] as Pt, 40)]);

export type GodId = 'zero' | 'one' | 'heretic' | 'infinity' | 'gamma' | 'turner' | 'grower' | 'returner' | 'unbroken' | 'circle' | 'choir' | 'comma' | 'tempered' | 'ferryman' | 'grain' | 'alpha' | 'weigher' | 'faint' | 'phi' | 'delta' | 'shrinker' | 'omega' | 'exile' | 'reader';
export interface God {
  id: GodId;
  /** The card it enters on. */
  card: string;
  /** True when the reader's own touch brings the god in, on or after that card. */
  called?: boolean;
  /** The plate: number, name, epithet, as the approved copy names them. */
  plate: [string, string?, string?];
  sigil: Pt[];
  /** Clicks a second; absent for Zero, whose voice is a rest. */
  rate?: number;
  /** Click level, dB. */
  db?: number;
  /** Where its hue stands: its voice in cents above the root. */
  cents?: number;
  /** A god who enters as a tone: hertz and gain, struck once. */
  tones?: [number, number][];
  /** A Warden in units has no pitch that would outlast the ruler, and enters as percussion; Omega as a rhythm. */
  beats?: boolean;
  /** A second plate for a god who already has a seat. */
  second?: boolean;
  /** Points past the end of the stroke. */
  dots?: Pt[];
}
export const GODS: God[] = [
  { id: 'zero', card: 'M1.01', plate: ['0', 'Zero', 'the Hollow'], sigil: arc((u) => [Math.cos(TAU * u), Math.sin(TAU * u)]) },
  { id: 'one', card: 'M1.05', plate: ['1', 'One', 'the Step'], sigil: [[0, -1], [0, 1]], rate: clickRate(1), db: -14, cents: 0 },
  { id: 'heretic', card: 'M2.05', plate: ['1.41421…', 'Root Two', 'the Heretic'], sigil: [[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1], [1, 1]], rate: clickRate(Math.SQRT2), db: -14, cents: 600 },
  /* Infinity has no number to fold: her click is her 110 Hz drone, 110 times slower. */
  { id: 'infinity', card: 'M2.09', plate: ['∞', 'Infinity'], sigil: arc((u) => { const a = TAU * u, d = 1 + Math.sin(a) ** 2; return [Math.cos(a) / d, (Math.sin(a) * Math.cos(a)) / d]; }), rate: 1, db: -26 },
  { id: 'gamma', card: 'M2.11', plate: ['0.5772…', 'Gamma'], sigil: stairs(), rate: clickRate(0.5772156649), db: -14, cents: cents(0.5772156649) },
  /* The Turner has no rate of her own: from here every click sounds twice, left then right. */
  { id: 'turner', card: 'M3.05', plate: ['i', 'the Turner'], sigil: fit([[0, 0], [1, 0], ...arc((u) => [Math.cos((Math.PI / 2) * u), Math.sin((Math.PI / 2) * u)] as Pt, 40), [0, 0]]) },
  { id: 'grower', card: 'M3.10', plate: ['2.71828…', 'e', 'the Grower'], sigil: fit(arc((u) => [3 * u - 2, Math.exp(3 * u - 2)] as Pt)), rate: clickRate(Math.E), db: -14, cents: cents(Math.E) },
  { id: 'returner', card: 'M3.14', plate: ['3.14159…', 'Pi', 'the Returner'], sigil: rolled(), rate: clickRate(Math.PI), db: -14, cents: cents(Math.PI) },
  { id: 'unbroken', card: 'M4.08', plate: ['2, 3, 5, 7, 11…', 'the primes', 'the Unbroken'], sigil: three(), cents: cents(3), tones: [2, 3, 5, 7, 11].map((k) => [220 * k, 1 / k] as [number, number]) },
  { id: 'circle', card: 'M4.11', second: true, plate: ['1.64493…', 'the Circle in the Count'], sigil: rolled(), cents: cents(Math.PI ** 2 / 6), tones: [[hertz(Math.PI ** 2 / 6), 1]] },
  { id: 'choir', card: 'M4.14', second: true, plate: ['14.1347…', 'the zeros', 'the choir'], sigil: singers(), cents: cents(14.134725), tones: [14.134725, 21.02204, 25.010858, 30.424876, 32.935062].map((z) => [hertz(z), 0.5] as [number, number]) },
  { id: 'comma', card: 'M4.19', called: true, plate: ['1.01364…', 'the Comma', 'the Unclosing'], sigil: unclosed(), cents: COMMA },
  { id: 'tempered', card: 'M4.24', plate: ['1.05946…', 'the Tempered One'], sigil: arc((u) => [Math.sin(TAU * u), Math.cos(TAU * u)] as Pt, 12), cents: 100, tones: [[hertz(2 ** (1 / 12)), 1]] },
  { id: 'ferryman', card: 'M5.06', plate: ['299,792,458 m/s', 'c', 'the Ferryman'], beats: true, sigil: fit([[-1, 1], [1, -1], [-1, -1], [1, 1], [-1, 1]]) },
  { id: 'grain', card: 'M5.10', plate: ['1.0546 × 10⁻³⁴', 'h-bar', 'the Grain'], beats: true, sigil: Array.from({ length: 8 }, (_, i) => { const y = 0.7 * Math.sin((TAU * (i + 0.5)) / 8); return [[i / 4 - 1, y], [(i + 1) / 4 - 1, y]] as Pt[]; }).flat() },
  { id: 'alpha', card: 'M5.20', plate: ['1/137.036', 'Alpha', 'the Unexplained'], sigil: arc((u) => { const a = ((90 - 2.5587 * 137 * u) * Math.PI) / 180; return [0.95 * Math.cos(a), 0.95 * Math.sin(a)]; }, 137), ...pitched(137.035999177) },
  { id: 'weigher', card: 'M5.22', plate: ['1836.15', 'the Weigher'], sigil: balance(), ...pitched(1836.152673426) },
  { id: 'faint', card: 'M6.02', plate: ['6.6743 × 10⁻¹¹', 'G', 'the Faint One'], beats: true, sigil: orbit() },
  { id: 'phi', card: 'M6.18', plate: ['1.61803…', 'Phi', 'the Self-Similar'], sigil: fit(arc((u) => { const a = 6 * Math.PI * u, r = 1.6180339887 ** (12 * (u - 1)); return [r * Math.cos(a), r * Math.sin(a)]; }, 220)), ...pitched(1.6180339887) },
  { id: 'delta', card: 'M7.06', plate: ['4.6692…', 'Delta', 'the Gatekeeper'], sigil: fit(forked(3, 4.669202, 2.2)), ...pitched(4.669201609) },
  { id: 'shrinker', card: 'M7.07', plate: ['2.5029…', 'the Shrinker'], sigil: fit(forked(3, 1.6, 2.502908)), ...pitched(2.502907875) },
  { id: 'omega', card: 'M7.15', plate: ['0.0078749…', 'Omega', 'the Veiled'], beats: true, sigil: digitWave(), dots: [0.62, 0.8, 0.98].map((x) => [x, -0.35] as Pt) },
  { id: 'exile', card: 'M7.21', plate: ['Λ', 'Lambda', 'the Exile'], beats: true, sigil: horn() },
];

/* ---- Act II: hue from pitch ------------------------------------------- */

const hex = (v: number[]) => `#${v.map((x) => Math.round(255 * clamp(x)).toString(16).padStart(2, '0')).join('')}`;
/** OKLCH (0.80, 0.12, 85 + 0.3 c): the root is Gold, and the octave goes once round the wheel. */
export function hue(c: number): string {
  const h = ((85 + 0.3 * c) * Math.PI) / 180, a = 0.12 * Math.cos(h), b = 0.12 * Math.sin(h);
  const l = (0.8 + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (0.8 - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (0.8 - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return hex([4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s].map((x) => (x <= 0.0031308 ? 12.92 * x : 1.055 * Math.max(0, x) ** (1 / 2.4) - 0.055)));
}
/** Several voices' hues, mixed by amplitude round the wheel. */
export function hues(v: [number, number][]): string {
  let x = 0, y = 0;
  for (const [c, a] of v) { x += a * Math.cos((TAU * c) / 1200); y += a * Math.sin((TAU * c) / 1200); }
  return hue(((Math.atan2(y, x) * 1200) / TAU + 1200) % 1200);
}
export function mixHex(a: string, b: string, q: number): string {
  if (a === b || q <= 0) return a;
  if (q >= 1) return b;
  const p = (s: string, i: number) => parseInt(s.slice(1 + 2 * i, 3 + 2 * i), 16) / 255;
  return hex([0, 1, 2].map((i) => mix(p(a, i), p(b, i), q)));
}

/* ---- Act II: movement 3 -------------------------------------------------- */

/** One coin at a hundred percent, paid n times a year. */
export const paid = (n: number) => (1 + 1 / n) ** n;
/** z_k = (1 + i pi / n)^k, k = 0 to n. */
export function fan(n: number): Pt[] {
  const p: Pt[] = [[1, 0]], s = Math.PI / n;
  for (let k = 0; k < n; k++) { const [x, y] = p[k]; p.push([x - s * y, y + s * x]); }
  return p;
}
/** Perimeters of the polygons with n sides inside and outside a circle of width 1. */
export const fence = (n: number): [number, number] => [n * Math.sin(Math.PI / n), n * Math.tan(Math.PI / n)];
/**
 * The helix X = cos th, Y = sin th, Z = 0.35 th, its head at angle `th`, seen
 * from `yaw` degrees round: down its axis a circle, from the side a wave.
 * The tail runs away from the eye (the spec's sign would bring it through it).
 */
export function helix(th: number, yaw: number, R = 1, n = 640, d = 6): Pt[] {
  const c = Math.cos((yaw * Math.PI) / 180), s = Math.sin((yaw * Math.PI) / 180);
  return Array.from({ length: n + 1 }, (_, i) => {
    const back = 8 * Math.PI * (1 - i / n), a = th - back, z = -0.35 * back;
    const deep = d / (d + R * Math.cos(a) * s - z * c);
    return [(R * Math.cos(a) * c + (z + 4.4) * s) * deep, R * Math.sin(a) * mix(deep, 1, s * s)] as Pt;
  });
}
/** Rhythm becomes pitch: a click rate climbing 110 times over in 1.5 s; and how much of it is a pure tone yet. */
export const blur = (rate: number, t: number) => ({ f: rate * 110 ** E(t / 1.5), mix: S((t - 1) / 0.5) });
/** One's own climb, tied to the camera: 2 a second face on, 220 at 60 degrees, a pure tone at 90. */
export const turnRate = (yaw: number) => ({ f: 2 * 110 ** S(yaw / 60), mix: S((yaw - 60) / 30) });

/* ---- Act II: movement 4 --------------------------------------------------- */

export const RATIOS: [number, number, string][] = [[2, 1, 'octave'], [3, 2, 'fifth'], [4, 3, 'fourth'], [5, 4, 'third']];
/** The ratio dial's catch: within 0.004 of a small ratio it is that ratio. */
export function snap(r: number): { r: number; at?: [number, number, string] } {
  const at = RATIOS.find(([p, q]) => Math.abs(r - p / q) <= 0.004);
  return at ? { r: at[0] / at[1], at } : { r };
}
/** A plucked string's k-th partial: height h, plucked at b of its length. */
export const partial = (k: number, h: number, b: number) => ((2 * h) / (k * k * Math.PI * Math.PI * b * (1 - b))) * Math.sin(k * Math.PI * b);

const sieve = (n: number) => { const c = new Uint8Array(n + 1), out: number[] = []; for (let i = 2; i <= n; i++) { if (c[i]) continue; out.push(i); for (let j = i * i; j <= n; j += i) c[j] = 1; } return out; };
export const PRIMES = sieve(1000);
export const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
/** 1 + 1/4 + ... + 1/n^2. */
export function basel(n: number): number { let s = 0; for (let k = n; k >= 1; k--) s += 1 / (k * k); return s; }

/** The smooth law under the primes. */
export const psi0 = (x: number) => x - Math.log(TAU) - 0.5 * Math.log(1 - x ** -2);
/** One zero's wave, to be taken from it. */
export const wave = (x: number, g: number) => { const l = g * Math.log(x); return (2 * Math.sqrt(x) * (0.5 * Math.cos(l) + g * Math.sin(l))) / (0.25 + g * g); };
/** The true count: every prime, and every power of it, lifts the stairs by the prime's logarithm. */
export function psi(x: number): number { let s = 0; for (const p of PRIMES) { if (p > x) break; for (let q = p; q <= x; q *= p) s += Math.log(p); } return s; }

/** The spiral of fifths' overshoot, degrees. */
export const MISS = 7.04;
/** The loose end `m` degrees past closed: cents, hertz and beats a second against the root. */
export const missed = (m: number) => { const c = (COMMA * m) / MISS, f = 220 * 2 ** (c / 1200); return { cents: c, f, beats: f - 220 }; };
/** Let go at m0, t seconds ago. */
export const spring = (m0: number, t: number) => MISS - (MISS - m0) * Math.exp(-t / 0.18) * Math.cos(TAU * 2.5 * t);
/** The leftover fifth after eleven pure ones: 678.49 cents. */
export const WOLF = 220 * 2 ** ((8400 - 11 * 1200 * Math.log2(1.5)) / 1200);
export const CHORDS = { pure: [220, 275, 330], tempered: [0, 4, 7].map((k) => 220 * 2 ** (k / 12)) };
