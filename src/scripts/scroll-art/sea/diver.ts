/**
 * The diver. One small figure on a shot line down the right edge of the
 * page: hood and mask, a cylinder on the back, long fins, one hand on the
 * line and a lamp in the other. He goes down head first beside the reader,
 * turns at the bottom, and comes up head first. Past the last of the sun
 * his lamp is on, and what its pool falls on can be seen.
 *
 * He is in the yo-yo profile too: the white point that ran along the dive
 * line is now the same small figure, nose along the line.
 */
import { TAU, clamp01, lerp, reduce, smooth } from '../kit';
import { col, limb } from './stage';
import type { Stage } from './stage';
import type { Part } from './mount';

let turn = 0, started = false;

function back(S: Stage) {
  /* where the lamp's pool falls this frame: the animals drawn after ask for it */
  const d = S.depth, on = clamp01((d - 150) / 500);
  if (d < 3 || on <= 0) return;
  const u = S.phone ? 46 : 92, xL = S.W - (S.phone ? 13 : 62), y = S.H * 0.47;
  const dirY = lerp(1, -1, smooth(turn));
  S.lamp.x = xL - u * 2.3; S.lamp.y = y + dirY * u * 1.5; S.lamp.r = S.phone ? 150 : 320; S.lamp.a = 0.75 * on;
}

function front(S: Stage) {
  const { c, t, H } = S, d = S.depth;
  const want = S.up ? 1 : 0;
  if (!started || S.still) { turn = want; started = true; } else turn += clamp01(S.dt * 0.9) * (want - turn) * 2.2;
  const a = clamp01((d - 3) / 30);
  if (a <= 0.01) return;
  const u = S.phone ? 46 : 92, xL = S.W - (S.phone ? 13 : 62), y = H * 0.47;
  const dark = clamp01((d - 150) / 600);
  /* the shot line: a rope with a mark every few metres, running past as the page does */
  c.strokeStyle = col('214,232,238', (S.phone ? 0.2 : 0.34) * a); c.lineWidth = 1.2; c.beginPath();
  for (let yy = -10; yy <= H + 10; yy += 30) { const x = xL + Math.sin(yy * 0.006 + t * 0.4) * 3; if (yy < 0) c.moveTo(x, yy); else c.lineTo(x, yy); }
  c.stroke();
  c.fillStyle = col('214,232,238', (S.phone ? 0.3 : 0.5) * a);
  const off = ((-S.sy * 1) % 110 + 110) % 110;
  for (let yy = off - 110; yy < H + 20; yy += 110) c.fillRect(xL - 3 + Math.sin(yy * 0.006 + t * 0.4) * 3, yy, 6, 2);

  /* the figure, drawn head up; turned over for the way down */
  const flip = smooth(turn), rot = lerp(Math.PI, 0, flip);
  c.save(); c.translate(xL - u * 0.2, y + Math.sin(t * 0.8) * 2); c.rotate(-rot);
  /* he rolls as he turns, so the lamp stays on the side of the page */
  const roll = lerp(-1, 1, smooth(clamp01((flip - 0.3) / 0.4)));
  c.scale(Math.abs(roll) < 0.12 ? 0.12 * (roll < 0 ? -1 : 1) : roll, 1); c.globalAlpha = a;
  const kick = Math.sin(t * 2.2) * 0.07;
  const U = (v: number) => v * u;
  const parts: Path2D[] = [];
  const L = (x1: number, y1: number, r1: number, x2: number, y2: number, r2: number) => parts.push(limb(U(x1), U(y1), U(r1), U(x2), U(y2), U(r2)));
  /* the cylinder with its valve, on the side away from the page */
  L(0.105, -0.32, 0.048, 0.105, -0.02, 0.048); L(0.105, -0.38, 0.018, 0.105, -0.34, 0.018);
  /* legs and the long fins, kicking in turn */
  for (const k of [-1, 1]) {
    const kx = -0.02 + k * kick, ax = 0.01 - k * kick * 1.6;
    L(0, 0.0, 0.058, kx, 0.2, 0.046); L(kx, 0.2, 0.046, ax, 0.39, 0.032);
    const fin = new Path2D(); fin.moveTo(U(ax - 0.035), U(0.38)); fin.lineTo(U(ax - 0.07 - k * kick), U(0.66)); fin.lineTo(U(ax + 0.05 - k * kick), U(0.66)); fin.lineTo(U(ax + 0.035), U(0.38)); fin.closePath(); parts.push(fin);
  }
  /* trunk, hood, the arm on the line, the arm with the lamp */
  L(0, -0.29, 0.078, 0, -0.02, 0.07);
  L(0, -0.4, 0.072, 0, -0.38, 0.072);
  L(0.03, -0.27, 0.036, 0.13, -0.38, 0.03); L(0.13, -0.38, 0.03, 0.2, -0.47, 0.026);
  L(-0.03, -0.26, 0.036, -0.13, -0.2, 0.03); L(-0.13, -0.2, 0.03, -0.24, -0.25, 0.026);
  /* a lit edge on the side the light comes from, then the mass */
  c.strokeStyle = col('206,232,240', lerp(0.9, 0.7, dark)); c.lineWidth = 2.2; c.lineJoin = 'round'; for (const p of parts) c.stroke(p);
  c.fillStyle = 'rgb(5,16,24)'; for (const p of parts) c.fill(p);
  /* the mask's glass, the hose, two bands on the cylinder */
  c.fillStyle = col('170,226,246', 0.95); c.beginPath(); c.roundRect(U(-0.075), U(-0.435), U(0.07), U(0.05), U(0.012)); c.fill();
  c.strokeStyle = col('206,232,240', 0.8); c.lineWidth = 1; c.beginPath(); c.moveTo(U(-0.04), U(-0.36)); c.quadraticCurveTo(U(0.06), U(-0.3), U(0.105), U(-0.35)); c.stroke();
  c.fillStyle = col('255,196,90', 0.9); c.fillRect(U(0.06), U(-0.26), U(0.09), U(0.014)); c.fillRect(U(0.06), U(-0.1), U(0.09), U(0.014));
  /* the lamp in his hand, and its beam ahead of him toward the page */
  const hx = U(-0.26), hy = U(-0.26), on = clamp01((d - 150) / 500);
  c.fillStyle = 'rgb(5,16,24)'; c.save(); c.translate(hx, hy); c.rotate(-0.55); c.fillRect(U(-0.07), U(-0.022), U(0.09), U(0.044)); c.restore();
  if (on > 0.01) {
    const bl = S.phone ? 150 : 330, g = c.createRadialGradient(hx, hy, 0, hx, hy, bl);
    g.addColorStop(0, col('220,244,255', 0.6 * on)); g.addColorStop(0.2, col('190,232,255', 0.2 * on)); g.addColorStop(1, col('190,232,255', 0));
    c.fillStyle = g; c.globalAlpha = a * (S.phone ? 0.22 : 0.42);
    for (const k of [1, 0.7, 0.42]) { c.beginPath(); c.moveTo(hx, hy); c.arc(hx, hy, bl, Math.PI + 0.59 - 0.27 * k, Math.PI + 0.59 + 0.27 * k); c.closePath(); c.fill(); }
    c.globalAlpha = a;
    c.fillStyle = col('255,255,255', 0.95 * on); c.beginPath(); c.arc(hx - U(0.07) * 0.85, hy - U(0.07) * 0.5, 2.2, 0, TAU); c.fill();
  }
  c.restore();
  /* his breath: a string of bubbles every few seconds, always upward */
  if (!S.still) {
    const mx = xL - u * 0.25, my = y + (flip > 0.5 ? -1 : 1) * u * 0.38;
    for (let i = 0; i < 7; i++) {
      const q = ((t * 0.28 + i * 0.045) % 1), yy = my - q * H * 0.42, r = (1.2 + (i % 3) * 0.9) * (1 + q) * (S.phone ? 0.7 : 1);
      if (q > 0.6 && i % 2) continue;
      c.strokeStyle = col('226,244,250', 0.6 * a * (1 - q)); c.lineWidth = 1; c.beginPath(); c.arc(mx + Math.sin(t * 2 + i * 1.7 + q * 9) * (3 + q * 8) - i * 1.5, yy, r, 0, TAU); c.stroke();
    }
  }
}

/** The same figure, small, on the dive line of the profile. */
function profile() {
  const g = document.querySelector('.dive svg .diver') as SVGGElement | null;
  const line = document.querySelector('.dive svg .path') as SVGPolylineElement | null;
  if (!g || !line) return;
  const pts = (line.getAttribute('points') || '').trim().split(/\s+/).map((p) => p.split(',').map(Number));
  const lens: number[] = [0];
  for (let i = 1; i < pts.length; i++) lens.push(lens[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const total = lens[lens.length - 1];
  const place = (f: number) => {
    const d = f * total;
    let i = 1;
    while (i < pts.length - 1 && lens[i] < d) i++;
    const k = (d - lens[i - 1]) / (lens[i] - lens[i - 1] || 1), x = lerp(pts[i - 1][0], pts[i][0], k), y = lerp(pts[i - 1][1], pts[i][1], k);
    const an = (Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0]) * 180) / Math.PI;
    g.setAttribute('transform', `translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${an.toFixed(1)})`);
  };
  if (reduce) { place(0.62); return; }
  let on = false, t0 = 0;
  const tick = (now: number) => { if (!on) return; requestAnimationFrame(tick); try { place((((now - t0) / 10000) % 1 + 1) % 1); } catch { /* a bad frame must not stop it */ } };
  const svg = g.ownerSVGElement;
  if (svg && 'IntersectionObserver' in window) new IntersectionObserver((es) => es.forEach((e) => { const was = on; on = e.isIntersecting; if (on && !was) { t0 = t0 || performance.now(); requestAnimationFrame(tick); } })).observe(svg);
  else { on = true; t0 = performance.now(); requestAnimationFrame(tick); }
}

export const diver: Part = { setup: profile, back, front };
