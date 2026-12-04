/**
 * Before and Behind: the two-faced head, as a carved thing.
 *
 * The page's own script draws the head as one outline in SVG (hero, Fig. I,
 * the coin). This is the same outline for a canvas, with what the outline
 * alone cannot carry: a volume lit dusk blue from the west and dawn gold
 * from the east, engraver's contour lines, hair and beard, a beaded border
 * like a coin's, and a line of sight from each face.
 *
 * Everything here is drawn in the head's own units (the skull is one unit
 * tall above the centre and one below); `px` is one CSS pixel in those
 * units, so line weights hold at any size.
 */
import { TAU, clamp01, halo, hash, line, seg, trace } from '../kit';
import type { Line } from '../kit';

export const INK = '236,229,214', EOS = '233,180,92', HES = '147,166,220', BRONZE = '176,122,67', EMBER = '226,104,58', THORN = '132,150,98', PETAL = '244,239,226';
export const rgba = (rgb: string, a: number) => 'rgba(' + rgb + ',' + clamp01(a).toFixed(3) + ')';

export type Pt = [number, number];
/* the right-hand profile, crown to neck; the same points the page's SVG uses */
export const BEARD: Pt[] = [[0, -1], [.2, -.99], [.4, -.92], [.55, -.8], [.63, -.64], [.67, -.48], [.7, -.36], [.67, -.29], [.73, -.16], [.81, -.03], [.72, .03], [.7, .08], [.74, .13], [.69, .17], [.73, .22], [.69, .28], [.74, .38], [.76, .52], [.68, .66], [.52, .72], [.4, .64], [.36, .78], [.4, .92], [.46, 1]];
export const YOUNG: Pt[] = [[0, -1], [.2, -.99], [.4, -.92], [.55, -.8], [.63, -.64], [.67, -.48], [.7, -.36], [.67, -.29], [.73, -.16], [.81, -.03], [.72, .03], [.7, .08], [.74, .13], [.69, .17], [.73, .22], [.68, .28], [.71, .37], [.64, .46], [.48, .5], [.38, .56], [.34, .7], [.35, .82], [.39, .92], [.45, 1]];

export function ring(R: Pt[] = BEARD, L: Pt[] = BEARD): Pt[] {
  const pts = R.slice();
  pts.push([.23, 1], [0, 1], [-.23, 1]);
  for (let i = L.length - 1; i > 0; i--) pts.push([-L[i][0], L[i][1]]);
  return pts;
}
/** t = 0 is the ball, t = 1 the settled head. */
export function morph(pts: Pt[], t: number, rad = 0.92): Pt[] {
  return pts.map((p) => { const a = Math.atan2(p[1], p[0]); return [(1 - t) * rad * Math.cos(a) + t * p[0], (1 - t) * rad * Math.sin(a) + t * p[1]] as Pt; });
}

/** Lay the closed outline into the current path. The two neck corners sharpen as the head settles. */
export function outline(c: CanvasRenderingContext2D, pts: Pt[], t = 1, nR = BEARD.length) {
  const n = pts.length, k = 6, sh = Math.max(0, (t - 0.85) / 0.15), ca = nR - 1, cb = nR + 3;
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    const j = (i + 1) % n, c1 = i === ca || i === cb ? sh : 0, c2 = j === ca || j === cb ? sh : 0;
    c.bezierCurveTo(p1[0] + (1 - c1) * (p2[0] - p0[0]) / k, p1[1] + (1 - c1) * (p2[1] - p0[1]) / k, p2[0] - (1 - c2) * (p3[0] - p1[0]) / k, p2[1] - (1 - c2) * (p3[1] - p1[1]) / k, p2[0], p2[1]);
  }
  c.closePath();
}

/** One half of the head, cut straight down the seam: `s` is +1 for the face that looks east. */
export function half(c: CanvasRenderingContext2D, s: number, R: Pt[] = BEARD) {
  const n = R.length, k = 6;
  c.moveTo(0, -1);
  for (let i = 0; i < n - 1; i++) {
    const p0 = R[Math.max(0, i - 1)], p1 = R[i], p2 = R[i + 1], p3 = R[Math.min(n - 1, i + 2)];
    c.bezierCurveTo(s * (p1[0] + (p2[0] - p0[0]) / k), p1[1] + (p2[1] - p0[1]) / k, s * (p2[0] - (p3[0] - p1[0]) / k), p2[1] - (p3[1] - p1[1]) / k, s * p2[0], p2[1]);
  }
  c.lineTo(0, 1); c.closePath();
}

function ink(c: CanvasRenderingContext2D, ln: Line, p: number, rgb: string, w: number, a: number) {
  if (p <= 0 || a <= 0.003) return;
  c.beginPath(); trace(c, ln, p);
  c.strokeStyle = rgba(rgb, a); c.lineWidth = w; c.lineCap = 'round'; c.stroke();
}

/** The features of one face, cut into the surface: contour hatching, the eye, hair, and the beard if it has one. */
export function face(c: CanvasRenderingContext2D, s: number, o: { p?: number; a?: number; time?: number; px: number; beard?: boolean; rgb?: string }) {
  const p = o.p ?? 1, a = o.a ?? 1, px = o.px, time = o.time ?? 0, rgb = o.rgb ?? (s < 0 ? HES : EOS);
  if (a <= 0.003) return;
  /* contour lines, the way an engraver turns a cheek: each bows toward the profile */
  for (let j = 0; j < 9; j++) {
    const x0 = s * (0.07 + j * 0.052), bow = s * (0.12 + j * 0.082);
    const ln = line().M(x0 * 0.8, -0.9 + j * 0.034).Q(bow, -0.2, x0, (o.beard === false ? 0.42 : 0.62) - j * 0.05, 18);
    ink(c, ln, clamp01(p * 1.5 - j * 0.06), rgb, px * 0.9, a * (0.1 + j * 0.022));
  }
  /* hair: short curls in rows under the crown */
  for (let i = 0; i < 26; i++) {
    const u = hash(i * 3.1 + 2), v = hash(i * 5.7 + 9);
    const x = s * (0.04 + u * 0.5), y = -0.93 + v * 0.26 + Math.abs(x) * 0.34, a0 = hash(i + 40) * TAU;
    const hp = clamp01(p * 2 - 0.3 - u * 0.5);
    if (hp <= 0) continue;
    c.beginPath(); c.arc(x, y, 0.034 + hash(i + 7) * 0.02, a0, a0 + 4.2 * hp);
    c.strokeStyle = rgba(rgb, a * 0.42); c.lineWidth = px; c.stroke();
  }
  /* beard: strands that fall from the jaw and curl under */
  if (o.beard !== false) for (let i = 0; i < 8; i++) {
    const x = s * (0.36 + i * 0.045), sway = s * 0.03 * Math.sin(time * 0.6 + i);
    const ln = line().M(x, 0.3 + (i % 2) * 0.03).C(x + s * 0.05, 0.42, x - s * 0.03 + sway, 0.52, x + s * 0.02, 0.66 - Math.abs(i - 4) * 0.012, 14);
    ink(c, ln, clamp01(p * 1.6 - 0.5 - i * 0.03), rgb, px * 1.1, a * 0.4);
  }
  /* the eye catches the light it looks at */
  const g = clamp01(p * 2 - 1) * a;
  if (g > 0) {
    const tw = 0.75 + 0.25 * Math.sin(time * 1.3 + (s < 0 ? 1.7 : 0));
    halo(c, s * 0.55, -0.3, 0.2, rgb, 0.4 * g * tw);
    c.beginPath(); c.arc(s * 0.555, -0.3, 0.022, 0, TAU); c.fillStyle = rgba(INK, 0.95 * g); c.fill();
  }
}

/**
 * The head as a lit volume: west side blue, east side gold, dark where the
 * two lights fail to meet. `t` morphs it from the ball; the features arrive
 * only once it has settled.
 */
export function sculpt(c: CanvasRenderingContext2D, o: { t?: number; p?: number; time?: number; a?: number; R?: Pt[]; L?: Pt[]; px: number }) {
  const t = o.t ?? 1, p = o.p ?? 1, a = o.a ?? 1, R = o.R ?? BEARD, L = o.L ?? BEARD;
  if (a <= 0.003) return;
  const pts = morph(ring(R, L), t);
  c.save();
  c.beginPath(); outline(c, pts, t); c.clip();
  const g = c.createLinearGradient(-0.86, 0, 0.86, 0);
  g.addColorStop(0, rgba(HES, 0.5 * a)); g.addColorStop(0.3, rgba(HES, 0.13 * a)); g.addColorStop(0.5, 'rgba(6,5,9,' + (0.6 * a).toFixed(3) + ')');
  g.addColorStop(0.7, rgba(EOS, 0.14 * a)); g.addColorStop(1, rgba(EOS, 0.54 * a));
  c.fillStyle = g; c.fillRect(-1, -1.05, 2, 2.1);
  halo(c, -0.62, -0.2, 0.5, HES, 0.2 * a); halo(c, 0.62, -0.2, 0.5, EOS, 0.24 * a);
  const m = seg(t, 0.8, 1) * a;
  if (m > 0) {
    face(c, -1, { p, a: m, time: o.time, px: o.px, beard: L === BEARD });
    face(c, 1, { p, a: m, time: o.time, px: o.px, beard: R === BEARD });
  }
  c.restore();
}

/** A line of sight from one face: a cone of its own light, with dust carried out along it. */
export function beam(c: CanvasRenderingContext2D, s: number, time: number, a: number, far = 1.6) {
  if (a <= 0.003) return;
  const rgb = s < 0 ? HES : EOS, x0 = s * 0.84, x1 = s * far, sp = 0.34 + 0.03 * Math.sin(time * 0.5 + s);
  const g = c.createLinearGradient(x0, 0, x1, 0);
  g.addColorStop(0, rgba(rgb, 0.34 * a)); g.addColorStop(1, rgba(rgb, 0));
  c.beginPath(); c.moveTo(x0, -0.3); c.lineTo(x1, -0.3 - sp); c.lineTo(x1, -0.3 + sp); c.closePath();
  c.fillStyle = g; c.fill();
  for (let i = 0; i < 12; i++) {
    const u = (hash(i * 2.3 + (s < 0 ? 5 : 0)) + time * 0.07 * (0.5 + hash(i + 9))) % 1;
    const x = s * (0.88 + u * (far - 0.92)), y = -0.3 + (hash(i + 3) - 0.5) * u * sp * 1.7;
    c.beginPath(); c.arc(x, y, 0.009 + hash(i + 1) * 0.008, 0, TAU);
    c.fillStyle = rgba(rgb, (1 - u) * Math.min(1, u * 6) * 0.9 * a); c.fill();
  }
}
export function beams(c: CanvasRenderingContext2D, time: number, a: number, far = 1.6) { beam(c, -1, time, a, far); beam(c, 1, time, a, far); }

/** A beaded border, as on a struck coin, with one bead of light going round each way. */
export function beads(c: CanvasRenderingContext2D, time: number, a: number, rad = 1.03, n = 72) {
  if (a <= 0.003) return;
  for (let i = 0; i < n; i++) {
    const th = (i / n) * TAU, x = Math.cos(th) * rad, y = Math.sin(th) * rad, rgb = x < 0 ? HES : EOS;
    const run = Math.pow(Math.max(0, Math.cos(th - time * (x < 0 ? -0.5 : 0.5) + (x < 0 ? Math.PI : 0))), 10);
    c.beginPath(); c.arc(x, y, 0.011 + run * 0.008, 0, TAU);
    c.fillStyle = rgba(rgb, a * (0.2 + 0.7 * run)); c.fill();
  }
}
