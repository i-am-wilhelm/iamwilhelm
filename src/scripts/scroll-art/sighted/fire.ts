/**
 * The Only Sighted One: the stolen fire. A small figure comes down the
 * flank of the massif and out along the slope to the valley, carrying a
 * stalk of giant fennel upright in front of him. The fire is inside the
 * stalk: it shows as a glow through the pith near the top, and it leaves
 * a few sparks on the way he came.
 */
import { TAU, clamp01, hash, lerp, rpos, seg } from '../kit';
import { rgba, ridgeY } from './scene';
import type { Scene } from './scene';

/** Where the slope lets out into the valley. The first hearth is lit here. */
export function valleyFloor(S: Scene): [number, number] {
  const x = Math.max(S.W * 0.06, (S.fx - S.u * 2.5) * 0.5);
  return [x, lerp(ridgeY(S, x, 0), S.H, 0.5)];
}

/** The way down, as a line of points, and a point a fraction of the way along it. */
function way(S: Scene): [number, number][] {
  const { fx, fy, u } = S, [vx, vy] = valleyFloor(S);
  const x2 = fx - 2.3 * u, y2 = Math.max(fy + 1.2 * u, ridgeY(S, x2, 0));
  return [[fx - 1.86 * u, fy - 1.5 * u], [fx - 1.99 * u, fy - 0.6 * u], [fx - 2.08 * u, fy + 0.35 * u], [x2, y2], [lerp(x2, vx, 0.55), lerp(y2, vy, 0.4)], [vx, vy]];
}
function along(pts: [number, number][], q: number): [number, number] {
  let total = 0; const lens: number[] = [];
  for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); lens.push(l); total += l; }
  let d = clamp01(q) * total;
  for (let i = 0; i < lens.length; i++) {
    if (d <= lens[i] || i === lens.length - 1) { const k = lens[i] ? clamp01(d / lens[i]) : 0; return [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k)]; }
    d -= lens[i];
  }
  return pts[pts.length - 1];
}

export function drawFire(S: Scene) {
  const { c, u } = S, f = clamp01(S.P.fire);
  if (f <= 0.01) return;
  const pts = way(S);
  const flick = S.held ? 1 : 0.8 + 0.2 * Math.sin(S.t * 9.1) * Math.sin(S.t * 5.3);
  c.save();

  /* the sparks left along the way he came */
  const stay = 0.35 + 0.65 * (1 - seg(f, 0.9, 1));
  for (let i = 0; i < 26; i++) {
    const q = i / 26; if (q > f) break;
    const [x, y] = along(pts, q), age = f - q;
    const a = (0.75 * Math.max(0, 1 - age * 2.4) + 0.16) * stay * S.cap;
    c.fillStyle = rgba(255, 176, 96, a);
    c.beginPath(); c.arc(x + (hash(i * 3.7) - 0.5) * u * 0.1, y - hash(i * 1.9) * u * 0.08, rpos(Math.max(0.8, u * 0.016)), 0, TAU); c.fill();
  }

  const on = seg(f, 0.01, 0.07) * (1 - seg(f, 0.93, 1));
  if (on > 0.01) {
    const [x, y] = along(pts, f), h = u * 0.66;
    const step = S.held ? 0.6 : Math.sin(f * 90);
    const hip: [number, number] = [x, y - h * 0.46], sh: [number, number] = [x - h * 0.1, y - h * 0.84];
    const hand: [number, number] = [x - h * 0.34, y - h * 0.66];
    const tip: [number, number] = [x - h * 0.46, y - h * 1.3], butt: [number, number] = [x - h * 0.29, y - h * 0.36];
    const body = new Path2D();
    body.moveTo(hip[0], hip[1]); body.lineTo(x - h * 0.3 * step, y);
    body.moveTo(hip[0], hip[1]); body.lineTo(x + h * 0.3 * step, y);
    body.moveTo(hip[0], hip[1]); body.lineTo(sh[0], sh[1]);
    body.moveTo(sh[0], sh[1]); body.lineTo(hand[0], hand[1]);
    body.moveTo(sh[0], sh[1]); body.lineTo(x + h * 0.08, y - h * 0.56);
    c.globalAlpha = on; c.lineCap = 'round'; c.lineJoin = 'round';
    /* lit along his front by what he carries */
    c.strokeStyle = rgba(255, 170, 96, 0.5 * S.cap * 2); c.lineWidth = Math.max(2.6, h * 0.16); c.stroke(body);
    c.strokeStyle = rgba(8, 9, 14, 1); c.lineWidth = Math.max(1.8, h * 0.11); c.stroke(body);
    c.fillStyle = rgba(255, 170, 96, 0.5 * S.cap * 2); c.beginPath(); c.arc(sh[0] - h * 0.05, sh[1] - h * 0.13, rpos(h * 0.1), 0, TAU); c.fill();
    c.fillStyle = rgba(8, 9, 14, 1); c.beginPath(); c.arc(sh[0] - h * 0.04, sh[1] - h * 0.13, rpos(h * 0.08), 0, TAU); c.fill();

    /* the fennel stalk: jointed, hollow, the fire glowing through its upper length */
    const gx = lerp(butt[0], tip[0], 0.8), gy = lerp(butt[1], tip[1], 0.8), gr = rpos(h * 0.7);
    const gl = c.createRadialGradient(gx, gy, 0, gx, gy, gr);
    gl.addColorStop(0, rgba(255, 180, 90, 0.6 * flick * (S.tight ? 0.8 : 1))); gl.addColorStop(0.4, rgba(255, 120, 50, 0.16 * flick)); gl.addColorStop(1, rgba(255, 120, 50, 0));
    c.fillStyle = gl; c.beginPath(); c.arc(gx, gy, gr, 0, TAU); c.fill();
    c.strokeStyle = rgba(150, 172, 118, 0.95 * S.cap * 1.6); c.lineWidth = Math.max(1.8, h * 0.075);
    c.beginPath(); c.moveTo(butt[0], butt[1]); c.lineTo(tip[0], tip[1]); c.stroke();
    c.strokeStyle = rgba(255, 226, 170, 0.95 * flick); c.lineWidth = Math.max(0.9, h * 0.035);
    c.beginPath(); c.moveTo(lerp(butt[0], tip[0], 0.58), lerp(butt[1], tip[1], 0.58)); c.lineTo(lerp(butt[0], tip[0], 0.97), lerp(butt[1], tip[1], 0.97)); c.stroke();
    c.strokeStyle = rgba(60, 80, 50, 0.9); c.lineWidth = Math.max(0.9, h * 0.03);
    c.beginPath();
    for (const k of [0.2, 0.44, 0.66, 0.86]) { const jx = lerp(butt[0], tip[0], k), jy = lerp(butt[1], tip[1], k); c.moveTo(jx - h * 0.045, jy - h * 0.012); c.lineTo(jx + h * 0.045, jy + h * 0.012); }
    c.stroke();
    /* one spark getting out at the top */
    const sp = S.held ? 0.5 : (S.t * 0.9) % 1;
    c.fillStyle = rgba(255, 210, 140, (1 - sp) * 0.9);
    c.beginPath(); c.arc(tip[0] + Math.sin(sp * 7) * h * 0.06, tip[1] - sp * h * 0.36, rpos(Math.max(0.9, h * 0.03)), 0, TAU); c.fill();
  }
  c.restore();
}
