/**
 * VIII, where the hope is. A gate between two sightings and the registry
 * that would name them. A histogram that bunches past the reward line. The
 * same four desks twice: once with one red thread run through every card,
 * once with four separate seals and nothing between them. A draft and a
 * date. A crowded room, everyone in it making noise.
 */
import { C, DISP, L, TAU, box, ease, gs, hash, hatch, layer, lerp, lw, paper, put, ramp, rf, spl, stamp, still, sub, tx } from './pen';
import type { Ctx, Pt, Scene } from './pen';
import { CAST, STAND, SIT, figure, walk } from './people';
import type { Look } from './people';

/* ---------- 1, 2: the gate ---------- */
function sighting(c: Ctx, x: number, y: number, label: string, ph: number) {
  box(c, x, y, 280, 150, 4); c.fillStyle = C('sheet'); c.fill(); c.strokeStyle = C('ink'); c.lineWidth = 2; c.stroke();
  tx(c, label, x + 16, y + 34, 22, C('ink'), { w: 700 });
  c.lineWidth = lw(c, 1.2); L(c, x + 12, y + 136, x + 268, y + 136);
  figure(c, x + 52, y + 136, 92, walk(ph, 0.9), CAST[6], { mono: C('ink') });
  c.strokeStyle = C('acc'); c.lineWidth = 3; c.lineJoin = 'round'; c.beginPath();
  for (let i = 0; i <= 150; i += 3) { const yy = y + 94 - 22 * rf((i / 150) * 1.6 + 0.3); if (!i) c.moveTo(x + 108, yy); else c.lineTo(x + 108 + i, yy); }
  c.stroke();
}
function gateStatic(c: Ctx) {
  sighting(c, 60, 140, 'SIGHTING A', 0.1); sighting(c, 60, 320, 'SIGHTING B', 0.62);
  /* the registry: a ledger, every line a name, one line waiting */
  const bk = new Path2D(); bk.rect(620, 140, 320, 560); put(c, bk, C('sheet'), C('ink'), 2.5);
  hatch(c, null, [940, 150, 952, 712], { ang: 0.5, gap: 4, tone: () => 0.6, a: 0.5 }); hatch(c, null, [630, 700, 952, 712], { ang: 0.5, gap: 4, tone: () => 0.6, a: 0.5 });
  c.strokeStyle = C('acc', 0.5); c.lineWidth = lw(c, 1.2); L(c, 736, 204, 736, 690);
  tx(c, 'REGISTRY', 644, 190, 28, C('ink'), { w: 700 });
  for (let i = 0; i < 8; i++) {
    const y = 230 + i * 56; c.strokeStyle = C('ink', 0.3); c.lineWidth = 1.5; L(c, 636, y + 40, 924, y + 40);
    if (i === 3) tx(c, 'NAME:', 644, y + 30, 24, C('acc'), { w: 700 });
    else {
      /* a hand's entry, not a bar */
      c.strokeStyle = C('ink', 0.8); c.lineWidth = lw(c, 1.6);
      [[644, 60 + hash(i) * 30], [750, 90 + hash(i + 9) * 70]].forEach((e, q) => { c.beginPath(); for (let u = 0; u <= e[1]; u += 3) { const yy = y + 22 + 6 * Math.sin(u * 0.55 + i + q * 2) * (0.5 + hash(Math.floor(u / 12) + i * 7 + q)); if (!u) c.moveTo(e[0] + u, yy); else c.lineTo(e[0] + u, yy); } c.stroke(); });
    }
  }
  /* the gate posts, with their caps */
  [250, 520].forEach((y) => { const p = new Path2D(); p.rect(474, y, 18, 70); put(c, p, C('sheet'), C('ink'), 2.2); hatch(c, p, [474, y, 492, y + 70], { ang: 1.57, gap: 3.5, tone: ramp(474, 0, 492, 0, 0, 1) }); c.fillStyle = C('ink'); c.fillRect(469, y === 250 ? y - 6 : y + 64, 28, 8); });
  tx(c, 'ENROLLMENT', 483, 228, 24, C('ink'), { a: 'center', w: 700 });
}

/* ---------- 4: the same four desks, wired two ways ---------- */
const SITES = ['BANK', 'CLINIC', 'STORE', 'EMPLOYER'], PROOFS = ['a81f', '5c0e', 'e7d2', '29b6'];
const STAFF: Look[] = [{ hair: 'short', top: 'jacket', tone: 0.8 }, { hair: 'bun', top: 'gown', tone: 0.08 }, { hair: 'curly', top: 'tee', tone: 0.4 }, { hair: 'bald', top: 'coat', tone: 0.65, beard: true, hairTone: 0.4 }];
const RY = (i: number) => 206 + i * 132;
function seal(c: Ctx, x: number, y: number, n: number, r: number) {
  const p = new Path2D();
  for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * TAU, rr = i % 2 ? r : r * 0.82; if (!i) p.moveTo(x + rr * Math.cos(a), y + rr * Math.sin(a)); else p.lineTo(x + rr * Math.cos(a), y + rr * Math.sin(a)); }
  p.closePath();
  /* two ribbon tails under the wax */
  [[-0.5, 1], [0.5, 1]].forEach((d) => { const q = new Path2D(`M${x + d[0] * 6 - 7} ${y + r * 0.5} L${x + d[0] * 22 - 8} ${y + r + 20} L${x + d[0] * 22} ${y + r + 13} L${x + d[0] * 22 + 8} ${y + r + 20} L${x + d[0] * 6 + 7} ${y + r * 0.5} Z`); put(c, q, C('sheet'), C('ok'), 1.6); });
  put(c, p, C('sheet'), C('ok'), 2.2);
  hatch(c, p, [x - r, y - r, x + r, y + r], { ang: 0.8, gap: 3.5, col: C('ok', 0.7), tone: (px, py) => 0.3 + 0.6 * ((px - x + py - y) / (2 * r) + 0.5) });
  c.beginPath(); c.arc(x, y, r * 0.52, 0, TAU); c.fillStyle = C('sheet'); c.fill(); c.strokeStyle = C('ok'); c.lineWidth = lw(c, 1.6); c.stroke();
  c.lineWidth = 3; c.beginPath(); c.moveTo(x - r * 0.26, y); c.lineTo(x - r * 0.06, y + r * 0.2); c.lineTo(x + r * 0.28, y - r * 0.2); c.stroke();
}
function desk(c: Ctx, x: number, i: number, sealed: boolean) {
  const y = RY(i), top = y + 66, INK = C('ink');
  /* whoever is behind the desk, from the chest up */
  c.save(); c.beginPath(); c.rect(x, y - 30, 110, 96); c.clip();
  figure(c, x + 44, top + 118, 208, { ...STAND, uaF: 0.3, faF: 1.2 }, STAFF[i], { detail: true });
  c.restore();
  /* what marks the desk for what it is */
  c.strokeStyle = INK; c.fillStyle = C('sheet'); c.lineWidth = 2;
  if (i === 0) { c.lineWidth = 2.5; for (let b = 0; b < 6; b++) L(c, x + 6 + b * 18, y - 22, x + 6 + b * 18, top); L(c, x, y - 22, x + 104, y - 22); }
  else if (i === 1) { c.fillRect(x + 84, y - 10, 30, 30); c.strokeRect(x + 84, y - 10, 30, 30); c.lineWidth = 5; L(c, x + 99, y - 3, x + 99, y + 13); L(c, x + 91, y + 5, x + 107, y + 5); }
  else if (i === 2) { const tl = new Path2D(`M${x + 84} ${top} L${x + 84} ${top - 22} L${x + 92} ${top - 40} L${x + 120} ${top - 40} L${x + 120} ${top} Z`); put(c, tl, C('sheet'), INK, 2); hatch(c, tl, [x + 84, top - 40, x + 120, top], { ang: 0.8, gap: 4, tone: () => 0.6 }); c.fillRect(x + 96, top - 54, 20, 12); c.strokeRect(x + 96, top - 54, 20, 12); }
  else { c.beginPath(); c.arc(x + 100, y + 8, 17, 0, TAU); c.fill(); c.stroke(); c.lineWidth = 2.5; L(c, x + 100, y + 8, x + 100, y - 4); L(c, x + 100, y + 8, x + 108, y + 12); }
  /* the desk */
  const front = new Path2D(); front.rect(x + 8, top + 8, 364, 36); put(c, front, C('sheet'), INK, 2);
  hatch(c, front, [x + 8, top + 8, x + 372, top + 44], { ang: 0, gap: 5, a: 0.5, tone: (px, py) => 0.3 + 0.5 * ((py - top - 8) / 36) });
  c.fillStyle = C('sheet'); c.fillRect(x, top, 380, 8); c.lineWidth = 2.2; c.strokeRect(x, top, 380, 8);
  c.font = '700 20px "Courier Prime","Courier New",Courier,monospace'; const w = c.measureText(SITES[i]).width;
  c.fillStyle = C('sheet'); c.fillRect(x + 20, top + 14, w + 16, 24); tx(c, SITES[i], x + 28, top + 33, 20, INK, { w: 700 });
  /* the record on it */
  const cx = x + 132, cy = y + 6;
  c.save(); c.translate(cx, cy); c.transform(1, 0, -0.12, 1, 0, 0);
  c.fillStyle = C('sheet'); c.fillRect(0, 0, 236, 54); c.strokeStyle = INK; c.lineWidth = 2; c.strokeRect(0, 0, 236, 54);
  if (sealed) tx(c, 'proof ' + PROOFS[i] + ' ✓', 12, 36, 23, C('ok'), { w: 700 });
  else { tx(c, 'ID 7F3A·91C2', 12, 36, 25, C('acc'), { w: 700 }); c.beginPath(); c.arc(216, 27, 7, 0, TAU); c.fillStyle = C('bg'); c.fill(); c.lineWidth = 2; c.stroke(); }
  c.restore();
  if (sealed) seal(c, x + 344, y + 22, [9, 12, 7, 10][i], 21);
}
/** Where the thread passes each card's eyelet. */
const EYE = (i: number): Pt => [60 + 132 + 216 - 0.12 * 27, RY(i) + 6 + 27];

/* ---------- 5: the draft and the date ---------- */
function window5(c: Ctx) {
  const pg = new Path2D(); pg.rect(60, 130, 400, 540);
  hatch(c, null, [460, 142, 472, 682], { ang: 0.5, gap: 4, tone: () => 0.6, a: 0.5 }); hatch(c, null, [72, 670, 472, 682], { ang: 0.5, gap: 4, tone: () => 0.6, a: 0.5 });
  put(c, pg, C('sheet'), C('ink'), 2.5);
  tx(c, '6G SENSING', 88, 190, 30, C('ink'), { w: 700 }); tx(c, 'privacy + security', 88, 226, 22, C('soft')); tx(c, 'study', 88, 254, 22, C('soft'));
  c.strokeStyle = C('ink', 0.45); c.lineWidth = lw(c, 1.5);
  for (let i = 0; i < 9; i++) { c.beginPath(); const n = 250 + hash(i + 40) * 90; for (let u = 0; u <= n; u += 3) { const yy = 306 + i * 36 + 4 * Math.sin(u * 0.6 + i) * (0.4 + hash(Math.floor(u / 14) + i * 5)); if (!u) c.moveTo(88 + u, yy); else c.lineTo(88 + u, yy); } c.stroke(); }
  /* a tear-off calendar on its two rings */
  const cal = new Path2D(); cal.rect(540, 130, 380, 250);
  hatch(c, null, [552, 380, 932, 392], { ang: 0.5, gap: 4, tone: () => 0.6, a: 0.5 }); hatch(c, null, [920, 142, 932, 392], { ang: 0.5, gap: 4, tone: () => 0.6, a: 0.5 });
  put(c, cal, C('sheet'), C('ink'), 2.5);
  c.fillStyle = C('ink'); c.fillRect(540, 130, 380, 56);
  [640, 820].forEach((x) => { c.strokeStyle = C('ink'); c.lineWidth = 5; c.beginPath(); c.arc(x, 130, 13, Math.PI * 0.9, Math.PI * 2.1); c.stroke(); });
  tx(c, 'FEBRUARY 2025', 730, 168, 26, C('bg'), { a: 'center', w: 700 }); tx(c, '2', 730, 356, 190, C('ink'), { f: DISP, w: 800, a: 'center' });
  c.strokeStyle = C('ink', 0.5); c.lineWidth = lw(c, 1.2); L(c, 540, 372, 920, 372); L(c, 540, 366, 920, 366);
}

/* ---------- 6: a crowded room ---------- */
const ROOM: Pt[] = [];
for (let i = 0; i < 16; i++) { const r = i % 3; const col = Math.floor(i / 3), n = r === 0 ? 6 : 5; ROOM.push([100 + ((col + 0.5 + (hash(i + 60) - 0.5) * 0.5) / n) * 800, [300, 452, 606][r], 124 + hash(i + 3) * 26]); }
function crowd(c: Ctx) {
  paper(c, 60, 130, 880, 500, 22);
  c.save(); c.beginPath(); c.rect(60, 130, 880, 500); c.clip();
  c.strokeStyle = C('ink', 0.5); c.lineWidth = lw(c, 1.2); [300, 452, 606].forEach((y) => L(c, 60, y, 940, y));
  ROOM.forEach((p, i) => {
    const sit = i % 5 === 2;
    if (sit) { c.strokeStyle = C('ink'); c.lineWidth = 3; L(c, p[0] - 26, p[1] - p[2] * 0.3 + 4, p[0] + 16, p[1] - p[2] * 0.3 + 4); L(c, p[0] - 22, p[1] - p[2] * 0.3 + 4, p[0] - 22, p[1]); L(c, p[0] + 12, p[1] - p[2] * 0.3 + 4, p[0] + 12, p[1]); }
    figure(c, p[0], p[1], p[2], sit ? SIT : i % 4 === 1 ? walk(hash(i) * 0.9, 0.8) : { ...STAND, uaF: 0.1 + 0.4 * hash(i + 5), faF: 0.3 + 1.2 * hash(i + 8) }, CAST[(i * 3) % 8], { flip: i % 2 === 1, detail: p[2] > 120 });
  });
  c.restore();
}

export function hope(c: Ctx, s: Scene, t: number) {
  const p1 = s.only(1, 2), k2 = s.at(2), p2 = s.only(3), p3 = s.only(4), p4 = s.only(5), p5 = s.only(6);
  if (p1 > 0.01) {
    const gy = 420;
    c.save(); c.globalAlpha = p1;
    layer(c, 'hope.gate', 'g', [50, 130, 910, 590], gateStatic);
    stamp(c, 'SAME BODY', 200, 560, 62, -0.06, C('acc'), 1);
    c.strokeStyle = C('acc'); c.lineWidth = 3; c.setLineDash([12, 9]); c.lineDashOffset = still ? 0 : -t * 30; L(c, 348, gy, 470, gy); c.setLineDash([]); c.lineDashOffset = 0;
    /* the gate itself, coming down between its posts */
    if (k2 > 0.01) {
      const h = 200 * k2;
      c.save(); c.beginPath(); c.rect(470, 320, 26, h); c.clip();
      c.strokeStyle = C('ok'); c.lineWidth = 4; for (let b = 0; b < 3; b++) L(c, 476 + b * 7, 320 + h - 200, 476 + b * 7, 320 + h);
      c.lineWidth = 3; for (let b = 0; b < 6; b++) L(c, 472, 320 + h - 16 - b * 36, 494, 320 + h - 16 - b * 36);
      c.restore();
    }
    c.globalAlpha = p1 * (1 - k2); tx(c, 'SAME BODY AS BEFORE.', 60, 880, 80, C('ink'), { f: DISP, w: 800 });
    c.globalAlpha = p1 * k2; tx(c, 'NO REGISTRY, NO NAME.', 60, 880, 80, C('ok'), { f: DISP, w: 800 });
    c.globalAlpha = p1; stamp(c, 'DECLINED', 483, 652, 56, 0.05, C('ok'), k2);
    c.restore();
  }
  if (p2 > 0.01) {
    const e3 = ease(sub(s.k[3], 0.4, 1)), nat: number[] = [], gam: number[] = [], tx0 = 80 + 19 * 28;
    let moved = 0;
    for (let i = 0; i < 30; i++) nat.push(380 * gs(i, 13, 6));
    for (let i = 0; i < 30; i++) { if (i >= 15 && i < 19) { gam.push(nat[i] * 0.55); moved += nat[i] * 0.45; } else gam.push(nat[i]); }
    gam[19] += moved * 0.7; gam[20] += moved * 0.3;
    c.save(); c.globalAlpha = p2;
    for (let i = 0; i < 30; i++) {
      const h = lerp(nat[i], gam[i], e3), hot = (i === 19 || i === 20) && e3 > 0.05, x = 80 + i * 28;
      /* a column of the count, ruled across like a tally */
      c.fillStyle = hot ? C('acc') : C('ink'); c.fillRect(x, 700 - h, 24, h);
      c.strokeStyle = C('bg', 0.5); c.lineWidth = lw(c, 1); c.beginPath(); for (let y = 700 - 12; y > 700 - h; y -= 12) { c.moveTo(x, y); c.lineTo(x + 24, y); } c.stroke();
    }
    c.strokeStyle = C('ink'); c.lineWidth = 3; L(c, 60, 700, 940, 700);
    c.strokeStyle = C('acc'); c.setLineDash([10, 8]); L(c, tx0 - 2, 150, tx0 - 2, 700); c.setLineDash([]);
    tx(c, 'REWARD STARTS HERE', tx0 + 10, 172, 24, C('acc'), { w: 700 });
    tx(c, 'the reading →', 80, 744, 22, C('soft'));
    c.globalAlpha = p2 * (1 - e3); tx(c, 'BEFORE THE REWARD', 60, 880, 74, C('ink'), { f: DISP, w: 800 });
    c.globalAlpha = p2 * e3; tx(c, 'NOW IT MEASURES THE GAME', 60, 880, 74, C('acc'), { f: DISP, w: 800 });
    c.restore();
  }
  if (p3 > 0.01) {
    const e4 = s.k[4];
    c.save(); c.globalAlpha = p3;
    tx(c, 'SERIALIZED', 60, 150, 76, C('acc'), { f: DISP, w: 800 }); tx(c, 'ATTESTED', 540, 150, 76, C('ok'), { f: DISP, w: 800 });
    for (let i = 0; i < 4; i++) {
      const a = ease(sub(e4, i * 0.15, 0.5 + i * 0.15)); if (a <= 0.01) continue;
      c.globalAlpha = p3 * a;
      layer(c, 'hope.dl' + i, 'l', [50, RY(i) - 36, 400, 150], (g) => desk(g, 60, i, false));
      layer(c, 'hope.dr' + i, 'r', [530, RY(i) - 36, 400, 150], (g) => desk(g, 540, i, true));
    }
    /* the one thread: in at the top, through the eyelet of every card, onto a spool */
    const th = ease(sub(e4, 0.6, 1));
    if (th > 0.01) {
      c.globalAlpha = p3;
      const pts: Pt[] = [[EYE(0)[0] + 30, 176]];
      for (let i = 0; i < 4; i++) { const e = EYE(i); pts.push([e[0] - 3, e[1] - 4], [e[0] + 4, e[1] + 6]); if (i < 3) pts.push([e[0] + 22 - (i % 2) * 40, e[1] + 68]); }
      pts.push([EYE(3)[0] + 14, 738]);
      c.save(); c.beginPath(); c.rect(0, 160, 1000, 176 - 160 + (760 - 176) * th); c.clip();
      c.strokeStyle = C('acc'); c.lineWidth = 3.2; c.lineJoin = 'round'; c.stroke(spl(pts, false));
      c.restore();
      if (th > 0.95) { const sx = EYE(3)[0] + 14; c.fillStyle = C('acc'); c.fillRect(sx - 14, 738, 28, 26); c.fillStyle = C('ink'); c.fillRect(sx - 19, 734, 38, 5); c.fillRect(sx - 19, 763, 38, 5); c.strokeStyle = C('bg', 0.6); c.lineWidth = lw(c, 1); for (let q = 0; q < 4; q++) L(c, sx - 14, 743 + q * 5, sx + 14, 745 + q * 5); }
    }
    c.globalAlpha = p3 * ease(sub(e4, 0.6, 1));
    tx(c, 'one thread through all of it', 60, 790, 22, C('acc'), { w: 700 }); tx(c, 'nothing to link', 540, 790, 22, C('ok'), { w: 700 });
    c.globalAlpha = p3; tx(c, 'A WIRING CHOICE', 60, 890, 80, C('ink'), { f: DISP, w: 800 });
    c.restore();
  }
  if (p4 > 0.01) {
    c.save(); c.globalAlpha = p4;
    layer(c, 'hope.win', 'w', [50, 110, 890, 580], window5);
    stamp(c, 'DRAFT', 260, 470, 120, -0.16, C('ok'), ease(sub(s.k[5], 0.2, 0.8)));
    tx(c, 'BANNED IN THE EU', 540, 444, 26, C('ink'), { w: 700 });
    tx(c, '× social scoring', 540, 490, 24, C('ok'), { w: 700 });
    tx(c, '× emotion recognition', 540, 528, 24, C('ok'), { w: 700 });
    tx(c, '  at work and school', 540, 566, 24, C('ok'), { w: 700 });
    tx(c, 'THE WINDOW IS OPEN', 60, 890, 80, C('ink'), { f: DISP, w: 800 });
    c.restore();
  }
  if (p5 > 0.01) {
    c.save(); c.globalAlpha = p5;
    layer(c, 'hope.room', 'r', [56, 126, 888, 508], crowd);
    c.save(); c.beginPath(); c.rect(60, 130, 880, 500); c.clip();
    ROOM.forEach((p, i) => {
      const y = p[1] - p[2] * 0.7;
      for (let j = 0; j < 3; j++) { const r = ((still ? 20 : t * 40) + j * 45 + i * 17) % 135; c.strokeStyle = C('acc', 0.5 * (1 - r / 135)); c.lineWidth = 2; c.beginPath(); c.arc(p[0], y, r, 0, TAU); c.stroke(); }
    });
    c.restore();
    tx(c, 'SIGNAL', 60, 704, 24, C('ink'), { w: 700 }); c.strokeStyle = C('ink'); c.lineWidth = 2; c.strokeRect(170, 684, 290, 26); c.fillStyle = C('ok'); c.fillRect(173, 687, 284 * 0.14, 20);
    tx(c, 'COST', 540, 704, 24, C('ink'), { w: 700 }); c.strokeRect(630, 684, 310, 26); c.fillStyle = C('acc'); c.fillRect(633, 687, 304 * 0.9, 20);
    tx(c, 'BODIES ARE NOISY', 60, 890, 80, C('ink'), { f: DISP, w: 800 });
    c.restore();
  }
}
