/**
 * The Only Sighted One: Prometheus. A body with weight: he hangs a little
 * from his arms, which are pulled wide to the pinnacle and the wall, one
 * knee giving, the head turned down and left toward the valley. A vase
 * painter's silhouette: one dark mass, lit along its edge by the ember in
 * his side and by the dawn.
 */
import { clamp01, lerp, memo, seg } from '../kit';
import { layer, rgba } from './scene';
import type { Scene } from './scene';

/** A limb: two joints and the thickness at each. */
function limb(x1: number, y1: number, r1: number, x2: number, y2: number, r2: number) {
  const p = new Path2D(), a = Math.atan2(y2 - y1, x2 - x1);
  p.arc(x1, y1, Math.max(0, r1), a + Math.PI / 2, a - Math.PI / 2);
  p.arc(x2, y2, Math.max(0, r2), a - Math.PI / 2, a + Math.PI / 2);
  p.closePath();
  return p;
}

/** Where his wrists are, for the chains. */
export function wrists(S: Scene): { l: [number, number]; r: [number, number]; ankle: [number, number] } {
  const { fx, fy, u } = S;
  return { l: [fx - 0.94 * u, fy - 2.42 * u], r: [fx + 0.86 * u, fy - 2.48 * u], ankle: [fx + 0.22 * u, fy - 0.1 * u] };
}

/** He does not move, and the light on him only changes with the scroll: painted when that has moved a step. */
export function drawFigure(S: Scene) {
  const { fx, fy, u } = S, there = 1 - seg(S.P.end, 0.3, 0.8);
  if (there <= 0.01) return;
  layer(S, 'figure', `${Math.round(clamp01(S.P.ember) * 40)}|${Math.round(S.d * 40)}|${Math.round(there * 20)}`, paint, [fx - 1.3 * u, fy - 2.8 * u, 2.5 * u, 2.95 * u]);
}

function paint(S: Scene) {
  const { c, fx, fy, u, d } = S, P = S.P;
  const there = 1 - seg(P.end, 0.3, 0.8);
  const X = (v: number) => fx + v * u, Y = (v: number) => fy + v * u;
  /* his outline does not move, so it is built once for a given screen */
  const parts = memo(`sighted-figure-${S.W}x${S.H}`, () => {
  const parts: Path2D[] = [];
  const L = (x1: number, y1: number, r1: number, x2: number, y2: number, r2: number) => parts.push(limb(X(x1), Y(y1), r1 * u, X(x2), Y(y2), r2 * u));

  /* legs: the left one bearing, the right knee let go */
  L(-0.16, -1.02, 0.145, -0.26, -0.52, 0.1); L(-0.26, -0.52, 0.1, -0.2, -0.07, 0.062); L(-0.2, -0.05, 0.065, -0.4, -0.03, 0.045);
  L(0.16, -1.0, 0.145, 0.36, -0.56, 0.1); L(0.36, -0.56, 0.1, 0.22, -0.08, 0.062); L(0.22, -0.05, 0.065, 0.42, -0.03, 0.045);
  /* hips and the trunk: wide at the shoulders, drawn in at the waist */
  const torso = new Path2D();
  torso.moveTo(X(-0.3), Y(-1.04));
  torso.bezierCurveTo(X(-0.3), Y(-1.2), X(-0.24), Y(-1.3), X(-0.27), Y(-1.45));
  torso.bezierCurveTo(X(-0.34), Y(-1.62), X(-0.4), Y(-1.8), X(-0.45), Y(-1.97));
  torso.bezierCurveTo(X(-0.3), Y(-2.07), X(-0.14), Y(-2.07), X(-0.02), Y(-2.04));
  torso.bezierCurveTo(X(0.14), Y(-2.08), X(0.3), Y(-2.06), X(0.44), Y(-1.97));
  torso.bezierCurveTo(X(0.4), Y(-1.78), X(0.34), Y(-1.6), X(0.28), Y(-1.44));
  torso.bezierCurveTo(X(0.25), Y(-1.3), X(0.32), Y(-1.2), X(0.32), Y(-1.02));
  torso.bezierCurveTo(X(0.2), Y(-0.9), X(-0.18), Y(-0.9), X(-0.3), Y(-1.04));
  torso.closePath(); parts.push(torso);
  /* arms: out and a little up, each elbow hanging below the line from shoulder to wrist */
  L(-0.4, -1.95, 0.12, -0.7, -2.1, 0.09); L(-0.7, -2.1, 0.09, -0.94, -2.42, 0.06);
  L(0.4, -1.95, 0.12, 0.66, -2.12, 0.09); L(0.66, -2.12, 0.09, 0.86, -2.48, 0.06);
  const handL = new Path2D(), handR = new Path2D();
  handL.ellipse(X(-0.99), Y(-2.51), 0.085 * u, 0.06 * u, 0.9, 0, Math.PI * 2);
  handR.ellipse(X(0.9), Y(-2.58), 0.085 * u, 0.06 * u, -1.0, 0, Math.PI * 2); parts.push(handL, handR);
  /* neck, and the head in profile: brow, nose, beard, turned to the valley and let fall */
  L(-0.03, -2.0, 0.09, -0.1, -2.2, 0.08);
  const head = new Path2D();
  head.moveTo(X(-0.02), Y(-2.5));
  head.bezierCurveTo(X(-0.2), Y(-2.55), X(-0.3), Y(-2.45), X(-0.31), Y(-2.37));
  head.lineTo(X(-0.37), Y(-2.27)); head.lineTo(X(-0.31), Y(-2.25)); head.lineTo(X(-0.33), Y(-2.19));
  head.bezierCurveTo(X(-0.32), Y(-2.1), X(-0.3), Y(-2.02), X(-0.24), Y(-1.98));
  head.bezierCurveTo(X(-0.14), Y(-2.02), X(0.0), Y(-2.1), X(0.06), Y(-2.22));
  head.bezierCurveTo(X(0.13), Y(-2.36), X(0.1), Y(-2.48), X(-0.02), Y(-2.5));
  head.closePath(); parts.push(head);

  return parts;
  });

  /* the lit edge first, then the mass over it: only the outline of the whole keeps the light */
  const e = clamp01(P.ember);
  c.save();
  c.globalAlpha = there;
  c.lineJoin = 'round';
  c.strokeStyle = rgba(lerp(255, 240, d), lerp(150, 190, d), lerp(90, 130, d), (0.16 + 0.34 * Math.max(e, d)) * S.cap);
  c.lineWidth = Math.max(1.4, u * 0.026);
  for (const p of parts) c.stroke(p);
  c.fillStyle = rgba(lerp(9, 30, d * 0.7), lerp(10, 28, d * 0.7), lerp(15, 32, d * 0.7), 1);
  for (const p of parts) c.fill(p);
  /* a few cut lines, as on a vase: the collarbones, the ribs under the breast, the loin */
  c.strokeStyle = rgba(236, 196, 150, (0.16 + 0.22 * e) * S.cap); c.lineWidth = Math.max(1, u * 0.014); c.lineCap = 'round';
  c.beginPath();
  c.moveTo(X(-0.3), Y(-1.93)); c.quadraticCurveTo(X(-0.16), Y(-1.86), X(-0.03), Y(-1.92)); c.quadraticCurveTo(X(0.14), Y(-1.86), X(0.3), Y(-1.93));
  c.moveTo(X(0.04), Y(-1.66)); c.quadraticCurveTo(X(0.16), Y(-1.58), X(0.28), Y(-1.62));
  c.moveTo(X(0.06), Y(-1.52)); c.quadraticCurveTo(X(0.16), Y(-1.46), X(0.26), Y(-1.5));
  c.moveTo(X(-0.24), Y(-1.08)); c.quadraticCurveTo(X(0), Y(-0.98), X(0.26), Y(-1.08));
  c.stroke();
  c.restore();
}
