/**
 * The hadal zone and the bottom.
 *
 * The trench: rock walls that come in from both edges of the page as the
 * section goes down, and open again on the way up. Hadal snailfish, pale
 * and soft, and the amphipods that swarm down there.
 *
 * Three things left on the ledges by the ones who went down: a lyre for
 * Orpheus, a lion's skin and a club for Heracles, an oar for Odysseus.
 *
 * Two mirrors. The mimic's is held in an octopus arm and faces the reader,
 * who is in it. The leader's is held in a hand and turned on the world:
 * a level horizon, a sun, a sea.
 *
 * Challenger Deep: the bathyscaphe Trieste coming down on the floor of the
 * trench. The long float, the crew sphere slung under it with its one
 * small window, the two ballast hoppers, the lamp on its boom, the guide
 * chain, and the silt going up as she lands.
 */
import { TAU, cache, clamp01, hash, lerp, noise, seg, smooth } from '../kit';
import { DAWN, boxOf, col, curve, glow, hull, light, limb, lin, mark, markEl, plate, poly, reach, seen, spine, spot, topOf } from './stage';
import type { Pt, Stage } from './stage';
import { bump } from './mount';
import type { Part } from './mount';

const GOLD = '236,190,112';

/* ---- the trench --------------------------------------------------------- */

/**
 * How far the walls have come in at a place in the page, 0 open water to 1.
 * They close down the length of the hadal section, stop at the floor, and
 * stand again for the first of the way up.
 */
function closing(S: Stage) {
  const h = boxOf(S, 'zone-hadal'), bm = boxOf(S, 'bump-bottom'), b = boxOf(S, 'zone-bottom');
  if (!h || !b || !bm) return null;
  const top = h.y - S.H * 0.1, span = h.h * 0.8, floor = bm.y + bm.h - S.H * 0.02, end = b.y + b.h;
  return (y: number) => (y <= floor ? smooth(clamp01((y - top) / span)) : y < end ? 0 : smooth(clamp01((y - end) / 220)) * (1 - smooth(clamp01((y - end - 220) / (S.H * 1.5)))));
}

function walls(S: Stage) {
  const k = closing(S);
  const { c, W, H, sy } = S;
  if (!k || (k(0) <= 0.01 && k(H * 0.5) <= 0.01 && k(H) <= 0.01)) return;
  const far = S.phone ? 20 : Math.min(S.colL - 34, 400);
  for (const sd of [-1, 1]) {
    /* the face of the rock is a thing of the page, so it goes by as the page does */
    const edge = (y: number) => { const d = (y + sy) * (sd < 0 ? 1 : 1.13) + (sd < 0 ? 0 : 900); return far * k(y) * (0.3 + 0.7 * (noise(d * 0.0035) * 0.62 + noise(d * 0.013) * 0.28 + noise(d * 0.05) * 0.1)); };
    const X = (v: number) => (sd < 0 ? v : W - v), pts: Pt[] = [];
    for (let y = -20; y <= H + 20; y += S.phone ? 14 : 10) pts.push([X(edge(y)), y]);
    const p = new Path2D(); p.moveTo(X(-2), -20); for (const q of pts) p.lineTo(q[0], q[1]); p.lineTo(X(-2), H + 20); p.closePath();
    /* a flat mass, a paler band just inside its face, the beds running back into it: nothing here is clipped or graded, so a frame of rock is cheap */
    c.fillStyle = 'rgba(19,26,35,.94)'; c.fill(p);
    c.strokeStyle = 'rgba(52,66,82,.5)'; c.lineWidth = S.phone ? 8 : 30; c.lineJoin = 'round'; c.beginPath();
    const inset = S.phone ? 5 : 17;
    pts.forEach((q, i) => { const e = Math.abs(q[0] - X(0)); if (e > inset * 2.2) { if (i && Math.abs(pts[i - 1][0] - X(0)) > inset * 2.2) c.lineTo(q[0] + sd * inset, q[1]); else c.moveTo(q[0] + sd * inset, q[1]); } });
    c.stroke();
    c.strokeStyle = col('120,140,160', 0.2); c.lineWidth = 1; c.beginPath();
    const i0 = Math.floor(sy / 44) - 1, i1 = i0 + Math.ceil(H / 44) + 3;
    for (let i = i0; i <= i1; i++) { const y = i * 44 + hash(i * (sd < 0 ? 1.7 : 2.9)) * 30 - sy, tilt = (hash(i * 3.3) - 0.5) * 30, e = edge(y) - 6; if (e > 12) { c.moveTo(X(-2), y + tilt); c.lineTo(X(e), y + tilt - (tilt * 1.4 * e) / far); } }
    c.stroke();
    /* what the reader's light falls on */
    if (S.taps.length) { c.save(); c.clip(p); for (const tp of S.taps) glow(c, tp.x, tp.y, 300, '150,214,255', 0.2 * Math.max(0, 1 - tp.age / 4.2)); c.restore(); }
    c.strokeStyle = col('150,172,192', 0.5); c.lineWidth = 1.2; c.beginPath(); pts.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.stroke();
  }
}

/* ---- what lives there --------------------------------------------------- */

function snailfish(S: Stage, x: number, y: number, L: number, dir: number, k: number, a: number) {
  const { c, t } = S, lit = clamp01(0.5 + light(S, x, y));
  c.save(); c.translate(x, y + Math.sin(t * 0.6 + k) * 4); c.scale(dir, 1); c.translate(-L / 2, 0); c.globalAlpha = a * lit;
  const at = spine(L, (s) => 0.06 * s * s * Math.sin(t * 1.4 + k - s * 4));
  /* one soft fin right round the tail */
  const fringe = hull(at, [[0.2, -0.09], [0.4, -0.135], [0.7, -0.09], [1.03, -0.02]], [[0.3, 0.115], [0.5, 0.105], [0.8, 0.06], [1.03, 0.02]]);
  c.fillStyle = col('255,196,210', 0.2); c.fill(fringe); c.strokeStyle = col('255,220,230', 0.4); c.lineWidth = 1; c.stroke(fringe);
  const body = hull(at, [[0, 0], [0.03, -0.06], [0.12, -0.095], [0.28, -0.085], [0.55, -0.04], [1, -0.006]], [[0.02, 0.05], [0.1, 0.1], [0.26, 0.095], [0.5, 0.045], [0.8, 0.018], [1, 0.006]]);
  c.fillStyle = lin(c, 0, -L * 0.1, 0, L * 0.1, [[0, col('255,232,236', 0.9)], [1, col('232,160,180', 0.8)]]); c.fill(body);
  c.strokeStyle = col('255,244,246', 0.85); c.lineWidth = 1.1; c.stroke(body);
  /* it is thin enough to see into */
  const o = at(0.24, 0.03); c.fillStyle = col('130,40,66', 0.5); c.beginPath(); c.ellipse(o[0], o[1], L * 0.07, L * 0.035, 0.1, 0, TAU); c.fill();
  c.strokeStyle = col('255,244,246', 0.55); c.lineWidth = 0.9; c.beginPath();
  const f0 = at(0.17, 0.04);
  for (let i = 0; i < 9; i++) { const an = 0.35 + i * 0.16 + Math.sin(t * 1.1 + k) * 0.12; c.moveTo(f0[0], f0[1]); c.lineTo(f0[0] + Math.cos(an) * L * 0.17, f0[1] + Math.sin(an) * L * 0.17); }
  c.stroke();
  const e = at(0.065, -0.03); c.fillStyle = 'rgba(10,10,20,.9)'; c.beginPath(); c.arc(e[0], e[1], L * 0.013, 0, TAU); c.fill();
  c.strokeStyle = col('120,40,60', 0.7); c.beginPath(); c.moveTo(...at(0.0, 0.012)); c.lineTo(...at(0.05, 0.03)); c.stroke();
  c.restore();
}

function amphipod(c: CanvasRenderingContext2D, x: number, y: number, s: number, rot: number, t: number, k: number, a: number) {
  c.save(); c.translate(x, y); c.rotate(rot); c.lineCap = 'round';
  /* a curled back in plates, legs under it, two feelers */
  c.strokeStyle = col('255,222,200', 0.85 * a); c.lineWidth = s * 0.5; c.beginPath(); c.arc(0, 0, s, -2.7, 0.5); c.stroke();
  c.strokeStyle = col('60,30,24', 0.6 * a); c.lineWidth = 1; c.beginPath();
  for (let i = 0; i < 7; i++) { const an = -2.4 + i * 0.44; c.moveTo(Math.cos(an) * s * 0.78, Math.sin(an) * s * 0.78); c.lineTo(Math.cos(an) * s * 1.24, Math.sin(an) * s * 1.24); }
  c.stroke();
  c.strokeStyle = col('255,222,200', 0.7 * a); c.lineWidth = 0.9; c.beginPath();
  for (let i = 0; i < 6; i++) { const an = -2.2 + i * 0.44, w = Math.sin(t * 9 + i + k) * 0.25; c.moveTo(Math.cos(an) * s * 0.76, Math.sin(an) * s * 0.76); c.lineTo(Math.cos(an + w) * s * 0.3, Math.sin(an + w) * s * 0.3); }
  const hx = Math.cos(-2.7) * s, hy = Math.sin(-2.7) * s;
  c.moveTo(hx, hy); c.quadraticCurveTo(hx - s * 0.8, hy - s * 0.2, hx - s * 1.3, hy + s * 0.5); c.moveTo(hx, hy); c.quadraticCurveTo(hx - s * 0.5, hy + s * 0.5, hx - s * 0.7, hy + s);
  c.stroke();
  c.fillStyle = col('20,10,10', 0.9 * a); c.beginPath(); c.arc(hx + s * 0.1, hy - s * 0.05, s * 0.1, 0, TAU); c.fill();
  c.restore();
}

function swarm(S: Stage, x: number, y: number, r: number, n: number, sz: number, a: number) {
  const { c, t } = S;
  for (let i = 0; i < n; i++) {
    const ph = hash(i * 3.1) * TAU, sp = 0.25 + hash(i * 5.7) * 0.3;
    const px = x + Math.cos(t * sp + ph) * r * (0.3 + 0.7 * hash(i * 1.3)) + Math.sin(t * 0.9 + i) * 6, py = y + Math.sin(t * sp * 1.3 + ph * 2) * r * 0.6 * (0.3 + 0.7 * hash(i * 2.9));
    amphipod(c, px, py, sz * (0.7 + 0.6 * hash(i * 7.7)), Math.sin(t * sp + ph) * 0.8 + i, t, i, a * clamp01(0.5 + light(S, px, py)));
  }
}

function deep(S: Stage) {
  const a = smooth(reach(S, 'deepest', 1.0, 0.6));
  if (a <= 0.01) return;
  if (S.phone) {
    const b = spot(S, 'p-hadal', 'deepest', 1, 0);
    if (!seen(S, b)) return;
    snailfish(S, b.w * 0.4, b.y + b.h * 0.34, b.w * 0.56, 1, 0, a); snailfish(S, b.w * 0.62, b.y + b.h * 0.74, b.w * 0.4, -1, 2, a);
    swarm(S, b.w * 0.76, b.y + b.h * 0.3, b.w * 0.16, 6, 7, a);
    return;
  }
  let b = spot(S, 'p-hadal', 'deepest', -1, 320, 0);
  if (seen(S, b)) { snailfish(S, b.x + b.w * 0.56, b.y + b.h * 0.5 + 6, 230, 1, 0, a); snailfish(S, b.x + b.w * 0.4, b.y + b.h * 0.5 - 130, 150, -1, 2, a); }
  b = spot(S, 'p-hadal', 'deepest', 1, 320, 0);
  if (seen(S, b)) swarm(S, b.x + b.w * 0.42, b.y + b.h * 0.5 - 30, 110, 13, 10, a);
}

/* ---- what the heroes left ----------------------------------------------- */

function lyre(c: CanvasRenderingContext2D, x: number, y: number, h: number, t: number, a: number) {
  c.save(); c.translate(x, y); c.globalAlpha = a; c.lineCap = 'round'; c.lineJoin = 'round';
  const U = (v: number) => v * h;
  glow(c, 0, U(-0.5), U(0.8), GOLD, 0.13);
  /* the horns, the yoke across them */
  c.strokeStyle = col(GOLD, 0.95); c.lineWidth = U(0.04);
  for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(U(sd * 0.13), U(-0.42)); c.bezierCurveTo(U(sd * 0.36), U(-0.56), U(sd * 0.36), U(-0.8), U(sd * 0.2), U(-1)); c.stroke(); }
  c.lineWidth = U(0.034); c.beginPath(); c.moveTo(U(-0.3), U(-0.9)); c.lineTo(U(0.3), U(-0.9)); c.stroke();
  /* the tortoise shell that is its belly */
  const shell = new Path2D(); shell.ellipse(0, U(-0.25), U(0.21), U(0.25), 0, 0, TAU);
  c.fillStyle = lin(c, 0, U(-0.5), 0, 0, [[0, 'rgb(150,108,52)'], [1, 'rgb(52,34,16)']]); c.fill(shell);
  c.strokeStyle = col(GOLD, 0.9); c.lineWidth = 1.4; c.stroke(shell);
  c.strokeStyle = col(GOLD, 0.4); c.lineWidth = 1; c.beginPath();
  for (const sd of [-1, 1]) { c.moveTo(U(sd * 0.07), U(-0.48)); c.quadraticCurveTo(U(sd * 0.13), U(-0.25), U(sd * 0.07), U(-0.02)); c.moveTo(U(sd * 0.1), U(-0.36)); c.lineTo(U(sd * 0.2), U(-0.33)); c.moveTo(U(sd * 0.11), U(-0.18)); c.lineTo(U(sd * 0.2), U(-0.16)); }
  c.moveTo(U(-0.08), U(-0.36)); c.lineTo(U(0.08), U(-0.36)); c.moveTo(U(-0.09), U(-0.16)); c.lineTo(U(0.09), U(-0.16));
  c.stroke();
  /* seven strings, one of them still sounding */
  c.lineWidth = 1;
  for (let i = -3; i <= 3; i++) {
    const hum = i === 1 ? Math.sin(t * 22) * U(0.008) * (0.5 + 0.5 * Math.sin(t * 0.9)) : 0;
    c.strokeStyle = col('255,236,200', i === 1 ? 0.95 : 0.7); c.beginPath(); c.moveTo(U(i * 0.03), U(-0.14)); c.quadraticCurveTo(U(i * 0.045) + hum, U(-0.52), U(i * 0.06), U(-0.9)); c.stroke();
  }
  c.strokeStyle = col(GOLD, 0.9); c.lineWidth = U(0.02); c.beginPath(); c.moveTo(U(-0.11), U(-0.14)); c.lineTo(U(0.11), U(-0.14)); c.stroke();
  c.restore();
}

/**
 * The skin of the Nemean lion, flayed and left: draped over the edge of a
 * ledge, the hind end lying on the rock, the forelegs and the head hanging
 * down in front. The head is an empty mask, the eyes two holes, the lower
 * jaw hanging loose under it. Same line and bronze as the lyre.
 */
function lionSkin(c: CanvasRenderingContext2D, x: number, y: number, h: number, a: number) {
  c.save(); c.translate(x, y); c.globalAlpha = a; c.lineJoin = 'round'; c.lineCap = 'round';
  const U = (v: number) => v * h, P = (pts: Pt[], closed = true, k = 0.14) => curve(pts.map(([px, py]) => [U(px), U(py)] as Pt), closed, k);
  const edge = col(GOLD, 0.92), hide = lin(c, 0, 0, 0, U(1.05), [[0, 'rgb(150,108,52)'], [0.5, 'rgb(104,72,32)'], [1, 'rgb(52,34,16)']]);
  glow(c, 0, U(0.45), U(0.9), GOLD, 0.1);
  /* what lies on the rock: the hind end seen along the ledge, one hind leg out to the side, the tail over the edge */
  const tail = P([[-0.3, -0.05], [-0.5, -0.05], [-0.6, 0.02], [-0.63, 0.22], [-0.6, 0.4]], false);
  c.strokeStyle = edge; c.lineWidth = U(0.034); c.stroke(tail); c.strokeStyle = 'rgb(96,66,30)'; c.lineWidth = U(0.02); c.stroke(tail);
  const tuft = P([[-0.6, 0.38], [-0.56, 0.48], [-0.6, 0.6], [-0.65, 0.48]]);
  c.fillStyle = 'rgb(60,38,16)'; c.fill(tuft); c.strokeStyle = edge; c.lineWidth = 1.2; c.stroke(tuft);
  const hind = P([[0.26, -0.09], [0.5, -0.1], [0.66, -0.06], [0.74, 0.0], [0.66, 0.03], [0.5, -0.01], [0.32, 0.01]]);
  c.fillStyle = 'rgb(84,58,26)'; c.fill(hind); c.stroke(hind);
  const lying = P([[-0.36, 0.0], [-0.3, -0.1], [0.0, -0.12], [0.3, -0.1], [0.36, 0.0]], true, 0.1);
  c.fillStyle = 'rgb(96,66,30)'; c.fill(lying); c.strokeStyle = edge; c.lineWidth = 1.3; c.stroke(lying);
  /* what hangs: the shoulders, the two forelegs gone limp, the neck narrowing to the mask */
  const hang = P([[-0.36, 0.0], [-0.38, 0.14], [-0.46, 0.34], [-0.5, 0.66], [-0.47, 0.9], [-0.5, 1.0], [-0.42, 1.05], [-0.35, 0.99], [-0.35, 0.8], [-0.31, 0.5], [-0.24, 0.36], [-0.17, 0.44], [0.17, 0.44], [0.24, 0.34], [0.3, 0.48], [0.33, 0.7], [0.32, 0.8], [0.38, 0.9], [0.46, 0.86], [0.44, 0.76], [0.47, 0.58], [0.44, 0.3], [0.37, 0.12], [0.36, 0.0]], true, 0.12);
  c.fillStyle = hide; c.fill(hang); c.strokeStyle = edge; c.lineWidth = 1.4; c.stroke(hang);
  /* the fold over the edge, the seam down the back, the lie of the hair, the claws */
  c.strokeStyle = col('30,18,8', 0.6); c.lineWidth = 1; c.beginPath();
  c.moveTo(U(-0.34), U(0.03)); c.quadraticCurveTo(0, U(0.07), U(0.34), U(0.03)); c.moveTo(0, U(-0.1)); c.lineTo(0, U(0.4));
  for (let i = 0; i < 26; i++) { const px = (hash(i * 3.7) - 0.5) * 0.62, py = 0.08 + hash(i * 5.3) * 0.3; c.moveTo(U(px), U(py)); c.lineTo(U(px + px * 0.06), U(py + 0.05)); }
  for (const [px, py, sd] of [[-0.42, 0.72, -1], [0.39, 0.56, 1]] as [number, number, number][]) for (let i = 0; i < 5; i++) { c.moveTo(U(px + (hash(i * 2.1 + sd) - 0.5) * 0.08), U(py - 0.3 + i * 0.07)); c.lineTo(U(px + (hash(i * 4.3 + sd) - 0.5) * 0.08), U(py - 0.24 + i * 0.07)); }
  c.stroke();
  c.strokeStyle = col('255,236,200', 0.85); c.lineWidth = 1.2; c.beginPath();
  for (const [px, py] of [[-0.43, 1.03], [0.39, 0.88]] as Pt[]) for (let j = -1; j <= 1; j++) { c.moveTo(U(px + j * 0.035), U(py - 0.02)); c.lineTo(U(px + j * 0.045), U(py + 0.05)); }
  c.stroke();
  /* the mane, lank, hanging either side of the mask */
  const mane = P([[-0.19, 0.42], [0.19, 0.42], [0.28, 0.6], [0.27, 0.86], [0.2, 1.04], [0.15, 0.9], [0.1, 0.8], [-0.1, 0.8], [-0.16, 0.92], [-0.22, 1.08], [-0.28, 0.86], [-0.29, 0.6]], true, 0.12);
  c.fillStyle = 'rgb(66,42,18)'; c.fill(mane); c.strokeStyle = edge; c.lineWidth = 1.3; c.stroke(mane);
  c.strokeStyle = col(GOLD, 0.45); c.lineWidth = 1; c.beginPath();
  for (let i = 0; i < 16; i++) { const sd = i % 2 ? 1 : -1, f = hash(i * 2.9), x0 = sd * (0.1 + f * 0.14), y0 = 0.46 + hash(i * 7.1) * 0.1; c.moveTo(U(x0), U(y0)); c.quadraticCurveTo(U(x0 + sd * 0.07), U(y0 + 0.2), U(sd * (0.16 + f * 0.1)), U(0.8 + hash(i * 4.7) * 0.2)); }
  c.stroke();
  /* the mask: flat, a little askew, the ears fallen, the eyes two holes, the muzzle empty */
  c.save(); c.translate(0, U(0.68)); c.rotate(0.07);
  const face = P([[0, -0.2], [0.09, -0.19], [0.15, -0.23], [0.19, -0.15], [0.16, -0.06], [0.17, 0.04], [0.11, 0.14], [0.09, 0.22], [0, 0.25], [-0.09, 0.22], [-0.11, 0.14], [-0.17, 0.04], [-0.16, -0.06], [-0.2, -0.13], [-0.15, -0.22], [-0.09, -0.19]], true, 0.13);
  c.fillStyle = lin(c, 0, U(-0.2), 0, U(0.25), [[0, 'rgb(160,116,56)'], [1, 'rgb(96,66,30)']]); c.fill(face); c.strokeStyle = edge; c.lineWidth = 1.4; c.stroke(face);
  c.fillStyle = 'rgb(6,5,4)';
  c.fill(P([[-0.13, -0.05], [-0.08, -0.085], [-0.035, -0.04], [-0.08, -0.02]], true, 0.2)); c.fill(P([[0.13, -0.06], [0.08, -0.09], [0.035, -0.045], [0.085, -0.03]], true, 0.2));
  c.fill(P([[-0.04, 0.12], [0.04, 0.12], [0.012, 0.165], [-0.012, 0.165]], true, 0.08));
  c.strokeStyle = col('30,18,8', 0.7); c.lineWidth = 1; c.beginPath();
  c.moveTo(U(-0.02), U(-0.16)); c.lineTo(U(-0.015), U(0.1)); c.moveTo(U(0.02), U(-0.16)); c.lineTo(U(0.015), U(0.1)); c.moveTo(0, U(0.165)); c.lineTo(0, U(0.23));
  for (const sd of [-1, 1]) for (let j = 0; j < 3; j++) { c.moveTo(U(sd * 0.05), U(0.17 + j * 0.02)); c.lineTo(U(sd * 0.1), U(0.16 + j * 0.025)); }
  c.stroke();
  /* the upper teeth, then the lower jaw, come away and hanging by one side */
  c.fillStyle = 'rgb(236,220,190)';
  for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(U(sd * 0.075), U(0.225)); c.lineTo(U(sd * 0.05), U(0.3)); c.lineTo(U(sd * 0.035), U(0.235)); c.closePath(); c.fill(); }
  c.translate(U(0.02), U(0.27)); c.rotate(0.3);
  const jaw = P([[-0.085, 0.0], [-0.08, 0.1], [-0.03, 0.17], [0.04, 0.16], [0.08, 0.08], [0.075, 0.0], [0.04, 0.05], [-0.04, 0.05]], true, 0.14);
  c.fillStyle = 'rgb(18,10,6)'; c.fill(P([[-0.085, 0.0], [-0.04, 0.05], [0.04, 0.05], [0.075, 0.0], [0.05, -0.06], [-0.06, -0.06]], true, 0.1));
  c.fillStyle = 'rgb(110,76,34)'; c.fill(jaw); c.strokeStyle = edge; c.lineWidth = 1.3; c.stroke(jaw);
  c.fillStyle = 'rgb(236,220,190)';
  for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(U(sd * 0.072), U(0.01)); c.lineTo(U(sd * 0.055), U(-0.05)); c.lineTo(U(sd * 0.04), U(0.04)); c.closePath(); c.fill(); }
  c.restore();
  c.restore();
}

function club(c: CanvasRenderingContext2D, x: number, y: number, h: number, rot: number, a: number) {
  c.save(); c.translate(x, y); c.rotate(rot); c.globalAlpha = a;
  const U = (v: number) => v * h, parts: Path2D[] = [limb(0, 0, U(0.035), 0, U(-0.95), U(0.1))];
  for (const [kx, ky, kr] of [[-0.07, -0.86, 0.035], [0.08, -0.74, 0.03], [-0.06, -0.6, 0.026], [0.055, -0.5, 0.022], [0.07, -0.95, 0.03]]) { const k = new Path2D(); k.arc(U(kx), U(ky), U(kr), 0, TAU); parts.push(k); }
  c.strokeStyle = col(GOLD, 0.9); c.lineWidth = 2.4; c.lineJoin = 'round'; for (const p of parts) c.stroke(p);
  c.fillStyle = lin(c, U(-0.1), 0, U(0.1), 0, [[0, 'rgb(96,66,34)'], [1, 'rgb(40,26,12)']]); for (const p of parts) c.fill(p);
  c.strokeStyle = 'rgba(20,12,6,.6)'; c.lineWidth = 1; c.beginPath(); c.moveTo(U(-0.01), U(-0.1)); c.lineTo(U(-0.03), U(-0.8)); c.moveTo(U(0.012), U(-0.2)); c.lineTo(U(0.03), U(-0.7)); c.stroke();
  c.restore();
}

function oar(c: CanvasRenderingContext2D, x: number, y: number, h: number, rot: number, a: number) {
  c.save(); c.translate(x, y); c.globalAlpha = a;
  const U = (v: number) => v * h;
  glow(c, 0, U(-0.7), U(0.5), GOLD, 0.11);
  /* planted in the silt, blade up, as he was told to plant it */
  c.fillStyle = col('110,124,130', 0.4); c.beginPath(); c.ellipse(0, U(0.01), U(0.16), U(0.03), 0, 0, TAU); c.fill();
  c.rotate(rot);
  const blade = curve([[0, U(-0.58)], [U(0.05), U(-0.68)], [U(0.062), U(-0.88)], [U(0.035), U(-1)], [U(-0.035), U(-1)], [U(-0.062), U(-0.88)], [U(-0.05), U(-0.68)]], true);
  const shaft = limb(0, 0, U(0.014), 0, U(-0.66), U(0.013));
  c.strokeStyle = col(GOLD, 0.9); c.lineWidth = 2.2; c.lineJoin = 'round'; c.stroke(shaft); c.stroke(blade);
  c.fillStyle = lin(c, U(-0.06), 0, U(0.06), 0, [[0, 'rgb(128,96,52)'], [1, 'rgb(52,36,18)']]); c.fill(shaft); c.fill(blade);
  c.strokeStyle = 'rgba(20,12,6,.55)'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, U(-0.62)); c.lineTo(0, U(-0.98)); c.stroke();
  c.strokeStyle = col(GOLD, 0.8); c.lineWidth = 1.2; c.beginPath(); for (let i = 0; i < 3; i++) { c.moveTo(U(-0.016), U(-0.4 - i * 0.02)); c.lineTo(U(0.016), U(-0.4 - i * 0.02)); } c.stroke();
  c.restore();
}

/** A shelf of rock standing out of the wall, from the edge of the page to `x1`. */
function ledge(c: CanvasRenderingContext2D, x0: number, x1: number, y: number, a: number) {
  const d = x1 > x0 ? 1 : -1, th = 26;
  const p = poly([[x0, y - 3], [x1 - d * 30, y], [x1, y + 5], [x1 - d * 22, y + th * 0.7], [x1 - d * 90, y + th], [x0, y + th * 1.6]]);
  c.fillStyle = lin(c, 0, y, 0, y + th * 1.6, [[0, col('64,78,92', 0.95 * a)], [1, col('20,28,36', 0.95 * a)]]); c.fill(p);
  c.strokeStyle = col('170,190,206', 0.6 * a); c.lineWidth = 1.2; c.beginPath(); c.moveTo(x0, y - 3); c.lineTo(x1 - d * 30, y); c.lineTo(x1, y + 5); c.stroke();
}

function relics(S: Stage) {
  const a = smooth(reach(S, 'relics', 1.05, 0.66));
  if (a <= 0.01) return;
  const { c, W, t } = S;
  if (S.phone) {
    const b = spot(S, 'p-relics', 'relics', 1, 0);
    if (!seen(S, b)) return;
    const gy = b.y + b.h * 0.9, h = b.h;
    ledge(c, 0, W * 0.4, gy - h * 0.2, a); lyre(c, W * 0.18, gy - h * 0.2, h * 0.4, t, a);
    ledge(c, W, W * 0.36, gy, a); oar(c, W * 0.88, gy, h * 0.7, 0.06, a);
    /* a spur of rock for the skin to hang on */
    c.fillStyle = col('46,58,70', 0.95 * a); c.beginPath(); c.ellipse(W * 0.6, gy - h * 0.34, h * 0.13, h * 0.06, 0, 0, TAU); c.fill(); c.fillRect(W * 0.6 - h * 0.05, gy - h * 0.34, h * 0.1, h * 0.36);
    lionSkin(c, W * 0.6, gy - h * 0.39, h * 0.3, a); club(c, W * 0.63, gy - h * 0.4, h * 0.3, 0.5, a);
    return;
  }
  const y0 = topOf(S, 'relics');
  if (y0 < -700 || y0 > S.H + 300) return;
  const l = S.colL, r = S.colR;
  ledge(c, 0, l - 74, y0 + 96, a); lyre(c, l - 178, y0 + 96, 178, t, a);
  ledge(c, W, r + 90, y0 + 150, a); lionSkin(c, r + 170, y0 + 150, 170, a); club(c, r + 190, y0 + 146, 190, 0.5, a);
  ledge(c, 0, l - 130, y0 + 340, a); oar(c, l - 250, y0 + 340, 185, -0.06, a);
}

/* ---- two mirrors -------------------------------------------------------- */

function along(pts: Pt[], n: number): Pt[] {
  const out: Pt[] = [], m = pts.length - 1;
  for (let i = 0; i <= n; i++) {
    const f = (i / n) * m, j = Math.min(m - 1, Math.floor(f)), u = f - j;
    const p0 = pts[Math.max(0, j - 1)], p1 = pts[j], p2 = pts[j + 1], p3 = pts[Math.min(m, j + 2)];
    const cr = (v0: number, v1: number, v2: number, v3: number) => 0.5 * (2 * v1 + (v2 - v0) * u + (2 * v0 - 5 * v1 + 4 * v2 - v3) * u * u + (3 * v1 - v0 - 3 * v2 + v3) * u * u * u);
    out.push([cr(p0[0], p1[0], p2[0], p3[0]), cr(p0[1], p1[1], p2[1], p3[1])]);
  }
  return out;
}

/** One arm of the mimic octopus, banded brown and white, suckers along one side. */
function arm(c: CanvasRenderingContext2D, pts: Pt[], r0: number, r1: number) {
  const s = along(pts, 66), n = s.length - 1;
  for (let i = 0; i < n; i++) {
    const ra = lerp(r0, r1, i / n), rb = lerp(r0, r1, (i + 1) / n), [x1, y1] = s[i], [x2, y2] = s[i + 1], an = Math.atan2(y2 - y1, x2 - x1), nx = -Math.sin(an), ny = Math.cos(an);
    if (i % 2 === 0) { c.fillStyle = 'rgb(238,226,210)'; c.beginPath(); c.arc(x1 + nx * ra * 0.95, y1 + ny * ra * 0.95, ra * 0.3, 0, TAU); c.fill(); }
    c.fillStyle = c.strokeStyle = Math.floor(i / 4) % 2 ? 'rgb(232,220,200)' : 'rgb(112,68,42)'; c.lineWidth = 1;
    c.beginPath(); c.moveTo(x1 + nx * ra, y1 + ny * ra); c.lineTo(x2 + nx * rb, y2 + ny * rb); c.lineTo(x2 - nx * rb, y2 - ny * rb); c.lineTo(x1 - nx * ra, y1 - ny * ra); c.closePath(); c.fill(); c.stroke();
  }
}

function frame(c: CanvasRenderingContext2D, r: number, rx: number) {
  /* the handle, then the bronze rim */
  const h = limb(0, r * 0.98, r * 0.11, 0, r * 2.15, r * 0.085);
  c.fillStyle = lin(c, -r * 0.1, 0, r * 0.1, 0, [[0, 'rgb(190,140,70)'], [1, 'rgb(84,56,22)']]); c.fill(h); c.strokeStyle = col(GOLD, 0.9); c.lineWidth = 1.2; c.stroke(h);
  c.beginPath(); c.arc(0, r * 2.2, r * 0.12, 0, TAU); c.fill(); c.stroke();
  c.strokeStyle = 'rgb(150,106,48)'; c.lineWidth = r * 0.13; c.beginPath(); c.ellipse(0, 0, rx, r, 0, 0, TAU); c.stroke();
  c.strokeStyle = col('255,226,160', 0.9); c.lineWidth = 1.3; c.beginPath(); c.ellipse(0, 0, rx + r * 0.065, r * 1.065, 0, 0, TAU); c.stroke();
}

function mimicMirror(S: Stage, x: number, y: number, r: number, a: number) {
  const { c, t } = S;
  c.save(); c.translate(x, y); c.globalAlpha = a;
  c.save(); c.rotate(-0.1);
  /* the glass faces the reader, and the reader is in it */
  c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip();
  c.fillStyle = lin(c, -r, -r, r, r, [[0, 'rgb(30,58,74)'], [1, 'rgb(6,16,24)']]); c.fillRect(-r, -r, r * 2, r * 2);
  const bust = new Path2D(); bust.ellipse(0, -r * 0.2, r * 0.27, r * 0.33, 0, 0, TAU);
  bust.addPath(curve([[-r * 0.14, r * 0.08], [-r * 0.62, r * 0.36], [-r * 0.78, r * 1.1], [r * 0.78, r * 1.1], [r * 0.62, r * 0.36], [r * 0.14, r * 0.08]], true, 0.12));
  c.fillStyle = col('150,214,250', 0.62); c.fill(bust);
  /* lines of what the reader said, drawn down into the handle */
  for (let i = 0; i < 6; i++) {
    const q = S.still ? i / 6 : (t * 0.16 + i / 6) % 1, w = r * (0.5 - 0.42 * q);
    c.fillStyle = col('236,246,252', 0.75 * Math.sin(q * Math.PI)); c.fillRect(-w / 2, lerp(-r * 0.1, r * 0.96, q), w, 2);
  }
  c.strokeStyle = col('255,255,255', 0.35); c.lineWidth = r * 0.07; c.beginPath(); c.arc(0, 0, r * 0.82, -2.6, -1.9); c.stroke();
  c.restore();
  frame(c, r, r);
  c.restore();
  /* the arm that holds it comes up from the corner and takes two turns on the handle */
  const R = (px: number, py: number): Pt => [px * r, py * r];
  arm(c, [R(-2.9, 4.0), R(-2.2, 3.1), R(-1.2, 2.75), R(-0.2, 2.5), R(0.42, 2.05), R(0.38, 1.62), R(-0.12, 1.5), R(-0.28, 1.8), R(0.12, 1.86), R(0.3, 1.5), R(0.08, 1.24)], r * 0.36, r * 0.035);
  c.restore();
}

function leaderMirror(S: Stage, x: number, y: number, r: number, a: number, beam: number) {
  const { c, t } = S, rx = r * 0.62;
  c.save(); c.translate(x, y); c.globalAlpha = a;
  /* what it shows goes out from it toward the reader */
  if (beam > 0) { c.fillStyle = lin(c, 0, 0, -beam, 0, [[0, col(GOLD, 0.2)], [1, col(GOLD, 0)]]); c.beginPath(); c.moveTo(0, -r * 0.9); c.lineTo(-beam, -r * 1.7); c.lineTo(-beam, r * 1.5); c.lineTo(0, r * 0.9); c.fill(); }
  glow(c, 0, 0, r * 2, GOLD, 0.14);
  /* the hand and the forearm, solid: a living man holds this one */
  const hand: Path2D[] = [limb(r * 1.9, r * 3.9, r * 0.36, r * 0.3, r * 2.0, r * 0.25)];
  const fist = new Path2D(); fist.ellipse(r * 0.04, r * 1.62, r * 0.33, r * 0.27, -0.2, 0, TAU); hand.push(fist);
  hand.push(limb(-r * 0.2, r * 1.7, r * 0.09, -r * 0.1, r * 1.3, r * 0.075));
  c.rotate(0.1);
  /* the glass is turned on the world, so we see it from one side: a level horizon, the sun on it, a sea */
  c.save(); c.beginPath(); c.ellipse(0, 0, rx, r, 0, 0, TAU); c.clip();
  const hz = r * 0.16;
  c.fillStyle = lin(c, 0, -r, 0, hz, [[0, 'rgb(18,36,70)'], [0.6, 'rgb(120,96,110)'], [1, 'rgb(244,196,116)']]); c.fillRect(-rx, -r, rx * 2, r + hz);
  c.fillStyle = 'rgb(255,236,190)'; c.beginPath(); c.arc(0, hz, r * 0.2, 0, TAU); c.fill();
  c.fillStyle = col('255,255,255', 0.8); for (let i = 0; i < 5; i++) c.fillRect((hash(i * 3.1) - 0.5) * rx * 1.5, -r * (0.45 + hash(i * 5.3) * 0.45), 1.6, 1.6);
  c.fillStyle = lin(c, 0, hz, 0, r, [[0, 'rgb(40,84,104)'], [1, 'rgb(8,26,40)']]); c.fillRect(-rx, hz, rx * 2, r);
  for (let i = 0; i < 7; i++) { const w = r * (0.07 + i * 0.045) * (0.7 + 0.3 * Math.sin(t * 1.4 + i * 1.9)); c.fillStyle = col('255,232,180', 0.85 - i * 0.09); c.fillRect(-w / 2, hz + r * (0.04 + i * 0.1), w, 1.6); }
  c.strokeStyle = col('255,255,255', 0.3); c.lineWidth = r * 0.06; c.beginPath(); c.ellipse(0, 0, rx * 0.8, r * 0.82, 0, -2.5, -1.9); c.stroke();
  c.restore();
  frame(c, r, rx);
  c.strokeStyle = col(DAWN, 0.9); c.lineWidth = 2.2; c.lineJoin = 'round'; for (const p of hand) c.stroke(p);
  c.fillStyle = 'rgb(12,12,16)'; for (const p of hand) c.fill(p);
  c.strokeStyle = col(DAWN, 0.5); c.lineWidth = 1; c.beginPath(); for (let i = 0; i < 3; i++) { c.moveTo(-r * 0.24 + i * r * 0.03, r * (1.5 + i * 0.1)); c.lineTo(r * 0.1 + i * r * 0.03, r * (1.44 + i * 0.1)); } c.stroke();
  c.restore();
}

function mirrors(S: Stage) {
  const a = smooth(reach(S, 'mirror', 1.0, 0.62));
  if (a <= 0.01) return;
  if (S.phone) {
    const b = spot(S, 'p-mirrors', 'mirror', 1, 0);
    if (!seen(S, b)) return;
    const r = Math.min(b.w * 0.17, b.h * 0.2);
    mimicMirror(S, b.w * 0.28, b.y + b.h * 0.3, r, a); leaderMirror(S, b.w * 0.72, b.y + b.h * 0.3, r, a, 0);
    return;
  }
  let b = spot(S, 'p-mirrors', 'mirror', -1, 420, 60);
  if (seen(S, b)) mimicMirror(S, b.x + b.w * 0.56, b.y + b.h * 0.3, 88, a);
  b = spot(S, 'p-mirrors', 'mirror', 1, 420, 60);
  if (seen(S, b)) leaderMirror(S, b.x + b.w * 0.42, b.y + b.h * 0.3, 88, a, b.x + b.w * 0.42 - S.colR - 14);
}

/* ---- the Trieste -------------------------------------------------------- */

function craft(c: CanvasRenderingContext2D, L: number) {
  const U = (v: number) => v * L, steel = (p: Path2D, y0: number, y1: number) => { c.fillStyle = lin(c, 0, U(y0), 0, U(y1), [[0, 'rgb(22,32,42)'], [1, 'rgb(150,164,172)']]); c.fill(p); c.strokeStyle = col('214,228,236', 0.8); c.lineWidth = 1.2; c.lineJoin = 'round'; c.stroke(p); };
  /* the two hoppers of iron shot, hung under the float fore and aft of the sphere */
  for (const hx of [-0.26, 0.2]) { steel(poly([[U(hx - 0.05), U(-0.012)], [U(hx + 0.05), U(-0.012)], [U(hx + 0.014), U(0.1)], [U(hx - 0.014), U(0.1)]]), -0.01, 0.12); steel(poly([[U(hx - 0.009), U(0.1)], [U(hx + 0.009), U(0.1)], [U(hx + 0.009), U(0.122)], [U(hx - 0.009), U(0.122)]]), 0.09, 0.13); }
  /* the rudder, the tower with its mast, the screws on the deck */
  steel(poly([[U(0.43), U(-0.17)], [U(0.515), U(-0.265)], [U(0.53), U(-0.11)], [U(0.47), U(-0.1)]]), -0.3, -0.05);
  const tower = new Path2D(); tower.roundRect(U(-0.075), U(-0.292), U(0.075), U(0.1), [U(0.016), U(0.016), 0, 0]); steel(tower, -0.36, -0.16);
  c.strokeStyle = col('214,228,236', 0.7); c.lineWidth = 1.2; c.beginPath(); c.moveTo(U(-0.04), U(-0.292)); c.lineTo(U(-0.04), U(-0.345)); c.moveTo(U(-0.055), U(-0.33)); c.lineTo(U(-0.025), U(-0.33));
  /* the rail along the deck */
  c.moveTo(U(-0.36), U(-0.226)); c.lineTo(U(0.38), U(-0.226)); for (let i = 0; i <= 12; i++) { const px = -0.36 + i * 0.0617; if (px > -0.09 && px < 0.01) continue; c.moveTo(U(px), U(-0.226)); c.lineTo(U(px), U(-0.2)); }
  c.stroke();
  for (const px of [-0.22, 0.27]) { const pod = new Path2D(); pod.ellipse(U(px), U(-0.212), U(0.026), U(0.012), 0, 0, TAU); steel(pod, -0.24, -0.19); }
  /* the float: a long tank of petrol, lighter than the sea */
  const fl = curve(([[-0.5, -0.11], [-0.465, -0.17], [-0.36, -0.2], [0, -0.205], [0.36, -0.2], [0.47, -0.16], [0.5, -0.1], [0.47, -0.045], [0.36, -0.008], [0, 0], [-0.36, -0.008], [-0.465, -0.05]] as Pt[]).map(([px, py]) => [U(px), U(py)] as Pt), true, 0.14);
  steel(fl, -0.2, 0.02);
  c.save(); c.clip(fl);
  c.strokeStyle = 'rgba(8,14,20,.4)'; c.lineWidth = 1; c.beginPath(); for (let i = -10; i <= 10; i++) { c.moveTo(U(i * 0.046), U(-0.21)); c.lineTo(U(i * 0.046), U(0.01)); } c.stroke();
  c.fillStyle = 'rgba(8,14,20,.3)'; c.fillRect(U(-0.5), U(-0.115), U(1), U(0.012));
  c.restore();
  /* the sphere the two men sit in, its collar, its hatch, its one window */
  const sx = -0.04, sy = 0.08, r = 0.076;
  steel(poly([[U(sx - 0.05), U(-0.006)], [U(sx + 0.05), U(-0.006)], [U(sx + 0.058), U(0.03)], [U(sx - 0.058), U(0.03)]]), -0.01, 0.05);
  const g = c.createRadialGradient(U(sx - 0.035), U(sy + 0.03), U(0.005), U(sx), U(sy), U(r));
  g.addColorStop(0, 'rgb(214,226,232)'); g.addColorStop(0.55, 'rgb(110,126,138)'); g.addColorStop(1, 'rgb(26,36,46)');
  c.fillStyle = g; c.beginPath(); c.arc(U(sx), U(sy), U(r), 0, TAU); c.fill(); c.strokeStyle = col('226,238,244', 0.85); c.lineWidth = 1.3; c.stroke();
  c.strokeStyle = 'rgba(8,14,20,.5)'; c.lineWidth = 1; c.beginPath(); c.arc(U(sx), U(sy), U(r * 0.985), -0.5, 0.5 + Math.PI); c.moveTo(U(sx - r), U(sy)); c.lineTo(U(sx + r), U(sy)); c.stroke();
  c.strokeStyle = col('226,238,244', 0.7); c.beginPath(); c.arc(U(sx + r * 0.52), U(sy - r * 0.1), U(0.02), 0, TAU); c.stroke();
  const wx = U(sx - r * 0.84), wy = U(sy + r * 0.34);
  steel(poly([[wx + U(0.012), wy - U(0.02)], [wx - U(0.014), wy - U(0.006)], [wx - U(0.004), wy + U(0.018)], [wx + U(0.02), wy + U(0.008)]]), 0.08, 0.14);
  glow(c, wx - U(0.004), wy + U(0.004), U(0.05), '190,240,255', 0.7);
  c.fillStyle = 'rgb(226,250,255)'; c.beginPath(); c.arc(wx - U(0.004), wy + U(0.004), U(0.008), 0, TAU); c.fill();
  /* the lamp on its boom ahead of the window */
  c.strokeStyle = col('214,228,236', 0.8); c.lineWidth = 1.4; c.beginPath(); c.moveTo(U(-0.14), U(-0.005)); c.lineTo(U(-0.185), U(0.06)); c.stroke();
  c.save(); c.translate(U(-0.19), U(0.066)); c.rotate(0.95); steel(poly([[-U(0.016), -U(0.011)], [U(0.012), -U(0.015)], [U(0.012), U(0.015)], [-U(0.016), U(0.011)]]), -0.02, 0.02); c.restore();
}

function trieste(S: Stage) {
  const b = boxOf(S, 'bump-bottom');
  if (!b || b.y > S.H * 1.2 || b.y + b.h < -S.H * 0.5) return;
  const { c, W, H, t } = S, p = bump('the-bottom');
  const L = S.phone ? W * 0.9 : Math.min(W * 0.6, 880), floor = b.y + b.h - H * 0.02;
  const drop = (1 - smooth(seg(p, 0.08, 0.9))) * H * 0.8, land = smooth(seg(p, 0.78, 1));
  const cx = W / 2 + L * 0.03 + Math.sin(t * 0.3) * 3, cy = floor - L * 0.215 - drop + Math.sin(t * 0.5) * 2 * (1 - land);
  /* the floor of the trench: a pale ooze, painted once */
  c.save(); c.translate(0, Math.round(floor));
  cache(c, 'sea-ooze', W + 'x' + H, [0, -6, W, H * 0.23 + 6], (k) => {
    k.fillStyle = lin(k, 0, -6, 0, H * 0.22, [[0, col('128,136,130', 0)], [0.1, col('128,136,130', 0.34)], [1, col('128,136,130', 0)]]); k.fillRect(0, -6, W, H * 0.23);
    k.strokeStyle = col('190,200,196', 0.3); k.lineWidth = 1; k.beginPath();
    for (let i = 0; i < 26; i++) { const rx = hash(i * 3.7) * W, ry = 8 + hash(i * 5.1) * H * 0.1, rw = 14 + hash(i) * 40; k.moveTo(rx - rw, ry); k.quadraticCurveTo(rx, ry - 3, rx + rw, ry); }
    k.stroke();
  });
  c.restore();
  const near = clamp01(1 - drop / (H * 0.6)), lx = cx - L * 0.19, ly = cy + L * 0.07, fx = cx - L * 0.36;
  /* the beam, and its pool on the ooze */
  if (floor > ly) { const q = Math.min(1, (L * 0.42) / (floor - ly)), ex = lerp(lx, fx, q), ey = lerp(ly, floor + 4, q); c.fillStyle = lin(c, lx, ly, ex, ey, [[0, col('214,240,255', 0.34)], [1, col('214,240,255', q < 1 ? 0 : 0.05)]]); c.beginPath(); c.moveTo(lx, ly); c.lineTo(ex - L * 0.13 * q, ey); c.lineTo(ex + L * 0.11 * q, ey); c.closePath(); c.fill(); }
  c.save(); c.translate(fx, floor + 6); c.scale(1, 0.2); glow(c, 0, 0, L * 0.2, '214,240,255', 0.5 * near); c.restore();
  /* the guide chain touches first */
  c.strokeStyle = col('200,214,222', 0.6); c.lineWidth = 1.2; c.setLineDash([3, 3]); c.beginPath(); c.moveTo(cx + L * 0.36, cy - L * 0.01); c.lineTo(cx + L * 0.36 + Math.sin(t * 0.7) * 3 * (1 - land), Math.min(floor + 4, cy + L * 0.5)); c.stroke(); c.setLineDash([]);
  c.save(); c.translate(cx, cy);
  cache(c, 'sea-trieste', `${Math.round(L)}`, [-L * 0.56, -L * 0.37, L * 1.13, L * 0.56], (k) => craft(k, L));
  glow(c, -L * 0.19, L * 0.066, L * 0.05, '226,246,255', 0.8);
  c.restore();
  /* the silt she raises, which hung there the whole twenty minutes */
  for (let i = 0; i < (S.phone ? 6 : 10); i++) {
    const sx = cx - L * 0.04 + (hash(i * 2.3) - 0.5) * L * 0.8, rise = land * (8 + hash(i * 4.1) * L * 0.09) + Math.sin(t * 0.4 + i) * 3;
    glow(c, sx, floor - rise, (0.04 + hash(i * 6.7) * 0.07) * L * (0.4 + 0.6 * land), '176,182,172', 0.2 * land);
  }
  if (near > 0.5) swarm(S, fx, floor - L * 0.05, L * 0.1, S.phone ? 4 : 7, S.phone ? 5 : 8, (near - 0.5) * 2);
}

export const hadal: Part = {
  setup() {
    markEl('zone-hadal', 'section[data-depth="6000,10935"]'); markEl('zone-bottom', 'section.bottom'); markEl('bump-bottom', '[data-bumper-name="the-bottom"]');
    mark('deepest', 'The deepest water on Earth'); plate('p-hadal');
    mark('relics', 'Orpheus went down for love'); plate('p-relics');
    mark('mirror', 'both carry a mirror'); plate('p-mirrors');
  },
  back(S) { if (!S.phone) walls(S); },
  front(S) { if (S.phone) walls(S); deep(S); relics(S); mirrors(S); trieste(S); },
};
