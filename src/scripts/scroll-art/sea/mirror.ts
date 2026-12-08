/**
 * The surface chapter, drawn in dark ink on pale water.
 *
 * The puzzle box of Horner and Whiten: a clear box with a bolt across a
 * hole in its lid and a door in its front, the treat in plain sight behind
 * the door. A chimpanzee's hand goes straight in at the door. A child's
 * hand taps the lid with the stick first.
 *
 * Echo and Narcissus: the boy kneels at the lip of a pool and hangs over
 * it, a narcissus nodding beside his hands, his face and chest lit from
 * the water as from a screen. Echo sits on the slope behind him. She is
 * solid only on the side that faces him; behind, she thins to contour
 * lines, and past those to rings of sound going out.
 */
import { TAU, clamp01, hash, lerp, seg, smooth } from '../kit';
import { narcissus } from '../narcissus';
import { INK, col, curve, glow, limb, lin, mark, plate, poly, reach, seen, spot } from './stage';
import type { Pt, Stage } from './stage';
import type { Part } from './mount';

const DARK = '22,40,48';

/* ---- the puzzle box --------------------------------------------------- */

function drawBox(S: Stage, x: number, y: number, u: number, a: number) {
  const { c, t } = S;
  c.save(); c.translate(x, y); c.globalAlpha = a;
  const P = (px: number, py: number, d = 0): Pt => [(px + d * 0.46) * u, (py - d * 0.33) * u];
  const BW = 3.4, BH = 2.6, BD = 1.8;
  const quad = (q: Pt[]) => poly(q);
  const face = (q: Pt[], fill: string, edge: number, w = 1.3) => { const p = quad(q); c.fillStyle = fill; c.fill(p); c.strokeStyle = col(INK, edge); c.lineWidth = w; c.lineJoin = 'round'; c.stroke(p); };
  /* its shadow on the table, and the table edge */
  c.fillStyle = col(INK, 0.16); c.beginPath(); c.ellipse(BW * 0.62 * u, (BH + 0.12) * u, BW * 0.78 * u, 0.3 * u, 0, 0, TAU); c.fill();
  /* back and far faces first: seen through the glass */
  face([P(0, 0, BD), P(BW, 0, BD), P(BW, BH, BD), P(0, BH, BD)], 'rgba(255,255,255,.2)', 0.3, 0.9);
  face([P(0, BH), P(BW, BH), P(BW, BH, BD), P(0, BH, BD)], 'rgba(255,255,255,.3)', 0.3, 0.9);
  /* the shelf that makes the top chamber a dead end */
  face([P(0, 0.85), P(BW, 0.85), P(BW, 0.85, BD), P(0, 0.85, BD)], 'rgba(120,160,172,.3)', 0.4, 0.9);
  /* the treat, in plain sight on its tray in the lower chamber */
  const [tx, ty] = P(1.75, BH - 0.3, BD * 0.5);
  c.fillStyle = col(INK, 0.3); c.beginPath(); c.ellipse(tx, ty + 0.2 * u, 0.5 * u, 0.12 * u, 0, 0, TAU); c.fill();
  glow(c, tx, ty, 0.8 * u, '255,170,60', 0.5);
  c.fillStyle = lin(c, tx, ty - 0.26 * u, tx, ty + 0.26 * u, [[0, '#ffb24a'], [1, '#c8501c']]); c.beginPath(); c.arc(tx, ty, 0.24 * u, 0, TAU); c.fill();
  c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(tx - 0.08 * u, ty - 0.1 * u, 0.07 * u, 0.045 * u, -0.6, 0, TAU); c.fill();

  /* the chimpanzee's arm: in at the door, straight to the treat, nothing else */
  const fl = S.still ? 0 : Math.sin(t * 1.1) * 0.03;
  const E: Pt = [-1.5, 4.9], Wr: Pt = [0.22, 2.74];
  const dl = Math.hypot(1.96, -0.72), dx = 1.96 / dl, dy = -0.72 / dl, nx = -dy, ny = dx;
  const at = (f: number, s: number): Pt => [(Wr[0] + dx * f + nx * s) * u, (Wr[1] + dy * f + ny * s) * u];
  const turn = (vx: number, vy: number, an: number): Pt => [vx * Math.cos(an) - vy * Math.sin(an), vx * Math.sin(an) + vy * Math.cos(an)];
  const SKIN = 'rgb(84,66,62)', HIDE = 'rgb(30,26,27)';
  const forearm = limb(E[0] * u, E[1] * u, 0.54 * u, Wr[0] * u, Wr[1] * u, 0.3 * u);
  /* the hand, hairless: a long narrow back, four long fingers of three joints curling on the treat, a short thumb set low by the wrist */
  const hand: Path2D[] = [limb(...at(0.02, 0), 0.26 * u, ...at(0.74, 0), 0.3 * u)];
  const joints: Pt[] = [], tips: [Pt, number][] = [];
  for (let i = 0; i < 4; i++) {
    const off = -0.21 + i * 0.14, len = [0.92, 1, 0.96, 0.8][i];
    let [px, py] = at(0.78, off), an = (i - 1.5) * 0.05;
    const seg3 = [0.42, 0.32, 0.24], wd = [0.105, 0.092, 0.08, 0.066];
    for (let j = 0; j < 3; j++) {
      an += 0.12 + 0.1 * j + fl * (j + 1);
      const [vx, vy] = turn(dx, dy, an), qx = px + vx * seg3[j] * len * u, qy = py + vy * seg3[j] * len * u;
      hand.push(limb(px, py, wd[j] * u, qx, qy, wd[j + 1] * u));
      joints.push([px, py]);
      px = qx; py = qy;
      if (j === 2) tips.push([[px, py], an]);
    }
  }
  { const [px, py] = at(0.2, 0.25); const [vx, vy] = turn(dx, dy, 0.75), mx = px + vx * 0.24 * u, my = py + vy * 0.24 * u; const [wx, wy2] = turn(dx, dy, 0.45);
    hand.push(limb(px, py, 0.12 * u, mx, my, 0.095 * u), limb(mx, my, 0.095 * u, mx + wx * 0.2 * u, my + wy2 * 0.2 * u, 0.075 * u)); }
  /* a light edge under everything, so it stands off the page */
  c.fillStyle = col('255,255,255', 0.9); c.save(); c.translate(-0.05 * u, -0.05 * u); for (const p of hand) c.fill(p); c.restore();
  /* the arm comes in from off the plate: it is whole from the elbow side of the wrist on */
  const fade = (rgb: string) => lin(c, E[0] * u, E[1] * u, Wr[0] * u, Wr[1] * u, [[0.1, 'rgba(' + rgb + ',0)'], [0.36, 'rgba(' + rgb + ',1)'], [1, 'rgba(' + rgb + ',1)']]);
  c.fillStyle = fade('30,26,27'); c.fill(forearm);
  /* the coat: every hair lies the same way, back toward the elbow, and stands a little off the edge */
  const ax = Wr[0] - E[0], ay = Wr[1] - E[1], al = Math.hypot(ax, ay), ux = ax / al, uy = ay / al, px2 = -uy, py2 = ux;
  c.lineCap = 'round';
  for (let pass = 0; pass < 2; pass++) {
    c.strokeStyle = pass ? fade('134,116,108') : fade('14,12,14'); c.lineWidth = pass ? 0.9 : 1.3; c.beginPath();
    for (let i = 0; i < (pass ? 70 : 90); i++) {
      const f = 0.2 + hash(i * 1.7 + pass * 31) * 0.72, r = lerp(0.54, 0.3, f), s = (hash(i * 3.9 + pass * 17) * 2 - 1) * (pass ? 0.8 : 1.0), ln = 0.2 + hash(i * 5.1 + pass) * 0.2;
      const bx = (E[0] + ax * f + px2 * s * r) * u, by = (E[1] + ay * f + py2 * s * r) * u;
      c.moveTo(bx, by); c.lineTo(bx + (-ux * ln + px2 * s * 0.07) * u, by + (-uy * ln + py2 * s * 0.07) * u);
    }
    c.stroke();
  }
  /* the bare wrist and hand */
  c.strokeStyle = col('16,14,16', 0.95); c.lineWidth = 2.2; c.lineJoin = 'round'; for (const p of hand) c.stroke(p);
  c.fillStyle = SKIN; for (const p of hand) c.fill(p);
  c.strokeStyle = 'rgba(16,14,16,.45)'; c.lineWidth = 0.9; for (let i = 1; i < hand.length; i++) c.stroke(hand[i]);
  /* where the coat stops at the wrist: a ragged cuff of hair over the skin */
  c.strokeStyle = HIDE; c.lineWidth = 1.3; c.beginPath();
  for (let i = 0; i < 14; i++) { const s = (i / 13 - 0.5) * 0.6, [bx, by] = at(-0.06, s), ln = 0.1 + hash(i * 2.3) * 0.12; c.moveTo(bx, by); c.lineTo(bx + dx * ln * u, by + dy * ln * u); }
  c.stroke();
  /* the knuckles, pale and creased, and the nails */
  c.strokeStyle = 'rgba(206,180,166,.8)'; c.lineWidth = 1;
  joints.forEach(([jx, jy], i) => { const r = (i % 3 === 0 ? 0.085 : 0.06) * u; c.beginPath(); c.arc(jx, jy, r, -2.5, -0.5); c.stroke(); if (i % 3 === 0) { c.beginPath(); c.arc(jx, jy, r * 0.55, -2.5, -0.5); c.stroke(); } });
  c.fillStyle = 'rgba(214,196,184,.85)';
  for (const [[tx2, ty2], an] of tips) { c.beginPath(); c.ellipse(tx2, ty2 - 0.015 * u, 0.055 * u, 0.035 * u, Math.atan2(dy, dx) + an, 0, TAU); c.fill(); }

  /* the front of the box, with its door swung open, and the top with its bolt */
  const front = quad([P(0, 0), P(BW, 0), P(BW, BH), P(0, BH)]);
  c.fillStyle = lin(c, 0, 0, BW * u, BH * u, [[0, 'rgba(255,255,255,.38)'], [0.5, 'rgba(255,255,255,.12)'], [1, 'rgba(255,255,255,.3)']]); c.fill(front);
  /* the door hole is cut out of the glass sheen: paint it darker, as an opening */
  const hole = quad([P(0.55, 1.75), P(1.5, 1.75), P(1.5, 2.5), P(0.55, 2.5)]);
  c.fillStyle = 'rgba(40,70,82,.28)'; c.fill(hole); c.strokeStyle = col(INK, 0.8); c.lineWidth = 1.3; c.stroke(hole);
  face([P(1.5, 1.75), P(1.5, 2.5), P(1.5, 2.56, -0.7), P(1.5, 1.81, -0.7)], 'rgba(255,255,255,.5)', 0.8);
  /* the arm again where it passes in front of the glass: nothing, it is already inside; only streaks of light on the glass */
  c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2.4; c.lineCap = 'round';
  c.beginPath(); c.moveTo(...P(2.3, 0.25)); c.lineTo(...P(1.95, 0.75)); c.moveTo(...P(2.6, 0.3)); c.lineTo(...P(2.42, 0.56)); c.moveTo(...P(3.05, 1.3)); c.lineTo(...P(2.6, 2.2)); c.stroke();
  c.strokeStyle = col(INK, 0.85); c.lineWidth = 1.5; c.stroke(front);
  face([P(BW, 0), P(BW, 0, BD), P(BW, BH, BD), P(BW, BH)], 'rgba(255,255,255,.16)', 0.85, 1.5);
  face([P(0, 0), P(BW, 0), P(BW, 0, BD), P(0, 0, BD)], 'rgba(255,255,255,.44)', 0.85, 1.5);
  /* the hole in the lid, and the bolt lying across it in two staples */
  const [hx, hy] = P(1.7, 0, BD * 0.5);
  c.fillStyle = 'rgba(30,58,70,.5)'; c.beginPath(); c.ellipse(hx, hy, 0.34 * u, 0.13 * u, 0, 0, TAU); c.fill();
  const slide = (0.5 + 0.5 * Math.sin(t * 0.7)) * 0.22;
  const b0 = P(0.75 + slide, 0, BD * 0.5), b1 = P(2.5 + slide, 0, BD * 0.5);
  c.strokeStyle = 'rgb(30,44,52)'; c.lineWidth = 0.13 * u; c.lineCap = 'round'; c.beginPath(); c.moveTo(b0[0], b0[1] - 0.05 * u); c.lineTo(b1[0], b1[1] - 0.05 * u); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 0.03 * u; c.beginPath(); c.moveTo(b0[0], b0[1] - 0.085 * u); c.lineTo(b1[0], b1[1] - 0.085 * u); c.stroke();
  c.fillStyle = 'rgb(30,44,52)'; c.beginPath(); c.arc(b1[0] + 0.06 * u, b1[1] - 0.05 * u, 0.12 * u, 0, TAU); c.fill();
  c.strokeStyle = 'rgb(30,44,52)'; c.lineWidth = 0.05 * u;
  for (const sx of [1.0, 2.25]) { const q = P(sx, 0, BD * 0.5); c.beginPath(); c.moveTo(q[0] - 0.02 * u, q[1] + 0.06 * u); c.lineTo(q[0] - 0.02 * u, q[1] - 0.16 * u); c.lineTo(q[0] + 0.1 * u, q[1] - 0.2 * u); c.lineTo(q[0] + 0.1 * u, q[1] + 0.0 * u); c.stroke(); }

  /* the child's hand: the stick comes down on the lid, as it was shown */
  const tap = Math.pow(Math.max(0, Math.sin(t * 2.4)), 6), lift = (1 - tap) * 0.2;
  const tip = P(2.75, 0, BD * 0.62);
  c.save(); c.translate(0, -lift * u);
  c.strokeStyle = 'rgb(92,62,34)'; c.lineWidth = 0.09 * u; c.lineCap = 'round'; c.beginPath(); c.moveTo(tip[0], tip[1]); c.lineTo(tip[0] + 1.75 * u, tip[1] - 2.3 * u); c.stroke();
  c.strokeStyle = 'rgba(255,236,200,.6)'; c.lineWidth = 0.025 * u; c.beginPath(); c.moveTo(tip[0] - 0.02 * u, tip[1]); c.lineTo(tip[0] + 1.73 * u, tip[1] - 2.3 * u); c.stroke();
  const fx = tip[0] + 1.02 * u, fy = tip[1] - 1.34 * u;
  /* sleeve, wrist, and a small fist round the stick: four fingers over, the thumb along it */
  const sleeve = limb(fx + 2.2 * u, fy - 1.25 * u, 0.4 * u, fx + 0.62 * u, fy - 0.3 * u, 0.3 * u);
  c.fillStyle = 'rgb(196,72,52)'; c.fill(sleeve); c.strokeStyle = col(INK, 0.8); c.lineWidth = 1.2; c.stroke(sleeve);
  c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 0.07 * u; c.beginPath(); c.moveTo(fx + 0.5 * u, fy - 0.58 * u); c.lineTo(fx + 0.86 * u, fy - 0.06 * u); c.stroke();
  const skin = 'rgb(246,222,204)';
  const fist: Path2D[] = [limb(fx + 0.55 * u, fy - 0.28 * u, 0.24 * u, fx + 0.1 * u, fy - 0.02 * u, 0.3 * u)];
  for (let i = 0; i < 4; i++) { const q = i / 3; fist.push(limb(fx + (-0.2 + q * 0.26) * u, fy + (-0.22 + q * 0.34) * u, 0.105 * u, fx + (-0.36 + q * 0.26) * u, fy + (0.02 + q * 0.3) * u, 0.095 * u)); }
  fist.push(limb(fx + 0.2 * u, fy - 0.34 * u, 0.1 * u, fx - 0.18 * u, fy - 0.36 * u, 0.085 * u));
  c.strokeStyle = col(INK, 0.85); c.lineWidth = 2.4; for (const p of fist) c.stroke(p);
  c.fillStyle = skin; for (const p of fist) c.fill(p);
  c.strokeStyle = col(INK, 0.4); c.lineWidth = 0.9; for (let i = 1; i < fist.length; i++) c.stroke(fist[i]);
  c.restore();
  /* the knock */
  for (let r = 0; r < 3; r++) {
    const q = ((t * 2.4 / TAU + 0.2 + r * 0.16) % 1), ra = (0.12 + q * 0.5) * u;
    c.strokeStyle = col(INK, 0.5 * (1 - q)); c.lineWidth = 1.1; c.beginPath(); c.ellipse(tip[0], tip[1], ra, ra * 0.36, 0, Math.PI * 0.9, Math.PI * 2.1); c.stroke();
  }
  c.restore();
}

/* ---- Narcissus --------------------------------------------------------- */

/** A head in profile looking right, about (0,0), half as tall as `r`; `rot` tips it. */
function profile(r: number, rot: number, ox: number, oy: number): Path2D {
  const raw: Pt[] = [[0, -1], [0.56, -0.8], [0.8, -0.36], [0.78, -0.14], [1.03, 0.1], [0.82, 0.2], [0.87, 0.35], [0.8, 0.47], [0.74, 0.72], [0.34, 0.84], [-0.16, 0.62], [-0.82, 0.14], [-0.84, -0.56]];
  const cs = Math.cos(rot), sn = Math.sin(rot);
  return curve(raw.map(([x, y]) => [ox + (x * cs - y * sn) * r, oy + (x * sn + y * cs) * r] as Pt), true, 0.13);
}

function drawNarcissus(S: Stage, x: number, y: number, u: number, a: number) {
  const { c, t } = S;
  c.save(); c.translate(x, y); c.globalAlpha = a;
  const U = (v: number) => v * u;
  const wl = U(0.78);
  /* the pool: paler than the page where it holds the sky, ripples, and the lit patch under his face */
  c.fillStyle = lin(c, 0, wl, 0, wl + U(2.6), [[0, 'rgba(255,255,255,.5)'], [1, 'rgba(255,255,255,0)']]);
  c.beginPath(); c.moveTo(U(-0.4), wl); c.lineTo(U(4.6), wl); c.lineTo(U(4.6), wl + U(2.8)); c.lineTo(U(-3.5), wl + U(2.8)); c.fill();
  c.strokeStyle = col(INK, 0.3); c.lineWidth = 1; c.beginPath(); c.moveTo(U(0.25), wl); c.lineTo(U(4.6), wl); c.stroke();
  const sh = 0.82 + 0.18 * Math.sin(t * 0.9);
  glow(c, U(1.35), wl + U(0.35), U(3.3), '255,255,255', 0.75 * sh);
  /* the patch has the shape of a screen laid on the water */
  const scr = new Path2D(); scr.roundRect(U(0.42), wl + U(0.16), U(2.0), U(0.95), U(0.14));
  c.fillStyle = lin(c, 0, wl, 0, wl + U(0.9), [[0, 'rgba(255,255,255,.95)'], [1, 'rgba(226,244,255,.7)']]); c.fill(scr);
  c.strokeStyle = col(DARK, 0.7); c.lineWidth = 1.6; c.stroke(scr);
  /* his face in it, upside down and shortened */
  c.save(); c.translate(U(1.2), wl + U(0.06)); c.scale(1, -0.5); c.fillStyle = col(DARK, 0.5); c.fill(profile(U(0.56), 0.95, U(0), U(-1.25)));
  for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(U(-0.2 + i * 0.07), U(-1.72 + Math.abs(i - 3) * 0.05), U(0.15), 0, TAU); c.fill(); }
  c.restore();
  for (let i = 0; i < 7; i++) {
    const yy = wl + U(0.1 + i * 0.3), dx = Math.sin(t * 0.7 + i * 1.9) * U(0.2), w = U(0.6 + hash(i) * 1.5);
    c.strokeStyle = col(INK, 0.16 - i * 0.015); c.lineWidth = 1; c.beginPath(); c.moveTo(U(0.5 + hash(i * 3) * 2.4) + dx, yy); c.lineTo(U(0.5 + hash(i * 3) * 2.4) + dx + w, yy); c.stroke();
  }

  /* the bank: a dark mass with its lip at the origin, grass along its top */
  const bank = curve([[U(-7.4), U(-0.5)], [U(-5.5), U(-0.12)], [U(-3), U(0)], [U(-0.6), U(0)], [U(0.1), U(0.06)], [U(0.34), U(0.4)], [U(0.16), wl + U(0.1)], [U(-0.3), U(1.5)], [U(-1.2), U(2.4)], [U(-4), U(2.9)], [U(-7.4), U(2.6)]], true, 0.12);
  c.fillStyle = lin(c, 0, U(-0.4), 0, U(2.8), [[0, col(DARK, 0.92)], [0.35, col(DARK, 0.62)], [0.8, col(DARK, 0)]]); c.fill(bank);
  c.strokeStyle = col(DARK, 0.7); c.lineWidth = 1.1; c.lineCap = 'round'; c.beginPath();
  for (let i = 0; i < 46; i++) {
    const gx = U(-7 + i * 0.156 + hash(i) * 0.1), gy = gx < U(-3) ? U(-0.5 + (gx / u + 7.4) * 0.11) : U(0), hgt = U(0.14 + hash(i * 7) * 0.24);
    c.moveTo(gx, gy + 2); c.quadraticCurveTo(gx + U(0.03), gy - hgt * 0.6, gx + U((hash(i * 3) - 0.4) * 0.2), gy - hgt);
  }
  c.stroke();

  /* the boy: kneeling, propped on his arms, hung over the water */
  const body: Path2D[] = [];
  const L = (x1: number, y1: number, r1: number, x2: number, y2: number, r2: number) => body.push(limb(U(x1), U(y1), U(r1), U(x2), U(y2), U(r2)));
  L(-0.72, -2.42, 0.2, -0.08, -1.42, 0.15); L(-0.08, -1.42, 0.15, 0.12, -0.2, 0.1);          /* the far arm */
  L(-2.4, -0.2, 0.25, -4.25, -0.16, 0.14); L(-4.25, -0.14, 0.13, -4.95, -0.06, 0.09);          /* shin and foot */
  L(-3.05, -1.75, 0.42, -2.4, -0.26, 0.27);                                                    /* thigh */
  const torso = curve([[U(-3.45), U(-1.95)], [U(-2.9), U(-2.3)], [U(-1.9), U(-2.72)], [U(-0.95), U(-2.9)], [U(-0.5), U(-2.72)], [U(-0.52), U(-2.2)], [U(-1.2), U(-1.9)], [U(-2.1), U(-1.6)], [U(-2.75), U(-1.32)], [U(-3.3), U(-1.4)]], true);
  body.push(torso);
  L(-0.85, -2.5, 0.23, -0.5, -1.32, 0.17); L(-0.5, -1.32, 0.16, -0.26, -0.22, 0.11);          /* the near arm */
  const hand = new Path2D(); hand.ellipse(U(-0.1), U(-0.1), U(0.26), U(0.1), 0.1, 0, TAU); body.push(hand);
  L(-0.6, -2.72, 0.17, -0.12, -2.5, 0.15);                                                     /* neck */
  const head = profile(U(0.5), 0.95, U(0.22), U(-2.2)); body.push(head);
  /* curls over the crown and the nape */
  const hair = new Path2D();
  for (let i = 0; i < 9; i++) { const an = -2.65 + i * 0.36, hx = U(0.22) + Math.cos(an + 0.95) * U(0.47), hy = U(-2.2) + Math.sin(an + 0.95) * U(0.47); hair.moveTo(hx + U(0.17), hy); hair.arc(hx, hy, U(0.17 - (i % 2) * 0.03), 0, TAU); }
  body.push(hair);
  /* the light from the water on everything that faces it, then the mass */
  c.fillStyle = 'rgba(255,255,255,.96)'; c.save(); c.translate(U(0.035), U(0.075)); for (const p of body) c.fill(p); c.restore();
  c.fillStyle = col(DARK, 1); for (const p of body) c.fill(p);
  /* cut lines, as on a vase: the spine's furrow, the ribs, the eye */
  c.strokeStyle = 'rgba(214,232,238,.5)'; c.lineWidth = 1; c.lineCap = 'round'; c.beginPath();
  c.moveTo(U(-3.0), U(-2.05)); c.quadraticCurveTo(U(-1.9), U(-2.55), U(-1.0), U(-2.7));
  c.moveTo(U(-1.5), U(-2.02)); c.quadraticCurveTo(U(-1.3), U(-2.2), U(-1.25), U(-2.4)); c.moveTo(U(-1.85), U(-1.88)); c.quadraticCurveTo(U(-1.66), U(-2.06), U(-1.62), U(-2.26));
  c.moveTo(U(-3.0), U(-1.3)); c.quadraticCurveTo(U(-2.75), U(-0.8), U(-2.5), U(-0.42));
  c.stroke();
  c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.ellipse(U(0.5), U(-2.06), U(0.09), U(0.035), 1.1, 0, TAU); c.fill();
  /* the light itself, coming up */
  c.fillStyle = lin(c, 0, wl, 0, U(-2.6), [[0, 'rgba(255,255,255,.34)'], [1, 'rgba(255,255,255,0)']]);
  c.beginPath(); c.moveTo(U(0.6), wl); c.lineTo(U(2.3), wl); c.lineTo(U(1.5), U(-2.5)); c.lineTo(U(-0.3), U(-2.5)); c.fill();

  /* the flower that will have his name, at the lip, nodding at the water too */
  glow(c, U(0.95), U(-1.05), U(0.75), '255,255,255', 0.8);
  narcissus(c, U(0.32), U(0.12), U(0.4), { stem: U(1.25), nod: 0.8, side: 1, leaves: 3, sway: Math.sin(t * 0.5) * 0.05, w: 1.3, body: 3, ink: { tepal: '20,44,52', cup: '206,112,20', throat: '120,58,8', green: '26,70,58' } });
  c.restore();
}

/* ---- Echo -------------------------------------------------------------- */

const SLOPE: Pt[] = [[-5.2, -1.3], [-2.5, -0.3], [-0.6, 0.25], [1, 0.72], [3.2, 0.95], [5.4, 1.9]];
function slopeY(x: number) {
  for (let i = 1; i < SLOPE.length; i++) if (x <= SLOPE[i][0]) return lerp(SLOPE[i - 1][1], SLOPE[i][1], clamp01((x - SLOPE[i - 1][0]) / (SLOPE[i][0] - SLOPE[i - 1][0])));
  return SLOPE[SLOPE.length - 1][1];
}
/** How high her drawn-up legs stand off the slope at x: the hip, the long rise to the knee, the shin falling to the foot. */
function legs(x: number) {
  if (x < 0.15 || x > 2.95) return 0;
  if (x < 0.6) return smooth((x - 0.15) / 0.45) * 0.95;
  if (x < 2.08) return lerp(0.95, 2.62, (x - 0.6) / 1.48);
  if (x < 2.46) return lerp(2.62, 0.32, smooth((x - 2.08) / 0.38));
  return 0.32 * (1 - smooth((x - 2.46) / 0.49));
}

/**
 * Echo, seated in profile on the slope with her knees drawn up and her
 * head turned to him, drawn in line. From the feet upward the line gives
 * out: her legs are the top one of a stack of contour lines that flatten,
 * one under the other, into the hillside. Only her mouth is still solid,
 * and the rings of sound going out of it toward him.
 */
function drawEcho(S: Stage, x: number, y: number, u: number, a: number) {
  const { c, t } = S;
  c.save(); c.translate(x, y); c.globalAlpha = a;
  const U = (v: number) => v * u, P = (pts: Pt[], closed = false) => curve(pts.map(([px, py]) => [U(px), U(py)] as Pt), closed, 0.16);
  /* the slope she sits on, falling toward the pool */
  const slope = curve([...SLOPE.map(([px, py]) => [U(px), U(py)] as Pt), [U(5.4), U(3.6)], [U(-5.2), U(3.6)]], true, 0.14);
  c.fillStyle = lin(c, 0, U(-0.8), 0, U(3.4), [[0, col(DARK, 0.42)], [1, col(DARK, 0)]]); c.fill(slope);
  c.lineCap = 'round'; c.lineJoin = 'round';
  /* the contour lines: the top one is the line of her legs, and each one under it lies flatter, down to the bare hill */
  for (let k = 0; k <= 7; k++) {
    const keep = Math.pow(1 - k / 7, 1.25);
    c.beginPath();
    for (let i = 0; i <= 88; i++) {
      const px = -3.4 + i * 0.085, py = slopeY(px) - legs(px) * keep - (k < 7 ? 0.035 * (7 - k) : 0) * clamp01(legs(px) * 3);
      if (i) c.lineTo(U(px), U(py)); else c.moveTo(U(px), U(py));
    }
    c.setLineDash(k === 0 ? [U(0.2), U(0.13)] : k < 3 ? [U(0.42), U(0.1)] : []);
    c.strokeStyle = col(DARK, k === 0 ? 0.6 : 0.26 + k * 0.045); c.lineWidth = k === 0 ? 1.4 : 1; c.stroke();
  }
  c.setLineDash([]);
  /* what is left of the legs inside that line: the under side of the thigh, the calf, the foot, in broken line */
  const ink = lin(c, 0, U(-3.5), 0, U(0.8), [[0, col(DARK, 0.95)], [0.5, col(DARK, 0.9)], [0.72, col(DARK, 0.5)], [1, col(DARK, 0.16)]]);
  c.strokeStyle = ink; c.lineWidth = 1.2; c.setLineDash([U(0.16), U(0.14)]);
  c.stroke(P([[0.55, 0.4], [1.2, -0.1], [1.78, -0.86], [1.98, -1.22]])); c.stroke(P([[1.98, -1.22], [1.9, -0.5], [1.98, 0.5]])); c.stroke(P([[2.34, 0.42], [2.62, 0.52], [2.86, 0.68], [2.5, 0.78], [2.0, 0.74]]));
  c.setLineDash([]);
  /* the body above the lap, whole and in line: the back, the breast, the arms round the knees, the hair down the back */
  const head = profile(U(0.42), 0.04, U(0.98), U(-3.0));
  const torso = P([[0.66, -2.62], [0.4, -2.2], [0.22, -1.5], [0.2, -0.7], [0.3, 0.0], [0.42, 0.42], [1.1, -0.95], [1.22, -1.5], [1.3, -1.95], [1.1, -2.3], [1.02, -2.6]], true);
  c.fillStyle = 'rgba(255,255,255,.55)'; c.fill(torso); c.fill(head);
  c.strokeStyle = ink; c.lineWidth = 1.5;
  c.stroke(P([[0.66, -2.62], [0.4, -2.2], [0.22, -1.5], [0.2, -0.7], [0.3, 0.0], [0.42, 0.42]]));
  c.stroke(P([[1.02, -2.6], [1.1, -2.3], [1.3, -1.95], [1.22, -1.5], [1.1, -1.0]]));
  const arm = P([[0.86, -2.3], [1.2, -1.75], [1.7, -1.35], [2.28, -1.12], [2.5, -1.0], [2.3, -0.82], [1.6, -0.98], [1.0, -1.35], [0.6, -2.05]], true);
  c.fillStyle = 'rgba(255,255,255,.7)'; c.fill(arm); c.stroke(arm);
  c.lineWidth = 1; c.stroke(P([[2.2, -1.1], [2.3, -0.98], [2.2, -0.86]]));
  c.lineWidth = 1.5; c.stroke(head);
  /* her hair, down her back, thinning as it goes */
  c.lineWidth = 1.2;
  c.stroke(P([[1.04, -3.43], [0.62, -3.52], [0.36, -3.2], [0.34, -2.7], [0.18, -2.1], [0.08, -1.5], [0.02, -0.9]]));
  c.stroke(P([[0.7, -3.36], [0.5, -2.9], [0.44, -2.3], [0.3, -1.7], [0.26, -1.1]]));
  c.stroke(P([[0.86, -3.3], [0.66, -2.9], [0.6, -2.5], [0.48, -2.0]]));
  c.stroke(P([[1.1, -3.38], [1.0, -3.2], [1.04, -3.02]]));
  /* her eye, on him */
  c.strokeStyle = col(DARK, 0.9); c.lineWidth = 1.2; c.beginPath(); c.moveTo(U(1.2), U(-3.06)); c.quadraticCurveTo(U(1.27), U(-3.1), U(1.33), U(-3.05)); c.stroke();
  /* the fall of her dress over the lap */
  c.strokeStyle = ink; c.lineWidth = 0.9; c.beginPath();
  for (let i = 0; i < 3; i++) { c.moveTo(U(0.5 + i * 0.2), U(-0.5 + i * 0.1)); c.quadraticCurveTo(U(0.56 + i * 0.22), U(0), U(0.5 + i * 0.26), U(0.44)); }
  c.stroke();
  /* what is still solid: the mouth, and the sound going out of it toward him */
  const mx = U(1.34), my = U(-2.84);
  c.fillStyle = col(DARK, 1); c.beginPath(); c.ellipse(mx, my, U(0.075), U(0.055), 0.2, 0, TAU); c.fill();
  for (let i = 0; i < 6; i++) {
    const q = (i + (S.still ? 0.4 : (t * 0.22) % 1)) / 6, r = U(0.3 + q * 2.6);
    c.strokeStyle = col(DARK, 0.9 * Math.pow(1 - q, 1.4)); c.lineWidth = 2.4 - 1.3 * q;
    c.beginPath(); c.arc(mx, my, r, -0.95 + q * 0.2, 0.95 - q * 0.2); c.stroke();
  }
  c.restore();
}

function front(S: Stage) {
  const p = smooth(reach(S, 'box', 0.95, 0.55));
  let b = spot(S, 'p-box', 'box', 1, 460, 70);
  if (seen(S, b) && p > 0.01) {
    const u = Math.min(b.w / 6.3, b.h / 7.2);
    drawBox(S, b.x + b.w / 2 - 1.9 * u, b.y + b.h / 2 - 1.3 * u, u, p);
  }
  const q = smooth(reach(S, 'echo', 0.95, 0.55));
  if (q <= 0.01) return;
  if (S.phone) {
    b = spot(S, 'p-echo', 'echo', 1, 0);
    if (!seen(S, b)) return;
    const u = Math.min(b.w / 11.5, b.h / 8.4);
    drawEcho(S, b.x + b.w * 0.17, b.y + b.h * 0.4, u * 1.0, q * seg(q, 0, 0.6));
    drawNarcissus(S, b.x + b.w * 0.63, b.y + b.h * 0.68, u, q);
    return;
  }
  b = spot(S, 'p-echo', 'echo', 1, 420, 30);
  if (seen(S, b)) drawNarcissus(S, b.x + b.w * 0.62, b.y + b.h * 0.6, Math.min(b.w / 8.3, 50), q);
  b = spot(S, 'p-echo', 'echo', -1, 420, -40);
  if (seen(S, b)) drawEcho(S, b.x + b.w * 0.5, b.y + b.h * 0.66, Math.min(b.w / 7.4, 56), clamp01(q * 1.2));
}

export const mirror: Part = {
  setup() {
    mark('box', 'Psychologists showed it with a puzzle box'); plate('p-box');
    mark('echo', 'She repeats. He stares.'); plate('p-echo');
  },
  front,
};
