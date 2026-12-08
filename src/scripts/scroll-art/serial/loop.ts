/**
 * VI, the loop. Four pieces of apparatus on one conduit: a gauge that
 * senses, a balance that compares the reading with a standard, a hopper
 * that pays out, a lever that is pressed. The reading goes round, faster
 * at each step. Then the loop tightens round a person wired to the gauge,
 * and a door marked CARE stands open on the way in.
 */
import { C, DISP, L, MONO, TAU, ecg, gs, hatch, layer, lerp, lw, put, ramp, ball, still, tx } from './pen';
import type { Ctx, Scene } from './pen';
import { CAST, STAND, figure } from './people';

const NAMES = ['SENSE', 'COMPARE', 'REWARD', 'BEHAVE'], WORDS = ['SCRIP', 'STOPWATCH', 'LEVER', 'POINTS', 'DONGLE'];
const BX: [number, number, number, number] = [-98, -98, 200, 184];

/* ---------- the four stations, each drawn round its own centre ---------- */
function gauge(c: Ctx) {
  const INK = C('ink'), rim = new Path2D(); rim.arc(0, -6, 58, 0, TAU);
  /* the stem down into the conduit */
  c.fillStyle = C('sheet'); c.fillRect(-9, 40, 18, 30); c.strokeStyle = INK; c.lineWidth = 2; c.strokeRect(-9, 40, 18, 30);
  put(c, rim, C('sheet'), INK, 3);
  hatch(c, rim, [-58, -64, 58, 52], { ang: -0.7, gap: 4, bow: 0.6, tone: (x, y) => (Math.hypot(x, y + 6) > 49 ? ball(0, -6, 58)(x, y) : 0) });
  c.beginPath(); c.arc(0, -6, 49, 0, TAU); c.lineWidth = lw(c, 1.6); c.stroke();
  c.lineWidth = lw(c, 1.3); c.beginPath();
  for (let i = 0; i <= 20; i++) { const a = Math.PI * 0.8 + (i / 20) * Math.PI * 1.4, r0 = i % 5 ? 41 : 36; c.moveTo(r0 * Math.cos(a), -6 + r0 * Math.sin(a)); c.lineTo(46 * Math.cos(a), -6 + 46 * Math.sin(a)); }
  c.stroke();
}
function balance(c: Ctx) {
  const INK = C('ink');
  cast(c, -62, 70, 66);
  const base = new Path2D('M-46 62 L46 62 L38 48 L-38 48 Z'); put(c, base, C('sheet'), INK, 2.4); hatch(c, base, [-46, 48, 46, 62], { ang: 0.9, gap: 4, tone: () => 0.7 });
  const post = new Path2D('M-6 48 L-4 -44 L4 -44 L6 48 Z'); put(c, post, C('sheet'), INK, 2.2); hatch(c, post, [-6, -44, 6, 48], { ang: 1.5, gap: 3.5, tone: ramp(-6, 0, 6, 0, 0, 1) });
  c.beginPath(); c.arc(0, -48, 7, 0, TAU); c.fillStyle = C('sheet'); c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
  /* the scale the pointer swings over */
  c.lineWidth = lw(c, 1.2); c.beginPath(); c.arc(0, -48, 62, Math.PI * 0.42, Math.PI * 0.58); c.stroke();
  c.beginPath(); for (let i = -3; i <= 3; i++) { const a = Math.PI / 2 + i * 0.08; c.moveTo(58 * Math.cos(a), -48 + 58 * Math.sin(a)); c.lineTo(64 * Math.cos(a), -48 + 64 * Math.sin(a)); } c.stroke();
}
/** The shadow a piece of apparatus throws on what it stands on. */
function cast(c: Ctx, x0: number, x1: number, y: number) {
  const sh = new Path2D(); sh.ellipse((x0 + x1) / 2, y, (x1 - x0) / 2, 6, 0, 0, TAU);
  hatch(c, sh, [x0, y - 6, x1, y + 6], { ang: 0, gap: 2.6, tone: (x) => 1 - Math.abs(x - (x0 + x1) / 2) / ((x1 - x0) * 0.56) });
}
function rivets(c: Ctx, pts: number[][], r = 2.4) {
  c.fillStyle = C('sheet'); c.strokeStyle = C('ink'); c.lineWidth = lw(c, 1.2);
  pts.forEach((p) => { c.beginPath(); c.arc(p[0], p[1], r, 0, TAU); c.fill(); c.stroke(); });
}
/* the hopper: a riveted bin on a stand, a slide gate at its throat, a chute down to the tray */
const CH0 = [4, 22], CH1 = [52, 48];
function hopper(c: Ctx) {
  const INK = C('ink'), SHEET = C('sheet');
  cast(c, -70, 92, 76);
  /* the stand */
  c.strokeStyle = INK; c.lineWidth = 4; L(c, -42, -36, -52, 70); L(c, 42, -36, 50, 70);
  c.lineWidth = 2; L(c, -47, 30, 47, 30); L(c, -44, -8, 20, 30);
  const foot = new Path2D(); foot.rect(-62, 68, 124, 7); put(c, foot, SHEET, INK, 2); hatch(c, foot, [-62, 68, 62, 75], { ang: 0, gap: 2.5, tone: () => 0.8 });
  /* the heap standing over the rim */
  c.strokeStyle = INK; c.lineWidth = lw(c, 1.3); c.fillStyle = SHEET;
  [[-30, -73], [-14, -75], [2, -74], [18, -75], [32, -73], [-20, -79], [-4, -80], [12, -80], [24, -78]].forEach((p) => { c.beginPath(); c.ellipse(p[0], p[1], 9, 4.5, 0, 0, TAU); c.fill(); c.stroke(); });
  /* the bin */
  const fun = new Path2D('M-58 -66 L58 -66 L17 -4 L17 14 L-17 14 L-17 -4 Z'); put(c, fun, SHEET, INK, 2.6);
  hatch(c, fun, [-58, -66, 58, 14], { ang: 1.1, gap: 4, tone: ramp(-44, 0, 58, 0, 0.05, 1) });
  hatch(c, fun, [-58, -66, 58, 14], { ang: -0.5, gap: 5, w: 0.9, tone: ramp(10, 0, 58, 0, 0, 0.9) });
  c.strokeStyle = INK; c.lineWidth = lw(c, 1.4); L(c, -38, -36, 38, -36); L(c, -17, -4, 17, -4);
  const rim = new Path2D(); rim.rect(-63, -72, 126, 9); put(c, rim, SHEET, INK, 2.2); hatch(c, rim, [-63, -72, 63, -63], { ang: 0, gap: 2.6, tone: (x, y) => (y > -67 ? 0.8 : 0) });
  rivets(c, [-52, -36, -20, -4, 12, 28, 44].map((x) => [x, -58 + Math.abs(x) * 0]).concat([[-30, -30], [-12, -30], [8, -30], [26, -30]]));
  /* the slide gate, with its pull */
  const gate = new Path2D(); gate.rect(-24, 12, 62, 7); put(c, gate, SHEET, INK, 1.8); hatch(c, gate, [-24, 12, 38, 19], { ang: 0, gap: 2.4, tone: () => 0.7 });
  c.beginPath(); c.arc(43, 15.5, 5.5, 0, TAU); c.fillStyle = SHEET; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
  /* the chute: a trough seen from the side, a lip on its far edge */
  const chute = new Path2D(`M${CH0[0] - 16} ${CH0[1] + 2} L${CH1[0] + 4} ${CH1[1] + 10} L${CH1[0] + 10} ${CH1[1] + 2} L${CH0[0] - 4} ${CH0[1] - 9} Z`); put(c, chute, SHEET, INK, 2.2);
  hatch(c, chute, [-12, 12, 64, 60], { ang: 0.52, gap: 3, tone: ramp(0, 14, 20, 50, 0.2, 0.95) });
  /* the tray it pays into */
  const tray = new Path2D('M28 56 L92 56 L84 74 L36 74 Z'); put(c, tray, SHEET, INK, 2.4); hatch(c, tray, [28, 56, 92, 74], { ang: 0.9, gap: 3.5, tone: ramp(28, 0, 92, 0, 0.2, 1) });
  c.strokeStyle = INK; c.lineWidth = 3; L(c, 24, 56, 96, 56);
}
/* the lever: a handle on its pivot in a bracket, a link from its tail to a counter with numbered wheels */
const PV = [34, 4];
function leverBox(c: Ctx) {
  const INK = C('ink'), SHEET = C('sheet');
  cast(c, -90, 84, 70);
  const base = new Path2D(); base.rect(-84, 46, 160, 18); put(c, base, SHEET, INK, 2.4);
  hatch(c, base, [-84, 46, 76, 64], { ang: 0, gap: 3, tone: (x, y) => (y > 52 ? 0.85 : 0.25) });
  rivets(c, [[-76, 52], [68, 52]]);
  /* the bracket the pin sits in */
  const br = new Path2D(`M${PV[0] - 24} 46 L${PV[0] - 8} ${PV[1] - 8} L${PV[0] + 8} ${PV[1] - 8} L${PV[0] + 24} 46 Z`); put(c, br, SHEET, INK, 2.4);
  hatch(c, br, [PV[0] - 24, PV[1] - 8, PV[0] + 24, 46], { ang: 1.2, gap: 3.5, tone: ramp(PV[0] - 20, 0, PV[0] + 24, 0, 0.05, 1) });
  const win = new Path2D(`M${PV[0] - 9} 38 L${PV[0] - 3} 20 L${PV[0] + 3} 20 L${PV[0] + 9} 38 Z`); put(c, win, C('bg'), INK, 1.4);
  /* the stop the handle comes back to */
  c.fillStyle = INK; c.fillRect(PV[0] + 26, 30, 8, 16);
  /* the counter: a case, a window, four wheels */
  const cs = new Path2D(); cs.roundRect(-82, 2, 82, 44, 4); put(c, cs, SHEET, INK, 2.4);
  hatch(c, cs, [-82, 2, 0, 46], { ang: 0.9, gap: 4, tone: ramp(-82, 2, 0, 46, 0.1, 0.95) });
  const wn = new Path2D(); wn.rect(-76, 10, 68, 28); put(c, wn, SHEET, INK, 1.8);
  hatch(c, wn, [-76, 10, -8, 38], { ang: 0, gap: 2.2, w: 0.9, tone: (x, y) => { const v = Math.abs(y - 24) / 14; return v > 0.62 ? v : 0; } });
  c.strokeStyle = INK; c.lineWidth = lw(c, 1.4); for (let k = 1; k < 4; k++) L(c, -76 + k * 17, 10, -76 + k * 17, 38);
  rivets(c, [[-79, 5], [-3, 5], [-79, 43], [-3, 43]], 1.8);
  /* the crank on the side of the counter the link drives */
  c.beginPath(); c.arc(4, 24, 6, 0, TAU); c.fillStyle = SHEET; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
}
const STN = [gauge, balance, hopper, leverBox];

/** The moving part of each station; `g` is 1 as the reading passes. */
function moving(c: Ctx, i: number, g: number, t: number, n = 47) {
  const INK = C('ink');
  if (i === 0) {
    const a = Math.PI * 0.85 + (0.25 + 0.6 * g) * Math.PI * 1.3;
    c.strokeStyle = C('acc'); c.lineWidth = 3.5; L(c, -8 * Math.cos(a), -6 - 8 * Math.sin(a), 40 * Math.cos(a), -6 + 40 * Math.sin(a));
    c.beginPath(); c.arc(0, -6, 5, 0, TAU); c.fillStyle = INK; c.fill();
  } else if (i === 1) {
    const tilt = 0.22 - 0.44 * g;
    c.save(); c.translate(0, -48); c.rotate(tilt);
    c.strokeStyle = INK; c.lineWidth = 4; L(c, -64, 0, 64, 0); c.lineWidth = lw(c, 1.6); L(c, 0, 0, 0, 60);
    c.restore();
    [-1, 1].forEach((sd) => {
      const px = sd * 64 * Math.cos(tilt), py = -48 + sd * 64 * Math.sin(tilt);
      c.strokeStyle = INK; c.lineWidth = lw(c, 1.3); L(c, px, py, px - 16, py + 44); L(c, px, py, px + 16, py + 44);
      c.beginPath(); c.moveTo(px - 20, py + 44); c.quadraticCurveTo(px, py + 58, px + 20, py + 44); c.closePath(); c.fillStyle = C('sheet'); c.fill(); c.lineWidth = 2; c.stroke();
      if (sd < 0) { c.fillStyle = INK; c.fillRect(px - 9, py + 30, 18, 14); c.fillRect(px - 4, py + 25, 8, 6); }
      else { c.beginPath(); c.arc(px, py + 36, 8, 0, TAU); c.fillStyle = C('acc'); c.fill(); }
    });
  } else if (i === 2) {
    const m = 3, tok = (x: number, y: number) => { c.beginPath(); c.ellipse(x, y, 8, 4.2, 0.2, 0, TAU); c.fillStyle = C('sheet'); c.fill(); c.strokeStyle = INK; c.lineWidth = lw(c, 1.5); c.stroke(); };
    /* what has been paid out, lying in the tray */
    [[46, 51], [62, 50], [76, 51], [54, 46], [69, 45]].forEach((p) => tok(p[0], p[1]));
    for (let k = 0; k < m; k++) {
      const u = still ? 0.25 + k * 0.3 : (t * 1.1 + k / m) % 1;
      if (g < 0.08 && !still) continue;
      const al = still ? 1 : Math.min(1, g * 2), v = u * u;
      c.globalAlpha *= al; tok(CH0[0] - 2 + (CH1[0] - CH0[0] + 8) * v, CH0[1] - 4 + (CH1[1] - CH0[1] - 6) * v); c.globalAlpha /= al;
    }
  } else {
    const a = -0.6 + 0.66 * g, tail: [number, number] = [PV[0] - 22 * Math.sin(a + Math.PI), PV[1] + 22 * Math.cos(a)];
    /* the link from the tail of the handle to the counter's crank */
    const cr: [number, number] = [4 - 5 * Math.cos(g * 1.4), 24 + 5 * Math.sin(g * 1.4)];
    c.strokeStyle = INK; c.lineWidth = 2.6; L(c, tail[0], tail[1], cr[0], cr[1]);
    c.fillStyle = INK; c.beginPath(); c.arc(cr[0], cr[1], 2.6, 0, TAU); c.fill(); c.beginPath(); c.arc(tail[0], tail[1], 3, 0, TAU); c.fill();
    c.save(); c.translate(PV[0], PV[1]); c.rotate(a);
    c.strokeStyle = INK; c.lineCap = 'round'; c.lineWidth = 7; L(c, 0, 22, 0, -76); c.lineWidth = 2; c.strokeStyle = C('sheet'); L(c, 0, 10, 0, -60); c.lineCap = 'butt';
    c.beginPath(); c.arc(0, -84, 12, 0, TAU); c.fillStyle = INK; c.fill(); c.beginPath(); c.arc(-4, -88, 3, 0, TAU); c.fillStyle = C('sheet'); c.fill();
    c.restore();
    c.beginPath(); c.arc(PV[0], PV[1], 5.5, 0, TAU); c.fillStyle = C('sheet'); c.fill(); c.strokeStyle = INK; c.lineWidth = 2.2; c.stroke();
    /* the count on the wheels */
    const digs = String(10000 + (n % 10000)).slice(1);
    for (let k = 0; k < 4; k++) tx(c, digs[k], -67.5 + k * 17, 31, 20, INK, { a: 'center', w: 700 });
  }
}

/** The door the loop comes in through: frame, lintel plate, the leaf standing open, dark inside. */
function door(c: Ctx) {
  const INK = C('ink'), ACC = C('acc');
  const open = new Path2D(); open.rect(-44, -84, 88, 168);
  put(c, open, C('bg'), null); hatch(c, open, [-44, -84, 44, 84], { ang: 0.8, gap: 4, tone: (x, y) => 0.5 + 0.5 * (-y / 84), a: 0.9 });
  hatch(c, open, [-44, -84, 44, 84], { ang: -0.8, gap: 5, tone: (x, y) => 0.2 + 0.6 * (-y / 84), a: 0.7 });
  c.strokeStyle = INK; c.lineWidth = 7; c.lineJoin = 'miter'; c.strokeRect(-48, -88, 96, 174);
  c.lineWidth = 3; L(c, -66, 88, 66, 88); L(c, -58, 96, 58, 96);
  /* the leaf, hinged on the left and swung toward us */
  const leaf = new Path2D('M-44 -84 L-2 -66 L-2 104 L-44 84 Z'); put(c, leaf, C('sheet'), INK, 2.6);
  [[-36, -66, -10, -55, -10, 0, -36, -6], [-36, 8, -10, 14, -10, 86, -36, 74]].forEach((p) => { const q = new Path2D(`M${p[0]} ${p[1]} L${p[2]} ${p[3]} L${p[4]} ${p[5]} L${p[6]} ${p[7]} Z`); put(c, q, null, INK, 1.5); hatch(c, q, [-36, -66, -10, 86], { ang: 1.2, gap: 4, tone: () => 0.5, a: 0.6 }); });
  c.beginPath(); c.arc(-9, 8, 4.5, 0, TAU); c.fillStyle = ACC; c.fill();
  /* the plate over the lintel */
  c.fillStyle = C('bg'); c.fillRect(-62, -146, 124, 46); c.strokeStyle = ACC; c.lineWidth = 3; c.strokeRect(-62, -146, 124, 46);
  tx(c, 'CARE', 0, -108, 44, ACC, { f: DISP, w: 800, a: 'center' });
}

function ground(c: Ctx) {
  const sh = new Path2D(); sh.ellipse(0, 0, 70, 9, 0, 0, TAU);
  hatch(c, sh, [-70, -9, 70, 9], { ang: 0, gap: 3, tone: (x) => 0.9 - Math.abs(x) / 90 });
}

export function loop(c: Ctx, s: Scene, t: number) {
  const k2 = s.at(2), k3 = s.at(3), k4 = s.at(4), cx = 500, cy = 500, R = lerp(300, 240, k3), st = s as unknown as { lt?: number; ph?: number };
  const dt = t - (st.lt == null ? t : st.lt); st.lt = t; st.ph = (st.ph || 0) + dt * (0.6 + 0.5 * k2 + 1.1 * k3);
  const ph = still ? -1 : st.ph;
  /* the conduit: two rules and the way round marked on it */
  c.strokeStyle = C('ink'); c.lineWidth = lw(c, 2); c.beginPath(); c.arc(cx, cy, R + 8, 0, TAU); c.stroke(); c.beginPath(); c.arc(cx, cy, R - 8, 0, TAU); c.stroke();
  c.lineWidth = lw(c, 1.6); c.beginPath();
  for (let i = 0; i < 24; i++) { if (i % 6 === 0 || i % 6 === 1 || i % 6 === 5) continue; const a = (i / 24) * TAU - Math.PI / 2, x = cx + R * Math.cos(a), y = cy + R * Math.sin(a), tx0 = -Math.sin(a), ty0 = Math.cos(a), nx = Math.cos(a), ny = Math.sin(a); c.moveTo(x - tx0 * 5 + nx * 5, y - ty0 * 5 + ny * 5); c.lineTo(x + tx0 * 4, y + ty0 * 4); c.lineTo(x - tx0 * 5 - nx * 5, y - ty0 * 5 - ny * 5); }
  c.stroke();
  /* the reading, going round */
  for (let i = 0; i < 14; i++) { const a = ph - i * 0.06; c.fillStyle = C('acc', (1 - i / 14) * 0.9); c.beginPath(); c.arc(cx + R * Math.cos(a), cy + R * Math.sin(a), 10 - i * 0.55, 0, TAU); c.fill(); }
  /* the door, behind the stations */
  if (k4 > 0.01) {
    const da = -Math.PI * 0.75, dx = cx + R * Math.cos(da), dy = cy + R * Math.sin(da);
    c.save(); c.globalAlpha = k4; c.translate(dx - 14, dy - 6);
    layer(c, 'loop.door', 'd', [-72, -152, 144, 260], door);
    c.restore();
    c.save(); c.globalAlpha = k4; tx(c, 'pensions · retirement · fraud · elder care', cx, 96, 22, C('soft'), { a: 'center' }); c.restore();
  }
  for (let i = 0; i < 4; i++) {
    const na = -Math.PI / 2 + (i * Math.PI) / 2, nx = cx + R * Math.cos(na), ny = cy + R * Math.sin(na);
    let d = (ph - na) % TAU; if (d < 0) d += TAU; if (d > Math.PI) d -= TAU;
    const g = still ? (i === 0 ? 0.7 : 0.25) : gs(d, 0.2, 0.42);
    c.save(); c.translate(nx, ny);
    layer(c, 'loop.st' + i, 't', BX, STN[i]);
    moving(c, i, g, t, still ? 47 : 47 + Math.max(0, Math.floor((ph - Math.PI + 0.2) / TAU) + 1));
    /* its name, set outside the ring */
    c.font = '700 26px ' + MONO; const w = c.measureText(NAMES[i]).width + 24, lx = i === 1 ? 20 : i === 3 ? -20 : 0, ly = i === 0 ? -92 : i === 2 ? 100 : 98;
    c.fillStyle = C('bg'); c.fillRect(lx - w / 2, ly - 22, w, 34);
    tx(c, NAMES[i], lx, ly + 3, 26, C('ink'), { a: 'center', w: 700 });
    c.restore();
  }
  let x = 190; const hi = still ? -1 : Math.floor(t * 0.9) % 5;
  for (let i = 0; i < 5; i++) { tx(c, WORDS[i], x, 962, 26, i === hi ? C('acc') : C('soft'), { w: 700 }); x += c.measureText(WORDS[i]).width + 34; }
  if (k2 > 0.01 && k3 < 0.99) {
    c.save(); c.globalAlpha = k2 * (1 - k3);
    tx(c, 'SENSE.', cx, cy - 46, 66, C('ink'), { f: DISP, w: 800, a: 'center' });
    tx(c, 'COMPARE.', cx, cy + 20, 66, C('ink'), { f: DISP, w: 800, a: 'center' });
    tx(c, 'CORRECT.', cx, cy + 86, 66, C('acc'), { f: DISP, w: 800, a: 'center' });
    tx(c, 'WIENER, 1948', cx, cy + 128, 22, C('soft'), { a: 'center' });
    c.restore();
  }
  if (k3 > 0.01) {
    /* the person the loop closes round, a lead from the gauge to the chest */
    const gy = cy + 138, H = 262;
    c.save(); c.globalAlpha = k3;
    c.save(); c.translate(cx, gy + 2); layer(c, 'loop.gnd', 'g', [-72, -10, 144, 20], ground); c.restore();
    c.save(); c.translate(cx, gy); layer(c, 'loop.fig', 'f', [-80, -H - 14, 160, H + 34], (g) => { figure(g, 0, 0, H, STAND, CAST[0], { detail: true }); }); c.restore();
    const chx = cx + H * 0.03, chy = gy - H * 0.73, gyb = cy - R + 64;
    c.strokeStyle = C('acc'); c.lineWidth = 2.6; c.beginPath(); c.moveTo(cx, gyb); c.bezierCurveTo(cx + 60, gyb + 40, cx + 70, chy - 30, chx + 8, chy); c.stroke();
    c.fillStyle = C('acc'); c.beginPath(); c.arc(chx + 6, chy, 6 + 5 * ecg(still ? 0.37 : t * 1.2), 0, TAU); c.fill();
    c.restore();
  }
}
