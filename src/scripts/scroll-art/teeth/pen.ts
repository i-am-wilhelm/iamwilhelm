/**
 * Questions Wearing Teeth: the brush. The kit's pen draws luminous line;
 * this page is mass seen by a lamp, so it adds filled bodies with a lit
 * edge on the side the light comes from, and painted layers kept on their
 * own canvases so nothing that only changes with the scroll is repainted.
 */
import type { RGB } from './env';

export const TAU = Math.PI * 2;
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const ss = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a || 1e-6)); return t * t * (3 - 2 * t); };
export const bell = (x: number, a: number, b: number, c: number, d: number) => ss(a, b, x) * (1 - ss(c, d, x));
export const mix = (p: RGB, q: RGB, t: number): RGB => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
export const rgb = (c: RGB, a = 1) => 'rgba(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ',' + clamp(a).toFixed(3) + ')';
export const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const noise = (x: number) => { const i = Math.floor(x), f = x - i; return lerp(hash(i), hash(i + 1), f * f * (3 - 2 * f)); };
export const rpos = (v: number) => (v > 0 && isFinite(v) ? v : 0);
type C2 = CanvasRenderingContext2D;
export type Pt = [number, number];

/**
 * A soft round light, added to what is there. Small ones are stamped from a
 * disc painted once per colour, so a room full of embers makes no gradients.
 */
const discs = new Map<string, HTMLCanvasElement>();
function disc(col: RGB) {
  const r = Math.round(col[0] / 6) * 6, g = Math.round(col[1] / 6) * 6, b = Math.round(col[2] / 6) * 6, key = r + ',' + g + ',' + b;
  let cv = discs.get(key); if (cv) return cv;
  if (discs.size > 160) discs.clear();
  cv = document.createElement('canvas'); cv.width = cv.height = 96;
  const c = cv.getContext('2d'); if (!c) return cv;
  const q: RGB = [r, g, b], gr = c.createRadialGradient(48, 48, 0, 48, 48, 48);
  gr.addColorStop(0, rgb(q, 1)); gr.addColorStop(0.32, rgb(q, 0.36)); gr.addColorStop(1, rgb(q, 0));
  c.fillStyle = gr; c.fillRect(0, 0, 96, 96); discs.set(key, cv); return cv;
}
export function glow(c: C2, x: number, y: number, r: number, col: RGB, a: number) {
  r = rpos(r); if (a <= 0.002 || r <= 0) return;
  if (r <= 150 && a <= 1) { const ga = c.globalAlpha; c.globalAlpha = ga * a; c.drawImage(disc(col), x - r, y - r, r * 2, r * 2); c.globalAlpha = ga; return; }
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgb(col, a)); g.addColorStop(0.32, rgb(col, a * 0.36)); g.addColorStop(1, rgb(col, 0));
  c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
}

/**
 * A painted layer on a canvas of its own, repainted only when its key
 * changes. Once it has stood unchanged for a few frames it is kept as a
 * bitmap as well, which is the cheapest thing there is to draw from.
 */
export class Layer {
  cv: HTMLCanvasElement | null = null; key = ''; box = [0, 0, 1, 1]; bmp: ImageBitmap | null = null; n = 0; skip = 0;
  ensure(key: string, box: number[], dpr: number, paint: (c: C2) => void) {
    if (this.key === key) return;
    if (!this.cv) this.cv = document.createElement('canvas');
    this.box = box;
    this.cv.width = Math.max(1, Math.round(box[2] * dpr)); this.cv.height = Math.max(1, Math.round(box[3] * dpr));
    const c = this.cv.getContext('2d'); if (!c) return;
    c.setTransform(dpr, 0, 0, dpr, -box[0] * dpr, -box[1] * dpr);
    paint(c); this.key = key; this.n = 0; this.skip = 0;
    if (this.bmp) { this.bmp.close(); this.bmp = null; }
  }
  get img(): HTMLCanvasElement | ImageBitmap | null {
    if (!this.cv || !this.key) return null;
    if (this.bmp) return this.bmp;
    if (++this.n === 4 && typeof createImageBitmap === 'function') {
      const k = this.key;
      createImageBitmap(this.cv).then((b) => { if (this.key === k && !this.bmp) this.bmp = b; else b.close(); }).catch(() => {});
    }
    return this.cv;
  }
  /** Find how much of the top of the layer is empty, so that part is never drawn. */
  solid = 1e9;
  trim() {
    const cv = this.cv, c = cv && cv.getContext('2d'); if (!cv || !c) return;
    /* and from where down it is solid right across, so nothing need be painted behind that part */
    let b = cv.height - 1;
    for (; b > 0; b -= 8) { const d = c.getImageData(0, b, cv.width, 1).data; let gap = false; for (let i = 3; i < d.length; i += 16) if (d[i] < 255) { gap = true; break; } if (gap) break; }
    this.solid = this.box[1] + ((b + 9) / cv.height) * this.box[3];
    let y = 0;
    for (; y < cv.height; y += 8) { const d = c.getImageData(0, y, cv.width, 1).data; let hit = false; for (let i = 3; i < d.length; i += 16) if (d[i]) { hit = true; break; } if (hit) break; }
    this.skip = Math.max(0, y - 8);
  }
  draw(c: C2, a = 1, dx = 0, dy = 0) {
    const im = a > 0.003 ? this.img : null; if (!im) return;
    const g = c.globalAlpha, b = this.box, sk = this.skip, k = b[3] / im.height; c.globalAlpha = g * clamp(a);
    if (sk > 0) c.drawImage(im, 0, sk, im.width, im.height - sk, b[0] + dx, b[1] + dy + sk * k, b[2], (im.height - sk) * k);
    else c.drawImage(im, b[0] + dx, b[1] + dy, b[2], b[3]);
    c.globalAlpha = g;
  }
}

/** A limb: a tapered capsule from one joint to the next. All bodies wind the same way so they join when filled as one. */
export function limb(p: Path2D, x0: number, y0: number, r0: number, x1: number, y1: number, r1: number) {
  const a = Math.atan2(y1 - y0, x1 - x0), s = Math.sin(a), c = Math.cos(a);
  p.moveTo(x0 + s * r0, y0 - c * r0); p.lineTo(x1 + s * r1, y1 - c * r1);
  p.arc(x1, y1, rpos(r1), a - Math.PI / 2, a + Math.PI / 2);
  p.lineTo(x0 - s * r0, y0 + c * r0);
  p.arc(x0, y0, rpos(r0), a + Math.PI / 2, a + Math.PI * 1.5); p.closePath();
}
function area(pts: Pt[]) { let s = 0; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; s += a[0] * b[1] - b[0] * a[1]; } return s; }
/** A straight-sided body. */
export function poly(p: Path2D, pts: Pt[]) {
  if (area(pts) < 0) pts = pts.slice().reverse();
  pts.forEach((q, i) => (i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1]))); p.closePath();
}
/** A rounded body through the given points (a closed Catmull-Rom curve). */
export function blob(p: Path2D, pts: Pt[], tension = 0.5) {
  if (area(pts) < 0) pts = pts.slice().reverse();
  const n = pts.length; if (n < 3) return;
  p.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n], k = tension / 3;
    p.bezierCurveTo(p1[0] + (p2[0] - p0[0]) * k, p1[1] + (p2[1] - p0[1]) * k, p2[0] - (p3[0] - p1[0]) * k, p2[1] - (p3[1] - p1[1]) * k, p2[0], p2[1]);
  }
  p.closePath();
}
/** An open curve through points, into a context's current path. */
export function curve(c: C2 | Path2D, pts: Pt[], tension = 0.5) {
  const n = pts.length; if (n < 2) return;
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < n - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n - 1, i + 2)], k = tension / 3;
    c.bezierCurveTo(p1[0] + (p2[0] - p0[0]) * k, p1[1] + (p2[1] - p0[1]) * k, p2[0] - (p3[0] - p1[0]) * k, p2[1] - (p3[1] - p1[1]) * k, p2[0], p2[1]);
  }
}
/** An ellipse wound like the limbs. */
export function oval(p: Path2D, x: number, y: number, rx: number, ry: number, rot = 0) { p.moveTo(x + Math.cos(rot) * rx, y + Math.sin(rot) * rx); p.ellipse(x, y, rpos(rx), rpos(ry), rot, 0, TAU); p.closePath(); }

export type Light = { x: number; y: number; col: RGB; a?: number; r?: number };
/**
 * Fill a body dark and give it a lit edge on the side the light is on: the
 * body is filled with light, then covered again by itself moved a little
 * away from the lamp, so only the edge that faces the lamp keeps the light.
 * `t` is how thick that edge is; a second, wider and fainter pass rounds the form.
 */
export function lit(c: C2, body: Path2D, dark: RGB, L: Light, cx: number, cy: number, t: number, form = 0.3) {
  const a = L.a ?? 1; let dx = cx - L.x, dy = cy - L.y; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
  const R = L.r ?? 0, fall = R > 0 ? clamp(1.25 - d / R) : 1;
  if (a <= 0.01 || t <= 0 || fall <= 0.01) { c.fillStyle = rgb(dark); c.fill(body); return; }
  /* the body is laid down once, in light, and the dark goes over all of it but the edge */
  c.fillStyle = rgb(mix(dark, L.col, a * fall)); c.fill(body);
  c.save(); c.clip(body);
  c.translate(dx * t, dy * t); c.fillStyle = rgb(mix(dark, L.col, a * fall * form)); c.fill(body);
  c.translate(dx * t * 2.4, dy * t * 2.4); c.fillStyle = rgb(dark); c.fill(body);
  c.restore();
}
