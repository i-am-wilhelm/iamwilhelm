/**
 * The Only Sighted One: the liver. The organ itself, drawn in his side:
 * the great right lobe and the small left one, the ligament between them,
 * the gall bladder under the edge. By day it is eaten down from its lower
 * margin, bite by bite, and by night it grows back, in step with the
 * gauge at the edge of the page.
 */
import { TAU, clamp01, hash, lerp, rpos, seg } from '../kit';
import { layer, rgba } from './scene';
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
  const m = clamp01(S.P.mirror);
  return { x: S.fx - S.u * lerp(0.14, 0.5, m), y: S.fy - S.u * lerp(1.5, 1.6, m), w: S.u * 0.5 * (1 + 2.3 * m) };
}

/** The organ changes only as the page is scrolled, so it is painted when its state has moved a step and kept until the next. */
export function drawLiver(S: Scene) {
  const P = S.P, there = 1 - seg(P.end, 0.3, 0.8);
  if (there <= 0.01) return;
  const { x, y, w } = liverAt(S), r = w * 0.62 + S.u * 0.3;
  const m = clamp01(P.mirror);
  const key = `${Math.round(clamp01(P.ember) * 120)}|${Math.round(there * 20)}|${Math.round(m * 60)}`;
  layer(S, 'liver', key, paint, [x - r, y - r, r * 2, r * 2]);
  /* the Timaeus: polished and bright, with small images playing across it */
  if (m > 0.02) {
    const { c } = S;
    c.save(); c.globalAlpha = there * (S.tight ? 0.5 : 1);
    c.translate(x, y); c.scale(rpos(w), rpos(w)); c.rotate(-0.12);
    organ(c); c.clip(); images(S, m);
    c.restore();
  }
}

function paint(S: Scene) {
  const { c } = S, P = S.P;
  const there = 1 - seg(P.end, 0.3, 0.8);
  const { x, y, w } = liverAt(S);
  const full = clamp01(P.ember), eaten = 1 - full;
  const m = clamp01(P.mirror);
  const beat = 1;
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
/**
 * The small images the mind throws down onto the liver: what he foresees.
 * A hearth, a house, a bird, an arrow, a star, drifting slowly across the
 * polished surface, in the organ's own unit box.
 */
function images(S: Scene, m: number) {
  const { c } = S;
  c.lineWidth = 0.014; c.lineCap = 'round'; c.lineJoin = 'round';
  for (let i = 0; i < 7; i++) {
    const speed = 0.018 + hash(i * 3.1) * 0.02;
    const u0 = (hash(i * 7.7) + (S.held ? 0 : S.t * speed)) % 1;
    const x = lerp(-0.56, 0.56, u0), y = lerp(-0.24, 0.2, hash(i * 5.3)) - x * 0.12, s = 0.06 + hash(i * 2.2) * 0.03;
    c.strokeStyle = rgba(96, 40, 30, 0.75 * m * Math.sin(u0 * Math.PI));
    c.beginPath();
    switch (i % 5) {
      case 0: /* a flame on a hearth */
        c.moveTo(x - s, y + s); c.lineTo(x + s, y + s);
        c.moveTo(x, y + s * 0.9); c.quadraticCurveTo(x - s * 0.9, y, x, y - s * 1.1); c.quadraticCurveTo(x + s * 0.9, y, x, y + s * 0.9); break;
      case 1: /* a house */
        c.moveTo(x - s, y + s); c.lineTo(x - s, y - s * 0.1); c.lineTo(x, y - s); c.lineTo(x + s, y - s * 0.1); c.lineTo(x + s, y + s); c.closePath(); break;
      case 2: /* a bird */
        c.moveTo(x - s * 1.2, y - s * 0.3); c.quadraticCurveTo(x - s * 0.5, y - s * 0.9, x, y); c.quadraticCurveTo(x + s * 0.5, y - s * 0.9, x + s * 1.2, y - s * 0.3); break;
      case 3: /* an arrow */
        c.moveTo(x - s * 1.3, y + s * 0.4); c.lineTo(x + s * 1.3, y - s * 0.4); c.moveTo(x + s * 0.7, y - s * 0.6); c.lineTo(x + s * 1.3, y - s * 0.4); c.lineTo(x + s * 0.9, y + s * 0.1); break;
      default: /* a star */
        for (let k = 0; k < 4; k++) { const a = k * Math.PI / 4; c.moveTo(x - Math.cos(a) * s, y - Math.sin(a) * s); c.lineTo(x + Math.cos(a) * s, y + Math.sin(a) * s); }
    }
    c.stroke();
  }
}
