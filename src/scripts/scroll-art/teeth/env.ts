/**
 * Questions Wearing Teeth: what the drawing reads from the page.
 *
 * The page's own script keeps the story clock, the lamp, the rooms and every
 * control. It publishes its state as `window.__qwt`; the modules in this
 * folder draw from it and hand their routines back as `window.__teeth`.
 */
export type RGB = [number, number, number];
export type Hole = [number, number, number, number];
export type FigOut = { hx: number; hy: number; headX: number; headY: number; hr: number };
export type Env = {
  S: {
    s: number; walk: number; shake: number; flare: number; gold: number; carry: number; dig: number; dug: number; dogDown: number;
    honeyT: number; singT: number; lamp: { x: number; y: number; t: number }; hand: { x: number; y: number };
    rooms: { chew: number; seek: number; tc: number; ts: number }[]; lights: number[]; dog: number[];
  };
  ctx: CanvasRenderingContext2D;
  COMP: Record<'day' | 'dawn', { cam: number; n: number[]; f1: number[]; f2: number[] }>;
  LEV: number[]; LEVN: string[]; CSP: { c: number; w: number; h: number }[]; FSP: { c: number; w: number; h: number }[];
  MONO: string; SERIF: string; reduce: boolean; coarse: boolean;
  flock: { x: number; y: number; ph: number; a: number; r: number }[];
  dust: { x: number; y: number; ph: number; r: number }[];
  T: number; W: number; H: number; M: number; DPR: number; ZOOM: number; wide: boolean; stageX: number;
  masks: { x: number; y: number; sz: number; rot: number; extra: boolean; ph: number }[];
  stars: { x: number; y: number; sz: number; ph: number; sp: number }[]; cons: number[][];
  eyes: { x: number; y: number; sz: number; ph: number; warm: boolean; shy: number; k: number }[];
  notes: { t0: number; c: string; ph: number }[];
  near(u: number): number; far1(u: number): number; far2(u: number): number; farD1(u: number): number; farD2(u: number): number;
  ceilF(u: number): number; floorF(u: number): number; floorBase(u: number): number;
  rY(fn: (u: number) => number, cam: number, b: number, sc: number, x: number): number;
  caveCam(s: number): number; floorAt(x: number, s: number, cF: number): number;
  lampPos(): { x: number; y: number }; lampR(s: number): number;
  blackSun(): { x: number; y: number; r: number }; dogPos(): { x: number; y: number; D: number };
  wandererPos(i: number): { x: number; y: number }; figureX(s: number): number;
  ap(t0: number, dur: number): number; fbm(n: (x: number) => number, x: number, o?: number): number; N6(x: number): number;
  caveWall(s: number): RGB; repaint(): void;
};
export function env(): Env { return (window as unknown as { __qwt: Env }).__qwt; }
