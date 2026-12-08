/**
 * True Amazons, step VI: the hearth, painted as a room.
 *
 * A coursed wall, a flagged floor running back to it, and against the wall
 * the hearth in dressed stone: piers, a lintel, a hood, and a firebox that
 * goes back into the wall with soot up its throat. A window on the left, a
 * doorway in the side wall on the right with the next room behind its leaf,
 * a table edge and the ambrosia jar close to the eye.
 *
 * The page's script still runs the rite. It only flips `day` and `night`
 * on `#hearth` (neither means the mother has looked) and drains `#mort`;
 * this reads both every frame and paints what they say.
 *
 *   day     daylight through the window, a shaft across the wall onto the
 *           hearthstone; the fire banked; the goddess's hand, reaching in
 *           from where the reader stands, anoints the child.
 *   night   the room dark but for the fire. The child lies in it like a
 *           brand, flames behind and before him, embers under him, the heat
 *           shimmering up the throat. The light on the firebox walls, the
 *           floor and the child keeps step with the flames. As the bar
 *           drains, the mortal part burns out of him and he begins to shine.
 *   looked  the leaf swings back; the mother stands in the doorway, the
 *           lamp of the next room behind her, one hand to her mouth, and
 *           her shadow runs the length of the floor to the fire. The fire
 *           sinks and the child is on the floor.
 *
 * Everything is drawn in a 600 by 400 room. The light is a dark layer laid
 * over the painted room with each lamp cut out of it, so the stone keeps
 * its courses where it is lit.
 */
import { TAU, cache, clamp01, hash, lerp, noise, reduce, rpos, smooth, spark } from '../kit';
import { embers, flame } from '../flame';
import { BONE, BRONZE, BRONZE_HI, INK, TYR, TYR_HI, VERD_HI, ease, live, mix, move, poly, rgba } from './paint';

const W = 600, H = 400;
/* the eye: straight in front of the hearth */
const HX = 285, VY = 196;
/* where the back wall meets the floor, and where it meets the side wall */
const FL = 262, CX = 452;
const RK = (W - CX) / (CX - HX);
/** A point on the side wall: `s` 0 at the corner to 1 at the plate's edge, `y0` its height as it would stand at the corner. */
const rw = (s: number, y0: number): [number, number] => [CX + (W - CX) * s, VY + (y0 - VY) * (1 + s * RK)];
/** A point on the floor: `xb` where it would stand against the back wall, `d` how far it has come forward. */
const fp = (xb: number, d: number): [number, number] => [HX + (xb - HX) * (1 + d), VY + (FL - VY) * (1 + d)];

/* the firebox: its mouth in the wall, and its back wall deeper in */
const OX = 74, OT = 160, Q = 0.72;
const BX = OX * Q, BT = VY + (OT - VY) * Q, BB = VY + (FL - VY) * Q;
/* the doorway in the side wall, the window in the back wall */
const DS0 = 0.2, DS1 = 0.82, DT = 100;
const WX0 = 38, WX1 = 98, WY0 = 56, WY1 = 124, WQ = 0.93;
const WIX = HX + (WX0 - HX) * WQ, WIY = VY + (WY0 - VY) * WQ;
/* where the daylight lands */
const PATCH = [216, 268, 348, 263, 376, 310, 204, 326];
const DAYC = mix(VERD_HI, BONE, 0.55), WARM = '255,168,84', CORE = '255,236,190';
const dim = (rgb: string, b: number) => mix('0,0,0', rgb, b);

const quad = (c: CanvasRenderingContext2D, a: [number, number], b: [number, number], d: [number, number], e: [number, number]) => poly(c, [a[0], a[1], b[0], b[1], d[0], d[1], e[0], e[1]]);
const floorPath = (c: CanvasRenderingContext2D) => poly(c, [0, FL, CX, FL, W, rw(1, FL)[1], W, H, 0, H]);
function glow(c: CanvasRenderingContext2D, x: number, y: number, r: number, rgb: string, a: number) {
  r = rpos(r); if (r <= 0 || a <= 0.003) return;
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(rgb, a)); g.addColorStop(0.5, rgba(rgb, a * 0.42)); g.addColorStop(1, rgba(rgb, 0));
  c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
}

/* ------------------------------------------------------------------ */
/* the room, painted once                                              */
/* ------------------------------------------------------------------ */

function courses(c: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, rh: number, bw: number, seed: number, px: number) {
  /* each course is laid from stones of uneven length, and no two are quite one colour */
  const joints: number[][] = [];
  for (let r = 0, y = y0; y < y1; r++, y += rh) {
    const row: number[] = []; joints.push(row);
    let x = x0 - hash(r * 3.1 + seed) * bw;
    while (x < x1) {
      const w = bw * (0.62 + 0.76 * hash(r * 17.3 + x * 0.37 + seed)), v = hash(r * 7.9 + x * 0.61 + seed * 2);
      c.fillStyle = v > 0.5 ? rgba(BONE, (v - 0.5) * 0.2) : rgba('0,0,0', (0.5 - v) * 0.44);
      c.fillRect(x, y, w, rh);
      /* a worn upper edge, a shadowed lower one */
      c.fillStyle = rgba(BONE, 0.05 + v * 0.06); c.fillRect(x + 1, y + 1, w - 2, Math.min(2.2, rh * 0.14));
      c.fillStyle = 'rgba(0,0,0,.16)'; c.fillRect(x + 1, y + rh - 2.6, w - 2, 2.2);
      for (let i = 0; i < 3; i++) { const h1 = hash(x * 1.3 + r * 9 + i * 5 + seed); c.fillStyle = h1 > 0.5 ? rgba(BONE, 0.07) : 'rgba(0,0,0,.2)'; c.fillRect(x + 2 + hash(h1 * 91) * (w - 5), y + 3 + hash(h1 * 37) * (rh - 6), 1.2 + h1 * 2.4, 0.9); }
      x += w; row.push(x);
    }
  }
  c.beginPath();
  for (let r = 0, y = y0; y < y1; r++, y += rh) {
    c.moveTo(x0, y); c.lineTo(x1, y);
    for (const x of joints[r]) if (x > x0 && x < x1) { c.moveTo(x, y); c.lineTo(x + (hash(x + r) - 0.5) * 1.6, y + rh); }
  }
  c.strokeStyle = 'rgba(10,8,6,.7)'; c.lineWidth = Math.max(px * 1.05, 1.25); c.stroke();
}

function room(c: CanvasRenderingContext2D, px: number) {
  let g: CanvasGradient;
  c.lineJoin = 'round'; c.lineCap = 'round';

  /* the back wall, coursed */
  g = c.createLinearGradient(0, 0, 0, FL); g.addColorStop(0, 'rgb(92,79,58)'); g.addColorStop(1, 'rgb(122,105,77)');
  c.fillStyle = g; c.fillRect(0, 0, CX, FL);
  courses(c, 0, -4, CX, FL, 22, 46, 1, px);
  for (let i = 0; i < 160; i++) { c.fillStyle = hash(i) > 0.5 ? rgba(BONE, 0.05 + hash(i * 3.1) * 0.06) : rgba('0,0,0', 0.1 + hash(i * 3.1) * 0.12); c.fillRect(hash(i * 1.9) * CX, hash(i * 2.3 + 1) * FL, 1.6 + hash(i * 5) * 2, 0.9); }

  /* the side wall, running toward the eye */
  poly(c, [CX, 0, W, 0, W, rw(1, FL)[1], CX, FL]);
  g = c.createLinearGradient(CX, 0, W, 0); g.addColorStop(0, 'rgb(74,63,46)'); g.addColorStop(1, 'rgb(106,91,66)');
  c.fillStyle = g; c.fill();
  c.save(); c.clip();
  for (let r = 0, y0 = -150; y0 < FL; r++, y0 += 22) {
    for (let j = -1; j < 6; j++) {
      const s0 = j * 0.2 + (r % 2 ? 0.1 : 0), v = hash(r * 7.7 + j * 3.3 + 40);
      quad(c, rw(s0, y0), rw(s0 + 0.2, y0), rw(s0 + 0.2, y0 + 22), rw(s0, y0 + 22));
      c.fillStyle = v > 0.5 ? rgba(BONE, (v - 0.5) * 0.14) : rgba('0,0,0', (0.5 - v) * 0.34); c.fill();
    }
  }
  c.beginPath();
  for (let r = 0, y0 = -150; y0 < FL; r++, y0 += 22) {
    const a = rw(0, y0), b = rw(1, y0); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]);
    for (let j = 0; j < 6; j++) { const s0 = j * 0.2 + (r % 2 ? 0.1 : 0), p = rw(s0, y0), q = rw(s0, y0 + 22); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); }
  }
  c.strokeStyle = 'rgba(12,11,8,.78)'; c.lineWidth = Math.max(px * 1.1, 1.4); c.stroke();
  c.restore();
  /* the corner, where neither wall catches much */
  g = c.createLinearGradient(CX - 26, 0, CX + 30, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.46, 'rgba(0,0,0,.5)'); g.addColorStop(0.54, 'rgba(0,0,0,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.fillRect(CX - 26, 0, 56, rw(0.2, FL)[1]);

  /* the floor: flags running back to the wall */
  floorPath(c);
  g = c.createLinearGradient(0, FL, 0, H); g.addColorStop(0, 'rgb(86,72,52)'); g.addColorStop(1, 'rgb(126,107,77)');
  c.fillStyle = g; c.fill();
  c.save(); c.clip();
  const rows = [0, 0.2, 0.46, 0.8, 1.24, 1.8, 2.5];
  for (let r = 0; r < rows.length - 1; r++) {
    for (let j = -9; j < 12; j++) {
      const xb = HX + j * 58 + (r % 2 ? 29 : 0), v = hash(r * 5.1 + j * 9.7 + 80);
      quad(c, fp(xb, rows[r]), fp(xb + 58, rows[r]), fp(xb + 58, rows[r + 1]), fp(xb, rows[r + 1]));
      c.fillStyle = v > 0.5 ? rgba(BONE, (v - 0.5) * 0.16) : rgba('0,0,0', (0.5 - v) * 0.34); c.fill();
    }
  }
  c.beginPath();
  for (let r = 0; r < rows.length - 1; r++) {
    const y = fp(0, rows[r])[1]; c.moveTo(0, y); c.lineTo(W, y);
    for (let j = -9; j < 12; j++) { const xb = HX + j * 58 + (r % 2 ? 29 : 0), a = fp(xb, rows[r]), b = fp(xb, rows[r + 1]); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); }
  }
  c.strokeStyle = 'rgba(12,11,8,.72)'; c.lineWidth = Math.max(px * 1.1, 1.5); c.stroke();
  c.restore();
  /* where wall meets floor */
  g = c.createLinearGradient(0, FL - 12, 0, FL + 14); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.46, 'rgba(0,0,0,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.fillRect(0, FL - 12, CX, 26);

  /* the window: a deep reveal on its left and top, a sill, the hole for the sky */
  c.fillStyle = 'rgb(8,9,8)'; c.fillRect(WX0, WY0, WX1 - WX0, WY1 - WY0);
  poly(c, [WX0, WY0, WIX, WIY, WIX, WY1, WX0, WY1]); c.fillStyle = 'rgb(140,124,94)'; c.fill();
  poly(c, [WX0, WY0, WX1, WY0, WX1, WIY, WIX, WIY]); c.fillStyle = 'rgb(60,51,38)'; c.fill();
  c.beginPath(); for (let y = WY0 + 16; y < WY1; y += 17) { c.moveTo(WX0, y); c.lineTo(WIX, VY + (y - VY) * WQ); } c.strokeStyle = 'rgba(12,11,8,.7)'; c.lineWidth = Math.max(px, 1.2); c.stroke();
  c.fillStyle = 'rgb(146,129,98)'; c.fillRect(WX0 - 5, WY1, WX1 - WX0 + 10, 6);
  c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(WX0 - 5, WY1 + 6, WX1 - WX0 + 10, 4);
  c.strokeStyle = 'rgba(8,8,6,.85)'; c.lineWidth = Math.max(px * 1.2, 1.5); c.strokeRect(WX0, WY0, WX1 - WX0, WY1 - WY0);

  /* the doorway: a frame of dressed stone round the opening, a threshold */
  const d = (s: number, y: number) => rw(s, y);
  quad(c, d(DS0 - 0.06, DT - 14), d(DS1 + 0.06, DT - 14), d(DS1 + 0.06, FL), d(DS0 - 0.06, FL)); c.fillStyle = 'rgb(138,121,91)'; c.fill();
  c.strokeStyle = 'rgba(10,9,7,.85)'; c.lineWidth = Math.max(px * 1.2, 1.5); c.stroke();
  c.beginPath();
  { const a = d(DS0 - 0.06, DT), b = d(DS1 + 0.06, DT); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); }
  for (const y of [150, 205]) for (const s of [DS0, DS1 + 0.06]) { const a = d(s - 0.06, y), b = d(s, y); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); }
  c.stroke();
  quad(c, d(DS0, DT), d(DS1, DT), d(DS1, FL), d(DS0, FL)); c.fillStyle = 'rgb(6,6,5)'; c.fill();

  /* the hearth: the shadow it throws on the wall, hood, lintel, piers */
  g = c.createLinearGradient(HX + 104, 0, HX + 132, 0); g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.fillRect(HX + 104, 0, 28, FL);
  g = c.createLinearGradient(HX - 122, 0, HX - 104, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.3)');
  c.fillStyle = g; c.fillRect(HX - 122, 0, 18, FL);
  const hood = [HX - 104, 136, HX - 76, 0, HX + 76, 0, HX + 104, 136];
  poly(c, hood); g = c.createLinearGradient(HX - 104, 0, HX + 104, 0); g.addColorStop(0, 'rgb(160,141,106)'); g.addColorStop(0.5, 'rgb(138,121,91)'); g.addColorStop(1, 'rgb(106,92,69)');
  c.fillStyle = g; c.fill();
  c.save(); c.clip(); courses(c, HX - 110, -6, HX + 110, 136, 17.5, 32, 9, px); c.restore();
  poly(c, hood); c.strokeStyle = 'rgba(8,8,6,.9)'; c.lineWidth = Math.max(px * 1.3, 1.6); c.stroke();
  /* piers of three blocks */
  for (const sx of [-1, 1]) {
    const x = sx < 0 ? HX - 104 : HX + OX;
    g = c.createLinearGradient(x, 0, x + 30, 0); g.addColorStop(0, sx < 0 ? 'rgb(166,147,111)' : 'rgb(130,114,86)'); g.addColorStop(1, sx < 0 ? 'rgb(128,112,84)' : 'rgb(104,90,67)');
    c.fillStyle = g; c.fillRect(x, OT, 30, FL - OT);
    for (let i = 0; i < 3; i++) {
      const y = OT + i * 34;
      c.fillStyle = rgba(BONE, 0.14); c.fillRect(x, y + 1, 30, 1.6);
      c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(x, y + 32, 30, 2);
      c.fillStyle = rgba('0,0,0', hash(i * 3 + sx) * 0.14); c.fillRect(x, y, 30, 34);
    }
    c.strokeStyle = 'rgba(8,8,6,.9)'; c.lineWidth = Math.max(px * 1.3, 1.6); c.strokeRect(x, OT, 30, FL - OT);
  }
  /* the lintel: one stone, with a moulding along its top */
  g = c.createLinearGradient(0, 134, 0, OT); g.addColorStop(0, 'rgb(184,164,124)'); g.addColorStop(0.2, 'rgb(152,134,101)'); g.addColorStop(1, 'rgb(110,96,72)');
  c.fillStyle = g; c.fillRect(HX - 113, 134, 226, OT - 134);
  c.fillStyle = 'rgb(194,174,132)'; c.fillRect(HX - 117, 129, 234, 6);
  c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(HX - 113, 135, 226, 2);
  c.strokeStyle = 'rgba(8,8,6,.9)'; c.strokeRect(HX - 113, 134, 226, OT - 134); c.strokeRect(HX - 117, 129, 234, 6);

  /* the firebox: side walls, roof and floor running in to the back wall */
  c.fillStyle = 'rgb(5,5,4)'; c.fillRect(HX - OX, OT, OX * 2, FL - OT);
  c.fillStyle = 'rgb(70,58,42)'; c.fillRect(HX - BX, BT, BX * 2, BB - BT);
  c.save(); c.beginPath(); c.rect(HX - BX, BT, BX * 2, BB - BT); c.clip(); courses(c, HX - BX, BT - 3, HX + BX, BB, 12.5, 26, 21, px); c.restore();
  poly(c, [HX - OX, OT, HX - BX, BT, HX - BX, BB, HX - OX, FL]); c.fillStyle = 'rgb(90,74,53)'; c.fill();
  poly(c, [HX + OX, OT, HX + BX, BT, HX + BX, BB, HX + OX, FL]); c.fillStyle = 'rgb(90,74,53)'; c.fill();
  poly(c, [HX - OX, OT, HX + OX, OT, HX + BX, BT, HX - BX, BT]); c.fillStyle = 'rgb(26,23,19)'; c.fill();
  poly(c, [HX - OX, FL, HX + OX, FL, HX + BX, BB, HX - BX, BB]); c.fillStyle = 'rgb(98,82,60)'; c.fill();
  c.beginPath();
  for (const y of [178, 196, 214, 232, 248]) for (const sx of [-1, 1]) { c.moveTo(HX + sx * OX, y); c.lineTo(HX + sx * BX, VY + (y - VY) * Q); }
  for (const sx of [-1, 1]) { c.moveTo(HX + sx * BX, BT); c.lineTo(HX + sx * BX, BB); }
  c.moveTo(HX - BX, BB); c.lineTo(HX + BX, BB); c.moveTo(HX - BX, BT); c.lineTo(HX + BX, BT);
  c.strokeStyle = 'rgba(8,8,6,.8)'; c.lineWidth = Math.max(px * 1.1, 1.3); c.stroke();
  /* soot: up the back, across the roof, licking out over the lintel and the hood */
  g = c.createLinearGradient(0, BT, 0, BB); g.addColorStop(0, 'rgba(0,0,0,.78)'); g.addColorStop(1, 'rgba(0,0,0,.12)');
  c.fillStyle = g; c.fillRect(HX - OX, OT, OX * 2, BB - OT);
  c.save(); c.translate(HX, OT); c.scale(1, 0.62); glow(c, 0, 0, 58, '0,0,0', 0.62); c.restore();
  c.save(); c.translate(HX + 4, 112); c.scale(0.5, 1.5); glow(c, 0, 0, 66, '0,0,0', 0.34); c.restore();

  /* the hearthstone: a slab out onto the floor, its front edge catching light */
  const a0 = fp(HX - 88, 0), a1 = fp(HX + 88, 0), b0 = fp(HX - 88, 0.44), b1 = fp(HX + 88, 0.44);
  poly(c, [b0[0] - 4, b0[1] + 17, b1[0] + 4, b1[1] + 17, b1[0] + 16, b1[1] + 26, b0[0] - 12, b0[1] + 26]); c.fillStyle = 'rgba(0,0,0,.42)'; c.fill();
  quad(c, a0, a1, b1, b0); g = c.createLinearGradient(0, a0[1], 0, b0[1]); g.addColorStop(0, 'rgb(120,104,78)'); g.addColorStop(1, 'rgb(170,151,114)');
  c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(8,8,6,.9)'; c.lineWidth = Math.max(px * 1.3, 1.6); c.stroke();
  c.fillStyle = 'rgb(92,78,57)'; c.fillRect(b0[0], b0[1], b1[0] - b0[0], 17); c.strokeRect(b0[0], b0[1], b1[0] - b0[0], 17);
  c.fillStyle = rgba(BONE, 0.26); c.fillRect(b0[0], b0[1] - 1, b1[0] - b0[0], 2);
  c.beginPath(); for (const u of [0.26, 0.52, 0.77]) { const x = lerp(b0[0], b1[0], u); c.moveTo(x, b0[1]); c.lineTo(x, b0[1] + 17); const xa = lerp(a0[0], a1[0], u); c.moveTo(x, b0[1]); c.lineTo(xa, a0[1]); }
  c.strokeStyle = 'rgba(8,8,6,.6)'; c.lineWidth = Math.max(px, 1.2); c.stroke();
  /* ash spilled at the mouth */
  c.save(); c.translate(HX, FL + 3); c.scale(1, 0.2); glow(c, 0, 0, 70, '20,18,15', 0.7); c.restore();

  /* two charred logs across the bed */
  for (const [x0, y0, x1, y1, r] of [[HX - 46, 253, HX + 34, 246, 5.2], [HX - 26, 245, HX + 50, 255, 4.6]]) {
    c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.strokeStyle = 'rgb(10,8,6)'; c.lineWidth = r * 2 + 1.6; c.stroke();
    c.strokeStyle = 'rgb(40,30,22)'; c.lineWidth = r * 2; c.stroke();
    c.beginPath(); c.moveTo(x0, y0 - r * 0.4); c.lineTo(x1, y1 - r * 0.4); c.strokeStyle = 'rgba(96,74,52,.7)'; c.lineWidth = r * 0.5; c.stroke();
    c.beginPath(); c.ellipse(x1, y1, r * 0.6, r, 0, 0, TAU); c.fillStyle = 'rgb(70,54,38)'; c.fill();
  }
}

/* ------------------------------------------------------------------ */
/* fire                                                                */
/* ------------------------------------------------------------------ */

const TONGUES: [number, number, number, number][] = [[-36, 250, 60, 1.3], [0, 249, 90, 2.1], [38, 250, 66, 3.4]];
const NEAR: [number, number, number, number][] = [[50, 259, 32, 4.6], [-48, 258, 28, 5.2], [10, 262, 20, 6.1]];
/** The flames' own breathing, as flame() computes it for its height: the room's light keeps this beat. */
const beat = (t: number) => { let m = 0; for (const f of TONGUES) m += noise(t * 3.1 + f[3] * 5.3); return 0.78 + 0.44 * (m / TONGUES.length); };

/** The body of the fire: one mass of it over the bed, licking up in seven places. */
function fireMass(c: CanvasRenderingContext2D, t: number, F: number) {
  if (F < 0.18) return;
  const h = 50 * F, n = 7;
  c.beginPath(); c.moveTo(HX - 60, 259);
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n, env = 0.45 + 0.55 * Math.sin(u * Math.PI);
    const x = HX - 58 + u * 116, top = 257 - env * h * (0.6 + 0.8 * noise(t * 3.4 + i * 2.3)), lean = (noise(t * 2.1 + i * 5.1) - 0.5) * 12;
    c.quadraticCurveTo(x - 9, 257 - env * h * 0.3, x + lean, top);
    c.quadraticCurveTo(x + 8, 257 - env * h * 0.34, x + 116 / n / 2, 257 - env * h * 0.22);
  }
  c.lineTo(HX + 60, 259); c.closePath();
  const g = c.createLinearGradient(0, 259, 0, 259 - h * 1.3);
  g.addColorStop(0, rgba('255,214,130', 0.92)); g.addColorStop(0.4, rgba('240,140,52', 0.8)); g.addColorStop(1, rgba('170,60,28', 0));
  c.fillStyle = g; c.fill();
}

/** A tongue with a body, shaped exactly as flame() will draw its line over it. */
function tongue(c: CanvasRenderingContext2D, x: number, y: number, h: number, t: number, s: number, a: number, px: number) {
  if (h < 7 || a <= 0.01) return;
  const sway = (noise(t * 1.7 + s * 9.1) - 0.5) * 0.5 + (noise(t * 5.3 + s * 3.7) - 0.5) * 0.18;
  const tall = h * (0.9 + 0.14 * noise(t * 3.1 + s * 5.3)), wide = h * 0.3 * (0.94 + 0.1 * noise(t * 2.3 + s * 1.9));
  const tx = x + Math.sin(sway) * tall * 0.34, ty = y - tall, belly = y - tall * 0.22;
  c.beginPath(); c.moveTo(x, y);
  c.bezierCurveTo(x - wide * 1.25, y - tall * 0.02, x - wide * 1.05, belly - tall * 0.3, tx, ty);
  c.bezierCurveTo(x + wide * 0.95, belly - tall * 0.26, x + wide * 1.3, y - tall * 0.04, x, y);
  const g = c.createLinearGradient(x, y, tx, ty);
  g.addColorStop(0, rgba(CORE, 0.96 * a)); g.addColorStop(0.24, rgba('255,200,110', 0.92 * a)); g.addColorStop(0.6, rgba('232,124,46', 0.8 * a)); g.addColorStop(1, rgba('160,52,26', 0.16 * a));
  c.fillStyle = g; c.fill();
  flame(c, x, y, h, t, { seed: s, a: a * 0.78, halo: 0, w: Math.max(px * 1.2, 1.4), rgb: '255,176,92', core: '255,232,176', wick: '150,60,24' });
}

/* ------------------------------------------------------------------ */
/* the figures, in the vase painter's manner                           */
/* ------------------------------------------------------------------ */

type ChildLight = { bri: number; warm: number; cool: number; imm: number };
/** The child, swaddled, head to the left, face up. Local units: about 76 long. */
function child(c: CanvasRenderingContext2D, x: number, y: number, s: number, rot: number, px: number, l: ChildLight) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  const lw = px / s;
  let base = mix(BONE, '255,190,120', l.warm * 0.62);
  base = mix(base, DAYC, l.cool * 0.3);
  base = mix(base, '255,226,150', l.imm * 0.72);
  const hi = dim(base, l.bri), lo = dim(mix(base, '70,34,22', 0.62), l.bri * 0.86);
  if (l.imm > 0.02) { c.globalCompositeOperation = 'lighter'; glow(c, 2, -2, 54, '255,206,120', 0.3 * l.imm); c.globalCompositeOperation = 'source-over'; }
  const body = () => { c.beginPath(); c.moveTo(-21, -8); c.bezierCurveTo(-12, -14, 6, -15, 20, -11); c.bezierCurveTo(30, -8, 38, -5, 38, 0); c.bezierCurveTo(38, 5, 28, 8, 16, 8.5); c.bezierCurveTo(2, 9, -14, 8.5, -21, 6); c.bezierCurveTo(-24, 2, -24, -4, -21, -8); c.closePath(); };
  let g = c.createLinearGradient(0, -14, 0, 9); g.addColorStop(0, rgba(hi, 1)); g.addColorStop(0.5, rgba(mix(hi, lo, 0.35), 1)); g.addColorStop(1, rgba(lo, 1));
  body(); c.fillStyle = g; c.fill();
  /* the swaddling bands, crossed */
  c.save(); body(); c.clip();
  c.beginPath();
  for (let i = 0; i < 6; i++) { const x0 = -17 + i * 10; c.moveTo(x0, -16); c.quadraticCurveTo(x0 + 8, -2, x0 + 2, 11); c.moveTo(x0 + 8, -16); c.quadraticCurveTo(x0, -2, x0 + 9, 11); }
  c.strokeStyle = rgba(mix('60,30,20', BRONZE, 0.3), 0.8); c.lineWidth = lw * 1.2; c.stroke();
  c.restore();
  body(); c.strokeStyle = rgba(INK, 0.92); c.lineWidth = lw * 1.4; c.lineJoin = 'round'; c.stroke();
  /* the head: a profile turned up to the roof, the eye shut */
  const head = () => { c.beginPath(); c.moveTo(-20.5, -5); c.bezierCurveTo(-20.5, -9.4, -22, -12, -24, -13); c.quadraticCurveTo(-25.4, -15.4, -27.4, -14.1); c.bezierCurveTo(-34.6, -15.2, -40.6, -10.6, -40.6, -4.4); c.bezierCurveTo(-40.6, 1.4, -36, 5.4, -30.4, 5.4); c.bezierCurveTo(-25, 5.4, -20.5, 1.2, -20.5, -5); c.closePath(); };
  g = c.createLinearGradient(0, -16, 0, 6); g.addColorStop(0, rgba(hi, 1)); g.addColorStop(1, rgba(mix(hi, lo, 0.8), 1));
  head(); c.fillStyle = g; c.fill(); c.strokeStyle = rgba(INK, 0.92); c.lineWidth = lw * 1.4; c.stroke();
  c.beginPath();
  /* the shut eye, the mouth, the ear, and the first hair at the crown */
  c.moveTo(-32.4, -10); c.quadraticCurveTo(-30.4, -8.2, -28.4, -9.8);
  c.moveTo(-22.6, -10.6); c.lineTo(-23.8, -9.4);
  c.moveTo(-31.4, -1.2); c.quadraticCurveTo(-28.4, -3.2, -29, 1);
  c.moveTo(-39.6, -8.4); c.quadraticCurveTo(-36.4, -10.4, -36.6, -13.4); c.moveTo(-40.6, -3.6); c.quadraticCurveTo(-37, -5.6, -35.6, -9.4);
  c.strokeStyle = rgba(INK, 0.9); c.lineWidth = lw * 1.2; c.lineCap = 'round'; c.stroke();
  c.restore();
}

/** The mother: a black-figure woman, dark robe, pale face and hands, lit along her back by the lamp behind her. Local units: 100 tall, feet at 0, facing left. */
const robe = (c: CanvasRenderingContext2D) => { c.beginPath(); c.moveTo(-2.2, -79.6); c.bezierCurveTo(-5, -79, -7.6, -77.6, -8.4, -74.6); c.bezierCurveTo(-10.6, -70.5, -10.8, -66.5, -8.2, -62); c.bezierCurveTo(-7.2, -59, -7, -57, -7.2, -55.4); c.bezierCurveTo(-9.4, -50, -10.4, -40, -11, -28); c.lineTo(-12.6, -3.4); c.lineTo(16.8, -1.6); c.bezierCurveTo(13.4, -22, 12, -42, 8.6, -55.6); c.bezierCurveTo(10.2, -62, 10.6, -70, 9, -75.4); c.bezierCurveTo(7.6, -78.2, 5.4, -79.2, 3.2, -79.6); c.closePath(); };
const hairPath = (c: CanvasRenderingContext2D) => { c.beginPath(); c.moveTo(-7.4, -94.6); c.bezierCurveTo(-7.6, -99.6, -3.4, -102.4, 1.2, -101.8); c.bezierCurveTo(5.6, -101.2, 8.2, -98.6, 8.6, -96); c.bezierCurveTo(11.6, -97.2, 13.8, -94.8, 13, -92.2); c.bezierCurveTo(12.4, -89.8, 9.8, -89, 7.4, -90.2); c.bezierCurveTo(6.6, -87.6, 5.2, -85.6, 3.6, -84.6); c.bezierCurveTo(2.8, -87.4, 1.2, -89.8, -0.4, -91); c.bezierCurveTo(-2.6, -93, -5.2, -93.2, -7.4, -94.6); c.closePath(); };
const facePath = (c: CanvasRenderingContext2D) => { c.beginPath(); c.moveTo(-7.4, -95.4); c.lineTo(-11, -89.2); c.lineTo(-8.9, -88.5); c.lineTo(-9.5, -87.4); c.lineTo(-8.6, -86.7); c.lineTo(-9.2, -85.6); c.bezierCurveTo(-8.8, -83.6, -6.6, -82.8, -4.2, -83.2); c.lineTo(-1.6, -84.2); c.lineTo(-2.4, -77); c.lineTo(4.2, -77); c.lineTo(3.8, -86); c.lineTo(1, -93); c.lineTo(-4, -96.6); c.closePath(); };
const upperArm = (c: CanvasRenderingContext2D) => { c.beginPath(); c.moveTo(-3.6, -77); c.bezierCurveTo(-6.4, -78, -9, -76.6, -9.8, -74.2); c.lineTo(-17, -65.4); c.bezierCurveTo(-18.2, -63.2, -16.4, -61.2, -14.2, -62); c.lineTo(-5.4, -71.6); c.closePath(); };
const foreArm = (c: CanvasRenderingContext2D) => { c.beginPath(); c.moveTo(-16.6, -65.4); c.bezierCurveTo(-17.6, -63, -15.2, -61, -13.2, -62.4); c.lineTo(-6.5, -80.6); c.lineTo(-5.6, -83.6); c.bezierCurveTo(-5.2, -85.4, -5.8, -86.8, -6.8, -87.2); c.lineTo(-8.6, -87.4); c.bezierCurveTo(-9.8, -87, -10.2, -85.8, -9.9, -84.4); c.lineTo(-9.5, -82); c.closePath(); };
/** The head is drawn about the base of the neck, at three quarters of the size the paths give it. */
const headed = (c: CanvasRenderingContext2D, fn: () => void) => { c.save(); c.translate(0.6, -78); c.scale(0.76, 0.76); c.translate(-0.6, 78); fn(); c.restore(); };

function mother(c: CanvasRenderingContext2D, x: number, y: number, s: number, a: number, fire: number, px: number) {
  if (a <= 0.01) return;
  c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha = a;
  const lw = px / s, dark = mix(TYR, INK, 0.46), skin = mix(BONE, WARM, 0.12 + 0.2 * fire), skinLo = mix(skin, '70,40,50', 0.4);
  c.lineJoin = 'round'; c.lineCap = 'round';
  /* the feet under the hem */
  c.beginPath(); c.moveTo(-11.6, -3.4); c.lineTo(-17.6, -0.9); c.lineTo(-17.4, 0); c.lineTo(-9, 0); c.closePath(); c.fillStyle = rgba(skin, 1); c.fill(); c.strokeStyle = rgba(INK, 0.9); c.lineWidth = lw; c.stroke();
  c.beginPath(); c.moveTo(2, -2.6); c.lineTo(-3.4, -0.8); c.lineTo(-3.2, 0); c.lineTo(5, 0); c.closePath(); c.fillStyle = rgba(skinLo, 1); c.fill(); c.stroke();
  /* the robe: dark, a little of the fire on its front, the lamp along its back */
  let g = c.createLinearGradient(-13, 0, 17, 0); g.addColorStop(0, rgba(mix(dark, '210,104,64', 0.3 + 0.24 * fire), 1)); g.addColorStop(0.3, rgba(dark, 1)); g.addColorStop(0.74, rgba(mix(dark, INK, 0.36), 1)); g.addColorStop(1, rgba(mix(dark, BRONZE_HI, 0.55), 1));
  robe(c); c.fillStyle = g; c.fill();
  c.save(); robe(c); c.clip();
  /* incised: the folds of the skirt, the overfold with its toothed hem, the girdle, the border at the foot */
  c.beginPath();
  for (let i = 0; i < 7; i++) { const u = i / 6; c.moveTo(lerp(-7.4, 8, u), -47); c.quadraticCurveTo(lerp(-9.4, 10.4, u) + (i % 2 ? 0.8 : -0.6), -28, lerp(-11.4, 15, u), -9); }
  c.moveTo(-11, -50.4); for (let i = 0; i < 11; i++) c.lineTo(-9 + i * 2, i % 2 ? -50.6 : -47.4);
  c.moveTo(-4.8, -77); c.quadraticCurveTo(-1.6, -67, -5.2, -57.4); c.moveTo(0.4, -78.4); c.quadraticCurveTo(1.2, -67, 0.2, -57.4); c.moveTo(5, -77); c.quadraticCurveTo(4.2, -66, 5.8, -57.4);
  c.moveTo(-14, -9); c.lineTo(17, -7.6); c.moveTo(-14, -5.4); c.lineTo(17, -4);
  c.strokeStyle = rgba(TYR_HI, 0.72); c.lineWidth = lw * 1.05; c.stroke();
  c.beginPath(); c.moveTo(-8, -56.6); c.lineTo(9.4, -56.6); c.moveTo(-8, -54.8); c.lineTo(9.2, -54.8); c.strokeStyle = rgba(BRONZE_HI, 0.9); c.lineWidth = lw * 1.05; c.stroke();
  c.fillStyle = rgba(BRONZE_HI, 0.9); for (let i = 0; i < 10; i++) { c.beginPath(); c.arc(-11.2 + i * 2.9, -7.1 + i * 0.13, 0.6, 0, TAU); c.fill(); }
  c.restore();
  robe(c); c.strokeStyle = rgba('4,4,4', 0.95); c.lineWidth = lw * 1.3; c.stroke();
  c.beginPath(); c.arc(-3.4, -77.4, 1, 0, TAU); c.fillStyle = rgba(BRONZE_HI, 1); c.fill();
  /* neck and face in the added white of the manner; the hair bound up in a band */
  headed(c, () => {
    facePath(c); g = c.createLinearGradient(-11, 0, 4, 0); g.addColorStop(0, rgba(mix(skin, WARM, 0.16 * fire), 1)); g.addColorStop(0.55, rgba(skin, 1)); g.addColorStop(1, rgba(skinLo, 1));
    c.fillStyle = g; c.fill(); c.strokeStyle = rgba(INK, 0.92); c.lineWidth = lw * 1.3; c.stroke();
    hairPath(c); c.fillStyle = rgba('16,11,13', 1); c.fill(); c.strokeStyle = rgba('4,4,4', 1); c.lineWidth = lw * 1.3; c.stroke();
    c.beginPath(); c.moveTo(-4, -99); c.quadraticCurveTo(1, -99.4, 5.6, -97); c.moveTo(-1.6, -92.6); c.quadraticCurveTo(2.6, -91, 4.4, -87.4); c.strokeStyle = rgba(TYR_HI, 0.5); c.lineWidth = lw * 1.2; c.stroke();
    c.beginPath(); c.moveTo(-7, -96.6); c.quadraticCurveTo(0, -95.2, 7.4, -92.2); c.strokeStyle = rgba(BRONZE_HI, 0.95); c.lineWidth = Math.max(lw * 1.7, 1.2); c.stroke();
    /* the eye wide, the brow up */
    c.beginPath(); c.ellipse(-6, -91.2, 1.5, 1.1, -0.1, 0, TAU); c.fillStyle = rgba(INK, 1); c.fill();
    c.beginPath(); c.moveTo(-8.6, -93.6); c.quadraticCurveTo(-6.2, -95.2, -3.8, -93.8); c.strokeStyle = rgba(INK, 0.9); c.lineWidth = lw * 1.3; c.stroke();
  });
  /* the arm, bent up at the elbow, the hand over her mouth */
  g = c.createLinearGradient(-18, 0, -4, 0); g.addColorStop(0, rgba(mix(skin, WARM, 0.2 * fire), 1)); g.addColorStop(1, rgba(skinLo, 1));
  for (const part of [upperArm, foreArm]) { part(c); c.fillStyle = g; c.fill(); c.strokeStyle = rgba(INK, 0.92); c.lineWidth = lw * 1.1; c.stroke(); }
  c.beginPath(); c.moveTo(-9.6, -85.8); c.lineTo(-6.2, -85.5); c.moveTo(-9.7, -84.4); c.lineTo(-5.9, -84.1); c.strokeStyle = rgba(INK, 0.7); c.lineWidth = lw * 0.9; c.stroke();
  /* the lamp behind her, down her back and round the knot of her hair */
  c.globalCompositeOperation = 'lighter';
  c.beginPath(); c.moveTo(16.4, -2.4); c.bezierCurveTo(13.2, -22, 11.8, -42, 8.4, -55.6); c.bezierCurveTo(10, -62, 10.4, -70, 8.8, -75.2); c.bezierCurveTo(7.6, -77.8, 5.6, -79, 3.6, -79.4);
  c.strokeStyle = rgba(BRONZE_HI, 0.3); c.lineWidth = lw * 5; c.stroke();
  c.strokeStyle = rgba('255,226,170', 0.9); c.lineWidth = Math.max(lw * 1.5, 0.9); c.stroke();
  headed(c, () => {
    c.beginPath(); c.moveTo(3.8, -85); c.lineTo(7.4, -90.2); c.moveTo(8.8, -96); c.bezierCurveTo(11.6, -97, 13.6, -94.8, 12.8, -92.2); c.bezierCurveTo(12.2, -90, 10.2, -89.2, 7.8, -90.2); c.moveTo(8.4, -96.4); c.bezierCurveTo(7.6, -99, 5, -101, 1.6, -101.6);
    c.strokeStyle = rgba('255,226,170', 0.85); c.lineWidth = Math.max(lw * 1.9, 1.2); c.stroke();
  });
  c.restore();
}
/** Her outline, for the shadow she throws. */
function motherShape(c: CanvasRenderingContext2D) {
  robe(c); c.fill(); upperArm(c); c.fill(); foreArm(c); c.fill();
  headed(c, () => { hairPath(c); c.fill(); facePath(c); c.fill(); });
}

/** The goddess's forearm and hand, reaching in from where the reader stands: two fingers out, the drop on them. Local: the wrist at 0, the arm along -x, fingers along +x. */
function hand(c: CanvasRenderingContext2D, x: number, y: number, ang: number, a: number, px: number, t: number, day: number) {
  if (a <= 0.01) return;
  c.save(); c.translate(x, y); c.rotate(ang); c.globalAlpha = a;
  c.lineJoin = 'round'; c.lineCap = 'round';
  const skin = mix(mix(BONE, '226,186,146', 0.4), DAYC, 0.12), lit = dim(skin, 0.55 + 0.45 * day), shade = dim(mix(skin, '70,40,44', 0.55), 0.5 + 0.4 * day);
  const ol = () => { c.strokeStyle = rgba(INK, 0.95); c.lineWidth = Math.max(px * 1.5, 1.8); c.stroke(); };
  let g = c.createLinearGradient(0, -22, 0, 22); g.addColorStop(0, rgba(lit, 1)); g.addColorStop(0.55, rgba(mix(lit, shade, 0.4), 1)); g.addColorStop(1, rgba(shade, 1));
  /* the forearm first, so the sleeve lies over it */
  c.beginPath(); c.moveTo(-180, -24); c.bezierCurveTo(-110, -22, -50, -18, -8, -12.4); c.lineTo(0, -12.6); c.lineTo(0, 12.4); c.bezierCurveTo(-40, 17, -110, 21, -180, 23); c.closePath();
  c.fillStyle = g; c.fill(); ol();
  /* the sleeve: dark cloth, a bronze border of dots at its edge */
  const sg = c.createLinearGradient(0, -40, 0, 44); sg.addColorStop(0, rgba(dim('58,96,84', 0.5 + 0.5 * day), 1)); sg.addColorStop(1, rgba(dim('22,40,36', 0.5 + 0.5 * day), 1));
  c.beginPath(); c.moveTo(-232, -40); c.lineTo(-92, -26); c.quadraticCurveTo(-85, 0, -92, 24); c.lineTo(-232, 44); c.closePath(); c.fillStyle = sg; c.fill(); ol();
  c.beginPath(); c.moveTo(-104, -27.4); c.quadraticCurveTo(-97, 0, -104, 26); c.moveTo(-140, -30); c.quadraticCurveTo(-128, -4, -150, 31); c.moveTo(-176, -34); c.quadraticCurveTo(-168, 0, -190, 37);
  c.strokeStyle = rgba(INK, 0.6); c.lineWidth = Math.max(px * 1.1, 1.2); c.stroke();
  c.fillStyle = rgba(BRONZE_HI, 0.5 + 0.5 * day); for (let i = 0; i < 7; i++) { const v = i / 6; c.beginPath(); c.arc(-97 + Math.sin(v * Math.PI) * 4.6, lerp(-21, 19, v), 1.7, 0, TAU); c.fill(); }
  /* the hand, from the back: thumb, the two fingers out, two curled under */
  c.beginPath();
  c.moveTo(0, -12.6); c.bezierCurveTo(5, -15, 9, -19, 15, -24.6); c.bezierCurveTo(19, -28.6, 25.6, -30, 30.4, -27.2); c.bezierCurveTo(32.4, -25.6, 31.4, -22.6, 28.6, -22.2); c.bezierCurveTo(24.6, -21.4, 22, -18.4, 21.4, -14.6);
  c.bezierCurveTo(27, -15.4, 33, -14.6, 39, -13.2); c.lineTo(66, -10.4); c.bezierCurveTo(70.4, -10, 70.4, -3.4, 66, -3.2); c.lineTo(42, -3.6);
  c.lineTo(70, 0.4); c.bezierCurveTo(74.6, 1.2, 74, 8, 69.4, 7.8); c.lineTo(41.6, 5.2);
  c.bezierCurveTo(46.6, 6, 49, 9.6, 46, 12.4); c.bezierCurveTo(43, 14.4, 38, 13.4, 35.4, 12.4); c.bezierCurveTo(39, 14.4, 38.4, 18.4, 34.4, 19); c.bezierCurveTo(27, 19.4, 19, 17.4, 12.6, 14.4); c.bezierCurveTo(7, 12.8, 3, 12.4, 0, 12.4); c.closePath();
  c.fillStyle = g; c.fill(); ol();
  c.beginPath(); c.moveTo(39.6, -4.4); c.lineTo(30, -4.8); c.moveTo(40.6, 5); c.lineTo(31, 4); c.moveTo(34.6, 12.2); c.lineTo(28, 11);
  c.moveTo(53.6, -11.4); c.lineTo(53.2, -4); c.moveTo(56.4, -1.2); c.lineTo(55.6, 5.8);
  c.moveTo(21.4, -14.6); c.quadraticCurveTo(18, -10, 19.6, -5);
  c.strokeStyle = rgba(INK, 0.6); c.lineWidth = Math.max(px * 1.1, 1.2); c.stroke();
  /* wrist and hand are one skin: paint out the seam between them */
  c.fillStyle = g; c.fillRect(-5, -11.4, 9, 22.8);
  /* the daylight along its upper edge */
  c.globalCompositeOperation = 'lighter';
  c.beginPath(); c.moveTo(-90, -19.4); c.bezierCurveTo(-56, -17, -30, -14.6, -6, -11); c.moveTo(40, -11.4); c.lineTo(65, -8.8);
  c.strokeStyle = rgba(DAYC, 0.42 * day); c.lineWidth = Math.max(px * 1.6, 2); c.stroke();
  /* ambrosia: wet on the two fingertips, a drop leaving them */
  glow(c, 69, -1, 15, VERD_HI, 0.6);
  c.globalCompositeOperation = 'source-over';
  const u = reduce ? 0.45 : (t * 0.55) % 1, fall = u * u * 16;
  c.rotate(-ang);
  const tx = Math.cos(ang) * 70, ty = Math.sin(ang) * 70;
  c.beginPath(); c.moveTo(tx, ty + fall - 4.2); c.bezierCurveTo(tx + 3.6, ty + fall + 1, tx + 2.6, ty + fall + 4.4, tx, ty + fall + 4.4); c.bezierCurveTo(tx - 2.6, ty + fall + 4.4, tx - 3.6, ty + fall + 1, tx, ty + fall - 4.2); c.closePath();
  c.fillStyle = rgba(VERD_HI, 0.95 * (1 - u * u * 0.7)); c.fill();
  c.beginPath(); c.arc(tx - 0.8, ty + fall + 1.6, 0.9, 0, TAU); c.fillStyle = rgba('240,255,248', 0.9 * (1 - u)); c.fill();
  c.restore();
}

/** The table's edge and the jar of ambrosia on it, close to the eye. */
function nearThings(c: CanvasRenderingContext2D, oy: number, day: number, fire: number, door: number, px: number) {
  c.save(); c.translate(0, oy); c.lineJoin = 'round';
  const amb = 0.2 + 0.56 * day;
  let g = c.createLinearGradient(0, 336, 150, 372); g.addColorStop(0, rgba(dim('120,86,46', amb), 1)); g.addColorStop(1, rgba(dim('150,108,58', amb + 0.3 * fire), 1));
  poly(c, [-30, 338, 104, 329, 150, 356, -30, 370]); c.fillStyle = g; c.fill(); c.strokeStyle = rgba('4,4,3', 0.95); c.lineWidth = Math.max(px * 1.4, 1.7); c.stroke();
  poly(c, [-30, 370, 150, 356, 150, 371, -30, 387]); c.fillStyle = rgba(dim('70,48,26', amb + 0.34 * fire), 1); c.fill(); c.stroke();
  poly(c, [124, 370, 142, 368.6, 142, 430, 124, 430]); c.fillStyle = rgba(dim('58,40,22', amb + 0.3 * fire), 1); c.fill(); c.stroke();
  poly(c, [-30, 387, 124, 373, 124, 430, -30, 430]); c.fillStyle = rgba('5,5,4', 0.9); c.fill();
  c.beginPath(); c.moveTo(-30, 349); c.lineTo(126, 340.6); c.moveTo(-30, 360); c.lineTo(140, 349); c.strokeStyle = rgba('4,4,3', 0.45); c.lineWidth = Math.max(px, 1.1); c.stroke();
  c.globalCompositeOperation = 'lighter';
  c.beginPath(); c.moveTo(106, 330.4); c.lineTo(149, 355.6); c.lineTo(149, 370); c.strokeStyle = rgba(WARM, 0.5 * fire + 0.3 * door); c.lineWidth = Math.max(px * 1.4, 1.6); c.stroke();
  c.globalCompositeOperation = 'source-over';
  /* the jar: black glaze, a bronze band, a foot, a lip, one handle; its shadow on the board */
  const jx = 56, jy = 352;
  c.save(); c.translate(jx - 22, jy + 1); c.scale(1, 0.26); glow(c, 0, 0, 34, '0,0,0', 0.6 * (0.4 + 0.6 * Math.max(fire, door))); c.restore();
  const jar = () => { c.beginPath(); c.moveTo(jx - 11, jy); c.lineTo(jx - 9, jy - 5); c.bezierCurveTo(jx - 28, jy - 14, jx - 30, jy - 44, jx - 12, jy - 55); c.bezierCurveTo(jx - 7, jy - 58, jx - 6.4, jy - 62, jx - 6.8, jy - 68); c.lineTo(jx - 12, jy - 71); c.lineTo(jx - 12, jy - 75); c.lineTo(jx + 12, jy - 75); c.lineTo(jx + 12, jy - 71); c.lineTo(jx + 6.8, jy - 68); c.bezierCurveTo(jx + 6.4, jy - 62, jx + 7, jy - 58, jx + 12, jy - 55); c.bezierCurveTo(jx + 30, jy - 44, jx + 28, jy - 14, jx + 9, jy - 5); c.lineTo(jx + 11, jy); c.closePath(); };
  c.beginPath(); c.moveTo(jx - 7, jy - 67); c.bezierCurveTo(jx - 26, jy - 70, jx - 30, jy - 52, jx - 19, jy - 46); c.strokeStyle = rgba('4,4,3', 1); c.lineWidth = 6.4; c.stroke(); c.strokeStyle = rgba(dim('46,46,40', 0.5 + 0.5 * day), 1); c.lineWidth = 3.6; c.stroke();
  g = c.createLinearGradient(jx - 26, 0, jx + 26, 0); g.addColorStop(0, rgba(dim(mix('40,42,36', DAYC, 0.3), 0.3 + 0.7 * day), 1)); g.addColorStop(0.32, rgba('14,14,12', 1)); g.addColorStop(0.72, rgba('8,8,7', 1)); g.addColorStop(1, rgba(mix('20,16,12', WARM, 0.5 * fire + 0.3 * door), 1));
  jar(); c.fillStyle = g; c.fill();
  c.save(); jar(); c.clip();
  c.fillStyle = rgba(dim(BRONZE, 0.36 + 0.5 * day + 0.3 * fire), 1); c.fillRect(jx - 30, jy - 38, 60, 9);
  c.fillStyle = rgba('8,8,7', 1); for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(jx - 24 + i * 6, jy - 33.5, 1.7, 0, TAU); c.fill(); }
  c.fillStyle = rgba(dim(BRONZE, 0.36 + 0.5 * day + 0.3 * fire), 1); c.fillRect(jx - 14, jy - 75, 28, 4); c.fillRect(jx - 14, jy - 5, 28, 5);
  c.restore();
  jar(); c.strokeStyle = rgba('3,3,3', 1); c.lineWidth = Math.max(px * 1.4, 1.7); c.stroke();
  c.globalCompositeOperation = 'lighter';
  c.beginPath(); c.moveTo(jx + 10.6, jy - 53.4); c.bezierCurveTo(jx + 27.6, jy - 43, jx + 25.6, jy - 15, jx + 8.4, jy - 6.4); c.strokeStyle = rgba(WARM, 0.75 * fire + 0.5 * door); c.lineWidth = Math.max(px * 1.5, 1.8); c.stroke();
  c.beginPath(); c.moveTo(jx - 17, jy - 46); c.quadraticCurveTo(jx - 21, jy - 30, jx - 14, jy - 16); c.strokeStyle = rgba(DAYC, 0.5 * day); c.lineWidth = Math.max(px * 2, 2.4); c.stroke();
  /* what is in it */
  c.save(); c.translate(jx, jy - 76); c.scale(1, 0.5); glow(c, 0, 0, 20, VERD_HI, 0.5); c.restore();
  c.restore();
}

/* ------------------------------------------------------------------ */
/* the plate                                                           */
/* ------------------------------------------------------------------ */

const el = document.getElementById('hearth'), mort = document.getElementById('mort');
const cv = document.querySelector<HTMLCanvasElement>('#hearth-art');
const shadeCv = document.createElement('canvas');
shadeCv.width = W / 2; shadeCv.height = H / 2;
const sc = shadeCv.getContext('2d');

const DAY_AT = [HX + 22, 276, 0.94, 0], NIGHT_AT = [HX + 4, 244, 0.9, -0.04], FLOOR_AT = [HX - 30, 334, 0.96, 0.04];
let dayK = 1, fireK = 0.12, lookK = 0, handK = 1, nightK = 0, imm = 0, first = true;
const at = DAY_AT.slice();
/* her place in the doorway */
const MS = 0.44, MSC = 1.92;
const MF = rw(MS, FL);

function cut(s: CanvasRenderingContext2D, x: number, y: number, r: number, a: number) { glow(s, x, y, r, '0,0,0', a); }

function paint(c: CanvasRenderingContext2D, f: { w: number; h: number; p: number; par: number; t: number; dt: number }) {
  if (!el || !sc) return;
  const k = f.w / W, px = 1 / k, t = f.t;
  const isDay = el.classList.contains('day'), isNight = el.classList.contains('night'), looked = !isDay && !isNight;
  const dt = first ? 1e3 : f.dt; first = false;
  dayK = ease(dayK, isDay ? 1 : 0, dt, 2.6);
  nightK = ease(nightK, isNight ? 1 : 0, dt, 3);
  fireK = ease(fireK, isNight ? 1 : looked ? 0.3 : 0.12, dt, looked ? 1.5 : 2.6);
  lookK = ease(lookK, looked ? 1 : 0, dt, 2.2);
  handK = ease(handK, isDay ? 1 : 0, dt, 3.4);
  const goal = isDay ? DAY_AT : isNight ? NIGHT_AT : FLOOR_AT;
  for (let i = 0; i < 4; i++) at[i] = ease(at[i], goal[i], dt, 4.5);
  const m = mort ? parseFloat(mort.style.width) : 100;
  imm = ease(imm, clamp01(1 - (isFinite(m) ? m : 100) / 100), dt, 1.6);
  /* the fire kindles as the plate (or the bumper before it) is crossed */
  const kin = Math.max(move('hearth'), f.p);
  const fl = beat(t), F = fireK * (0.4 + 0.6 * kin), Fl = F * fl;
  const A = lerp(0.87, 0.6, dayK);
  const far = f.par * 5, near = f.par * 9;
  let g: CanvasGradient;

  c.save(); c.scale(k, k);
  c.lineJoin = 'round'; c.lineCap = 'round';
  cache(c, 'amz-hearth-room', String(f.w), [0, 0, W, H], (c2) => room(c2, px));

  /* the leaf of the door, swinging back into the next room as she comes */
  const swing = smooth(lookK), sE = Math.max(DS0 + 0.016, DS1 - (DS1 - DS0) * Math.cos(swing * 1.44));
  if (sE < DS1 - 0.01) {
    quad(c, rw(sE, DT), rw(DS1, DT), rw(DS1, FL), rw(sE, FL));
    g = c.createLinearGradient(rw(sE, 0)[0], 0, rw(DS1, 0)[0], 0); g.addColorStop(0, 'rgb(96,66,36)'); g.addColorStop(1, 'rgb(64,44,24)');
    c.fillStyle = g; c.fill();
    c.beginPath();
    for (let i = 1; i < 4; i++) { const s = lerp(sE, DS1, i / 4), a = rw(s, DT), b = rw(s, FL); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); }
    c.strokeStyle = 'rgba(8,6,4,.75)'; c.lineWidth = Math.max(px, 1.2); c.stroke();
    for (const y of [128, 226]) { quad(c, rw(sE, y), rw(DS1, y), rw(DS1, y + 8), rw(sE, y + 8)); c.fillStyle = 'rgb(150,108,58)'; c.fill(); }
    quad(c, rw(sE, DT), rw(DS1, DT), rw(DS1, FL), rw(sE, FL)); c.strokeStyle = 'rgba(6,5,4,.9)'; c.lineWidth = Math.max(px * 1.2, 1.5); c.stroke();
  }
  /* the cloth he lies on by day */
  if (dayK > 0.02) {
    c.globalAlpha = dayK;
    poly(c, [HX - 30, 270, HX + 68, 267, HX + 80, 284, HX - 38, 288]); c.fillStyle = rgba(mix(BONE, BRONZE, 0.3), 0.9); c.fill(); c.strokeStyle = rgba(INK, 0.8); c.lineWidth = Math.max(px, 1.2); c.stroke();
    c.beginPath(); c.moveTo(HX - 34, 284); c.lineTo(HX + 77, 280.4); c.strokeStyle = rgba(TYR, 0.9); c.lineWidth = Math.max(px * 1.3, 1.6); c.stroke();
    c.globalAlpha = 1;
  }
  /* the bed of the fire: coals heaped on the firebox floor */
  c.beginPath(); c.moveTo(HX - 60, 259); c.bezierCurveTo(HX - 44, 247, HX - 16, 251, HX, 248); c.bezierCurveTo(HX + 20, 251, HX + 46, 247, HX + 60, 259); c.closePath();
  g = c.createLinearGradient(0, 246, 0, 260); g.addColorStop(0, rgba(mix('60,26,14', '255,140,60', 0.25 + 0.5 * F), 1)); g.addColorStop(1, 'rgb(30,16,10)');
  c.fillStyle = g; c.fill();

  /* ---- the light: darkness over the room, each lamp cut out of it ---- */
  const s = sc;
  s.setTransform(0.5, 0, 0, 0.5, 0, 0); s.globalCompositeOperation = 'source-over'; s.clearRect(0, 0, W, H);
  s.fillStyle = rgba('5,5,4', A); s.fillRect(0, 0, W, H);
  s.globalCompositeOperation = 'destination-out';
  /* the fire on the walls of its own box, on the floor before it, and a little on the room */
  s.save(); s.beginPath(); s.rect(HX - OX, OT, OX * 2, FL - OT + 2); s.clip(); cut(s, HX, 250, 150, clamp01(Fl * 1.5)); s.restore();
  s.save(); floorPath(s); s.clip(); s.translate(HX, 278); s.scale(1, 0.46); cut(s, 0, 0, 270, clamp01(Fl * 1.25)); s.restore();
  cut(s, HX, 236, 250, 0.3 * Fl);
  /* daylight where the shaft lands, and round the window */
  if (dayK > 0.01) {
    s.fillStyle = rgba('0,0,0', 0.4 * dayK);
    for (let i = 0; i < 3; i++) { const d = i * 5; poly(s, [PATCH[0] + d, PATCH[1] + d * 0.6, PATCH[2] - d, PATCH[3] + d * 0.6, PATCH[4] - d * 1.4, PATCH[5] - d * 0.6, PATCH[6] + d * 1.4, PATCH[7] - d * 0.6]); s.fill(); }
    cut(s, 74, 96, 120, 0.5 * dayK);
    s.save(); s.translate(290, 292); s.scale(1, 0.5); cut(s, 0, 0, 210, 0.42 * dayK); s.restore();
    poly(s, [WX0, WY0, WX1, WY0, WX1, WIY, WIX, WIY, WIX, WY1, WX0, WY1]); s.fillStyle = rgba('0,0,0', 0.7 * dayK); s.fill();
  }
  /* the lamp of the next room, through the doorway and along the floor */
  const dA = rw(DS0, FL), dB = rw(DS1, FL);
  if (lookK > 0.01) {
    g = s.createLinearGradient(dB[0], 0, 236, 0); g.addColorStop(0, rgba('0,0,0', 0.86 * lookK)); g.addColorStop(1, rgba('0,0,0', 0.2 * lookK));
    poly(s, [dA[0], dA[1], dB[0], dB[1], 318, 372, 236, FL + 2]); s.fillStyle = g; s.fill();
    /* the jambs and the wall beside the door */
    cut(s, rw(0.5, 190)[0], 190, 120, 0.3 * lookK);
  } else {
    /* shut: a thread of it under the leaf */
    g = s.createLinearGradient(dA[0], 0, dA[0] - 70, 0); g.addColorStop(0, 'rgba(0,0,0,.4)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    poly(s, [dA[0], dA[1], dB[0], dB[1], dB[0] - 60, dB[1] + 16, dA[0] - 70, dA[1] + 4]); s.fillStyle = g; s.fill();
  }
  s.globalCompositeOperation = 'source-over';
  /* her shadow, the length of the floor to the fire */
  if (lookK > 0.01) {
    s.save(); s.transform(0.16 * MSC, 0.3 * MSC, 1.02 * MSC, 0.13 * MSC, MF[0] + (1 - swing) * 22 - 4, MF[1] + 1);
    s.fillStyle = rgba('2,2,3', 0.9 * A * lookK); motherShape(s); s.restore();
  }
  /* the child's own shadow, away from whatever lights him */
  s.save(); s.translate(at[0] + 4 - 8 * lookK, at[1] + 9 * at[2]); s.scale(1, 0.24); glow(s, 0, 0, 46 * at[2], '2,2,3', 0.75 * A * (1 - nightK * 0.7)); s.restore();
  c.drawImage(shadeCv, 0, 0, W, H);

  /* ---- colour in the light ---- */
  c.globalCompositeOperation = 'lighter';
  c.save(); floorPath(c); c.clip(); c.translate(HX, 280); c.scale(1, 0.46); glow(c, 0, 0, 260, WARM, 0.3 * Fl); c.restore();
  c.save(); c.beginPath(); c.rect(HX - OX, OT, OX * 2, FL - OT); c.clip(); glow(c, HX, 250, 130, WARM, 0.36 * Fl); c.restore();
  glow(c, HX, 238, 230, WARM, 0.07 * Fl);
  /* the underside of the lintel and the inner edges of the piers catch it from below */
  g = c.createLinearGradient(0, OT, 0, 138); g.addColorStop(0, rgba(WARM, 0.3 * Fl)); g.addColorStop(1, rgba(WARM, 0));
  c.fillStyle = g; c.fillRect(HX - OX - 8, 138, OX * 2 + 16, OT - 138);
  c.beginPath(); c.moveTo(HX - OX, FL); c.lineTo(HX - OX, OT); c.lineTo(HX + OX, OT); c.lineTo(HX + OX, FL); c.strokeStyle = rgba('255,190,110', 0.5 * Fl); c.lineWidth = Math.max(px * 1.5, 1.8); c.stroke();
  if (dayK > 0.01) {
    poly(c, PATCH); c.fillStyle = rgba(DAYC, 0.13 * dayK); c.fill();
    c.fillStyle = rgba(DAYC, 0.02 * dayK); c.fillRect(0, 0, W, H);
  }
  if (lookK > 0.01) {
    g = c.createLinearGradient(dB[0], 0, 236, 0); g.addColorStop(0, rgba(BRONZE_HI, 0.3 * lookK)); g.addColorStop(1, rgba(BRONZE_HI, 0.03 * lookK));
    poly(c, [dA[0], dA[1], dB[0], dB[1], 318, 372, 236, FL + 2]); c.fillStyle = g; c.fill();
  }
  c.globalCompositeOperation = 'source-over';
  /* her shadow again over the lamplight, so it stays dark inside the lit floor */
  if (lookK > 0.01) {
    c.save(); c.transform(0.16 * MSC, 0.3 * MSC, 1.02 * MSC, 0.13 * MSC, MF[0] + (1 - swing) * 22 - 4, MF[1] + 1);
    c.fillStyle = rgba('3,3,4', 0.5 * lookK); motherShape(c); c.restore();
  }

  /* ---- the window: sky, the bars, the shaft and its dust ---- */
  c.save(); c.beginPath(); c.rect(WIX, WIY, WX1 - WIX, WY1 - WIY); c.clip();
  g = c.createLinearGradient(0, WIY, 0, WY1);
  g.addColorStop(0, rgba(mix('12,22,24', mix(VERD_HI, BONE, 0.7), dayK), 1)); g.addColorStop(1, rgba(mix('16,26,26', mix(VERD_HI, BONE, 0.35), dayK), 1));
  c.fillStyle = g; c.fillRect(WIX, WIY, WX1 - WIX, WY1 - WIY);
  for (let i = 0; i < 5; i++) spark(c, WIX + 5 + hash(i * 2.3) * 30 + far, WIY + 6 + hash(i * 5.1 + 2) * 38, 0.8, BONE, (1 - dayK) * (0.5 + 0.4 * Math.sin(t * 1.3 + i * 2)));
  /* a hill beyond, by day */
  c.beginPath(); c.moveTo(WIX - 6 + far, WY1); c.quadraticCurveTo(WIX + 18 + far, WY1 - 26, WX1 + 8 + far, WY1 - 12); c.lineTo(WX1 + 8, WY1); c.closePath(); c.fillStyle = rgba(mix('10,18,18', '96,150,128', dayK), 1); c.fill();
  c.restore();
  c.beginPath(); for (const u of [0.36, 0.7]) { const x = lerp(WIX, WX1, u); c.moveTo(x, WIY); c.lineTo(x, WY1); } c.strokeStyle = 'rgb(24,18,12)'; c.lineWidth = 3.4; c.stroke();
  if (dayK > 0.01) {
    c.globalCompositeOperation = 'lighter';
    glow(c, 78, 96, 70, DAYC, 0.2 * dayK);
    g = c.createLinearGradient(80, 90, 290, 300); g.addColorStop(0, rgba(DAYC, 0.085 * dayK)); g.addColorStop(1, rgba(DAYC, 0.03 * dayK));
    c.fillStyle = g;
    /* laid in four narrowing passes, so its edges are soft */
    for (let i = 0; i < 4; i++) { const d = i * 5; poly(c, [WIX + d, WIY + d, WX1 - d, WIY + d, PATCH[2] - d * 1.6, PATCH[3] + d * 0.5, PATCH[4] - d * 2.2, PATCH[5] - d, PATCH[6] + d * 1.6, PATCH[7] - d, WIX + d, WY1 - d]); c.fill(); }
    for (let i = 0; i < 16; i++) {
      const u = (hash(i * 3.3) + (reduce ? 0 : t * 0.012 * (0.5 + hash(i)))) % 1, v = hash(i * 7.7 + 1);
      const x = lerp(lerp(WIX, WX1, v), lerp(PATCH[6], PATCH[2], v), u) + Math.sin(t * 0.5 + i) * 3, y = lerp(lerp(WY1, WIY, v), lerp(PATCH[7], PATCH[3], v), u);
      spark(c, x, y, 0.9, BONE, 0.5 * dayK * (0.5 + 0.5 * Math.sin(t * 0.9 + i * 1.7)));
    }
    c.globalCompositeOperation = 'source-over';
  }

  /* ---- the next room, through whatever of the doorway the leaf has left ---- */
  c.save(); quad(c, rw(DS0, DT), rw(sE, DT), rw(sE, FL), rw(DS0, FL)); c.clip();
  const x0 = rw(DS0, 0)[0], x1 = rw(DS1, 0)[0], lampOn = 0.62 + 0.38 * lookK;
  g = c.createLinearGradient(0, 60, 0, 300); g.addColorStop(0, rgba(dim('150,104,52', lampOn), 1)); g.addColorStop(0.62, rgba(dim('236,188,110', lampOn), 1)); g.addColorStop(1, rgba(dim('180,128,66', lampOn), 1));
  c.fillStyle = g; c.fillRect(x0, 0, x1 - x0, 330);
  /* its far wall in courses, its floor, a lamp on a stand */
  c.beginPath(); for (let y = 70; y < 250; y += 20) { c.moveTo(x0, y + (y - 150) * 0.1); c.lineTo(x1, y + (y - 150) * 0.2); } c.strokeStyle = 'rgba(90,54,22,.4)'; c.lineWidth = Math.max(px, 1.1); c.stroke();
  poly(c, [x0, 250, x1, 262, x1, 330, x0, 330]); c.fillStyle = rgba(dim('150,100,50', lampOn), 1); c.fill();
  const lx = x0 + 22 + far, ly = 196;
  c.fillStyle = 'rgba(40,22,10,.9)'; c.fillRect(lx - 1.4, ly, 2.8, 62); c.fillRect(lx - 7, ly + 60, 14, 3); c.beginPath(); c.ellipse(lx, ly, 7, 2.6, 0, 0, TAU); c.fill();
  c.globalCompositeOperation = 'lighter'; glow(c, lx, ly - 10, 70, '255,226,170', 0.6 * lampOn); c.globalCompositeOperation = 'source-over';
  flame(c, lx, ly - 2, 15, t, { seed: 8.3, rgb: '255,230,170', core: '255,250,230', halo: 0, w: Math.max(px * 1.2, 1.4) });
  /* the thickness of the wall at the far jamb */
  c.fillStyle = rgba(dim('250,214,150', lampOn), 1); c.fillRect(x0, 0, 4.5, 330);
  c.restore();
  if (lookK > 0.01) { c.globalCompositeOperation = 'lighter'; glow(c, rw(0.4, 0)[0], 190, 110, BRONZE_HI, 0.14 * lookK); c.globalCompositeOperation = 'source-over'; }

  /* ---- the fire: embers, the flames behind him, the child, the flames before him ---- */
  c.globalCompositeOperation = 'lighter';
  glow(c, HX, 246, 96, WARM, 0.34 * Fl);
  c.save(); c.translate(HX, 254); c.scale(1, 0.24); glow(c, 0, 0, 78, '255,120,50', 0.3 + 0.5 * F); c.restore();
  c.globalCompositeOperation = 'source-over';
  embers(c, HX, 254, 112, t, { n: 11, a: 0.5 + 0.5 * F, seed: 3, rgb: '255,150,70' });
  embers(c, HX + 6, 258, 96, t, { n: 7, a: 0.35 + 0.65 * F, seed: 11, rgb: '255,200,120' });
  /* the logs crack red */
  c.beginPath(); c.moveTo(HX - 40, 254.4); c.lineTo(HX - 12, 251.8); c.moveTo(HX + 4, 250.4); c.lineTo(HX + 28, 248.4); c.moveTo(HX - 18, 247.6); c.lineTo(HX + 8, 251); c.moveTo(HX + 22, 252.8); c.lineTo(HX + 44, 255.8);
  c.strokeStyle = rgba('255,130,60', (0.3 + 0.6 * F) * (0.7 + 0.3 * fl)); c.lineWidth = Math.max(px, 1.2); c.stroke();
  fireMass(c, t, F);
  for (const [dx, y, h, sd] of TONGUES) tongue(c, HX + dx, y, h * F, t, sd, clamp01(F * 1.6), px);

  const inFire = nightK, lit: ChildLight = {
    bri: clamp01(0.2 + Math.max(0.84 * dayK, inFire * (0.62 + 0.3 * fl), lookK * 0.56) + 0.3 * imm * (1 - dayK)),
    warm: clamp01(Math.max(inFire, lookK * 0.8)), cool: dayK * handK, imm: imm * (0.45 + 0.55 * Math.max(inFire, 0.3)),
  };
  child(c, at[0], at[1], at[2] * (1 + 0.1 * imm), at[3], px, lit);
  /* the fire on him: along his upper edge, in step with it */
  if (inFire > 0.02) {
    c.globalCompositeOperation = 'lighter';
    c.save(); c.translate(at[0], at[1]); c.rotate(at[3]); c.scale(at[2], at[2]);
    c.beginPath(); c.moveTo(-40, -6); c.bezierCurveTo(-39, -12, -34, -14.6, -29, -14.6); c.moveTo(-21, -8.4); c.bezierCurveTo(-12, -14.4, 6, -15.4, 20, -11.4); c.bezierCurveTo(30, -8.4, 37, -5, 38, -0.6);
    c.strokeStyle = rgba('255,206,130', 0.6 * inFire * fl); c.lineWidth = (px / at[2]) * 2.4; c.stroke();
    c.restore();
    glow(c, at[0], at[1] - 2, 50, WARM, 0.2 * inFire * fl);
    c.globalCompositeOperation = 'source-over';
  }
  for (const [dx, y, h, sd] of NEAR) tongue(c, HX + dx, y, h * F * nightK, t, sd, clamp01(F * 1.4) * nightK, px);
  /* ambrosia on him by day: the pale sheen of it where the fingers touch */
  if (handK * dayK > 0.02) { c.globalCompositeOperation = 'lighter'; glow(c, at[0] - 30, at[1] - 6, 30, VERD_HI, 0.34 * handK * dayK); c.globalCompositeOperation = 'source-over'; }

  /* heat over the fire: the air in the throat of the firebox wavers, and threads of it rise */
  if (F > 0.3) {
    const hk = clamp01((F - 0.3) / 0.5);
    if (!reduce) {
      const S = c.getTransform().a;
      c.save(); c.beginPath(); c.rect(HX - OX + 2, 132, OX * 2 - 4, 110); c.clip();
      for (let y = 136; y < 236; y += 3) {
        const env = Math.sin(((y - 136) / 100) * Math.PI), off = Math.sin(y * 0.33 - t * 6.2) * 1.5 * hk * env + Math.sin(y * 0.13 + t * 3.7) * 0.8 * hk * env;
        if (Math.abs(off) < 0.12) continue;
        c.drawImage(c.canvas, (HX - OX) * S, y * S, OX * 2 * S, 3 * S, HX - OX + off, y, OX * 2, 3);
      }
      c.restore();
    }
    c.globalCompositeOperation = 'lighter';
    c.beginPath();
    for (let i = 0; i < 6; i++) {
      const x = HX - 50 + i * 20 + hash(i) * 6, ph = i * 1.9 - t * 2.4;
      c.moveTo(x, 232 - hash(i + 3) * 30);
      for (let y = 0; y < 5; y++) c.quadraticCurveTo(x + Math.sin(ph + y * 1.6) * 5, 220 - hash(i + 3) * 30 - y * 14, x + Math.sin(ph + y * 1.6 + 0.8) * 2.4, 212 - hash(i + 3) * 30 - y * 14);
    }
    c.strokeStyle = rgba('255,190,120', 0.1 * hk); c.lineWidth = Math.max(px * 1.6, 2); c.stroke();
    /* sparks going up */
    for (let i = 0; i < 9; i++) {
      const u = (hash(i * 9.1) + (reduce ? 0 : t * (0.16 + hash(i) * 0.12))) % 1;
      spark(c, HX - 44 + hash(i * 4.4) * 88 + Math.sin(u * 7 + i) * 6, 244 - u * 84, 0.8, '255,206,130', hk * (1 - u) * 0.9);
    }
    c.globalCompositeOperation = 'source-over';
  }

  /* ---- the mother in the doorway ---- */
  mother(c, MF[0] + (1 - swing) * 22, MF[1] + 1, MSC, clamp01(lookK * 1.6 - 0.2), Fl, px);

  /* ---- close to the eye: the table and the jar, and by day the goddess's hand ---- */
  nearThings(c, near, dayK, Fl, lookK, px);
  const ang = -0.93, back = (1 - smooth(handK)) * 150;
  hand(c, 219 - Math.cos(ang) * back, 327 - Math.sin(ang) * back, ang, clamp01(handK * 1.5), px, t, dayK);

  /* the plate's own edge */
  g = c.createRadialGradient(W / 2, H * 0.52, H * 0.42, W / 2, H * 0.52, H * 0.95); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.6)');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.restore();
}

if (cv && el && live(cv, paint, { maxDpr: 2 })) cv.parentElement?.classList.add('painted');
