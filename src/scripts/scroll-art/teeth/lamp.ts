/**
 * Questions Wearing Teeth: the lamp. A clay oil lamp of the kind Psyche
 * would have carried: a low round body, a nozzle with the wick in it, a ring
 * handle, the filling hole in the top. The kit's flame burns at the nozzle.
 *
 * At her paragraph the lamp's circle holds the oldest story about it: the
 * sleeper on his couch with a wing over the side, the girl bent over him
 * with the lamp, and the drop of hot oil at the nozzle about to fall.
 */
import { env } from './env';
import type { Hole, RGB } from './env';
import { phrase, reach } from '../kit';
import { flame } from '../flame';
import { TAU, blob, clamp, glow, lerp, lit, mix, oval, poly, rgb } from './pen';
import type { Light, Pt } from './pen';
import { bodyPath, ik, walkPose } from './figure';
import type { Joints } from './figure';

type C2 = CanvasRenderingContext2D;

/** The lamp itself, its nozzle toward +x, standing on (x, y). Returns where the wick is. */
export function clayLamp(c: C2, x: number, y: number, u: number, face: number, tilt = 0): Pt {
  c.save(); c.translate(x, y); c.rotate(tilt); c.scale(face, 1);
  const clay: RGB = [124, 62, 36], hi: RGB = [236, 150, 92];
  /* handle, body, nozzle, foot */
  c.strokeStyle = rgb(mix(clay, [0, 0, 0], 0.25)); c.lineWidth = u * 0.16; c.beginPath(); c.ellipse(-u * 0.92, -u * 0.3, u * 0.24, u * 0.27, 0, 0, TAU); c.stroke();
  const g = c.createLinearGradient(0, -u * 0.62, 0, u * 0.08); g.addColorStop(0, rgb(hi)); g.addColorStop(0.45, rgb(clay)); g.addColorStop(1, rgb(mix(clay, [0, 0, 0], 0.6)));
  c.fillStyle = g;
  c.beginPath(); c.moveTo(-u * 0.78, -u * 0.3); c.bezierCurveTo(-u * 0.76, -u * 0.72, u * 0.5, -u * 0.72, u * 0.72, -u * 0.46);
  c.lineTo(u * 1.32, -u * 0.5); c.quadraticCurveTo(u * 1.46, -u * 0.38, u * 1.3, -u * 0.26); c.lineTo(u * 0.7, -u * 0.12);
  c.bezierCurveTo(u * 0.4, u * 0.06, -u * 0.5, u * 0.06, -u * 0.78, -u * 0.3); c.closePath(); c.fill();
  c.fillStyle = rgb(mix(clay, [0, 0, 0], 0.5)); c.beginPath(); c.ellipse(-u * 0.05, u * 0.02, u * 0.4, u * 0.07, 0, 0, TAU); c.fill();
  /* the discus and its filling hole */
  c.strokeStyle = rgb(mix(clay, [0, 0, 0], 0.4), 0.9); c.lineWidth = Math.max(0.7, u * 0.045); c.beginPath(); c.ellipse(-u * 0.06, -u * 0.52, u * 0.42, u * 0.09, 0, Math.PI, TAU); c.stroke();
  c.fillStyle = 'rgb(20,8,6)'; c.beginPath(); c.ellipse(-u * 0.06, -u * 0.6, u * 0.13, u * 0.035, 0, 0, TAU); c.fill();
  c.restore();
  const cs = Math.cos(tilt), sn = Math.sin(tilt), lx = u * 1.3 * face, ly = -u * 0.5;
  return [x + lx * cs - ly * sn, y + lx * sn + ly * cs];
}

export function lamp(s: number, fogA: number) {
  const e = env(), c = e.ctx, { M } = e, S = e.S;
  if (fogA <= 0.05) return;
  const L = e.lampPos(), held = Math.hypot(L.x - S.hand.x, L.y - S.hand.y) < 3, T = e.reduce ? 0 : e.T;
  const u = Math.max(7, M * 0.016), dim = e.lampR(s) / (M * (e.coarse ? 0.3 : 0.26));
  const one = (x: number, y: number, a: number) => {
    c.globalAlpha = a;
    const w = clayLamp(c, x - u * 0.2, y + u * 0.42, u, 1);
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'lighter';
    glow(c, w[0], w[1] - u * 0.6, M * 0.07, [255, 190, 110], 0.7 * a * fogA);
    flame(c, w[0], w[1], u * 1.5 * clamp(dim, 0.55, 1.3), T, { a, halo: 0, seed: 3, w: 1.1 });
    c.globalCompositeOperation = 'source-over';
  };
  one(S.hand.x, S.hand.y, held ? fogA / 0.8 : 0.55 * fogA);
  /* carried by the pointer, the same lamp goes where the pointer goes */
  if (!held) one(L.x, L.y, fogA / 0.8);
}

/* ---------- Psyche ---------- */
let rP: Range | null | undefined, rL: Range | null | undefined;
function psycheA() {
  if (rP === undefined) rP = phrase(document.querySelector('#ceiling'), 'One night she lit a lamp');
  if (rL === undefined) rL = phrase(document.querySelector('#ceiling'), 'Cut over the doorway ahead');
  return reach(rP ?? null, 0.95, 0.6) * (1 - reach(rL ?? null, 1.0, 0.72));
}
function spot() { const e = env(), { W, H, M } = e; return e.wide ? { x: 0.735 * W, y: 0.44 * H, k: M * 0.5 } : { x: 0.5 * W, y: 0.36 * H, k: W * 0.78 }; }
export function lampHoles(s: number, holes: Hole[]) {
  if (s < 3.2 || s > 4.1) return;
  const a = psycheA(); if (a < 0.01) return;
  const q = spot(); holes.push([q.x - q.k * 0.05, q.y - q.k * 0.12, q.k * 0.78, 0.92 * a]);
}
function feather(c: C2, x: number, y: number, len: number, w: number, ang: number, col: string, edge: string) {
  c.save(); c.translate(x, y); c.rotate(ang);
  c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(len * 0.5, -w, len, 0); c.quadraticCurveTo(len * 0.55, w * 0.8, 0, 0); c.fillStyle = col; c.fill();
  c.strokeStyle = edge; c.lineWidth = 0.8; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(len * 0.5, -w, len, 0); c.stroke();
  c.restore();
}
export function psyche(s: number) {
  if (s < 3.2 || s > 4.1) return;
  const a = psycheA(); if (a < 0.01) return;
  const e = env(), c = e.ctx, T = e.reduce ? 0 : e.T, q = spot(), k = q.k, x0 = q.x, y0 = q.y + k * 0.2;
  c.save();
  /* her lamp is the only light in the picture */
  const girlX = x0 + k * 0.4, gk = k * 0.92, lampX = x0 - k * 0.02, lampY = y0 - k * 0.62 + Math.sin(T * 1.1) * k * 0.004;
  const Lt: Light = { x: lampX, y: lampY, col: [255, 206, 140], a: 1 };
  c.globalCompositeOperation = 'lighter'; glow(c, lampX, lampY, k * 0.62, [255, 170, 96], 0.3); c.globalCompositeOperation = 'source-over';

  /* the couch: a frame on turned legs, a bolster, the cloth hanging off the edge */
  const cy = y0, cl = x0 - k * 0.56, cr = x0 + k * 0.28;
  const couch = new Path2D();
  poly(couch, [[cl, cy], [cr, cy], [cr, cy + k * 0.05], [cl, cy + k * 0.05]]);
  for (const lx of [cl + k * 0.04, cr - k * 0.04]) { poly(couch, [[lx - k * 0.022, cy + k * 0.05], [lx + k * 0.022, cy + k * 0.05], [lx + k * 0.012, cy + k * 0.13], [lx + k * 0.026, cy + k * 0.16], [lx + k * 0.014, cy + k * 0.24], [lx - k * 0.014, cy + k * 0.24], [lx - k * 0.026, cy + k * 0.16], [lx - k * 0.012, cy + k * 0.13]]); }
  blob(couch, [[cl - k * 0.02, cy], [cl - k * 0.03, cy - k * 0.075], [cl + k * 0.06, cy - k * 0.1], [cl + k * 0.16, cy - k * 0.07], [cl + k * 0.17, cy]]);
  blob(couch, [[cl + k * 0.1, cy], [cr, cy], [cr + k * 0.01, cy + k * 0.09], [cr - k * 0.08, cy + k * 0.15], [cr - k * 0.2, cy + k * 0.1], [cr - k * 0.36, cy + k * 0.17], [cl + k * 0.2, cy + k * 0.09]], 0.4);
  lit(c, couch, [30, 18, 20], Lt, x0, cy, k * 0.006, 0.3);

  /* the wing: from his shoulder it arches up behind the bolster and falls over the head of the couch, long feathers last */
  const sh0: Pt = [cl + k * 0.22, cy - k * 0.09], pk: Pt = [cl - k * 0.02, cy - k * 0.5], tip: Pt = [cl - k * 0.22, cy + k * 0.04];
  const arc = (t: number): Pt => { const u = 1 - t; return [u * u * sh0[0] + 2 * u * t * pk[0] + t * t * tip[0], u * u * sh0[1] + 2 * u * t * pk[1] + t * t * tip[1]]; };
  const tone = (px: number, py: number, base: number) => rgb(mix([52, 38, 42], [255, 234, 200], clamp(base + 0.75 * clamp(1 - Math.hypot(px - lampX, py - lampY) / (k * 0.85)))));
  for (let row = 0; row < 3; row++) {
    const n = row === 0 ? 13 : row === 1 ? 11 : 9;
    for (let i = n - 1; i >= 0; i--) {
      const t = (i + 0.5) / n, q = arc(0.12 + 0.88 * t), ang = lerp(1.25, 1.95, t) + row * 0.05;
      const len = k * (row === 0 ? lerp(0.2, 0.42, Math.pow(t, 0.8)) : row === 1 ? lerp(0.12, 0.2, t) : 0.075), wd = k * (row === 2 ? 0.034 : 0.03);
      feather(c, q[0], q[1], len, wd, ang, tone(q[0] + Math.cos(ang) * len * 0.5, q[1] + Math.sin(ang) * len * 0.5, 0.12 + row * 0.07), rgb([38, 24, 28], 0.85));
    }
  }
  /* the bone of the wing along its top */
  c.strokeStyle = tone(pk[0], pk[1], 0.3); c.lineWidth = k * 0.026; c.lineCap = 'round'; c.beginPath(); c.moveTo(sh0[0], sh0[1]); c.quadraticCurveTo(pk[0], pk[1], tip[0], tip[1]); c.stroke();

  /* Eros, asleep on his back: one knee up, one arm fallen over the edge */
  const ek = k * 0.86, P = (ux: number, uy: number): Pt => [x0 - k * 0.12 + ux * ek, cy - uy * ek];
  const Je: Joints = { head: P(-0.43, 0.12), neck: P(-0.33, 0.085), hip: P(-0.03, 0.065), kA: P(0.2, 0.22), fA: P(0.34, 0.035), kB: P(0.22, 0.06), fB: P(0.46, 0.04), eA: P(-0.3, -0.06), hA: P(-0.28, -0.2), eB: P(-0.2, 0.15), hB: P(-0.07, 0.13), toeA: 0, toeB: -0.6 };
  const eros = bodyPath(ek, Je, { nose: false, hair: 1 });
  /* the profile turned up to the lamp: brow, nose, lips, chin */
  const hd = Je.head, hr = ek * 0.074;
  poly(eros, [[hd[0] - hr * 0.1, hd[1] - hr * 0.9], [hd[0] + hr * 0.22, hd[1] - hr * 1.5], [hd[0] + hr * 0.42, hd[1] - hr * 1.0], [hd[0] + hr * 0.62, hd[1] - hr * 1.12], [hd[0] + hr * 0.8, hd[1] - hr * 0.6]]);
  for (let i = 0; i < 6; i++) { const th = 1.9 + i * 0.5; oval(eros, hd[0] + Math.cos(th) * hr * 0.85, hd[1] - Math.sin(th) * hr * 0.8 + hr * 0.2, hr * 0.4, hr * 0.4, 0); }
  lit(c, eros, [38, 22, 24], { ...Lt, col: [255, 214, 160] }, x0 - k * 0.1, cy - k * 0.06, k * 0.007, 0.42);

  /* Psyche, bent over him, the lamp held out at arm's length */
  c.save(); c.translate(girlX, y0 + k * 0.24); c.scale(-1, 1);
  const hand: Pt = [girlX - lampX - k * 0.03, lampY - (y0 + k * 0.24) + k * 0.05];
  const Jp = walkPose(gk, 0.5, 0.35, 0.3, 0, hand, [gk * 0.1, -gk * 0.6]);
  Jp.eA = ik(Jp.neck[0], Jp.neck[1] + gk * 0.035, hand[0], hand[1], gk * 0.17, gk * 0.17, 1);
  const girl = bodyPath(gk, Jp, { hair: 2, wide: 0.92 });
  /* a long dress, girdled, falling to the feet */
  blob(girl, [[Jp.hip[0] - gk * 0.07, Jp.hip[1] - gk * 0.06], [Jp.hip[0] + gk * 0.075, Jp.hip[1] - gk * 0.05], [Jp.hip[0] + gk * 0.1, -gk * 0.22], [gk * 0.15, -gk * 0.015], [-gk * 0.13, -gk * 0.015], [Jp.hip[0] - gk * 0.1, -gk * 0.24]], 0.4);
  oval(girl, Jp.head[0] - gk * 0.075, Jp.head[1] - gk * 0.03, gk * 0.045, gk * 0.04, 0);
  lit(c, girl, [26, 15, 20], { ...Lt, x: girlX - lampX, y: lampY - (y0 + k * 0.24) }, 0, -gk * 0.5, gk * 0.007, 0.4);
  c.restore();

  /* the lamp in her hand, tipped, and the drop */
  const wick = clayLamp(c, lampX + k * 0.035, lampY + k * 0.03, k * 0.034, -1, -0.22);
  c.globalCompositeOperation = 'lighter';
  flame(c, wick[0], wick[1], k * 0.07, T, { a: 1, halo: 2.2, seed: 7, w: 1.2 });
  c.globalCompositeOperation = 'source-over';
  const hang = e.reduce ? 0.7 : 0.5 + 0.5 * Math.sin(T * 0.8), dx = wick[0] - k * 0.004, dy = wick[1] + k * 0.03 + hang * k * 0.012, dr = k * (0.008 + 0.004 * hang);
  c.fillStyle = rgb([255, 196, 96]); c.beginPath(); c.moveTo(dx, dy - dr * 2.4); c.bezierCurveTo(dx + dr * 1.3, dy - dr * 0.4, dx + dr, dy + dr, dx, dy + dr); c.bezierCurveTo(dx - dr, dy + dr, dx - dr * 1.3, dy - dr * 0.4, dx, dy - dr * 2.4); c.fill();
  c.fillStyle = 'rgba(255,250,230,.95)'; c.beginPath(); c.arc(dx - dr * 0.3, dy, dr * 0.3, 0, TAU); c.fill();
  /* it comes up out of the dark whole, never as a ghost: the picture is drawn solid and the dark is laid back over it */
  if (a < 0.995) { const vg = c.createRadialGradient(x0 - k * 0.08, y0 - k * 0.1, 0, x0 - k * 0.08, y0 - k * 0.1, k * 1.05); vg.addColorStop(0, rgb([3, 2, 5], (1 - a) * 0.98)); vg.addColorStop(0.86, rgb([3, 2, 5], (1 - a) * 0.98)); vg.addColorStop(1, rgb([3, 2, 5], 0)); c.fillStyle = vg; c.fillRect(x0 - k * 1.2, y0 - k * 1.2, k * 2.4, k * 2.4); }
  c.restore();
}
