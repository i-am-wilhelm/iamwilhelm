/**
 * The Song That Cannot Close: the stage every act draws on. One canvas, one
 * coordinate system (origin at the stage's middle, y up, U = 0.45 of its
 * shorter side) and three inks: the Line, the hero stroke that is never
 * lifted; Dust; and Furniture (grid, axes, caliper, labels). Scenes give a
 * figure and their furniture; mount.ts owns the scroll, the hand-offs, the
 * entrances and the paint.
 */
import { clamp, mix, type GodId, type Pt } from './math';
import type { Voice } from './sound';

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
  /** Bone in Act I; from M3.20 the hue of its pitch. */
  color?: string;
  /** Stretches of the one stroke with a look of their own: from point a to point b. */
  runs?: { a: number; b: number; color: string; alpha: number }[];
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
  /** Left (-1) or Right (1), a fine step; `held` for a repeat. */
  key?(dir: number, m: Moment, held: boolean): void;
  /** Left and Right let go. */
  keyUp?(): void;
  /** True while Left and Right belong to the scene. */
  dial?(m: Moment): boolean;
  /** What is sounding, heard and drawn alike. */
  voices?(m: Moment): Voice[];
  /** The word on the stage's button, which does what a tap does. */
  button?(m: Moment): string | null;
  /** The part of the stage a finger can take hold of, px: x, y, w, h. */
  grip?(m: Moment): [number, number, number, number] | null;
  drag?(phase: 'down' | 'move' | 'up', x: number, y: number, m: Moment): void;
  /** Where to offer sound beside a toy, px, while it is off. */
  chip?(m: Moment): [number, number] | null;
  /** Where the reader's hand is over the stage, px; the page still scrolls under it. */
  point?(x: number, y: number, m: Moment): void;
  /** Reduced motion: every card's own state, not only the scene's 0, half and 1. */
  still?: boolean;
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

/** What mount.ts lends the scenes. */
export const hooks = {
  /** The line's head brightens: a click's twin on screen. */
  flash: () => {},
  /** One tick on the strip under the stage. */
  tick: (_color?: string) => {},
  /** A stretch of the strip too fast to tell apart. */
  solid: (_dt: number, _color?: string) => {},
  /** A click rate, run on the strip: ticks, or a solid line. Returns the phase. */
  pace: (_id: string, _rate: number, _dt: number, _color?: string) => {},
  /** Gods' click signatures from now: [god, seconds from now, seconds long]. */
  signatures: (_list: [GodId, number, number][]) => {},
  /** Zero's rest: silence, and the line dims. */
  rest: () => {},
  /** A god who waits for the reader's touch. */
  enter: (_id: GodId) => {},
  /** The box breaks at (x, y) px, `half` px wide: its shards fall, and lie on the floor to the end. */
  shatter: (_x: number, _y: number, _half: number) => {},
  /** Every scene's figure as it stands at its middle, for the pull-back. */
  figures: (): Pt[][] => [],
};

/** A sigil at (x, y) px, drawn up to q of its length, in one stroke. */
export function sigil(g: CanvasRenderingContext2D, pts: Pt[], x: number, y: number, half: number, q = 1, color = INK.bone, a = 1) {
  if (q <= 0 || a <= 0) return;
  let len = 0;
  const at = pts.map((p, i) => (len += i ? Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0));
  g.save();
  g.globalAlpha *= clamp(a); g.strokeStyle = color; g.lineWidth = 2.5; g.lineJoin = g.lineCap = 'round';
  g.beginPath(); g.moveTo(x + pts[0][0] * half, y - pts[0][1] * half);
  for (let i = 1; i < pts.length; i++) {
    const f = at[i] <= len * q ? 1 : (len * q - at[i - 1]) / (at[i] - at[i - 1]);
    g.lineTo(x + (pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f) * half, y - (pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f) * half);
    if (f < 1) break;
  }
  g.stroke(); g.restore();
}

/** A stroke of furniture through points in U. */
export function path(g: CanvasRenderingContext2D, pts: Pt[], color = INK.dim, w = 1.5, a = 1) {
  if (a <= 0) return;
  g.save(); g.globalAlpha *= clamp(a); g.strokeStyle = color; g.lineWidth = w; g.lineJoin = g.lineCap = 'round';
  g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)))); g.stroke(); g.restore();
}

/**
 * A scene's own state, card by card: at[i] is where it stands when the
 * scene's card i is at rest, at[n] where it ends. Scroll sets where it is
 * going and `rate` (a second) how fast it gets there, so a card the reader
 * lands on plays its part and comes to rest finished.
 */
export class Ease {
  /** True while the pull-back asks every scene for its finished figure. */
  static whole = false;
  v: number;
  constructor(private at: number[], private rate: number, private from = at[0]) { this.v = from; }
  private aim(p: number) {
    const n = this.at.length - 1, x = clamp(p) * n, i = Math.min(n - 1, Math.floor(x + 1e-6));
    return this.at[i] + (this.at[i + 1] - this.at[i]) * (x - i);
  }
  get(m: Moment) {
    if (Ease.whole) return this.aim(m.p);
    if (!m.active && m.p < 0.5) this.v = RM ? this.aim(m.p) : this.from;
    return this.v;
  }
  step(m: Moment) {
    const to = this.aim(m.p), d = (m.rest < 0.18 ? 3 : 1) * this.rate * m.dt;
    this.v = RM ? to : this.v + clamp(to - this.v, -d, d);
  }
}
/** The scene's card at or just past its rest (0 for its first), and the seconds since the reader got there. */
export class Card {
  i = -1;
  t = 0;
  constructor(private n: number) {}
  step(m: Moment) {
    const i = Math.min(this.n - 1, Math.floor(m.p * this.n + 0.12));
    if (i !== this.i || m.since < m.dt * 1.5) { this.i = i; this.t = RM ? 99 : 0; return true; }
    this.t += m.dt;
    return false;
  }
}

/* ---- Small things every act reaches for ------------------------------------- */

export const SOFT = '#9AA1AE';
export const commas = (n: number) => n.toLocaleString('en-US');
export const wall = () => performance.now() / 1000;
export const arc = (r: number, a: number, b: number, n = 96, x0 = 0, y0 = 0): Pt[] => Array.from({ length: n + 1 }, (_, i) => { const t = mix(a, b, i / n); return [x0 + r * Math.cos(t), y0 + r * Math.sin(t)] as Pt; });
/** Sideways room in U, less a margin in px. */
export const wide = (px = 24) => (V.W - 2 * px) / V.U;

/** A track with a handle: a dial by touch, mouse or keys, and played by the scene until the reader takes it. */
export class Slide {
  q: number;
  mine = false;
  constructor(private box: () => { x0: number; x1: number; y: number }, private fine: number, private home: number) { this.q = home; }
  /** Left alone it moves toward `to`, `rate` of the track a second. */
  step(m: Moment, to: number, rate = 0.3) { if (!this.mine) this.q = RM ? to : this.q + clamp(to - this.q, -rate * m.dt, rate * m.dt); }
  key(dir: number) { this.mine = true; this.q = clamp(this.q + dir * this.fine); }
  grip = (): [number, number, number, number] => { const { x0, x1, y } = this.box(); return [X(x0) - 24, Y(y) - 24, (x1 - x0) * V.U + 48, 48]; };
  drag = (phase: 'down' | 'move' | 'up', x: number) => { if (phase === 'up') return; const { x0, x1 } = this.box(); this.mine = true; this.q = clamp((x - X(x0)) / ((x1 - x0) * V.U)); };
  free(back = true) { this.mine = false; if (back) this.q = this.home; }
  draw(g: CanvasRenderingContext2D, ends: [string, string], on = true, color = INK.bone) {
    const { x0, x1, y } = this.box(), py = Y(y);
    rule(g, X(x0), py, X(x1), py, INK.dim, 2);
    /* Under the track; beside it on a phone, where a god's plate stands below. */
    const [out, down] = V.phone ? [14, 0] : [0, 21];
    if (ends[0]) text(g, ends[0], X(x0) - out, py + down, { align: V.phone ? 'right' : 'left', color: SOFT });
    if (ends[1]) text(g, ends[1], X(x1) + out, py + down, { align: V.phone ? 'left' : 'right', color: SOFT });
    spot(g, X(mix(x0, x1, this.q)), py, on ? 11 : 7, color);
  }
}

/** A sheet of dust: drawn once, kept, and drawn again only when its key or the stage changes. */
export class Sheet {
  private c = document.createElement('canvas');
  private g = this.c.getContext('2d')!;
  private key = '';
  /** Paints when the key is new. `add` keeps what is there and paints on. */
  paint(key: string, draw: (g: CanvasRenderingContext2D) => void, add = false) {
    const w = Math.round(V.W * V.dpr), h = Math.round(V.H * V.dpr), sized = this.c.width === w && this.c.height === h;
    if (key === this.key && sized) return;
    if (!sized) { this.c.width = w; this.c.height = h; }
    this.key = key;
    this.g.setTransform(V.dpr, 0, 0, V.dpr, 0, 0);
    if (!add) this.g.clearRect(0, 0, V.W, V.H);
    this.g.save(); draw(this.g); this.g.restore();
  }
  get size() { return `${V.W}x${V.H}x${V.dpr}`; }
  show(g: CanvasRenderingContext2D, a = 1) { if (a <= 0 || !this.key) return; g.save(); g.globalAlpha *= a; g.drawImage(this.c, 0, 0, V.W, V.H); g.restore(); }
}
/** Dust: small squares, all of one ink. */
export function dust(g: CanvasRenderingContext2D, pts: Pt[], color = INK.bone, a = 0.55, size = 1.5) {
  g.save(); g.globalAlpha *= a; g.fillStyle = color;
  for (const [x, y] of pts) g.fillRect(X(x) - size / 2, Y(y) - size / 2, size, size);
  g.restore();
}
