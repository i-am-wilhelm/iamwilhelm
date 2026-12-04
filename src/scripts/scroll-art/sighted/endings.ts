/**
 * The Only Sighted One: the two endings, in one frame. On the left, the
 * Hesiod side, an arrow is in the air on its way up to the bird. On the
 * right, the Kafka side, the ledge is empty and the rock is closing over
 * it, bed by bed, from the pinnacle and from the wall.
 */
import { clamp01, hash, lerp, rpos, seg, smooth } from '../kit';
import { leaving } from './flight';
import { layer, mixc, rgba } from './scene';
import type { Scene } from './scene';

/** Kafka: the rock grows shut over the place where he was. */
export function drawClosing(S: Scene) {
  const { fx, fy, u } = S, k = seg(S.P.end, 0.45, 1);
  if (k <= 0.005) return;
  /* it moves only with the scroll: painted when it has moved a step, then kept */
  layer(S, 'closing', `${Math.round(k * 200)}|${Math.round(S.d * 40)}`, paintClosing, [fx - 1.9 * u, fy - 3.8 * u, 3.5 * u, 4.0 * u]);
}

function paintClosing(S: Scene) {
  const { c, fx, fy, u, d, dc } = S, k = seg(S.P.end, 0.45, 1);
  const xl = fx - 1.5 * u, xr = fx + 1.0 * u, top = fy - 3.1 * u, mid = lerp(xl, xr, 0.46);
  const rock = mixc([3, 4, 8], [16, 18, 25], d * 0.55);
  c.save();
  c.lineJoin = 'round';
  /* slabs, low ones first: each pair meets a little off the middle */
  const beds = 7;
  for (let i = 0; i < beds; i++) {
    const g = smooth(clamp01((k * (beds + 2.5) - i) / 3.5));
    if (g <= 0) break;
    const y1 = lerp(fy + u * 0.04, top, i / beds), y0 = lerp(fy + u * 0.04, top, (i + 1) / beds);
    const meet = mid + (hash(i * 5.7) - 0.5) * u * 0.7, lip = (hash(i * 2.3) - 0.5) * u * 0.12;
    for (const side of [-1, 1]) {
      const from = side < 0 ? xl - u * 0.3 : xr + u * 0.5, edge = lerp(from, meet - side * u * 0.12, g);
      c.beginPath();
      c.moveTo(from, y1); c.lineTo(edge + lip, y1); c.lineTo(edge - lip * 0.6 + side * u * 0.06, lerp(y1, y0, 0.5)); c.lineTo(edge + lip * 0.4, y0); c.lineTo(from, y0);
      c.closePath();
      c.fillStyle = rgba(rock[0], rock[1], rock[2], 1); c.fill();
      /* the face of the slab that is still moving catches a little light */
      c.strokeStyle = rgba(lerp(150, 240, dc), lerp(146, 170, dc), lerp(160, 110, dc), (0.16 + 0.34 * (1 - g)) * S.cap * 1.4); c.lineWidth = 1.1;
      c.beginPath(); c.moveTo(edge + lip, y1); c.lineTo(edge - lip * 0.6 + side * u * 0.06, lerp(y1, y0, 0.5)); c.lineTo(edge + lip * 0.4, y0); c.stroke();
      /* and its bed line runs on across the new rock */
      c.strokeStyle = rgba(150, 156, 176, 0.12 * g); c.lineWidth = 1;
      c.beginPath(); c.moveTo(from, y1); c.lineTo(edge + lip, y1); c.stroke();
    }
  }
  /* the last of it: a low crown of rock over the top bed, so the new skyline is not a shelf */
  const crown = seg(k, 0.7, 1);
  if (crown > 0.01) {
    const pts: [number, number][] = [[xl - u * 0.3, top + u * 0.3], [xl + u * 0.1, top - u * 0.1 * crown], [xl + u * 0.5, top - u * 0.42 * crown], [mid - u * 0.2, top - u * 0.16 * crown], [mid + u * 0.3, top - u * 0.5 * crown], [xr - u * 0.2, top - u * 0.3 * crown], [xr + u * 0.5, top - u * 0.1]];
    c.beginPath(); c.moveTo(xl - u * 0.3, top + u * 0.4);
    for (const [x, y] of pts) c.lineTo(x, y);
    c.lineTo(xr + u * 0.5, top + u * 0.4); c.closePath();
    c.fillStyle = rgba(rock[0], rock[1], rock[2], 1); c.fill();
    c.strokeStyle = rgba(lerp(150, 240, dc), lerp(146, 170, dc), lerp(160, 110, dc), (0.14 + 0.3 * d) * crown * S.cap * 1.4); c.lineWidth = 1.1;
    c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke();
  }
  /* when it has shut: one seam left, where the two sides met */
  const shut = seg(k, 0.85, 1);
  if (shut > 0.01) {
    c.strokeStyle = rgba(150, 156, 176, 0.2 * shut * S.cap * 1.4); c.lineWidth = 1;
    c.beginPath(); c.moveTo(mid + u * 0.1, top);
    for (let i = 1; i <= 8; i++) c.lineTo(mid + (hash(i * 9.1) - 0.5) * u * 0.5, lerp(top, fy, i / 8));
    c.stroke();
  }
  c.restore();
}

/** Hesiod: the arrow, loosed from below on the mortal side, climbing to the bird. */
export function drawArrow(S: Scene) {
  const e = clamp01(S.P.end), a = seg(e, 0.12, 0.5);
  if (a <= 0.01) return;
  layer(S, 'arrow', `${Math.round(e * 300)}|${Math.round(clamp01(S.P.eagle) * 300)}`, paintArrow);
}

function paintArrow(S: Scene) {
  const { c, W, H, u } = S, e = clamp01(S.P.end), a = seg(e, 0.12, 0.5);
  const bird = leaving(S, seg(clamp01(S.P.eagle), 0.6, 1));
  const p0: [number, number] = [W * 0.05, H * 0.9], p2: [number, number] = [bird[0], bird[1]];
  const p1: [number, number] = [lerp(p0[0], p2[0], 0.35), lerp(p0[1], p2[1], 0.5) - H * 0.12];
  const at = (q: number): [number, number] => [(1 - q) * (1 - q) * p0[0] + 2 * q * (1 - q) * p1[0] + q * q * p2[0], (1 - q) * (1 - q) * p0[1] + 2 * q * (1 - q) * p1[1] + q * q * p2[1]];
  /* it is caught most of the way there */
  const q = lerp(0.2, 0.78, smooth(e));
  const [x, y] = at(q), [bx, by] = at(q - 0.01), ang = Math.atan2(y - by, x - bx);
  const L = Math.max(34, u * 0.86), cap = S.cap;
  c.save();
  /* the line it has flown */
  c.strokeStyle = rgba(236, 206, 150, 0.3 * a * cap); c.lineWidth = 1; c.setLineDash([2, 8]);
  c.beginPath(); c.moveTo(p0[0], p0[1]);
  for (let i = 1; i <= 24; i++) { const pt = at(q * i / 24); c.lineTo(pt[0], pt[1]); }
  c.stroke(); c.setLineDash([]);
  c.translate(x, y); c.rotate(ang);
  c.lineCap = 'round'; c.lineJoin = 'round';
  c.shadowColor = rgba(255, 210, 140, 0.7 * a); c.shadowBlur = S.tight ? 0 : u * 0.14;
  c.strokeStyle = rgba(240, 214, 164, 0.95 * a * cap * 1.5); c.lineWidth = Math.max(1.4, u * 0.022);
  c.beginPath(); c.moveTo(-L, 0); c.lineTo(0, 0);
  /* the fletching: three vanes at the nock */
  for (const k of [0, 0.07, 0.14]) { c.moveTo(-L * (0.86 - k), 0); c.lineTo(-L * (1 - k), -L * 0.075); c.moveTo(-L * (0.86 - k), 0); c.lineTo(-L * (1 - k), L * 0.075); }
  c.stroke();
  /* the head: a barbed bronze point */
  c.fillStyle = rgba(250, 226, 176, 0.95 * a * cap * 1.5);
  c.beginPath(); c.moveTo(rpos(L * 0.13), 0); c.lineTo(-L * 0.07, -L * 0.055); c.lineTo(-L * 0.02, 0); c.lineTo(-L * 0.07, L * 0.055); c.closePath(); c.fill();
  c.restore();
}
