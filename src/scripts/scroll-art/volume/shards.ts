/**
 * Equal Volume: the pieces. Each is a length of the wall, as thick as
 * the wall was. Where it broke the edge is jagged and the fresh clay
 * shows pale. Some have come to rest with the outside up and still carry
 * a throwing ring; the others show the paler inner face.
 *
 * Where each piece falls and comes to rest is the page's own arithmetic,
 * kept exactly: only how a piece is drawn changes.
 */
import { hash, lerp } from '../kit';

interface Geom { w: number; h: number; cx: number; cy: number; y0: number }
type Pts = number[][];

const CLAY = '168,103,74', DARK = '96,58,42', INNER = '200,160,128', BREAK = '238,210,182';

/** A broken edge from p to q: three teeth, the same for both pieces that share it. */
function teeth(p: number[], q: number[], seed: number): Pts {
  const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  return [1, 2, 3].map((i) => {
    const t = i / 4, d = (hash(seed * 7.1 + i * 3.7) - 0.5) * L * 0.55;
    return [p[0] + dx * t + nx * d, p[1] + dy * t + ny * d];
  });
}

export function drawShards(c: CanvasRenderingContext2D, pts: Pts, inner: Pts, g: Geom, sc: number, o: { slim: boolean; floorY: number; H: number; scat: number[][] }) {
  const { w, h, cy } = g, N = pts.length - 1;
  if (!(sc > 0.001) || N < 12 || inner.length !== pts.length) return;
  c.save();
  c.lineJoin = 'round'; c.lineCap = 'round';
  for (let k = 0; k < 6; k++) {
    const a = Math.round(k / 6 * N), b = Math.round((k + 1) / 6 * N);
    const seg = pts.slice(a, b + 1), segIn = inner.slice(a, b + 1).reverse();
    const [dx, dy, rot] = o.scat[k] || [0, 0, 0];
    const mx = (seg[0][0] + seg[seg.length - 1][0]) / 2, my = (seg[0][1] + seg[seg.length - 1][1]) / 2;
    /* wide: each piece falls from where it broke. narrow: they come to rest in one strip, 24px deep, on the floor */
    const fall = o.slim ? o.floorY - w * 0.15 - 24 * (0.32 - dy) / 0.14 - my : (o.H * 0.82 - cy) + dy * h * 0.5;
    const ox = lerp(0, dx * w * 0.9, sc), oy = lerp(0, fall, sc), rr = lerp(0, rot, sc);
    const far = teeth(seg[seg.length - 1], segIn[0], b), near = teeth(segIn[segIn.length - 1], seg[0], a + 0.5);
    const faceUp = k % 2 === 1;
    c.save();
    c.translate(mx + ox, my + oy); c.rotate(rr); c.translate(-mx, -my);
    c.beginPath();
    seg.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    far.forEach(([x, y]) => c.lineTo(x, y));
    segIn.forEach(([x, y]) => c.lineTo(x, y));
    near.forEach(([x, y]) => c.lineTo(x, y));
    c.closePath();
    c.fillStyle = `rgba(${faceUp ? INNER : DARK},${(0.88 * sc).toFixed(3)})`; c.fill();
    c.strokeStyle = `rgba(${CLAY},${(0.9 * sc).toFixed(3)})`; c.lineWidth = 1; c.stroke();
    /* outside up: a throwing ring still on it. inside up: the wall's own edge, in shadow */
    c.beginPath();
    for (let i = 1; i < seg.length - 1; i++) {
      const q = inner[a + i], x = lerp(seg[i][0], q[0], faceUp ? 0.78 : 0.45), y = lerp(seg[i][1], q[1], faceUp ? 0.78 : 0.45);
      i > 1 ? c.lineTo(x, y) : c.moveTo(x, y);
    }
    c.strokeStyle = faceUp ? `rgba(120,80,60,${(0.55 * sc).toFixed(3)})` : `rgba(222,156,120,${(0.36 * sc).toFixed(3)})`; c.lineWidth = 1; c.stroke();
    /* the two faces where it broke: fresh clay, pale, as thick as the wall */
    c.beginPath();
    c.moveTo(seg[seg.length - 1][0], seg[seg.length - 1][1]); far.forEach(([x, y]) => c.lineTo(x, y)); c.lineTo(segIn[0][0], segIn[0][1]);
    c.moveTo(segIn[segIn.length - 1][0], segIn[segIn.length - 1][1]); near.forEach(([x, y]) => c.lineTo(x, y)); c.lineTo(seg[0][0], seg[0][1]);
    c.strokeStyle = `rgba(${BREAK},${(0.92 * sc).toFixed(3)})`; c.lineWidth = Math.max(1.6, w * 0.014); c.stroke();
    c.restore();
  }
  c.restore();
}
