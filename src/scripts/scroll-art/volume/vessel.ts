/**
 * Equal Volume: the vessel. Stoneware, hand-built, fired once. The wall is
 * not quite true and the lip is not quite level; the throwing rings run
 * round it; the foot is left unglazed, paler than the body; the near edge
 * of the rim catches the light.
 *
 * None of this moves on its own, so it is painted once into a canvas of
 * its own and kept until the bowl is moved or resized.
 */
import { TAU, cache, hash, lerp, noise } from '../kit';

export interface Geom { w: number; h: number; cx: number; cy: number; y0: number }
type Pts = number[][];

const CLAY = '168,103,74', DARK = '96,58,42', BISQUE = '208,168,136';

/** The page's true bowl outline, pressed a little out of true by the hands that built it. */
export function handBuilt(pts: Pts, w: number): Pts {
  const n = Math.max(1, pts.length - 1);
  return pts.map(([x, y], i) => {
    const t = i / n, wall = Math.sin(Math.PI * t);
    const wob = (noise(i * 0.29 + 3.1) - 0.5) * w * 0.02 * (0.35 + 0.65 * wall);
    const lip = Math.pow(1 - wall, 5) * (t < 0.5 ? -0.012 : 0.008) * w;
    return [x + wob, y + lip];
  });
}

/** Where the wall stands, left and right, at a height. */
function edges(pts: Pts, y: number): [number, number] {
  const n = pts.length - 1, m = n >> 1;
  let xl = pts[m][0], xr = pts[m][0];
  for (let i = 0; i <= m; i++) if (pts[i][1] >= y) { xl = pts[i][0]; break; }
  for (let i = n; i >= m; i--) if (pts[i][1] >= y) { xr = pts[i][0]; break; }
  return [xl, xr];
}

function box(g: Geom): [number, number, number, number] {
  const pad = 8 + g.w * 0.03;
  return [g.cx - g.w / 2 - pad, g.y0 - g.w * 0.1 - pad, g.w + pad * 2, g.h + g.w * 0.1 + g.h * 0.1 + pad * 2];
}
const keyOf = (g: Geom) => `${Math.round(g.cx * 4)},${Math.round(g.y0 * 4)},${Math.round(g.w * 4)}`;
const ok = (g: Geom, pts: Pts) => g.w > 2 && g.h > 2 && pts.length > 8 && isFinite(g.cx + g.y0);

function outline(c: CanvasRenderingContext2D, pts: Pts) {
  c.beginPath();
  for (let i = 0; i < pts.length; i++) i ? c.lineTo(pts[i][0], pts[i][1]) : c.moveTo(pts[i][0], pts[i][1]);
}

/** The body: clay, the rings the wheel left, and the bare foot. Goes down before the liquid. */
export function drawClay(c: CanvasRenderingContext2D, pts: Pts, g: Geom) {
  if (!ok(g, pts)) return;
  cache(c, 'ev-clay', keyOf(g), box(g), (c2) => paintClay(c2, pts, g));
}

function paintClay(c: CanvasRenderingContext2D, pts: Pts, g: Geom) {
  const { w, h, cx, y0 } = g;
  c.save();
  c.lineCap = 'round'; c.lineJoin = 'round';
  outline(c, pts); c.closePath();
  c.fillStyle = `rgba(${DARK},.78)`; c.fill();
  c.save(); c.clip();
  /* where the glaze stops: under this line the clay is bare, and lighter */
  const gy = y0 + h * 0.79, sag = w * 0.05;
  const glaze = (i: number) => { const u = i / 24; return gy + sag * (1 - (2 * u - 1) * (2 * u - 1)) + (noise(i * 0.7 + 9) - 0.5) * h * 0.035; };
  c.beginPath(); c.moveTo(cx - w, y0 + h * 1.2);
  for (let i = 0; i <= 24; i++) c.lineTo(cx - w / 2 + w * i / 24, glaze(i));
  c.lineTo(cx + w, y0 + h * 1.2); c.closePath();
  c.fillStyle = `rgba(${BISQUE},.5)`; c.fill();
  c.beginPath();
  for (let i = 0; i <= 24; i++) i ? c.lineTo(cx - w / 2 + w * i / 24, glaze(i)) : c.moveTo(cx - w / 2, glaze(0));
  c.strokeStyle = `rgba(${BISQUE},.55)`; c.lineWidth = 1; c.stroke();
  /* throwing rings: each one the near half of a circle, seen from a little above */
  for (let i = 1; i <= 6; i++) {
    const y = y0 + h * (0.09 + i * 0.105), [xl, xr] = edges(pts, y);
    const ry = w * 0.07 * ((xr - xl) / w) * 2;
    c.beginPath(); c.moveTo(xl, y + 1.4); c.quadraticCurveTo((xl + xr) / 2, y + ry + 1.4, xr, y + 1.4);
    c.strokeStyle = 'rgba(36,18,12,.3)'; c.lineWidth = 1; c.stroke();
    c.beginPath(); c.moveTo(xl, y); c.quadraticCurveTo((xl + xr) / 2, y + ry, xr, y);
    c.strokeStyle = `rgba(222,156,120,${(0.2 + 0.12 * hash(i * 4.7)).toFixed(3)})`; c.lineWidth = i % 3 === 0 ? 1.4 : 1; c.stroke();
  }
  c.restore();
  /* the foot ring it stands on */
  const fw = w * 0.17, fh = Math.max(3, h * 0.065), by = y0 + h - 0.5;
  c.beginPath(); c.moveTo(cx - fw, by); c.lineTo(cx - fw * 0.9, by + fh); c.lineTo(cx + fw * 0.9, by + fh); c.lineTo(cx + fw, by); c.closePath();
  c.fillStyle = `rgba(${BISQUE},.62)`; c.fill();
  c.strokeStyle = `rgba(${CLAY},.8)`; c.lineWidth = 1; c.stroke();
  c.restore();
}

/** The wall's edge and the lip, over the liquid. */
export function drawRim(c: CanvasRenderingContext2D, pts: Pts, g: Geom) {
  if (!ok(g, pts)) return;
  cache(c, 'ev-rim', keyOf(g), box(g), (c2) => paintRim(c2, pts, g));
}

function paintRim(c: CanvasRenderingContext2D, pts: Pts, g: Geom) {
  const { w } = g, n = pts.length - 1;
  const [xl, yl] = pts[0], [xr, yr] = pts[n], mid = (xl + xr) / 2, ry = w * 0.07;
  /* the lip: an ellipse that a hand, not a wheel, finished */
  const at = (a: number, s: number): [number, number] => {
    const u = (1 - Math.cos(a)) / 2, x = lerp(xl, xr, u);
    const lump = 1 + (noise(a * 2.1 + 5) - 0.5) * 0.4;
    return [mid + (x - mid) * s, lerp(yl, yr, u) + Math.sin(a) * ry * lump * (s < 1 ? 0.84 : 1) + (noise(a * 3.3 + 1) - 0.5) * w * 0.012];
  };
  const ring = (s: number, a0: number, a1: number, close: boolean) => {
    c.beginPath();
    for (let i = 0; i <= 56; i++) { const [x, y] = at(lerp(a0, a1, i / 56), s); i ? c.lineTo(x, y) : c.moveTo(x, y); }
    if (close) c.closePath();
  };
  c.save();
  c.lineCap = 'round'; c.lineJoin = 'round';
  outline(c, pts);
  c.strokeStyle = `rgba(${CLAY},.9)`; c.lineWidth = 1.2; c.stroke();
  ring(1, 0, TAU, true);
  c.strokeStyle = `rgba(${CLAY},.85)`; c.lineWidth = 1.2; c.stroke();
  /* the thickness of the wall, seen at the lip */
  ring(0.93, 0, TAU, true);
  c.strokeStyle = `rgba(${CLAY},.42)`; c.lineWidth = 1; c.stroke();
  /* the near edge catches the light */
  ring(1, Math.PI * 0.56, Math.PI * 0.9, false);
  c.strokeStyle = 'rgba(250,228,198,.85)'; c.lineWidth = Math.max(1.5, w * 0.011); c.stroke();
  ring(1, Math.PI * 0.16, Math.PI * 0.26, false);
  c.strokeStyle = 'rgba(250,228,198,.5)'; c.lineWidth = Math.max(1.2, w * 0.008); c.stroke();
  c.restore();
}
