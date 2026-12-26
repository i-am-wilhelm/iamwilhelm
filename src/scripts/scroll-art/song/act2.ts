/**
 * The Song That Cannot Close, Act II, The Song: the Turner, the Grower and
 * the Returner, the quarter turn that makes a circle into a wave, the choir
 * under the string, and the Comma who will not let the circle of fifths
 * close. Eighteen scenes, each named and numbered as in the build spec, its
 * math in math.ts. A card the reader lands on plays its part and comes to
 * rest finished (Ease); from M3.20 on, what sounds is what is drawn.
 */
import { CHORDS, E, GODS, MISS, PRIMES, RATIOS, S, TAU, WOLF, basel, blur, cents, clamp, fan, fence, gcd, handoff, harmonic, helix, hertz, hue, hues, missed, mix, mixHex, paid, partial, psi, psi0, snap, spring, turnRate, unclosed, wave, type GodId, type Pt } from './math';
import { Card, DISPLAY, Ease, INK, RM, V, X, Y, caliper, edge, hooks, path, rule, sigil, spot, text, type Moment, type Scene } from './stage';
import { click, db, pluck, soundOn, strike, type Voice } from './sound';
import ZEROS from './zeros.json';

const SOFT = '#9AA1AE';
const commas = (n: number) => n.toLocaleString('en-US');
const godOf = (id: GodId) => GODS.find((g) => g.id === id)!;
const clock = () => performance.now() / 1000;
const arc = (r: number, a: number, b: number, n = 96, x0 = 0, y0 = 0): Pt[] => Array.from({ length: n + 1 }, (_, i) => { const t = mix(a, b, i / n); return [x0 + r * Math.cos(t), y0 + r * Math.sin(t)] as Pt; });
const HUES = { one: hue(0), gamma: hue(cents(0.5772156649)), grower: hue(cents(Math.E)), heretic: hue(600), returner: hue(cents(Math.PI)), circle: hue(cents(Math.PI ** 2 / 6)), comma: hue(23.46), tempered: hue(100) };
/** Sideways room in U, less a margin in px. */
const wide = (px = 24) => (V.W - 2 * px) / V.U;

/* ---- 3-A  No such number ------------------------------------------------ */

const walkTo = new Ease([0.17, 1, 1], 0.2, 0);
const walkUnit = () => Math.min(0.5, wide(26) / 2 / 2.25);
let hop = 0;
const nosuch: Scene = {
  id: '3-A', cards: ['M3.01', 'M3.02'], tag: 'proven', still: true,
  step(m) { walkTo.step(m); hop = (hop + m.dt * 0.7) % 1; },
  line(m) {
    const u = walkUnit(), x = -1.5 + 3 * walkTo.get(m), to = x * x;
    return { pts: [[-edge(), 0], [x * u, 0], ...Array.from({ length: 49 }, (_, i) => [mix(x, to, i / 48) * u, 0.3 * 4 * (i / 48) * (1 - i / 48)] as Pt)] };
  },
  under(g, m) {
    const u = walkUnit(), v = walkTo.get(m), x = -1.5 + 3 * v;
    rule(g, 0, V.cy, V.W, V.cy);
    for (const n of [-2, -1, 0, 1, 2]) { rule(g, X(n * u), V.cy, X(n * u), V.cy + 12); text(g, n < 0 ? `−${-n}` : String(n), X(n * u), V.cy + 28, { color: SOFT }); }
    /* Where every step so far came down: Zero or better. */
    for (let s = -1.5; s <= x + 1e-9; s += 0.1) spot(g, X(s * s * u), V.cy, 2.6, INK.gold, 0.7);
    const r = 11 * (1 + (RM ? 0 : 0.18 * Math.sin(TAU * 0.5 * m.t)));
    g.save(); g.strokeStyle = INK.gold; g.lineWidth = 2; g.setLineDash([4, 4]); g.beginPath(); g.arc(X(-u), V.cy, r, 0, TAU); g.stroke(); g.restore();
  },
  over(g, m) {
    const u = walkUnit(), x = -1.5 + 3 * walkTo.get(m), q = RM ? 1 : S(hop);
    spot(g, X(x * u), V.cy, 4, INK.dim);
    spot(g, X(mix(x, x * x, q) * u), Y(1.2 * q * (1 - q)), 6);
  },
  panel(m) { const x = -1.5 + 3 * walkTo.get(m); return [`x  = ${x.toFixed(2)}`, `x² = ${(x * x).toFixed(2)}`, 'x² = −1: no x']; },
};

/* ---- 3-B  Cardano's sum --------------------------------------------------- */

const SUMS = ['(5 + √−15) + (5 − √−15) = 10', '(5 + √−15) × (5 − √−15)', '= 25 − (−15) = 40'];
const written = new Ease([1, 1, 1], 0.24, 0);
const cardano: Scene = {
  id: '3-B', cards: ['M3.03', 'M3.04'], tag: 'proven', still: true,
  step: (m) => written.step(m),
  line: () => ({ pts: [[-edge(), -0.5], [edge(), -0.5]] }),
  under(g, m) {
    const size = Math.min(26, (V.W - 32) / 29 / 0.6), lh = size * 1.9, x = V.cx - 14.5 * size * 0.6, q = written.get(m) * SUMS.join('').length;
    let from = 0;
    SUMS.forEach((s, i) => { const n = Math.floor(q - from); if (n > 0) text(g, s.slice(0, n), x, Y(0.02) + (i - 1) * lh, { size, align: 'left' }); from += s.length; });
  },
  panel: () => ['a + b = 10', 'a × b = 40'],
};

/* ---- 3-C  The Turner -------------------------------------------------------- */

const turn = { n: 0, from: 0, at: -9, mine: false };
const turnerCard = new Card(3);
const TURNS = ['1', 'i', '−1', '−i'];
const swept = () => { const a = mix(turn.from, turn.n, RM ? 1 : E((clock() - turn.at) / 0.4)); return a > 4 ? a - 4 : a; };
const quarter = () => {
  /* After a whole turn the next starts from 1 again. */
  const base = turn.n >= 4 ? turn.n - 4 : turn.n;
  turn.from = base; turn.n = base + 1; turn.at = clock();
  click(2000, db(-14), 0, 1, 0); click(2000, db(-14), 0.125, 0, 1); hooks.flash();
};
const turner: Scene = {
  id: '3-C', cards: ['M3.05', 'M3.07'], tag: 'proven', still: true, grid: () => 0.6,
  step(m) {
    if (turnerCard.step(m) && turnerCard.i < 2 && !turn.mine) { turn.n = turn.from = 0; }
    /* Left alone on the third card, she turns twice by herself. */
    if (turnerCard.i === 2 && !turn.mine && turn.n < 2 && turnerCard.t > 0.7 + turn.n * 1.3) quarter();
  },
  tap() { turn.mine = true; quarter(); },
  button: () => '× i',
  leave() { turn.n = turn.from = 0; turn.mine = false; },
  line() { const a = (swept() * Math.PI) / 2; return { pts: [[0, 0], [0.6, 0], ...arc(0.6, 0, a, 120), [0, 0]] }; },
  under(g, m) {
    const up = RM ? 1 : S(m.since / 1.2);
    rule(g, 0, V.cy, V.W, V.cy); rule(g, V.cx, Y(-0.74 * up), V.cx, Y(0.8 * up), INK.dim, 1.5, up);
    g.save(); g.globalAlpha *= 0.6 * up; g.strokeStyle = INK.dim; g.lineWidth = 1.5; g.setLineDash([4, 6]); g.beginPath(); g.arc(V.cx, V.cy, 0.6 * V.U, 0, TAU); g.stroke(); g.restore();
    [[0.6, 0, 18, 18], [0, 0.6, 20, -14], [-0.6, 0, -20, 18], [0, -0.6, 22, 14]].forEach(([x, y, dx, dy], i) => { spot(g, X(x), Y(y), i === 1 ? 6 : 3, i === 1 ? INK.gold : INK.dim, up); text(g, TURNS[i], X(x) + dx, Y(y) + dy, { size: i === 1 ? 18 : 15, color: i === 1 ? INK.gold : SOFT, a: up }); });
  },
  over(g) { const a = (swept() * Math.PI) / 2; spot(g, X(0.6 * Math.cos(a)), Y(0.6 * Math.sin(a)), 6.5); },
  panel() { const k = turn.n % 4, said = ['', '1 × i = i', 'i × i = −1', '−1 × i = −i', '−i × i = 1'][turn.n]; return [`z = ${TURNS[k]}`, said || 'z × i: a quarter turn']; },
};

/* ---- 3-D  The Grower --------------------------------------------------------- */

const COINS: [string, string, number, string][] = [['lent', '', 1, '1'], ['once', '', paid(1), '2'], ['twice', '', paid(2), '2.25'], ['monthly', '', paid(12), '2.6130'], ['daily', '', paid(365), '2.7146'], ['every', 'instant', Math.E, '2.71828']];
const fed = new Ease([1, 6, 7, 7], 1.1, 0);
const coinBox = () => { const w = Math.min(2.5, wide(14)), k = V.phone ? 0.34 : 0.42, y0 = V.phone ? -0.52 : -0.6; return { w, k, y0, step: w / 6, x: (i: number) => -w / 2 + (i * w) / 6 }; };
const coins = (v: number): Pt[] => {
  const c = coinBox(), pts: Pt[] = [[-c.w / 2, c.y0]];
  COINS.forEach(([, , h], i) => { const y = c.y0 + h * c.k * E(clamp(v - i)), a = c.x(i) + 0.14 * c.step, b = c.x(i + 1) - 0.14 * c.step; pts.push([a, c.y0], [a, y], [b, y], [b, c.y0]); });
  pts.push([c.w / 2, c.y0]);
  return pts;
};
const EXP = { k: 0.35, x: (v: number) => 0.35 * v + 0.14, y: (v: number) => 0.35 * v - (V.phone ? 0.52 : 0.58) };
const growth: Pt[] = [];
const curve = () => { growth.length = 0; for (let i = 0; i <= 160; i++) { const x = -2 + (3.2 * i) / 160; growth.push([EXP.x(x), EXP.y(Math.exp(x))]); } return growth; };
const slider = (m: Moment) => (RM ? 0.8 : -0.35 + 1.35 * Math.sin(TAU * 0.09 * m.since));
const grower: Scene = {
  id: '3-D', cards: ['M3.08', 'M3.10'], tag: 'proven', still: true,
  step: (m) => fed.step(m),
  line(m) { const v = fed.get(m), q = clamp(v - 6); return { pts: q <= 0 ? coins(v) : q >= 1 ? curve() : handoff(coins(6), curve(), q, 512) }; },
  under(g, m) {
    const v = fed.get(m), bars = 1 - S(clamp(v - 6) * 2), exp = S(clamp(v - 6) * 2 - 1), c = coinBox();
    if (bars > 0) COINS.forEach(([a, b, h, said], i) => {
      const q = clamp(v - i) * bars, x = X((c.x(i) + c.x(i + 1)) / 2);
      if (q <= 0) return;
      const last = i === 5;
      text(g, a, x, Y(c.y0) + 18, { color: SOFT, a: q }); if (b) text(g, b, x, Y(c.y0) + 34, { color: SOFT, a: q });
      text(g, said, x, Y(c.y0 + h * c.k * E(clamp(v - i))) - 14, { color: last ? INK.gold : INK.bone, a: q });
    });
    if (exp > 0) {
      const x = slider(m), h = Math.exp(x);
      rule(g, X(EXP.x(-2)), Y(EXP.y(0)), X(EXP.x(1.4)), Y(EXP.y(0)), INK.dim, 1.5, exp);
      /* Run 1, rise e^x: the slope at x is the height at x. */
      g.save(); g.globalAlpha *= 0.28 * exp; g.fillStyle = INK.gold; g.beginPath(); g.moveTo(X(EXP.x(x - 1)), Y(EXP.y(0))); g.lineTo(X(EXP.x(x)), Y(EXP.y(0))); g.lineTo(X(EXP.x(x)), Y(EXP.y(h))); g.closePath(); g.fill(); g.restore();
      path(g, [[EXP.x(x - 1), EXP.y(0)], [EXP.x(x), EXP.y(0)], [EXP.x(x), EXP.y(h)], [EXP.x(x - 1), EXP.y(0)]], INK.gold, 2, exp);
      text(g, 'run 1', X(EXP.x(x - 0.5)), Y(EXP.y(0)) + 18, { color: SOFT, a: exp });
      text(g, `rise ${h.toFixed(2)}`, X(EXP.x(x)) + 10, Y(EXP.y(h / 2)), { align: 'left', color: INK.gold, a: exp });
      spot(g, X(EXP.x(x)), Y(EXP.y(h)), 5, INK.bone, exp);
    }
  },
  panel(m) {
    const v = fed.get(m);
    if (v > 6.5) { const h = Math.exp(slider(m)).toFixed(2); return ['y = eˣ', `height ${h}`, `slope  ${h}`]; }
    const i = clamp(Math.ceil(v) - 1, 0, 5);
    return ['(1 + 1/n)ⁿ', ['1 coin', 'n = 1', 'n = 2', 'n = 12', 'n = 365', 'n → ∞'][i], COINS[i][3]];
  },
};

/* ---- 3-E  Aim him sideways ----------------------------------------------------- */

const aimed = new Ease([0.62, 1, 1, 1], 0.14, 0);
const pushes = (m: Moment) => Math.round(1 + 99 * S(aimed.get(m)) ** 2);
/** 0.3 U a unit while the fan stands tall; the view comes in as it folds to the circle. */
const fanView = (m: Moment) => { const q = S((aimed.get(m) - 0.3) / 0.45), k = mix(0.3, V.phone ? 0.46 : 0.54, q), y0 = mix(V.phone ? -0.5 : -0.4, V.phone ? -0.2 : -0.12, q); return { k, y0, at: ([x, y]: Pt): Pt => [k * x, y0 + k * y] }; };
const sideways: Scene = {
  id: '3-E', cards: ['M3.11', 'M3.13'], tag: 'proven', still: true, grid: () => 0.4,
  step(m) { const was = pushes(m); aimed.step(m); if (pushes(m) !== was && pushes(m) < 12) { click(2000, db(-20)); hooks.tick(); } },
  line(m) { const f = fanView(m); return { pts: [f.at([0, 0]), ...fan(pushes(m)).map(f.at)] }; },
  under(g, m) {
    const f = fanView(m), n = pushes(m), pts = fan(n), y0 = Y(f.y0);
    rule(g, X(-1), y0, X(1), y0); rule(g, V.cx, Y(f.y0 - 1.25 * f.k), V.cx, Y(Math.min(0.95, f.y0 + 3.3 * f.k)));
    g.save(); g.strokeStyle = HUES.returner; g.globalAlpha *= 0.6; g.lineWidth = 1.5; g.setLineDash([4, 6]); g.beginPath(); g.arc(V.cx, y0, f.k * V.U, 0, TAU); g.stroke(); g.restore();
    if (n > 1) for (const z of pts) { const [x, y] = f.at(z); rule(g, V.cx, y0, X(x), Y(y), INK.dim, 1.5, 0.75 * mix(0.25, 1, clamp(24 / n))); }
    text(g, '1', X(f.k) + 12, y0 + 16, { color: SOFT }); text(g, '−1', X(-f.k) - 14, y0 + 16, { color: INK.gold }); spot(g, X(-f.k), y0, 4, INK.gold);
  },
  over(g, m) { const p = fan(pushes(m)), [x, y] = fanView(m).at(p[p.length - 1]); spot(g, X(x), Y(y), 5.5); },
  panel(m) { const n = pushes(m); return ['(1 + iπ/n)ⁿ', `n = ${n}`, `from Zero ${((1 + (Math.PI / n) ** 2) ** (n / 2)).toFixed(4)}`]; },
};

/* ---- 3-F  The Returner ------------------------------------------------------------ */

const SIDES = [6, 12, 24, 48, 96];
const rolling = new Ease([2.4, 6.4, 6.4], 0.95, 0);
const wheel = (m: Moment) => { const v = rolling.get(m); return { n: SIDES[Math.min(4, Math.floor(v))], roll: S(clamp((v - 5.2) / 1.2)), d: mix(1.24, 0.5, S(clamp((v - 4.7) / 0.5))) }; };
const returner: Scene = {
  id: '3-F', cards: ['M3.14', 'M3.15'], tag: 'proven', still: true,
  step: (m) => rolling.step(m),
  line(m) {
    const { roll, d } = wheel(m), long = Math.PI * d, x0 = (-long / 2) * S(clamp((rolling.get(m) - 4.7) / 0.5)), x = x0 + long * roll, y0 = -d / 2;
    /* The laid rim behind, then what is left of the wheel. */
    return { pts: [[x0, y0], [x, y0], ...Array.from({ length: 181 }, (_, i) => { const t = (TAU * (1 - roll) * i) / 180; return [x + (d / 2) * Math.sin(t), y0 + d / 2 - (d / 2) * Math.cos(t)] as Pt; })] };
  },
  under(g, m) {
    const { n, d } = wheel(m), v = rolling.get(m), a = 1 - S(clamp((v - 4.6) / 0.3)), b = S(clamp((v - 5) / 0.3)), r = d / 2;
    const poly = (k: number) => Array.from({ length: n + 1 }, (_, i) => { const t = Math.PI / 2 + (TAU * i) / n; return [r * k * Math.cos(t), r * k * Math.sin(t)] as Pt; });
    path(g, poly(1), INK.gold, 2, a); path(g, poly(1 / Math.cos(Math.PI / n)), INK.dim, 2, a);
    if (a > 0) { rule(g, X(-r), V.cy, X(r), V.cy, INK.dim, 1.5, a); text(g, '1 width', V.cx, V.cy - 14, { color: SOFT, a }); text(g, `${n} sides`, V.cx, V.cy + 18, { size: 16, a }); }
    if (b > 0) {
      const x0 = (-Math.PI * d) / 2;
      for (let i = 0; i <= 3; i++) { rule(g, X(x0 + i * d), Y(-r) + 6, X(x0 + i * d), Y(-r) + 24, INK.dim, 1.5, b); text(g, String(i), X(x0 + i * d), Y(-r) + 38, { color: SOFT, a: b }); }
      rule(g, X(x0 + Math.PI * d), Y(-r) + 6, X(x0 + Math.PI * d), Y(-r) + 52, HUES.returner, 2, b);
      text(g, '3.14159', X(x0 + Math.PI * d), Y(-r) + 66, { size: 15, color: HUES.returner, a: b });
    }
  },
  panel(m) { const { n } = wheel(m), [a, b] = fence(n); return rolling.get(m) >= 4 ? [`96 sides  ${a.toFixed(4)} to ${b.toFixed(4)}`, '223/71 =  3.14085', '22/7   =  3.14286'] : [`${n} sides`, `inside  ${a.toFixed(4)}`, `outside ${b.toFixed(4)}`]; },
};

/* ---- 3-G  Euler's rule ---------------------------------------------------------------- */

const run = new Ease([0.55, 2, 2, 2, 2], 0.55, 0);
const euler = new Card(4);
const DOCK: [GodId, string][] = [['grower', 'e'], ['turner', 'i'], ['returner', 'π'], ['one', '1'], ['zero', '0']];
let rested = false;
const rule5: Scene = {
  id: '3-G', cards: ['M3.16', 'M3.19'], tag: 'proven', still: true, grid: () => 0.4,
  step(m) {
    run.step(m);
    if (euler.step(m) && euler.i === 3) {
      rested = RM;
      /* The four voices dock and run together for 2 s, and then Zero's rest. */
      hooks.signatures([['grower', 0, 2.9], ['turner', 0.3, 2.6], ['returner', 0.6, 2.3], ['one', 0.9, 2]]);
    }
    if (euler.i === 3 && !rested && euler.t > 2.9) { rested = true; hooks.rest(); }
  },
  line(m) {
    const v = run.get(m), th = Math.PI * S(clamp(v)), s = E(clamp(v - 1)), y0 = lift(m);
    const pts = arc(0.6, 0, Math.max(0.001, th), 120, 0, y0);
    if (s > 0) pts.push([-0.6 * (1 - s), y0]);
    return { pts };
  },
  under(g, m) {
    const y0 = lift(m), v = run.get(m), th = Math.PI * S(clamp(v));
    rule(g, X(-0.95), Y(y0), X(0.95), Y(y0)); rule(g, V.cx, Y(y0 - 0.12), V.cx, Y(y0 + 0.75));
    if (v < 1) rule(g, V.cx, Y(y0), X(0.6 * Math.cos(th)), Y(y0 + 0.6 * Math.sin(th)), INK.dim, 2);
    text(g, '1', X(0.6), Y(y0) + 18, { color: SOFT }); text(g, '−1', X(-0.6), Y(y0) + 18, { color: SOFT }); text(g, '0', X(0) + 14, Y(y0) + 18, { color: SOFT });
    if (v > 1) text(g, '+ 1', X(-0.3), Y(y0) - 14, { size: 15, color: INK.gold, a: S(v - 1) });
  },
  over(g, m) {
    const v = run.get(m), th = Math.PI * S(clamp(v)), s = E(clamp(v - 1)), y0 = lift(m);
    spot(g, X(0.6 * Math.cos(th) * (1 - s)), Y(y0 + 0.6 * Math.sin(th) * (1 - s)), 6);
    if (euler.i !== 3 || !m.active) return;
    const gap = Math.min(0.42, wide(40) / 5);
    DOCK.forEach(([id, said], i) => {
      const t = RM ? 1 : clamp((euler.t - 0.3 * i) / 0.6), x = X((i - 2) * gap), y = Y(y0 - 0.42);
      sigil(g, godOf(id).sigil, x, y, 0.1 * V.U + 3, E(t));
      text(g, said, x, y + 0.1 * V.U + 24, { size: 17, font: DISPLAY, weight: 700, color: SOFT, a: t });
    });
  },
  panel(m) { const v = run.get(m), th = Math.PI * S(clamp(v)); return v <= 1 ? [`θ = ${th.toFixed(4)}`, `cos θ = ${Math.cos(th).toFixed(3)}`, `sin θ = ${Math.sin(th).toFixed(3)}`] : ['e^(iπ) = −1', 'e^(iπ) + 1 = 0']; },
};
let lifted = 0;
function lift(m: Moment) {
  const to = m.active && euler.i === 3 ? 1 : 0;
  lifted = RM ? to : lifted + clamp(to - lifted, -m.dt * 0.7, m.dt * 0.7);
  return mix(-0.2, 0.08, S(lifted));
}

/* ---- 3-H  The quarter turn ---------------------------------------------------------------- */

const camera = new Ease(RM ? [0, 1, 1, 1, 1, 1] : [1, 1, 1, 1, 1, 1], 0.24, 0);
const quarterCard = new Card(5);
let theta = 0.6, faint = 0;
/** Degrees round from face on. On M3.22 it swings back to show three circles, and turns side-on again. */
const yawOf = (m: Moment) => {
  const back = m.active && quarterCard.i === 2 && !RM ? S(quarterCard.t / 1.2) * (1 - S((quarterCard.t - 3) / 1.8)) : 0;
  return 90 * S(camera.get(m)) * (1 - 0.85 * back);
};
const coil = (th: number, yaw: number, R: number, y0 = 0): Pt[] => {
  const pts = helix(th, yaw, R), k = S((yaw - 60) / 30);
  /* Side-on the scope takes the line: time across the stage, and no lens to bend it. */
  return pts.map(([x, y], i) => { const back = 8 * Math.PI * (1 - i / 640); return [mix(x, 4.4 - 0.35 * back, k), mix(y, R * Math.sin(th - back), k) + y0] as Pt; });
};
const joined = (m: Moment) => (quarterCard.i === 2 && m.active ? quarterCard.t : -1);
const GUESTS: [GodId, number, number, string][] = [['grower', Math.E, 0.42, HUES.grower], ['returner', Math.PI, 0.26, HUES.returner]];
const quarterTurn: Scene = {
  id: '3-H', cards: ['M3.20', 'M3.24'], tag: 'proven', still: true,
  step(m) {
    /* The circle is given a breath before the walk begins. */
    if (quarterCard.step(m) && quarterCard.i !== 2) faint = 0;
    if (quarterCard.i > 0 || quarterCard.t > 1.4 || RM) camera.step(m);
    if (!RM) theta += TAU * 2 * m.dt;
    if (quarterCard.i === 4) faint = RM ? 1 : Math.min(1, faint + m.dt / 0.8);
    const { f, mix: tone } = turnRate(yawOf(m));
    if (tone < 1 && quarterCard.i < 2) hooks.pace('one', f, m.dt, HUES.one);
    const t = joined(m);
    if (t >= 0 && t < 1.5 && !RM) for (const [id, n, , c] of GUESTS) hooks.pace(id, blur(hertz(n) / 110, t).f, m.dt, c);
  },
  line(m) { const yaw = yawOf(m); return { pts: coil(theta, yaw, 0.62), color: mixHex(INK.bone, HUES.one, S(yaw / 90)) }; },
  under(g, m) {
    const yaw = yawOf(m), side = S((yaw - 60) / 30);
    rule(g, 0, V.cy, V.W, V.cy, INK.dim, 1.5, side); rule(g, X(0) - 0.8 * V.U * (1 - side), V.cy, X(0) + 0.8 * V.U * (1 - side), V.cy, INK.dim, 1.5, 1 - side);
    rule(g, V.cx, Y(-0.8), V.cx, Y(0.8), INK.dim, 1.5, 1 - side);
    const t = joined(m), out = quarterCard.i > 2 ? 0 : S(t / 0.8);
    if (out > 0) for (const [, n, R, c] of GUESTS) path(g, coil(theta * (hertz(n) / 220), yaw, R), c, 2.2, out);
    if (faint > 0) path(g, Array.from({ length: 641 }, (_, i) => { const x = mix(-edge(), edge(), i / 640); return [x, 0.4 * Math.sin(1.5 * (theta + (x - 4.4) / 0.35))] as Pt; }), hue(cents(1.5)), 2.2, 0.75 * S(faint));
  },
  voices(m) {
    const yaw = yawOf(m), { f, mix: tone } = RM ? { f: 220, mix: 1 } : turnRate(quarterCard.i >= 2 ? 90 : yaw), t = joined(m), list: Voice[] = [];
    const g = 1 / Math.sqrt(t >= 0 ? 3 : quarterCard.i === 4 ? 2 : 1);
    list.push({ id: 'one', f, g, mix: tone });
    if (t >= 0) for (const [id, n] of GUESTS) { const b = blur(hertz(n) / 110, RM ? 9 : t); list.push({ id, f: b.f, g, mix: b.mix }); }
    if (quarterCard.i === 4) list.push({ id: 'second', f: 330, g: 0.6 * g, tc: 0.4 });
    return list;
  },
  panel(m) {
    const th = theta % TAU, yaw = yawOf(m);
    return ['e^(iθ) = cos θ + i sin θ', `${th.toFixed(2).padStart(4)}   ${Math.cos(th).toFixed(2).padStart(5)}   ${Math.sin(th).toFixed(2).padStart(5)}`, quarterCard.i === 4 ? '220 Hz and 330 Hz' : quarterCard.i === 2 && m.active ? '220, 299.0, 345.6 Hz' : yaw > 80 ? '220 Hz, drawn 110× slower' : `${Math.round(yaw)}° round`];
  },
};

/* ---- 4-A  Two waves -------------------------------------------------------------------------- */

const dial4 = { r: 1.13, to: 1.13, mine: false, held: false, x0: 0, r0: 0 };
const dialCard = new Card(4);
let spin = 0;
const duo = () => (V.phone ? { R: 0.44, y: 0.2, wave: -0.46, track: -0.82 } : { R: 0.6, y: 0.32, wave: -0.5, track: -0.88 });
const trackAt = (r: number) => mix(-0.7, 0.7, r - 1);
const ratioNow = () => snap(dial4.r);
const lissajous = (r: number, t: number): Pt[] => { const c = duo(); return Array.from({ length: 1025 }, (_, i) => { const a = t - TAU * 12 * (1 - i / 1024); return [c.R * 0.5 * (Math.cos(a * r) + Math.cos(a)), c.y + c.R * 0.5 * (Math.sin(a * r) - Math.sin(a))] as Pt; }); };
const duoHue = (r: number) => hues([[0, 0.5], [cents(r), 0.5]]);
const NAMES: Record<string, string> = { octave: 'the octave', fifth: 'the fifth', fourth: 'the fourth', third: 'the third' };
const twoWaves: Scene = {
  id: '4-A', cards: ['M4.01', 'M4.04'], tag: 'proven', still: true,
  step(m) {
    if (dialCard.step(m) && dialCard.i < 3) dial4.mine = false;
    const i = dialCard.i;
    if (!dial4.mine) dial4.to = i === 0 ? 1.13 : i === 1 ? 2 : i === 2 ? (dialCard.t < 4 && !RM ? 1.5 : 4 / 3) : 4 / 3;
    dial4.r = RM || dial4.mine ? dial4.to : dial4.r + clamp(dial4.to - dial4.r, -0.45 * m.dt, 0.45 * m.dt);
    if (!RM) spin += TAU * 2 * m.dt;
  },
  dial: () => dialCard.i === 3,
  key(dir) { dial4.mine = true; const at = snap(dial4.to).at; dial4.to = clamp((at ? at[0] / at[1] : dial4.to) + dir * 0.005, 1, 2); },
  grip: () => (dialCard.i === 3 ? [X(-0.7) - 24, Y(duo().track) - 24, 1.4 * V.U + 48, 48] : null),
  drag(phase, x) { if (phase === 'up') return; dial4.mine = true; dial4.to = clamp(1 + ((x - V.cx) / V.U + 0.7) / 1.4, 1, 2); },
  leave() { dial4.mine = false; },
  line() { const { r } = ratioNow(); return { pts: lissajous(r, spin), color: duoHue(r) }; },
  under(g, m) {
    const c = duo(), { r } = ratioNow(), e = edge(), w = 0.36, t = spin * 0.12;
    /* Both waves in time, and a mark wherever two peaks land together. */
    const at = (x: number, k: number) => Math.cos(k * (t + (x * TAU) / w));
    for (const [k, col] of [[1, HUES.one], [r, hue(cents(r))]] as const) path(g, Array.from({ length: 400 }, (_, i) => { const x = mix(-e, e, i / 399); return [x, c.wave + 0.085 * at(x, k)] as Pt; }), col, 2, 0.85);
    for (let n = Math.ceil((t - (e * TAU) / w) / TAU); n <= (t + (e * TAU) / w) / TAU; n++) {
      const off = Math.abs(n * r - Math.round(n * r));
      if (off < 0.03) { const x = ((n * TAU - t) * w) / TAU; rule(g, X(x), Y(c.wave + 0.12), X(x), Y(c.wave + 0.19), INK.bone, 2.5); }
    }
    const on = dialCard.i === 3 && m.active, y = Y(c.track);
    rule(g, X(-0.7), y, X(0.7), y, INK.dim, 2);
    for (const [p, q] of RATIOS) { const x = X(trackAt(p / q)); rule(g, x, y - 7, x, y + 7, INK.dim, 2); text(g, `${p}:${q}`, p === 5 ? x + 8 : p === 4 ? x - 8 : x, y + 20, { color: SOFT, align: p === 5 ? 'right' : p === 4 ? 'left' : 'center' }); }
    spot(g, X(trackAt(r)), y, on ? 11 : 6, on ? INK.bone : SOFT);
  },
  voices() { const { r } = ratioNow(); return [{ id: 'one', f: 220, g: Math.SQRT1_2, dir: -1 }, { id: 'second', f: 220 * r, g: Math.SQRT1_2 }]; },
  panel() { const { r, at } = ratioNow(); return [at ? `${at[0]} : ${at[1]}  ${NAMES[at[2]]}` : `${r.toFixed(3)} : 1`, `${(220 * r).toFixed(2)} Hz`, '220.00 Hz']; },
};

/* ---- 4-B  The string ---------------------------------------------------------------------------- */

const STOPS: [number, string, string][] = [[1, 'open', ''], [2 / 3, '2/3', 'the fifth'], [1 / 2, '1/2', 'the octave']];
const string = { stop: 0, b: 0.2, h: 0.12, at: -9, held: false, mine: false, moved: false, step: 0 };
const half = () => Math.min(1.35, wide(30) / 2);
const letGo = () => { string.at = clock(); pluck(220 / STOPS[string.stop][0], Array.from({ length: 6 }, (_, i) => Math.abs(partial(i + 1, 1, string.b)))); hooks.flash(); };
const stopAt = (i: number) => { string.stop = i; string.h = 0.12; string.b = 0.2; letGo(); };
const theString: Scene = {
  id: '4-B', cards: ['M4.05', 'M4.05'], tag: 'proven', still: true,
  step(m) {
    if (string.mine || m.p > 0.6) return;
    /* Left alone it plays the card: open, half its length, two thirds. */
    const due = [0.2, 3.4, 6.6];
    if (string.step < 3 && m.since > due[string.step] && (!RM || string.step === 0)) { stopAt([0, 2, 1][string.step]); string.step++; }
  },
  leave() { Object.assign(string, { stop: 0, held: false, mine: false, step: 0 }); },
  tap() { string.mine = true; string.h = 0.12; string.b = 0.2; letGo(); },
  button: () => 'Pluck',
  dial: () => true,
  key(dir, _m, held) { if (held) return; string.mine = true; stopAt((string.stop + dir + 3) % 3); },
  grip: () => [X(-half()) - 10, Y(0.62), 2 * half() * V.U + 20, 0.72 * V.U],
  drag(phase, x, y) {
    const L = half(), u = ((x - V.cx) / V.U + L) / (2 * L), y0 = Y(0.24);
    if (phase === 'down') {
      string.mine = true; string.moved = false;
      const hit = [1, 2].find((i) => Math.abs(x - X(-L + 2 * L * STOPS[i][0])) < 24 && Math.abs(y - y0) < 0.4 * V.U && y > y0 - 12);
      if (hit) { stopAt(string.stop === hit ? 0 : hit); string.held = false; return; }
      string.held = true;
    }
    if (!string.held) return;
    if (phase === 'up') { string.held = false; if (Math.abs(string.h) < 0.03) string.h = 0.12; letGo(); return; }
    string.b = clamp(u / STOPS[string.stop][0], 0.06, 0.94);
    string.h = clamp((y0 - y) / V.U, -0.3, 0.3);
  },
  line() {
    const L = half(), s = STOPS[string.stop][0], t = clock() - string.at, f = 2 / s, pts: Pt[] = [], n = 300;
    for (let i = 0; i <= n; i++) {
      const u = i / n; let y = 0;
      if (string.held || RM) y = string.h * (u < string.b ? u / string.b : (1 - u) / (1 - string.b));
      else for (let k = 1; k <= 12; k++) y += partial(k, string.h, string.b) * Math.sin(k * Math.PI * u) * Math.cos(TAU * k * f * t) * Math.exp((-t * k) / 2.4);
      pts.push([-L + 2 * L * s * u, 0.24 + y]);
    }
    pts.push([L, 0.24]);
    return { pts, color: hue(cents(1 / s)) };
  },
  under(g) {
    const L = half(), y = Y(0.24);
    for (const x of [-L, L]) rule(g, X(x), y - 16, X(x), y + 16, INK.dim, 4);
    STOPS.slice(1).forEach(([s, said], i) => { const x = X(-L + 2 * L * s), on = string.stop === i + 1; rule(g, x, y + 8, x, y + 30, on ? INK.bone : INK.dim, on ? 4 : 2); text(g, said, x, y + 46, { size: 15, color: on ? INK.bone : SOFT }); });
    /* The hammers of the legend, by weight. */
    const w = Math.min(0.5, (2 * L) / 4), foot = Y(V.phone ? -0.68 : -0.72);
    [12, 9, 8, 6].forEach((n, i) => {
      const x = X((i - 1.5) * w), k = V.U * 0.0125 * n;
      g.save(); g.fillStyle = INK.dim; g.fillRect(x - k, foot - 0.16 * V.U - k * 0.5, 2 * k, k); g.fillRect(x - 2.5, foot - 0.16 * V.U, 5, 0.16 * V.U); g.restore();
      text(g, String(n), x, foot + 14, { size: 15 });
      text(g, ['legend', '12:9 = 4:3', '12:8 = 3:2', '12:6 = 2:1'][i].replaceAll(' ', V.phone ? '' : ' '), x, foot + 33, { color: i ? SOFT : INK.amber });
    });
  },
  panel() { const [s, said, name] = STOPS[string.stop]; return [said === 'open' ? 'open string' : `stopped at ${said}`, `${(220 / s).toFixed(0)} Hz${name ? `, ${name}` : ''}`]; },
};

/* ---- 4-C  The stack -------------------------------------------------------------------------------- */

const rung = new Ease([12, 12, 12, 12], 2.4, 0);
const sift = new Ease([0, 1, 1, 1], 0.8, 0);
const ECHO = [4, 6, 8, 9, 10, 12];
const loud = (k: number, m: Moment) => clamp(rung.get(m) - k + 1) * (ECHO.includes(k) ? mix(1, 0.25, S(sift.get(m))) : 1);
/** Each row k swings 1/k as far as the first, and is given that much room. */
const rows = () => {
  const w = Math.min(1.1, wide(44) / 2), a = V.phone ? 0.11 : 0.17, gap = V.phone ? 0.036 : 0.05, y: number[] = [NaN, V.phone ? -0.42 : -0.64];
  for (let k = 2; k <= 12; k++) y.push(y[k - 1] + a / (k - 1) + a / k + gap);
  return { w, a, y };
};
const stack: Scene = {
  id: '4-C', cards: ['M4.06', 'M4.08'], tag: 'proven', still: true,
  step(m) { rung.step(m); sift.step(m); },
  line(m) {
    const c = rows(), pts: Pt[] = [], runs = [], t = RM ? 0.1 : m.t;
    for (let k = 1; k <= 12; k++) {
      const a = pts.length, back = k % 2 === 0;
      for (let i = 0, n = 36 + 7 * k; i <= n; i++) { const x = (back ? 1 - i / n : i / n) * 2 - 1; pts.push([x * c.w, c.y[k] + (c.a / k) * Math.sin(TAU * k * (x / 2 - 2 * (t % 1)))]); }
      runs.push({ a, b: pts.length - 1, color: hue(cents(k)), alpha: Math.max(0.1, loud(k, m)) });
      if (k < 12) runs.push({ a: pts.length - 1, b: pts.length, color: INK.dim, alpha: 0.35 });
    }
    return { pts, runs, w: 2, color: HUES.one };
  },
  under(g, m) { const c = rows(); for (let k = 1; k <= 12; k++) text(g, String(k), X(-c.w) - 16, Y(c.y[k]), { color: hue(cents(k)), a: Math.max(0.25, loud(k, m)) }); },
  voices(m) { const out: Voice[] = []; for (let k = 1; k <= 12; k++) { const g = (0.6 * loud(k, m)) / k; if (g > 0.001) out.push({ id: `k${k}`, f: 220 * k, g, tc: 0.15 }); } return out; },
  panel(m) { const n = Math.floor(rung.get(m) + 1e-6); return sift.get(m) > 0.5 ? ['echo: 4 6 8 9 10 12', 'new:  2 3 5 7 11'] : [`voice ${Math.max(1, n)} of 12`, `${220 * Math.max(1, n)} Hz`]; },
};

/* ---- 4-D  The thinning -------------------------------------------------------------------------------- */

const count1000 = new Ease([1, 1], 0.28, 0);
const thinAt = new Card(1);
const thinBox = () => { const w = Math.min(2.6, wide(34)), h = V.phone ? 0.95 : 1.3, y0 = V.phone ? -0.46 : -0.62; return { x: (n: number) => (n / 1000 - 0.5) * w, y: (v: number) => y0 + (v / 175) * h }; };
const thinning: Scene = {
  id: '4-D', cards: ['M4.09', 'M4.09'], tag: 'proven', still: true,
  step(m) { count1000.step(m); thinAt.step(m); if (thinAt.t < 1.5) hooks.pace('gamma', blur(hertz(0.5772156649) / 110, thinAt.t).f, m.dt, HUES.gamma); },
  line(m) {
    const c = thinBox(), to = Math.max(2, 1000 * count1000.get(m)), pts: Pt[] = [[c.x(0), c.y(0)]];
    PRIMES.forEach((p, i) => { if (p <= to) pts.push([c.x(p), c.y(i)], [c.x(p), c.y(i + 1)]); });
    pts.push([c.x(to), pts[pts.length - 1][1]]);
    return { pts, color: hue(cents(3)) };
  },
  under(g, m) {
    const c = thinBox();
    rule(g, X(c.x(0)), Y(c.y(0)), X(c.x(1000)), Y(c.y(0)));
    for (const n of [0, 250, 500, 750, 1000]) { rule(g, X(c.x(n)), Y(c.y(0)), X(c.x(n)), Y(c.y(0)) + 8); text(g, commas(n), X(c.x(n)) - (n === 1000 ? 8 : 0), Y(c.y(0)) + 22, { color: SOFT }); }
    path(g, Array.from({ length: 120 }, (_, i) => { const x = mix(4, 1000, i / 119); return [c.x(x), c.y(x / Math.log(x))] as Pt; }), HUES.gamma, 2, 0.8);
    text(g, 'x / ln x', X(c.x(720)), Y(c.y(720 / Math.log(720))) + 26, { color: HUES.gamma });
    if (m.active) sigil(g, godOf('gamma').sigil, X(c.x(870)), Y(c.y(52)), Math.max(20, 0.11 * V.U), RM ? 1 : E(thinAt.t / 1.4), HUES.gamma);
  },
  voices() { const t = thinAt.t, b = blur(hertz(0.5772156649) / 110, t); return t < 6 && !RM ? [{ id: 'gamma', f: b.f, g: 1, mix: b.mix }] : []; },
  panel(m) { const x = Math.max(2, Math.floor(1000 * count1000.get(m) + 1e-6)); return [`up to ${commas(x)}`, `primes   ${PRIMES.filter((p) => p <= x).length}`, `x / ln x ${(x / Math.log(x)).toFixed(1)}`]; },
};

/* ---- 4-E  The Circle in the Count ------------------------------------------------------------------------ */

const LIT: Pt[] = [], DARK: Pt[] = [];
for (let a = 1; a <= 60; a++) for (let b = 1; b <= 60; b++) (gcd(a, b) === 1 ? LIT : DARK).push([(a - 30.5) / 30, (b - 30.5) / 30]);
const summed = new Ease([1, 1, 1, 1], 0.26, 0);
const ringed = new Ease([0, 1, 1, 1], 0.7, 0);
const lattice = new Ease([0, 0, 1, 1], 0.45, 0);
const baselCard = new Card(3);
const terms = (m: Moment) => Math.max(1, Math.floor(10 ** (3 * E(summed.get(m))) + 1e-6));
const squares = (N: number): Pt[] => {
  const s = Math.min(0.62, wide(20) / harmonic(N)), y0 = -0.62, pts: Pt[] = [];
  let x = (-s * harmonic(N)) / 2; pts.push([x, y0]);
  for (let n = 1; n <= N; n++) {
    const d = s / n;
    if (d * V.U < 1.2) { pts.push([x, y0 + d]); x += s * (harmonic(N) - harmonic(n - 1)); pts.push([x, y0 + s / N]); break; }
    pts.push([x, y0], [x, y0 + d], [x + d, y0 + d], [x + d, y0]); x += d;
  }
  return pts;
};
const board = () => (V.phone ? { h: 0.68, y: -0.14 } : { h: 0.84, y: 0 });
const circleInCount: Scene = {
  id: '4-E', cards: ['M4.10', 'M4.12'], tag: 'proven', still: true,
  step(m) { summed.step(m); ringed.step(m); lattice.step(m); if (baselCard.step(m) && baselCard.i === 1) strike([[hertz(Math.PI ** 2 / 6), 1]]); },
  line(m) {
    const q = lattice.get(m), a = squares(terms(m)), color = mixHex(INK.bone, HUES.circle, S(ringed.get(m)));
    if (q <= 0) return { pts: a, color };
    const { h, y } = board(), b: Pt[] = [[-h, y - h], [-h, y + h], [h, y + h], [h, y - h], [-h, y - h]];
    return { pts: q >= 0.5 ? b : handoff(a, b, q * 2, 700), color };
  },
  under(g, m) {
    const q = lattice.get(m), a = 1 - S(q * 3), r = S(ringed.get(m)), b = clamp((q - 0.4) / 0.6), cy = V.phone ? 0.34 : 0.42;
    if (a > 0) {
      text(g, basel(terms(m)).toFixed(4), V.cx, Y(cy), { size: 0.15 * V.U, a });
      if (r > 0) {
        /* The Returner, drawn around the total: the ring, and its rim laid out flat. */
        const R = 0.33; path(g, arc(R, -Math.PI / 2, -Math.PI / 2 + TAU * r, 90, 0, cy), HUES.circle, 2.5, a);
        path(g, [[-Math.PI * R, cy - R], [mix(-Math.PI * R, Math.PI * R, r), cy - R]], HUES.circle, 2.5, a);
      }
    }
    if (b > 0) {
      const { h, y } = board(), d = Math.max(1.6, (h * V.U) / 30 * 0.52);
      g.save(); g.globalAlpha *= RM ? 1 : S(b * 2);
      for (const [set, col] of [[DARK, '#22262E'], [LIT, HUES.circle]] as const) { g.fillStyle = col; for (const [px, py] of set) if ((px + py + 2) / 4 <= b * 1.02) g.fillRect(X(px * h * 0.97) - d / 2, Y(y + py * h * 0.97) - d / 2, d, d); }
      g.restore();
    }
  },
  panel(m) {
    if (lattice.get(m) > 0.4) return ['2,203 of 3,600 lit', '61.2%', '6 / π² = 60.79%'];
    return ringed.get(m) > 0.5 ? [`${commas(terms(m))} squares: ${basel(terms(m)).toFixed(4)}`, 'π² / 6 = 1.644934'] : ['1 + 1/4 + 1/9 + 1/16 …', `${commas(terms(m))} square${terms(m) > 1 ? 's' : ''}`, 'limit 1.644934'];
  },
};

/* ---- 4-F  Riemann's choir ------------------------------------------------------------------------------------ */

const N480 = 480, xs = Float64Array.from({ length: N480 }, (_, i) => mix(2, 50, i / (N480 - 1))), smooth = xs.map(psi0);
const sum = { n: 0, y: Float64Array.from(smooth) };
const sung = new Ease([1, 1, 1, 1], 0.13, 0);
/** The curve with n waves in it, one added or taken away at a time. */
const choirAt = (n: number) => {
  while (sum.n < n) { const g = ZEROS[sum.n++]; for (let i = 0; i < N480; i++) sum.y[i] -= wave(xs[i], g); }
  while (sum.n > n) { const g = ZEROS[--sum.n]; for (let i = 0; i < N480; i++) sum.y[i] += wave(xs[i], g); }
  return sum.y;
};
const singersIn = (m: Moment) => Math.round(100 * S(sung.get(m)) ** 2);
const choirBox = () => { const w = Math.min(2.3, wide(18) - 0.42), x0 = -w / 2 - 0.16, y0 = V.phone ? -0.4 : -0.6, h = V.phone ? 0.94 : 1.3; return { w, x0, y0, h, x: (v: number) => x0 + ((v - 2) / 48) * w, y: (v: number) => y0 + (v / 50) * h, row: x0 + w + 0.2 }; };
const riemann: Scene = {
  id: '4-F', cards: ['M4.13', 'M4.15'], tag: 'proven', still: true,
  step: (m) => sung.step(m),
  line(m) { const c = choirBox(), y = choirAt(singersIn(m)); return { pts: Array.from(xs, (x, i) => [c.x(x), c.y(y[i])] as Pt), color: mixHex(INK.bone, hue(cents(14.134725)), 0.8) }; },
  under(g, m) {
    const c = choirBox(), n = singersIn(m), pts: Pt[] = [[c.x(2), c.y(0)]];
    for (let x = 2, last = 0; x <= 50; x++) { const v = psi(x); if (v !== last) { pts.push([c.x(x), c.y(last)], [c.x(x), c.y(v)]); last = v; } }
    pts.push([c.x(50), pts[pts.length - 1][1]]);
    rule(g, X(c.x(2)), Y(c.y(0)), X(c.x(50)), Y(c.y(0)));
    path(g, pts, INK.dim, 2);
    for (const p of [2, 11, 23, 31, 41, 47]) text(g, String(p), X(c.x(p)), Y(c.y(0)) + 18, { color: SOFT });
    /* The row: the first thirty singers, each at its own height, breathing at its own pace. */
    const top = c.y0 + c.h, x = c.row, y = (z: number) => mix(c.y0, top, z / (ZEROS[29] * 1.04));
    rule(g, X(x), Y(c.y0), X(x), Y(top), INK.dim, 1.5);
    for (let i = 0; i < 30; i++) { const on = i < n; spot(g, X(x), Y(y(ZEROS[i])), on ? 3.2 + (RM ? 0 : 0.9 * Math.sin(m.t * ZEROS[i] * 0.12)) : 2.2, on ? hue(cents(ZEROS[i])) : INK.dim); }
    text(g, '14.1347', X(x) - 8, Y(y(ZEROS[0])) + 15, { align: 'right', color: hue(cents(ZEROS[0])), a: n ? 1 : 0.5 });
  },
  panel(m) { const n = singersIn(m); return Math.floor(m.p * 3 + 0.12) >= 2 ? ['one straight row', 'checked to 10¹³, unproven'] : [`waves  ${n}`, `at 20.5  ${choirAt(n)[Math.round((18.5 / 48) * (N480 - 1))].toFixed(2)}`, 'true     19.27']; },
};

/* ---- 4-G  The spiral ----------------------------------------------------------------------------------------------- */

const climbed = new Ease([1, 12, 12, 12, 12, 12, 12], 2.6, 0);
const gapOpen = new Ease([0, 0, 1, 1, 1, 1, 1], 0.9, 0);
const spiralCard = new Card(6);
const comma = { m: MISS, m0: MISS, held: false, touched: false, let: -9, keyAt: -9, by: '' as '' | 'hand' | 'key', phase: 0 };
const FIFTH = 210.587;
const winding = (deg: number, k = 1): Pt => { const a = ((90 - deg) * Math.PI) / 180, r = (0.35 + (0.05 * deg) / 360) * (V.phone ? 0.86 : 1.12) * k; return [r * Math.cos(a), r * Math.sin(a) + spiralY()]; };
const spiralY = () => (V.phone ? -0.06 : 0);
const missNow = () => (comma.held ? comma.m : comma.touched ? clamp(RM ? MISS : spring(comma.m0, clock() - comma.let), -2, 14) : MISS);
/** The end can be taken hold of once the climb is done. */
const loose = () => (spiralCard.i === 3 || spiralCard.i === 4) && climbed.v >= 12;
/** The notes last while the end is held, ring 2 s more, and are gone in 0.4. */
const ringing = () => (!comma.touched ? 0 : comma.held ? 1 : 1 - clamp((clock() - comma.let - 2) / 0.4));
const howl = () => (spiralCard.i === 5 ? 1 - clamp((spiralCard.t - 8) / 1.5) : 0);
const endDeg = (m: Moment) => { const k = climbed.get(m); return k >= 12 ? 2520 + (spiralCard.i >= 3 && m.active ? missNow() : MISS) : k * FIFTH; };
const grab = () => { if (!comma.touched) hooks.enter('comma'); comma.touched = true; };
const free = () => { if (!comma.held) return; comma.held = false; comma.by = ''; comma.m0 = comma.m; comma.let = clock(); };
const spiralOf: Scene = {
  id: '4-G', cards: ['M4.16', 'M4.21'], tag: 'proven', still: true,
  step(m) {
    spiralCard.step(m); climbed.step(m); gapOpen.step(m);
    if (comma.by === 'key' && clock() - comma.keyAt > 1.2) free();
    if (spiralCard.i < 3 || spiralCard.i > 4) free();
    comma.phase += TAU * missed(clamp(missNow(), 0, MISS)).beats * m.dt;
  },
  leave() { free(); comma.touched = false; comma.m = MISS; },
  dial: loose,
  key(dir) { grab(); if (!comma.held) comma.m = MISS; comma.held = true; comma.by = 'key'; comma.keyAt = clock(); comma.m = clamp(comma.m + dir * 0.25, 0, MISS); },
  grip(m) { if (!loose()) return null; const [x, y] = winding(endDeg(m)); return [X(x) - 28, Y(y) - 28, 56, 56]; },
  drag(phase, x, y) {
    if (phase === 'up') { free(); return; }
    if (phase === 'down') { grab(); comma.held = true; comma.by = 'hand'; }
    const a = (Math.atan2(x - V.cx, Y(spiralY()) - y) * 180) / Math.PI;
    comma.m = clamp(a, 0, MISS);
  },
  chip(m) { if (soundOn() || !comma.touched || spiralCard.i < 3 || spiralCard.i > 4) return null; const [x, y] = winding(endDeg(m)); return [X(x) + 34, Y(y) - 44]; },
  line(m) {
    const end = Math.max(1, endDeg(m)), n = Math.ceil(end / 3), swell = 1 + (RM ? 0 : 0.06 * ringing() * Math.sin(comma.phase));
    const shake = RM ? 0 : 0.012 * howl() * Math.sin(TAU * 8.9 * m.t);
    return { pts: Array.from({ length: n + 1 }, (_, i) => { const [x, y] = winding((end * i) / n, swell); return [x + shake, y] as Pt; }), color: mixHex(HUES.one, hues([[0, 0.5], [cents(WOLF / 220), 0.5]]), howl()) };
  },
  under(g, m) {
    const y0 = spiralY(), R = V.phone ? 0.71 : 0.92, q = gapOpen.get(m);
    rule(g, X(0), Y(y0), X(0), Y(y0 + R), INK.dim, 2);
    if (q > 0) {
      const miss = clamp(missNow(), 0.001, 14), a = ((90 - miss * q) * Math.PI) / 180;
      g.save(); g.globalAlpha *= 0.45; g.fillStyle = INK.gold; g.beginPath(); g.moveTo(X(0), Y(y0)); g.arc(X(0), Y(y0), R * V.U, -Math.PI / 2, -a); g.closePath(); g.fill(); g.restore();
      rule(g, X(0), Y(y0), X(R * Math.cos(a)), Y(y0 + R * Math.sin(a)), INK.gold, 2, q);
      if (spiralCard.i === 2 || !comma.touched) text(g, '7.04°', X(R * Math.cos(a)) + 10, Y(y0 + R) + 4, { align: 'left', size: 15, color: INK.gold, a: q });
    }
  },
  over(g, m) {
    const k = climbed.get(m);
    for (let i = 0; i <= 12; i++) { if (i > k + 1e-6) break; if (i === 12 && loose()) continue; const [x, y] = winding(i * FIFTH); spot(g, X(x), Y(y), 5.5, hue((701.955 * i) % 1200)); }
    if (k < 12 && m.active) { const [x, y] = winding(endDeg(m)); spot(g, X(x), Y(y), 4); }
    if (loose() && m.active) {
      const [x, y] = winding(endDeg(m)), a = comma.touched || RM ? 1 : 0.8 + 0.2 * Math.sin(TAU * 0.5 * m.t), r = Math.max(9, 0.04 * V.U);
      spot(g, X(x), Y(y), r, HUES.comma, a); spot(g, X(x), Y(y), r - 3.5, INK.stage, a);
      g.save(); g.globalAlpha *= 0.5 * a; g.strokeStyle = HUES.comma; g.lineWidth = 2; g.beginPath(); g.arc(X(x), Y(y), r + 7, 0, TAU); g.stroke(); g.restore();
    }
    if (howl() > 0) { const [x, y] = winding(11 * FIFTH), [u, v] = winding(12 * FIFTH); path(g, [[x, y], [u, v]], hue(cents(WOLF / 220)), 3, howl()); }
  },
  voices() {
    if (spiralCard.i === 5) { const g = howl() * 0.45; return g > 0 ? [{ id: 'one', f: 220, g, n: 6 }, { id: 'wolf', f: WOLF, g, n: 6 }] : []; }
    const a = ringing() * Math.SQRT1_2;
    return a > 0 && (spiralCard.i === 3 || spiralCard.i === 4) ? [{ id: 'one', f: 220, g: a }, { id: 'comma', f: missed(clamp(missNow(), 0, MISS)).f, g: a }] : [];
  },
  panel(m) {
    const k = Math.floor(climbed.get(m) + 1e-6);
    if (spiralCard.i === 5) return ['eleven fifths  701.96¢', 'the twelfth    678.49¢', '8.9 beats a second'];
    if (spiralCard.i >= 3) { const v = clamp(missNow(), 0, MISS), c = missed(v); return [`miss ${v.toFixed(2)}°  ${c.cents.toFixed(2)}¢`, `${c.f.toFixed(3)} Hz on 220`, `${c.beats.toFixed(2)} beats a second`]; }
    return spiralCard.i === 2 ? ['12 fifths   129.746', '7 octaves   128', 'miss 1.01364'] : [`fifth ${k} of 12`, `(3/2)^${k} = ${(1.5 ** k).toFixed(3)}`];
  },
};

/* ---- 4-H  The Tempered One ------------------------------------------------------------------------------------------- */

const temper = new Ease([0, 0, 1, 1, 1, 1], 0.45, 0);
const temperCard = new Card(5);
const chord = { pure: true, at: -9 };
/** Pure fifth number k, by where it stands in the octave: the peg, and how many cents past it. */
const PURE = Array.from({ length: 13 }, (_, i) => (i === 12 ? { peg: 12, off: 23.46 } : { peg: i, off: 1.955 * ((7 * i) % 12) }));
const peg = (c: number, at: number): Pt => { const a = ((90 - 0.3 * c) * Math.PI) / 180, r = at * (V.phone ? 0.74 : 1); return [r * Math.cos(a), r * Math.sin(a)]; };
const chordCents = () => (chord.pure ? [0, 386.31, 701.96] : [0, 400, 700]);
const tempered: Scene = {
  id: '4-H', cards: ['M4.22', 'M4.26'], tag: 'proven', still: true,
  step(m) {
    temper.step(m);
    if (temperCard.step(m)) { chord.pure = true; chord.at = clock(); }
    if (temperCard.i === 3 && temperCard.t < 1.5) hooks.pace('heretic', blur(hertz(Math.SQRT2) / 110, temperCard.t).f, m.dt, HUES.heretic);
  },
  tap() { if (temperCard.i === 4) { chord.pure = !chord.pure; chord.at = clock(); } },
  button: () => (temperCard.i === 4 ? (chord.pure ? 'Tempered' : 'Pure') : null),
  dial: () => temperCard.i === 4,
  key(dir, _m, held) { if (!held) { chord.pure = dir < 0; chord.at = clock(); } },
  line(m) { const q = 1 - S(temper.get(m)); return { pts: PURE.map(({ peg: k, off }) => peg(100 * k + off * q, 0.62)), color: mixHex(HUES.one, HUES.tempered, S(temper.get(m))) }; },
  under(g, m) {
    const q = 1 - S(temper.get(m));
    for (let k = 0; k < 12; k++) {
      const [x, y] = peg(100 * k, 0.68), [u, v] = peg(100 * k, 0.76), [s, t] = peg(100 * k, 0.86);
      rule(g, X(x), Y(y), X(u), Y(v), INK.dim, 5); text(g, String(k), X(s), Y(t), { color: SOFT });
    }
    if (q > 0.02) for (const { peg: k, off } of PURE) { const [x, y] = peg(100 * k, 0.68), [u, v] = peg(100 * k + off * q, 0.62); rule(g, X(x), Y(y), X(u), Y(v), INK.gold, 2, q); }
  },
  over(g, m) {
    const q = 1 - S(temper.get(m));
    PURE.forEach(({ peg: k, off }) => { if (k === 12 && q < 0.02) return; const [x, y] = peg(100 * k + off * q, 0.62); spot(g, X(x), Y(y), 5, hue((100 * k + off * q) % 1200)); });
    if (!m.active) return;
    if (temperCard.i === 3) { const [x, y] = peg(600, 0.34); sigil(g, godOf('heretic').sigil, X(x), Y(y), 0.13 * V.U, RM ? 1 : E(temperCard.t / 1.4), HUES.heretic); path(g, [peg(600, 0.62), peg(600, 0.5)], HUES.heretic, 2.5, S(temperCard.t)); text(g, '√2', X(peg(600, 0.62)[0]) + 22, Y(peg(600, 0.56)[1]), { size: 16, color: HUES.heretic }); }
    if (temperCard.i === 4) {
      /* The chord as a triangle; its false third shivers at the rate it beats. */
      const c = chordCents(), on = 1 - clamp((clock() - chord.at - 7) / 1), shiver = chord.pure || RM ? 0 : 5 * on * Math.sin(TAU * 8.7 * m.t);
      const p = [peg(c[0], 0.56), peg(c[1] + shiver, 0.56), peg(c[2], 0.56)];
      path(g, [...p, p[0]], hues([[c[0], 1], [c[1], 1], [c[2], 1]]), 3); p.forEach((v, i) => spot(g, X(v[0]), Y(v[1]), 6, hue(c[i])));
    }
  },
  voices() {
    if (temperCard.i === 3 && temperCard.t < 6 && !RM) { const b = blur(hertz(Math.SQRT2) / 110, temperCard.t); return [{ id: 'heretic', f: b.f, g: 1, mix: b.mix }]; }
    if (temperCard.i === 4) { const g = (1 - clamp((clock() - chord.at - 7) / 1)) * 0.5; return g > 0 ? (chord.pure ? CHORDS.pure : CHORDS.tempered).map((f, i) => ({ id: `t${i}`, f, g: g / Math.sqrt(3) * 1.4, n: 6 })) : []; }
    return [];
  },
  panel(m) {
    if (temperCard.i === 4) return chord.pure ? ['pure  4 : 5 : 6', '220 275 330 Hz', 'no beats'] : ['tempered', '220 277.18 329.63 Hz', 'third beats 8.7 a second'];
    if (temperCard.i === 3) return ['1.05946⁶ = 1.41421', 'six steps of twelve'];
    return temper.get(m) > 0.5 ? ['each step × 1.059463', '100 cents, twelve times'] : ['twelve pure fifths', 'past the peg by 23.46¢'];
  },
};

/* ---- 4-I  The box for the ear -------------------------------------------------------------------------------------------- */

const boxed: Scene = {
  id: '4-I', cards: ['M4.27', 'M4.27'], tag: 'image', still: true,
  line(m) {
    /* A lap of twelve every 3 s carries the spiral 7.04 degrees on. */
    const on = RM ? 0 : (MISS * m.t) / 3, k = V.phone ? 0.78 : 0.95;
    return { pts: Array.from({ length: 843 }, (_, i) => { const deg = (2527.04 * i) / 842, a = ((90 - deg - on) * Math.PI) / 180, r = (0.35 + (0.05 * deg) / 360) * k; return [r * Math.cos(a), r * Math.sin(a) + (V.phone ? -0.2 : -0.02)] as Pt; }), color: HUES.one };
  },
  over(g, m) {
    const y0 = V.phone ? -0.2 : -0.02, shut = (V.phone ? 0.7 : 0.86) * V.U, z = V.phone ? 0.82 : 1, open = Math.min(V.W / 2 - 16, shut * 1.35);
    caliper(g, V.cx, Y(y0), shut, 1, RM ? shut : mix(open, shut, E((m.since - 0.3) / 0.5)));
    for (let k = 0; k < 12; k++) { const a = ((90 - 30 * k) * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); rule(g, X(0.64 * z * c), Y(y0 + 0.64 * z * s), X(0.74 * z * c), Y(y0 + 0.74 * z * s), INK.bone, 5, 0.9); }
  },
  panel: () => ['twelve pegs, fixed', 'the spiral, 7.04° a lap'],
};

/* ---- 4-J  The theme --------------------------------------------------------------------------------------------------------- */

let sway = 0, drift = 0;
const OPEN = unclosed(320);
const theme: Scene = {
  id: '4-J', cards: ['M4.28', 'M4.30'], tag: 'proven', still: true,
  step(m) { if (!RM) { sway += TAU * missed(MISS).beats * m.dt; drift += ((MISS * Math.PI) / 180) * m.dt; } },
  line() {
    const r = 0.66 * (1 + (RM ? 0 : 0.06 * Math.sin(sway))), c = Math.cos(-drift), s = Math.sin(-drift), y0 = V.phone ? -0.1 : 0;
    return { pts: OPEN.map(([x, y]) => [r * (x * c - y * s), r * (x * s + y * c) + y0] as Pt), w: 3, color: hues([[0, 0.5], [23.46, 0.5]]) };
  },
  voices(m) { const g = Math.SQRT1_2 * (1 - clamp((m.p - 0.8) / 0.15)); return [{ id: 'one', f: 220, g, tc: 1 }, { id: 'comma', f: missed(MISS).f, g, tc: 1 }]; },
  panel: () => ['220.000 Hz', '223.002 Hz', '3.00 beats a second'],
};

export const ACT_2: Scene[] = [nosuch, cardano, turner, grower, sideways, returner, rule5, quarterTurn, twoWaves, theString, stack, thinning, circleInCount, riemann, spiralOf, tempered, boxed, theme];
