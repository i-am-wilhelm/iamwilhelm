/**
 * The Song That Cannot Close, movement 6, The Dance: the Faint One gathers
 * dust into worlds, Venus and Earth weave a rose that will not close, and
 * the ring tuned to Phi is the last one standing. Twelve scenes, named and
 * numbered as in the build spec; math in math3.ts and maps.ts.
 */
import { E, GODS, S, TAU, clamp, hue, mix, mixHex, type GodId, type Pt } from './math';
import { FLOOR, GOLDEN_ANGLE, LADDER, LANES, MEETING, PHI, ROSE_TURN, TE, TV, bargain, earth, heat, loops, pluto, seed, sway, venus } from './math3';
import { GREENE } from './maps';
import { answer, ask } from './maps.client';
import { Card, Ease, INK, RM, SOFT, Sheet, Slide, V, X, Y, arc, commas, dust, edge, hooks, path, rule, sigil, spot, text, wall, wide, type Scene } from './stage';
import { beats, click, db, type Voice } from './sound';
import BELT from './belt.json';

const ROSE = '#EF9FD9', EARTH = '#7FB2D9';
const godOf = (id: GodId) => GODS.find((g) => g.id === id)!;
/* The Dance has its own dials; a guest's plate shares the foot of a phone's stage with them. */
const low = () => () => { const half = V.phone ? 0.7 : 0.8; return { x0: -half, x1: half, y: V.phone ? -0.88 : -0.9 }; };

/* ---- 6-A  Forty digits ----------------------------------------------------- */

const PULL = '2,269,000,000,000,000,000,000,000,000,000,000,000,000';
const typed = new Ease([1, 1, 1], 1 / 3, 0);
const digits = () => {
  const per = V.phone ? 20 : PULL.length, size = Math.min(40, (V.W - (V.phone ? 32 : 90)) / per / 0.6), rows: string[] = [];
  for (let i = 0; i < PULL.length; i += per) rows.push(PULL.slice(i, i + per));
  return { size, rows, x0: V.cx - (per * size * 0.6) / 2, y0: Y(V.phone ? 0.3 : 0.14), lh: size * 1.5 };
};
const forty: Scene = {
  id: '6-A', cards: ['M6.01', 'M6.02'], tag: 'measured', still: true,
  step: (m) => typed.step(m),
  line(m) { const d = digits(), y = V.phone ? -0.34 : -0.2, n = clamp(typed.get(m)); return { pts: [[-edge(), y], [mix((d.x0 - V.cx) / V.U, edge(), n), y], [edge(), y]], runs: [{ a: 0, b: 1, color: INK.bone, alpha: 1 }, { a: 1, b: 2, color: INK.dim, alpha: 0.5 }] }; },
  under(g, m) {
    const d = digits(), n = Math.floor(typed.get(m) * PULL.length + 1e-6); let k = 0;
    text(g, 'electric pull', d.x0, d.y0 - d.lh, { align: 'left', color: SOFT, size: 15 });
    d.rows.forEach((row, r) => [...row].forEach((ch, i) => { if (k++ < n) text(g, ch, d.x0 + (i + 0.5) * d.size * 0.6, d.y0 + r * d.lh, { size: d.size, color: k <= 5 ? INK.bone : INK.dim }); }));
    const y = Y(V.phone ? -0.34 : -0.2) + (V.phone ? 24 : 34); text(g, 'hers', d.x0, y, { align: 'left', color: SOFT, size: 15 }); text(g, '1', d.x0 + 58, y, { align: 'left', size: 20 });
  },
  panel: () => ['e² / 4πε₀ G m_p m_e', '= 2.269 × 10³⁹'],
};

/* ---- 6-B  Cavendish's rod -------------------------------------------------------- */

const rodCard = new Card(2);
const cavendish: Scene = {
  id: '6-B', cards: ['M6.03', 'M6.04'], tag: 'measured', still: true,
  step(m) { if (rodCard.step(m) && rodCard.i > 0) rodCard.t = 60; },
  line() {
    const a = ((RM ? 8 : 8 * (1 - Math.exp(-rodCard.t / 5) * Math.cos((TAU * rodCard.t) / 4))) * Math.PI) / 180 + 0.12, L = V.phone ? 0.78 : 1.15, r = 0.07, y0 = V.phone ? -0.08 : 0.08, c = Math.cos(a), s = Math.sin(a);
    const ball = (k: number): Pt[] => arc(r, a + (k > 0 ? Math.PI : 0), a + (k > 0 ? Math.PI : 0) + TAU, 40, k * (L + r) * c, k * (L + r) * s + y0);
    return { pts: [...ball(-1), ...ball(1)], w: 3 };
  },
  under(g) {
    const L = V.phone ? 0.78 : 1.15, y0 = V.phone ? -0.08 : 0.08, R = V.phone ? 0.2 : 0.27, at = (d: number, k: number, r: number): Pt => { const a = 0.12 + (d * Math.PI) / 180; return [k * r * Math.cos(a), k * r * Math.sin(a) + y0]; };
    /* Where the rod hung before the heavy balls came near. */
    g.save(); g.setLineDash([5, 7]); path(g, [at(0, -1, L), at(0, 1, L)], INK.dim, 2); g.restore();
    for (const k of [-1, 1]) { const [x, y] = at(26, k, L + 0.07); spot(g, X(x), Y(y), R * V.U, '#4A505C'); spot(g, X(x) - R * V.U * 0.25, Y(y) - R * V.U * 0.25, R * V.U * 0.5, '#6B7280', 0.35); }
    spot(g, V.cx, Y(y0), 5, INK.dim); text(g, 'the wire', V.cx, Y(y0) + 20, { color: SOFT });
  },
  panel: () => ['G = 6.6743 × 10⁻¹¹', 'known to four or five digits', 'turn drawn 60× too wide'],
};

/* ---- 6-C  Dust to worlds ------------------------------------------------------------- */

const gather = new Ease([0.85, 1, 1], 0.2, 0);
const tip = new Ease([0, 1, 1], 0.24, 0);
const MOTES = Array.from({ length: 600 }, (_, i) => { const r = 0.2 + 0.7 * Math.sqrt((i * 0.6180339887) % 1); return { r, a: TAU * ((i * 0.754877666) % 1), to: Math.abs(r - 0.434) < Math.abs(r - 0.6) ? 0.434 : 0.6 }; });
const worldsAt = () => (V.phone ? { k: 1.25, y: -0.06, up: 0.32 } : { k: 1.45, y: 0.06, up: 0.55 });
const orbitRate = (r: number) => 0.8 * (r / 0.5) ** -1.5;
const worlds: Scene = {
  id: '6-C', cards: ['M6.05', 'M6.06'], tag: 'model', still: true,
  step(m) { gather.step(m); tip.step(m); },
  line(m) { const b = worldsAt(), q = S(tip.get(m)), y0 = b.y + b.up * q; return { pts: arc(0.6 * b.k, 0, TAU, 160).map(([x, y]) => [x, y * Math.cos((Math.PI / 2) * q) + y0] as Pt), w: 2, color: mixHex(INK.bone, EARTH, 0.6 * S(gather.get(m))) }; },
  under(g, m) {
    const b = worldsAt(), q = S(gather.get(m)), T = S(tip.get(m)), flat = Math.cos((Math.PI / 2) * T), y0 = b.y + b.up * T, t = RM ? 3 : m.t;
    const place = (r: number, a: number): Pt => [b.k * r * Math.cos(a), b.k * r * Math.sin(a) * flat + y0];
    spot(g, X(0), Y(y0), 0.06 * V.U, '#FFF1EA');
    if (q < 0.995) dust(g, MOTES.slice(0, V.phone ? 300 : 600).map(({ r, a, to }) => { const w = mix(orbitRate(r), orbitRate(to), q), home = t * w, own = ((a + TAU) % TAU) - Math.PI; return place(mix(r, to, q), home + mix(own, own * 0.02, q)); }), INK.bone, 0.75, 2);
    for (const [r, c] of [[0.434, '#EBD3A0'], [0.6, EARTH]] as const) {
      const a = t * orbitRate(r) - 0, k = q > 0.6 ? (q - 0.6) / 0.4 : 0;
      /* Seen from the side each world only slides back and forth; let time run down the page and it is a wave. */
      if (T > 0.6) path(g, Array.from({ length: 200 }, (_, i) => { const s = i / 199; return [b.k * r * Math.cos(a - s * 9 * orbitRate(r)), y0 - s * (V.phone ? 0.98 : 1.42)] as Pt; }), c, 2.5, (T - 0.6) / 0.4);
      const [x, y] = place(r, a); spot(g, X(x), Y(y), (r === 0.6 ? 0.045 : 0.042) * V.U * (0.4 + 0.6 * k) + 2, c, k);
    }
  },
  panel: (m) => (tip.get(m) > 0.5 ? ['Earth  365.256 days', 'Venus  224.701 days', 'seen from the side'] : ['600 grains', 'one pull, inward']),
};

/* ---- 6-D  The rose ------------------------------------------------------------------------ */

const laid = new Ease([0.06, 1, 1, 1, 1], 0.1, 0);
const turnedIn = new Ease([0, 0, 0, 1, 1], 0.5, 0);
const roseCard = new Card(4);
const roseAt = () => (V.phone ? { R: 0.8, y: -0.16 } : { R: 1, y: 0.02 });
const petals = new Sheet();
let inked = 0, roseKey = '';
const DAY0 = Date.UTC(2004, 5, 8);
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const dated = (days: number) => { const d = new Date(DAY0 + days * 864e5); return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`; };
/** The chords laid so far, one more sheet of light where they cross. */
function layRose(n: number) {
  const { R, y } = roseAt(), key = `${petals.size}`;
  if (key !== roseKey || n < inked) { petals.paint(`${key}:0`, () => {}); inked = 0; roseKey = key; }
  if (n <= inked) return;
  petals.paint(`${key}:${n}`, (g) => {
    g.globalCompositeOperation = 'lighter'; g.strokeStyle = ROSE; g.globalAlpha = 0.16; g.lineWidth = 1;
    for (let j = inked; j < n; j++) { const a = venus(4 * j, R), b = earth(4 * j, R); g.beginPath(); g.moveTo(X(a[0]), Y(a[1] + y)); g.lineTo(X(b[0]), Y(b[1] + y)); g.stroke(); }
  }, inked > 0);
  inked = n;
}
let metAt = -1;
const rose: Scene = {
  id: '6-D', cards: ['M6.07', 'M6.10'], tag: 'measured', still: true,
  step(m) {
    roseCard.step(m); laid.step(m); turnedIn.step(m);
    /* The Faint One's thump at each meeting, five to a rose. */
    const met = Math.floor((2916 * laid.get(m)) / MEETING); if (met !== metAt) { if (metAt >= 0 && met > metAt && m.active) { beats.faint(); hooks.tick(ROSE); } metAt = met; }
  },
  line(m) {
    const { R, y } = roseAt(), j = Math.max(1, Math.round(729 * laid.get(m))), q = S(turnedIn.get(m)), pts: Pt[] = [];
    if (q > 0) { const L = Array.from({ length: 721 }, (_, i) => loops(i / 720)).map(([a, b]) => [a * 0.42 * R * 1.25, b * 0.42 * R * 1.25 + y] as Pt); const n = Math.max(2, Math.ceil(720 * q)); return { pts: L.slice(0, n + 1), color: hue(420), w: 3 }; }
    /* One stroke: a chord, along Earth's road, a chord back, along Venus's. */
    const from = Math.max(0, j - 5);
    for (let k = from; k <= j; k++) { const a = venus(4 * k, R), b = earth(4 * k, R); (k % 2 ? [b, a] : [a, b]).forEach(([x, v]) => pts.push([x, v + y])); }
    const n = pts.length - 1; return { pts, runs: pts.slice(1).map((_, i) => ({ a: i, b: i + 1, color: ROSE, alpha: i === n - 1 ? 1 : 0.12 + 0.3 * (i / n) })), color: ROSE };
  },
  under(g, m) {
    const { R, y } = roseAt(), v = laid.get(m), n = Math.round(730 * v), q = S(turnedIn.get(m));
    path(g, arc(R, 0, TAU, 160, 0, y), INK.dim, 1.5, 0.9); path(g, arc(0.7233 * R, 0, TAU, 160, 0, y), INK.dim, 1.5, 0.5);
    layRose(n); petals.show(g, mix(1, 0.4, q));
    const t = 2916 * v, a = venus(t, R), b = earth(t, R); spot(g, X(a[0]), Y(a[1] + y), 5.5, '#EBD3A0', 1 - q); spot(g, X(b[0]), Y(b[1] + y), 6.5, EARTH, 1 - q); spot(g, X(0), Y(y), 5, '#FFF1EA');
    if (q > 0 && !V.phone) { text(g, 'Venus, as Earth sees her:', X(1.25), Y(y) - 11, { align: 'left', color: SOFT, a: q }); text(g, '13 less 8 is five loops', X(1.25), Y(y) + 11, { align: 'left', a: q }); }
  },
  voices: (): Voice[] => [{ id: 'one', f: 220, g: 0.42 * 1.4, tc: 0.8 }, { id: 'venus', f: (220 * TE) / TV, g: 0.42 * 0.7233 * 1.4, tc: 0.8 }],
  panel(m) { const v = laid.get(m); return roseCard.i >= 2 ? ['13 Venus years 2,921.1 d', '8 Earth years  2,922.0 d', '5 meetings     2,919.6 d'] : [dated(2916 * v), `${Math.round(730 * v)} lines`, `${Math.min(5, Math.floor((2920 * v) / MEETING))} meetings`]; },
};

/* ---- 6-E  The swing -------------------------------------------------------------------------- */

const swing = { s: [0, 0] as [number, number], from: 0, pushes: 0, on: 0, mine: false, next: 0, at: -9, good: true, owed: 0 };
const push = () => {
  const t = wall(); if (!swing.pushes || Math.abs(swing.s[0]) + Math.abs(swing.s[1]) < 0.02) swing.from = t;
  const off = ((t - swing.from + 1) % 2) - 1; swing.good = Math.abs(off) <= 0.15; swing.pushes++; if (swing.good) swing.on++;
  swing.s = [swing.s[0], swing.s[1] + 0.35]; swing.at = t; click(300, db(-10)); hooks.tick(swing.good ? INK.gold : undefined); hooks.flash();
};
const swingBox = () => (V.phone ? { y: 0.52, L: 0.98 } : { y: 0.98, L: 1.5 });
const theSwing: Scene = {
  id: '6-E', cards: ['M6.11', 'M6.11'], tag: 'model', still: true,
  step(m) {
    if (!swing.mine && m.active && wall() >= swing.next && swing.pushes < 9) { push(); swing.next = swing.from + 2 * swing.pushes; }
    if (RM) return;
    swing.owed += m.dt; while (swing.owed > 1 / 120) { swing.owed -= 1 / 120; swing.s = sway(swing.s, 1 / 120); }
    swing.s[0] = clamp(swing.s[0], -1.35, 1.35);
  },
  tap() { swing.mine = true; push(); }, button: () => 'Push',
  leave() { Object.assign(swing, { s: [0, 0], pushes: 0, on: 0, mine: false, next: 0 }); },
  line() { const { y, L } = swingBox(), a = RM ? 0.6 : swing.s[0], x1 = L * Math.sin(a), y1 = y - L * Math.cos(a), c = Math.cos(a) * 0.12, s = Math.sin(a) * 0.12; return { pts: [[0, y], [x1, y1], [x1 - c, y1 - s], [x1 + c, y1 + s], [x1, y1]], w: 3 }; },
  under(g) {
    const { y, L } = swingBox(), beat = RM ? 0 : (wall() - swing.from) % 2, ghost = 0.32 * Math.sin(Math.PI * beat), near = Math.abs(((beat + 1) % 2) - 1) < 0.15;
    rule(g, X(-0.5), Y(y), X(0.5), Y(y), INK.dim, 5); path(g, arc(L, -Math.PI / 2 - 1.1, -Math.PI / 2 + 1.1, 60, 0, y), INK.dim, 1.5, 0.6);
    path(g, [[0, y], [L * Math.sin(ghost), y - L * Math.cos(ghost)]], INK.dim, 2, 0.8); spot(g, X(L * Math.sin(ghost)), Y(y - L * Math.cos(ghost)), 7, near ? INK.gold : INK.dim);
    const q = (wall() - swing.at) / 0.9; if (q < 1) text(g, swing.good ? 'on the beat' : 'off the beat', V.cx, Y(y - L) + 28, { size: 15, color: swing.good ? INK.gold : SOFT, a: 1 - q * q });
  },
  panel: () => [`height ${(100 * (1 - Math.cos(RM ? 0.6 : Math.hypot(swing.s[0], swing.s[1] / Math.PI)))).toFixed(0).padStart(2)}% of the rope`, `on the beat ${swing.on} of ${swing.pushes}`, 'one beat: 2.0 s'],
};

/* ---- 6-F  Neptune and Pluto -------------------------------------------------------------------- */

const knot = new Ease([1, 1], 0.12, 0);
const PLUTO = Array.from({ length: 1200 }, (_, i) => pluto((496 * i) / 1199));
const near = PLUTO.reduce((b, p, i) => (Math.hypot(p[0] - 30.07, p[1]) < Math.hypot(PLUTO[b][0] - 30.07, PLUTO[b][1]) ? i : b), 0);
const plutoAt = () => (V.phone ? { k: 0.9 / 49.4, y: -0.12 } : { k: 1 / 49.4, y: 0.02 });
const neptune: Scene = {
  id: '6-F', cards: ['M6.12', 'M6.12'], tag: 'model', still: true,
  step: (m) => knot.step(m),
  line(m) { const { k, y } = plutoAt(), n = Math.max(2, Math.ceil(1200 * knot.get(m))); return { pts: PLUTO.slice(0, n).map(([a, b]) => [a * k, b * k + y] as Pt), color: '#D9C3A5' }; },
  under(g, m) {
    const { k, y } = plutoAt(), [px, py] = PLUTO[near];
    path(g, arc(30.07 * k, 0, TAU, 120, 0, y), INK.dim, 1.5, 0.8); spot(g, X(0), Y(y), 7, '#FFF1EA');
    if (knot.get(m) > near / 1199) { g.save(); g.setLineDash([6, 6]); path(g, [[30.07 * k, y], [px * k, py * k + y]], INK.gold, 2); g.restore(); text(g, '2.88 billion km', X(px * k) + (V.phone ? -8 : 14), Y(y) - (V.phone ? 16 : 0), { color: INK.gold, align: V.phone ? 'right' : 'left' }); }
    spot(g, X(30.07 * k), Y(y), 9, '#6FA0FF'); text(g, 'Neptune', X(30.07 * k) - 2, Y(y) + 24, { color: SOFT, align: V.phone ? 'right' : 'center' });
  },
  over(g, m) { const { k, y } = plutoAt(), t = RM ? 200 : (knot.get(m) < 1 ? 496 * knot.get(m) : (m.t * 40) % 496), [a, b] = pluto(t); spot(g, X(a * k), Y(b * k + y), 6, '#D9C3A5'); },
  panel: (m) => [`year ${Math.round(496 * knot.get(m))} of 496`, "from Neptune's seat", 'nearest 19.2 AU'],
};

/* ---- 6-G  Io's chain ----------------------------------------------------------------------------- */

const LAP = 3.2, MOONS = [['Io', 1.769138, 0.3], ['Europa', 3.551181, 0.477], ['Ganymede', 7.154553, 0.76]] as const;
const chainCard = new Card(1);
let laps = 0;
const chainAt = () => (V.phone ? { k: 1.0, y: -0.18 } : { k: 1.24, y: 0.02 });
const ioAt = (u: number): Pt => { const a = TAU * u, e = 0.164, r = (0.3 * (1 - e * e)) / (1 + e * Math.cos(a)); return [r * Math.cos(a), r * Math.sin(a)]; };
const chain: Scene = {
  id: '6-G', cards: ['M6.13', 'M6.13'], tag: 'measured', still: true,
  step(m) { chainCard.step(m); const was = Math.floor(laps); if (!RM) laps += m.dt / LAP; if (Math.floor(laps) !== was && m.active) { click(900, db(-20)); hooks.tick(heat(1500).color); } },
  line() { const { k, y } = chainAt(); return { pts: Array.from({ length: 181 }, (_, i) => { const [a, b] = ioAt(i / 180); return [a * k, b * k + y] as Pt; }), color: heat(1500).color }; },
  under(g) {
    const { k, y } = chainAt(), r = 0.13 * k;
    spot(g, X(0), Y(y), r * V.U, '#C9A27A'); g.save(); g.beginPath(); g.arc(X(0), Y(y), r * V.U, 0, TAU); g.clip(); g.globalAlpha *= 0.4; g.fillStyle = '#8C6243'; for (const b of [-0.5, 0.05, 0.55]) g.fillRect(X(-r), Y(y + b * r) - 4, 2 * r * V.U, 7); g.restore();
    MOONS.forEach(([name, days, R], i) => {
      const u = (laps * MOONS[0][1]) / days, a = TAU * u;
      if (i) { path(g, arc(R * k, 0, TAU, 140, 0, y), INK.dim, 1.5); const x = X(R * k * Math.cos(a)), v = Y(R * k * Math.sin(a) + y); spot(g, x, v, i === 1 ? 6 : 8, i === 1 ? '#DAD3C4' : '#A79C8C'); text(g, name, clamp(x, 40, V.W - 40), v - 18, { color: SOFT }); }
    });
  },
  over(g) {
    const { k, y } = chainAt(), u = laps % 1, [a, b] = ioAt(u), t = Math.atan2(b, a), pull = (1 + Math.cos(TAU * u)) / 2, r = 0.05 * k * V.U;
    /* Pulled long toward Jupiter as it comes near, let go as it swings away: that is the heat. */
    g.save(); g.translate(X(a * k), Y(b * k + y)); g.rotate(-t); g.fillStyle = heat(1500).color; g.globalAlpha *= 0.25 + 0.2 * pull; g.beginPath(); g.ellipse(0, 0, r * 2.3, r * 1.9, 0, 0, TAU); g.fill(); g.globalAlpha = 1; g.fillStyle = mixHex('#8A5A1E', '#FFB04A', pull); g.beginPath(); g.ellipse(0, 0, r * (1 + 0.25 * pull), r * (1 - 0.12 * pull), 0, 0, TAU); g.fill(); g.restore();
    text(g, 'Io', X(a * k), Y(b * k + y) - r - 14, { size: 14 });
  },
  panel: () => [`Io       ${laps.toFixed(1)} laps`, `Europa   ${((laps * 1.769138) / 3.551181).toFixed(1)}`, `Ganymede ${((laps * 1.769138) / 7.154553).toFixed(1)}`],
};

/* ---- 6-H  The belt ----------------------------------------------------------------------------------- */

const beltCard = new Card(1);
const counted = new Ease([1, 1], 0.5, 0);
const ROCKS = Array.from({ length: 1500 }, (_, i) => { const a = 2 + 1.5 * ((i + 0.5) / 1500), g = LANES.find((x) => Math.abs(a - x.a) <= x.w); return { a, y: (i * 0.6180339887) % 1, swept: !!g }; });
const beltAt = () => { const w = Math.min(3.2, wide(18)); return { x: (a: number) => (((a - 2) / 1.5) - 0.5) * w, w, y0: V.phone ? -0.72 : -0.72, h: V.phone ? 0.68 : 1.02, top: V.phone ? 0.17 : 0.52, band: V.phone ? 0.26 : 0.4 }; };
const MOST = Math.max(...BELT.bins);
const belt: Scene = {
  id: '6-H', cards: ['M6.14', 'M6.14'], tag: 'measured', still: true,
  step(m) { beltCard.step(m); counted.step(m); },
  line(m) { const b = beltAt(), q = E(counted.get(m)), pts: Pt[] = [[b.x(2), b.y0]]; BELT.bins.forEach((n, i) => { const h = b.y0 + (b.h * q * n) / MOST; pts.push([b.x(2 + i * 0.01), h], [b.x(2.01 + i * 0.01), h]); }); pts.push([b.x(3.5), b.y0]); return { pts, w: 2, color: '#D9C3A5' }; },
  under(g) {
    const b = beltAt(), gone = RM ? 0 : Math.exp(-Math.max(0, beltCard.t - 1) / 2.5);
    rule(g, X(b.x(2)), Y(b.y0), X(b.x(3.5)), Y(b.y0));
    for (const a of [2, 2.5, 3, 3.5]) text(g, a === 3.5 ? '3.5 AU' : a.toFixed(1), X(b.x(a)), Y(b.y0) + 17, { color: SOFT, align: a === 2 ? 'left' : a === 3.5 ? 'right' : 'center' });
    for (const { p, q, a } of LANES) { const x = X(b.x(a)); g.save(); g.setLineDash([3, 5]); rule(g, x, Y(b.top + b.band) - 2, x, Y(b.y0), INK.gold, 1.5, 0.75); g.restore(); text(g, `${p}:${q}`, x - (p === 5 ? 5 : 0) + (p === 7 ? 5 : 0), Y(b.top + b.band) - 14, { color: INK.gold, align: p === 5 ? 'right' : p === 7 ? 'left' : 'center' }); }
    const at = (r: (typeof ROCKS)[number]): Pt => [b.x(r.a), b.top + b.band * r.y];
    dust(g, ROCKS.filter((r) => !r.swept).map(at), INK.bone, 0.7, 2); if (gone > 0.02) dust(g, ROCKS.filter((r) => r.swept).map(at), INK.gold, 0.9 * gone, 2);
  },
  panel: () => [`${commas(BELT.total)} counted`, 'above: a model, swept', 'below: as measured'],
};

/* ---- 6-I  The worst bargains ---------------------------------------------------------------------------- */

const meterCard = new Card(5);
const climbing = new Ease([1, 1, 1, 1, 1, 1], 0.5, 0);
const FAMOUS: [string, string, number, [number, number][]][] = [['Pi', '#E0A4EE', Math.PI, [[22, 7], [355, 113]]], ['Root Two', '#98BCFF', Math.SQRT2, [[7, 5], [17, 12], [41, 29]]], ['Phi', '#EEA0DC', PHI, [[2, 1], [3, 2], [5, 3], [8, 5], [13, 8], [21, 13]]]];
const showing = () => (meterCard.i < 2 ? FAMOUS.slice(0, 2) : FAMOUS.slice(2));
const meterAt = () => { const w = Math.min(2.5, wide(18)); return { x0: -w / 2, w, y0: V.phone ? -0.42 : -0.55, h: V.phone ? 0.82 : 1.35 }; };
const ladderStep = () => clamp(Math.floor(meterCard.i === 2 && !RM ? meterCard.t / 0.7 : 9), 0, 6);
const isLadder = () => meterCard.i === 2 || meterCard.i === 3;
const bargains: Scene = {
  id: '6-I', cards: ['M6.15', 'M6.19'], tag: 'proven', still: true,
  step(m) { const was = ladderStep(); meterCard.step(m); climbing.step(m); if (meterCard.i === 2 && ladderStep() > was) { click(2000, db(-18)); hooks.tick(); } },
  line() {
    const b = meterAt();
    if (isLadder()) {
      const n = Math.max(1, ladderStep()), pts: Pt[] = [];
      for (let i = 1; i <= n; i++) pts.push([b.x0 + (b.w * (i - 0.5)) / 6, b.y0 + b.h * (LADDER[i] / LADDER[i - 1] - 0.85) / 1.3]);
      if (pts.length < 2) pts.push(pts[0]);
      return { pts, color: '#EEA0DC', w: 3 };
    }
    const bars = showing().flatMap((f) => f[3].map((r) => bargain(f[2], ...r))), s = b.w / bars.length, pts: Pt[] = [[b.x0, b.y0]];
    const q = RM ? 1 : E(meterCard.t / 1.1);
    bars.forEach((v, i) => { const x = b.x0 + s * i, y = b.y0 + b.h * (v / 0.56) * q; pts.push([x + 0.16 * s, b.y0], [x + 0.16 * s, y], [x + 0.84 * s, y], [x + 0.84 * s, b.y0]); });
    pts.push([b.x0 + b.w, b.y0]);
    return { pts, color: meterCard.i === 4 ? '#EEA0DC' : INK.bone };
  },
  under(g) {
    const b = meterAt();
    if (isLadder()) {
      const y = Y(b.y0 + (b.h * (PHI - 0.85)) / 1.3), n = ladderStep();
      g.save(); g.setLineDash([7, 7]); rule(g, X(b.x0), y, X(b.x0 + b.w), y, INK.gold, 2); g.restore(); text(g, '1.618034', X(b.x0), y - 14, { color: INK.gold, align: 'left' });
      for (let i = 1; i <= n; i++) { const x = X(b.x0 + (b.w * (i - 0.5)) / 6), r = LADDER[i] / LADDER[i - 1], v = Y(b.y0 + (b.h * (r - 0.85)) / 1.3); spot(g, x, v, 6, '#EEA0DC'); text(g, `${LADDER[i]}/${LADDER[i - 1]}`, x + (i === 1 ? 28 : 0), v + (i === 1 ? 0 : r > PHI ? -18 : 20), { size: 15 }); }
      LADDER.forEach((k, i) => { if (i <= n) text(g, String(k), X(b.x0 + (b.w * i) / 6) + (i === 0 ? 8 : i === 6 ? -8 : 0), Y(b.y0) + 14, { size: 18, color: i === n ? INK.bone : SOFT }); });
      return;
    }
    const y = Y(b.y0 + (b.h * FLOOR) / 0.56);
    rule(g, X(b.x0), Y(b.y0), X(b.x0 + b.w), Y(b.y0)); g.save(); g.setLineDash([7, 7]); rule(g, X(b.x0), y, X(b.x0 + b.w), y, INK.gold, 2); g.restore();
    text(g, V.phone ? '1/√5 = 0.4472' : '1/√5 = 0.4472: no number holds above this for good', X(b.x0 + b.w), Y(b.y0 + b.h) - 6, { color: INK.gold, align: 'right' });
    let i = 0; const total = showing().reduce((n, f) => n + f[3].length, 0), s = b.w / total;
    for (const [name, color, x, list] of showing()) {
      text(g, name, X(b.x0 + s * (i + list.length / 2)), Y(b.y0) + 40, { size: 15, color });
      for (const r of list) { const v = bargain(x, ...r), at = X(b.x0 + s * (i + 0.5)); text(g, r.join('/'), at, Y(b.y0) + 19, { color: SOFT }); text(g, v.toFixed(v < 0.01 ? 4 : 3), at, Y(b.y0 + (b.h * v) / 0.56) - 13); i++; }
    }
  },
  panel() { return isLadder() ? ['each over the last', `${LADDER[Math.max(1, ladderStep())]}/${LADDER[Math.max(1, ladderStep()) - 1]} = ${(LADDER[Math.max(1, ladderStep())] / LADDER[Math.max(1, ladderStep()) - 1]).toFixed(4)}`, 'closing on 1.618034'] : ['q² × |x − p/q|', 'low: a fraction caught it', meterCard.i === 4 ? 'Phi rides the limit' : '22/7 is 0.04% off Pi']; },
};

/* ---- 6-J  The breaking rings --------------------------------------------------------------------------------- */

const tug = new Slide(low(), 0.005 / 1.4, 0);
const kOf = () => Math.round((1.4 * tug.q) / 0.005) * 0.005;
const ringSheet = new Sheet();
let asked = -1;
const portrait = () => (V.phone ? { w: 2.04, h: 1.12, y: -0.12 } : { w: 2.5, h: 1.62, y: 0.16 });
const breaking: Scene = {
  id: '6-J', cards: ['M6.20', 'M6.20'], tag: 'model', still: true,
  step(m) {
    /* Left alone it turns the tugging up to just past the last ring's breaking. */
    tug.step(m, (m.p > 0.35 ? 1.05 : 0.965) / 1.4, 0.075);
    if (kOf() !== asked) { asked = kOf(); ask({ kind: 'rings', K: asked, orbits: V.phone ? 16 : 24, steps: V.phone ? 400 : 600 }); }
  },
  dial: () => true, key: (d) => tug.key(d), grip: tug.grip, drag: tug.drag, leave() { tug.free(); },
  line() {
    const r = answer.rings, b = portrait(), pts: Pt[] = [];
    if (!r) return { pts: [[-b.w / 2, b.y], [b.w / 2, b.y]], color: INK.gold };
    for (let i = 0; i < r.golden.length; i += 2 * (r.standing ? 4 : 8)) pts.push([(r.golden[i] - 0.5) * b.w, (r.golden[i + 1] - 0.5) * b.h + b.y]);
    return { pts, color: INK.gold, w: r.standing ? 3 : 1.5, ...(!r.standing && { runs: [{ a: 0, b: pts.length - 1, color: INK.gold, alpha: 0.13 }] }) };
  },
  under(g) {
    const r = answer.rings, b = portrait(); if (!r) return;
    ringSheet.paint(`${ringSheet.size}:${answer.n}`, (c) => {
      for (let j = 0; j < r.whole.length; j++) { const pts: Pt[] = []; for (let i = j * r.per; i < (j + 1) * r.per; i++) pts.push([(r.dust[2 * i] - 0.5) * b.w, (r.dust[2 * i + 1] - 0.5) * b.h + b.y]); dust(c, pts, r.whole[j] ? hue(1200 * r.turn[j]) : INK.bone, r.whole[j] ? 0.95 : 0.5, 1.7); }
      if (!r.standing) { const pts: Pt[] = []; for (let i = 0; i < r.golden.length; i += 2) pts.push([(r.golden[i] - 0.5) * b.w, (r.golden[i + 1] - 0.5) * b.h + b.y]); dust(c, pts, INK.gold, 0.95, 2.4); }
    });
    ringSheet.show(g);
    tug.draw(g, ['no tug', '1.4'], true, r.standing ? INK.gold : INK.bone);
    const at = X(mix(low()().x0, low()().x1, GREENE / 1.4)), y = Y(low()().y); rule(g, at, y - 9, at, y + 9, INK.gold, 2.5);
  },
  voices(): Voice[] {
    const r = answer.rings; if (!r) return [];
    const n = r.whole.length, g = 0.9 / Math.sqrt(n);
    return [...Array.from(r.whole, (w, j) => ({ id: `ring${j}`, f: 220 * 2 ** r.turn[j], g: g * 0.8, noise: w ? 0 : 1, tc: 0.4 })), { id: 'phi', f: 355.967, g: 0.5, noise: r.standing ? 0 : 1, tc: 0.4 }];
  },
  panel() { const r = answer.rings, k = kOf(); return [`tug K = ${k.toFixed(3)}`, `rings standing ${r ? r.whole.reduce((a, b) => a + b, 0) : 0} of ${r?.whole.length ?? 24}`, r?.standing ?? true ? "Phi's ring: standing" : "Phi's ring: broken"]; },
};

/* ---- 6-K  The sunflower --------------------------------------------------------------------------------------------- */

const cut = new Slide(low(), 0.005, 0.4);
const angleOf = () => { const a = Math.round((136.5 + 2 * cut.q) * 100) / 100; return Math.abs(a - 137.51) < 0.012 ? GOLDEN_ANGLE : a; };
const headAt = () => (V.phone ? { k: 0.72, y: -0.1 } : { k: 1.0, y: 0.12 });
const sunflower: Scene = {
  id: '6-K', cards: ['M6.21', 'M6.21'], tag: 'measured', still: true,
  step(m) { cut.step(m, m.since < 1.4 && !RM ? 0.4 : (GOLDEN_ANGLE - 136.5) / 2, 0.03); },
  dial: () => true, key: (d) => cut.key(d), grip: cut.grip, drag: cut.drag, leave: () => cut.free(),
  line() { const { k, y } = headAt(), a = angleOf(), n = V.phone ? 500 : 900; 
    /* The newest thirty-four, taken round the rim, so the stroke is a crown and not a tangle. */
    const rim = Array.from({ length: 34 }, (_, i) => seed(n - 33 + i, a, n)).sort((p, q) => Math.atan2(p[1], p[0]) - Math.atan2(q[1], q[0]));
    return { pts: [...rim, rim[0]].map(([x, v]) => [x * k, v * k + y] as Pt), color: INK.bone, w: 2 }; },
  under(g) {
    const { k, y } = headAt(), a = angleOf(), n = V.phone ? 500 : 900, r = (V.phone ? 0.021 : 0.0165) * k * V.U;
    for (let i = 1; i <= n; i++) { const [x, v] = seed(i, a, n), f = i / n; g.fillStyle = f > 0.86 ? INK.gold : f > 0.5 ? '#C79B4A' : '#94713A'; g.beginPath(); g.arc(X(x * k), Y(v * k + y), r * (0.75 + 0.35 * f), 0, TAU); g.fill(); }
    cut.draw(g, ['136.5°', '138.5°'], true, angleOf() === GOLDEN_ANGLE ? INK.gold : INK.bone);
  },
  panel() { const a = angleOf(); return [`each seed ${a.toFixed(a === GOLDEN_ANGLE ? 3 : 2)}°`, a === GOLDEN_ANGLE ? '360° / Phi²' : `${Math.abs(a - GOLDEN_ANGLE).toFixed(2)}° off: spokes`]; },
};

/* ---- 6-L  The rose turns ------------------------------------------------------------------------------------------------ */

const turnCard = new Card(7);
const lapse = new Sheet();
let lapsed = -1, lapseKey = '';
/** Roses drawn so far: one a quarter of a second, thirty-one in 243 years. */
const roses = () => (turnCard.i < 4 ? 1 : turnCard.i > 4 || RM ? 31 : clamp(1 + Math.floor((turnCard.t - 0.4) / 0.25), 1, 31));
function layRoses(n: number) {
  const { R, y } = roseAt(), key = lapse.size;
  if (key !== lapseKey || n < lapsed) { lapse.paint(`${key}:none`, () => {}); lapsed = 0; lapseKey = key; }
  if (n <= lapsed) return;
  lapse.paint(`${key}:${n}`, (g) => {
    g.globalCompositeOperation = 'lighter'; g.strokeStyle = ROSE; g.lineWidth = 1; g.globalAlpha = 0.045;
    /* Every fourth line of each: thirty-one whole roses would burn the paper white. */
    for (let k = lapsed; k < n; k++) for (let j = 0; j < 730; j += 4) { const t = 5 * MEETING * k + 4 * j, a = venus(t, R), b = earth(t, R); g.beginPath(); g.moveTo(X(a[0]), Y(a[1] + y)); g.lineTo(X(b[0]), Y(b[1] + y)); g.stroke(); }
  }, lapsed > 0);
  lapsed = n;
}
/** Where the two meet, meeting after meeting: a five-pointed star that lands a little short of its start. */
const meetings = (from: number, n: number): Pt[] => { const { R, y } = roseAt(); return Array.from({ length: n + 1 }, (_, i) => { const [a, b] = earth((from + i) * MEETING, R * 0.86); return [a, b + y] as Pt; }); };
const CROSSED: [string, string, number, number][] = [['9 Dec 1874', '1874', 0.85, 1], ['6 Dec 1882', '1882', -0.65, 1], ['8 Jun 2004', '2004', -0.66, -1], ['5 to 6 Jun 2012', '2012', 0.585, -1]];
const untilNext = () => { const d = Math.max(0, (Date.UTC(2117, 11, 11) - Date.now()) / 864e5), y = Math.floor(d / 365.2425); return `${y} years ${Math.floor(d - y * 365.2425)} days`; };
const turns: Scene = {
  id: '6-L', cards: ['M6.22', 'M6.28'], tag: 'measured', still: true,
  step(m) { const was = roses(); turnCard.step(m); if (roses() > was && turnCard.i === 4) { beats.faint(); hooks.tick(ROSE); } },
  line() {
    const i = turnCard.i;
    if (i === 3) { const { y } = sunAt(); return { pts: arc(0.5 * sunAt().k, Math.PI / 2, Math.PI / 2 - TAU, 160, 0, y), color: '#FFF1EA' }; }
    /* The star turns with the roses: five more meetings, a little further round. */
    const grow = i === 1 && !RM ? 5 * clamp(turnCard.t / 2.6) : 5, n = roses() - 1, pts = meetings(5 * n, 5), whole = Math.floor(grow);
    const out = pts.slice(0, whole + 1); if (grow > whole) { const a = pts[whole], b = pts[whole + 1], q = grow - whole; out.push([mix(a[0], b[0], q), mix(a[1], b[1], q)]); }
    if (out.length < 2) out.push(out[0]);
    return { pts: out, color: INK.bone, w: 2.5 };
  },
  under(g) {
    const { R, y } = roseAt(), i = turnCard.i;
    if (i === 3) {
      const s = sunAt(), r = 0.5 * s.k * V.U;
      g.save(); g.fillStyle = '#FFF1EA'; g.globalAlpha *= 0.92; g.beginPath(); g.arc(V.cx, Y(s.y), r, 0, TAU); g.fill(); g.restore();
      CROSSED.forEach(([, said, off, d], k) => {
        /* December crossings climb, June's fall: the two sides of Venus's tilted road. */
        const a = d * 0.15, c = Math.cos(a), n = Math.sin(a), half = Math.sqrt(Math.max(0.05, 1 - off * off)) * 1.0, on = RM ? 1 : clamp((turnCard.t - 0.3 - 0.35 * k) / 0.4), f = RM ? 0.5 : (turnCard.t * 0.09 + 0.2 + 0.17 * k) % 1;
        const at = (u: number): [number, number] => [V.cx + r * (u * half * c - off * n), Y(s.y) - r * (u * half * n + off * c)];
        const p = at(-1), q = at(1), e = at(2 * f - 1); rule(g, p[0], p[1], q[0], q[1], '#B8792E', 2, 0.75 * on); spot(g, e[0], e[1], Math.max(4, 0.03 * r), INK.ink, on);
        const right = d < 0, end = right ? q : p; text(g, V.phone ? said : CROSSED[k][0], end[0] + (right ? 12 : -12), end[1] + (off > 0 ? -6 : 8), { align: right ? 'left' : 'right', size: V.phone ? 13 : 15, a: on });
      });
      return;
    }
    path(g, arc(R, 0, TAU, 160, 0, y), INK.dim, 1.5, 0.9); if (roses() === 1) { layRose(730); petals.show(g, 0.7); } else { layRoses(roses()); lapse.show(g); }
    if (i === 1 && turnCard.t > 2.6 || i === 2) {
      const [a, b] = [meetings(0, 0)[0], meetings(5, 0)[0]], x0 = X(0), y0 = Y(y), from = Math.atan2(a[1] - y, a[0]), to = Math.atan2(b[1] - y, b[0]), r = 0.98 * R * V.U;
      g.save(); g.globalAlpha *= 0.75; g.fillStyle = INK.gold; g.beginPath(); g.moveTo(x0, y0); g.arc(x0, y0, r, -Math.max(from, to), -Math.min(from, to)); g.closePath(); g.fill(); g.restore();
      text(g, '2.4°', X(V.phone ? 0.86 : 1.02), y0 + (V.phone ? 20 : 4), { align: V.phone ? 'right' : 'left', size: 15, color: INK.gold });
    }
    if (i === 2) sigil(g, godOf('comma').sigil, X(0), Y(y), 0.16 * V.U, RM ? 1 : E(turnCard.t / 1.4), hue(23.46));
    spot(g, X(0), Y(y), 4, '#FFF1EA', i === 2 ? 0 : 1);
  },
  voices: (): Voice[] => (turnCard.i === 6 ? [] : [{ id: 'one', f: 220, g: 0.35, tc: 1 }, { id: 'venus', f: (220 * TE) / TV, g: 0.25, tc: 1 }]),
  panel() {
    const i = turnCard.i, n = roses();
    if (i === 0) return ['T_E / T_V = 1.62552', 'Phi       = 1.61803', 'coincidence, as filed'];
    if (i === 1 || i === 2) return ['5 meetings  2,919.6 d', '8 years     2,922.0 d', 'each rose turns 2.395°'];
    if (i === 3) return ['next: 11 Dec 2117', `in ${untilNext()}`];
    return [`${Math.round(Math.min(243, n * 7.9933))} years, ${n} rose${n > 1 ? 's' : ''}`, `turned ${Math.min(72.8, (n - 1) * ROSE_TURN + (n > 30 ? 0.95 : 0)).toFixed(1)}°`, 'one petal is 72°'];
  },
};
const sunAt = () => (V.phone ? { k: 1.24, y: -0.12 } : { k: 1.66, y: 0.04 });


export const M6: Scene[] = [forty, cavendish, worlds, rose, theSwing, neptune, chain, belt, bargains, breaking, sunflower, turns];
