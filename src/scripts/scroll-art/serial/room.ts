/**
 * II. Demonstrated. A room cut open from the side: its walls in section,
 * a window, a shelf with the access point, an armchair with someone sitting
 * still in it, a lamp, a desk with the receiver. The waves cross the room,
 * bend round the sitter, and the heartbeat is lifted out of them. Outside,
 * across a break of 200 metres, the Jetson laser on its tripod, aimed
 * through the window at a shirt.
 */
import { C, DISP, TAU, box, ease, ecg, hatch, L, layer, lerp, lw, paper, poly, put, rf, spl, stamp, still, sub, tag, tx } from './pen';
import type { Ctx, Scene } from './pen';
import { SIT, figure, joints, walk } from './people';

const R = { x: 150, y: 110, w: 790, h: 500, wall: 22 }, FLOOR = R.y + R.h - R.wall, AP = [236, 250], RX = [846, 398], SEAT = [584, FLOOR];
const SITTER = { hair: 'bun' as const, top: 'jacket' as const, tone: 0.14, legs: 0.72, hairTone: 0.8 };

function cut(c: Ctx, x: number, y: number, w: number, h: number) {
  const p = poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);
  put(c, p, C('sheet'), C('ink'), 2);
  hatch(c, p, [x, y, x + w, y + h], { ang: -0.78, gap: 6.5, w: 1.1, a: 0.85 });
}

function shell(c: Ctx) {
  const { x, y, w, h, wall } = R, ix = x + wall, iw = w - wall * 2;
  paper(c, ix, y + wall, iw, h - wall * 2, 22, 0);
  /* the walls and slabs in section; the window is a gap in the left wall */
  cut(c, x, y, w, wall); cut(c, x, y + h - wall, w, wall);
  cut(c, x, y + wall, wall, 168); cut(c, x, y + 330, wall, h - 330 - wall); cut(c, x + w - wall, y + wall, wall, h - wall * 2);
  c.strokeStyle = C('ink'); c.lineWidth = 2; L(c, x + wall / 2, y + 190, x + wall / 2, y + 330); L(c, x - 6, y + 330, x + wall + 10, y + 330); L(c, x - 2, y + 190, x + wall + 4, y + 190);
  /* skirting, a picture, a clock */
  c.strokeStyle = C('ink', 0.6); c.lineWidth = lw(c, 1.4); L(c, ix, FLOOR - 14, ix + iw, FLOOR - 14);
  c.strokeStyle = C('ink'); c.lineWidth = 2; c.strokeRect(404, 176, 96, 70); c.strokeRect(411, 183, 82, 56);
  hatch(c, poly([[411, 183], [493, 183], [493, 239], [411, 239]]), [411, 183, 493, 239], { ang: 0.3, gap: 5, tone: (px, py) => (py > 214 - Math.sin((px - 411) / 13) * 6 ? 0.8 : 0.12) });
  c.beginPath(); c.arc(566, 196, 24, 0, TAU); c.fillStyle = C('sheet'); c.fill(); c.stroke(); L(c, 566, 196, 566, 180); L(c, 566, 196, 577, 202);
  /* the shelf and the access point on it */
  c.lineWidth = 2.5; L(c, ix, AP[1] + 20, 292, AP[1] + 20); L(c, ix + 4, AP[1] + 20, ix + 22, AP[1] + 44); c.strokeStyle = C('ink');
  box(c, AP[0] - 30, AP[1], 60, 20, 4); c.fillStyle = C('ink'); c.fill();
  c.lineWidth = 3; L(c, AP[0] - 20, AP[1], AP[0] - 28, AP[1] - 40); L(c, AP[0] + 20, AP[1], AP[0] + 28, AP[1] - 40);
  c.fillStyle = C('acc'); c.beginPath(); c.arc(AP[0] + 18, AP[1] + 10, 3, 0, TAU); c.fill();
  /* a rug, the armchair facing the window, a floor lamp behind it */
  c.fillStyle = C('ink', 0.75); c.fillRect(430, FLOOR - 5, 320, 5);
  const sx = SEAT[0], back = spl([[sx + 34, FLOOR - 64], [sx + 50, FLOOR - 150], [sx + 66, FLOOR - 214], [sx + 96, FLOOR - 210], [sx + 100, FLOOR - 120], [sx + 92, FLOOR - 20], [sx + 40, FLOOR - 20]], true, 0.7);
  put(c, back, C('sheet'), C('ink'), 2.4); hatch(c, back, [sx + 30, FLOOR - 220, sx + 104, FLOOR - 16], { ang: 1.3, gap: 5, tone: (px) => (px - sx - 40) / 60 });
  const seat = spl([[sx - 86, FLOOR - 70], [sx + 60, FLOOR - 74], [sx + 70, FLOOR - 26], [sx - 84, FLOOR - 22]], true, 0.6);
  put(c, seat, C('sheet'), C('ink'), 2.4); hatch(c, seat, [sx - 90, FLOOR - 76, sx + 72, FLOOR - 20], { ang: 0.1, gap: 5, tone: (_x, py) => (py - (FLOOR - 70)) / 40 });
  c.fillStyle = C('ink'); c.fillRect(sx - 76, FLOOR - 22, 9, 22); c.fillRect(sx + 78, FLOOR - 22, 9, 22);
  c.strokeStyle = C('ink'); c.lineWidth = 3; L(c, 742, FLOOR, 742, FLOOR - 268); c.lineWidth = 2; L(c, 722, FLOOR, 762, FLOOR);
  put(c, poly([[716, FLOOR - 262], [768, FLOOR - 262], [756, FLOOR - 312], [728, FLOOR - 312]]), C('sheet'), C('ink'), 2);
  hatch(c, poly([[716, FLOOR - 262], [768, FLOOR - 262], [756, FLOOR - 312], [728, FLOOR - 312]]), [716, FLOOR - 312, 768, FLOOR - 262], { ang: 1.57, gap: 5, a: 0.6 });
  /* a side table with a cup, by the window */
  c.lineWidth = 2.5; L(c, 426, FLOOR - 86, 492, FLOOR - 86); L(c, 440, FLOOR - 86, 434, FLOOR); L(c, 478, FLOOR - 86, 484, FLOOR);
  put(c, poly([[448, FLOOR - 108], [470, FLOOR - 108], [467, FLOOR - 88], [451, FLOOR - 88]]), C('sheet'), C('ink'), 2); c.beginPath(); c.arc(472, FLOOR - 99, 6, -1.2, 1.2); c.stroke();
  /* the desk with the receiver on it */
  c.lineWidth = 3; L(c, 786, FLOOR - 98, 912, FLOOR - 98); L(c, 800, FLOOR - 98, 800, FLOOR); L(c, 900, FLOOR - 98, 900, FLOOR);
  c.lineWidth = lw(c, 1.4); L(c, 800, FLOOR - 50, 900, FLOOR - 50);
  box(c, RX[0] - 28, FLOOR - 118, 56, 20, 4); c.fillStyle = C('ink'); c.fill(); c.lineWidth = 3; L(c, RX[0], FLOOR - 118, RX[0], RX[1] - 22); L(c, RX[0] - 10, RX[1] - 12, RX[0] + 10, RX[1] - 12);
  /* the sitter, still, hands in the lap; then the near arm of the chair */
  figure(c, SEAT[0], FLOOR, 236, SIT, SITTER, { flip: true, detail: true });
  const arm = poly([[sx - 74, FLOOR - 112], [sx + 46, FLOOR - 116], [sx + 46, FLOOR - 102], [sx - 74, FLOOR - 98]]);
  put(c, arm, C('sheet'), C('ink'), 2.2); hatch(c, arm, [sx - 74, FLOOR - 116, sx + 46, FLOOR - 98], { ang: 0, gap: 4, a: 0.6 });
  c.lineWidth = 2.2; L(c, sx - 64, FLOOR - 98, sx - 66, FLOOR - 68); L(c, sx - 54, FLOOR - 98, sx - 56, FLOOR - 68);
  tx(c, 'ACCESS POINT', 180, 322, 24, C('ink'), { w: 700 });
  tx(c, '$5–10 chip', 180, 348, 22, C('soft'));
  tx(c, 'RECEIVER', 908, FLOOR - 134, 24, C('ink'), { w: 700, a: 'right' });
}

/** The laser, a telescope on a tripod, and the break in the ground that stands for the distance. */
function jetson(c: Ctx) {
  c.strokeStyle = C('ink'); c.lineWidth = 3;
  L(c, 46, 372, 20, 470); L(c, 50, 372, 54, 470); L(c, 54, 372, 88, 470);
  put(c, poly([[14, 340], [84, 334], [84, 364], [14, 370]]), C('sheet'), C('ink'), 2.4);
  hatch(c, poly([[14, 340], [84, 334], [84, 364], [14, 370]]), [14, 334, 84, 370], { ang: 0.1, gap: 4, tone: (_x, py) => (py - 340) / 26 });
  put(c, poly([[84, 338], [100, 336], [100, 362], [84, 360]]), C('ink'), C('ink'), 2);
  c.lineWidth = 2; L(c, 0, 470, 104, 470);
  /* a break line: the 200 metres are not drawn */
  c.lineWidth = 2; c.beginPath(); c.moveTo(112, 300); c.lineTo(122, 330); c.lineTo(106, 350); c.lineTo(124, 380); c.lineTo(108, 400); c.lineTo(120, 430); c.lineTo(110, 476); c.stroke();
  c.beginPath(); c.moveTo(126, 300); c.lineTo(136, 330); c.lineTo(120, 350); c.lineTo(138, 380); c.lineTo(122, 400); c.lineTo(134, 430); c.lineTo(124, 476); c.stroke();
}

function mini(c: Ctx, x: number, y: number, label: string, ph: number, lobby: boolean) {
  box(c, x, y, 280, 140, 4); c.fillStyle = C('sheet'); c.fill(); c.strokeStyle = C('ink'); c.lineWidth = 2; c.stroke();
  tx(c, label, x + 16, y + 30, 22, C('ink'), { w: 700 });
  c.save(); c.beginPath(); c.rect(x + 2, y + 2, 276, 136); c.clip();
  c.strokeStyle = C('ink', 0.75); c.lineWidth = lw(c, 1.4); L(c, x, y + 112, x + 280, y + 112);
  if (lobby) { c.strokeRect(x + 200, y + 44, 60, 68); L(c, x + 230, y + 44, x + 230, y + 112); c.strokeRect(x + 150, y + 92, 34, 20); }
  else { for (let i = 0; i < 3; i++) c.strokeRect(x + 150 + i * 44, y + 46, 30, 66); }
  for (let r = 14; r < 150; r += 13) { c.strokeStyle = C('ink', 0.4 * (1 - r / 160)); c.beginPath(); c.arc(x + 20, y + 60, r, -0.7, 0.9); c.stroke(); }
  c.fillStyle = C('ink'); c.fillRect(x + 12, y + 52, 14, 14);
  figure(c, x + 96, y + 112, 74, walk(ph), SITTER, { detail: false });
  c.strokeStyle = C('acc'); c.lineWidth = 2.4; c.beginPath();
  for (let i = 0; i <= 248; i += 3) { const yy = y + 126 - 9 * rf((i / 248) * 2.2 + 0.3); if (!i) c.moveTo(x + 16, yy); else c.lineTo(x + 16 + i, yy); }
  c.stroke(); c.restore();
}

export function room(c: Ctx, s: Scene, t: number) {
  const k2 = s.at(2), k3 = s.at(3), k4 = s.at(4), k5 = s.at(5), dim = 1 - 0.62 * k5, beat = ecg(t * 1.2);
  const ix = R.x + R.wall, chest = joints(SEAT[0], FLOOR, 236, SIT, SITTER, true).chest;
  c.save(); c.globalAlpha = dim;
  layer(c, 'room.shell', 's', [R.x - 10, R.y - 4, R.w + 20, R.h + 8], shell);
  c.save(); c.beginPath(); c.rect(ix, R.y + R.wall, R.w - R.wall * 2, R.h - R.wall * 2); c.clip();
  /* the waves leave the access point and cross the room */
  for (let i = 0; i < 9; i++) {
    const r = ((still ? 3 : t) * 70 + i * 100) % 900;
    c.strokeStyle = C('ink', 0.34 * (1 - r / 900)); c.lineWidth = 2.5; c.beginPath(); c.arc(AP[0], AP[1], r, -0.5, 1.3); c.stroke();
  }
  /* past the sitter they carry the pulse: three paths bent round the body, shaking with each beat */
  c.strokeStyle = C('acc', 0.8); c.lineWidth = 2.5;
  for (let i = -1; i <= 1; i++) {
    c.beginPath();
    for (let x = chest[0] + 26; x <= RX[0]; x += 4) {
      const u = (x - chest[0] - 26) / (RX[0] - chest[0] - 26);
      const y = lerp(chest[1] + i * 30, RX[1] - 12 + i * 5, ease(u)) + Math.sin(x * 0.09 - t * 6) * (4 + 11 * ecg(t * 1.2 - u * 0.35)) * (1 - u * 0.5);
      if (x === chest[0] + 26) c.moveTo(x, y); else c.lineTo(x, y);
    }
    c.stroke();
  }
  c.restore();
  c.fillStyle = C('acc'); c.beginPath(); c.arc(chest[0], chest[1], 5 + 6 * beat, 0, TAU); c.fill();
  /* the heartbeat, lifted out and written up */
  c.strokeStyle = C('acc'); c.lineWidth = 2; c.setLineDash([4, 5]); L(c, RX[0], RX[1] - 26, RX[0], 266); c.setLineDash([]);
  box(c, 636, 146, 272, 118, 4); c.fillStyle = C('bg'); c.fill(); c.strokeStyle = C('ink'); c.lineWidth = 2; c.stroke();
  tx(c, '72', 652, 242, 100, C('acc'), { f: DISP, w: 800 });
  tx(c, 'BPM', 764, 200, 28, C('ink'), { w: 700 });
  tx(c, '5 s of signal', 760, 232, 18, C('soft'));
  c.strokeStyle = C('acc'); c.lineWidth = 2.2; c.beginPath();
  for (let i = 0; i <= 120; i += 2) { const yy = 172 - 16 * ecg(i / 60 + t * 1.2); if (!i) c.moveTo(830, yy); else c.lineTo(830 + i * 0.55, yy); }
  c.stroke();
  if (k3 > 0.01) {
    const e = ease(sub(s.k[3], 0, 0.7));
    c.save(); c.globalAlpha = dim * k3;
    layer(c, 'room.jetson', 'j', [0, 290, 150, 200], jetson);
    c.strokeStyle = C('acc'); c.lineWidth = 3.5; c.setLineDash([14, 8]);
    L(c, 100, 349, lerp(100, chest[0] - 4, e), lerp(349, chest[1], e)); c.setLineDash([]);
    tx(c, 'LASER · 200 m', 4, 512, 26, C('acc'), { w: 700 });
    /* the shirt, enlarged: the weave, a button, and the spot */
    if (e > 0.9) {
      c.globalAlpha = dim * k3 * sub(e, 0.9, 1);
      c.strokeStyle = C('ink', 0.7); c.lineWidth = lw(c, 1.2); L(c, chest[0] - 8, chest[1] - 8, 372, 448);
      const g = new Path2D(); g.arc(330, 486, 56, 0, TAU);
      put(c, g, C('sheet'), null);
      hatch(c, g, [274, 430, 386, 542], { ang: 0.5, gap: 5, a: 0.55 }); hatch(c, g, [274, 430, 386, 542], { ang: -1.07, gap: 5, a: 0.55 });
      put(c, g, null, C('ink'), 2.4);
      c.beginPath(); c.arc(352, 466, 8, 0, TAU); c.fillStyle = C('sheet'); c.fill(); c.strokeStyle = C('ink'); c.lineWidth = 1.6; c.stroke();
      c.fillStyle = C('acc'); c.beginPath(); c.arc(322, 494, 7 + 3 * beat, 0, TAU); c.fill();
    }
    c.restore();
  }
  if (k2 > 0.01) {
    c.save(); c.globalAlpha = dim * k2;
    layer(c, 'room.minis', 'm', [56, 646, 888, 148], (c2) => { mini(c2, 60, 650, 'HALLWAY', 0.1, false); mini(c2, 660, 650, 'LOBBY', 0.62, true); });
    c.strokeStyle = C('acc'); c.lineWidth = 3; L(c, 340, 722, 660, 722);
    tx(c, 'MATCH 95.5%', 500, 706, 30, C('acc'), { w: 700, a: 'center' });
    tx(c, 'no camera, no phone', 500, 758, 20, C('soft'), { a: 'center' });
    c.restore();
  }
  c.restore();
  if (k4 > 0.01) {
    tag(c, '1 PERSON PER ROOM', 760, 312, -0.05, k4 * dim);
    tag(c, '14 SUBJECTS', 500, 830, 0.04, k4 * dim);
    tag(c, '30 s, SITTING STILL', 330, 170, -0.06, k4 * dim);
  }
  if (k5 > 0.01) {
    stamp(c, 'SAME BODY', 520, 392, 150, -0.08, C('acc'), k5);
    c.save(); c.globalAlpha = k5;
    tx(c, 'NAME:', 236, 916, 54, C('ink'), { w: 700 });
    c.strokeStyle = C('ink'); c.lineWidth = 4; L(c, 420, 922, 764, 922);
    if (still || (t * 1.6) % 1 < 0.5) { c.fillStyle = C('acc'); c.fillRect(432, 874, 22, 42); }
    c.restore();
  }
}
