/**
 * The Song That Cannot Close, movement 5, The Wardens' Terms: how late a
 * moon runs, a clock that slows, an oven, a squeeze that can never win, a
 * wave that has to meet its own tail, and the box redrawn from the gods.
 * Nine scenes, named and numbered as in the build spec; math in math3.ts.
 */
import { E, S, TAU, clamp, handoff, hue, cents, mix, mixHex, type Pt } from './math';
import { BALMER, alphaRing, beam, burst, gamma, heat, lateness, onRing, packet, peak, planck, smoothSum, spread } from './math3';
import { Card, Ease, INK, RM, SOFT, Slide, V, X, Y, arc, caliper, commas, dust, edge, hooks, path, rule, spot, text, wall, wide, type Moment, type Scene } from './stage';
import { firstReading } from './act1';
import { burstOf, strike } from './sound';

const LIGHT = '#FFF1EA';
/** The slider every toy of this movement stands on. */
const low = () => () => { const half = V.phone ? 0.64 : 0.75; return { x0: -half, x1: half, y: V.phone ? -0.6 : -0.86 }; };

/* ---- 5-A  Romer's sky ----------------------------------------------------- */

const year = new Ease([0.02, 0.06, 0.12, 0.268, 0.268, 0.268], 0.07, 0);
const pulse = new Ease([0, 0, 0, 0, 1, 1], 0.14, 0);
const skyBox = () => (V.phone ? { s: [-0.5, 0.14] as Pt, r: 0.33, j: [0.72, 0.14] as Pt, clocks: -0.62 } : { s: [-0.62, 0.22] as Pt, r: 0.44, j: [1.1, 0.22] as Pt, clocks: -0.66 });
const romerCard = new Card(5);
const romer: Scene = {
  id: '5-A', cards: ['M5.01', 'M5.05'], tag: 'measured', still: true,
  step(m) { romerCard.step(m); year.step(m); pulse.step(m); },
  line(m) {
    const { s, r, j } = skyBox(), a = TAU * year.get(m), q = S(pulse.get(m) * 5), e: Pt = [s[0] + r * Math.cos(a), s[1] + r * Math.sin(a)];
    /* Round Earth's orbit, along the light's road to Jupiter, and once about it with the moon. */
    const sky = [...arc(r, a - TAU, a, 120, s[0], s[1]), e, [j[0] - 0.17, j[1]] as Pt, ...arc(0.17, Math.PI, Math.PI - TAU, 48, j[0], j[1])];
    if (q <= 0) return { pts: sky };
    const ray: Pt[] = [[0, V.phone ? 0.52 : 0.96], [0, -1.02]];
    return { pts: q >= 1 ? ray : handoff(sky, ray, q, 600), color: mixHex(INK.bone, LIGHT, q) };
  },
  under(g, m) {
    const { s, r, j, clocks } = skyBox(), a = TAU * year.get(m), q = S(pulse.get(m) * 5), on = 1 - q;
    if (on > 0) {
      g.save(); g.globalAlpha *= on;
      /* Jupiter's shadow falls away from the Sun, and the moon goes dark in it once a lap. */
      g.fillStyle = '#14181F'; g.fillRect(X(j[0]), Y(j[1] + 0.075), 0.34 * V.U, 0.15 * V.U);
      spot(g, X(s[0]), Y(s[1]), 0.07 * V.U, '#FFF1EA'); spot(g, X(j[0]), Y(j[1]), 0.075 * V.U, '#C9A27A');
      const io = RM ? 2.4 : TAU * m.t * 0.35, dark = Math.cos(io) > 0.9;
      spot(g, X(j[0] + 0.17 * Math.cos(io)), Y(j[1] + 0.17 * Math.sin(io)), 5, dark ? INK.dim : INK.bone);
      const e: Pt = [s[0] + r * Math.cos(a), s[1] + r * Math.sin(a)];
      /* The light on its way: a pulse for each eclipse. */
      if (!RM) for (let k = 0; k < 3; k++) { const f = (m.t * 0.35 + k / 3) % 1; spot(g, X(mix(j[0] - 0.17, e[0], f)), Y(mix(j[1], e[1], f)), 3.5, LIGHT, 0.9); }
      spot(g, X(e[0]), Y(e[1]), 7, '#7FB2D9');
      text(g, 'Sun', X(s[0]), Y(s[1] - 0.15), { color: SOFT }); text(g, 'Jupiter', X(j[0]), Y(j[1] + 0.27), { color: SOFT });
      text(g, 'Earth', X(s[0] + (r + 0.14) * Math.cos(a + 0.42)), Y(s[1] + (r + 0.09) * Math.sin(a + 0.42)), { color: SOFT });
      const late = lateness(year.get(m)), R = 0.15 * V.U, base = 5 * 60 + 25;
      for (const [k, said, at] of [[-1, 'tables', base], [1, 'seen', base + late]] as const) {
        const x = X(k * (V.phone ? 0.36 : 0.32)), y = Y(clocks), hand = (t: number, len: number, w: number, c: string) => { const b = TAU * t - Math.PI / 2; rule(g, x, y, x + len * R * Math.cos(b), y + len * R * Math.sin(b), c, w); };
        if (k > 0 && late > 0.2) { g.save(); g.globalAlpha *= 0.4; g.fillStyle = INK.gold; g.beginPath(); g.moveTo(x, y); g.arc(x, y, 0.82 * R, (TAU * (base % 60)) / 60 - Math.PI / 2, (TAU * ((base % 60) + late)) / 60 - Math.PI / 2); g.closePath(); g.fill(); g.restore(); }
        g.save(); g.strokeStyle = INK.dim; g.lineWidth = 2; g.beginPath(); g.arc(x, y, R, 0, TAU); g.stroke(); g.restore();
        hand((at % 60) / 60, 0.8, 2.5, INK.bone); hand(at / 720, 0.5, 4, INK.bone);
        text(g, said, x, y + R + 16, { color: SOFT });
      }
      if (romerCard.i >= 3) { const x = V.phone ? V.cx : X(0.62), y = V.phone ? Y(-0.36) : Y(clocks); text(g, '9 Nov 1676', x, y - 11, { align: V.phone ? 'center' : 'left', size: 15 }); text(g, 'ten minutes late', x, y + 10, { align: V.phone ? 'center' : 'left', size: 14, color: INK.gold }); }
      g.restore();
    }
    if (q > 0) {
      const f = pulse.get(m), y0 = V.phone ? 0.52 : 0.96, y = mix(y0, -1.02, f), sec = Math.round(499 * f);
      spot(g, X(0), Y(y0), 0.1 * V.U, LIGHT, q);
      spot(g, X(0), Y(y), 9, LIGHT, q); spot(g, X(0), Y(y), 20, LIGHT, 0.25 * q);
      text(g, `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`, X(0) + 34, clamp(Y(y), 30, V.H - 40), { size: 0.12 * V.U, align: 'left', a: q });
    }
  },
  panel(m) { return pulse.get(m) > 0.02 ? ['Sun to Earth', '149,597,871 km', '499.0 s'] : [`day ${Math.round(365.256 * year.get(m))}`, `late ${lateness(year.get(m)).toFixed(1)} min`, 'most: 16.6 min']; },
};

/* ---- 5-B  The Ferryman holds -------------------------------------------------- */

const speed = new Slide(low(), 0.01, 0);
const paceOf = () => 0.995 * speed.q;
const ferryCard = new Card(2);
let ticks = 0, tocks = 0;
const ferryman: Scene = {
  id: '5-B', cards: ['M5.06', 'M5.07'], tag: 'measured', still: true,
  step(m) { ferryCard.step(m); speed.step(m, ferryCard.i ? 0.905 : 0.804, 0.22); if (!RM) { ticks += m.dt; tocks += m.dt / gamma(paceOf()); } },
  dial: () => true, key: (d) => speed.key(d), grip: speed.grip, drag: speed.drag, leave: () => speed.free(),
  line() {
    const e = Math.min(1.5, wide(20) / 2), g = gamma(paceOf()), y = V.phone ? 0.0 : 0.02;
    return { pts: Array.from({ length: 401 }, (_, i) => { const x = mix(-e, e, i / 400); return [x, y + 0.13 * Math.sin(TAU * (tocks - ((e - x) * 1.1) / g))] as Pt; }) };
  },
  under(g) {
    const e = Math.min(1.5, wide(20) / 2), k = gamma(paceOf()), y0 = V.phone ? 0.34 : 0.5, y1 = V.phone ? 0.0 : 0.02, yr = V.phone ? -0.32 : -0.42;
    path(g, Array.from({ length: 401 }, (_, i) => { const x = mix(-e, e, i / 400); return [x, y0 + 0.13 * Math.sin(TAU * (ticks - (e - x) * 1.1))] as Pt; }), INK.dim, 2.5);
    text(g, 'your clock', X(-e), Y(y0 + 0.2), { align: 'left', color: SOFT }); text(g, 'the moving clock', X(-e), Y(y1 + 0.2), { align: 'left' });
    /* One ruler at rest, the same ruler going by. */
    const L = Math.min(1.1, e);
    for (const [len, y, c, w] of [[L, yr + 0.05, INK.dim, 2], [L / k, yr - 0.05, INK.bone, 3]] as const) {
      rule(g, X(-len / 2), Y(y), X(len / 2), Y(y), c, w);
      for (let i = 0; i <= 10; i++) { const x = X(-len / 2 + (len * i) / 10), h = i % 5 ? 5 : 9; rule(g, x, Y(y), x, Y(y) + (c === INK.dim ? -h : h), c, 1.5); }
    }
    speed.draw(g, ['at rest', '0.995 c']);
  },
  over(g) { const e = Math.min(1.5, wide(20) / 2); spot(g, X(e), Y((V.phone ? 0 : 0.02) + 0.13 * Math.sin(TAU * tocks)), 6); },
  panel() { const b = paceOf(), g = gamma(b); return ferryCard.i ? ['1 s = 299,792,458 m', `speed ${b.toFixed(3)} c`, `1 s here is ${g.toFixed(3)} s there`] : [`speed ${b.toFixed(3)} c`, `clock ${g.toFixed(3)}× slower`, `ruler ${(1 / g).toFixed(3)} long`]; },
};

/* ---- 5-C  Planck's oven --------------------------------------------------------- */

const heatDial = new Slide(low(), 0.01, 0.04);
const ovenCard = new Card(3);
const kelvin = () => 800 * 12.5 ** heatDial.q;
const atKelvin = (T: number) => Math.log(T / 800) / Math.log(12.5);
const ovenBox = () => (V.phone ? { x0: -0.98, w: 1.96, y0: -0.4, h: 0.58, mouth: [0.76, 0.52, 0.16] } : { x0: -1.05, w: 2.3, y0: -0.6, h: 1.25, mouth: [-1.72, 0.16, 0.42] });
const oven: Scene = {
  id: '5-C', cards: ['M5.08', 'M5.10'], tag: 'measured', still: true,
  step(m) { ovenCard.step(m); heatDial.step(m, atKelvin([1000, 3000, 5772][ovenCard.i]), 0.16); },
  dial: () => true, key: (d) => heatDial.key(d), grip: heatDial.grip, drag: heatDial.drag, leave: () => heatDial.free(),
  line() {
    const T = kelvin(), top = planck(peak(T), T), b = ovenBox();
    return { pts: Array.from({ length: 361 }, (_, i) => { const w = mix(100, 3000, i / 360); return [b.x0 + (b.w * i) / 360, b.y0 + b.h * (planck(w, T) / top)] as Pt; }), color: mixHex(INK.bone, heat(T).color, 0.85) };
  },
  under(g) {
    const T = kelvin(), top = planck(peak(T), T), b = ovenBox(), at = (w: number) => X(b.x0 + (b.w * (w - 100)) / 2900), y0 = Y(b.y0), { color, alpha } = heat(T), [mx, my, mr] = b.mouth;
    /* The oven's mouth. */
    g.save(); g.beginPath(); g.moveTo(X(mx - mr), Y(my - mr)); g.lineTo(X(mx - mr), Y(my)); g.arc(X(mx), Y(my), mr * V.U, Math.PI, 0); g.lineTo(X(mx + mr), Y(my - mr)); g.closePath();
    g.strokeStyle = INK.dim; g.lineWidth = 5; g.stroke(); g.fillStyle = color; g.globalAlpha *= alpha; g.fill(); g.restore();
    rule(g, at(100), y0, at(3000), y0);
    for (const w of [1000, 2000, 3000]) { rule(g, at(w), y0, at(w), y0 + 7); text(g, `${commas(w)}${w === 3000 ? ' nm' : ''}`, at(w), y0 + 20, { color: SOFT, align: w === 3000 ? 'right' : 'center' }); }
    rule(g, at(380), y0 + 4, at(750), y0 + 4, INK.bone, 4); text(g, 'seen', at(565), y0 + 20, { color: SOFT });
    /* The sum that ran away. */
    g.save(); g.strokeStyle = SOFT; g.lineWidth = 2; g.setLineDash([7, 7]); g.beginPath();
    let first = true;
    for (let i = 360; i >= 0; i--) { const w = mix(100, 3000, i / 360), y = Y(b.y0 + b.h * (smoothSum(w, T) / top)); if (first) g.moveTo(at(w), y); else g.lineTo(at(w), y); first = false; if (y < (V.phone ? Y(0.34) : 0)) break; }
    g.stroke(); g.restore();
    const w = peak(T); if (w < 3000) { rule(g, at(w), Y(b.y0 + b.h), at(w), y0, color, 1.5, 0.6); text(g, `${Math.round(w)} nm`, clamp(at(w), 50, V.W - 50), Y(b.y0 + b.h) - 13, { color }); }
    heatDial.draw(g, ['800 K', '10,000 K'], true, color);
  },
  panel() { const T = kelvin(); return ovenCard.i === 2 ? ['1.054571817 × 10⁻³⁴ J s', `${commas(Math.round(T))} K`, `peak ${commas(Math.round(peak(T)))} nm`] : [`${commas(Math.round(T))} K`, `peak ${commas(Math.round(peak(T)))} nm`, 'dashed: no lumps']; },
};

/* ---- 5-D  The squeeze --------------------------------------------------------------- */

const squeeze = { q: 0.5, mine: false, next: 0 };
const squeezeCard = new Card(4);
const widthOf = () => 0.04 * 40 ** squeeze.q;
const benches = () => (V.phone ? { top: 0.24, a: 0.24, low: -0.52, h: 0.34 } : { top: 0.42, a: 0.36, low: -0.66, h: 0.55 });
const theSqueeze: Scene = {
  id: '5-D', cards: ['M5.11', 'M5.14'], tag: 'proven', still: true,
  step(m) {
    squeezeCard.step(m);
    const i = squeezeCard.i, t = squeezeCard.t;
    if (!squeeze.mine) {
      /* Untouched it plays the card: narrow, wide, and on the last the box closes on each in turn. */
      const to = i === 0 ? (t < 3 || RM ? 0.42 : 0.72) : i === 1 ? (RM ? 0.9 : Math.floor(t / 3.2) % 2 ? 0.08 : 0.92) : i === 2 ? 0.55 : RM ? 0.12 : Math.floor(t / 4) % 2 ? 0.86 : 0.1;
      squeeze.q = RM ? to : squeeze.q + (to - squeeze.q) * (1 - Math.exp(-m.dt / 0.45));
    }
    /* A burst every second and a half, as long as the packet is wide. */
    if (wall() > squeeze.next) { squeeze.next = wall() + 1.5; const { st } = burst(squeeze.q); burstOf(880, st, 1); if (squeeze.q < 0.35) hooks.tick(); else hooks.solid(Math.min(0.5, st), hue(0)); }
  },
  dial: () => true,
  key(d) { squeeze.mine = true; squeeze.q = clamp(squeeze.q + d * 0.02); },
  grip() { const b = benches(), h = b.a + 0.08; return [X(-Math.min(1.7, wide(6) / 2)), Y(b.top + h), 2 * Math.min(1.7, wide(6) / 2) * V.U, 2 * h * V.U]; },
  drag(phase, x) { if (phase === 'up') return; squeeze.mine = true; squeeze.q = clamp(Math.log(Math.max(0.04, Math.abs(x - V.cx) / V.U) / 0.04) / Math.log(40)); },
  leave() { squeeze.mine = false; },
  line() { const s = widthOf(), e = edge(), b = benches(); return { pts: Array.from({ length: 1201 }, (_, i) => { const x = mix(-e, e, i / 1200); return [x, b.top + b.a * packet(x, s)] as Pt; }), color: hue(0) }; },
  under(g) {
    const s = widthOf(), b = benches(), e = Math.min(edge(), 1.9), k = 0.06, w = 1 / (2 * s);
    rule(g, 0, Y(b.top), V.W, Y(b.top), INK.dim, 1.5, 0.5);
    /* What it is made of: pitches either side of the one it is named for. */
    const pts = Array.from({ length: 301 }, (_, i) => { const x = mix(-e, e, i / 300); return [x, b.low + b.h * spread(x / k, s)] as Pt; });
    g.save(); g.globalAlpha *= 0.22; g.fillStyle = hue(700); g.beginPath(); g.moveTo(X(-e), Y(b.low)); pts.forEach(([x, y]) => g.lineTo(X(x), Y(y))); g.lineTo(X(e), Y(b.low)); g.closePath(); g.fill(); g.restore();
    path(g, pts, hue(700), 2.5); rule(g, X(-e), Y(b.low), X(e), Y(b.low));
    text(g, 'in place', X(-e) + 4, Y(b.top + b.a) + (V.phone ? 12 : 4), { align: 'left', color: SOFT, a: V.phone ? 0 : 1 });
    text(g, 'in pitch', X(e) - 4, Y(b.low + b.h) + 8, { align: 'right', color: SOFT });
    for (const d of [-1, 1]) { rule(g, X(d * w * k), Y(b.low), X(d * w * k), Y(b.low) + 12, hue(700), 2.5); }
    for (const d of [-1, 1]) { const x = X(d * s); if (x > 8 && x < V.W - 8) { rule(g, x, Y(b.top - 0.1), x, Y(b.top + 0.1), INK.bone, 3); spot(g, x, Y(b.top), squeezeCard.i === 3 ? 5 : 7, INK.bone); } }
  },
  over(g, m) {
    if (squeezeCard.i !== 3 || !m.active) return;
    /* The box, on whichever of the two is being held. */
    const b = benches(), s = widthOf(), onPlace = squeeze.q < 0.5, half = clamp((onPlace ? 2 * s : 0.12 / (2 * s)) * V.U, 14, V.W / 2 - 40);
    caliper(g, V.cx, Y(onPlace ? b.top : b.low + 0.16), Math.min(half, 0.3 * V.U), 0.95, half);
  },
  panel() { const s = widthOf(), { st, sf } = burst(squeeze.q); return [`place ${s.toFixed(3)}  pitch ${(1 / (2 * s)).toFixed(3)}`, 'product 0.500, always', `${st < 0.01 ? (st * 1000).toFixed(1) : Math.round(st * 1000)} ms, ±${sf < 10 ? sf.toFixed(1) : Math.round(sf)} Hz`]; },
};

/* ---- 5-E  The atom -------------------------------------------------------------------- */

const whole = new Slide(low(), 0.05 / 5.5, 0);
const atomCard = new Card(4);
const atom = { n: 1, at: -9, lock: 1, lit: new Set<number>(), sparkAt: -9 };
const nOf = () => { const n = 1 + 5.5 * whole.q, k = Math.round(n); return Math.abs(n - k) <= 0.04 ? k : n; };
const ATOM_PLAY = [[1, 1.5, 2, 2.5, 3], [1, 2, 3, 4], [3, 4, 5, 6], [6]];
const ringAt = () => (V.phone ? { x: 0, y: 0.13, k: 0.72 } : { x: -0.28, y: 0.14, k: 1.12 });
const atomHue = (n: number) => BALMER.find((b) => b.n === n)?.color ?? INK.bone;
const theAtom: Scene = {
  id: '5-E', cards: ['M5.15', 'M5.18'], tag: () => (atomCard.i >= 2 ? 'measured' : 'model'), still: true,
  step(m) {
    const fresh = atomCard.step(m), list = ATOM_PLAY[atomCard.i];
    if (fresh && atomCard.i < 2) atom.lit.clear();
    if (RM && atomCard.i >= 2) BALMER.forEach((b) => atom.lit.add(b.n));
    if (atomCard.i === 3 && fresh) { BALMER.forEach((b) => atom.lit.add(b.n)); strike(BALMER.map((b) => [b.hz, 1])); }
    const to = list[RM ? list.length - 1 : Math.min(list.length - 1, Math.floor(atomCard.t / 1.8))];
    whole.step(m, (to - 1) / 5.5, 0.32);
    const n = nOf(), lock = Number.isInteger(n) ? n : 0;
    if (lock !== atom.lock) {
      atom.lock = lock;
      const b = BALMER.find((x) => x.n === lock);
      if (lock) { atom.at = wall(); hooks.flash(); }
      if (b && m.active) { atom.lit.add(lock); atom.sparkAt = wall(); if (atomCard.i !== 3 || whole.mine) strike([[b.hz, 1]]); hooks.tick(b.color); }
    }
    atom.n = n;
  },
  dial: () => true, key: (d) => whole.key(d), grip: whole.grip, drag: whole.drag, leave() { whole.free(); atom.lit.clear(); },
  line(m) {
    const c = ringAt(), n = atom.n, t = RM ? 0 : m.t, off = 0.02 * Math.abs(Math.sin(Math.PI * n)), shake = RM ? off : off * Math.sin(TAU * 9 * t), q = atom.lock ? S((wall() - atom.at) / 0.2) : 0;
    return { pts: Array.from({ length: 721 }, (_, i) => { const a = (TAU * i) / 720, r = c.k * (onRing(a, n, t) + shake * (i < 60 ? 1 - i / 60 : i > 660 ? -(i - 660) / 60 : 0)); return [c.x + r * Math.cos(a), c.y + r * Math.sin(a)] as Pt; }), w: 2.5 + 0.8 * q, color: mixHex(INK.bone, atomHue(atom.lock), atom.lock > 2 ? 0.75 * q : 0) };
  },
  under(g) {
    const c = ringAt(), box = V.phone ? { x0: -0.95, x1: 0.95, y: -0.42, h: 0.12 } : { x0: 0.78, x1: 2.2, y: 0.05, h: 0.62 };
    spot(g, X(c.x), Y(c.y), 7, '#FF9F92');
    g.save(); g.strokeStyle = INK.dim; g.lineWidth = 1.5; g.setLineDash([4, 6]); for (const r of [0.6, 0.27]) { g.beginPath(); g.arc(X(c.x), Y(c.y), r * c.k * V.U, 0, TAU); g.stroke(); } g.restore();
    if (Number.isInteger(atom.n) && atom.n < 3) text(g, 'ultraviolet', X(c.x), Y(c.y - 0.17 * c.k), { color: SOFT });
    /* Hydrogen's own light, where it falls. */
    const at = (nm: number) => X(mix(box.x0, box.x1, (nm - 395) / 280));
    g.save(); g.strokeStyle = INK.dim; g.lineWidth = 1.5; g.strokeRect(X(box.x0), Y(box.y + box.h), (box.x1 - box.x0) * V.U, box.h * V.U); g.restore();
    for (const b of BALMER) {
      const on = atom.lit.has(b.n);
      rule(g, at(b.nm), Y(box.y + box.h), at(b.nm), Y(box.y), on ? b.color : INK.dim, on ? 5 : 1.5, on ? 1 : 0.6);
      if (!V.phone || b.n !== 6) text(g, String(Math.round(b.nm)), at(b.nm) - (V.phone ? 0 : b.n === 6 ? 8 : 0) + (b.n === 5 ? 8 : 0), Y(box.y) + 15, { color: on ? INK.bone : SOFT, a: on ? 1 : 0.7 });
      if (!V.phone) text(g, String(b.n), at(b.nm), Y(box.y + box.h) - 13, { color: on ? INK.bone : SOFT });
    }
    whole.draw(g, ['1', '6.5'], true, atom.lock > 2 ? atomHue(atom.lock) : INK.bone);
  },
  over(g) {
    /* The step down that lets a light go. */
    const q = (wall() - atom.sparkAt) / 0.7, c = ringAt(); if (RM || q < 0 || q > 1) return;
    const r = mix(0.6, 0.27, E(q)) * c.k; spot(g, X(c.x + r * Math.cos(-0.5)), Y(c.y + r * Math.sin(-0.5)), 6, atomHue(atom.lock || 3), 1 - q * 0.5);
  },
  panel() { const n = atom.n, k = atom.lock; if (atomCard.i >= 2 && k > 2) { const b = BALMER.find((x) => x.n === k)!; return [`n = ${k}: ${b.nm.toFixed(2)} nm`, '364.60 n² / (n² − 4)', '656 : 410 = 8 : 5']; } return [`n = ${k || n.toFixed(2)}`, k ? 'the wave meets its tail' : 'the ends miss', k ? `${k} around` : `by ${Math.abs(Math.sin(Math.PI * n)).toFixed(2)}`]; },
};

/* ---- 5-F  Alpha --------------------------------------------------------------------------- */

const alphaCard = new Card(3);
const coarse = alphaRing(false), fine = alphaRing(true);
let lap = 0.25;
const alpha: Scene = {
  id: '5-F', cards: ['M5.19', 'M5.21'], tag: 'measured', still: true,
  step(m) { alphaCard.step(m); if (!RM) lap = (lap + m.dt / 70) % 1; },
  line() { const k = V.phone ? 0.68 : 1.06, y0 = V.phone ? 0.0 : 0.02, r = k * V.U > 60 ? fine : coarse; return { pts: r.map(([x, y]) => [k * x, k * y + y0] as Pt), w: 2, color: hue(cents(137.035999177)) }; },
  over(g, m) {
    const k = (V.phone ? 0.68 : 1.06) * 0.9, y0 = V.phone ? 0.0 : 0.02, at = (f: number, r: number): Pt => { const a = Math.PI / 2 - TAU * f; return [r * Math.cos(a), r * Math.sin(a) + y0]; };
    const [ex, ey] = at(lap, k * 0.8), [fx, fy] = at((lap * 137.036) % 1, k * 0.8);
    g.save(); g.strokeStyle = INK.dim; g.lineWidth = 1.5; g.globalAlpha *= 0.7; g.beginPath(); g.arc(V.cx, Y(y0), k * 0.8 * V.U, 0, TAU); g.stroke(); g.restore();
    spot(g, X(ex), Y(ey), 7, hue(cents(137.035999177))); spot(g, X(fx), Y(fy), 5, LIGHT); spot(g, X(fx), Y(fy), 12, LIGHT, 0.25);
    const door = alphaCard.i === 2 && m.active ? S(alphaCard.t / 0.5) : 0;
    if (door < 1) { text(g, 'light', V.cx - 6, Y(y0) - 14, { align: 'right', color: LIGHT, a: 1 - door }); text(g, V.phone ? '137 laps' : '137.036 laps', V.cx + 6, Y(y0) - 14, { align: 'left', a: 1 - door }); text(g, 'electron', V.cx - 6, Y(y0) + 12, { align: 'right', color: hue(118), a: 1 - door }); text(g, '1 lap', V.cx + 6, Y(y0) + 12, { align: 'left', a: 1 - door }); }
    if (door > 0) { const w = 0.62 * V.U, h = 0.34 * V.U; g.save(); g.globalAlpha *= door; g.fillStyle = '#C9A35A'; g.fillRect(V.cx - w / 2, Y(y0) - h / 2, w, h); g.strokeStyle = '#7A5A1F'; g.lineWidth = 3; g.strokeRect(V.cx - w / 2 + 6, Y(y0) - h / 2 + 6, w - 12, h - 12); g.restore(); text(g, '137', V.cx, Y(y0) + 2, { size: 0.2 * V.U, color: INK.ink, weight: 600, a: door }); }
  },
  panel: () => ['1 / 137.035999177', '137 steps, ring open', 'gap drawn 100× too wide'],
};

/* ---- 5-G  The Weigher ------------------------------------------------------------------------ */

const loaded = new Ease([1, 1, 1], 0.17, 0);
const settle = { n: 0, at: -9 };
/** Where each electron comes to rest: a heap on the pan. */
const HEAP: Pt[] = (() => { const out: Pt[] = []; for (let row = 0; out.length < 1836; row++) { const w = 62 - row; for (let i = 0; i < w && out.length < 1836; i++) out.push([(i - (w - 1) / 2) * 0.0085, row * 0.0085]); } return out; })();
const scale = (m: Moment) => {
  const n = Math.round(1836 * S(loaded.get(m)));
  const deg = beam(n, RM ? 99 : wall() - settle.at), a = (deg * Math.PI) / 180, L = V.phone ? 0.66 : 0.95, y0 = V.phone ? 0.2 : 0.38, drop = V.phone ? 0.42 : 0.56;
  const l: Pt = [-L * Math.cos(a), y0 + L * Math.sin(a)], r: Pt = [L * Math.cos(a), y0 - L * Math.sin(a)];
  return { n, l, r, y0, drop };
};
const weigher: Scene = {
  id: '5-G', cards: ['M5.22', 'M5.23'], tag: 'measured', still: true,
  step(m) { const was = settle.n; loaded.step(m); settle.n = Math.round(1836 * S(loaded.get(m))); if (was < 1836 && settle.n >= 1836) settle.at = wall(); else if (settle.n < 1836 && settle.n !== was) settle.at = -9; },
  line(m) { const { l, r, drop } = scale(m), p = 0.3; return { pts: [[l[0] - p, l[1] - drop], [l[0] + p, l[1] - drop], l, [l[0] - p, l[1] - drop], l, r, [r[0] - p, r[1] - drop], [r[0] + p, r[1] - drop], r], color: hue(1010.96) }; },
  under(g, m) {
    const { n, l, r, y0, drop } = scale(m);
    { const foot = y0 - (V.phone ? 0.74 : 1.05); path(g, [[0, y0], [-0.16, foot], [0.16, foot], [0, y0]], INK.dim, 3); }
    spot(g, X(r[0]), Y(r[1] - drop + 0.09) - 2, 0.09 * V.U, '#FF9F92'); text(g, 'one proton', X(r[0]), Y(r[1] - drop) + 20, { color: SOFT });
    dust(g, HEAP.slice(0, n).map(([x, y]) => [l[0] + x, l[1] - drop + y + 0.012]), INK.bone, 0.9, Math.max(1.5, 0.0062 * V.U));
    if (n > 0 && n < 1836 && !RM) for (let i = 0; i < 5; i++) { const f = (wall() * 1.4 + i / 5) % 1; spot(g, X(l[0] + 0.05 * Math.sin(i * 9)), Y(mix(0.95, l[1] - drop + 0.1, f)), 2); }
    text(g, 'electrons', X(l[0]), Y(l[1] - drop) + 20, { color: SOFT });
  },
  panel(m) { return [`electrons ${commas(scale(m).n)}`, 'to balance: 1836.152673']; },
};

/* ---- 5-H  A thing -------------------------------------------------------------------------------- */

const bent = new Ease([1, 1], 0.32, 0);
const aThing: Scene = {
  id: '5-H', cards: ['M5.24', 'M5.24'], tag: 'model', still: true,
  step: (m) => bent.step(m),
  line(m) {
    const q = bent.get(m), t = RM ? 0 : m.t, y0 = V.phone ? -0.08 : 0.02, k = V.phone ? 1 : 1.15, n = 600;
    const flat = Array.from({ length: n }, (_, i) => { const x = mix(-1.05, 1.05, i / (n - 1)); return [x, y0 + 0.36 * packet(x, 0.18)] as Pt; });
    /* Bent round until its two ends are one place: a wave once around, holding still. */
    const round = Array.from({ length: n }, (_, i) => { const a = -Math.PI / 2 + TAU * (i / (n - 1)), r = k * onRing(a, 1, t * 0.5); return [r * Math.cos(a), y0 + r * Math.sin(a)] as Pt; });
    const s = S(q); return { pts: flat.map(([x, y], i) => { const lift = Math.sin(Math.PI * s) * 0.15 * (x * x); return [mix(x, round[i][0], s), mix(y + lift, round[i][1], s)] as Pt; }), color: mixHex(hue(0), INK.bone, s), w: 3 };
  },
  panel: (m) => (bent.get(m) > 0.95 ? ['n = 1', 'it holds a place', 'and carries a weight'] : ['the packet', 'bent to a ring']),
};

/* ---- 5-I  The box of gods ----------------------------------------------------------------------------- */

const shaken = new Ease([0, 1, 1], 0.3, 0);
const boxCard = new Card(2);
const ago = (ms: number) => { const s = Math.max(1, Math.round(ms / 1000)), n = s < 90 ? s : Math.round(s / 60); return `${n} ${s < 90 ? 'second' : 'minute'}${n === 1 ? '' : 's'} ago`; };
const LOOSE = Array.from({ length: 600 }, (_, i) => ({ a: (TAU * i) / 600, out: ((i * 0.6180339887) % 1) * 2 - 1, spin: 0.3 + ((i * 0.754877) % 1) }));
const boxOfGods: Scene = {
  id: '5-I', cards: ['M5.25', 'M5.26'], tag: 'measured', still: true,
  step(m) { boxCard.step(m); shaken.step(m); },
  line(m) { const k = V.phone ? 0.6 : 0.72, y0 = V.phone ? -0.1 : -0.04, t = RM ? 0 : m.t * 0.5; return { pts: Array.from({ length: 361 }, (_, i) => { const a = (TAU * i) / 360, r = k * onRing(a, 1, t); return [r * Math.cos(a), y0 + r * Math.sin(a)] as Pt; }) }; },
  under(g, m) {
    const q = S(shaken.get(m)); if (q <= 0) return;
    const k = V.phone ? 0.6 : 0.72, y0 = V.phone ? -0.1 : -0.04;
    dust(g, LOOSE.slice(0, V.phone ? 300 : 600).map(({ a, out, spin }) => { const b = a + (RM ? 0 : m.t * 0.12 * spin), r = 0.6 * k + q * (0.12 + 0.3 * out); return [r * Math.cos(b), y0 + r * Math.sin(b)]; }), INK.bone, 0.75 * q, 2);
  },
  over(g, m) {
    const a = 1 - S(shaken.get(m) * 2), y = Y(V.phone ? -0.1 : -0.04), half = (V.phone ? 0.52 : 0.6) * V.U;
    if (a <= 0) return;
    caliper(g, V.cx, y, half, a, RM ? half : mix(V.W / 2 - 20, half, E((m.since - 0.2) / 0.5)));
    const at = (i: number) => (RM ? 1 : S((boxCard.t - 0.5 - 0.6 * i) / 0.5)) * a;
    const said: [string, string][] = [['the Ferryman', 'the meter, 1983'], ['the Grain', 'the kilogram, 2019'], ['cesium', 'the second, 1967']];
    if (V.phone) { said.forEach(([n, d], i) => { text(g, `${n}: ${d}`, V.cx, y + half + 20 + 19 * i, { color: i === 2 ? SOFT : INK.bone, a: at(i) }); }); } else {
      text(g, said[0][0], V.cx, y - half - 52, { size: 16, a: at(0) }); text(g, said[0][1], V.cx, y - half - 34, { color: SOFT, a: at(0) });
      text(g, said[1][0], V.cx - half - 42, y - 8, { size: 16, align: 'right', a: at(1) }); text(g, said[1][1], V.cx - half - 42, y + 12, { color: SOFT, align: 'right', a: at(1) });
      text(g, said[2][0], V.cx + half + 42, y - 8, { size: 16, align: 'left', a: at(2) }); text(g, said[2][1], V.cx + half + 42, y + 12, { color: SOFT, align: 'left', a: at(2) });
    }
    /* The reader's own first reading, from the prologue, back in the box. */
    if (firstReading) { const n = (v: number) => `${v < 0 ? '−' : ''}${Math.abs(v).toFixed(2)}`; const when = ago(Date.now() - firstReading.clockTime); (V.phone ? [`x = ${n(firstReading.x)}`, `y = ${n(firstReading.y)}`, when.replace(' ago', ''), 'ago'] : [`x = ${n(firstReading.x)}  y = ${n(firstReading.y)}`, `taken ${when}`]).forEach((s, i, all) => text(g, s, V.cx, y + (i - (all.length - 1) / 2) * (V.phone ? 17 : 22), { size: V.phone || i ? 13 : 16, color: i < all.length / 2 ? INK.bone : SOFT, a: at(0) })); }
  },
  panel: () => (boxCard.i ? ['matter, in pieces', 'too small to see'] : ['1 s: 9,192,631,770 beats', '1 m: 1/299,792,458 s', '1 kg: 6.62607015 × 10⁻³⁴']),
};

export const M5: Scene[] = [romer, ferryman, oven, theSqueeze, theAtom, alpha, weigher, aThing, boxOfGods];
