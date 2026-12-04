/**
 * IV. Patented. The filing drawn as a patent sheet: a figure with a device
 * in hand and a sensor at the wrist, a server cabinet, the coin, each with
 * its numbered lead line, and the loop the text describes run between
 * them. Then the five stages by which a body becomes a token, the live
 * version (scan.ts hangs it here), and the one fact to carry up.
 */
import { C, DISP, L, TAU, ball, box, ease, ecg, hash, hatch, layer, lead, lerp, lw, poly, put, spl, stamp, still, sub, tx } from './pen';
import type { Ctx, Exhibit, Pt, Scene } from './pen';
import { HEART, heart } from './heart';
import { figure, joints } from './people';
import type { Pose } from './people';

/** The live version is its own drawing; it hangs itself here. */
export const parts: { scan?: Exhibit } = {};

const USER: Pose = { lean: 0.02, nod: 0.22, thF: 0.05, shF: 0, thB: -0.06, shB: -0.04, uaF: 0.42, faF: 1.86, uaB: -0.08, faB: 0.1 };
const WHO = { hair: 'short' as const, top: 'jacket' as const, tone: 0.1, legs: 0.3, hairTone: 0.75 };
const FX = 372, FG = 778, FH = 336;

function coin(c: Ctx, x: number, y: number, r: number) {
  /* seen a little from above: the reeded edge under the face */
  c.strokeStyle = C('ink'); c.lineWidth = lw(c, 2);
  c.beginPath(); c.ellipse(x, y + r * 0.2, r, r * 0.62, 0, 0, Math.PI); c.lineTo(x - r, y); c.ellipse(x, y, r, r * 0.62, 0, Math.PI, 0, true); c.closePath(); c.fillStyle = C('sheet'); c.fill(); c.stroke();
  c.lineWidth = lw(c, 1); c.beginPath(); for (let a = 0.08; a < Math.PI; a += 0.13) { const px = x + r * Math.cos(a), py = y + r * 0.62 * Math.sin(a); c.moveTo(px, py); c.lineTo(px, py + r * 0.2); } c.stroke();
  const face = new Path2D(); face.ellipse(x, y, r, r * 0.62, 0, 0, TAU);
  put(c, face, C('sheet'), C('ink'), 2); hatch(c, face, [x - r, y - r, x + r, y + r], { ang: -0.5, gap: 4, tone: ball(x, y, r, 0, 0.9) });
  c.lineWidth = lw(c, 1.4); c.beginPath(); c.ellipse(x, y, r * 0.78, r * 0.48, 0, 0, TAU); c.stroke();
}

function plate(c: Ctx) {
  c.fillStyle = C('sheet'); c.fillRect(170, 60, 660, 880); c.strokeStyle = C('ink', 0.6); c.lineWidth = 2; c.strokeRect(170, 60, 660, 880);
  c.lineWidth = lw(c, 1); c.strokeRect(182, 72, 636, 856);
  tx(c, 'PATENT APPLICATION', 204, 118, 22, C('soft'), { w: 700 });
  tx(c, 'SHEET 1 / 6', 796, 118, 20, C('soft'), { a: 'right' });
  tx(c, 'WO 2020/060606', 204, 172, 46, C('ink'), { w: 700 });
  tx(c, 'PUBLISHED 26 MAR 2020', 204, 210, 20, C('soft'));
  c.strokeStyle = C('ink', 0.4); c.lineWidth = 1.5; L(c, 204, 232, 796, 232);
  tx(c, 'CRYPTOCURRENCY SYSTEM', 204, 288, 44, C('ink'), { f: DISP, w: 800 });
  tx(c, 'USING BODY ACTIVITY DATA', 204, 334, 44, C('ink'), { f: DISP, w: 800 });

  /* 145, the user, with 130 in the hand and 140 at the wrist */
  c.strokeStyle = C('ink', 0.7); c.lineWidth = lw(c, 1.4); L(c, 220, FG + 2, 520, FG + 2);
  c.beginPath(); for (let x = 228; x < 520; x += 14) { c.moveTo(x, FG + 2); c.lineTo(x - 8, FG + 12); } c.stroke();
  const j = figure(c, FX, FG, FH, USER, WHO, { detail: true });
  const hd = j.haF, wr: Pt = [lerp(j.elF[0], hd[0], 0.72), lerp(j.elF[1], hd[1], 0.72)];
  const ph = poly([[hd[0] - 4, hd[1] - 30], [hd[0] + 14, hd[1] - 26], [hd[0] + 6, hd[1] + 12], [hd[0] - 12, hd[1] + 8]]);
  put(c, ph, C('sheet'), C('ink'), 2.2); hatch(c, ph, [hd[0] - 14, hd[1] - 32, hd[0] + 16, hd[1] + 14], { ang: 0.2, gap: 3.5, a: 0.7 });
  c.save(); c.translate(wr[0], wr[1]); c.rotate(-0.3); c.fillStyle = C('ink'); c.fillRect(-5, -11, 10, 22); c.fillStyle = C('acc'); c.fillRect(-3, -5, 6, 10); c.restore();

  /* 110, the server: a cabinet in oblique, its drawers ventilated, its flank hatched */
  const sx = 610, sy = 410, sw = 132, shh = 216, dx = 30, dy = -20;
  const side = poly([[sx + sw, sy], [sx + sw + dx, sy + dy], [sx + sw + dx, sy + shh + dy], [sx + sw, sy + shh]]), topf = poly([[sx, sy], [sx + dx, sy + dy], [sx + sw + dx, sy + dy], [sx + sw, sy]]);
  put(c, side, C('sheet'), C('ink'), 2.2); hatch(c, side, [sx + sw, sy + dy, sx + sw + dx, sy + shh], { ang: -0.9, gap: 4, w: 1.2 });
  put(c, topf, C('sheet'), C('ink'), 2.2); hatch(c, topf, [sx, sy + dy, sx + sw + dx, sy], { ang: 0, gap: 5, a: 0.5 });
  put(c, poly([[sx, sy], [sx + sw, sy], [sx + sw, sy + shh], [sx, sy + shh]]), C('sheet'), C('ink'), 2.4);
  for (let i = 0; i < 6; i++) {
    const y = sy + 10 + i * 34;
    c.strokeStyle = C('ink'); c.lineWidth = lw(c, 1.4); c.strokeRect(sx + 8, y, sw - 16, 26);
    c.beginPath(); for (let k = 0; k < 9; k++) { c.moveTo(sx + 16 + k * 7, y + 6); c.lineTo(sx + 16 + k * 7, y + 20); } c.stroke();
    c.fillStyle = C('ink'); c.beginPath(); c.arc(sx + sw - 30, y + 13, 3, 0, TAU); c.arc(sx + sw - 18, y + 13, 3, 0, TAU); c.fill();
  }
  c.strokeStyle = C('ink'); c.lineWidth = lw(c, 1.4); L(c, sx - 14, sy + shh + 2, sx + sw + dx + 14, sy + shh + 2);

  /* 150, the coin */
  coin(c, 676, 716, 44);

  /* the loop the text describes, as flow lines with their arrowheads */
  const arrow = (pts: Pt[]) => {
    c.strokeStyle = C('ink'); c.lineWidth = lw(c, 1.8); c.stroke(spl(pts, false));
    const a = pts[pts.length - 2], b = pts[pts.length - 1], an = Math.atan2(b[1] - a[1], b[0] - a[0]);
    c.fillStyle = C('ink'); c.beginPath(); c.moveTo(b[0], b[1]); c.lineTo(b[0] - 14 * Math.cos(an - 0.35), b[1] - 14 * Math.sin(an - 0.35)); c.lineTo(b[0] - 14 * Math.cos(an + 0.35), b[1] - 14 * Math.sin(an + 0.35)); c.closePath(); c.fill();
  };
  arrow([[sx - 4, sy + 30], [540, 400], [hd[0] + 26, hd[1] - 30]]);
  arrow([[j.chest[0] + 12, j.chest[1] + 6], [lerp(j.chest[0], wr[0], 0.5), j.chest[1] + 36], [wr[0] - 8, wr[1] + 16]]);
  arrow([[hd[0] + 22, hd[1] + 6], [540, 560], [sx - 6, sy + 150]]);
  arrow([[sx + 66, sy + shh + 6], [676, 650], [676, 664]]);
  arrow([[626, 724], [540, 742], [j.haB[0] + 26, j.haB[1] + 8]]);
  tx(c, 'task', 520, 392, 20, C('soft'), { a: 'center' });
  tx(c, 'body', 214, j.chest[1] - 4, 20, C('soft')); tx(c, 'activity', 214, j.chest[1] + 18, 20, C('soft'));
  tx(c, 'VERIFY', 540, 598, 22, C('ink'), { a: 'center', w: 700 });
  tx(c, 'AWARD', 556, 768, 22, C('ink'), { a: 'center', w: 700 });
  tx(c, 'coin', 730, 760, 20, C('soft'));
  /* the numerals, on their lead lines */
  lead(c, j.head[0] - 16, j.head[1] - 4, 236, j.head[1] - 40, '145', 22, { w: 700 });
  lead(c, hd[0] + 8, hd[1] - 28, hd[0] + 40, hd[1] - 78, '130', 22, { w: 700 });
  lead(c, wr[0] - 4, wr[1] + 10, 240, wr[1] + 66, '140', 22, { w: 700 });
  lead(c, sx + sw + dx - 8, sy + dy + 4, 750, sy - 44, '110', 22, { w: 700, a: 'left' });
  lead(c, 716, 706, 790, 676, '150', 22, { w: 700, a: 'right' });
  tx(c, 'SERVER', sx + 66, sy - 34, 22, C('ink'), { a: 'center', w: 700 });
  tx(c, 'DEVICE +', 196, wr[1] + 100, 22, C('ink'), { w: 700 }); tx(c, 'SENSOR', 196, wr[1] + 124, 22, C('ink'), { w: 700 });
  tx(c, 'FIG. 1', 500, 822, 30, C('ink'), { a: 'center', w: 700 });
  tx(c, 'The loop described in the filing (illustration)', 500, 848, 18, C('soft'), { a: 'center' });
}

/** The loop's own path, for the bead that goes round it. */
function loopAt(u: number): Pt {
  const j = joints(FX, FG, FH, USER, WHO), hd = j.haF;
  const P: Pt[] = [[606, 440], [540, 400], [hd[0] + 26, hd[1] - 30], [hd[0], hd[1]], [hd[0] + 22, hd[1] + 6], [540, 560], [604, 560], [676, 632], [676, 700], [540, 742], [j.haB[0] + 26, j.haB[1] + 8]];
  const f = u * (P.length - 1), i = Math.min(P.length - 2, Math.floor(f)), t = f - i;
  return [lerp(P[i][0], P[i + 1][0], t), lerp(P[i][1], P[i + 1][1], t)];
}

function icon(c: Ctx, i: number, x: number, y: number) {
  c.save(); c.translate(x, y); c.strokeStyle = C('ink'); c.fillStyle = C('ink'); c.lineWidth = 3;
  if (i === 0) {
    /* a fingertip's ridges */
    c.strokeStyle = C('acc'); c.lineWidth = 2.6;
    for (let k = 0; k < 6; k++) { c.beginPath(); c.ellipse(0, 10, 7 + k * 7.4, 9 + k * 8.6, 0, Math.PI * (1.02 + k * 0.012), Math.PI * (1.98 - k * 0.012)); c.stroke(); }
    c.beginPath(); c.moveTo(-2, 12); c.quadraticCurveTo(2, 22, 0, 40); c.stroke();
  } else if (i === 1) { for (let k = 0; k < 25; k++) if (hash(k + 3) > 0.45) c.fillRect(-36 + (k % 5) * 15, -36 + Math.floor(k / 5) * 15, 12, 12); }
  else if (i === 2) {
    c.beginPath(); c.arc(-26, 0, 17, 0, TAU); c.stroke(); c.beginPath(); c.arc(-26, 0, 6, 0, TAU); c.stroke();
    c.lineWidth = 5; L(c, -9, 0, 44, 0); c.lineWidth = 4; L(c, 22, 0, 22, 16); L(c, 32, 0, 32, 11); L(c, 42, 0, 42, 18);
  } else if (i === 3) {
    /* a seal: a scalloped wafer with its ribbon */
    c.lineWidth = 2.6; c.beginPath(); for (let a = 0; a <= TAU + 0.01; a += TAU / 48) { const r = 34 + 4 * Math.cos(a * 12); if (!a) c.moveTo(r, 0); else c.lineTo(r * Math.cos(a), r * Math.sin(a)); } c.closePath(); c.stroke();
    c.beginPath(); c.arc(0, 0, 24, 0, TAU); c.stroke(); c.lineWidth = 4; c.beginPath(); c.moveTo(-12, 1); c.lineTo(-3, 11); c.lineTo(14, -10); c.stroke();
    c.lineWidth = 2.6; c.beginPath(); c.moveTo(-14, 34); c.lineTo(-20, 58); c.lineTo(-8, 50); c.lineTo(-2, 60); c.lineTo(0, 37); c.stroke();
  } else { c.restore(); coin(c, x, y + 14, 30); coin(c, x, y + 2, 30); coin(c, x, y - 10, 30); return; }
  c.restore();
}

export function patent(c: Ctx, s: Scene, t: number) {
  const p1 = s.only(1, 3), k2 = s.at(2), k3 = s.at(3), p4 = s.only(4), p6 = s.only(6);
  if (p1 > 0.01) {
    c.save(); c.globalAlpha = p1;
    layer(c, 'patent.plate', 'p', [166, 56, 668, 888], plate);
    const b = loopAt(still ? 0.3 : (t * 0.13) % 1);
    c.fillStyle = C('acc'); c.beginPath(); c.arc(b[0], b[1], 10, 0, TAU); c.fill();
    if (k2 > 0.01) {
      c.globalAlpha = p1 * k2;
      tx(c, 'wearables,', 196, 690, 22, C('acc'), { w: 700 }); tx(c, 'phones', 196, 714, 22, C('acc'), { w: 700 });
      tx(c, 'no implants in the text', 204, 890, 22, C('acc'), { w: 700 });
      c.globalAlpha = p1; stamp(c, 'US FILING: ABANDONED', 668, 892, 28, -0.02, C('acc'), k2);
    }
    c.globalAlpha = p1; stamp(c, 'BLUEPRINT', 500, 575, 136, -0.14, C('acc'), k3);
    c.restore();
  }
  if (p4 > 0.01) {
    const st = [['CAPTURE', 'a trait'], ['TEMPLATE', 'a code'], ['BIND', 'a key'], ['ATTEST', 'a claim'], ['SETTLE', 'a payout']], Y = 540, u2 = still ? 0.6 : (t * 0.18) % 1;
    c.save(); c.globalAlpha = p4;
    tx(c, 'HOW A BODY', 60, 190, 96, C('ink'), { f: DISP, w: 800 });
    tx(c, 'BECOMES A TOKEN', 60, 286, 96, C('acc'), { f: DISP, w: 800 });
    c.strokeStyle = C('ink', 0.5); c.lineWidth = 3; L(c, 110, Y, 890, Y);
    for (let i = 0; i < 5; i++) {
      const x = 110 + i * 195;
      c.globalAlpha = p4 * ease(sub(s.k[4], i * 0.12, 0.4 + i * 0.12));
      c.fillStyle = C('bg'); c.beginPath(); c.arc(x, Y, 74, 0, TAU); c.fill(); c.strokeStyle = C('ink'); c.lineWidth = 3; c.stroke();
      c.lineWidth = lw(c, 1.2); c.beginPath(); c.arc(x, Y, 82, 0, TAU); c.stroke();
      icon(c, i, x, Y);
      tx(c, st[i][0], x, Y + 130, 26, C('ink'), { a: 'center', w: 700 });
      tx(c, st[i][1], x, Y + 162, 22, C('soft'), { a: 'center' });
    }
    c.globalAlpha = p4; c.fillStyle = C('acc'); c.beginPath(); c.arc(110 + u2 * 780, Y - 108, 10, 0, TAU); c.fill();
    c.restore();
  }
  if (parts.scan) parts.scan(c, s, t);
  if (p6 > 0.01) {
    const pw = ['k7-Lm2019', 'Qx-9v2021', 'r4T-w2024', 'Zp8-n2026'], pi = still ? 3 : Math.floor(t * 0.7) % 4;
    c.save(); c.globalAlpha = p6;
    tx(c, 'PASSWORD', 80, 220, 32, C('soft'), { w: 700 });
    tx(c, pw[pi], 80, 310, 78, C('ink'), { w: 700 });
    tx(c, 'ROTATE: ANY TIME', 80, 366, 28, C('ok'), { w: 700 });
    /* a key that is cut again each time */
    c.strokeStyle = C('ink'); c.lineWidth = 4; c.beginPath(); c.arc(700, 286, 30, 0, TAU); c.stroke(); c.beginPath(); c.arc(700, 286, 10, 0, TAU); c.stroke();
    c.lineWidth = 8; L(c, 732, 286, 920, 286); c.lineWidth = 6;
    for (let i = 0; i < 6; i++) { const d = 8 + 26 * hash(pi * 17 + i * 3.1); L(c, 800 + i * 21, 290, 800 + i * 21, 290 + d); }
    c.strokeStyle = C('ink', 0.3); c.lineWidth = 2; L(c, 80, 440, 920, 440);
    tx(c, 'HEARTBEAT', 80, 530, 32, C('soft'), { w: 700 });
    c.save(); c.translate(560, 446); c.scale(0.36, 0.36); layer(c, 'patent.heart', 'h', [0, 0, HEART[0], HEART[1]], heart); c.restore();
    c.strokeStyle = C('acc'); c.lineWidth = 5; c.beginPath();
    for (let x = 80; x <= 920; x += 2) { const y = 730 - 124 * ecg(((x - 80) / 840) * 3); if (x === 80) c.moveTo(x, y); else c.lineTo(x, y); }
    c.stroke();
    if (!still) { const hx = 80 + ((t * 0.2) % 1) * 840; c.fillStyle = C('ink'); c.beginPath(); c.arc(hx, 730 - 124 * ecg(((hx - 80) / 840) * 3), 9, 0, TAU); c.fill(); }
    tx(c, 'ROTATE: NEVER', 80, 830, 28, C('acc'), { w: 700 });
    c.restore();
  }
}
