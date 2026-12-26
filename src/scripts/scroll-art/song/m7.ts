/**
 * The Song That Cannot Close, movement 7, The Open End: a road that forks
 * into chaos, a box that breaks, a veil that lifts sixty-four digits and no
 * more, and a stage that will not stop widening. Eight scenes, named and
 * numbered as in the build spec; math in math3.ts and maps.ts.
 */
import { S, TAU, cents, clamp, hue, mix, mulberry, type Pt } from './math';
import { BITS, count, cycle, stretch, twins, weakening, wobble } from './math3';
import { DELTA, ENDLESS, FORKS, SHRINK, dive, forks } from './maps';
import { answer, ask } from './maps.client';
import { Card, Ease, INK, RM, SOFT, Sheet, Slide, V, X, Y, arc, caliper, dust, edge, hooks, path, rule, spot, text, wall, wide, type Scene } from './stage';

const low = (half = 0.75) => () => ({ x0: -half, x1: half, y: V.phone ? -0.88 : -0.9 });
const pairs = (f: Float32Array): Pt[] => Array.from({ length: f.length / 2 }, (_, i) => [f[2 * i], f[2 * i + 1]] as Pt);

/* ---- 7-A  The dial ---------------------------------------------------------- */

const breed = new Slide(low(0.8), 0.002 / 1.2, 0);
const dialCard = new Card(5);
const second = new Ease([0, 0, 0, 0, 1, 1], 0.7, 0);
const rOf = () => 2.8 + 1.2 * breed.q;
let SQUARE: Pt[] | null = null, SINE: Pt[] | null = null;
const tree = new Sheet(), twin = new Sheet();
const roadAt = (q: number) => { const w = wide(20), left = -w / 2, split = left + w * 0.62; return { left, split, right: left + w, y0: mix(V.phone ? -0.62 : -0.66, V.phone ? 0.0 : 0.12, q), h: mix(V.phone ? 1.12 : 1.55, V.phone ? 0.5 : 0.76, q) }; };
const theDial: Scene = {
  id: '7-A', cards: ['M7.01', 'M7.05'], tag: 'model', still: true,
  step(m) {
    dialCard.step(m); second.step(m);
    /* Left alone: one number, then two, four, eight, sixteen, and on to the end of the forks. */
    const i = dialCard.i, t = dialCard.t, stops = [3.2, 3.5, 3.553, 3.567];
    const to = i === 0 ? 2.8 : i === 1 ? 2.92 : i === 2 ? (RM ? 3.5 : stops[Math.min(3, Math.floor(t / 2.2))]) : 3.57;
    breed.step(m, (to - 2.8) / 1.2, 0.22);
  },
  dial: () => true, key: (d) => breed.key(d), grip: breed.grip, drag: breed.drag, leave: () => breed.free(),
  line(m) {
    /* The count, year by year, coming off the road at the height it stands on. */
    const b = roadAt(S(second.get(m))), r = rOf(), n = V.phone ? 24 : 64, x0 = mix(b.left, b.split, (r - 2.8) / 1.2) + 0.02, pts: Pt[] = [];
    let x = 0.4; for (let i = 0; i < 300; i++) x = count(r, x);
    for (let i = 0; i < n; i++) { x = count(r, x); const y = b.y0 + b.h * x; pts.push([mix(x0, b.right, i / n), y], [mix(x0, b.right, (i + 1) / n), y]); }
    return { pts, w: V.phone ? 2.2 : 2.5 };
  },
  under(g, m) {
    SQUARE ??= pairs(forks('square', 2.8, 4)); SINE ??= pairs(forks('sine', 0.69, 0.98));
    const q = S(second.get(m)), b = roadAt(q), r = rOf(), at = (v: number) => mix(b.left, b.split, (v - 2.8) / 1.2), few = V.phone ? 3 : 1;
    tree.paint(`${tree.size}:${q.toFixed(2)}`, (c) => dust(c, SQUARE!.filter((_, i) => i % few === 0).map(([v, x]) => [at(v), b.y0 + b.h * x]), INK.bone, 0.6, 1.4));
    g.save(); g.beginPath(); g.rect(X(b.left) - 2, 0, X(at(r)) - X(b.left) + 3, V.H); g.clip(); tree.show(g); g.restore();
    g.save(); g.setLineDash([3, 5]); FORKS.slice(0, 3).forEach((f) => { if (r >= f) rule(g, X(at(f)), Y(b.y0 + 0.08 * b.h), X(at(f)), Y(b.y0 + b.h), INK.gold, 1.5, 0.7); }); g.restore();
    if (q > 0.02) {
      const y0 = V.phone ? -0.7 : -0.74, h = V.phone ? 0.56 : 0.76, x = (v: number) => mix(b.left, b.split, (v - 0.69) / 0.29);
      twin.paint(`${twin.size}:sine`, (c) => dust(c, SINE!.filter((_, i) => i % few === 0).map(([v, u]) => [x(v), y0 + h * u]), INK.gold, 0.6, 1.4)); twin.show(g, q);
      const lx = X(b.split) + 14; text(g, 'the square', lx, Y(b.y0 + 0.14 * b.h), { align: 'left', a: q }); text(g, 'the sine', lx, Y(y0 + 0.62 * h), { align: 'left', color: INK.gold, a: q }); text(g, '4.669 again', lx, Y(y0 + 0.62 * h) + 20, { align: 'left', a: q });
    }
    breed.draw(g, V.phone ? ['', ''] : ['2.8', '4.0']);
  },
  panel() {
    const r = rOf(), n = cycle(r), k = FORKS.filter((f) => r >= f).length, gaps = FORKS.slice(1).map((f, i) => f - FORKS[i]);
    return [`dial r = ${r.toFixed(3)}`, n ? `repeats in ${n} year${n > 1 ? 's' : ''}` : 'never repeats', k > 2 ? `stretch over next ${(gaps[k - 3] / gaps[k - 2]).toFixed(4)}` : `forks ${k}`];
  },
};

/* ---- 7-B  The dive ------------------------------------------------------------- */

const plunge = { s: 0 };
const windowAt = () => (V.phone ? { w: wide(16), h: 1.18, y: -0.01, x: 0 } : { w: 3.0, h: 1.86, y: 0.04, x: -0.24 });
let askedS = -1;
const theDive: Scene = {
  id: '7-B', cards: ['M7.06', 'M7.08'], tag: 'model', still: true,
  step(m) {
    /* Down five stages; and since the fifth looks like the first, round again with no seam. */
    if (RM) plunge.s = [0, 1, 2][Math.min(2, Math.floor(m.p * 3 + 0.01))]; else if (m.since > 1.2) { plunge.s += 0.3 * m.dt; if (plunge.s >= 5) plunge.s -= 4; }
    const want = Math.round(plunge.s * 4) / 4;
    if (want !== askedS) { askedS = want; ask({ kind: 'dive', s: Math.max(0, want - 0.125), cols: V.phone ? 110 : 240, each: V.phone ? 70 : 76, warm: 4000 }); }
  },
  leave() { plunge.s = 0; },
  line() {
    /* Frames within frames: the next window down, and the next, each the whole picture again. */
    const b = windowAt(), k0 = Math.floor(plunge.s), f = plunge.s - k0, pts: Pt[] = [], runs = [];
    for (let k = 1; k <= 3; k++) {
      const s = k - f, w0 = dive(0), lo = -0.77 / DELTA ** s, hi = 0.43 / DELTA ** s, x = (v: number) => clamp(((v + 0.77) / (w0.hi - w0.lo) - 0.5) * b.w + b.x, -edge(), edge()), h = (b.h / 2) / SHRINK ** s, a = pts.length;
      pts.push([x(lo), b.y - h], [x(hi), b.y - h], [x(hi), b.y + h], [x(lo), b.y + h], [x(lo), b.y - h]);
      if (a) runs.push({ a: a - 1, b: a, color: INK.gold, alpha: 0.15 });
      runs.push({ a, b: a + 4, color: INK.gold, alpha: k === 1 ? 1 - 0.8 * f : k === 2 ? 1 : f });
    }
    return { pts, runs, color: INK.gold, w: 2 };
  },
  under(g) {
    const d = answer.dive, b = windowAt(); if (!d) return;
    const now = dive(plunge.s), span = now.hi - now.lo, x0 = X(b.x - b.w / 2), wpx = b.w * V.U, hpx = b.h * V.U, yc = Y(b.y), size = V.phone ? 1.4 : 1.5;
    g.save(); g.beginPath(); g.rect(x0, yc - hpx / 2, wpx, hpx); g.clip(); g.fillStyle = INK.bone; g.globalAlpha *= 0.62;
    const lo = now.lo - ENDLESS, kx = wpx / span, ky = hpx / 2 / now.half;
    for (let i = 0; i < d.pts.length; i += 2) g.fillRect(x0 + (d.pts[i] - lo) * kx, yc - d.pts[i + 1] * ky, size, size);
    g.restore();
  },
  panel: () => ['sooner by 4.6692', 'smaller by 2.5029', `window ×${Math.round(DELTA ** plunge.s).toLocaleString('en-US')}`],
};

/* ---- 7-C  Helium ------------------------------------------------------------------- */

const heated = new Ease([4, 4], 0.45, 0);
const rolls = () => (V.phone ? { w: 1.86, h: 0.78, x: -0.93, y: -0.3, bars: -0.52 } : { w: 2.5, h: 1.08, x: -1.25, y: -0.18, bars: -0.46 });
/** A streamline of sin(pi x) sin(pi y) at level c in the left roll or the right; the wall between them stands at 1 + d. */
function roll(side: 0 | 1, c: number, d: number, n = 100): Pt[] {
  const b = rolls(), out: Pt[] = [], y0 = Math.asin(c) / Math.PI;
  for (let i = 0; i <= n; i++) {
    const a = TAU * (i / n) - Math.PI / 2, y = 0.5 + (0.5 - y0) * Math.sin(a), s = Math.asin(clamp(c / Math.sin(Math.PI * y))) / Math.PI, u = Math.cos(a) < 0 ? s : 1 - s;
    const x = side ? mix(1 + d, 2, 1 - u) : mix(0, 1 + d, u);
    out.push([b.x + (b.w * x) / 2, b.y + b.h * y]);
  }
  return out;
}
const helium: Scene = {
  id: '7-C', cards: ['M7.09', 'M7.09'], tag: 'measured', still: true,
  step: (m) => heated.step(m),
  line(m) { const d = RM ? 0.05 : wobble(m.t, heated.get(m)); return { pts: [...roll(0, 0.1, d), ...roll(1, 0.1, d)], color: '#8FD0E8' }; },
  under(g, m) {
    const J = heated.get(m), d = RM ? 0.05 : wobble(m.t, J), b = rolls(), t = RM ? 1 : m.t;
    for (const side of [0, 1] as const) for (const c of [0.35, 0.6, 0.85]) { const p = roll(side, c, d, 60); path(g, p, INK.dim, 1.5, 0.9); for (let k = 0; k < 3; k++) { const f = (t * (0.32 + 0.1 * c) + k / 3) % 1, [x, y] = p[Math.floor(f * 60)]; spot(g, X(x), Y(y), 2.6, '#8FD0E8'); } }
    rule(g, X(b.x), Y(b.y) + 6, X(b.x + b.w), Y(b.y) + 6, '#E08A4A', 4, 0.8); text(g, V.phone ? 'heat' : 'heat from below', X(b.x + b.w), Y(b.y) + 20, { align: 'right', color: '#E9A877' });
    /* Five paces, each half the one before it. */
    /* The right-hand roll turns the other way: roll() runs it backward. */
    ['the pace', '1/2', '1/4', '1/8', '1/16'].forEach((said, j) => {
      const on = clamp(J - j + 1), w = b.w / 5, x0 = b.x + w * j, y = b.bars - 0.14;
      path(g, Array.from({ length: 50 }, (_, i) => { const u = i / 49; return [x0 + 0.04 + (w - 0.08) * u, y + 0.05 * Math.sin(TAU * (2 * (u * 2 + (RM ? 0 : t))) / 2 ** j)] as Pt; }), on > 0.5 ? hue(1200 - 200 * j) : INK.dim, 2.5, 0.35 + 0.65 * on);
      text(g, said, X(x0 + w / 2), Y(y) + 28, { color: on > 0.5 ? INK.bone : SOFT });
    });
  },
  panel: (m) => ['liquid helium, 1979', `wobbles heard: ${Math.floor(heated.get(m) + 1.001)}`, 'each at half the last'],
};

/* ---- 7-D  Hear it --------------------------------------------------------------------- */

const STATIONS = [2.9, 3.2, 3.5, 3.555, 3.5665, 3.5688, 3.62], RUNGS = [880, 440, 220, 110, 55];
const hear = { r: 2.9, k: 0 };
const octave: Scene = {
  id: '7-D', cards: ['M7.10', 'M7.10'], tag: 'model', still: true,
  step(m) {
    const k = RM ? 3 : m.since < 1 ? 0 : 1 + (Math.floor((m.since - 1) / 1.7) % 6);
    if (k !== hear.k) { hear.k = k; if (k && k < 6) hooks.tick(hue(1200 - 200 * (k - 1))); }
    hear.r = RM ? STATIONS[k] : hear.r + (STATIONS[k] - hear.r) * (1 - Math.exp(-m.dt / 0.12));
  },
  leave() { hear.r = 2.9; hear.k = 0; },
  line() {
    const e = Math.min(1.9, wide(18) / 2), k = hear.k, n = 64, y0 = V.phone ? 0.0 : 0.12, h = V.phone ? 0.42 : 0.58, x1 = e - (V.phone ? 0.44 : 0.7), pts: Pt[] = [];
    let x = 0.4; for (let i = 0; i < 1600; i++) x = count(hear.r, x);
    const v: number[] = []; for (let i = 0; i < n; i++) v.push(x = count(hear.r, x));
    const mean = v.reduce((a, b) => a + b, 0) / n;
    v.forEach((u, i) => { const y = y0 + h * 1.9 * (u - mean); pts.push([mix(-e, x1, i / n), y], [mix(-e, x1, (i + 1) / n), y]); });
    return { pts, color: k >= 1 && k < 6 ? hue(1200 - 200 * (k - 1)) : INK.bone };
  },
  under(g) {
    const e = Math.min(1.9, wide(18) / 2), x0 = e - (V.phone ? 0.36 : 0.56), y0 = V.phone ? 0.42 : 0.72, dy = V.phone ? 0.21 : 0.3;
    for (const x of [x0, e]) rule(g, X(x), Y(y0 + 0.1), X(x), Y(y0 - 4 * dy - 0.1), INK.dim, 2.5);
    RUNGS.forEach((f, i) => { const on = hear.k === i + 1, c = hue(1200 - 200 * i), y = Y(y0 - dy * i); rule(g, X(x0), y, X(e), y, on ? c : INK.dim, on ? 5 : 2.5); text(g, V.phone ? String(f) : `${f} Hz`, X((x0 + e) / 2), y - 12, { color: on ? INK.bone : SOFT }); });
    if (hear.k === 6) text(g, 'hiss', X((x0 + e) / 2), Y(y0 - 4 * dy) + 22, { size: 15 });
  },
  chip: () => [V.phone ? 186 : X(-0.5), V.phone ? 8 : 20],
  panel() { const k = hear.k; return [`dial r = ${hear.r.toFixed(3)}`, k === 6 ? 'never repeats: hiss' : k ? `${2 ** k} years: ${RUNGS[k - 1]} Hz` : 'one number: silence', 'half the pace, an octave']; },
};
export const heard = () => hear.r;

/* ---- 7-E  The box fails ------------------------------------------------------------------ */

const [ONE, TWO] = twins(50);
const failing = { n: 0, broke: false };
const plotAt = () => { const e = Math.min(1.8, wide(18) / 2); return { x: (i: number) => mix(-e, e, i / 50), y0: V.phone ? -0.56 : -0.55, h: V.phone ? 0.86 : 1.2 }; };
const boxFails: Scene = {
  id: '7-E', cards: ['M7.11', 'M7.11'], tag: 'model', still: true,
  step(m) {
    failing.n = RM ? 50 : clamp((m.since - 1.2) * 6, 0, 50);
    if (failing.n >= 31 && !failing.broke) { failing.broke = true; const b = plotAt(); hooks.shatter(X(b.x(31)), Y(b.y0 + b.h * 0.5), 0.17 * V.U); }
  },
  leave() { failing.n = 0; failing.broke = false; },
  line() { const b = plotAt(), n = failing.n, k = Math.floor(n), pts = ONE.slice(0, k + 1).map((v, i) => [b.x(i), b.y0 + b.h * v] as Pt); if (k < 50) pts.push([b.x(n), b.y0 + b.h * mix(ONE[k], ONE[k + 1], n - k)]); if (pts.length < 2) pts.push(pts[0]); return { pts }; },
  under(g) {
    const b = plotAt(), n = failing.n, k = Math.floor(n);
    rule(g, X(b.x(0)), Y(b.y0), X(b.x(50)), Y(b.y0)); for (const i of [0, 10, 20, 30, 40, 50]) { rule(g, X(b.x(i)), Y(b.y0), X(b.x(i)), Y(b.y0) + 6); text(g, String(i), X(b.x(i)), Y(b.y0) + 18, { color: SOFT }); }
    path(g, TWO.slice(0, k + 1).map((v, i) => [b.x(i), b.y0 + b.h * v]), INK.gold, 2.5, 0.8);
    if (!failing.broke) { const u = Math.max(1, n); caliper(g, X(b.x(u)), Y(b.y0 + b.h * 0.5), 0.17 * V.U, 1, 0.17 * V.U * (n < 1 ? 2 - n : 1)); }
  },
  panel() { const k = Math.floor(failing.n), d = Math.abs(ONE[k] - TWO[k]); return ['0.4000000000', '0.4000000001', `step ${k}: apart ${d < 1e-4 ? d.toExponential(0).replace('-', '−') : d.toFixed(3)}`]; },
};

/* ---- 7-F  The veil --------------------------------------------------------------------------- */

const veilCard = new Card(6), cloth = new Sheet();
const told = { n: 0 };
const wallAt = () => { const cols = V.phone ? 32 : 64, w = V.phone ? V.W - 16 : Math.min(V.W - 80, 1240), cell = w / cols, rows = 64 / cols, top = V.phone ? 118 : 96, lh = V.phone ? 46 : 58; return { cols, cell, rows, x0: V.cx - w / 2, top, lh, veil: top + rows * lh + 6, foot: V.H - 22 }; };
let lifts: { x: number; y: number; t: number }[] = [];
const hash = (a: number, b: number) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const WALK = Array.from({ length: 26 }, (_, i) => i);
const veil: Scene = {
  id: '7-F', cards: ['M7.12', 'M7.17'], tag: 'proven', still: true,
  step(m) { veilCard.step(m); const i = veilCard.i; told.n = i < 3 ? 0 : i === 3 && !RM ? clamp((veilCard.t - 0.3) * 16, 0, 64) : 64; lifts = lifts.filter((l) => wall() - l.t < 0.6); },
  point(x, y) { lifts.push({ x, y, t: wall() }); if (lifts.length > 40) lifts.shift(); },
  line() {
    const b = wallAt(), pts: Pt[] = [], runs: { a: number; b: number; color: string; alpha: number }[] = [], put = (px: number, py: number) => pts.push([(px - V.cx) / V.U, (V.cy - py) / V.U]);
    for (let r = 0; r < b.rows; r++) {
      const y = b.top + b.lh * r + b.lh * 0.72, hi = b.lh * 0.26, a = pts.length;
      if (r) runs.push({ a: a - 1, b: a, color: INK.bone, alpha: 0.03 });
      for (let c = 0; c < b.cols; c++) { const i = r * b.cols + c, v = i < told.n && BITS[i] ? hi : 0; put(b.x0 + c * b.cell, y - v); put(b.x0 + (c + 1) * b.cell, y - v); }
      runs.push({ a, b: pts.length - 1, color: INK.bone, alpha: 1 });
    }
    return { pts, runs, w: 2 };
  },
  under(g, m) {
    const b = wallAt(), size = V.phone ? 13 : Math.min(17, b.cell * 0.95), tick = RM ? 0 : Math.floor(m.t * 6);
    for (let i = 0; i < Math.floor(told.n); i++) text(g, String(BITS[i]), b.x0 + ((i % b.cols) + 0.5) * b.cell, b.top + Math.floor(i / b.cols) * b.lh + 8, { size, color: BITS[i] ? INK.bone : SOFT });
    /* Below the known row, cloth: two greys that say nothing. Each cell changes at most twice a second. */
    const h = V.phone ? 12 : 11, rows = Math.floor((b.foot - b.veil) / h), walking = veilCard.i === 4;
    cloth.paint(`${cloth.size}:${tick}`, (c) => { for (let r = 0; r < rows; r++) for (let k = 0; k < b.cols; k++) { const id = r * b.cols + k; c.fillStyle = hash(id, Math.floor((tick + (id * 7) % 5) / 3)) > 0.5 ? '#232833' : '#333945'; c.fillRect(b.x0 + k * b.cell, b.veil + r * h, b.cell + 0.5, h + 0.5); } });
    cloth.show(g, walking ? 0.4 : 1);
    for (const l of lifts) for (let r = 0; r < rows; r++) for (let k = 0; k < b.cols; k++) { const x = b.x0 + (k + 0.5) * b.cell, y = b.veil + (r + 0.5) * h; if (Math.hypot(x - l.x, y - l.y) < 28) { g.fillStyle = INK.stage; g.fillRect(x - b.cell / 2, y - h / 2, b.cell + 0.5, h + 0.5); g.strokeStyle = INK.dim; g.lineWidth = 1; g.strokeRect(x - b.cell / 2 + 1.5, y - h / 2 + 1.5, b.cell - 3, h - 3); } }
    if (walking) {
      /* Down Riemann's row, singer by singer. */
      const x = V.cx + (V.phone ? -90 : -150), y0 = b.veil + 14, y1 = b.foot - 12, q = RM ? 1 : clamp(veilCard.t / 7), at = (y1 - y0) * (0.1 + 0.8 * q), drift = RM ? 0 : (m.t * 40) % 16;
      rule(g, x, y0 - 6, x, y1 + 6, INK.dim, 1.5);
      for (const i of WALK) { const y = y0 + i * 16 - drift; if (y > y0 - 4 && y < y1 + 4) spot(g, x, y, 4, hue((i * 173 + Math.floor((RM ? 0 : m.t * 40) / 16) * 173) % 1200)); }
      spot(g, x, y0 + at, 9, INK.gold); spot(g, x, y0 + at, 4, INK.stage);
      const n = 13 * q; text(g, n >= 12.99 ? '10¹³ in line' : `${Math.floor(10 ** n).toLocaleString('en-US')} in line`, x + 26, (y0 + y1) / 2 - 14, { align: 'left', size: V.phone ? 15 : 20 }); text(g, 'the answer: in her first 7,780 digits', x + 26, (y0 + y1) / 2 + 14, { align: 'left', size: V.phone ? 13 : 16, color: SOFT, a: V.phone ? 0 : 1 });
      if (V.phone) { text(g, 'the answer: in her', x + 26, (y0 + y1) / 2 + 10, { align: 'left', color: SOFT }); text(g, 'first 7,780 digits', x + 26, (y0 + y1) / 2 + 27, { align: 'left', color: SOFT }); }
    }
  },
  panel() { const n = Math.floor(told.n); return n ? ['0.0078749969978…', `digits known: ${n}`, 'below: nobody knows'] : ['digits known: 0', 'fixed, every one']; },
};

/* ---- 7-G  The gods with names -------------------------------------------------------------------- */

const shownG = new Ease([1, 1], 0.4, 0);
const colorOf = (x: number) => hue(cents(x));
const NAMED: [number, string, string, 1 | -1, number][] = [
  [0, '0', 'Zero', 1, 0], [0.00787, '0.00787', 'Omega', 1, 1], [0.5772, '0.5772', 'Gamma', -1, 4], [1, '1', 'One', -1, 3], [1.01364, '1.01364', 'the Comma', -1, 2], [1.05946, '1.05946', 'the Tempered One', -1, 1], [1.41421, '1.41421', 'the Heretic', -1, 0],
  [1.61803, '1.61803', 'Phi', 1, 5], [1.64493, '1.64493', 'the Circle in the Count', 1, 4], [2.50291, '2.50291', 'the Shrinker', 1, 3], [2.71828, '2.71828', 'the Grower', 1, 2], [3.14159, '3.14159', 'the Returner', 1, 1], [4.6692, '4.66920', 'the Gatekeeper', 1, 0],
];
const named: Scene = {
  id: '7-G', cards: ['M7.18', 'M7.18'], tag: 'proven', still: true,
  step: (m) => shownG.step(m),
  line() { const w = wide(V.phone ? 22 : 70), u = w / 5, y = V.phone ? -0.24 : -0.14; return { pts: [[-w / 2, y + u], [-w / 2, y], [w / 2, y]], runs: [{ a: 0, b: 1, color: INK.dim, alpha: 0.8 }, { a: 1, b: 2, color: '#8A8F9B', alpha: 1 }], color: '#8A8F9B', w: 2 }; },
  over(g, m) {
    const w = wide(V.phone ? 22 : 70), u = w / 5, y = Y(V.phone ? -0.24 : -0.14), q = shownG.get(m), at = (v: number) => X(-w / 2 + v * u), step = V.phone ? 20 : 27, size = V.phone ? 13 : 15;
    for (const n of [1, 2, 3, 4, 5]) rule(g, at(n), y - 4, at(n), y + 4, INK.dim, 1.5);
    NAMED.forEach(([v, n, name, side, row], i) => {
      const a = clamp(q * 16 - i), x = at(v), h = side * -(24 + row * step), c = v ? colorOf(v) : INK.bone; if (a <= 0) return;
      rule(g, x, y, x, y + h, c, 1.5, 0.55 * a); spot(g, x, y, name === 'Omega' ? 4 : 5.5, c, a);
      const s = V.phone ? name : `${n}  ${name}`; g.save(); g.font = `600 ${size}px 'IBM Plex Mono', monospace`; const width = g.measureText(s).width; g.restore();
      const tx = Math.min(x + 6, V.W - 8 - width); g.save(); g.fillStyle = INK.stage; g.globalAlpha *= 0.75 * a; g.fillRect(tx - 2, y + h - 9, width + 4, 18); g.restore();
      text(g, s, tx, y + h, { align: 'left', size, color: c, a });
      if (name === 'Omega') { g.save(); g.globalAlpha *= 0.75 * a; g.fillStyle = '#333945'; for (let k = 0; k < 5; k++) g.fillRect(tx + width + 8 + k * 9, y + h - 6, 8, 12); g.restore(); }
    });
    const a = clamp(q * 16 - 13); spot(g, at(0), y - u * V.U, 6, INK.bone, a); text(g, V.phone ? 'the Turner' : 'i  the Turner', at(0) + 12, y - u * V.U, { align: 'left', size, a });
    [['137.036', 'Alpha', 137.035999], ['1836.15', 'the Weigher', 1836.15267]].forEach(([n, name, v], i) => text(g, `${V.phone ? '' : `${n}  `}${name} →`, at(5), y + 26 + i * step, { align: 'right', size, color: colorOf(v as number), a }));
  },
  panel: () => ['0 to 5', 'thirteen lit', 'the rest have no rule'],
};

/* ---- 7-H  The Exile ---------------------------------------------------------------------------------- */

const widening = new Ease([0, 0.16, 0.34, 0.52, 0.72, 1, 1], 0.16, 0);
const exileCard = new Card(6);
const rnd = mulberry(1917);
/** Eighty-one small pinwheels, each a smear of two arms. */
const GALAXIES = Array.from({ length: 81 }, (_, i) => { const turn = rnd() * TAU, tilt = 0.35 + 0.65 * rnd(), lean = rnd() * TAU; return { x: ((i % 9) - 4) * 0.2, y: (Math.floor(i / 9) - 4) * 0.2, dots: Array.from({ length: 22 }, (_, k) => { const a = turn + (k % 2) * Math.PI + 2.4 * ((k >> 1) / 11), r = 0.012 + 0.036 * ((k >> 1) / 11), u = r * Math.cos(a), v = r * Math.sin(a) * tilt; return [u * Math.cos(lean) - v * Math.sin(lean), u * Math.sin(lean) + v * Math.cos(lean)] as Pt; }) }; });
const exile: Scene = {
  id: '7-H', cards: ['M7.19', 'M7.24'], tag: () => (exileCard.i === 4 ? 'model' : 'measured'), still: true,
  step(m) { exileCard.step(m); widening.step(m); },
  line(m) { return { pts: arc(0.88 * stretch(widening.get(m)), 0, TAU, 200), w: 2.5 }; },
  under(g, m) {
    const p = widening.get(m), a = stretch(p);
    for (const { x, y, dots } of GALAXIES) { const px = a * x, py = a * y; if (Math.abs(X(px) - V.cx) > V.W / 2 + 40 || Math.abs(Y(py) - V.cy) > V.H / 2 + 40) continue; dust(g, dots.map(([u, v]) => [px + 1.5 * u, py + 1.5 * v]), INK.bone, 0.75, 1.8); spot(g, X(px), Y(py), 2.2); }
    if (exileCard.i >= 4) {
      const q = clamp(p), b = 0.88 * weakening(q), on = exileCard.i === 4 ? S(exileCard.t / 0.6) : 0.5;
      g.save(); g.setLineDash([9, 9]); path(g, arc(b, 0, TAU, 200), INK.gold, 2.5, on); g.restore();
      const near = Math.min(b, V.phone ? 0.9 : 0.86); text(g, 'if she is weakening', X(0), Y(V.phone ? -near : near) + (V.phone ? -18 : 18), { color: INK.gold, size: 15, a: on });
    }
  },
  panel(m) { const i = exileCard.i, a = stretch(widening.get(m)); return i === 3 ? ['theory misses her size', 'by 10¹²⁰'] : i === 4 ? ['a hint, short of proof', `held ×${a.toFixed(2)}`, `weakening ×${weakening(widening.get(m)).toFixed(2)}`] : [`stretch ×${a.toFixed(2)}`, 'nothing in it moves']; },
};

export const M7: Scene[] = [theDial, theDive, helium, octave, boxFails, veil, named, exile];
