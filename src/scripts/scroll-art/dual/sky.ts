/**
 * The Dual Thing: the sky each drawing is handed. The page keeps its own
 * plasma, its particles and its clock; once a frame it packs what the
 * drawings need into one object, and each drawing is a module beside this
 * one that takes it.
 */
import { clamp01, reach, rpos } from '../kit';

export const GOLD = '227,184,90', BONE = '233,227,213', STEEL = '185,199,216', ROSE = '201,99,127', WHITE = '242,240,230';

export interface Sky {
  c: CanvasRenderingContext2D;
  W: number; H: number;
  /** seconds; it stands still under reduced motion */
  t: number;
  /** a phone, and any screen where the column lies over the stage: nothing luminous goes above half strength there */
  slim: boolean; cap: number;
  /** the stage, the egg's centre and radius, the mirror's horizon: where the page puts them */
  SX: number; ecx: number; ecy: number; R: number; horizon: number;
  /** the page's state for this frame */
  P: Record<string, number>;
  /** what was drunk: left, right */
  lethe: number; memory: number;
}

export function sky(c: CanvasRenderingContext2D, W: number, H: number, t: number, P: Record<string, number>, at: { SX: number; R: number; horizon: number; lethe: number; memory: number }): Sky {
  return {
    c, W, H, t: Math.max(0, t), slim: W < 760, cap: W > 900 ? 1 : 0.5,
    SX: at.SX, ecx: W * 0.5, ecy: H * 0.5, R: rpos(at.R), horizon: at.horizon, P,
    lethe: clamp01(at.lethe), memory: clamp01(at.memory),
  };
}

export const rgba = (rgb: string, a: number) => `rgba(${rgb},${clamp01(a).toFixed(3)})`;

/** The paragraphs of a section, found once. `para('mirrored', 1)` is its second. */
const lists = new Map<string, Element[]>();
export function para(s: string, i: number): Element | null {
  if (typeof document === 'undefined') return null;
  if (!lists.has(s)) lists.set(s, Array.from(document.querySelectorAll(`section[data-s="${s}"] p.t`)));
  return lists.get(s)![i] || null;
}

/** How far a drawing has come in, given how far its line has come up the screen. */
export const come = (target: Element | Range | null, from: number, to: number) => reach(target, from, to);

/** Where the child sits, and how tall he is seated. */
export function childAt(S: Sky) {
  const u = S.slim ? 64 : 100;
  const x = S.slim ? S.W * 0.85 : S.cap < 1 ? S.W * 0.82 : Math.min(S.W - 70, S.SX + S.W * 0.22);
  return { x, y: S.horizon, u };
}
/** Where the mirror is held: at the end of his arm, before his face. */
export function mirrorAt(S: Sky) {
  const k = childAt(S);
  return { x: k.x - 0.5 * k.u, y: k.y - 1.0 * k.u, hx: k.x - 0.44 * k.u, hy: k.y - 0.81 * k.u };
}
