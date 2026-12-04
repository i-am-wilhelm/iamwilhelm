/**
 * The Only Sighted One: the eagle. Two drawings of one bird. On the wing
 * it is seen from below: long wings ending in spread, fingered primaries,
 * a fanned tail, the head and hooked beak out in front, and a wingbeat.
 * Landed, it is seen from the side: upright, wings half open to keep its
 * balance, head down at its work.
 */
import { clamp01, lerp, rpos } from '../kit';
import { rgba } from './scene';

const BODY = '#05060b';

/** Dark mass with a thin lit edge, so it reads against night and against dawn. */
function ink(c: CanvasRenderingContext2D, paths: Path2D[], alpha: number, rim: number, w: number) {
  c.lineJoin = 'round';
  c.strokeStyle = rgba(236, 196, 132, rim * alpha); c.lineWidth = w;
  for (const p of paths) c.stroke(p);
  c.fillStyle = BODY; c.globalAlpha = clamp01(alpha);
  for (const p of paths) c.fill(p);
  c.globalAlpha = 1;
}

/** One wing seen from below, root at the origin, reaching along +y by `span`. `fold` 0..1 pulls the hand back. */
function wing(s: number, span: number, fold: number) {
  const p = new Path2D();
  const L = s * 2.5 * span, sweep = s * (0.15 + 0.5 * fold);
  /* leading edge: shoulder, wrist, then five primaries, each a separate finger */
  p.moveTo(s * 0.3, s * 0.08);
  p.quadraticCurveTo(s * 0.62, L * 0.34, s * 0.42 - sweep * 0.3, L * 0.62);
  const fingers = 5;
  for (let i = 0; i < fingers; i++) {
    const k = i / (fingers - 1);
    const bx = s * 0.36 - sweep * 0.3 - k * s * 0.62, by = L * (0.64 - k * 0.05);
    const tx = bx + s * (0.16 - k * 0.5) - sweep * 0.5, ty = L * (1 - k * 0.13) - (k > 0.7 ? L * 0.04 : 0);
    p.lineTo(bx + s * 0.06, by);
    p.quadraticCurveTo(tx + s * 0.1, lerp(by, ty, 0.7), tx, ty);
    p.quadraticCurveTo(tx - s * 0.12, lerp(by, ty, 0.6), bx - s * 0.1, by - L * 0.02);
  }
  /* trailing edge: secondaries, scalloped back to the body */
  const n = 4;
  for (let i = 1; i <= n; i++) {
    const k = i / n, x = s * (-0.36 - 0.26 * (1 - k)) - sweep * 0.25 * (1 - k), y = L * 0.56 * (1 - k) + s * 0.1;
    p.quadraticCurveTo(x - s * 0.12, y + L * 0.07, x, y);
  }
  p.closePath();
  return p;
}

/**
 * The bird on the wing, heading along +x. `s` is about a third of the
 * half-span; `flap` is the phase of the beat.
 */
export function eagleSoar(c: CanvasRenderingContext2D, cx: number, cy: number, s: number, rot: number, flap: number, alpha: number, rim = 0.35) {
  s = rpos(s); if (s < 1 || alpha <= 0.004) return;
  const beat = Math.cos(flap), span = 0.86 + 0.14 * beat, fold = 0.5 - 0.5 * beat;
  c.save(); c.translate(cx, cy); c.rotate(rot);
  const parts: Path2D[] = [];
  /* tail: a fan of five feathers */
  const tail = new Path2D();
  tail.moveTo(-s * 0.55, -s * 0.16);
  for (let i = 0; i < 5; i++) {
    const a = lerp(-0.42, 0.42, i / 4), r = s * (1.25 - Math.abs(a) * 0.35);
    tail.lineTo(-s * 0.6 - Math.cos(a) * r + s * 0.1, Math.sin(a) * r - s * 0.07);
    tail.lineTo(-s * 0.6 - Math.cos(a) * r, Math.sin(a) * r + s * 0.07);
  }
  tail.lineTo(-s * 0.55, s * 0.16); tail.closePath(); parts.push(tail);
  /* body, neck and head */
  const body = new Path2D();
  body.ellipse(0, 0, s * 0.8, s * 0.27, 0, 0, Math.PI * 2); parts.push(body);
  const head = new Path2D();
  head.ellipse(s * 0.92, 0, s * 0.27, s * 0.2, 0, 0, Math.PI * 2); parts.push(head);
  /* the beak: out, and hooked over at the tip */
  const beak = new Path2D();
  beak.moveTo(s * 1.1, -s * 0.11); beak.quadraticCurveTo(s * 1.42, -s * 0.1, s * 1.5, s * 0.08);
  beak.quadraticCurveTo(s * 1.36, s * 0.04, s * 1.1, s * 0.1); beak.closePath(); parts.push(beak);
  const up = wing(s, span, fold);
  parts.push(up);
  const m = new DOMMatrix([1, 0, 0, -1, 0, 0]);
  const down = new Path2D(); down.addPath(up, m); parts.push(down);
  ink(c, parts, alpha, rim, Math.max(1, s * 0.07));
  c.restore();
}

/**
 * The bird landed, feet at (x, y), facing +x. `open` 0..1 is how far the
 * wings are raised (1 as it lands or lifts, about 0.25 while it feeds);
 * `bow` 0..1 puts the head down.
 */
export function eaglePerch(c: CanvasRenderingContext2D, x: number, y: number, s: number, open: number, bow: number, flap: number, alpha: number, rim = 0.4) {
  s = rpos(s); if (s < 1 || alpha <= 0.004) return;
  open = clamp01(open); bow = clamp01(bow);
  c.save(); c.translate(x, y);
  const parts: Path2D[] = [];
  /* legs and feet */
  const legs = new Path2D();
  legs.moveTo(-s * 0.02, -s * 0.5); legs.lineTo(s * 0.12, 0); legs.lineTo(s * 0.3, s * 0.02); legs.lineTo(s * 0.02, s * 0.05); legs.lineTo(-s * 0.2, -s * 0.45); legs.closePath(); parts.push(legs);
  /* tail, down behind */
  const tail = new Path2D();
  tail.moveTo(-s * 0.28, -s * 0.62); tail.lineTo(-s * 0.84, s * 0.2); tail.lineTo(-s * 0.62, s * 0.26); tail.lineTo(-s * 0.4, s * 0.16); tail.lineTo(-s * 0.02, -s * 0.5); tail.closePath(); parts.push(tail);
  /* body: leaning forward over the feet */
  const lean = 0.5 + 0.25 * bow;
  const body = new Path2D();
  body.ellipse(s * 0.05, -s * 0.92, s * 0.4, s * 0.72, lean, 0, Math.PI * 2); parts.push(body);
  /* neck and head, the beak hooked */
  const hx = s * (0.62 + 0.1 * bow), hy = -s * (1.52 - 0.5 * bow);
  const neck = new Path2D();
  neck.moveTo(s * 0.2, -s * 1.5); neck.lineTo(hx, hy - s * 0.16); neck.lineTo(hx + s * 0.05, hy + s * 0.18); neck.lineTo(s * 0.42, -s * 1.02); neck.closePath(); parts.push(neck);
  const head = new Path2D(); head.ellipse(hx, hy, s * 0.22, s * 0.19, 0.3 + bow * 0.6, 0, Math.PI * 2); parts.push(head);
  const dir = 0.25 + bow * 0.9;
  const bx = hx + Math.cos(dir) * s * 0.2, by = hy + Math.sin(dir) * s * 0.2;
  const beak = new Path2D();
  beak.moveTo(bx - Math.sin(dir) * s * 0.1, by + Math.cos(dir) * s * 0.1 - s * 0.16);
  beak.quadraticCurveTo(bx + Math.cos(dir) * s * 0.36, by + Math.sin(dir) * s * 0.2 - s * 0.1, bx + Math.cos(dir + 0.7) * s * 0.34, by + Math.sin(dir + 0.7) * s * 0.34);
  beak.quadraticCurveTo(bx + Math.cos(dir) * s * 0.12, by + Math.sin(dir) * s * 0.16, bx - Math.sin(dir) * s * 0.02, by + s * 0.1); beak.closePath(); parts.push(beak);
  /* the wings: folded along the back, or thrown up and open */
  const beat = Math.sin(flap) * 0.22 * open;
  for (const side of [0, 1]) {
    const lift = lerp(0.12, 1, open) + beat * (side ? 1 : 0.8), back = side ? 0.16 : -0.1;
    const rx = s * (0.0 + back), ry = -s * 1.36;
    const ang = lerp(2.05, -1.95 - back, lift);   /* down the back when folded, up and behind when open */
    const len = s * lerp(1.5, 2.3, open);
    const ux = Math.cos(ang), uy = Math.sin(ang), nx = -uy, ny = ux;
    const w = new Path2D();
    w.moveTo(rx, ry);
    w.quadraticCurveTo(rx + ux * len * 0.5 + nx * s * 0.34, ry + uy * len * 0.5 + ny * s * 0.34, rx + ux * len, ry + uy * len);
    /* fingers along the hand */
    for (let i = 1; i <= 4; i++) {
      const k = i / 4, fx2 = rx + ux * len * (1 - k * 0.2) - nx * s * (0.16 + k * 0.5) * (0.4 + open * 0.6), fy2 = ry + uy * len * (1 - k * 0.2) - ny * s * (0.16 + k * 0.5) * (0.4 + open * 0.6);
      w.lineTo(fx2 + ux * s * 0.06, fy2 + uy * s * 0.06); w.lineTo(fx2 - ux * s * 0.12 + nx * s * 0.07, fy2 - uy * s * 0.12 + ny * s * 0.07);
    }
    w.quadraticCurveTo(rx + ux * len * 0.3 - nx * s * 0.6, ry + uy * len * 0.3 - ny * s * 0.6, rx - s * 0.1, ry + s * 0.5);
    w.closePath(); parts.push(w);
  }
  ink(c, parts, alpha, rim, Math.max(1, s * 0.07));
  c.restore();
}
