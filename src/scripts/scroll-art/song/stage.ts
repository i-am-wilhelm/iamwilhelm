/**
 * The Song That Cannot Close: the stage every act draws on. One canvas, one
 * coordinate system (origin at the stage's middle, y up, U = 0.45 of its
 * shorter side) and three inks: the Line, the hero stroke that is never
 * lifted; Dust; and Furniture (grid, axes, caliper, labels). Scenes give a
 * figure and their furniture; mount.ts owns the scroll, the hand-offs, the
 * entrances and the paint.
 */
import { clamp, type Pt } from './math';

export const INK = {
  stage: '#07080B', grid: '#171B22', dim: '#5E6470', bone: '#F1EADC', gold: '#E1B75C',
  paper: '#EFE7D6', ink: '#15130F', amber: '#D9A441', water: '#0B1D2A',
};
export const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const MONO = "'IBM Plex Mono', ui-monospace, Menlo, monospace";
export const DISPLAY = "'Literata', Georgia, serif";

/** The frame of the moment: css px, and what the page is set to. */
export const V = { W: 0, H: 0, U: 1, cx: 0, cy: 0, dpr: 1, phone: false, night: true, N: 2048 };

export const X = (x: number) => V.cx + x * V.U;
export const Y = (y: number) => V.cy - y * V.U;
/** Half the stage's width in U: a figure that runs edge to edge spans -edge() to edge(). */
export const edge = () => V.W / 2 / V.U + 0.03;

export type Tag = 'proven' | 'measured' | 'model' | 'legend' | 'image';

export interface Fig {
  pts: Pt[];
  /** Stroke width, px (2.5). */
  w?: number;
}

/** What a scene is told each frame. */
export interface Moment {
  /** Progress through the scene's own cards, 0 to 1, each card an equal share. */
  p: number;
  /** The clock, seconds; stands still under reduced motion. */
  t: number;
  dt: number;
  /** Seconds since the scene took the stage. */
  since: number;
  /** Seconds since the page last scrolled. */
  rest: number;
  /** Page speed, px a second. */
  speed: number;
  /** True for the scene that has the stage. */
  active: boolean;
  /** How far the scene is into handing off to the next, 0 to 1. */
  leaving: number;
}

export interface Scene {
  id: string;
  /** Its first and last card. */
  cards: [string, string];
  tag: Tag | ((m: Moment) => Tag);
  line(m: Moment): Fig;
  /** How strongly the graph paper shows, 0 to 1. */
  grid?(m: Moment): number;
  under?(g: CanvasRenderingContext2D, m: Moment): void;
  over?(g: CanvasRenderingContext2D, m: Moment): void;
  panel(m: Moment): string[];
  /** Once a frame while it has the stage. */
  step?(m: Moment): void;
  /** A tap on the stage, or Space. */
  tap?(m: Moment): void;
  /** Left (-1) or Right (1), a fine step. */
  key?(dir: number): void;
  leave?(): void;
}

/** Furniture type: never under 13 px or weight 500. */
export function text(g: CanvasRenderingContext2D, s: string, x: number, y: number, o: { size?: number; color?: string; align?: CanvasTextAlign; base?: CanvasTextBaseline; font?: string; weight?: number; a?: number } = {}) {
  g.save();
  g.globalAlpha *= clamp(o.a ?? 1);
  g.font = `${o.weight ?? 600} ${Math.max(13, o.size ?? 13)}px ${o.font ?? MONO}`;
  g.textAlign = o.align ?? 'center';
  g.textBaseline = o.base ?? 'middle';
  g.fillStyle = o.color ?? INK.bone;
  g.fillText(s, x, y);
  g.restore();
}

export function rule(g: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, color = INK.dim, w = 1.5, a = 1) {
  g.save();
  g.globalAlpha *= clamp(a);
  g.strokeStyle = color; g.lineWidth = w;
  g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
  g.restore();
}

export function spot(g: CanvasRenderingContext2D, x: number, y: number, r: number, color = INK.bone, a = 1) {
  g.save();
  g.globalAlpha *= clamp(a);
  g.fillStyle = color;
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  g.restore();
}

/** The box: a caliper, its beam ruled in ticks over two jaws that close to `half` px either side of (x, y). */
export function caliper(g: CanvasRenderingContext2D, x: number, y: number, half: number, a = 1, open = half) {
  g.save();
  g.globalAlpha *= clamp(a);
  g.strokeStyle = INK.dim; g.fillStyle = INK.dim; g.lineWidth = 2; g.lineJoin = 'round';
  const top = y - half - 16, foot = y + half, arm = Math.max(open + 22, half + 26);
  g.beginPath(); g.moveTo(x - arm, top); g.lineTo(x + arm, top); g.moveTo(x - arm, top - 8); g.lineTo(x + arm, top - 8); g.stroke();
  g.lineWidth = 1.5;
  g.beginPath();
  for (let i = -Math.floor(arm / 6); i <= Math.floor(arm / 6); i++) { g.moveTo(x + i * 6, top); g.lineTo(x + i * 6, top - (i % 5 ? 4 : 8)); }
  g.stroke();
  /* The jaws: broad at the beam, thin where they touch. */
  for (const s of [-1, 1]) {
    g.beginPath(); g.moveTo(x + s * open, top); g.lineTo(x + s * open, foot); g.lineTo(x + s * (open + 5), foot); g.lineTo(x + s * (open + 13), top + 8); g.lineTo(x + s * (open + 13), top); g.closePath(); g.fill();
  }
  g.restore();
}
