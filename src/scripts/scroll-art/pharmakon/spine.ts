/**
 * PHARMAKON: the ladder of the spine. Down the side of the nave stands a
 * spine drawn as a ladder: ten vertebrae, largest at the foot, each with
 * its two side processes reaching out to the rails. The litany has ten
 * lines. Each lights one rung as it arrives, from the lowest up.
 */
import { clamp01, lerp, reach, reduce, rpos, smooth } from '../kit';
import { GOLD, L, rgba, span } from './nave';
import type { Nave } from './nave';

const RUNGS = 10;

export function drawSpine(N: Nave) {
  const { c, W, H, py } = N;
  const on = smooth(span(L('litany', 0), L('altars', 3), 0.96, 0.7, 0.5, 0.15));
  if (on <= 0.01 || !(W > 0 && H > 0)) return;
  const k = N.slim ? 0.72 : 1, x = W * (N.slim ? 0.9 : 0.91), y0 = py - 12, y1 = N.slim ? N.my + N.R + H * 0.07 : H * 0.1, pitch = (y0 - y1) / RUNGS;
  if (!(pitch > 8)) return;
  const cap = N.cap, flick = reduce ? 1 : 0.92 + 0.08 * Math.sin(N.t * 7);
  const at = (i: number) => ({ x: x + Math.sin((i / (RUNGS - 1)) * Math.PI * 1.7 + 0.5) * 9 * k, y: y0 - (i + 0.5) * pitch, w: lerp(15, 8.5, i / (RUNGS - 1)) * k });
  c.save();
  c.globalAlpha = on;
  c.lineCap = 'round'; c.lineJoin = 'round';
  /* the rails: the line the tips of the processes make, either side */
  for (const side of [-1, 1]) {
    c.beginPath();
    for (let i = 0; i < RUNGS; i++) { const v = at(i), px = v.x + side * v.w * 2.1, pyy = v.y - pitch * 0.12; i ? c.lineTo(px, pyy) : c.moveTo(px, pyy); }
    c.strokeStyle = rgba([196, 186, 222], Math.min(cap, 0.2)); c.lineWidth = 1; c.stroke();
  }
  let top = -1;
  const lit: number[] = [];
  for (let i = 0; i < RUNGS; i++) { lit[i] = smooth(reach(L('litany', i + 1), 0.86, 0.6)); if (lit[i] > 0.5) top = i; }
  for (let i = 0; i < RUNGS; i++) {
    const v = at(i), hh = Math.min(pitch * 0.27, v.w * 0.7), g = lit[i], newest = i === top ? flick : 0.8;
    if (g > 0.02) {
      const r = rpos(v.w * 3.2), gl = c.createRadialGradient(v.x, v.y, 0, v.x, v.y, r || 1);
      gl.addColorStop(0, rgba(GOLD, Math.min(cap, 0.4) * g * newest)); gl.addColorStop(1, rgba(GOLD, 0));
      c.fillStyle = gl; c.fillRect(v.x - r, v.y - r, r * 2, r * 2);
    }
    const ink = g > 0.02 ? rgba(lerpCol([196, 186, 222], [255, 222, 150], g), Math.min(cap, lerp(0.26, 0.98, g) * newest)) : rgba([196, 186, 222], Math.min(cap, 0.26));
    c.strokeStyle = ink; c.lineWidth = g > 0.02 ? 1.5 : 1;
    /* the body of the vertebra: a drum, waisted */
    c.beginPath();
    c.moveTo(v.x - v.w, v.y - hh); c.lineTo(v.x + v.w, v.y - hh); c.quadraticCurveTo(v.x + v.w * 0.78, v.y, v.x + v.w, v.y + hh);
    c.lineTo(v.x - v.w, v.y + hh); c.quadraticCurveTo(v.x - v.w * 0.78, v.y, v.x - v.w, v.y - hh);
    c.closePath();
    c.fillStyle = rgba([8, 6, 18], 0.7); c.fill(); c.stroke();
    /* its processes, out to the rails: the rung */
    c.beginPath();
    for (const side of [-1, 1]) { c.moveTo(v.x + side * v.w * 0.92, v.y - hh * 0.2); c.quadraticCurveTo(v.x + side * v.w * 1.6, v.y - hh * 0.2, v.x + side * v.w * 2.1, v.y - pitch * 0.12); }
    c.stroke();
    /* the disc between it and the next */
    if (i < RUNGS - 1) { c.strokeStyle = rgba([196, 186, 222], Math.min(cap, 0.16)); c.lineWidth = 1; c.beginPath(); c.moveTo(v.x - v.w * 0.7, v.y - pitch * 0.5); c.lineTo(v.x + v.w * 0.7, v.y - pitch * 0.5); c.stroke(); }
  }
  c.restore();
}

function lerpCol(a: number[], b: number[], k: number) { const q = clamp01(k); return [lerp(a[0], b[0], q), lerp(a[1], b[1], q), lerp(a[2], b[2], q)]; }
