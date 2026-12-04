/**
 * The Keeper and the Flame: the scene each drawing is handed. The page
 * keeps its own state, its beam and its clock; once a frame it packs
 * what the drawings need into one object, and each drawing is a module
 * beside this one that takes it.
 */
import { clamp01, lerp, reach, reduce } from '../kit';

export type RGB = [number, number, number];

export interface Scene {
  c: CanvasRenderingContext2D;
  W: number; H: number;
  /** seconds */
  t: number; dt: number;
  /** dawn, 0..1 */
  d: number;
  red: number; wheel: number; beam: number; flame: number; water: number;
  /** where the beam points */
  theta: number;
  /** the lantern, and the horizon */
  lx: number; ly: number; hz: number;
  /** the tower's unit of width */
  tw: number;
  /** the colour of the light just now */
  col: RGB;
  /** her heartbeat, 1 at rest */
  beat: number;
  /** a phone: nothing luminous above half strength, since the verse lies over all of it */
  tight: boolean; cap: number;
}

export const mix = (a: RGB, b: RGB, k: number): RGB => [Math.round(lerp(a[0], b[0], k)), Math.round(lerp(a[1], b[1], k)), Math.round(lerp(a[2], b[2], k))];
export const rgba = (c: RGB | number[], a: number) => `rgba(${c[0]},${c[1]},${c[2]},${clamp01(a).toFixed(3)})`;

export function scene(c: CanvasRenderingContext2D, W: number, H: number, tms: number, dt: number,
  cur: { red: number; wheel: number; beam: number; flame: number; water: number; dawn: number }, theta: number, L: { x: number; y: number }): Scene {
  const tight = W < 700;
  return {
    c, W, H, t: Math.max(0, tms / 1000), dt: Math.max(0, dt), d: clamp01(cur.dawn),
    red: cur.red, wheel: cur.wheel, beam: cur.beam, flame: cur.flame, water: cur.water,
    theta, lx: L.x, ly: L.y, hz: H * 0.66, tw: Math.max(10, W * 0.028),
    col: mix([246, 231, 178], [255, 58, 28], clamp01(cur.red)),
    beat: reduce ? 1 : 1 + 0.12 * Math.pow(Math.max(0, Math.sin((tms / 575) * Math.PI)), 6),
    tight, cap: tight ? 0.5 : 1,
  };
}

/** A line of the poem, found once. */
const found = new Map<string, Element | null>();
export function q(sel: string): Element | null {
  if (typeof document === 'undefined') return null;
  if (!found.has(sel)) found.set(sel, document.querySelector(sel));
  return found.get(sel) || null;
}
/** A line in a section, by its place among the section's lines. */
export const ln = (mode: string, n: number) => q(`section[data-mode="${mode}"] .l:nth-of-type(${n})`);

/** 0..1: present from the time line `a` comes up until line `b` has gone by. */
export function span(a: Element | null, b: Element | null, inFrom = 0.92, inTo = 0.62, outFrom = 0.42, outTo = 0.1) {
  if (!a) return 0;
  return reach(a, inFrom, inTo) * (1 - (b ? reach(b, outFrom, outTo) : 0));
}

/** The headland's seaward edge: how far right the water runs at a height. */
export function shoreX(K: Scene, y: number) {
  const { lx, W, H, hz } = K;
  const x0 = lx - W * 0.55, y0 = H, cx = lx - W * 0.3, cy = H * 0.86, x1 = lx - W * 0.22, y1 = hz + 14;
  if (y <= y1) return x1;
  if (y >= y0) return x0;
  let px = x0, py = y0;
  for (let i = 1; i <= 16; i++) {
    const u = i / 16, v = 1 - u, x = v * v * x0 + 2 * v * u * cx + u * u * x1, yy = v * v * y0 + 2 * v * u * cy + u * u * y1;
    if (yy <= y) return lerp(px, x, (py - y) / ((py - yy) || 1));
    px = x; py = yy;
  }
  return x1;
}
