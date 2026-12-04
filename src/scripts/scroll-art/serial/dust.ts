/**
 * V. Imagined. First the cloud: motes adrift round someone breathing, the
 * dust settling on the outline of head and shoulders. Then one mote at its
 * true size against a fingertip: a cube a millimetre on a side resting on
 * the ridges, cut open to show the battery, the solar cell, the sensor and
 * the corner-cube reflector it would answer a laser with. Then its two
 * walls, and the three tenses.
 */
import { C, DISP, L, TAU, ease, ecg, hash, hatch, layer, lead, lerp, lw, mix, noise, poly, put, samp, still, sub, tf, tx } from './pen';
import type { Ctx, Pt, Scene } from './pen';
import { HEADP } from './people';

const MOTES: number[][] = [];
for (let i = 0; i < 240; i++) MOTES.push([hash(i) * 1000, hash(i + 500) * 1000, 0.9 + hash(i + 900) * 2.3, hash(i + 1300) * TAU, 0.3 + hash(i + 1700)]);

/* ---------- the breathing figure, drawn in dust ---------- */
/* in profile, like everyone else on the page: head, neck, the chest and the back */
const HEAD: Pt[] = tf(HEADP, 486, 322, 340);
const TORSO: Pt[] = [[540, 498], [528, 560], [606, 650], [664, 800], [676, 1040], [140, 1040], [160, 810], [224, 640], [330, 560], [378, 470], [470, 452]];
/** Dust settles thickest on an edge and thins inward. */
function settle(c: Ctx, pts: Pt[], per: number, fall: number, seed: number) {
  const s = samp(pts, 14, true), n = s.length;
  let area = 0; for (let i = 0; i < n; i++) { const a = s[i], b = s[(i + 1) % n]; area += a[0] * b[1] - b[0] * a[1]; }
  const sg = area > 0 ? 1 : -1;
  c.beginPath();
  for (let i = 0; i < n; i++) {
    const a = s[(i + n - 1) % n], b = s[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, nx = (-dy / d) * sg, ny = (dx / d) * sg;
    for (let k = 0; k < per; k++) {
      const h = hash(i * 7.3 + k * 3.1 + seed), dist = -Math.log(1 - h * 0.98) * fall - 2, al = (hash(i * 1.7 + k + seed * 3) - 0.5) * 12, r = 0.7 + hash(i + k * 9 + seed) * 1.5;
      const x = s[i][0] + nx * dist - ny * al, y = s[i][1] + ny * dist + nx * al;
      c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU);
    }
  }
  c.fill();
}
function bust(c: Ctx) {
  c.fillStyle = C('ink', 0.72);
  settle(c, TORSO, 7, 30, 3); settle(c, HEAD, 7, 22, 11);
  /* the ear and the line of the jaw: a little more dust */
  c.fillStyle = C('ink', 0.5);
  settle(c, [[452, 300], [486, 312], [488, 352], [466, 372], [450, 340]], 3, 5, 5);
  settle(c, [[470, 452], [540, 470], [596, 486], [540, 462]], 2, 5, 7);
}

/* ---------- the fingertip: friction ridges, seen close and raking ---------- */
/*
 * The skin is a plane seen from three millimetres up, five millimetres off at
 * the bottom of the plate and eight and a half at the edge the mote sits on, so a
 * millimetre there is the cube's side. The ridges are a whorl: rings round
 * one core, 0.45 mm apart, as they are on a finger.
 */
const padTop = (x: number) => 596 + Math.pow((x - 500) / 500, 2) * 64;
const ZN = 5, ZF = 8.5, FOC = 196 * ZF, CAM = 404 / (FOC * (1 / ZN - 1 / ZF)), HZ = 1000 - (CAM * FOC) / ZN, PITCH = 0.45, CORE: Pt = [-1.2, 6.5];
function skin(X: number, Z: number): Pt {
  const z = Math.max(ZN * 0.78, Z), k = FOC / z, x = 500 + X * k;
  return [x, HZ + CAM * k + Math.pow((x - 500) / 500, 2) * 64 * Math.max(0, Math.min(1, (z - ZN) / (ZF - ZN))), k / 196];
}
/** A ring of the whorl: not a true circle, and each ring follows the one inside it. */
function ring(r: number, th: number) { return r * (1 + 0.07 * Math.sin(2 * th + 0.7) + 0.035 * Math.sin(3 * th + 2.1)) + 0.03 * Math.min(1, r) * Math.sin(5 * th + r * 1.3); }
function pad(c: Ctx) {
  const clip = new Path2D(); clip.moveTo(-10, 1010);
  for (let x = -10; x <= 1010; x += 10) clip.lineTo(x, padTop(x));
  clip.lineTo(1010, 1010); clip.closePath();
  c.save(); c.clip(clip);
  c.fillStyle = mix('bg', 'ink', 0.035); c.fillRect(0, 580, 1000, 420);
  const N = 200, W = PITCH * 0.56, band = mix('bg', 'ink', 0.17), at = (r: number, th: number) => skin(CORE[0] + r * Math.cos(th), CORE[1] + r * Math.sin(th));
  for (let k = 14; k >= 0; k--) {
    const r0 = 0.2 + k * PITCH;
    /* where this ridge ends and takes up again: one short break on some rings */
    const gap = k > 1 && k % 3 !== 0 ? hash(k * 7.7) * TAU : -9, gw = 0.09 + 0.3 / (k + 2);
    const runs: number[][] = gap < 0 ? [[0, TAU]] : [[gap + gw, gap + TAU - gw]];
    runs.forEach(([t0, t1]) => {
      const n = Math.round((N * (t1 - t0)) / TAU), out: Pt[] = [], inn: Pt[] = [], mid: Pt[] = [];
      for (let i = 0; i <= n; i++) { const th = t0 + ((t1 - t0) * i) / n, r = ring(r0, th); out.push(at(r + W / 2, th)); inn.push(at(Math.max(0.02, r - W / 2), th)); mid.push(at(r, th)); }
      /* the ridge: a low round bank */
      c.beginPath(); out.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); for (let i = n; i >= 0; i--) c.lineTo(inn[i][0], inn[i][1]); c.closePath();
      c.fillStyle = band; c.fill();
      /* light rakes in from the far side: the edge turned to it is bright, the edge turned away is in shade */
      c.lineCap = 'round';
      for (let i = 0; i < n; i++) {
        const th = t0 + ((t1 - t0) * (i + 0.5)) / n, sn = Math.sin(th), lit = sn > 0 ? out : inn, dk = sn > 0 ? inn : out, a = Math.abs(sn);
        if (lit[i][1] > 1010 && lit[i + 1][1] > 1010) continue;
        c.strokeStyle = C('ink', 0.16 + 0.6 * a); c.lineWidth = lw(c, (0.9 + 1.1 * a) * lit[i][2]); L(c, lit[i][0], lit[i][1], lit[i + 1][0], lit[i + 1][1]);
        c.strokeStyle = C('bg', 0.55 * a); c.lineWidth = 2.2 * dk[i][2]; L(c, dk[i][0], dk[i][1], dk[i + 1][0], dk[i + 1][1]);
      }
      c.lineCap = 'butt';
      /* the crest, faint */
      c.strokeStyle = C('ink', 0.1); c.lineWidth = lw(c, 1);
      [0.5, 0.28, 0.72].forEach((u) => { c.beginPath(); for (let i = 0; i <= n; i++) { const x = lerp(inn[i][0], out[i][0], u), y = lerp(inn[i][1], out[i][1], u); if (i) c.lineTo(x, y); else c.moveTo(x, y); } c.stroke(); });
      /* the sweat pores: small pits down the crest, evenly apart */
      const every = Math.max(3, Math.round((0.3 / (r0 * TAU)) * N));
      for (let i = Math.round(every * hash(k + 3)); i < n; i += every) {
        const p = mid[i]; if (p[1] > 1010 || p[1] < 590) continue;
        c.beginPath(); c.ellipse(p[0], p[1], 5 * p[2], 2.1 * p[2] * p[2], 0, 0, TAU); c.fillStyle = C('bg', 0.9); c.fill();
        c.beginPath(); c.ellipse(p[0], p[1], 5 * p[2], 2.1 * p[2] * p[2], 0, 0.2, Math.PI - 0.2); c.strokeStyle = C('ink', 0.4); c.lineWidth = lw(c, 0.9); c.stroke();
      }
    });
  }
  c.restore();
  /* the edge of the pad against the dark */
  c.strokeStyle = C('ink', 0.7); c.lineWidth = 2; c.beginPath();
  for (let x = -10; x <= 1010; x += 10) { if (x < 0) c.moveTo(x, padTop(x)); else c.lineTo(x, padTop(x)); }
  c.stroke();
}

/* ---------- the mote, cut away ---------- */
const A = 196, CX = 500, CY = 400;
function P(u: number, v: number, w: number): Pt { return [CX + (u - v) * 0.866 * A, CY + (u + v - 1) * 0.5 * A + (0.5 - w) * A + A * 0.0]; }
function quad(c: Ctx, pts: Pt[], fill: string | null, wd = 2) { const p = poly(pts); put(c, p, fill, C('ink'), wd); return p; }
function slab(c: Ctx, w0: number, w1: number, ang: number, gap: number) {
  const r = [P(1, 0, w0), P(1, 1, w0), P(1, 1, w1), P(1, 0, w1)], l = [P(0, 1, w0), P(1, 1, w0), P(1, 1, w1), P(0, 1, w1)];
  const pr = quad(c, r, C('sheet')), pl = quad(c, l, C('sheet'));
  const bb = (q: Pt[]) => [Math.min(...q.map((p) => p[0])), Math.min(...q.map((p) => p[1])), Math.max(...q.map((p) => p[0])), Math.max(...q.map((p) => p[1]))] as [number, number, number, number];
  hatch(c, pr, bb(r), { ang, gap, w: 1, a: 0.5 }); hatch(c, pl, bb(l), { ang: -ang, gap, w: 1, a: 0.85 });
  put(c, pr, null, C('ink'), 2); put(c, pl, null, C('ink'), 2);
}
function mote(c: Ctx) {
  /* its shadow on the skin */
  c.fillStyle = C('bg', 0.7); c.beginPath(); c.ellipse(CX, CY + A + 6, A * 0.95, 22, 0, 0, TAU); c.fill();
  /* the far edges of the shell, seen through it */
  c.strokeStyle = C('ink', 0.4); c.lineWidth = lw(c, 1.2); c.setLineDash([5, 6]);
  [[P(0, 0, 0.5), P(0, 0, 1)], [P(0, 0, 1), P(1, 0, 1)], [P(0, 0, 1), P(0, 1, 1)]].forEach((e) => L(c, e[0][0], e[0][1], e[1][0], e[1][1]));
  c.setLineDash([]);
  /* the stack: battery, then the solar cell, then the board */
  slab(c, 0, 0.26, 1.571, 5); slab(c, 0.26, 0.36, 0.5, 4); slab(c, 0.36, 0.5, 0, 6);
  const deck = [P(0, 0, 0.5), P(1, 0, 0.5), P(1, 1, 0.5), P(0, 1, 0.5)];
  quad(c, deck, C('sheet'), 2);
  c.strokeStyle = C('ink', 0.45); c.lineWidth = lw(c, 1);
  for (let i = 1; i < 8; i++) { let a = P(i / 8, 0, 0.5), b = P(i / 8, 1, 0.5); L(c, a[0], a[1], b[0], b[1]); a = P(0, i / 8, 0.5); b = P(1, i / 8, 0.5); L(c, a[0], a[1], b[0], b[1]); }
  /* the corner-cube reflector: three mirrors at right angles */
  const h = 0.3;
  const m1 = quad(c, [P(0.12, 0.12, 0.5), P(0.46, 0.12, 0.5), P(0.46, 0.12, 0.5 + h), P(0.12, 0.12, 0.5 + h)], C('sheet'));
  hatch(c, m1, [300, 200, 620, 460], { ang: 0.52, gap: 5, a: 0.7 });
  const m2 = quad(c, [P(0.12, 0.12, 0.5), P(0.12, 0.46, 0.5), P(0.12, 0.46, 0.5 + h), P(0.12, 0.12, 0.5 + h)], C('sheet'));
  hatch(c, m2, [300, 200, 620, 460], { ang: -0.52, gap: 9, a: 0.5 });
  quad(c, [P(0.12, 0.12, 0.5), P(0.46, 0.12, 0.5), P(0.46, 0.46, 0.5), P(0.12, 0.46, 0.5)], C('ink', 0.85));
  /* the sensor: a chip with its bond wires */
  quad(c, [P(0.62, 0.6, 0.5), P(0.86, 0.6, 0.5), P(0.86, 0.84, 0.5), P(0.62, 0.84, 0.5)], C('sheet'));
  quad(c, [P(0.62, 0.6, 0.54), P(0.86, 0.6, 0.54), P(0.86, 0.84, 0.54), P(0.62, 0.84, 0.54)], C('ink', 0.75));
  c.strokeStyle = C('ink'); c.lineWidth = lw(c, 1.2); for (let i = 0; i < 4; i++) { const a = P(0.86, 0.63 + i * 0.06, 0.54), b = P(0.94, 0.63 + i * 0.06, 0.5); c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(lerp(a[0], b[0], 0.5), a[1] - 10, b[0], b[1]); c.stroke(); }
  /* the laser diode and its steering mirror, and the lens of the receiver */
  quad(c, [P(0.66, 0.14, 0.5), P(0.86, 0.14, 0.5), P(0.86, 0.14, 0.58), P(0.66, 0.14, 0.58)], C('sheet')); quad(c, [P(0.66, 0.14, 0.58), P(0.86, 0.14, 0.58), P(0.86, 0.26, 0.58), P(0.66, 0.26, 0.58)], C('sheet'));
  quad(c, [P(0.86, 0.14, 0.5), P(0.86, 0.26, 0.5), P(0.86, 0.26, 0.58), P(0.86, 0.14, 0.58)], C('sheet'));
  const d0 = P(0.86, 0.2, 0.55), d1 = P(0.98, 0.2, 0.55), d2 = P(0.98, 0.2, 1.5);
  quad(c, [P(0.95, 0.14, 0.5), P(1, 0.26, 0.5), P(1, 0.26, 0.62), P(0.95, 0.14, 0.62)], C('sheet'));
  c.strokeStyle = C('acc'); c.lineWidth = 2.4; L(c, d0[0], d0[1], d1[0], d1[1]); L(c, d1[0], d1[1], d2[0], d2[1]);
  const le = P(0.26, 0.76, 0.5); c.beginPath(); c.ellipse(le[0], le[1], 30, 17, 0, Math.PI, 0); c.fillStyle = C('sheet'); c.fill(); c.strokeStyle = C('ink'); c.lineWidth = 2; c.stroke(); c.beginPath(); c.ellipse(le[0], le[1], 30, 17, 0, 0, TAU); c.stroke();
  c.beginPath(); c.ellipse(le[0] - 8, le[1] - 8, 12, 5, -0.4, Math.PI, 0); c.lineWidth = lw(c, 1.2); c.stroke();
  /* the shell above the deck, in outline only: this is the cut */
  c.strokeStyle = C('ink'); c.lineWidth = 2.2;
  [[P(1, 0, 0.5), P(1, 0, 1)], [P(1, 1, 0.5), P(1, 1, 1)], [P(0, 1, 0.5), P(0, 1, 1)], [P(1, 0, 1), P(1, 1, 1)], [P(1, 1, 1), P(0, 1, 1)]].forEach((e) => L(c, e[0][0], e[0][1], e[1][0], e[1][1]));
  /* the lead lines */
  const col = { col: C('soft') };
  let q = P(0.12, 0.3, 0.72); lead(c, q[0], q[1], 250, 250, 'corner-cube reflector', 18, { ...col, a: 'right' });
  q = P(0.2, 0.9, 0.5); lead(c, q[0] - 20, q[1] - 6, 250, 420, 'receiver', 18, { ...col, a: 'right' });
  q = P(0.5, 1, 0.31); lead(c, q[0], q[1], 250, 560, 'solar cell', 18, { ...col, a: 'right' });
  q = P(0.76, 0.2, 0.58); lead(c, q[0] + 16, q[1] - 6, 760, 286, 'laser, mirror', 18, col);
  q = P(0.86, 0.72, 0.54); lead(c, q[0] + 8, q[1], 760, 450, 'sensor', 18, col);
  q = P(1, 0.5, 0.12); lead(c, q[0], q[1], 760, 560, 'battery', 18, col);
}

function meter(c: Ctx, x: number, y: number, label: string, f: number) {
  tx(c, label, x, y + 22, 24, C('ink'), { w: 700 });
  c.strokeStyle = C('ink'); c.lineWidth = 2; c.strokeRect(x + 110, y, 220, 28);
  c.fillStyle = C('acc'); c.fillRect(x + 113, y + 3, 214 * f, 22);
}

export function dust(c: Ctx, s: Scene, t: number) {
  const k2 = s.at(2), k3 = s.at(3), k4 = s.at(4), p2 = k2 * (1 - k4), p3 = k3 * (1 - k4), tt = still ? 3.3 : t;
  /* someone breathing, and the cloud round them */
  if (k2 < 0.99) {
    const br = still ? 0 : Math.sin(tt * 1.25);
    c.save(); c.globalAlpha = 1 - k2;
    c.translate(500, 1000); c.scale(1 + 0.012 * br, 1 + 0.01 * br); c.translate(-500, -1000);
    layer(c, 'dust.bust', 'b', [40, 130, 920, 870], bust, 1.02);
    c.restore();
    c.save(); c.globalAlpha = 1 - k2; c.fillStyle = C('acc'); c.beginPath(); c.arc(566, 730, 6 + 7 * ecg(tt * 1.1), 0, TAU); c.fill(); c.restore();
  }
  /* the fingertip, once we are close enough to see one mote */
  if (k2 > 0.01) { c.save(); c.globalAlpha = k2 * (1 - 0.5 * k4); layer(c, 'dust.pad', 'r', [0, 580, 1000, 420], pad); c.restore(); }
  for (let i = 0; i < MOTES.length; i++) {
    const m = MOTES[i];
    const x = (m[0] + Math.sin(tt * 0.13 * m[4] + m[3]) * 40 + tt * 4 * m[4]) % 1000;
    const y = (m[1] + Math.cos(tt * 0.11 * m[4] + m[3]) * 30 + tt * 2.2 * m[4]) % 1000;
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(tt * 0.8 * m[4] + m[3])), r = m[2] * 0.9;
    c.fillStyle = C('ink', tw * (1 - 0.55 * k4)); c.fillRect(x - r, y - r, r * 2, r * 2);
    if (k3 > 0.01 && i % 3 === 0) { c.strokeStyle = C('acc', 0.55 * k3 * (1 - 0.6 * k4)); c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, 9 + m[2] * 2, 0, TAU); c.stroke(); }
  }
  if (k2 > 0.01) {
    c.save(); c.globalAlpha = k2;
    c.fillStyle = C('bg', 0.8); c.fillRect(48, 904, 290, 52);
    c.strokeStyle = C('ink', 0.9); c.lineWidth = 2; L(c, 60, 930, 60 + A, 930); L(c, 60, 920, 60, 940); L(c, 60 + A, 920, 60 + A, 940);
    tx(c, '1 mm', 76 + A, 938, 24, C('soft'));
    c.restore();
  }
  if (p2 > 0.01) {
    c.save(); c.globalAlpha = p2;
    layer(c, 'dust.mote', 'm', [20, 90, 960, 540], mote);
    tx(c, '1997 · BERKELEY → DARPA', CX, 150, 28, C('acc'), { a: 'center', w: 700 });
    c.fillStyle = C('bg', 0.78); c.fillRect(250, 668, 500, 96);
    tx(c, '1 mm³', CX, 712, 42, C('ink'), { a: 'center', w: 700 });
    tx(c, 'sensor + radio + computer + power', CX, 748, 22, C('soft'), { a: 'center' });
    c.restore();
  }
  if (p3 > 0.01) {
    c.save(); c.globalAlpha = p3;
    meter(c, 610, 36, 'POWER', 0.06); meter(c, 610, 76, 'RANGE', 0.03);
    tx(c, 'the same two walls', 940, 128, 20, C('soft'), { a: 'right' });
    c.restore();
  }
  if (k4 > 0.01) {
    c.save(); c.globalAlpha = k4;
    tx(c, 'CAN', 80, 350, 86, C('ink', 0.35), { f: DISP, w: 800 });
    tx(c, 'IS BEING DESIGNED TO', 80, 460, 86, C('ink', 0.35), { f: DISP, w: 800 });
    tx(c, 'HAS BEEN IMAGINED', 80, 570, 86, C('acc'), { f: DISP, w: 800 });
    const wd = c.measureText('HAS BEEN IMAGINED').width;
    c.strokeStyle = C('acc'); c.lineWidth = 6; L(c, 80, 594, 80 + wd * ease(sub(s.k[4], 0.3, 1)), 594);
    tx(c, 'you are here', 80, 640, 24, C('soft'));
    c.restore();
  }
}
