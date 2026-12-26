/**
 * The Song That Cannot Close: the maps that are worked out afresh each time
 * a dial moves (6-J the breaking rings, 7-A the forks, 7-B the dive). No
 * canvas and no page in here: maps.worker.ts runs it off the main thread
 * and the tests run it as it stands.
 */
const TAU = Math.PI * 2;
export const PHI_TURN = 0.6180339887;
/** Past this the golden ring itself is broken (Greene, 1979). */
export const GREENE = 0.971635;

/** One kick of the standard map; x is kept in 0 to 1, p runs free so its mean is the turning number. */
const kick = (s: Float64Array, K: number) => { s[1] += (K / TAU) * Math.sin(TAU * s[0]); s[0] += s[1]; s[0] -= Math.floor(s[0]); };
const wrap = (p: number) => p - Math.floor(p);

/** The mean of p over n kicks from (0, p0). */
export function turning(K: number, p0: number, n = 4000): number {
  const s = new Float64Array([0, p0]); let sum = 0;
  for (let i = 0; i < n; i++) { kick(s, K); sum += s[1]; }
  return sum / n;
}
/** An orbit laid out by x, and the largest step in p between neighbors: under 0.004 it is still a ring. */
export function ring(K: number, p0: number, n = 1200): { pts: Float32Array; jump: number } {
  const s = new Float64Array([0, p0]), at: [number, number][] = [];
  for (let i = 0; i < n; i++) { kick(s, K); at.push([s[0], wrap(s[1])]); }
  at.sort((a, b) => a[0] - b[0]);
  let jump = 0;
  const pts = new Float32Array(2 * n);
  at.forEach(([x, p], i) => { const d = Math.abs(p - at[(i + n - 1) % n][1]); jump = Math.max(jump, Math.min(d, 1 - d)); pts[2 * i] = x; pts[2 * i + 1] = p; });
  return { pts, jump };
}
/** Where the golden ring crosses x = 0. */
export function goldenStart(K: number): number {
  let a = 0.5, b = 0.8;
  for (let i = 0; i < 40; i++) { const mid = (a + b) / 2; if (turning(K, mid) < PHI_TURN) a = mid; else b = mid; }
  return (a + b) / 2;
}
export interface Rings { kind: 'rings'; K: number; dust: Float32Array; per: number; turn: Float32Array; whole: Uint8Array; golden: Float32Array; standing: boolean }
export function rings(K: number, orbits = 24, steps = 600): Rings {
  const dust = new Float32Array(2 * orbits * steps), whole = new Uint8Array(orbits), turn = new Float32Array(orbits);
  for (let j = 0; j < orbits; j++) {
    const p0 = j / orbits + 0.02, s = new Float64Array([0, p0]);
    let sum = 0;
    for (let i = 0; i < steps; i++) { kick(s, K); sum += s[1]; dust[2 * (j * steps + i)] = s[0]; dust[2 * (j * steps + i) + 1] = wrap(s[1]); }
    turn[j] = wrap(sum / steps); whole[j] = +(ring(K, p0).jump < 0.004);
  }
  const g = ring(K, goldenStart(K));
  return { kind: 'rings', K, dust, per: steps, turn, whole, golden: g.pts, standing: g.jump < 0.004 };
}

/* ---- The forks ------------------------------------------------------------ */

export const FORKS = [3, 3.44949, 3.54409, 3.564407, 3.568759];
export const ENDLESS = 3.569946;
export const DELTA = 4.669202, SHRINK = 2.502908;
const RULES = { square: (r: number, x: number) => r * x * (1 - x), sine: (m: number, x: number) => m * Math.sin(Math.PI * x) };
/** Columns of where a rule comes to rest, for dials from a to b: pairs (dial, x). */
export function forks(rule: keyof typeof RULES, a: number, b: number, cols = 300, each = 40, warm = 300): Float32Array {
  const f = RULES[rule], out = new Float32Array(2 * cols * each);
  for (let c = 0; c < cols; c++) {
    const r = a + ((b - a) * c) / (cols - 1); let x = 0.4;
    for (let i = 0; i < warm; i++) x = f(r, x);
    for (let i = 0; i < each; i++) { x = f(r, x); out[2 * (c * each + i)] = r; out[2 * (c * each + i) + 1] = x; }
  }
  return out;
}
/** The dive's window at stage s: the dial from lo to hi, and how far x reaches either side of a half. */
export const dive = (s: number) => ({ lo: ENDLESS - 0.77 / DELTA ** s, hi: ENDLESS + 0.43 / DELTA ** s, half: 0.5 / SHRINK ** s });
export interface Dive { kind: 'dive'; s: number; pts: Float32Array }
/** Pairs (dial less the center, x less a half). */
export function diveAt(s: number, cols = 240, each = 160, warm = 4000): Dive {
  const w = dive(s), pts = new Float32Array(2 * cols * each);
  let n = 0;
  for (let c = 0; c < cols; c++) {
    const r = w.lo + ((w.hi - w.lo) * c) / (cols - 1); let x = 0.5;
    if (r > 4) continue;
    for (let i = 0; i < warm; i++) x = r * x * (1 - x);
    /* Only what falls in the window is kept; deep in, that is one visit in many. */
    for (let i = 0, kept = 0; kept < each && i < each * 2 ** Math.ceil(s + 1); i++) { x = r * x * (1 - x); if (Math.abs(x - 0.5) <= w.half) { pts[n++] = r - ENDLESS; pts[n++] = x - 0.5; kept++; } }
  }
  return { kind: 'dive', s, pts: pts.slice(0, n) };
}
