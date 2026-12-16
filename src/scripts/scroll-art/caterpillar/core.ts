/**
 * The Caterpillar Builds Its Own Unbecoming: what every scene shares.
 *
 * One fixed canvas (#cbu-stage). `S` holds the frame of the moment (size,
 * phone or desktop, the global alpha GA that crossfades the scenes at the
 * section edges, night or day); `P` is the palette in force, night (the
 * reference look) or day, read from html[data-cbu] every frame. Every
 * colour a scene draws comes from `P`: the review page's hard-coded #fff,
 * #eceae4, #0a0a0b, #151517 and #d8d6d0 are WHITE, INK, BG, SLAB and HEAD.
 *
 * Gold is the piece's only hue until beat 7 of The Discs. It breathes at
 * one rate everywhere (`pulse`), and only night mode blooms (`bloom`).
 * Every oscillation on the stage is a sine of the clock computed here or in
 * a scene; nothing on the stage uses CSS keyframes.
 */
export const cv = document.getElementById('cbu-stage') as HTMLCanvasElement;
export const ctx = cv.getContext('2d') as CanvasRenderingContext2D;
export const TAU = Math.PI * 2;
export const RM = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** TOP: on a phone, where the stage starts, just under the fixed movement label. */
export const S = { W: 0, H: 0, DPR: 1, mobile: false, GA: 1, night: true, TOP: 0 };

export const clamp = (x: number, a: number, b: number) => (x < a ? a : x > b ? b : x);
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
/** Smoothstep: 0 below a, 1 above c. The spec writes ss(a, c) for ss(a, c, b). */
export const ss = (a: number, c: number, x: number) => {
  const u = clamp((x - a) / (c - a), 0, 1);
  return u * u * (3 - 2 * u);
};
export const frac = (x: number) => x - Math.floor(x);
export function hash(i: number) {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}
export function mulberry(s: number) {
  return function () {
    s |= 0;
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---- The palette ---------------------------------------------------- */

export interface Pal {
  BG: string; INK: string; DIM: string; FAINT: string; WHITE: string;
  GOLD: string; GOLD_DEEP: string; GOLD_LIGHT: string; PAPER: string; MECONIUM: string;
  /** The dark body segments and the soft new shell (#151517 at night). */
  SLAB: string;
  /** The caterpillar's head (#d8d6d0 at night). */
  HEAD: string;
  /** The lighthouse and the monastery's warm white light (#ece6d6 at night). */
  WARM: string;
}
export const NIGHT: Pal = {
  BG: '#0a0a0b', INK: '#eceae4', DIM: '#a3a19a', FAINT: '#62615c', WHITE: '#ffffff',
  GOLD: '#e8b82c', GOLD_DEEP: '#d4a01e', GOLD_LIGHT: '#f6ce54', PAPER: '#e9e4d6', MECONIUM: '#a8322a',
  SLAB: '#151517', HEAD: '#d8d6d0', WARM: '#ece6d6',
};
/* Day: the spec's values; SLAB, HEAD and WARM are this build's proposals (the day palette is an open call). */
export const DAY: Pal = {
  BG: '#f2efe7', INK: '#141416', DIM: '#5c5a55', FAINT: '#a9a69e', WHITE: '#141416',
  GOLD: '#9a6f08', GOLD_DEEP: '#7d5a06', GOLD_LIGHT: '#b8860b', PAPER: '#fbf9f3', MECONIUM: '#a8322a',
  SLAB: '#e3dfd4', HEAD: '#35342f', WARM: '#6e624a',
};
export let P: Pal = NIGHT;

const rgbCache = new Map<string, string>();
/** "r,g,b" for a #rrggbb colour. */
export function rgb(hex: string) {
  let v = rgbCache.get(hex);
  if (!v) {
    const n = parseInt(hex.slice(1), 16);
    v = `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
    rgbCache.set(hex, v);
  }
  return v;
}
export const rgba = (hex: string, a: number) => `rgba(${rgb(hex)},${clamp(a, 0, 1).toFixed(3)})`;
export function hexMix(a: string, b: string, u: number) {
  const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16);
  const r = Math.round(lerp((x >> 16) & 255, (y >> 16) & 255, u)), g = Math.round(lerp((x >> 8) & 255, (y >> 8) & 255, u)), bl = Math.round(lerp(x & 255, y & 255, u));
  return `rgb(${r},${g},${bl})`;
}

/** Read night or day from the page (html[data-cbu], set before the first paint and on a change). */
export function readMode() {
  S.night = document.documentElement.getAttribute('data-cbu') !== 'day';
  P = S.night ? NIGHT : DAY;
}

/** Bloom: night only. */
export function bloom(blur: number, color: string) {
  if (!S.night || blur <= 0) return;
  ctx.shadowBlur = blur;
  ctx.shadowColor = color;
}
export function unbloom() {
  ctx.shadowBlur = 0;
  ctx.shadowColor = 'transparent';
}

/** The one gold pulse, on glow alpha. */
export const pulse = (t: number) => 0.85 + 0.15 * Math.sin((TAU * t) / 4.5);

/* ---- Drawing -------------------------------------------------------- */

/** Alpha, under the scene's crossfade. */
export function al(a: number) {
  ctx.globalAlpha = clamp(a * S.GA, 0, 1);
}
export const LP = () => (S.mobile ? 10 : 12);
export const MONO = '"IBM Plex Mono",ui-monospace,Menlo,monospace';
export function txt(s: string, x: number, y: number, a: number, align: CanvasTextAlign = 'center', px?: number, color?: string) {
  if (a <= 0.003) return;
  ctx.font = `600 ${px || LP()}px ${MONO}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color || P.INK;
  al(a);
  ctx.fillText(s, x, y);
}
export function line(x1: number, y1: number, x2: number, y2: number) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}
export function dot(x: number, y: number, r: number) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
}
export function repeatText(s: string, span: number, px: number) {
  ctx.font = `600 ${px}px ${MONO}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const w = ctx.measureText(s).width, n = Math.max(1, Math.floor(span / w));
  let x = (-n * w) / 2;
  for (let i = 0; i < n; i++) {
    ctx.fillText(s, x, 0);
    x += w;
  }
}

export interface Frame { cx: number; cy: number; R: number }
/** The graphic frame: the right 58% on a desktop, the top 47% on a phone. */
export function frame(full?: boolean): Frame {
  const { W, H } = S;
  if (full) return { cx: W / 2, cy: H / 2, R: Math.min(W, H) * 0.42 };
  if (S.mobile) {
    // the stage is the top 47%, less the strip the back button and movement label hold
    const u = H * 0.47 - S.TOP;
    return { cx: W / 2, cy: S.TOP + u * 0.52, R: Math.min(W * 0.44, u * 0.42) };
  }
  const x0 = W * 0.42, w = W * 0.58 - 40;
  return { cx: x0 + w / 2, cy: H / 2, R: Math.min(w, H) * 0.36 };
}

/* ---- Time ----------------------------------------------------------- */

/** The frame count, advanced by the loop (mount.ts). */
export const clock = { frame: 0 };
const since = new Map<string, { t0: number; f: number }>();
/**
 * Seconds since `on` last became true (scene clock), or -1 while it is
 * false. Scrolling back above the beat that sets it resets it, and so does
 * leaving the scene (a timer not asked for on the last frame starts again),
 * so the event plays again. Under reduced motion an event is already over:
 * a large number comes back, and the scene draws its end state.
 */
export function timer(key: string, on: boolean, t: number) {
  const r = since.get(key);
  if (!on) {
    since.delete(key);
    return -1;
  }
  if (!r || r.f < clock.frame - 1) since.set(key, { t0: t, f: clock.frame });
  else r.f = clock.frame;
  return RM ? 1e4 : t - (since.get(key) as { t0: number }).t0;
}
/** A triangle wave of period 1, from -1 to 1. */
export const tri = (u: number) => 1 - 4 * Math.abs(frac(u + 0.25) - 0.5);

/** A soft dot or ring, pre-drawn once per colour and size, for the particle fields. */
const sprites = new Map<string, HTMLCanvasElement>();
export function sprite(color: string, r: number, ring = false) {
  const key = color + r + ring + S.DPR;
  let c = sprites.get(key);
  if (!c) {
    c = document.createElement('canvas');
    const n = Math.ceil((r + 1.5) * 2 * S.DPR);
    c.width = c.height = n;
    const g = c.getContext('2d') as CanvasRenderingContext2D;
    g.scale(S.DPR, S.DPR);
    g.beginPath();
    g.arc(n / S.DPR / 2, n / S.DPR / 2, r, 0, TAU);
    if (ring) {
      g.strokeStyle = color;
      g.lineWidth = 1;
      g.stroke();
    } else {
      g.fillStyle = color;
      g.fill();
    }
    sprites.set(key, c);
  }
  return c;
}

/** Relative luminance of a #rrggbb colour, 0 to 1. */
export function lum(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const ch = (v: number) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * ch((n >> 16) & 255) + 0.7152 * ch((n >> 8) & 255) + 0.0722 * ch(n & 255);
}
