/**
 * VII, the missing because. A heart-rate chart with one spike and five
 * things that could have caused it, each drawn: fear, a first kiss, grief,
 * coffee, the stairs. Then the polygraph: someone in a chair with a cuff,
 * two chest tubes and finger plates, four pens on moving paper. Then the
 * three cases and the four beats. `parts.charged` is hung by its own file.
 */
import { C, DISP, L, TAU, bpm, box, ecg, ease, gs, hatch, layer, lw, mix, paper, put, ramp, spl, stamp, still, sub, tube, tx } from './pen';
import type { Ctx, Exhibit, Pt, Scene } from './pen';
import { CAST, SIT, figure, joints } from './people';
import type { Look, Pose } from './people';

export const parts: { charged?: Exhibit } = {};

/* ---------- the five reasons ---------- */
const VW = 136, VH = 124, GY = 112;
const WHY = ['FEAR', 'A FIRST KISS', 'GRIEF', 'COFFEE', 'THE STAIRS'];
const VAT: Pt[] = [[74, 168], [222, 168], [370, 168], [148, 334], [296, 334]];
function floor(c: Ctx, x0 = 8, x1 = VW - 8) { c.strokeStyle = C('ink'); c.lineWidth = lw(c, 1.6); L(c, x0, GY, x1, GY); }
const VIG: ((c: Ctx) => void)[] = [
  /* fear: someone starting back from a dark doorway */
  (c) => {
    const d = new Path2D(); d.rect(98, 24, 30, 88); put(c, d, C('sheet'), C('ink'), 2);
    hatch(c, d, [98, 24, 128, 112], { ang: 0.8, gap: 3, tone: () => 0.95 }); hatch(c, d, [98, 24, 128, 112], { ang: -0.8, gap: 3.5, tone: () => 0.8 });
    floor(c);
    const P: Pose = { lean: -0.24, nod: -0.1, thF: 0.3, shF: 0.12, thB: -0.36, shB: -0.5, uaF: 1.35, faF: 2.5, uaB: 1.1, faB: 2.2 };
    const j = figure(c, 50, GY, 90, P, CAST[5]);
    c.strokeStyle = C('ink'); c.lineWidth = lw(c, 1.4); c.beginPath();
    for (let i = 0; i < 4; i++) { const a = -2.6 + i * 0.36; c.moveTo(j.head[0] + 12 * Math.cos(a), j.head[1] + 12 * Math.sin(a)); c.lineTo(j.head[0] + 20 * Math.cos(a), j.head[1] + 20 * Math.sin(a)); }
    c.stroke();
  },
  /* a first kiss: two heads, close */
  (c) => {
    c.save(); c.beginPath(); c.rect(4, 4, VW - 8, VH - 8); c.clip();
    figure(c, 30, 322, 300, { lean: 0.03, nod: 0.08, thF: 0, shF: 0, thB: 0, shB: 0, uaF: 0.3, faF: 0.9, uaB: 0, faB: 0.1 }, { hair: 'short', top: 'jacket', tone: 0.75 }, { detail: true });
    figure(c, 104, 330, 300, { lean: 0.03, nod: -0.1, thF: 0, shF: 0, thB: 0, shB: 0, uaF: 0.3, faF: 0.9, uaB: 0, faB: 0.1 }, { hair: 'long', top: 'dress', tone: 0.3 }, { detail: true, flip: true });
    c.restore();
  },
  /* grief: sitting bent over, a hand to the face */
  (c) => {
    floor(c);
    c.strokeStyle = C('ink'); c.lineWidth = 3; L(c, 34, GY - 30, 84, GY - 30); c.lineWidth = 2; L(c, 38, GY - 30, 38, GY); L(c, 80, GY - 30, 80, GY);
    const P: Pose = { lean: 0.62, nod: 0.5, thF: 1.45, shF: 0.1, thB: 1.38, shB: 0.16, uaF: 0.75, faF: 2.75, uaB: 0.7, faB: 2.6, hipH: 0.32 };
    figure(c, 56, GY, 96, P, { hair: 'veil', top: 'dress', tone: 0.9, legs: 0.9 });
  },
  /* coffee: a cup on its saucer, steam off it */
  (c) => {
    const cup = new Path2D('M40 52 L92 52 C92 80 84 96 66 96 C48 96 40 80 40 52 Z'); put(c, cup, C('sheet'), C('ink'), 2.4);
    hatch(c, cup, [40, 52, 92, 96], { ang: 1.2, gap: 3.5, bow: 0.5, tone: ramp(48, 0, 92, 0, 0, 1) });
    c.strokeStyle = C('ink'); c.lineWidth = 3; c.beginPath(); c.moveTo(92, 60); c.bezierCurveTo(112, 58, 110, 84, 87, 82); c.stroke();
    c.beginPath(); c.ellipse(66, 52, 26, 6, 0, 0, TAU); c.fillStyle = C('ink'); c.fill();
    const sau = new Path2D(); sau.ellipse(66, 102, 44, 8, 0, 0, TAU); put(c, sau, C('sheet'), C('ink'), 2.2);
    hatch(c, sau, [22, 94, 110, 110], { ang: 0, gap: 3, tone: (x, y) => (y > 102 ? 0.7 : 0) });
    c.lineWidth = lw(c, 1.6);
    [52, 66, 80].forEach((x, i) => { c.stroke(spl([[x, 42], [x - 5, 32], [x + 5, 22], [x - 2, 10 + i * 2]], false)); });
  },
  /* the stairs: someone halfway up a flight */
  (c) => {
    const st = new Path2D('M8 112 L8 96 L34 96 L34 80 L60 80 L60 64 L86 64 L86 48 L112 48 L112 32 L130 32 L130 112 Z'); put(c, st, C('sheet'), C('ink'), 2);
    hatch(c, st, [8, 32, 130, 112], { ang: 0.8, gap: 4.5, tone: (x, y) => 0.3 + 0.5 * ((y - 32) / 80) });
    const P: Pose = { lean: 0.2, thF: 1.05, shF: -0.05, thB: -0.1, shB: -0.5, uaF: -0.5, faF: 0.2, uaB: 0.6, faB: 1.3 };
    figure(c, 60, 80, 74, P, CAST[2]);
  },
];

function chart(c: Ctx) {
  paper(c, 40, 150, 920, 500, 23);
  c.strokeStyle = C('ink'); c.lineWidth = 4; c.lineJoin = 'round'; c.beginPath();
  for (let x = 60; x <= 940; x += 3) { const y = 610 - (bpm((x - 60) / 880) - 50) * 5; if (x === 60) c.moveTo(x, y); else c.lineTo(x, y); }
  c.stroke();
}

/* ---------- the polygraph ---------- */
const LAB = ['BREATH', 'BREATH', 'SWEAT', 'PULSE'], PEN = 612, PIV = 692, SGY = 896, SH = 440, SXF = 868, DT = 708, SEAT = 784;
const SUBJ: Look = { hair: 'short', top: 'tee', tone: 0.3, legs: 0.8 };
const SITP: Pose = { ...SIT, lean: -0.04, nod: 0.1, uaF: 0.35, faF: 1.5, uaB: 0.14, faB: 1.0 };
function rowY(i: number) { return 244 + i * 100; }
/* The face of the case is drawn lying back, as the top of a box seen from the front. */
const SK = 0.2;
function lie(c: Ctx) { c.transform(1, 0, -SK, 1, SK * 656, 0); }
/** A plain wooden chair from the side. `dir` is the way it faces. */
function chair(c: Ctx, hx: number, dir: number) {
  const bx = hx - dir * 46, fx = hx + dir * 50;
  c.strokeStyle = C('ink'); c.lineCap = 'round';
  c.lineWidth = 4; L(c, bx + dir * 4, SEAT, bx - dir * 2, SGY); L(c, fx - dir * 6, SEAT, fx - dir * 2, SGY);
  c.lineWidth = 2; L(c, bx + dir * 2, SEAT + 62, fx - dir * 4, SEAT + 62);
  c.lineWidth = 5; L(c, bx, SEAT, bx - dir * 16, SEAT - 156);
  c.lineWidth = 7; L(c, bx - dir * 2, SEAT, fx, SEAT);
  c.lineCap = 'butt';
}
function poly0(c: Ctx) {
  const INK = C('ink'), SHEET = C('sheet');
  /* the floor */
  c.strokeStyle = INK; c.lineWidth = 2.5; L(c, 4, SGY, 992, SGY);
  c.lineWidth = lw(c, 1); c.beginPath(); for (let x = 12; x < 992; x += 14) { c.moveTo(x, SGY); c.lineTo(x - 8, SGY + 10); } c.stroke();
  /* the examiner's chair, with nobody in it */
  chair(c, 66, 1);
  /* the desk: a slab on a pedestal of drawers and one leg */
  const ped = new Path2D(); ped.rect(126, DT + 16, 182, SGY - DT - 28); put(c, ped, SHEET, INK, 2.2);
  hatch(c, ped, [126, DT + 16, 308, SGY - 12], { ang: 1.57, gap: 5, tone: ramp(126, 0, 308, 0, 0.15, 0.85) });
  hatch(c, ped, [126, DT + 16, 308, DT + 34], { ang: 0, gap: 3, tone: () => 0.9 });
  c.fillStyle = INK; c.fillRect(132, SGY - 12, 14, 12); c.fillRect(288, SGY - 12, 14, 12);
  [DT + 30, DT + 100].forEach((y) => { const d = new Path2D(); d.rect(138, y, 158, 62); put(c, d, SHEET, INK, 1.8); hatch(c, d, [138, y, 296, y + 62], { ang: 0, gap: 6, w: 0.9, tone: ramp(0, y, 0, y + 62, 0.1, 0.6) }); c.beginPath(); c.arc(217, y + 31, 6, 0, TAU); c.fillStyle = SHEET; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); });
  const leg = new Path2D(); leg.moveTo(696, DT + 16); leg.lineTo(718, DT + 16); leg.lineTo(713, SGY); leg.lineTo(701, SGY); leg.closePath(); put(c, leg, SHEET, INK, 2);
  hatch(c, leg, [696, DT + 16, 718, SGY], { ang: 1.57, gap: 4, tone: ramp(696, 0, 718, 0, 0.1, 0.9) });
  c.strokeStyle = INK; c.lineWidth = 3; L(c, 308, SGY - 46, 703, SGY - 46);
  const slab = new Path2D(); slab.rect(104, DT, 704, 16); put(c, slab, SHEET, INK, 2.4);
  hatch(c, slab, [96, DT, 808, DT + 16], { ang: 0, gap: 4, w: 0.9, tone: (x, y) => (y > DT + 7 ? 0.7 : 0) });
  /* the instrument: its case on the desk, the face of it turned up to be read */
  const front = new Path2D(); front.rect(120, 656, 620, DT - 656); put(c, front, SHEET, INK, 2.4);
  hatch(c, front, [120, 656, 740, DT], { ang: 1.57, gap: 4.5, tone: ramp(0, 656, 0, DT, 0.3, 0.95) });
  [210, 650].forEach((x) => { const l = new Path2D(); l.rect(x - 15, 664, 30, 24); put(c, l, SHEET, INK, 1.8); c.strokeStyle = INK; c.lineWidth = 2; L(c, x - 15, 676, x + 15, 676); });
  c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.moveTo(390, 672); c.lineTo(390, 690); c.lineTo(470, 690); c.lineTo(470, 672); c.stroke();
  c.save(); lie(c);
  const face = new Path2D(); face.rect(120, 180, 620, 476); put(c, face, mix('sheet', 'ink', 0.1), INK, 2.6);
  [[132, 192], [728, 192], [132, 644], [728, 644]].forEach((p) => { c.beginPath(); c.arc(p[0], p[1], 4.5, 0, TAU); c.fillStyle = SHEET; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.5; c.stroke(); L(c, p[0] - 3, p[1] - 3, p[0] + 3, p[1] + 3); });
  /* the chart drive: paper off its roll, sprocket holes down both edges */
  paper(c, 162, 196, 488, 400, 25);
  c.fillStyle = C('bg'); for (let x = 176; x < 644; x += 24) { c.fillRect(x, 201, 8, 6); c.fillRect(x, 585, 8, 6); }
  const roll = new Path2D(); roll.rect(138, 190, 26, 412); put(c, roll, SHEET, INK, 2);
  hatch(c, roll, [138, 190, 164, 602], { ang: 1.57, gap: 3.5, tone: ramp(138, 0, 164, 0, 1, 0.1) });
  c.fillStyle = INK; c.fillRect(144, 184, 14, 6); c.fillRect(144, 602, 14, 6);
  /* the pen box the four arms pivot in */
  const pb = new Path2D(); pb.rect(668, 196, 50, 400); put(c, pb, SHEET, INK, 2.4);
  hatch(c, pb, [668, 196, 718, 596], { ang: 0.9, gap: 5, tone: () => 0.55 });
  /* the controls under the paper: three knobs, a switch, the cuff's pressure dial */
  [196, 262, 328].forEach((x, i) => {
    c.beginPath(); c.arc(x, 626, 17, 0, TAU); c.fillStyle = SHEET; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.2; c.stroke();
    c.beginPath(); c.arc(x, 626, 10, 0, TAU); c.lineWidth = 1.4; c.stroke();
    const a = -2.2 + i * 0.9; c.lineWidth = 3; L(c, x, 626, x + 15 * Math.cos(a), 626 + 15 * Math.sin(a));
    c.lineWidth = lw(c, 1); c.beginPath(); for (let k = 0; k < 7; k++) { const q = Math.PI * (1 + k / 6); c.moveTo(x + 20 * Math.cos(q), 626 + 20 * Math.sin(q)); c.lineTo(x + 24 * Math.cos(q), 626 + 24 * Math.sin(q)); } c.stroke();
  });
  const sw = new Path2D(); sw.rect(392, 614, 44, 24); put(c, sw, SHEET, INK, 1.8); c.strokeStyle = INK; c.lineWidth = 5; c.lineCap = 'round'; L(c, 414, 626, 426, 612); c.lineCap = 'butt';
  c.beginPath(); c.arc(600, 626, 22, 0, TAU); c.fillStyle = SHEET; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.4; c.stroke();
  c.lineWidth = lw(c, 1.2); c.beginPath(); for (let k = 0; k <= 10; k++) { const q = 2.4 + (k / 10) * 4.6; c.moveTo(600 + 15 * Math.cos(q), 626 + 15 * Math.sin(q)); c.lineTo(600 + 20 * Math.cos(q), 626 + 20 * Math.sin(q)); } c.stroke();
  c.strokeStyle = C('acc'); c.lineWidth = 2.4; L(c, 600, 626, 600 + 16 * Math.cos(5.3), 626 + 16 * Math.sin(5.3)); c.fillStyle = INK; c.beginPath(); c.arc(600, 626, 3.5, 0, TAU); c.fill();
  /* the four ports on the side of the case */
  c.fillStyle = INK; for (let i = 0; i < 4; i++) c.fillRect(740, rowY(i) - 6, 10, 12);
  LAB.forEach((s, i) => tx(c, s, 174, rowY(i) + 7, 20, C('soft'), { w: 700 }));
  c.restore();
  /* the one being read, in the chair at the end of the desk */
  chair(c, SXF + 4, -1);
  figure(c, SXF, SGY, SH, SITP, SUBJ, { detail: true, flip: true });
  const j = joints(SXF, SGY, SH, SITP, SUBJ, true);
  /* what is strapped to them: two pneumograph tubes round the chest, the cuff, the finger plates */
  const band = (u: number, w: number) => { const a: Pt = [j.hip[0] + (j.sh[0] - j.hip[0]) * u, j.hip[1] + (j.sh[1] - j.hip[1]) * u]; tube(c, [[a[0] - w, a[1] - 4], [a[0], a[1] + 3], [a[0] + w, a[1] + 4]], 12, 12, { fill: C('bg'), wd: 1.8, rings: 3, a: 1, per: 6 }); return a; };
  const ch = band(0.76, SH * 0.082), be = band(0.4, SH * 0.086);
  const cuff: Pt = [j.sh[0] + (j.elF[0] - j.sh[0]) * 0.52, j.sh[1] + (j.elF[1] - j.sh[1]) * 0.52];
  c.save(); c.translate(cuff[0], cuff[1]); c.rotate(SITP.uaF); c.fillStyle = C('bg'); c.fillRect(-17, -19, 34, 38); c.strokeStyle = INK; c.lineWidth = 2.2; c.strokeRect(-17, -19, 34, 38); c.lineWidth = lw(c, 1.1); L(c, -17, -7, 17, -7); L(c, -17, 5, 17, 5); c.fillStyle = INK; c.fillRect(-17, 9, 8, 6); c.restore();
  const fp: Pt = [j.haF[0] - 8, j.haF[1] - 2];
  c.fillStyle = C('bg'); c.strokeStyle = INK; c.lineWidth = 1.8;
  [[-12, -9], [-16, 1]].forEach((d) => { c.fillRect(fp[0] + d[0], fp[1] + d[1], 14, 7); c.strokeRect(fp[0] + d[0], fp[1] + d[1], 14, 7); });
  /* the hoses and the wire, over the desk and up to the ports */
  c.strokeStyle = INK; c.lineWidth = lw(c, 2.4); c.lineCap = 'round';
  const hose = (a: Pt, i: number, sag: number) => { const y = rowY(i); c.beginPath(); c.moveTo(a[0], a[1]); const px = 750 + SK * (656 - y); c.bezierCurveTo(a[0] - 34, DT - 4 - sag, px + 44 - i * 4, y + 150, px, y); c.stroke(); };
  hose([ch[0] - SH * 0.082, ch[1] - 4], 0, 30); hose([be[0] - SH * 0.086, be[1] - 4], 1, 18); hose([fp[0] - 16, fp[1] - 2], 2, 6); hose([cuff[0] - 17, cuff[1] + 6], 3, 40);
}

const CASES = [['GAINESVILLE, FL · 2020', 'bike rides past a house', 'burglar', 'exercise'], ['DETROIT · 2020', 'a face match', 'shoplifter', 'the wrong man'], ['NETHERLANDS · 20,000+ FAMILIES', 'a missing signature', 'fraud', 'paperwork']];
const BEATS = ['AN ACCURATE DATA POINT', 'A MISSING BECAUSE', 'A CONFIDENT STORY', 'A REAL PENALTY'];

export function because(c: Ctx, s: Scene, t: number) {
  const p1 = s.only(1, 3), k2 = s.at(2), k3 = s.at(3), p2 = s.only(4), p3 = s.only(5, 6), k6 = s.at(6), p4 = s.only(7);
  if (p1 > 0.01) {
    const px = 60 + 880 * 0.58, py = 610 - 74 * 5, hi = still ? 1 : Math.floor(t * 0.8) % 5;
    c.save(); c.globalAlpha = p1;
    layer(c, 'bec.chart', 'c', [36, 146, 928, 508], chart);
    c.strokeStyle = C('acc'); c.lineWidth = 3; c.beginPath(); c.arc(px, py, 16 + 8 * Math.abs(Math.sin(still ? 0.6 : t * 2)), 0, TAU); c.stroke();
    tx(c, 'BPM', 876, 192, 22, C('soft')); tx(c, '21:47', px, 638, 22, C('soft'), { a: 'center' });
    if (k2 > 0.01) {
      for (let i = 0; i < 5; i++) {
        const [vx, vy] = VAT[i], on = i === hi;
        c.save(); c.globalAlpha = p1 * k2 * (on ? 1 : 0.5); c.translate(vx, vy);
        layer(c, 'bec.v' + i, 'v', [-2, -2, VW + 4, VH + 4], (g) => { box(g, 0, 0, VW, VH, 5); g.fillStyle = C('sheet'); g.fill(); VIG[i](g); box(g, 0, 0, VW, VH, 5); g.strokeStyle = C('ink'); g.lineWidth = 2; g.stroke(); });
        if (on) { box(c, -3, -3, VW + 6, VH + 6, 7); c.strokeStyle = C('acc'); c.lineWidth = 3; c.stroke(); }
        tx(c, WHY[i], VW / 2, VH + 24, 21, on ? C('acc') : C('ink'), { w: 700, a: 'center' });
        c.restore();
        if (on) { c.save(); c.globalAlpha = p1 * k2; c.strokeStyle = C('acc'); c.lineWidth = 2; L(c, vx + VW + 3, vy + 30, px - 22, py + 8); c.restore(); }
      }
    }
    tx(c, 'WHAT', 60, 726, 26, C('soft'), { w: 700 });
    tx(c, k3 > 0.5 ? '124.0372' : '124', 60, 858, 128, C('acc'), { f: DISP, w: 800 });
    if (k3 > 0.01) { c.globalAlpha = p1 * k3; tx(c, 'exact to four decimals', 64, 900, 22, C('soft')); c.globalAlpha = p1; }
    tx(c, 'WHY', 620, 726, 26, C('soft'), { w: 700 });
    c.strokeStyle = C('ink'); c.lineWidth = 3; c.setLineDash([10, 8]); c.strokeRect(620, 750, 320, 112); c.setLineDash([]);
    if (still || (t * 1.5) % 1 < 0.5) { c.fillStyle = C('ink'); c.fillRect(640, 776, 20, 60); }
    c.restore();
  }
  if (p2 > 0.01) {
    const ph = still ? 0 : t * 0.5;
    c.save(); c.globalAlpha = p2;
    layer(c, 'bec.poly', 'q', [0, 166, 1000, 746], poly0);
    c.save(); lie(c);
    for (let i = 0; i < 4; i++) {
      const by = rowY(i), f = (x: number) => { const u = x / 150 + ph, ar = 0.9 + 2.1 * gs((x / 740 + ph * 0.2) % 1, 0.55, 0.08); return by - (i < 2 ? 20 * Math.sin(u * 3 + i) * ar : i === 2 ? 13 * Math.sin(u * 1.3) * ar + 7 * Math.sin(u * 5) : 24 * ecg(u * 1.6) * ar); };
      c.strokeStyle = C('ink'); c.lineWidth = 3; c.lineJoin = 'round'; c.beginPath();
      for (let x = 264; x <= PEN; x += 3) { const y = f(x); if (x === 264) c.moveTo(x, y); else c.lineTo(x, y); }
      c.stroke();
      /* the pen: an arm from its pivot in the box to the wet point on the paper */
      const y = f(PEN);
      c.strokeStyle = C('ink'); c.lineWidth = 3.5; L(c, PIV + 16, by - (y - by) * 0.2, PEN + 4, y); c.beginPath(); c.arc(PIV, by, 7, 0, TAU); c.fillStyle = C('ink'); c.fill(); c.fillRect(PIV + 10, by - (y - by) * 0.2 - 5, 12, 10);
      c.beginPath(); c.arc(PEN, y, 5.5, 0, TAU); c.fillStyle = C('acc'); c.fill();
    }
    c.restore();
    tx(c, 'what it measures: arousal', 60, 956, 28, C('ink'), { w: 700 });
    stamp(c, 'DECEPTION INDICATED', 460, 400, 60, -0.1, C('acc'), ease(sub(s.k[4], 0.3, 1)));
    c.restore();
  }
  if (p3 > 0.01) {
    for (let i = 0; i < 3; i++) {
      const a = i === 0 ? 1 : i === 1 ? ease(sub(s.k[5], 0.35, 1)) : k6;
      if (a <= 0.01) continue;
      const cy = 130 + i * 240;
      c.save(); c.globalAlpha = p3 * a; c.translate(0, (1 - a) * 30);
      box(c, 60, cy, 880, 196, 6); c.fillStyle = C('sheet'); c.fill(); c.strokeStyle = C('ink', 0.6); c.lineWidth = 2; c.stroke();
      tx(c, CASES[i][0], 84, cy + 50, 30, C('ink'), { w: 700 });
      tx(c, 'DATA', 84, cy + 100, 20, C('soft'), { w: 700 }); tx(c, 'STORY', 480, cy + 100, 20, C('soft'), { w: 700 }); tx(c, 'TRUTH', 700, cy + 100, 20, C('soft'), { w: 700 });
      tx(c, CASES[i][1], 84, cy + 146, 24, C('ink')); tx(c, CASES[i][2], 480, cy + 146, 24, C('acc'), { w: 700 }); tx(c, CASES[i][3], 700, cy + 146, 24, C('ok'), { w: 700 });
      c.restore();
    }
  }
  if (p4 > 0.01) {
    for (let i = 0; i < 4; i++) {
      const a = ease(sub(s.k[7], i * 0.18, 0.45 + i * 0.18)), yy = 90 + i * 215;
      c.save(); c.globalAlpha = p4 * a;
      box(c, 110, yy, 780, 140, 6);
      if (i === 3) { c.fillStyle = C('acc'); c.fill(); }
      else { c.fillStyle = C('sheet'); c.fill(); c.strokeStyle = C('ink'); c.lineWidth = 3; if (i === 1) c.setLineDash([12, 9]); c.stroke(); c.setLineDash([]); }
      tx(c, String(i + 1), 140, yy + 94, 66, i === 3 ? C('bg') : C('acc'), { f: DISP, w: 800 });
      tx(c, BEATS[i], 200, yy + 92, 58, i === 3 ? C('bg') : C('ink'), { f: DISP, w: 800 });
      if (i < 3) { c.strokeStyle = C('ink'); c.lineWidth = 3; L(c, 500, yy + 150, 500, yy + 200); c.beginPath(); c.moveTo(488, yy + 188); c.lineTo(500, yy + 202); c.lineTo(512, yy + 188); c.stroke(); }
      c.restore();
    }
  }
  if (parts.charged) parts.charged(c, s, t);
}
