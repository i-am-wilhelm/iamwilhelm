/**
 * I. The signature. Three traces on ECG paper, each beside the thing it is
 * read off: the heart (whole plate first, then in its band), a walker in
 * chronophotograph whose joints leave the gait trace, and a body standing
 * in a radio wave with its shadow behind it. Then the three are sampled
 * into a barcode and a number, and the ladder of four levels comes down.
 */
import { C, TAU, box, clamp01, ease, ecg, gs, layer, lead, lerp, lw, paper, poly, rf, spl, still, stipple, sub, trace, tx } from './pen';
import type { Ctx, Pt, Scene } from './pen';
import { HEART, heart } from './heart';
import { CAST, STAND, figure, joints, walk } from './people';

/* the chronophotograph: twelve exposures, a sixth of a stride apart, on a plate that moves */
const M = { x0: 112, dx: 70, n: 12, h: 166, ground: 540, ph0: 0.05, dph: 1 / 6 };
type J = 'anF' | 'anB' | 'hip' | 'knF' | 'haF';
function joint(u: number, which: J): Pt {
  return joints(M.x0 + u * M.dx, M.ground, M.h, walk(M.ph0 + u * M.dph))[which];
}
function pathOf(which: J) {
  const pts: Pt[] = [];
  for (let u = -0.7; u <= M.n - 0.2; u += 0.05) pts.push(joint(u, which));
  return pts;
}

function bands(c: Ctx) {
  /* the walker */
  tx(c, 'GAIT · 1.8 Hz', 64, 340, 30, C('ink'), { w: 700 });
  tx(c, 'chronophotograph, 12 exposures', 936, 340, 20, C('soft'), { a: 'right' });
  c.strokeStyle = C('ink', 0.7); c.lineWidth = 2; c.beginPath(); c.moveTo(56, M.ground + 7); c.lineTo(944, M.ground + 7); c.stroke();
  c.lineWidth = lw(c, 1); c.beginPath(); for (let x = 60; x < 944; x += 13) { c.moveTo(x, M.ground + 7); c.lineTo(x - 7, M.ground + 15); } c.stroke();
  (['hip', 'knF', 'haF', 'anB'] as const).forEach((k) => {
    c.strokeStyle = C('ink', 0.55); c.lineWidth = lw(c, 1.3); c.setLineDash([2, 5]);
    c.stroke(poly(pathOf(k), false)); c.setLineDash([]);
  });
  const look = { hair: 'short' as const, top: 'jacket' as const, tone: 0.82, legs: 0.86 };
  for (let i = 0; i < M.n; i++) {
    const lastOne = i === M.n - 1;
    figure(c, M.x0 + i * M.dx, M.ground, M.h, walk(M.ph0 + i * M.dph), lastOne ? look : { hair: 'short', top: 'jacket', tone: 0.1, legs: 0.1, hairTone: 0.3 }, { a: lastOne ? 1 : 0.3 + 0.5 * (i / M.n), detail: lastOne });
  }
  /* Marey's marks: a point on each joint of every exposure */
  c.fillStyle = C('acc');
  for (let i = 0; i < M.n; i++) { const j = joints(M.x0 + i * M.dx, M.ground, M.h, walk(M.ph0 + i * M.dph)); [j.sh, j.elF, j.haF, j.hip, j.knF, j.anF].forEach((p) => { c.beginPath(); c.arc(p[0], p[1], 2.8, 0, TAU); c.fill(); }); }
  c.strokeStyle = C('acc'); c.lineWidth = 3.2; c.lineJoin = 'round'; c.stroke(poly(pathOf('anF'), false));

  /* the body in the radio wave */
  tx(c, 'RADIO SHADOW · 5 GHz', 64, 596, 30, C('ink'), { w: 700 });
  const ax = 96, ay = 688, fx = 318, fg = 756, fh = 124;
  c.save(); c.beginPath(); c.rect(60, 604, 560, 162); c.clip();
  const a0 = Math.atan2(fg - fh - ay, fx - ax) - 0.03, a1 = Math.atan2(fg - ay, fx - ax) + 0.02, rb = fx - ax - 10;
  for (let r = 34; r < 560; r += 20) {
    c.strokeStyle = C('ink', 0.62 * (1 - r / 700)); c.lineWidth = lw(c, 1.6);
    if (r < rb) { c.beginPath(); c.arc(ax, ay, r, -0.62, 0.62); c.stroke(); continue; }
    c.beginPath(); c.arc(ax, ay, r, -0.62, a0); c.stroke(); c.beginPath(); c.arc(ax, ay, r, a1, 0.62); c.stroke();
    /* inside the shadow the fronts are faint and bent, curling in from both edges */
    const bend = clamp01((r - rb) / 220);
    c.strokeStyle = C('ink', 0.2 * (1 - r / 700)); c.setLineDash([3, 6]);
    c.beginPath();
    for (let a = a0; a <= a1 + 0.001; a += (a1 - a0) / 14) { const m = (a - a0) / (a1 - a0), rr = r - 14 * Math.sin(m * Math.PI) * (1 - bend * 0.7); const x = ax + rr * Math.cos(a), y = ay + rr * Math.sin(a); if (a === a0) c.moveTo(x, y); else c.lineTo(x, y); }
    c.stroke(); c.setLineDash([]);
  }
  /* the shadow itself, in the one red: what the receiver reads */
  const sh = poly([[fx + 6, fg - fh], [600, ay + Math.tan(a0) * (600 - ax)], [600, ay + Math.tan(a1) * (600 - ax)], [fx + 6, fg]]);
  stipple(c, sh, [fx, 604, 600, 766], 1500, { r: 1.5, key: 'acc', a: 0.8, seed: 9, tone: (x) => 0.85 - (x - fx) / 330 });
  c.restore();
  c.fillStyle = C('ink'); c.fillRect(ax - 16, ay - 8, 26, 30); c.strokeStyle = C('ink'); c.lineWidth = 2.5;
  c.beginPath(); c.moveTo(ax - 10, ay - 8); c.lineTo(ax - 16, ay - 40); c.moveTo(ax + 4, ay - 8); c.lineTo(ax + 10, ay - 40); c.stroke();
  figure(c, fx, fg, fh, STAND, CAST[3]);
  c.lineWidth = 2.5; c.beginPath(); c.moveTo(600, 620); c.lineTo(600, 758); c.moveTo(588, 632); c.lineTo(612, 632); c.moveTo(591, 644); c.lineTo(609, 644); c.stroke();
  c.fillStyle = C('ink'); c.fillRect(592, 740, 16, 18);
}

export function sig(c: Ctx, s: Scene, t: number) {
  const k2 = s.at(2), k3 = s.at(3), k4 = s.at(4), dim = 1 - 0.84 * k4, head = still ? 1 : (t * 0.16) % 1;
  c.save(); c.globalAlpha = dim;
  paper(c, 40, 30, 920, 740, 23);
  /* the heart: the whole plate at first, then at the head of its band */
  const sc = lerp(1, 0.47, k2), hx = lerp(300, 62, k2), hy = lerp(70, 62, k2);
  const u = head * 3.4, beat = still ? 0 : gs(u - Math.floor(u), 0.44, 0.07), z = sc * (1 + 0.03 * beat);
  if (k2 < 0.99) {
    c.save(); c.globalAlpha = dim * (1 - k2);
    const P = (x: number, y: number) => [hx + x * sc, hy + (y + 14) * sc];
    ([['SUP. VENA CAVA', 66, 66, -30, 78], ['R. ATRIUM', 52, 176, -30, 160], ['R. CORONARY A.', 88, 276, -30, 270], ['R. VENTRICLE', 150, 356, -30, 380],
      ['AORTA', 236, 60, 430, 30], ['PULM. TRUNK', 300, 104, 430, 110], ['L. AURICLE', 350, 180, 430, 190], ['ANT. DESCENDING A.', 290, 300, 430, 270], ['L. VENTRICLE', 332, 370, 430, 350], ['APEX', 296, 468, 430, 440]] as [string, number, number, number, number][])
      .forEach((l) => { const a = P(l[1], l[2]), b = P(l[3], l[4]); lead(c, a[0], a[1], b[0], b[1], l[0], 19, { col: C('soft') }); });
    tx(c, 'FIG. 1', 64, 110, 22, C('ink'), { w: 700 });
    c.restore();
  }
  c.save();
  c.translate(hx + 200 * sc, hy + 243 * sc); c.scale(z, z); c.translate(-200, -243);
  layer(c, 'sig.heart', 'h', [0, 0, HEART[0], HEART[1]], heart, 1.04 / z);
  c.restore();
  /* its lead, and the trace it writes */
  const tx0 = lerp(96, 290, k2), ty = lerp(668, 222, k2), amp = lerp(86, 112, k2);
  c.strokeStyle = C('acc'); c.lineWidth = 2.2;
  const e = [hx + 286 * sc, hy + 484 * sc];
  c.stroke(spl([e, [lerp(e[0], tx0, 0.5), lerp(e[1] + 44, e[1] + 22, k2)], [lerp(tx0 + 40, tx0 - 8, k2), lerp(ty - 62, ty + 34, k2)], [tx0 - 20, lerp(ty - 9, ty + 9, k2)]], false));
  c.fillStyle = C('sheet'); c.beginPath(); c.arc(e[0], e[1], 7, 0, TAU); c.fill(); c.stroke(); c.fillStyle = C('acc'); c.beginPath(); c.arc(e[0], e[1], 2.6, 0, TAU); c.fill();
  c.fillStyle = C('ink'); c.fillRect(tx0 - 28, ty - 9, 16, 18);
  tx(c, 'CARDIAC · 72 BPM', lerp(64, 290, k2), 76, 30, C('ink'), { w: 700 });
  tx(c, '25 mm/s · 10 mm/mV', 936, 76, 22, C('soft'), { a: 'right' });
  trace(c, ecg, tx0 - 12, 936, ty, amp, 3.4, head, 4);
  tx(c, 'y = Σ a·e^−((x−m)/s)²   {0 ≤ x < 1}', lerp(64, 290, k2), lerp(748, 296, k2), 21, C('soft'));
  if (k2 > 0.01) {
    c.globalAlpha = dim * k2;
    layer(c, 'sig.bands', 'b', [40, 304, 920, 466], bands);
    /* the head runs along the path the ankle draws, and along what the receiver reads */
    const p = joint(-0.7 + (M.n + 0.5) * head, 'anF');
    c.fillStyle = C('acc'); c.beginPath(); c.arc(p[0], p[1], 7.5, 0, TAU); c.fill();
    trace(c, rf, 640, 936, 690, 34, 2, head, 3.5);
  }
  c.restore();
  if (k3 > 0.01) {
    const n = 72, bw = 872 / n, raw = s.k[3], shown = Math.ceil(n * sub(raw, 0, 0.8)), id = 'ID 7F3A·91C2·0B5E·44D8';
    c.save(); c.globalAlpha = dim * k3; c.fillStyle = C('ink');
    for (let i = 0; i < shown; i++) {
      const q = i / n, v = Math.abs(ecg(q * 3.4)) + 0.4 * Math.abs(Math.sin(TAU * q * 5)) + 0.3 * Math.abs(rf(q * 3));
      c.fillRect(64 + i * bw, 792, bw * (0.22 + 0.6 * clamp01(v)), 96);
    }
    tx(c, id.slice(0, Math.ceil(id.length * sub(raw, 0.25, 1))), 64, 958, 46, C('acc'), { w: 700 });
    c.restore();
  }
  if (k4 > 0.01) {
    const names = ['1 · DEMONSTRATED', '2 · STANDARDIZED', '3 · PATENTED', '4 · IMAGINED'];
    c.save();
    for (let i = 0; i < 4; i++) {
      const x = 90 + i * 112, y = 150 + i * 176;
      c.globalAlpha = ease(sub(s.k[4], i * 0.15, 0.5 + i * 0.15));
      box(c, x, y, 480, 124, 6); c.fillStyle = i === 3 ? C('acc') : C('ink'); c.fill();
      tx(c, names[i], x + 28, y + 76, 40, C('bg'), { w: 700 });
    }
    c.restore();
  }
}
