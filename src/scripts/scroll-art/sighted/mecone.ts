/**
 * The Only Sighted One: Mecone. The two portions, side by side on the
 * ground at the foot of the picture. On the left the bones, dressed in
 * bright fat: a shining dome with the knuckle ends showing under its
 * edge. On the right the paunch, dull and tied at the neck, and through
 * one slit in it the good meat.
 */
import { TAU, clamp01, rpos, seg } from '../kit';
import { layer, rgba } from './scene';
import type { Scene } from './scene';

/** A long bone: a shaft with a knuckle of two knobs at each end. */
function bone(c: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, r: number) {
  const a = Math.atan2(y2 - y1, x2 - x1), nx = -Math.sin(a) * r * 0.6, ny = Math.cos(a) * r * 0.6;
  c.lineWidth = rpos(r * 0.9); c.lineCap = 'round';
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
  c.beginPath();
  for (const [x, y] of [[x1, y1], [x2, y2]]) { c.moveTo(x + nx + r * 0.7, y + ny); c.arc(x + nx, y + ny, rpos(r * 0.7), 0, TAU); c.moveTo(x - nx + r * 0.7, y - ny); c.arc(x - nx, y - ny, rpos(r * 0.7), 0, TAU); }
  c.fill();
}

/** Where the two portions lie, and their unit. */
function place(S: Scene) {
  return { s: S.u * (S.tight ? 0.6 : 0.62), cx: S.tight ? S.W * 0.36 : S.W * 0.25, gy: S.tight ? S.H * 0.95 : S.H * 0.925 };
}

/** Nothing here moves on its own: it is painted as the reader scrolls it in, and then kept. */
export function drawMecone(S: Scene) {
  const m = clamp01(S.P.mecone);
  if (m <= 0.02) return;
  const { s, cx, gy } = place(S), pad = S.u * 0.4;
  layer(S, 'mecone', String(Math.round(m * 60)), paint, [cx - 2.6 * s - pad, gy - 1.1 * s - pad, 5.2 * s + pad * 2, 1.3 * s + pad * 2]);
}

function paint(S: Scene) {
  const { c, u } = S, m = clamp01(S.P.mecone);
  const { s, cx, gy } = place(S);
  const a1 = seg(m, 0, 0.6), a2 = seg(m, 0.3, 1), cap = S.cap;
  c.save();
  c.lineJoin = 'round';

  /* the ground they lie on */
  c.strokeStyle = rgba(190, 170, 140, 0.3 * m * cap); c.lineWidth = 1;
  c.beginPath(); c.moveTo(cx - 2.5 * s, gy + 0.06 * s); c.lineTo(cx + 2.5 * s, gy + 0.06 * s); c.stroke();

  /* the left portion: bones, and the bright fat laid over them */
  const lx = cx - 1.25 * s;
  const ivory = rgba(226, 216, 190, 0.8 * a1 * cap * 1.4);
  c.strokeStyle = ivory; c.fillStyle = ivory;
  bone(c, lx - 1.02 * s, gy - 0.1 * s, lx + 0.4 * s, gy - 0.3 * s, s * 0.1);
  bone(c, lx - 0.4 * s, gy - 0.34 * s, lx + 1.04 * s, gy - 0.08 * s, s * 0.1);
  c.lineWidth = Math.max(1, s * 0.05);
  for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(lx + (0.1 + i * 0.16) * s, gy + 0.12 * s, rpos((0.74 - i * 0.12) * s), -1.2, -0.25); c.stroke(); }
  const fat = new Path2D();
  fat.moveTo(lx - 0.74 * s, gy - 0.2 * s);
  fat.bezierCurveTo(lx - 0.72 * s, gy - 0.86 * s, lx - 0.2 * s, gy - 1.06 * s, lx + 0.06 * s, gy - 1.0 * s);
  fat.bezierCurveTo(lx + 0.5 * s, gy - 0.94 * s, lx + 0.76 * s, gy - 0.62 * s, lx + 0.74 * s, gy - 0.22 * s);
  /* its lower edge runs in drips */
  for (let i = 0; i < 5; i++) {
    const x1 = lx + (0.74 - (i + 1) * 0.296) * s, xm = lx + (0.74 - (i + 0.5) * 0.296) * s, drop = (i % 2 ? 0.16 : 0.04) * s;
    fat.quadraticCurveTo(xm, gy - 0.2 * s + drop + 0.14 * s, x1, gy - 0.2 * s);
  }
  fat.closePath();
  const g = c.createLinearGradient(lx, gy - s, lx, gy);
  g.addColorStop(0, rgba(255, 246, 214, 0.95 * a1 * cap)); g.addColorStop(1, rgba(232, 184, 104, 0.9 * a1 * cap));
  c.shadowColor = rgba(255, 220, 150, 0.7 * a1); c.shadowBlur = S.tight ? 0 : u * 0.22;
  c.fillStyle = g; c.fill(fat);
  c.shadowBlur = 0;
  c.strokeStyle = rgba(255, 250, 232, 0.9 * a1 * cap); c.lineWidth = Math.max(1, s * 0.035);
  c.stroke(fat);
  /* the shine on it */
  c.lineCap = 'round'; c.lineWidth = Math.max(1.2, s * 0.07);
  c.beginPath(); c.moveTo(lx - 0.5 * s, gy - 0.56 * s); c.quadraticCurveTo(lx - 0.4 * s, gy - 0.86 * s, lx - 0.06 * s, gy - 0.9 * s); c.stroke();

  /* the right portion: the paunch, and the meat inside it */
  const rx = cx + 1.3 * s;
  const bag = new Path2D();
  bag.moveTo(rx - 0.88 * s, gy - 0.3 * s);
  bag.bezierCurveTo(rx - 0.92 * s, gy - 0.84 * s, rx - 0.1 * s, gy - 0.98 * s, rx + 0.42 * s, gy - 0.8 * s);
  bag.lineTo(rx + 0.74 * s, gy - 1.0 * s); bag.lineTo(rx + 0.9 * s, gy - 0.84 * s); bag.lineTo(rx + 0.66 * s, gy - 0.64 * s);
  bag.bezierCurveTo(rx + 1.0 * s, gy - 0.4 * s, rx + 0.96 * s, gy - 0.06 * s, rx + 0.5 * s, gy - 0.02 * s);
  bag.bezierCurveTo(rx, gy + 0.05 * s, rx - 0.82 * s, gy + 0.06 * s, rx - 0.88 * s, gy - 0.3 * s);
  bag.closePath();
  c.fillStyle = rgba(58, 44, 50, 0.9 * a2); c.fill(bag);
  c.strokeStyle = rgba(176, 150, 150, 0.7 * a2 * cap); c.lineWidth = Math.max(1, s * 0.04); c.stroke(bag);
  /* the tie at its neck, and the folds of the hide */
  c.beginPath(); c.moveTo(rx + 0.5 * s, gy - 0.9 * s); c.lineTo(rx + 0.74 * s, gy - 0.66 * s);
  c.moveTo(rx - 0.6 * s, gy - 0.2 * s); c.quadraticCurveTo(rx - 0.2 * s, gy - 0.02 * s, rx + 0.4 * s, gy - 0.16 * s);
  c.moveTo(rx - 0.66 * s, gy - 0.6 * s); c.quadraticCurveTo(rx - 0.4 * s, gy - 0.8 * s, rx - 0.04 * s, gy - 0.78 * s);
  c.stroke();
  /* the slit, and the red of the meat through it */
  const slit = new Path2D();
  slit.moveTo(rx - 0.46 * s, gy - 0.5 * s);
  slit.quadraticCurveTo(rx - 0.08 * s, gy - 0.74 * s, rx + 0.34 * s, gy - 0.44 * s);
  slit.quadraticCurveTo(rx - 0.1 * s, gy - 0.3 * s, rx - 0.46 * s, gy - 0.5 * s);
  slit.closePath();
  c.shadowColor = rgba(230, 70, 50, 0.8 * a2); c.shadowBlur = S.tight ? 0 : u * 0.16;
  c.fillStyle = rgba(206, 56, 46, 0.95 * a2 * cap * 1.3); c.fill(slit);
  c.shadowBlur = 0;
  c.strokeStyle = rgba(255, 170, 140, 0.6 * a2 * cap); c.lineWidth = Math.max(1, s * 0.03);
  c.beginPath(); c.moveTo(rx - 0.3 * s, gy - 0.5 * s); c.quadraticCurveTo(rx - 0.06 * s, gy - 0.6 * s, rx + 0.18 * s, gy - 0.47 * s); c.stroke();
  c.restore();
}
