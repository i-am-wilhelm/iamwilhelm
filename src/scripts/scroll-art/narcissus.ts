/**
 * Scroll art: a narcissus. Six tepals, each with a midrib, behind a trumpet
 * corona with a frilled rim; a neck that nods the head forward off the top
 * of the stem, with its papery spathe; and strap leaves from the base.
 * Drawn in lines, luminous, with a breath of fill so the head reads on a
 * dark page. The Pretty Toy and The Unseen One both grow it.
 */
import { TAU, clamp01, hash, halo, line, rpos, seg, stroke } from './kit';
import type { Line } from './kit';

export type NarcissusInk = { tepal: string; cup: string; throat: string; green: string };
export const POET: NarcissusInk = { tepal: '241,232,194', cup: '227,154,60', throat: '140,78,20', green: '138,170,126' };

export type HeadOpts = {
  /** Which way the flower faces, in radians: 0 is toward the viewer's right, -PI/2 is up. */
  face?: number;
  /** How far the head is turned away from the viewer, 0 (full face) to 1 (side on). */
  turn?: number;
  a?: number; p?: number; ink?: NarcissusInk; w?: number; seed?: number;
  /** 0..1, fills the tepals faintly so the head holds together at a distance. */
  body?: number;
};

/** The head alone, centred on (x, y), tepals reaching `r`. */
export function narcissusHead(c: CanvasRenderingContext2D, x: number, y: number, r: number, o: HeadOpts = {}) {
  const a = clamp01(o.a ?? 1), p = clamp01(o.p ?? 1), ink = o.ink ?? POET;
  r = rpos(r);
  if (a <= 0.003 || p <= 0 || r <= 0.5) return;
  const w = o.w ?? Math.max(0.8, Math.min(1.6, r / 26));
  const turn = clamp01(o.turn ?? 0.25), squash = 1 - turn * 0.62;
  const seed = o.seed ?? 0;
  c.save();
  c.translate(x, y); c.rotate((o.face ?? -Math.PI / 2) + Math.PI / 2);
  /* local frame: the flower looks up the page (-y); `squash` foreshortens it */

  /* six tepals in two whorls of three, the back three first */
  const tp = seg(p, 0, 0.6);
  for (let k = 0; k < 6; k++) {
    const i = k < 3 ? k * 2 + 1 : (k - 3) * 2;
    const ang = (i * TAU) / 6 + (hash(seed + i) - 0.5) * 0.12;
    const len = r * (0.94 + hash(seed + i * 3) * 0.1), half = r * 0.3;
    const pi = seg(tp, k / 9, k / 9 + 0.45);
    if (pi <= 0) continue;
    c.save(); c.scale(1, squash); c.rotate(ang);
    const leaf = line()
      .M(0, -r * 0.2)
      .C(-half * 1.25, -len * 0.38, -half * 0.75, -len * 0.82, 0, -len)
      .C(half * 0.75, -len * 0.82, half * 1.25, -len * 0.38, 0, -r * 0.2);
    if ((o.body ?? 0.5) > 0 && pi > 0.5) {
      c.beginPath();
      for (let n = 0; n < leaf.x.length; n++) { if (n) c.lineTo(leaf.x[n], leaf.y[n]); else c.moveTo(leaf.x[n], leaf.y[n]); }
      c.fillStyle = 'rgba(' + ink.tepal + ',' + (0.13 * a * (o.body ?? 0.5) * seg(pi, 0.5, 1) * (k < 3 ? 0.7 : 1)).toFixed(3) + ')';
      c.fill();
    }
    stroke(c, leaf, pi, { rgb: ink.tepal, w, a: a * (k < 3 ? 0.7 : 1), glow: 0.9 });
    stroke(c, line().M(0, -r * 0.26).Q(half * 0.08, -len * 0.6, 0, -len * 0.9), seg(pi, 0.5, 1), { rgb: ink.tepal, w: w * 0.6, a: a * 0.45, glow: 0 });
    c.restore();
  }

  /* the corona: a trumpet standing out of the middle toward the viewer */
  const cp = seg(p, 0.45, 1);
  if (cp > 0) {
    const cr = r * 0.3, depth = r * (0.16 + turn * 0.5);
    /* its mouth is lifted off the tepals along the facing axis */
    const my = -depth;
    halo(c, 0, my, r * 0.9, ink.cup, 0.12 * a * cp);
    /* the two sides of the tube, base to mouth */
    stroke(c, line().M(-cr * 0.62, 0).Q(-cr * 0.7, my * 0.55, -cr, my), cp, { rgb: ink.cup, w, a: a * 0.9, glow: 0.7 });
    stroke(c, line().M(cr * 0.62, 0).Q(cr * 0.7, my * 0.55, cr, my), cp, { rgb: ink.cup, w, a: a * 0.9, glow: 0.7 });
    /* the frilled rim */
    const rim = line();
    const nRim = 40;
    for (let i = 0; i <= nRim; i++) {
      const th = (i / nRim) * TAU;
      const fr = 1 + 0.085 * Math.sin(th * 9 + seed);
      const px = Math.cos(th) * cr * fr, py = my + Math.sin(th) * cr * fr * squash * 0.72;
      if (i) rim.L(px, py); else rim.M(px, py);
    }
    c.beginPath();
    for (let n = 0; n < rim.x.length; n++) { if (n) c.lineTo(rim.x[n], rim.y[n]); else c.moveTo(rim.x[n], rim.y[n]); }
    c.fillStyle = 'rgba(' + ink.throat + ',' + (0.5 * a * cp).toFixed(3) + ')'; c.fill();
    stroke(c, rim, cp, { rgb: ink.cup, w: w * 1.15, a, glow: 1.1 });
    /* three anthers down in the throat */
    for (let i = 0; i < 3; i++) {
      const th = (i / 3) * TAU + 0.5;
      c.beginPath(); c.arc(Math.cos(th) * cr * 0.28, my + Math.sin(th) * cr * 0.2 * squash, rpos(Math.max(0.7, r * 0.03)), 0, TAU);
      c.fillStyle = 'rgba(' + ink.tepal + ',' + (0.75 * a * seg(cp, 0.6, 1)).toFixed(3) + ')'; c.fill();
    }
  }
  c.restore();
}

export type NarcissusOpts = HeadOpts & {
  /** Stem length from the base to where the neck begins. */
  stem?: number;
  /** How far the head nods forward of the stem, 0..1. */
  nod?: number;
  /** -1 nods left, 1 nods right. */
  side?: number;
  /** Number of strap leaves, 0 to 4. */
  leaves?: number;
  /** Sway, in radians, from outside. */
  sway?: number;
  /** Draw the plant without its head (the caller draws the head itself). */
  noHead?: boolean;
};

/** The paths of one plant, in a frame where the base is the origin and up is -y. */
function plant(r: number, stem: number, nod: number, side: number, sway: number) {
  const topX = Math.sin(sway) * stem * 0.5, topY = -stem;
  /* the neck leaves the stem top and arches forward and down to the back of the head */
  const hx = topX + side * r * (0.75 + nod * 0.6), hy = topY - r * (0.55 - nod * 0.75);
  const stalk = line().M(0, 0).Q(side * -stem * 0.05 + topX * 0.3, -stem * 0.55, topX, topY);
  const neck = line().M(topX, topY).C(topX + side * r * 0.05, topY - r * 0.55, hx - side * r * 0.5, hy - r * 0.35, hx, hy);
  /* the spathe: the dry sheath the bud broke out of, at the bend */
  const sp = line().M(topX, topY - r * 0.02).C(topX - side * r * 0.3, topY - r * 0.35, topX - side * r * 0.12, topY - r * 0.75, topX + side * r * 0.1, topY - r * 0.92);
  return { stalk, neck, sp, hx, hy, topX, topY };
}

/**
 * The whole plant standing on (x, y): leaves, stem, nodding neck, spathe and
 * head. `r` is the reach of a tepal. Returns where the head sits, so a page
 * can hang a reflection or a hand on it.
 */
export function narcissus(c: CanvasRenderingContext2D, x: number, y: number, r: number, o: NarcissusOpts = {}) {
  const a = clamp01(o.a ?? 1), p = clamp01(o.p ?? 1), ink = o.ink ?? POET;
  r = rpos(r);
  const stem = o.stem ?? r * 4.2, nod = clamp01(o.nod ?? 0.5), side = (o.side ?? 1) < 0 ? -1 : 1;
  const pl = plant(r, stem, nod, side, o.sway ?? 0);
  const head = { x: x + pl.hx, y: y + pl.hy, face: side > 0 ? -Math.PI / 2 + 0.55 + nod * 0.75 : -Math.PI / 2 - 0.55 - nod * 0.75 };
  if (a <= 0.003 || p <= 0 || r <= 0.5) return head;
  const w = o.w ?? Math.max(0.8, Math.min(1.6, r / 26));
  c.save(); c.translate(x, y);

  /* strap leaves: long, narrow, each with a fold line, bending out at the tip */
  const nl = o.leaves ?? 3;
  for (let i = 0; i < nl; i++) {
    const dir = i % 2 ? 1 : -1, k = (i + 1) / (nl + 1);
    const lh = stem * (0.72 + 0.34 * hash((o.seed ?? 0) + i * 5)), bend = dir * r * (0.9 + i * 0.55);
    const lp = seg(p, 0.02 + i * 0.05, 0.42 + i * 0.05);
    const wd = r * 0.17;
    const blade: Line = line()
      .M(dir * r * 0.08 * (i + 1), 0)
      .C(dir * r * 0.1, -lh * 0.45, bend * 0.45 - wd, -lh * 0.8, bend, -lh)
      .C(bend * 0.5 + wd, -lh * 0.78, dir * r * 0.34 + wd * dir, -lh * 0.4, dir * r * 0.08 * (i + 1) + wd * dir * 1.4, 0);
    stroke(c, blade, lp, { rgb: ink.green, w, a: a * (0.6 + 0.3 * k), glow: 0.6 });
    stroke(c, line().M(dir * r * 0.14 * (i + 1), -lh * 0.04).Q(dir * r * 0.2, -lh * 0.5, bend * 0.86, -lh * 0.93), seg(lp, 0.4, 1), { rgb: ink.green, w: w * 0.6, a: a * 0.35, glow: 0 });
  }
  stroke(c, pl.stalk, seg(p, 0.05, 0.5), { rgb: ink.green, w: w * 1.3, a: a * 0.95, glow: 0.8 });
  stroke(c, pl.neck, seg(p, 0.45, 0.62), { rgb: ink.green, w: w * 1.15, a: a * 0.95, glow: 0.8 });
  stroke(c, pl.sp, seg(p, 0.5, 0.7), { rgb: ink.tepal, w: w * 0.7, a: a * 0.5, glow: 0.3 });
  c.restore();
  if (!o.noHead) narcissusHead(c, head.x, head.y, r, { ...o, a, p: seg(p, 0.5, 1), face: o.face ?? head.face, turn: o.turn ?? 0.2 + nod * 0.35, ink, w });
  return head;
}
