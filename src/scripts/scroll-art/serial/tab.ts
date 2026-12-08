/**
 * VI, the method. The punch card as printed, and under it the machine that
 * read it in 1890: a pin press worked by a clerk, a board of dial counters,
 * and the sorting box whose lid springs open for the card just read. Each
 * field punched in the card above sends cards down to one more bin.
 */
import { C, DISP, L, MONO, TAU, clamp01, ease, hash, hatch, layer, lerp, lw, put, ramp, still, sub, tx } from './pen';
import type { Ctx, Pt, Scene } from './pen';
import { figure, joints } from './people';
import type { Look, Pose } from './people';

const X = 50, Y = 190, W = 900, H = 400, CARD = '#e8dcc0', CI = '42,37,32';
const CW = 20.4, X0 = 83.1, Y0 = Y + 92, RH = 28.5;
const BLOCKS: [number, number, string][] = [[0, 9, 'SURNAME'], [11, 17, 'CENSUS'], [19, 25, 'BODY'], [27, 33, 'PRINT'], [35, 41, 'NUMBER']];

function cardPath(c: Ctx, o: number) { c.beginPath(); c.moveTo(X + 44 + o, Y - o); c.lineTo(X + W + o, Y - o); c.lineTo(X + W + o, Y + H - o); c.lineTo(X + o, Y + H - o); c.lineTo(X + o, Y + 44 - o); c.closePath(); }

/** The card as it comes from the printer: the rows of numerals, a printed rule, nothing punched. */
function blank(c: Ctx) {
  /* the shadow it throws on the page, hatched */
  hatch(c, null, [X + 6, Y + H, X + W + 14, Y + H + 14], { ang: 0.5, gap: 4, a: 0.5, tone: () => 0.6 });
  hatch(c, null, [X + W, Y + 10, X + W + 14, Y + H + 14], { ang: 0.5, gap: 4, a: 0.5, tone: () => 0.6 });
  cardPath(c, 0); c.fillStyle = CARD; c.fill(); c.strokeStyle = 'rgba(' + CI + ',.75)'; c.lineWidth = 2; c.stroke();
  c.strokeStyle = 'rgba(' + CI + ',.3)'; c.lineWidth = lw(c, 1); c.strokeRect(X + 14, Y + 58, W - 28, H - 94);
  c.font = '400 16px ' + MONO; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(' + CI + ',.36)';
  for (let j = 0; j < 10; j++) for (let i = 0; i < 42; i++) c.fillText(String(j), X0 + i * CW, Y0 + j * RH);
}

/* ---------- the machine ---------- */
const GY = 985, DT = 836, HX = 352, HY = 812, CLERK: Look = { hair: 'bun', top: 'robe', tone: 0.72, legs: 0.85, hairTone: 0.85 };
const PX = 392, PY = 632, DC = 8, DR = 4, DS = 39;
const SX = 748, SY = 872, BW = 41;

function dialAt(i: number): Pt { return [PX + 24 + (i % DC) * DS, PY + 26 + Math.floor(i / DC) * DS]; }

function works(c: Ctx) {
  const INK = C('ink');
  /* the floor */
  c.strokeStyle = INK; c.lineWidth = 2; L(c, 40, GY, 960, GY);
  c.lineWidth = lw(c, 1); c.beginPath(); for (let x = 46; x < 960; x += 14) { c.moveTo(x, GY); c.lineTo(x - 8, GY + 10); } c.stroke();
  /* the desk: top, apron with a drawer, two turned legs */
  const leg = (x: number) => { const p = new Path2D(`M${x - 9} ${DT + 52} L${x + 9} ${DT + 52} L${x + 6} ${GY - 40} L${x + 9} ${GY - 30} L${x + 4} ${GY} L${x - 4} ${GY} L${x - 9} ${GY - 30} L${x - 6} ${GY - 40} Z`); put(c, p, C('sheet'), INK, 2); hatch(c, p, [x - 9, DT + 52, x + 9, GY], { ang: 1.4, gap: 4, tone: ramp(x - 9, 0, x + 9, 0, 0.1, 1) }); };
  leg(228); leg(694);
  const apron = new Path2D(); apron.rect(212, DT + 12, 498, 40); put(c, apron, C('sheet'), INK, 2);
  hatch(c, apron, [212, DT + 12, 710, DT + 52], { ang: 0, gap: 5, a: 0.55, tone: (x, y) => 0.25 + 0.6 * ((y - DT - 12) / 40) });
  c.strokeStyle = INK; c.lineWidth = lw(c, 1.5); c.strokeRect(400, DT + 19, 150, 26); c.beginPath(); c.arc(475, DT + 32, 4, 0, TAU); c.stroke();
  const top = new Path2D(); top.rect(200, DT, 522, 12); put(c, top, C('sheet'), INK, 2.4);
  /* the counter board on its two posts, a moulding round it */
  c.fillStyle = C('sheet'); c.strokeStyle = INK; c.lineWidth = 2;
  [PX + 18, PX + DC * DS - 10].forEach((x) => { c.fillRect(x, PY + DR * DS + 8, 10, DT - PY - DR * DS - 8); c.strokeRect(x, PY + DR * DS + 8, 10, DT - PY - DR * DS - 8); });
  const bw = DC * DS + 9, bh = DR * DS + 12, board = new Path2D(); board.rect(PX, PY, bw, bh);
  put(c, board, C('sheet'), INK, 2.6);
  hatch(c, board, [PX, PY, PX + bw, PY + bh], { ang: 0.8, gap: 5, a: 0.5, tone: (x, y) => 0.3 + 0.5 * ((x - PX) / bw) * ((y - PY) / bh) + 0.2 });
  c.lineWidth = lw(c, 1.2); c.strokeRect(PX + 5, PY + 5, bw - 10, bh - 10);
  for (let i = 0; i < DC * DR; i++) {
    const [x, y] = dialAt(i);
    c.beginPath(); c.arc(x, y, 16, 0, TAU); c.fillStyle = C('sheet'); c.fill(); c.strokeStyle = INK; c.lineWidth = lw(c, 1.6); c.stroke();
    c.lineWidth = lw(c, 1); c.beginPath();
    for (let k = 0; k < 10; k++) { const a = (k / 10) * TAU; c.moveTo(x + 12 * Math.cos(a), y + 12 * Math.sin(a)); c.lineTo(x + 15.5 * Math.cos(a), y + 15.5 * Math.sin(a)); }
    c.stroke();
  }
  /* the press: a bed of cups on the desk, the post the pin box hinges on */
  const bed = new Path2D(); bed.rect(226, DT - 14, 132, 14); put(c, bed, C('sheet'), INK, 2);
  hatch(c, bed, [226, DT - 14, 358, DT], { ang: 1.57, gap: 5.5, a: 0.7, tone: () => 0.6 });
  const post = new Path2D(`M${HX - 6} ${DT} L${HX - 6} ${HY - 8} L${HX + 12} ${HY - 8} L${HX + 12} ${DT} Z`); put(c, post, C('sheet'), INK, 2);
  hatch(c, post, [HX - 6, HY - 8, HX + 12, DT], { ang: 0.8, gap: 4, tone: () => 0.7 });
  /* the wires: press to board, board to sorting box */
  c.strokeStyle = INK; c.lineWidth = lw(c, 1.6);
  c.beginPath(); c.moveTo(HX + 12, DT - 6); c.bezierCurveTo(HX + 34, DT - 4, PX - 16, PY + 150, PX, PY + 120); c.stroke();
  c.beginPath(); c.moveTo(PX + bw, PY + 120); c.bezierCurveTo(PX + bw + 60, PY + 130, SX + 70, SY - 120, SX + 110, SY + 14); c.stroke();
  /* the sorting box: five bins seen from the front, their fronts cut away */
  const sb = new Path2D(); sb.rect(SX, SY, BW * 5 + 10, GY - SY); put(c, sb, C('sheet'), INK, 2.6);
  hatch(c, sb, [SX, SY, SX + BW * 5 + 10, GY], { ang: 1.0, gap: 5, a: 0.5, tone: () => 0.5 });
  for (let b = 0; b < 5; b++) {
    const bx = SX + 7 + b * BW;
    c.fillStyle = C('bg'); c.fillRect(bx, SY + 12, BW - 4, GY - SY - 20); c.strokeStyle = INK; c.lineWidth = lw(c, 1.4); c.strokeRect(bx, SY + 12, BW - 4, GY - SY - 20);
    tx(c, String(b + 1), bx + (BW - 4) / 2, GY + 30, 16, C('soft'), { a: 'center' });
  }
}

/** Two bones from a shoulder to a hand: the angles the figure wants. */
function reach(S: Pt, T: Pt, ua: number, fa: number) {
  const dx = T[0] - S[0], dy = T[1] - S[1], d = Math.min(Math.hypot(dx, dy), (ua + fa) * 0.995), base = Math.atan2(dx, dy);
  const A = base - Math.acos(clamp01((ua * ua + d * d - fa * fa) / (2 * ua * d)));
  const el: Pt = [S[0] + Math.sin(A) * ua, S[1] + Math.cos(A) * ua];
  return [A, Math.atan2(T[0] - el[0], T[1] - el[1])];
}
const CH = 300, CX = 126;
function clerkPose(op: number): Pose {
  const base: Pose = { lean: 0.1, nod: 0.12, thF: 0.05, shF: 0, thB: -0.06, shB: -0.05, uaF: 0, faF: 0, uaB: -0.1, faB: 0.3 };
  const S = joints(CX, GY, CH, base, CLERK).sh, T: Pt = [HX - 172 * Math.cos(op), HY - 172 * Math.sin(op)];
  const [a, b] = reach(S, T, CH * 0.165, CH * 0.145);
  base.uaF = a; base.faF = b; return base;
}

/** One card on its way: a small card seen at a slant, two holes in it. */
function flying(c: Ctx, x: number, y: number, rot: number, a = 1) {
  c.save(); c.translate(x, y); c.rotate(rot); c.globalAlpha *= a;
  c.beginPath(); c.moveTo(-22, -9); c.lineTo(26, -9); c.lineTo(26, 9); c.lineTo(-26, 9); c.lineTo(-26, -5); c.closePath();
  c.fillStyle = CARD; c.fill(); c.strokeStyle = 'rgba(' + CI + ',.9)'; c.lineWidth = lw(c, 1.4); c.stroke();
  c.fillStyle = 'rgba(' + CI + ',.85)'; c.fillRect(-12, -4, 4, 7); c.fillRect(6, -2, 4, 7); c.fillRect(15, -5, 4, 7);
  c.restore();
}

function machine(c: Ctx, t: number, bins: number) {
  layer(c, 'tab.works', 'w', [30, 610, 950, 420], works);
  const per = 1.7, n = Math.floor(t / per), u = still ? 0.62 : t / per - n, live = bins > 0;
  /* the pin box: down on the card, held, up again */
  const op = !live ? 0.34 : still ? 0.12 : 0.34 * (u < 0.22 ? 1 - ease(u / 0.22) : u < 0.38 ? 0 : u < 0.6 ? ease((u - 0.38) / 0.22) : 1);
  const q = Math.round(op / 0.085), oq = q * 0.085;
  layer(c, 'tab.clerk' + q, 'c', [60, 660, 190, 330], (g) => { figure(g, CX, GY, CH, clerkPose(oq), CLERK, { detail: true }); });
  c.save(); c.translate(HX, HY); c.rotate(oq);
  const pb = new Path2D(); pb.rect(-124, -14, 124, 24); put(c, pb, C('sheet'), C('ink'), 2.2);
  hatch(c, pb, [-124, -14, 0, 10], { ang: 0.9, gap: 4.5, a: 0.7, tone: (x) => 0.35 + 0.5 * (-x / 124) });
  c.strokeStyle = C('ink'); c.lineWidth = lw(c, 1.3); c.beginPath(); for (let i = 0; i < 14; i++) { c.moveTo(-116 + i * 8, 10); c.lineTo(-116 + i * 8, 17); } c.stroke();
  c.lineWidth = 4; L(c, -124, -4, -166, -4); c.beginPath(); c.arc(-172, -4, 7, 0, TAU); c.fillStyle = C('ink'); c.fill();
  c.restore();
  c.beginPath(); c.arc(HX, HY, 5, 0, TAU); c.fillStyle = C('ink'); c.fill();
  /* the hands of the counters: each card read moves a few of them on a tenth */
  c.strokeStyle = C('ink'); c.lineWidth = lw(c, 2); c.beginPath();
  const cards = live && !still ? n : 3;
  for (let i = 0; i < DC * DR; i++) {
    const [x, y] = dialAt(i), turns = Math.floor((cards * (1 + (i % 5))) / 3 + hash(i) * 10), tick = live && !still && (n * 7 + i * 3) % 8 < 3 && u > 0.22 && u < 0.38 ? ease((u - 0.22) / 0.16) : 0;
    const a = ((turns + tick) / 10) * TAU - Math.PI / 2;
    c.moveTo(x, y); c.lineTo(x + 11 * Math.cos(a), y + 11 * Math.sin(a));
  }
  c.stroke();
  /* the bins: what has dropped so far, the lid of the one now open, and the card on its way */
  for (let b = 0; b < 5; b++) {
    const bx = SX + 7 + b * BW, on = b < bins, cur = live && (still ? b === bins - 1 : n % bins === b);
    const stack = on ? Math.min(12, 2 + (still ? 5 : Math.floor(n / bins) % 11)) : 0;
    c.strokeStyle = 'rgba(' + CI + ',1)'; c.fillStyle = CARD;
    for (let k = 0; k < stack; k++) { c.fillRect(bx + 3, GY - 12 - k * 6, BW - 10, 4.5); c.lineWidth = lw(c, 0.8); c.strokeRect(bx + 3, GY - 12 - k * 6, BW - 10, 4.5); }
    const lid = cur ? (still ? 1 : u < 0.3 ? 0 : u < 0.45 ? ease((u - 0.3) / 0.15) : u < 0.95 ? 1 : 1 - (u - 0.95) / 0.05) : 0;
    c.strokeStyle = C('ink'); c.lineWidth = 3.5; L(c, bx + BW - 4, SY + 6, bx + BW - 4 - (BW - 6) * Math.cos(lid * 1.25), SY + 6 - (BW - 6) * Math.sin(lid * 1.25));
    if (cur) {
      const v = still ? 0.8 : sub(u, 0.42, 0.98);
      if (v > 0 && v < 1) {
        /* out of the press, along the desk under the board, off the end and into the open bin */
        const tx0 = bx + (BW - 4) / 2, s1 = clamp01(v / 0.55), s2 = clamp01((v - 0.55) / 0.45);
        const x = s2 <= 0 ? lerp(300, 716, ease(s1)) : lerp(716, tx0, s2), y = s2 <= 0 ? DT - 12 : lerp(DT - 12, SY + 26, s2 * s2) - 30 * Math.sin(s2 * Math.PI) * (1 - s2);
        flying(c, x, y, s2 <= 0 ? -0.05 : 0.2 + s2 * 1.2, v > 0.92 ? (1 - v) / 0.08 : 1);
      }
    }
  }
  /* the card lying in the press */
  if (live) { c.fillStyle = CARD; c.fillRect(236, DT - 19, 104, 5); c.strokeStyle = 'rgba(' + CI + ',1)'; c.lineWidth = lw(c, 1); c.strokeRect(236, DT - 19, 104, 5); }
}

export function tab(c: Ctx, s: Scene, t: number) {
  const k3 = s.at(3), k4 = s.at(4);
  /* the deck behind */
  if (k3 > 0.01) for (let i = 5; i >= 1; i--) {
    const a = ease(sub(s.k[3], (5 - i) * 0.1, 0.5 + (5 - i) * 0.1));
    c.globalAlpha = a; cardPath(c, i * 7); c.fillStyle = CARD; c.fill(); c.strokeStyle = 'rgba(' + CI + ',.6)'; c.lineWidth = 1.5; c.stroke();
  }
  c.globalAlpha = 1;
  layer(c, 'tab.card', 'c', [X - 4, Y - 4, W + 24, H + 24], blank);
  let bins = 0;
  for (let b = 0; b < 5; b++) {
    const a = b < 4 ? ease(sub(s.k[2], b * 0.2, 0.4 + b * 0.2)) : k4;
    if (a <= 0.01) continue;
    if (a > 0.5) bins = b + 1;
    const bl = BLOCKS[b], bx = X0 + bl[0] * CW - 10;
    c.globalAlpha = a;
    tx(c, bl[2], bx, Y + 40, 18, 'rgba(' + CI + ',.94)', { w: 700 });
    c.strokeStyle = 'rgba(' + CI + ',.75)'; c.lineWidth = 1.5; L(c, bx, Y + 48, X0 + bl[1] * CW + 10, Y + 48);
    for (let i = bl[0]; i <= bl[1]; i++) {
      if (a <= ((i - bl[0]) / (bl[1] - bl[0] + 1)) * 0.8) continue;
      const hx = X0 + i * CW - 6, hy = Y0 + Math.floor(hash(i * 7 + 2) * 10) * RH - 11;
      /* a hole: the page shows through, the far edge of the card's thickness catching the light */
      c.fillStyle = C('bg'); c.fillRect(hx, hy, 12, 22);
      c.strokeStyle = 'rgba(' + CI + ',.85)'; c.lineWidth = lw(c, 1.2); c.strokeRect(hx, hy, 12, 22);
      c.fillStyle = 'rgba(' + CI + ',.3)'; c.fillRect(hx, hy, 12, 3); c.fillRect(hx, hy, 2.5, 22);
    }
  }
  c.globalAlpha = 1 - k3;
  if (k3 < 0.99) tx(c, 'ONE CARD PER PERSON', 50, 132, 82, C('ink'), { f: DISP, w: 800 });
  if (k3 > 0.01) {
    c.globalAlpha = k3;
    tx(c, '1890', 50, 104, 92, C('ink'), { f: DISP, w: 800 }); tx(c, 'U.S. census', 54, 136, 22, C('soft'));
    tx(c, '1933 · 1939', 950, 104, 92, C('acc'), { f: DISP, w: 800, a: 'right' }); tx(c, 'German censuses', 946, 136, 22, C('soft'), { a: 'right' });
  }
  c.globalAlpha = 1;
  if (k4 > 0.01) {
    const lg = 'FOR SOCIAL SECURITY PURPOSES · NOT FOR IDENTIFICATION';
    c.save(); c.globalAlpha = k4;
    c.font = '700 21px ' + MONO; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = 'rgba(' + CI + ',.95)'; c.fillText(lg, 84, Y + H - 18);
    const wl = c.measureText(lg).width, nf = c.measureText('FOR SOCIAL SECURITY PURPOSES · ').width;
    c.strokeStyle = C('acc'); c.lineWidth = 4; L(c, 84 + nf, Y + H - 25, 84 + nf + (wl - nf) * ease(sub(s.k[4], 0.45, 1)), Y + H - 25);
    c.restore();
  }
  /* the machine under it, standing back when the legend is read */
  c.save(); c.globalAlpha = 1 - 0.86 * k4; machine(c, t, bins); c.restore();
  if (k4 > 0.01) {
    c.save(); c.globalAlpha = k4;
    tx(c, '1946–1972', 50, 800, 118, C('acc'), { f: DISP, w: 800 });
    tx(c, 'printed on the card for 26 years', 54, 842, 22, C('soft'));
    c.restore();
  }
}
