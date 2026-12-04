/**
 * The Only Sighted One: the liver. The organ itself, drawn in his side:
 * the great right lobe and the small left one, the ligament between them,
 * the gall bladder under the edge. By day it is eaten down from its lower
 * margin, bite by bite, and by night it grows back, in step with the
 * gauge at the edge of the page.
 */
import { TAU, clamp01, lerp, rpos, seg } from '../kit';
import { rgba } from './scene';
import type { Scene } from './scene';

/** The organ's outline in a box one unit wide, centred, its long lobe to the viewer's left. */
function organ(c: CanvasRenderingContext2D) {
  c.beginPath();
  c.moveTo(-0.5, -0.04);
  c.bezierCurveTo(-0.5, -0.3, -0.22, -0.38, 0.06, -0.31);
  c.bezierCurveTo(0.28, -0.27, 0.5, -0.22, 0.5, -0.08);
  c.bezierCurveTo(0.5, 0.0, 0.38, 0.03, 0.24, 0.08);
  c.bezierCurveTo(0.08, 0.15, -0.08, 0.3, -0.28, 0.31);
  c.bezierCurveTo(-0.44, 0.31, -0.5, 0.16, -0.5, -0.04);
  c.closePath();
}

/** Where each bite is taken, in the organ's box: along the lower margin, working inward and up. */
const BITES: [number, number, number][] = [
  [-0.3, 0.34, 0.15], [-0.08, 0.26, 0.16], [0.14, 0.14, 0.15], [0.34, 0.07, 0.15],
  [-0.44, 0.16, 0.16], [-0.2, 0.08, 0.17], [0.04, -0.02, 0.17], [0.3, -0.1, 0.16], [-0.38, -0.12, 0.17],
];

/** Where the organ is and how wide: in his side, or held up large as the mirror. */
export function liverAt(S: Scene): { x: number; y: number; w: number } {
  const m = 0;
  return { x: S.fx - S.u * lerp(0.14, 0.5, m), y: S.fy - S.u * lerp(1.5, 1.6, m), w: S.u * 0.5 * (1 + 2.3 * m) };
}

export function drawLiver(S: Scene) {
  const { c } = S, P = S.P;
  const there = 1 - seg(P.end, 0.3, 0.8);
  if (there <= 0.01) return;
  const { x, y, w } = liverAt(S);
  const full = clamp01(P.ember), eaten = 1 - full;
  const m = 0;
  const beat = S.held ? 1 : 0.92 + 0.08 * Math.sin(S.t * 1.1);
  c.save();
  /* on a phone it lies under the text, so it never comes up past half strength */
  c.globalAlpha = there * (S.tight ? 0.5 : 1);
  c.translate(x, y); c.scale(rpos(w), rpos(w)); c.rotate(-0.12);

  /* what is left of it: everything outside the bites */
  const n = eaten * BITES.length;
  c.save();
  for (let i = 0; i < BITES.length; i++) {
    const k = clamp01(n - i); if (k <= 0) break;
    const [bx, by, br] = BITES[i];
    c.beginPath(); c.rect(-2, -2, 4, 4); c.arc(bx, by, rpos(br * (0.35 + 0.65 * k)), 0, TAU); c.clip('evenodd');
  }
  const g = c.createRadialGradient(-0.12, -0.12, 0.02, -0.05, -0.02, 0.62);
  g.addColorStop(0, rgba(255, lerp(196, 240, m), lerp(150, 214, m), 0.98));
  g.addColorStop(0.45, rgba(lerp(232, 250, m), lerp(96, 200, m), lerp(60, 150, m), 0.95));
  g.addColorStop(1, rgba(lerp(150, 214, m), lerp(36, 130, m), lerp(44, 96, m), 0.92));
  c.fillStyle = g; organ(c); c.fill();
  c.restore();

  /* drawn over the mass, inside the organ's own outline */
  c.save(); organ(c); c.clip();
  /* the raw edge of every bite */
  c.lineWidth = 0.035; c.strokeStyle = rgba(96, 12, 22, 0.9);
  for (let i = 0; i < BITES.length; i++) {
    const k = clamp01(n - i); if (k <= 0) break;
    const [bx, by, br] = BITES[i];
    c.beginPath(); c.arc(bx, by, rpos(br * (0.35 + 0.65 * k)), 0, TAU); c.stroke();
  }
  /* the ligament that parts the lobes, and the sheen along the dome */
  c.strokeStyle = rgba(120, 30, 34, 0.55 * (1 - m * 0.6)); c.lineWidth = 0.022; c.lineCap = 'round';
  c.beginPath(); c.moveTo(0.1, -0.31); c.quadraticCurveTo(0.02, -0.1, 0.1, 0.12); c.stroke();
  c.strokeStyle = rgba(255, 236, 214, (0.35 + 0.5 * m) * full); c.lineWidth = 0.03 + 0.02 * m;
  c.beginPath(); c.moveTo(-0.4, -0.12); c.quadraticCurveTo(-0.3, -0.3, -0.04, -0.27); c.stroke();
  c.restore();

  /* the gall bladder, under the edge of the right lobe, while that edge is still there */
  const gb = clamp01(1 - n * 0.9);
  if (gb > 0.02) {
    c.fillStyle = rgba(120, 150, 96, 0.8 * gb * (1 - m * 0.5));
    c.beginPath(); c.ellipse(-0.14, 0.3, 0.05, 0.09, 0.5, 0, TAU); c.fill();
  }
  /* its outline, glowing */
  c.shadowColor = rgba(255, 150, 90, 0.8 * full * beat); c.shadowBlur = S.u * 0.2 * full;
  c.strokeStyle = rgba(255, lerp(190, 236, m), lerp(150, 210, m), (0.5 + 0.4 * full) * beat * (S.tight ? 0.8 : 1)); c.lineWidth = 0.026;
  organ(c); c.stroke();
  c.restore();
}
