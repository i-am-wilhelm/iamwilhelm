/**
 * The Keeper and the Flame: the stairs. For the liturgy the tower is
 * opened: its wall cut away, and inside it the spiral stair winding up
 * round its newel to the lantern. Each of the three commands lights one
 * tread, higher than the last, and leaves the treads under it warm.
 */
import { clamp01, lerp, reach, reduce, smooth } from '../kit';
import { ln, rgba, span } from './scene';
import type { Scene } from './scene';

const TREADS = 12, LIT = [2, 6, 10];

export function drawStairs(K: Scene) {
  const { c, lx, ly, hz } = K;
  const open = smooth(span(ln('liturgy', 1), ln('wheel', 1), 0.92, 0.66, 0.5, 0.2)) * (1 - K.d);
  if (open <= 0.01) return;
  /* how far up he has got: one step of this for each command as it comes up */
  const said = [2, 3, 4].map((n) => smooth(reach(ln('liturgy', n), 0.86, 0.62)));
  const base = hz + 6, top = ly + 12, hgt = base - top;
  if (!(hgt > 20)) return;
  const cw = Math.max(46, Math.min(124, K.tw * 3.4)), cap = K.cap;
  /* the cut is wider than the tower it opens, so it can be read; it narrows upward as the tower does */
  const half = (y: number) => lerp(cw * 0.5, cw * 0.34, (base - y) / hgt), wall = Math.max(3, cw * 0.09);
  c.save();
  c.globalAlpha = open;
  c.lineCap = 'round'; c.lineJoin = 'round';
  /* the hollow of the tower */
  c.beginPath(); c.moveTo(lx - half(base), base); c.lineTo(lx + half(base), base); c.lineTo(lx + half(top), top); c.lineTo(lx - half(top), top); c.closePath();
  c.fillStyle = 'rgba(9,10,16,.94)'; c.fill();
  /* the wall, cut through: two bands of stone with the courses showing */
  for (const side of [-1, 1]) {
    c.beginPath();
    c.moveTo(lx + side * half(base), base); c.lineTo(lx + side * half(top), top); c.lineTo(lx + side * (half(top) - wall), top); c.lineTo(lx + side * (half(base) - wall), base); c.closePath();
    c.fillStyle = rgba([92, 88, 96], Math.min(cap, 0.5)); c.fill();
    c.strokeStyle = rgba([200, 192, 184], Math.min(cap, 0.5)); c.lineWidth = 1; c.stroke();
    c.beginPath();
    for (let i = 1; i < 9; i++) { const y = lerp(base, top, i / 9); c.moveTo(lx + side * half(y), y); c.lineTo(lx + side * (half(y) - wall), y); }
    c.strokeStyle = rgba([20, 20, 28], 0.6); c.stroke();
  }
  /* the newel */
  c.strokeStyle = rgba([170, 164, 160], Math.min(cap, 0.42)); c.lineWidth = Math.max(1.2, cw * 0.03);
  c.beginPath(); c.moveTo(lx, base); c.lineTo(lx, top + 2); c.stroke();
  /* the treads: a winding stair seen from the side, each tread swinging from the far wall round to the near one */
  const step = hgt / (TREADS + 1), flick = reduce ? 1 : 0.9 + 0.1 * Math.sin(K.t * 9);
  const rail: [number, number][] = [];
  for (let k = 0; k < TREADS; k++) {
    const y = base - (k + 1) * step, ang = k * (Math.PI / 3) + 0.4, reachX = Math.sin(ang) * (half(y) - wall - 1), near = Math.cos(ang) > 0;
    rail.push([lx + reachX, y - step * 0.7]);
    /* is this the tread a command lights, or one already climbed? */
    let glow = 0, warm = 0;
    LIT.forEach((idx, j) => { if (k === idx) glow = Math.max(glow, said[j]); else if (k < idx) warm = Math.max(warm, said[j]); });
    const dim = near ? 0.5 : 0.24;
    c.strokeStyle = glow > 0.02 ? rgba([255, 204, 120], Math.min(cap, lerp(dim, 0.98, glow)) * (glow > 0.9 ? flick : 1))
      : rgba(lerpCol([196, 188, 180], [226, 170, 110], warm), Math.min(cap, dim + 0.12 * warm));
    c.lineWidth = glow > 0.02 ? Math.max(2, cw * 0.05) : Math.max(1.2, cw * 0.03);
    c.beginPath(); c.moveTo(lx, y); c.lineTo(lx + reachX, y); c.stroke();
    if (glow > 0.02) {
      /* the light a lit tread throws on the wall beside it */
      const g = c.createRadialGradient(lx + reachX * 0.5, y, 0, lx + reachX * 0.5, y, cw * 0.36);
      g.addColorStop(0, rgba([255, 196, 110], Math.min(cap, 0.5) * glow)); g.addColorStop(1, rgba([255, 196, 110], 0));
      c.fillStyle = g; c.fillRect(lx - cw * 0.5, y - cw * 0.36, cw, cw * 0.72);
    }
  }
  /* the handrail, following the treads' outer ends up */
  c.beginPath(); rail.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.strokeStyle = rgba([196, 188, 180], Math.min(cap, 0.22)); c.lineWidth = 1; c.stroke();
  /* a landing under the lantern */
  c.strokeStyle = rgba([200, 192, 184], Math.min(cap, 0.5)); c.lineWidth = 1.4;
  c.beginPath(); c.moveTo(lx - half(top), top); c.lineTo(lx + half(top), top); c.stroke();
  c.restore();
}

function lerpCol(a: number[], b: number[], k: number) { const q = clamp01(k); return [Math.round(lerp(a[0], b[0], q)), Math.round(lerp(a[1], b[1], q)), Math.round(lerp(a[2], b[2], q))]; }
