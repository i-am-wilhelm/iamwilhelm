/**
 * PHARMAKON: the nave each drawing is handed. The page keeps its own
 * state, its moon, its pool and its clock; once a frame it packs what the
 * drawings need into one object, and each drawing is a module beside this
 * one that takes it.
 */
import { clamp01, lerp, reach } from '../kit';

export type RGB = [number, number, number];
export const VENOM: RGB = [166, 107, 255], GOLD: RGB = [230, 185, 79], MOON: RGB = [243, 236, 216], EMBER: RGB = [255, 176, 106];

export interface Nave {
  c: CanvasRenderingContext2D;
  W: number; H: number;
  /** seconds */
  t: number;
  /** a phone: the verse lies over the whole nave, so nothing luminous goes above half strength */
  slim: boolean; cap: number;
  /** the moon, where the page puts it */
  mx: number; my: number; R: number;
  /** the pool's surface */
  py: number;
  moon: number; veil: number; smoke: number; venom: number; gold: number; drops: number; torch: number; hearth: number; own: number; pool: number;
  /** the moon's colour and the smoke's, as the page mixes them */
  mcol: RGB; scol: RGB;
}

export const mix = (a: number[], b: number[], k: number): RGB => [Math.round(lerp(a[0], b[0], k)), Math.round(lerp(a[1], b[1], k)), Math.round(lerp(a[2], b[2], k))];
export const rgba = (c: number[], a: number) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${clamp01(a).toFixed(3)})`;
/** A colour as the kit's inks take it. */
export const css = (c: number[]) => `${c[0] | 0},${c[1] | 0},${c[2] | 0}`;

type Cur = { moon: number; veil: number; smoke: number; venom: number; gold: number; drops: number; torch: number; hearth: number; own: number; pool: number };

export function nave(c: CanvasRenderingContext2D, W: number, H: number, tms: number, cur: Cur): Nave {
  const slim = W < 600;
  return {
    c, W, H, t: Math.max(0, tms / 1000), slim, cap: slim ? 0.5 : 1,
    R: Math.min(W, H) * (slim ? 0.075 : 0.11), mx: W * (slim ? 0.84 : 0.72), my: H * (slim ? 0.13 : 0.3), py: H * 0.78,
    moon: cur.moon, veil: cur.veil, smoke: cur.smoke, venom: cur.venom, gold: cur.gold, drops: cur.drops, torch: cur.torch, hearth: cur.hearth, own: cur.own, pool: cur.pool,
    mcol: mix(MOON, GOLD, clamp01(cur.gold * 0.45)),
    scol: mix(VENOM, GOLD, cur.gold > 0.05 ? clamp01(cur.gold / Math.max(0.001, cur.gold + cur.venom)) : 0),
  };
}

/** Where the censer stands: under the place the smoke has to rise through. */
export const censerAt = (N: Nave) => ({ x: N.W * (N.slim ? 0.5 : 0.74), y: N.py - 2 });

/** The lines of a movement, found once. `L('born', 3)` is its fourth line, counting the numeral. */
const lists = new Map<string, Element[]>();
export function L(mode: string, i: number): Element | null {
  if (typeof document === 'undefined') return null;
  if (!lists.has(mode)) lists.set(mode, Array.from(document.querySelectorAll(`section[data-mode="${mode}"] .l`)));
  return lists.get(mode)![i] || null;
}
const found = new Map<string, Element | null>();
export function q(sel: string): Element | null {
  if (typeof document === 'undefined') return null;
  if (!found.has(sel)) found.set(sel, document.querySelector(sel));
  return found.get(sel) || null;
}

/** 0..1: present from the time line `a` comes up until line `b` has gone by. */
export function span(a: Element | null, b: Element | null, inFrom = 0.92, inTo = 0.62, outFrom = 0.42, outTo = 0.1) {
  if (!a) return 0;
  return reach(a, inFrom, inTo) * (1 - (b ? reach(b, outFrom, outTo) : 0));
}
