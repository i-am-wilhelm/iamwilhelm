/**
 * Mimics & Mythmakers: what every part of the water column needs to know.
 * The page's own script still owns the depth (the readout, the gauge, the
 * ink); each frame the mount reads it and hands one stage to the parts.
 *
 * A drawing is tied to its line of copy by name: `mark()` finds the phrase
 * once, `measure()` notes where it lies in the page, and `reach()` is the
 * kit's reach worked from that note, so a frame never asks for layout.
 */
import { TAU, clamp01, phrase, rpos } from '../kit';

export const INK = '13,26,32';
export const PALE = '232,239,241';
export const BIO = '127,208,255';
export const DAWN = '226,176,98';

export type Pt = [number, number];
export type Box = { x: number; y: number; w: number; h: number };
export type Stage = {
  c: CanvasRenderingContext2D; W: number; H: number;
  /** Seconds, and the last frame's share of one. Time stands still under reduced motion. */
  t: number; dt: number;
  sy: number;
  /** True when the margins are too narrow to stage anything beside the column. */
  phone: boolean;
  colL: number; colR: number;
  depth: number; up: boolean; still: boolean;
  /** Where the pointer last was, in the viewport. */
  ptr: Pt;
  /** The diver's lamp: where its pool of light falls. */
  lamp: { x: number; y: number; r: number; a: number };
  /** Set by a part that has drawn behind the words this frame, so the mount knows there is something to thin. */
  drew: boolean;
  /** The rows of the screen a part drew behind the words in, when that is less than all of them. */
  band: [number, number] | null;
  /** The reader's own lights. */
  taps: { x: number; y: number; age: number; gold: boolean }[];
};

type Anchor = { src: Range | Element | null; top: number; h: number; left: number; w: number; shown: boolean };
const anchors = new Map<string, Anchor>();
const blank = (src: Range | Element | null): Anchor => ({ src, top: 0, h: 0, left: 0, w: 0, shown: false });

/** Tie a name to a phrase of the copy. */
export function mark(name: string, words: string) { anchors.set(name, blank(phrase(document.querySelector('main'), words))); }
/** Tie a name to an element: a plate, a section, a bumper. */
export function markEl(name: string, sel: string) { anchors.set(name, blank(document.querySelector(sel))); }
/** A plate set in the column, named by its `data-sea`. */
export function plate(name: string) { markEl(name, `[data-sea="${name}"]`); }

export function measure() {
  const y = window.scrollY;
  anchors.forEach((a) => {
    if (!a.src) return;
    const r = a.src.getBoundingClientRect();
    a.top = r.top + y; a.h = r.height; a.left = r.left; a.w = r.width; a.shown = r.width > 0 || r.height > 0;
  });
}

/** Where a line is on the screen, top edge. Far below when it is not on the page. */
export function topOf(S: Stage, name: string) { const a = anchors.get(name); return a && a.shown ? a.top - S.sy : 1e9; }
/** The kit's reach: 0 while the line is still below `from` of the screen height, 1 once it has risen to `to`. */
export function reach(S: Stage, name: string, from = 0.92, to = 0.5) {
  const a = anchors.get(name);
  if (!a || !a.shown) return 0;
  return clamp01((from * S.H - (a.top - S.sy)) / ((from - to) * S.H || 1));
}
/** An element's box on the screen. */
export function boxOf(S: Stage, name: string): Box | null {
  const a = anchors.get(name);
  return a && a.shown ? { x: a.left, y: a.top - S.sy, w: a.w, h: a.h } : null;
}
/** True while a box is on screen or within `pad` screens of it. */
export function seen(S: Stage, b: Box | null, pad = 0.15): b is Box { return !!b && b.y + b.h > -pad * S.H && b.y < S.H * (1 + pad); }

/**
 * Where a drawing stands. Wherever its plate has room (a phone, or a plate
 * kept open on a desk) it stands inside the plate. On a desk with the plate
 * folded away it stands in the margin beside its line, `side` -1 left, 1 right.
 */
export function spot(S: Stage, plateName: string, lineName: string, side: number, h: number, dy = 0): Box | null {
  const p = anchors.get(plateName);
  if (p && p.shown && p.h > 40) return { x: 0, y: p.top - S.sy, w: S.W, h: p.h };
  const a = anchors.get(lineName);
  if (!a || !a.shown || S.phone) return null;
  const w = Math.min(S.colL - 60, 430);
  const x = side < 0 ? (S.colL - w) / 2 : S.colR + (S.W - S.colR - w) / 2 - 8;
  return { x, y: a.top - S.sy - h / 2 + dy, w, h };
}

/** How much of the reader's light, or the diver's, falls on a point: 0 to 1. */
export function light(S: Stage, x: number, y: number) {
  let v = 0;
  for (const tp of S.taps) {
    const d = Math.hypot(x - tp.x, y - tp.y) / 380, k = Math.max(0, 1 - tp.age / 4.2);
    if (d < 1) v += (1 - d) * (1 - d) * Math.min(1, k * 1.6);
  }
  if (S.lamp.a > 0) {
    const d = Math.hypot(x - S.lamp.x, y - S.lamp.y) / (S.lamp.r || 1);
    if (d < 1) v += (1 - d) * S.lamp.a;
  }
  return clamp01(v);
}

/* ------------------------------------------------------------------ */
/* the brush: mass and edge                                            */
/* ------------------------------------------------------------------ */

export const col = (rgb: string, a: number) => 'rgba(' + rgb + ',' + clamp01(a).toFixed(3) + ')';

/** A smooth path through points (Catmull-Rom laid as beziers), closed or open. */
export function curve(pts: Pt[], closed = true, tension = 1 / 6): Path2D {
  const p = new Path2D(), n = pts.length;
  if (n < 2) return p;
  const g = (i: number) => (closed ? pts[((i % n) + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  p.moveTo(pts[0][0], pts[0][1]);
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const a = g(i - 1), b = g(i), d = g(i + 1), e = g(i + 2);
    p.bezierCurveTo(b[0] + (d[0] - a[0]) * tension, b[1] + (d[1] - a[1]) * tension, d[0] - (e[0] - b[0]) * tension, d[1] - (e[1] - b[1]) * tension, d[0], d[1]);
  }
  if (closed) p.closePath();
  return p;
}
/** A straight-sided path. */
export function poly(pts: Pt[], closed = true): Path2D {
  const p = new Path2D();
  pts.forEach((q, i) => (i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])));
  if (closed) p.closePath();
  return p;
}
/** A limb: two joints and the thickness at each. */
export function limb(x1: number, y1: number, r1: number, x2: number, y2: number, r2: number): Path2D {
  const p = new Path2D(), a = Math.atan2(y2 - y1, x2 - x1);
  p.arc(x1, y1, rpos(r1), a + Math.PI / 2, a - Math.PI / 2);
  p.arc(x2, y2, rpos(r2), a - Math.PI / 2, a + Math.PI / 2);
  p.closePath();
  return p;
}
export function disc(c: CanvasRenderingContext2D, x: number, y: number, r: number, fill: string) {
  c.beginPath(); c.arc(x, y, rpos(r), 0, TAU); c.fillStyle = fill; c.fill();
}
export function oval(c: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, rot = 0) {
  c.beginPath(); c.ellipse(x, y, rpos(rx), rpos(ry), rot, 0, TAU);
}
/** A soft round light drawn as one gradient-filled disc (cheaper than a rect on a big canvas). */
export function glow(c: CanvasRenderingContext2D, x: number, y: number, r: number, rgb: string, a: number) {
  r = rpos(r);
  if (r <= 0 || a <= 0.004) return;
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, col(rgb, a)); g.addColorStop(0.4, col(rgb, a * 0.38)); g.addColorStop(1, col(rgb, 0));
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
}
export function lin(c: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, stops: [number, string][]) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const [k, v] of stops) g.addColorStop(clamp01(k), v);
  return g;
}
/** Fill a mass and stroke its lit edge. */
export function mass(c: CanvasRenderingContext2D, p: Path2D, fill: string | CanvasGradient, edge = '', w = 1) {
  c.fillStyle = fill; c.fill(p);
  if (edge) { c.strokeStyle = edge; c.lineWidth = w; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(p); }
}
export function strokeP(c: CanvasRenderingContext2D, p: Path2D, style: string, w = 1) {
  c.strokeStyle = style; c.lineWidth = w; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(p);
}

/**
 * A body that bends. Points are given along the animal (s, 0 at the snout
 * to 1 at the root of the tail) and across it (v, in body lengths, up is
 * negative); `bend(s)` is how far the midline is carried off straight, in
 * body lengths. The snout is at the origin and the animal looks left.
 */
export function spine(len: number, bend: (s: number) => number) {
  return (s: number, v: number): Pt => {
    const y = bend(s) * len, a = Math.atan2((bend(s + 0.02) - bend(s - 0.02)) * len, 0.04 * len);
    return [s * len - Math.sin(a) * v * len, y + Math.cos(a) * v * len];
  };
}
/** The outline of a bending body from its back line and its belly line. */
export function hull(at: (s: number, v: number) => Pt, back: Pt[], belly: Pt[]): Path2D {
  const pts: Pt[] = back.map(([s, v]) => at(s, v));
  for (let i = belly.length - 1; i >= 0; i--) pts.push(at(belly[i][0], belly[i][1]));
  return curve(pts, true);
}

/** How much of a thing at x shows when it passes behind the words: whole in open water, thinned across the column. */
export function thin(S: Stage, x: number) {
  if (S.phone) return 0.28;
  return 1 - 0.66 * clamp01(Math.min(x - S.colL + 70, S.colR + 70 - x) / 70);
}
