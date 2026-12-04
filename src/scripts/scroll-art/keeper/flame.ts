/**
 * The Keeper and the Flame: the flame itself. Inside the glow there is a
 * burner, a wick, and a flame with a shape: a teardrop with a paler
 * heart, leaning a little, and swelling on her heartbeat, the same beat
 * the glow already keeps.
 */
import { reduce } from '../kit';
import { mix, rgba } from './scene';
import type { Scene } from './scene';

export function drawFlame(K: Scene) {
  const { c, lx, d } = K, y = K.ly - 3;
  const h = Math.max(11, Math.min(26, K.tw * 0.95)) * (0.72 + 0.16 * Math.min(2.4, Math.max(0, K.flame))) * K.beat;
  if (!(h > 1)) return;
  const sway = reduce ? 0 : Math.sin(K.t * 3.1) * h * 0.07 + Math.sin(K.t * 7.3) * h * 0.03;
  const w = h * 0.3, base = y + h * 0.36, tip = y - h * 0.62;
  c.save();
  c.lineCap = 'round'; c.lineJoin = 'round';
  /* the dark of the lamp behind it, so the flame has an edge inside all that light */
  const shade = c.createRadialGradient(lx, y - h * 0.1, 0, lx, y - h * 0.1, h * 0.8);
  shade.addColorStop(0, rgba(mix(K.col, [40, 10, 6], 0.82), 0.5 * (1 - d * 0.5))); shade.addColorStop(1, rgba([40, 10, 6], 0));
  c.fillStyle = shade; c.fillRect(lx - h * 0.8, y - h * 0.9, h * 1.6, h * 1.6);
  /* the burner and the wick */
  c.strokeStyle = rgba([24, 14, 10], 0.9); c.lineWidth = Math.max(1, h * 0.07);
  c.beginPath(); c.moveTo(lx - w * 0.9, base + h * 0.1); c.lineTo(lx + w * 0.9, base + h * 0.1); c.moveTo(lx, base + h * 0.1); c.lineTo(lx, base - h * 0.14); c.stroke();
  /* the flame */
  const body = (k: number) => {
    c.beginPath(); c.moveTo(lx, base);
    c.bezierCurveTo(lx + w * 1.5 * k, base - h * 0.16, lx + w * 0.8 * k + sway * 0.6, tip + h * 0.36, lx + sway, lerpY(base, tip, k));
    c.bezierCurveTo(lx - w * 0.8 * k + sway * 0.6, tip + h * 0.36, lx - w * 1.5 * k, base - h * 0.16, lx, base);
    c.closePath();
  };
  body(1);
  c.fillStyle = rgba(mix(K.col, [255, 244, 214], 0.55), 0.96 * (1 - d * 0.4)); c.fill();
  c.strokeStyle = rgba(mix(K.col, [255, 120, 60], 0.5), 0.6 * (1 - d * 0.4)); c.lineWidth = 1; c.stroke();
  body(0.56);
  c.fillStyle = rgba([255, 253, 244], 0.95 * (1 - d * 0.4)); c.fill();
  c.restore();
}

/** The inner flame is shorter as well as narrower. */
function lerpY(base: number, tip: number, k: number) { return base + (tip - base) * (0.42 + 0.58 * k); }
