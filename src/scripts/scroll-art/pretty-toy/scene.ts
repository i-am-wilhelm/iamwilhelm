/**
 * The Pretty Toy: the pool, as one scene the page's canvas draws.
 *
 * The camera sinks with the essay. `wy` is where the waterline crosses the
 * screen: low on the page at the title, near the top by the sources. A bank
 * stands at the right with the narcissus on its edge, nodding out over the
 * water; everything under `wy` is reflection, water, soil and root.
 */
import { smooth } from '../kit';

export type Scene = {
  c: CanvasRenderingContext2D;
  W: number; H: number;
  /** Seconds, 0 under reduced motion. */
  t: number;
  /** The page's own parameters, eased. */
  depth: number; ripple: number; bloom: number;
  /** Waterline on screen. */
  wy: number;
  /** Where the bank meets the water, and the plant's foot on the bank. */
  bankX: number; bx: number; by: number;
  /** Tepal reach now, and at the title. */
  r: number; r0: number;
  /** How far the plant has drawn itself in since load. */
  sprout: number;
  /** Ceiling on the scene's strength: half where it has to share a phone's column with the text. */
  cap: number;
  tight: boolean;
  /** One eased weight per data-p block: which section the reader is in. */
  act: number[];
  /** Where the head sits this frame, set by the flower. */
  head: { x: number; y: number; face: number };
  /** 0..1: how far the reflection has stopped being the flower's. */
  faceW: number;
  /** 0..1: how far the plant has given way to the marble boy. */
  stone: number;
};

/** Bank height at the title's flower size: the bank itself never grows. */
export function bankRise(S: Scene) { return Math.max(10, S.r0 * 0.9); }

/** Ground height on screen at x: flat water left of the bank, a low rounded shoulder to the right. */
export function groundY(S: Scene, x: number) {
  if (x <= S.bankX) return S.wy;
  const run = Math.max(30, S.r0 * 2.4);
  return S.wy - bankRise(S) * smooth((x - S.bankX) / run) - Math.sin((x - S.bankX) * 0.021) * 2;
}

/** Mirror a height in the water, a little foreshortened, as a pool seen at a low angle. */
export function mirrorY(S: Scene, y: number) { return S.wy + (S.wy - y) * 0.9; }
