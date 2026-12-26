/**
 * The Song That Cannot Close, Act I, The Count: the prologue's box, Zero,
 * One and the Count, and the breaking of the line. Ten scenes, each named
 * and numbered as in the build spec, its math in math.ts.
 */
import { E, MISSES, S, TAU, cantorList, clamp, countAt, dot, flip, harmonic, landing, mix, pace, type Pt } from './math';
import { INK, MONO, DISPLAY, RM, V, X, Y, edge, caliper, rule, spot, text, type Moment, type Scene } from './stage';
import { click, db, train } from './sound';

/** What mount.ts lends the scenes: a click's twin on screen, and the caliper's first reading (it returns in Act III). */
export const hooks = { flash: () => {}, tick: () => {}, solid: (_dt: number) => {} };
export let firstReading: { x: number; y: number; clockTime: number } | null = null;

const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const ring = (R: number): Pt[] => Array.from({ length: 181 }, (_, i) => [R * Math.cos((TAU * i) / 180), R * Math.sin((TAU * i) / 180)] as Pt);
const two = (x: number) => (x < 0 ? '-' : ' ') + Math.abs(x).toFixed(2);
const four = (x: number) => (x < 0 ? '-' : ' ') + Math.abs(x).toFixed(4);
const commas = (n: number) => n.toLocaleString('en-US');

/* ---- P-A  The drifting dot ------------------------------------------- */

const read = { at: -9, x: 0, y: 0, done: false, any: false, jump: 0, armed: true };
const drift = (m: Moment) => {
  const k = 1 - S(seg(m.p, 0.85, 1));
  const at = (t: number): Pt => { const [x, y] = dot(t); return [(x / 4) * k, (y / 4) * k]; };
  return { k, at, now: m.t + read.jump };
};
const measure = (m: Moment) => {
  if (m.p >= 0.85 || (!read.done && m.t - read.at < 0.22 && !RM)) return;
  read.at = m.t; read.done = false;
};
const drifting: Scene = {
  id: 'P-A', cards: ['P.01', 'P.05'], tag: 'image',
  grid: () => 1,
  line(m) {
    const d = drift(m), n = 240, len = 6 * d.k;
    return { pts: Array.from({ length: n + 1 }, (_, i) => d.at(d.now - len * (1 - i / n))) };
  },
  step(m) {
    if (m.rest > 0.18) { if (read.armed) { read.armed = false; measure(m); } } else read.armed = true;
    if (!read.done && read.at > -9 && (RM || m.t - read.at >= 0.22)) {
      const [x, y] = dot(m.t + read.jump);
      read.x = x; read.y = y; read.done = true; read.any = true;
      firstReading ??= { x, y, clockTime: Date.now() };
      /* With the clock held, the dot still will not wait: it moves on after each reading. */
      if (RM) read.jump += 0.9;
      click(); hooks.flash();
    }
  },
  tap: measure,
  over(g, m) {
    const d = drift(m), [x, y] = d.at(d.now), sx = X(x), sy = Y(y);
    const fade = 1 - seg(m.p, 0.85, 0.95);
    const u = V.U / 4, shut = Math.max(9, 0.1 * V.U);
    if (!read.done && read.at > -9) caliper(g, sx, sy, shut, fade, mix(0.5 * V.U, shut, E((m.t - read.at) / 0.22)));
    if (!read.any || !read.done) return;
    const px = V.cx + read.x * u, py = V.cy - read.y * u;
    const off = Math.hypot(dot(d.now)[0] - read.x, dot(d.now)[1] - read.y);
    rule(g, px, py, sx, sy, INK.dim, 1.5, fade);
    caliper(g, px, py, shut, fade);
    /* On a phone the print sits under the jaws; with more room, beside them, on the wider side. */
    if (V.phone) {
      const mid = clamp(px, 100, V.W - 100), foot = py + shut + 18;
      text(g, `x = ${two(read.x).trim()}   y = ${two(read.y).trim()}`, mid, foot, { a: fade });
      text(g, `off by ${off.toFixed(2)}`, mid, foot + 19, { color: '#9AA1AE', a: fade });
      return;
    }
    const right = px < V.W / 2, tx = right ? px + shut + 34 : px - shut - 34, align = right ? 'left' : 'right';
    text(g, `x = ${two(read.x).trim()}   y = ${two(read.y).trim()}`, tx, py - 9, { size: 15, align, a: fade });
    text(g, `off by ${off.toFixed(2)}`, tx, py + 12, { size: 13, align, color: '#9AA1AE', a: fade });
  },
  panel(m) {
    const [x, y] = dot(drift(m).now);
    return [`x(t) = ${four(x)}`, `y(t) = ${four(y)}`, read.any ? `read   ${two(read.x)}, ${two(read.y)}` : 'read'];
  },
};

/* ---- 1-A  The hollow ------------------------------------------------- */

/* On a phone the ring draws in as the ledger is written, so both columns keep their room. */
const hollow = (p: number) => 0.6 * S(p / 0.4) * (V.phone ? mix(1, 0.68, S(seg(p, 0.35, 0.5))) : 1);
const LEDGER: [string, 'fortune' | 'debt' | 'ring', number][] = [['12 − 0 = 12', 'fortune', 0], ['−12 − 0 = −12', 'debt', 0], ['12 × 0 = 0', 'ring', 0], ['12 + 0 = 12', 'fortune', 1]];
const wrote = [-1, -1, -1, -1];
const zero: Scene = {
  id: '1-A', cards: ['M1.01', 'M1.04'], tag: (m) => (m.p >= 0.35 ? 'proven' : 'image'),
  grid: (m) => 1 - clamp(m.p / 0.15),
  line: (m) => ({ pts: ring(hollow(m.p)) }),
  step(m) { LEDGER.forEach((_, i) => { const on = m.p >= 0.35 + 0.15 * i; if (!on) wrote[i] = -1; else if (wrote[i] < 0) wrote[i] = performance.now() / 1000; }); },
  over(g, m) {
    const a = S(seg(m.p, 0.33, 0.4)), R = hollow(m.p) * V.U;
    if (a <= 0) return;
    const gap = V.phone ? 10 : 46, size = V.phone ? 13 : 20, lh = size * 2.1;
    const xl = V.cx - R - gap, xr = V.cx + R + gap, y0 = V.cy - lh * 0.5;
    text(g, 'fortune', xl, y0 - lh, { align: 'right', color: '#9AA1AE', a });
    text(g, 'debt', xr, y0 - lh, { align: 'left', color: '#9AA1AE', a });
    LEDGER.forEach(([s, col, row], i) => {
      if (wrote[i] < 0) return;
      const q = RM ? 1 : clamp((performance.now() / 1000 - wrote[i]) / 0.5), shown = s.slice(0, Math.ceil(s.length * q));
      g.font = `600 ${size}px ${MONO}`;
      const w = g.measureText(s).width;
      const x = col === 'fortune' ? xl - w : col === 'debt' ? xr : V.cx - w / 2;
      text(g, shown, x, col === 'ring' ? V.cy : y0 + row * lh, { size, align: 'left' });
    });
  },
  panel: (m) => (m.p >= 0.35 ? ['a + 0 = a', 'a − 0 = a', 'a × 0 = 0'] : ['0']),
};

/* ---- 1-B  The step --------------------------------------------------- */

const one: Scene = {
  id: '1-B', cards: ['M1.05', 'M1.07'], tag: 'image',
  line(m) {
    const q = S(m.p / 0.5), r = ring(hollow(1));
    return { pts: r.map(([x, y], i) => [x * (1 - q), mix(y, 0.25 - (0.5 * i) / (r.length - 1), q)] as Pt) };
  },
  panel: (m) => (m.p < 0.5 ? ['0 → 1'] : ['1', '1 + 1 = 2', '1 + 1 + 1 = 3'].slice(0, 1 + Math.floor(seg(m.p, 0.5, 0.95) * 2.99))),
};

/* ---- 1-C  The Count --------------------------------------------------- */

const spacing = (p: number) => V.W / (8 * 10 ** (6 * S(p)));
let walk = 0, gait = 0;
const count: Scene = {
  id: '1-C', cards: ['M1.08', 'M1.09'], tag: 'proven',
  line(m) {
    const s = spacing(m.p), e = edge();
    /* Under 6 px the ticks sink; under 2 they are one solid line. */
    const h = 0.12 * clamp((s - 2) / 4) + 0.02 * clamp((s - 1.5) / 2);
    if (s < 2) return { pts: [[-e, 0], [e, 0]], w: 2.5 + 0.02 * V.U };
    const pts: Pt[] = [[-e, 0]], half = Math.min(2, s / 2) / V.U;
    for (let i = 0; (i + 0.5) * s < V.W + s; i++) {
      const x = ((i + 0.5) * s - V.cx) / V.U;
      pts.push([x - half, 0], [x, h * ((i + 1) % 10 ? 1 : 1.6)], [x + half, 0]);
    }
    pts.push([e + 0.2, 0]);
    return { pts, w: mix(2.5 + 0.02 * V.U, 2.5, clamp((s - 2) / 4)) };
  },
  step(m) {
    /* Scroll speed is the walker's pace. */
    const c = m.rest > 0.18 ? 0 : pace(m.speed);
    gait += (c - gait) * (1 - Math.exp(-m.dt / 0.08));
    if (gait < 0.5) gait = 0;
    train(Math.round(gait));
    walk += gait * m.dt;
    if (gait * 6 > V.W / 2) { hooks.solid(m.dt); walk %= 1; } else while (walk >= 1) { walk -= 1; hooks.tick(); }
  },
  leave() { gait = 0; train(0); },
  under(g, m) {
    const s = spacing(m.p), n = countAt(m.p);
    text(g, commas(n), V.cx, Y(0.62), { size: Math.min(0.42 * V.U, V.W * 0.13), font: DISPLAY, weight: 700, a: 0.92 });
    for (let k = 1; k <= 1e6; k *= 10) {
      const w = s * k, wide = commas(8 * k).length * 7.8, a = clamp((w - wide - 4) / 6) * clamp((900 - w) / 300);
      if (a <= 0 || k > n * 10) continue;
      for (let i = k; (i - 0.5) * s + wide / 2 < V.W; i += k) text(g, commas(i), (i - 0.5) * s, Y(-0.14) + 8, { color: '#9AA1AE', a });
    }
  },
  panel: (m) => [`n = ${commas(countAt(m.p))}`, 'n + 1, and again'],
};

/* ---- 2-A  The square and the zoom ------------------------------------- */

const zoom = { extra: 0, held: 0, last: 0, edge: [] as number[] };
/** The "+" button and the Right key: a held press carries the depth on, 400 ms a level. */
export const holdZoom = (dir: number) => { zoom.held = dir; };
export const depth = (p: number) => { const k = Math.min(290, 6 * seg(p, 0.5, 1) + zoom.extra + 1e-9); return RM ? Math.floor(k) : k; };
const missAt = MISSES.map(() => -9);
const place = (s: string) => (s.length > 21 ? `${s.slice(0, 7)}…${s.slice(-12)}` : s);
/** The camera: px to one unit, and the value at the stage's middle as an offset from root two. */
function camera(p: number) {
  const k = depth(p), q = S(seg(p, 0.5, 0.58)), wide = V.W / V.U;
  return { k, q, half: Math.exp(mix(Math.log(wide), Math.log(1.2), q)), off: mix(1 - Math.SQRT2, 0, q) };
}
const square: Scene = {
  id: '2-A', cards: ['M2.01', 'M2.03'], tag: 'proven',
  grid: (m) => (1 - seg(m.p, 0.5, 0.6)) * 0.5,
  line(m) {
    const c = camera(m.p), ppu = (V.W / 2 / c.half) * 10 ** c.k / V.U;
    /* Units from the middle of the stage, measured from root two so no depth loses it. */
    const at = (v: number, y: number): Pt => [(v - Math.SQRT2 - c.off) * ppu, y * ppu];
    const a = (Math.PI / 4) * (1 - S(seg(m.p, 0.25, 0.5)));
    const tip: Pt = a < 1e-9 ? [-c.off * ppu, 0] : at(Math.SQRT2 * Math.cos(a), Math.SQRT2 * Math.sin(a));
    if (0.42 * ppu > edge()) return { pts: [[-edge(), 0], tip] };
    return { pts: [at(0, 0), at(1, 0), at(1, 1), at(0, 1), at(0, 0), tip] };
  },
  step(m) {
    if (m.p > 0.5) { zoom.extra = Math.max(0, zoom.extra + (zoom.held * m.dt) / 0.4); } else { zoom.extra = Math.max(0, zoom.extra - m.dt * 20); }
    const k = depth(m.p), half = 1.2 * 10 ** -k, was = 1.2 * 10 ** -zoom.last;
    MISSES.forEach(([a, b], i) => { const d = Math.abs(a / b - Math.SQRT2); if (d < was && d >= half) missAt[i] = performance.now() / 1000; });
    /* A click for each tick the zoom carries off the edge, thinning with depth. */
    if (k !== zoom.last && m.p > 0.5) {
      const lv = Math.floor(k), out = (z: number) => Math.floor(2.4 * 10 ** (lv + 1 - z));
      if (Math.abs(out(k) - out(zoom.last)) > 0 && Math.abs(k - zoom.last) < 1) { click(2000, db(-14) * 0.85 ** k); hooks.flash(); }
    }
    zoom.last = k;
  },
  key(dir) { zoom.extra = Math.max(0, zoom.extra + dir * (RM ? 1 : 0.25)); },
  leave() { zoom.held = 0; zoom.extra = 0; },
  under(g, m) {
    const c = camera(m.p), y0 = V.cy;
    const m0 = Math.floor(c.k) + 1;
    rule(g, 0, y0, V.W, y0);
    /* Two ranks of ticks: the ones in hand and the next ten between them, fading in. */
    for (const [lv, rank] of [[m0, 0], [m0 + 1, 1]] as const) {
      const { f } = landing(lv), w = (V.W / 2 / c.half) * 10 ** (c.k - lv), a = rank ? clamp((w - 6) / 14) : clamp((w - 4) / 6);
      if (a <= 0) continue;
      const mid = V.cx - c.off * (V.W / 2 / c.half) * 10 ** c.k, n0 = Math.ceil((0 - mid) / w + f), n1 = Math.floor((V.W - mid) / w + f);
      const base = Number(landing(lv).below[landing(lv).below.length - 1]);
      for (let j = n0; j <= n1; j++) {
        const x = mid + (j - f) * w, ten = (((base + j) % 10) + 10) % 10 === 0;
        const h = rank ? (ten ? 0 : 7) : ten ? 20 : 12;
        if (h) rule(g, x, y0, x, y0 + h, INK.dim, 1.5, a);
      }
      /* The two ticks either side of the landing point, named. */
      if (!rank && c.q > 0.5 && w > 46) {
        const L = landing(lv), show = clamp((w - 46) / 30), last = (s: string) => (s.length > 8 ? `…${s.slice(-4)}` : s);
        text(g, last(L.below), mid - f * w, y0 + 34, { color: '#9AA1AE', a: show * c.q });
        text(g, last(L.above), mid + (1 - f) * w, y0 + 34, { color: '#9AA1AE', a: show * c.q });
      }
    }
    if (c.q < 1) {
      const u = V.W / 2 / c.half * 10 ** c.k;
      for (const v of [0, 1, 2]) text(g, String(v), V.cx + (v - Math.SQRT2 - c.off) * u, y0 + 34, { color: '#9AA1AE', a: 1 - c.q * 2 });
      const sw = seg(m.p, 0.2, 0.3);
      if (sw > 0) {
        /* The compass arc the diagonal swings down. */
        g.save(); g.globalAlpha *= sw * (1 - c.q); g.strokeStyle = INK.dim; g.lineWidth = 1.5; g.setLineDash([5, 6]);
        g.beginPath(); g.arc(V.cx + (-Math.SQRT2 - c.off) * u, y0, Math.SQRT2 * u, -Math.PI / 4, 0); g.stroke(); g.restore();
      }
    }
  },
  over(g, m) {
    const c = camera(m.p), ppu = (V.W / 2 / c.half) * 10 ** c.k, land = seg(m.p, 0.46, 0.5);
    if (land <= 0) return;
    const x = V.cx - c.off * ppu, y = V.cy;
    spot(g, x, y, 5, INK.gold, land);
    text(g, '√2', x, y - 24, { size: 18, color: INK.gold, a: land });
    /* The near misses: each stands at its own distance, and flashes as it leaves the window. */
    MISSES.forEach(([a, b], i) => {
      const d = a / b - Math.SQRT2, half = 1.2 * 10 ** -c.k, since = performance.now() / 1000 - missAt[i];
      const inside = Math.abs(d) < half, near = clamp((Math.abs(d) / half - 0.08) / 0.12) * c.q;
      const go = !inside && since < 0.3 && !RM ? 1 - since / 0.3 : 0;
      if (!(inside && near > 0) && !go) return;
      const px = clamp(V.cx + d * ppu, 34, V.W - 34), up = 62 + (i % 2) * 34;
      rule(g, px, y - up + 12, px, y, go ? INK.bone : INK.dim, 1.5, go || near);
      text(g, `${a}/${b}`, px, y - up, { size: 16, color: go ? INK.bone : '#9AA1AE', a: go || near });
    });
  },
  panel(m) {
    if (m.p < 0.5) return ['1² + 1² = 2', `side 1, diagonal √2`];
    const k = depth(m.p), L = landing(Math.floor(k) + 1);
    return [`depth ${k.toFixed(1)}`, `> ${place(L.below)}`, `< ${place(L.above)}`];
  },
};

/* ---- 2-B  The four lines ---------------------------------------------- */

const PROOF = ['(a/b)² = 2, a/b in lowest terms', 'a² = 2b², so a is even: a = 2c', '4c² = 2b², so b² = 2c² and b is even', 'both even: a/b was never in lowest terms'];
const base = (y: number): Pt[] => [[-edge(), y], [edge(), y]];
let proofAt = 0, ghostAt = -1;
const proof: Scene = {
  id: '2-B', cards: ['M2.04', 'M2.04'], tag: 'proven',
  line: () => ({ pts: base(V.phone ? -0.86 : -0.74) }),
  step(m) {
    /* One line a quarter of the scroll; a reader who rests on the card is given the rest in turn. */
    const p = Math.max(m.p * 4, RM ? 4 : m.since / 1.8);
    proofAt = Math.min(4, p);
    if (proofAt >= 3.5) { if (ghostAt < 0) ghostAt = performance.now() / 1000; } else ghostAt = -1;
  },
  under(g) {
    const size = Math.min(21, (V.W - 28) / 40 / 0.6), lh = Math.max(24, 0.19 * V.U), y0 = Y(V.phone ? -0.02 : 0.18);
    const q = ghostAt < 0 ? 0 : RM ? 1 : clamp((performance.now() / 1000 - ghostAt) / 0.8);
    /* The fraction, and then its ghost. */
    const big = 0.26 * V.U, a = mix(1, 0.12, q), fy = Y(V.phone ? 0.36 : 0.62);
    for (const [dx, dy] of q > 0 ? [[-2 * q, 0], [2 * q, 0], [0, -2 * q], [0, 2 * q]] : [[0, 0]]) {
      const k = q > 0 ? a / 3 : 1;
      text(g, 'a', V.cx + dx, fy - big * 0.62 + dy, { size: big, font: DISPLAY, weight: 700, a: k });
      rule(g, V.cx - big * 0.5 + dx, fy + big * 0.06 + dy, V.cx + big * 0.5 + dx, fy + big * 0.06 + dy, INK.bone, 2.5, k);
      text(g, 'b', V.cx + dx, fy + big * 0.7 + dy, { size: big, font: DISPLAY, weight: 700, a: k });
    }
    g.font = `600 ${Math.max(13, size)}px ${MONO}`;
    const w = Math.max(...PROOF.map((s) => g.measureText(s).width)), x = Math.max(12, V.cx - w / 2);
    PROOF.forEach((s, i) => { const on = i === 0 ? 1 : clamp((proofAt - i) * 4); if (on > 0) text(g, s, x, y0 + i * lh + lh * 0.6, { size, align: 'left', a: on }); });
  },
  panel: () => ['a/b = √2 ?', proofAt >= 3.5 ? 'no such fraction' : `line ${Math.min(4, 1 + Math.floor(proofAt))} of 4`],
};

/* ---- 2-C  The flood --------------------------------------------------- */

const level = (m: Moment) => mix(mix(-1.2, 0.2, S(seg(m.p, 0.3, 0.9))), -1.4, S(m.leaving));
const surface = (x: number, t: number, w: number) => w + 0.03 * Math.sin(TAU * (x / 0.8 - 0.25 * t)) + 0.015 * Math.sin(TAU * (x / 0.31 + 0.4 * t));
const waterline = (m: Moment): Pt[] => { const e = edge(), w = level(m); return Array.from({ length: 321 }, (_, i) => { const x = mix(-e, e, i / 320); return [x, surface(x, m.t, w)] as Pt; }); };
const flood: Scene = {
  id: '2-C', cards: ['M2.05', 'M2.06'], tag: 'legend',
  grid: () => 1,
  line: (m) => ({ pts: waterline(m) }),
  under(g, m) {
    const pts = waterline(m);
    g.save(); g.globalAlpha *= 0.85; g.fillStyle = INK.water;
    g.beginPath(); g.moveTo(X(pts[0][0]), V.H + 4);
    pts.forEach(([x, y]) => g.lineTo(X(x), Y(y)));
    g.lineTo(X(pts[pts.length - 1][0]), V.H + 4); g.closePath(); g.fill(); g.restore();
  },
  panel: (m) => ['√2 is no ratio', `water ${level(m) < -1.08 ? 'below the page' : `at ${level(m).toFixed(2)}`}`],
};

/* ---- 2-D  Cantor's list ------------------------------------------------ */

const LIST = cantorList();
/* On a phone the list keeps between the panel above it and the name plate below. */
const cantorBox = () => { const c = V.phone ? (V.H - 214) / 11.3 : Math.min(0.135 * V.U, (V.H - 60) / 12.6); return { c, x0: V.cx - 4.5 * c + c * 0.6, y0: V.phone ? 122 : V.cy - 5.4 * c }; };
let outAt = -1;
const crossed = (m: Moment) => 10 * seg(m.p, 0.3, 0.6);
const cantor: Scene = {
  id: '2-D', cards: ['M2.07', 'M2.09'], tag: 'proven',
  line(m) {
    const { c, x0, y0 } = cantorBox(), q = crossed(m) / 10;
    const at = (i: number): Pt => [(x0 + i * c - V.cx) / V.U, (V.cy - (y0 + i * c)) / V.U];
    const a = at(-0.6), b = at(-0.6 + 10.2 * Math.max(0.001, q));
    return { pts: [a, b] };
  },
  step(m) { if (m.p >= 0.6) { if (outAt < 0) outAt = performance.now() / 1000; } else outAt = -1; },
  under(g, m) {
    const { c, x0, y0 } = cantorBox(), size = Math.max(13, c * 0.62), n = crossed(m);
    LIST.forEach((row, r) => {
      text(g, String(r + 1), x0 - 1.9 * c, y0 + r * c, { size, align: 'right', color: INK.dim });
      text(g, '0.', x0 - 0.95 * c, y0 + r * c, { size, color: '#9AA1AE' });
      row.forEach((d, i) => { const lit = r === i && n > i; text(g, String(d), x0 + i * c, y0 + r * c, { size, color: lit ? INK.gold : '#9AA1AE', weight: lit ? 700 : 600 }); });
    });
    for (let i = 0; i < 10; i++) spot(g, x0 + i * c, y0 + 10 * c, 1.8, INK.dim);
  },
  over(g) {
    if (outAt < 0) return;
    const { c, x0, y0 } = cantorBox(), size = Math.max(13, c * 0.72), s = RM ? 99 : (performance.now() / 1000 - outAt) / 0.4;
    text(g, '0.', x0 - 0.95 * c, y0 + 11.3 * c, { size, a: s });
    LIST.forEach((row, i) => {
      const q = E(s - i);
      if (q > 0) text(g, String(flip(row[i])), x0 + i * c, mix(y0 + i * c, y0 + 11.3 * c, q), { size, a: q });
    });
  },
  panel(m) {
    const k = outAt >= 0 ? Math.min(10, 1 + Math.floor(RM ? 10 : (performance.now() / 1000 - outAt) / 0.4)) : 0;
    return k ? ['differs from row k', `at digit k, k = ${k}`] : ['a list of every number', m.p < 0.3 ? 'between 0 and 1' : 'read down the diagonal'];
  },
};

/* ---- 2-E  Gamma's stairs ------------------------------------------------ */

const upTo = (p: number) => Math.max(2, 10 ** (4 * S(p)));
function chart(p: number) {
  const N = upTo(p), w = Math.min(2.7, (V.W - 60) / V.U), top = harmonic(Math.floor(N)) * 1.04, h = V.phone ? 1.05 : 1.4, y0 = V.phone ? -0.46 : -0.72;
  return { N, x: (n: number) => (Math.log(n) / Math.log(N) - 0.5) * w, y: (v: number) => y0 + (v / top) * h, w, y0 };
}
function stairs(p: number): Pt[] {
  const c = chart(p), pts: Pt[] = [[c.x(1), c.y(0)]], end = Math.floor(c.N);
  for (let n = 1, last = -9; n <= end; n++) {
    const x = c.x(n);
    /* Once the steps are finer than half a pixel, one a pixel is all there is to see. */
    if ((x - last) * V.U < 0.5 && n < end) continue;
    pts.push([x, c.y(n > 1 ? harmonic(n - 1) : 0)], [x, c.y(harmonic(n))]);
    last = x;
  }
  pts.push([c.x(c.N), c.y(harmonic(end))]);
  return pts;
}
const gamma: Scene = {
  id: '2-E', cards: ['M2.10', 'M2.11'], tag: 'proven',
  line: (m) => ({ pts: stairs(m.p) }),
  under(g, m) {
    const c = chart(m.p), pts = stairs(m.p);
    g.save(); g.globalAlpha *= 0.25; g.fillStyle = INK.gold;
    g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y))));
    g.lineTo(X(c.x(c.N)), Y(c.y(Math.log(c.N)))); g.closePath(); g.fill(); g.restore();
    rule(g, X(c.x(1)), Y(c.y0), X(c.x(c.N)), Y(c.y0));
    rule(g, X(c.x(1)), Y(c.y(0)), X(c.x(c.N)), Y(c.y(Math.log(c.N))), INK.dim, 2);
    text(g, 'ln n', X(c.x(c.N ** 0.62)) + 10, Y(c.y(Math.log(c.N) * 0.62)) + 20, { color: '#9AA1AE', align: 'left' });
    for (let k = 1; k <= c.N; k *= 10) { rule(g, X(c.x(k)), Y(c.y0), X(c.x(k)), Y(c.y0) + 8); text(g, commas(k), X(c.x(k)), Y(c.y0) + 22, { color: '#9AA1AE' }); }
  },
  panel(m) {
    const n = Math.floor(10 ** (4 * S(m.p)) + 1e-6);
    return [`n = ${commas(n)}`, `H(n) − ln n = ${(harmonic(n) - Math.log(n)).toFixed(4)}`, 'limit 0.5772'];
  },
};

/* ---- 2-F  The ruler ------------------------------------------------------ */

const unit = () => Math.min(0.42 * V.W, 1.15 * V.U);
const MARKS: [number, string][] = [[0.5772156649, '0.6'], [Math.SQRT2, '1.4']];
const ruler: Scene = {
  id: '2-F', cards: ['M2.12', 'M2.13'], tag: 'image',
  line() { const u = unit() / V.U; return { pts: [[u, 0], [-u, 0]] }; },
  over(g, m) {
    const u = unit(), at = (v: number) => V.cx + (v - 1) * u, y = V.cy, end = S(seg(m.p, 0.28, 0.5)), keep = 1 - end;
    const laid = RM ? 2 : 2 * E(m.since / 1.4);
    for (let i = 0; i <= 20 && i / 10 <= laid + 1e-9; i++) rule(g, at(i / 10), y, at(i / 10), y + (i % 10 ? (i % 5 ? 12 : 17) : 24), INK.dim, i % 10 ? 1.5 : 2, keep);
    for (const v of [0, 1, 2]) if (v <= laid + 1e-9) text(g, String(v), at(v), y + 40, { color: '#9AA1AE', a: v ? keep : 1 });
    if (laid < 1.98) caliper(g, at(laid), y, 14, keep);
    MARKS.forEach(([v, said]) => {
      const a = clamp((laid - v) * 6) * keep, r = Number(said);
      if (a <= 0) return;
      const up = 46;
      rule(g, at(v), y - up, at(v), y, INK.gold, 2, a);
      spot(g, at(v), y, 4, INK.gold, a);
      text(g, v.toFixed(4), at(v), y - up - 14, { size: 15, color: INK.gold, a });
      /* What the ruler says: the nearest tick, which is somewhere else. */
      text(g, `reads ${said}`, at(r), y + 64, { size: 15, a });
      rule(g, at(r), y + 14, at(r), y + 52, INK.bone, 1.5, a);
    });
    if (end > 0) { spot(g, at(0), y, 4 + 5 * end, INK.bone, end); spot(g, at(0), y, 18 * end, INK.bone, 0.14 * end); }
  },
  panel: (m) => (m.p < 0.4 ? ['0.5772 reads 0.6', '1.4142 reads 1.4'] : ['0']),
};

export const ACT_1: Scene[] = [drifting, zero, one, count, square, proof, flood, cantor, gamma, ruler];
