/**
 * VII, the missing because. A heart-rate chart with one spike and five
 * things that could have caused it, each drawn: fear, a first kiss, grief,
 * coffee, the stairs. Then the polygraph: someone in a chair with a cuff,
 * two chest tubes and finger plates, four pens on moving paper. Then the
 * three cases and the four beats. `parts.charged` is hung by its own file.
 */
import { C, DISP, L, TAU, bpm, box, ecg, ease, gs, hatch, layer, lw, paper, put, ramp, spl, stamp, still, sub, tube, tx } from './pen';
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
const LAB = ['BREATH', 'BREATH', 'SWEAT', 'PULSE'], PEN = 668, SGY = 690, SH = 330, SXF = 868;
const SUBJ: Look = { hair: 'short', top: 'tee', tone: 0.3, legs: 0.8 };
const SITP: Pose = { ...SIT, lean: -0.06, uaF: 0.22, faF: 1.3, uaB: 0.16, faB: 1.2 };
function rowY(i: number) { return 236 + i * 96; }
function poly0(c: Ctx) {
  /* the strip of paper off its roll, sprocket holes down both edges */
  paper(c, 60, 176, 640, 410, 24);
  c.fillStyle = C('bg'); for (let x = 74; x < 696; x += 24) { c.fillRect(x, 182, 8, 6); c.fillRect(x, 574, 8, 6); }
  const roll = new Path2D(); roll.rect(34, 170, 26, 422); put(c, roll, C('sheet'), C('ink'), 2);
  hatch(c, roll, [34, 170, 60, 592], { ang: 1.57, gap: 3.5, tone: ramp(34, 0, 60, 0, 1, 0.1) });
  /* the pen box the four arms pivot in */
  const pb = new Path2D(); pb.rect(724, 190, 46, 386); put(c, pb, C('sheet'), C('ink'), 2.4);
  hatch(c, pb, [724, 190, 770, 576], { ang: 0.9, gap: 5, tone: () => 0.55 });
  /* the chair */
  c.strokeStyle = C('ink'); c.lineWidth = 5; const hx = SXF + 4, sy = SGY - SH * 0.3 + 12;
  L(c, hx - 62, sy, hx + 44, sy); L(c, hx + 40, sy, hx + 52, SGY - SH * 0.72); c.lineWidth = 3.5; L(c, hx - 54, sy, hx - 58, SGY); L(c, hx + 40, sy, hx + 46, SGY);
  c.lineWidth = 2; L(c, 740, SGY, 960, SGY);
  c.lineWidth = lw(c, 1); c.beginPath(); for (let x = 746; x < 960; x += 14) { c.moveTo(x, SGY); c.lineTo(x - 8, SGY + 10); } c.stroke();
  /* the one being read, and what is strapped to them */
  figure(c, SXF, SGY, SH, SITP, SUBJ, { detail: true, flip: true });
  const j = joints(SXF, SGY, SH, SITP, SUBJ, true), INK = C('ink');
  const band = (u: number, w: number) => { const a: Pt = [j.hip[0] + (j.sh[0] - j.hip[0]) * u, j.hip[1] + (j.sh[1] - j.hip[1]) * u]; tube(c, [[a[0] - w, a[1] - 3], [a[0], a[1] + 2], [a[0] + w, a[1] + 3]], 9, 9, { fill: C('bg'), wd: 1.6, rings: 3, a: 1, per: 6 }); return a; };
  const ch = band(0.74, SH * 0.082), be = band(0.36, SH * 0.086);
  const cuff: Pt = [(j.sh[0] + j.elF[0]) / 2, (j.sh[1] + j.elF[1]) / 2];
  c.save(); c.translate(cuff[0], cuff[1]); c.rotate(-SITP.uaF); c.fillStyle = C('bg'); c.fillRect(-13, -15, 26, 30); c.strokeStyle = INK; c.lineWidth = 2; c.strokeRect(-13, -15, 26, 30); c.lineWidth = lw(c, 1); L(c, -13, -5, 13, -5); L(c, -13, 5, 13, 5); c.restore();
  c.fillStyle = C('bg'); c.fillRect(j.haF[0] - 12, j.haF[1] - 5, 12, 10); c.strokeRect(j.haF[0] - 12, j.haF[1] - 5, 12, 10);
  /* the hoses and the wire back to the pens */
  c.strokeStyle = INK; c.lineWidth = lw(c, 2);
  const hose = (a: Pt, i: number) => { const y = rowY(i); c.beginPath(); c.moveTo(a[0], a[1]); c.bezierCurveTo(a[0] - 40, a[1] - 10, 810, y + 30, 770, y); c.stroke(); };
  hose([ch[0] - SH * 0.082, ch[1] - 3], 0); hose([be[0] - SH * 0.086, be[1] - 3], 1); hose([j.haF[0] - 12, j.haF[1]], 2); hose([cuff[0] - 13, cuff[1]], 3);
  LAB.forEach((s, i) => tx(c, s, 76, rowY(i) + 8, 22, C('soft'), { w: 700 }));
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
    layer(c, 'bec.poly', 'p', [30, 166, 934, 540], poly0);
    for (let i = 0; i < 4; i++) {
      const by = rowY(i), f = (x: number) => { const u = x / 150 + ph, ar = 1 + 2.2 * gs((x / 740 + ph * 0.2) % 1, 0.55, 0.08); return by - (i < 2 ? 20 * Math.sin(u * 3 + i) * ar : i === 2 ? 13 * Math.sin(u * 1.3) * ar + 7 * Math.sin(u * 5) : 24 * ecg(u * 1.6) * ar); };
      c.strokeStyle = C('ink'); c.lineWidth = 3; c.lineJoin = 'round'; c.beginPath();
      for (let x = 190; x <= PEN; x += 3) { const y = f(x); if (x === 190) c.moveTo(x, y); else c.lineTo(x, y); }
      c.stroke();
      /* the pen: an arm from its pivot in the box to the wet point on the paper */
      const y = f(PEN);
      c.strokeStyle = C('ink'); c.lineWidth = 3.5; L(c, 746, by, PEN + 4, y); c.beginPath(); c.arc(746, by, 6, 0, TAU); c.fillStyle = C('ink'); c.fill();
      c.beginPath(); c.arc(PEN, y, 5.5, 0, TAU); c.fillStyle = C('acc'); c.fill();
    }
    tx(c, 'what it measures: arousal', 60, 756, 28, C('ink'), { w: 700 });
    stamp(c, 'DECEPTION INDICATED', 400, 400, 70, -0.1, C('acc'), ease(sub(s.k[4], 0.3, 1)));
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
