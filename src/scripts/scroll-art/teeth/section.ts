/**
 * Questions Wearing Teeth: one mountain. At the line that says the
 * mountain and the cave were one mountain the whole time, a mountain stands
 * under the sun cut clean through: snow at the top, bedded rock under it,
 * and inside the rock every room of the descent, each still holding its own
 * light, joined by the passages between them.
 *
 * One line is drawn through all of it as the paragraph is read: up the
 * outside by the trail, pale as day; down the shaft and through the rooms,
 * the colour of the lamp; and from the deepest room straight up the middle
 * to the summit again, gold.
 */
import { env } from './env';
import type { RGB } from './env';
import { phrase, reach } from '../kit';
import { Layer, TAU, clamp, glow, hash, lerp, rgb, ss } from './pen';
import type { Pt } from './pen';

type C2 = CanvasRenderingContext2D;
const OUT: Pt[] = [[-0.5, 0], [-0.44, 0.06], [-0.37, 0.13], [-0.31, 0.25], [-0.235, 0.34], [-0.18, 0.49], [-0.12, 0.62], [-0.075, 0.8], [-0.03, 0.93], [0, 1], [0.03, 0.9], [0.065, 0.79], [0.1, 0.71], [0.135, 0.61], [0.19, 0.585], [0.24, 0.5], [0.275, 0.39], [0.34, 0.29], [0.41, 0.15], [0.5, 0]];
/* the rooms, top to bottom: centre x, height, half-width, half-height */
const ROOMS: [number, number, number, number][] = [[0.085, 0.615, 0.07, 0.04], [-0.09, 0.5, 0.075, 0.04], [0.125, 0.41, 0.09, 0.042], [-0.12, 0.315, 0.075, 0.047], [0.15, 0.235, 0.12, 0.034], [-0.14, 0.155, 0.095, 0.038], [0.03, 0.078, 0.1, 0.036]];
const STRATA: RGB[] = [[86, 56, 70], [112, 74, 76], [72, 48, 66], [134, 92, 82], [96, 62, 74], [150, 108, 92]];
let rM: Range | null | undefined;
const layer = new Layer();
function box() {
  const e = env(), { W, H } = e;
  return e.wide ? { bx: W * 0.755, by: H * 0.935, wd: W * 0.46, hd: H * 0.45 } : { bx: W * 0.5, by: H * 0.82, wd: W * 0.96, hd: H * 0.3 };
}

function paint(c: C2, bx: number, by: number, wd: number, hd: number) {
  const X = (x: number) => bx + x * wd, Y = (y: number) => by - y * hd;
  const out = new Path2D(); OUT.forEach((p, i) => { const j = i > 0 && i < OUT.length - 1 && i !== 9 ? (hash(i * 3.7) - 0.5) * 0.012 : 0; if (i) out.lineTo(X(p[0] + j), Y(p[1])); else out.moveTo(X(p[0]), Y(p[1])); }); out.closePath();
  c.save(); c.clip(out);
  /* the beds of the rock, dipping to the left, one fault through them */
  for (let k = 13; k >= 0; k--) {
    const y0 = k / 13, col = STRATA[k % STRATA.length], lt = 0.55 + 0.45 * y0;
    c.fillStyle = rgb([col[0] * lt, col[1] * lt, col[2] * lt]); c.beginPath(); c.moveTo(X(-0.55), Y(-0.05));
    for (let i = 0; i <= 40; i++) { const x = -0.55 + (i / 40) * 1.1, f = x > 0.21 ? 0.035 : 0; c.lineTo(X(x), Y(y0 + 0.08 + x * 0.1 + Math.sin(x * 9 + k) * 0.012 + f)); }
    c.lineTo(X(0.55), Y(-0.05)); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(20,10,20,.28)'; c.lineWidth = 1; c.beginPath();
    for (let i = 0; i <= 40; i++) { const x = -0.55 + (i / 40) * 1.1, f = x > 0.21 ? 0.035 : 0, yy = y0 + 0.045 + x * 0.1 + Math.sin(x * 9 + k) * 0.012 + f; if (i) c.lineTo(X(x), Y(yy)); else c.moveTo(X(x), Y(yy)); }
    c.stroke();
  }
  c.strokeStyle = 'rgba(20,10,20,.5)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(X(0.21), Y(0)); c.lineTo(X(0.215), Y(0.5)); c.stroke();
  /* morning on the side toward the sun, the rest still holding the night */
  const lg = c.createLinearGradient(X(-0.4), 0, X(0.4), 0); lg.addColorStop(0, 'rgba(24,12,40,.45)'); lg.addColorStop(0.55, 'rgba(24,12,40,0)'); lg.addColorStop(1, 'rgba(255,196,120,.3)'); c.fillStyle = lg; c.fillRect(X(-0.6), Y(1.05), wd * 1.2, hd * 1.1);
  /* snow */
  c.fillStyle = 'rgb(252,236,230)'; c.beginPath(); c.moveTo(X(-0.2), Y(1.02)); c.lineTo(X(0.2), Y(1.02)); c.lineTo(X(0.15), Y(0.6));
  for (let i = 0; i <= 14; i++) { const x = lerp(0.14, -0.17, i / 14); c.lineTo(X(x), Y(0.74 + (i % 2 ? 0.05 : -0.035) + 0.05 * hash(i * 2.2) - Math.abs(x) * 0.5)); }
  c.closePath(); c.fill();
  c.fillStyle = 'rgba(150,130,190,.4)'; c.beginPath(); c.moveTo(X(0), Y(1)); c.lineTo(X(-0.02), Y(0.6)); c.lineTo(X(-0.2), Y(0.5)); c.lineTo(X(-0.2), Y(1)); c.closePath(); c.fill();
  /* the passages: the shaft he fell down, the ways from room to room, the chimney back up the middle */
  c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = 'rgb(22,12,20)';
  c.lineWidth = wd * 0.016; c.beginPath(); c.moveTo(X(0.012), Y(0.965)); c.quadraticCurveTo(X(0.05), Y(0.8), X(ROOMS[0][0]), Y(ROOMS[0][1]));
  for (let i = 1; i < ROOMS.length; i++) { const p = ROOMS[i - 1], q = ROOMS[i]; c.bezierCurveTo(X(p[0] + (q[0] - p[0]) * 0.1), Y(p[1] - 0.06), X(q[0] - (q[0] - p[0]) * 0.1), Y(q[1] + 0.06), X(q[0]), Y(q[1])); }
  c.stroke();
  c.lineWidth = wd * 0.008; c.beginPath(); c.moveTo(X(0.03), Y(0.078)); c.lineTo(X(0.0), Y(0.2)); c.lineTo(X(0.0), Y(0.97)); c.stroke();
  /* the rooms, each with what was in it */
  ROOMS.forEach((r, i) => {
    const x = X(r[0]), y = Y(r[1]), rx = r[2] * wd, ry = r[3] * hd;
    c.fillStyle = 'rgb(18,10,18)'; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill();
    const g = c.createRadialGradient(x, y + ry * 0.3, 0, x, y, rx); g.addColorStop(0, i === 3 ? 'rgba(120,110,230,.6)' : i === 6 ? 'rgba(255,206,110,.9)' : 'rgba(255,176,100,.8)'); g.addColorStop(1, 'rgba(255,150,80,0)');
    c.fillStyle = g; c.beginPath(); c.ellipse(x, y, rx * 0.94, ry * 0.9, 0, 0, TAU); c.fill();
    c.save(); c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.clip();
    if (i === 0) { c.fillStyle = 'rgb(18,10,18)'; for (let k = 0; k < 7; k++) { const tx = x - rx + (k + 0.5) * (rx * 2 / 7); c.beginPath(); c.moveTo(tx - rx * 0.1, y - ry); c.lineTo(tx, y - ry * (0.1 + 0.5 * hash(k))); c.lineTo(tx + rx * 0.1, y - ry); c.fill(); } }
    if (i === 1) { c.fillStyle = 'rgb(232,214,190)'; for (let k = 0; k < 6; k++) { const mx = x - rx * 0.7 + k * rx * 0.28, my = y - ry * 0.15 + (k % 2 ? ry * 0.3 : -ry * 0.2); c.beginPath(); c.ellipse(mx, my, rx * 0.075, ry * 0.26, 0, 0, TAU); c.fill(); } c.fillStyle = 'rgb(200,50,30)'; for (let k = 0; k < 6; k++) { const mx = x - rx * 0.7 + k * rx * 0.28, my = y - ry * 0.2 + (k % 2 ? ry * 0.3 : -ry * 0.2); c.fillRect(mx - rx * 0.04, my, rx * 0.025, 1.4); c.fillRect(mx + rx * 0.015, my, rx * 0.025, 1.4); } }
    if (i === 2) { c.strokeStyle = 'rgb(232,220,196)'; c.lineWidth = Math.max(1, ry * 0.09); for (let k = 0; k < 5; k++) { const kk = 1 - k * 0.15; c.beginPath(); c.moveTo(x - rx * 0.8 * kk, y + ry); c.quadraticCurveTo(x, y - ry * 2.1 * kk, x + rx * 0.8 * kk, y + ry); c.stroke(); } }
    if (i === 3) { c.fillStyle = 'rgb(2,2,8)'; c.beginPath(); c.ellipse(x, y + ry * 0.1, rx * 0.55, ry * 0.7, 0, 0, TAU); c.fill(); c.fillStyle = 'rgb(226,220,255)'; for (let k = 0; k < 9; k++) c.fillRect(x + (hash(k * 3.1) - 0.5) * rx * 0.9, y + (hash(k * 5.7) - 0.4) * ry, 1.3, 1.3); }
    if (i === 4) { c.fillStyle = 'rgb(40,84,104)'; c.fillRect(x - rx, y + ry * 0.35, rx * 2, ry * 0.3); c.fillStyle = 'rgb(255,226,160)'; for (const k of [-0.5, 0.1, 0.6]) { c.beginPath(); c.arc(x + rx * k, y + ry * 0.1, Math.max(1.2, ry * 0.12), 0, TAU); c.fill(); } }
    if (i === 5) { c.fillStyle = 'rgb(8,5,6)'; c.beginPath(); c.ellipse(x + rx * 0.15, y + ry * 0.45, rx * 0.5, ry * 0.6, 0, 0, TAU); c.fill(); for (let k = 0; k < 3; k++) { c.beginPath(); c.ellipse(x - rx * 0.3 + k * rx * 0.08, y + ry * (0.3 - k * 0.42), rx * 0.16, ry * 0.26, 0, 0, TAU); c.fillStyle = 'rgb(8,5,6)'; c.fill(); c.fillStyle = 'rgb(255,70,40)'; c.fillRect(x - rx * 0.38 + k * rx * 0.08, y + ry * (0.26 - k * 0.42), 1.6, 1.6); } }
    if (i === 6) { c.fillStyle = 'rgb(255,214,120)'; c.beginPath(); c.arc(x, y + ry * 0.9, ry * 0.8, Math.PI, 0); c.fill(); }
    c.restore();
    c.strokeStyle = 'rgba(12,6,12,.9)'; c.lineWidth = 1.4; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.stroke();
  });
  /* the lintel over the way in */
  { const x = X(0.0), y = Y(0.565), u = wd * 0.012; c.fillStyle = 'rgb(206,170,120)'; c.fillRect(x - u * 1.4, y - u * 2.2, u * 2.8, u * 0.6); c.fillRect(x - u * 1.2, y - u * 1.6, u * 0.5, u * 1.8); c.fillRect(x + u * 0.7, y - u * 1.6, u * 0.5, u * 1.8); }
  c.restore();
  /* the skin of the mountain: lit on the sun's side, and trees low on both slopes */
  c.lineJoin = 'round'; c.lineWidth = 2;
  c.strokeStyle = 'rgb(40,24,44)'; c.beginPath(); OUT.slice(0, 10).forEach((p, i) => (i ? c.lineTo(X(p[0]), Y(p[1])) : c.moveTo(X(p[0]), Y(p[1])))); c.stroke();
  c.strokeStyle = 'rgb(255,222,170)'; c.beginPath(); OUT.slice(9).forEach((p, i) => (i ? c.lineTo(X(p[0]), Y(p[1])) : c.moveTo(X(p[0]), Y(p[1])))); c.stroke();
  for (let i = 0; i < 46; i++) {
    const t = hash(i * 1.7) * 0.3, side = i % 2 ? 1 : -1, seg = (yy: number) => { const arr = side < 0 ? OUT.slice(0, 10) : OUT.slice(9).reverse(); for (let k = 1; k < arr.length; k++) if (arr[k][1] >= yy) { const f = (yy - arr[k - 1][1]) / (arr[k][1] - arr[k - 1][1] || 1); return lerp(arr[k - 1][0], arr[k][0], f); } return 0; };
    const x = X(seg(t)), y = Y(t), th = hd * (0.02 + 0.012 * hash(i));
    c.fillStyle = side > 0 ? 'rgb(52,62,52)' : 'rgb(26,30,36)'; c.beginPath(); c.moveTo(x - th * 0.32, y + 1); c.lineTo(x, y - th); c.lineTo(x + th * 0.32, y + 1); c.closePath(); c.fill();
  }
  /* it stands in the haze: the foot of it goes out */
  c.globalCompositeOperation = 'destination-out'; const fg = c.createLinearGradient(0, Y(0.045), 0, Y(-0.04)); fg.addColorStop(0, 'rgba(0,0,0,0)'); fg.addColorStop(1, 'rgba(0,0,0,1)'); c.fillStyle = fg; c.fillRect(bx - wd * 0.6, Y(0.045), wd * 1.2, hd * 0.2); c.globalCompositeOperation = 'source-over';
}

/** Part of a line: the first `t` of it by length. Returns where it stops. */
function part(c: C2, pts: Pt[], t: number): Pt {
  let total = 0; const ls: number[] = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); ls.push(d); total += d; }
  let left = total * clamp(t), end = pts[0]; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length && left > 0; i++) { const d = ls[i - 1], f = Math.min(1, left / (d || 1)); end = [lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)]; c.lineTo(end[0], end[1]); left -= d; }
  c.stroke(); return end;
}

/** Paint the cutaway while the reader is still in the dark, so it costs nothing when it is wanted. */
export function tickSection(_s: number) { /* painted ahead of time by warmSection */ }
export function warmSection() {
  const e = env(), { bx, by, wd, hd } = box();
  layer.ensure([e.W, e.H].join(), [bx - wd * 0.62, by - hd * 1.08, wd * 1.24, hd * 1.2], Math.min(2, e.DPR), (lc) => paint(lc, bx, by, wd, hd));
}
export function oneMountain(s: number) {
  if (s < 10.3) return;
  const e = env(), c = e.ctx, T = e.reduce ? 0 : e.T;
  if (rM === undefined) rM = phrase(document.querySelector('#sunrise'), 'The mountain and the cave were one mountain');
  const a = (e.wide ? reach(rM ?? null, 0.82, 0.6) : reach(rM ?? null, 0.62, 0.46)) * (1 - ss(10.97, 11.12, s)); if (a < 0.01) return;
  const pr = e.wide ? reach(rM ?? null, 0.62, 0.2) : reach(rM ?? null, 0.5, 0.08);
  const { bx, by, wd, hd } = box(), X = (x: number) => bx + x * wd, Y = (y: number) => by - y * hd;
  layer.ensure([e.W, e.H].join(), [bx - wd * 0.62, by - hd * 1.08, wd * 1.24, hd * 1.2], Math.min(2, e.DPR), (lc) => paint(lc, bx, by, wd, hd));
  layer.draw(c, a);
  c.save(); c.globalAlpha = a; c.lineCap = 'round'; c.lineJoin = 'round';
  /* the line travelled: up the outside, down through the inside, and up the middle */
  const climb: Pt[] = OUT.slice(1, 10).map((p) => [X(p[0] - 0.012), Y(p[1] + 0.012)] as Pt);
  const down: Pt[] = [[X(0), Y(1)]]; for (let i = 1; i <= 8; i++) { const t = i / 8, u = 1 - t; down.push([u * u * X(0.012) + 2 * u * t * X(0.05) + t * t * X(ROOMS[0][0]), u * u * Y(0.965) + 2 * u * t * Y(0.8) + t * t * Y(ROOMS[0][1])]); }
  for (let i = 1; i < ROOMS.length; i++) { const p = ROOMS[i - 1], q = ROOMS[i]; for (let k = 1; k <= 8; k++) { const t = k / 8, u = 1 - t, x1 = p[0] + (q[0] - p[0]) * 0.1, y1 = p[1] - 0.06, x2 = q[0] - (q[0] - p[0]) * 0.1, y2 = q[1] + 0.06; down.push([X(u * u * u * p[0] + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * q[0]), Y(u * u * u * p[1] + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * q[1])]); } }
  const up: Pt[] = [[X(0.03), Y(0.078)], [X(0), Y(0.2)], [X(0), Y(1)]];
  const t1 = clamp(pr / 0.28), t2 = clamp((pr - 0.28) / 0.44), t3 = clamp((pr - 0.72) / 0.28);
  let head: Pt = climb[0], col: RGB = [214, 236, 255];
  c.lineWidth = Math.max(1.4, wd * 0.004);
  if (t1 > 0) { c.setLineDash([wd * 0.008, wd * 0.008]); c.strokeStyle = rgb([226, 240, 255], 0.95); head = part(c, climb, t1); c.setLineDash([]); }
  if (t2 > 0) { c.strokeStyle = rgb([255, 150, 86], 0.95); c.lineWidth = Math.max(1.2, wd * 0.003); head = part(c, down, t2); col = [255, 150, 90]; }
  if (t3 > 0) { c.globalCompositeOperation = 'lighter'; c.strokeStyle = rgb([255, 214, 120], 0.5); c.lineWidth = Math.max(3, wd * 0.011); part(c, up, t3); c.globalCompositeOperation = 'source-over'; c.strokeStyle = rgb([255, 236, 170]); c.lineWidth = Math.max(1.6, wd * 0.0045); head = part(c, up, t3); col = [255, 224, 140]; }
  if (pr > 0.005) { c.globalCompositeOperation = 'lighter'; glow(c, head[0], head[1], wd * (0.03 + 0.004 * Math.sin(T * 4)), col, 0.9); c.globalCompositeOperation = 'source-over'; c.fillStyle = 'rgb(255,250,236)'; c.beginPath(); c.arc(head[0], head[1], Math.max(1.6, wd * 0.005), 0, TAU); c.fill(); }
  c.restore();
}
