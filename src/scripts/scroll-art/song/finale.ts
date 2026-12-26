/**
 * The Song That Cannot Close, the finale (cards M7.25 to M7.33): one endless
 * tone, sixty-five that cancel to silence but for one stretch, the
 * twenty-one called by name, every picture of the piece as one thread, and
 * the reader's own chord. Six scenes, named and numbered as in the build
 * spec; the chord and the reader's stay are in chord.ts. chordImage draws
 * both the share image and the picture the reader keeps.
 */
import { E, S, TAU, clamp, hue, mix, resample, spiral, type God, type Pt } from './math';
import { bounded, joined } from './math3';
import { FRAME, ROLL, SEATS, boxed, chordOf, lagOf, longest, mmss, nameOf, partsOf, scope, stay, sweep, weigh, type Part, type Weights } from './chord';
import { Card, DISPLAY, Ease, INK, MONO, RM, SOFT, Sheet, V, X, Y, edge, hooks, path, rule, sigil, text, wall, type Scene } from './stage';
import { beats, db, hush, type Voice } from './sound';

/** Tones as voices: together they stand as loud as one. */
export const sung = (parts: Part[], g = 1, tc = 0.3): Voice[] => { const p = Math.sqrt(parts.reduce((s, x) => s + x.a * x.a, 0) || 1); return parts.map((x) => ({ id: `chord-${x.id}`, f: x.f, g: (g * x.a) / p, tc })); };
const inkOf = (x: God) => (x.cents === undefined ? INK.bone : hue(x.cents));
/** The stage in widths, as the bounded sound counts it. */
const span = () => (2 * edge() * V.U) / V.W;

/* ---- F-1  The pure tone ------------------------------------------------------ */

const pure: Scene = {
  id: 'F-1', cards: ['M7.25', 'M7.26'], tag: 'proven', still: true,
  line(m) { const e = edge(), a = V.phone ? 0.26 : 0.3; return { pts: Array.from({ length: 901 }, (_, i) => { const x = mix(-e, e, i / 900); return [x, a * Math.sin(TAU * (x / 0.5 - (RM ? 0 : 0.5 * m.t)))] as Pt; }), color: hue(0) }; },
  voices: () => [{ id: 'one', f: 220, g: 1, tc: 1.4 }],
  panel: () => ['one pitch: 220 Hz', 'width in pitch: 0', 'length: no end'],
};

/* ---- F-2, F-3  The bounded sound, and a life ----------------------------------- */

const joinedIn = new Ease([1, 1, 1], 0.12, 0);
const boundCard = new Card(2);
export const tonesNow = { J: 0 };
const ghost = new Sheet();
const AMP = () => (V.phone ? 0.52 : 0.62);
const packetLine = (J: number): Pt[] => { const e = edge(), w = span(), a = AMP(); return Array.from({ length: 721 }, (_, i) => { const u = i / 720, x = (u - 0.5) * w; return [mix(-e, e, u), a * bounded(x, J)] as Pt; }); };
function ghosts(g: CanvasRenderingContext2D, J: number) {
  /* Four pairs at a time, so the sheet is not redrawn on every frame. */
  const n = Math.ceil(J / 4) * 4;
  ghost.paint(`${ghost.size}:${n}`, (c) => {
    const e = edge(), w = span(); c.strokeStyle = INK.bone; c.lineWidth = 1.5; c.globalAlpha = 0.04;
    for (let j = -n; j <= n; j++) { const k = TAU * 8 + (j * TAU) / 6, a = 0.42 * AMP(); c.beginPath(); for (let i = 0; i <= 400; i++) { const u = i / 400, x = X(mix(-e, e, u)), y = Y(a * Math.cos(k * (u - 0.5) * w)); if (i) c.lineTo(x, y); else c.moveTo(x, y); } c.stroke(); }
  });
  ghost.show(g);
}
const theBounded: Scene = {
  id: 'F-2', cards: ['M7.27', 'M7.28'], tag: 'proven', still: true,
  step(m) { boundCard.step(m); joinedIn.step(m); tonesNow.J = joined(joinedIn.get(m)); },
  line(m) { return { pts: packetLine(joined(joinedIn.get(m))), color: hue(0) }; },
  under(g, m) { ghosts(g, joined(joinedIn.get(m))); if (boundCard.i === 1 && m.active) { const a = S(boundCard.t / 0.8), y = Y(-AMP()) + 22; for (const [x, s] of [[0.15, 'silence'], [0.5, 'the note'], [0.85, 'silence']] as const) text(g, s, V.W * x, y, { color: x === 0.5 ? INK.bone : SOFT, size: V.phone ? 13 : 16, a }); } },
  panel(m) { const n = 2 * Math.round(joined(joinedIn.get(m))) + 1; return [`tones ${n}`, 'each runs forever', n > 60 ? 'flat outside one stretch' : 'adding']; },
};
const life: Scene = {
  id: 'F-3', cards: ['M7.29', 'M7.29'], tag: 'image', still: true,
  step() { tonesNow.J = 32; },
  line: () => ({ pts: packetLine(32), color: hue(0) }),
  under(g, m) {
    /* The tones it is made of, still going by on both sides of it. */
    const e = edge(), a = 0.42 * AMP();
    for (let j = -4; j <= 4; j++) { const k = 8 + j * 0.62; path(g, Array.from({ length: 221 }, (_, i) => { const u = i / 220; return [mix(-e, e, u), a * Math.cos(TAU * (k * (u - 0.5) - (RM ? 0 : m.t * (0.35 + 0.04 * j))))] as Pt; }), INK.bone, 1.5, 0.1); }
    for (const s of [-1, 1]) { const x = V.cx + s * 0.2 * V.W; const h = V.phone ? 0.58 : 0.86; rule(g, x, Y(h), x, Y(-h), INK.dim, 3); text(g, s < 0 ? 'start' : 'finish', x, Y(-h) + 18, { color: SOFT }); }
  },
  panel: () => ['65 tones', 'in step for one stretch'],
};

/* ---- F-4  The roll call ------------------------------------------------------------ */

const lit = new Ease([20, 21, 21], 2, 0);
const roll = { n: 0, turned: -9, all: -9 };
const present = (n: number): Part[] => ROLL.slice(0, n).flatMap((x) => partsOf(x, 1 / Math.sqrt(21)));
const TURNER = ROLL.findIndex((x) => x.id === 'turner') + 1;
export const lagNow = { deg: 90 };
const ringOf = () => (V.phone ? { r: 0.8, y: -0.2, s: 0.076, k: 0.54 } : { r: 0.98, y: 0, s: 0.092, k: 0.7 });
/** Each Warden's beat, once, as its sigil lights. */
const beatOf = (x: God) => { if (x.id === 'ferryman') beats.ferryman(); else if (x.id === 'grain') beats.grain(); else if (x.id === 'faint') beats.faint(); else if (x.id === 'exile') beats.exile(); };
const rollCall: Scene = {
  id: 'F-4', cards: ['M7.30', 'M7.31'], tag: 'image', still: true,
  step(m) {
    lit.step(m); const n = Math.floor(lit.get(m) + 1e-6);
    if (n > roll.n && m.active) for (const x of ROLL.slice(roll.n, n)) { if (n - roll.n < 3) { beatOf(x); hooks.tick(inkOf(x)); } if (x.id === 'turner') roll.turned = wall(); if (x.id === 'comma') roll.all = wall(); }
    roll.n = n; lagNow.deg = RM || n < TURNER ? (n >= TURNER ? 90 : 0) : 90 * S((wall() - roll.turned) / 0.6);
  },
  leave() { roll.n = 0; },
  line(m) {
    const b = ringOf(), n = Math.max(2, Math.floor(lit.get(m) + 1e-6)), parts = present(n);
    /* With all of them in, the root and the Comma swell and settle three times a second. */
    const beat = n >= 21 && !RM ? 1 + 0.06 * Math.cos(TAU * 3 * (wall() - roll.all)) : 1;
    return { pts: scope(parts, (RM ? 1 : m.t) / 110 + 0.2, lagNow.deg, V.phone ? 384 : 512).map(([x, y]) => [x * b.k * beat * 1.15, y * b.k * beat * 1.15 + b.y] as Pt), color: INK.bone, w: 2.2 };
  },
  over(g, m) {
    const b = ringOf(), n = lit.get(m);
    ROLL.forEach((x, i) => { const a = Math.PI / 2 - (TAU * (i + 0.5)) / 21, on = clamp(n - i); sigil(g, x.sigil, X(b.r * Math.cos(a)), Y(b.r * Math.sin(a) + b.y), Math.min(24, b.s * V.U), 1, on > 0 ? inkOf(x) : INK.dim, 0.35 + 0.65 * on); });
    const x = ROLL[clamp(Math.floor(n + 1e-6) - 1, 0, 20)];
    if (!V.phone) text(g, x.id === 'comma' ? 'the Comma' : nameOf(x), X(1.32), Y(0), { align: 'left', size: 22, font: DISPLAY, weight: 700, color: inkOf(x) });
  },
  voices: () => sung(present(roll.n), 1.3),
  panel(m) { const n = Math.floor(lit.get(m) + 1e-6); return [`called ${n} of 21`, n >= 21 ? '3.00 beats a second' : nameOf(ROLL[Math.max(0, n - 1)])]; },
};

/* ---- F-5  The pull-back -------------------------------------------------------------- */

const pulled = new Ease([1, 1], 0.13, 0);
const threadOf: { key: string; pts: Pt[]; scenes: number; per: number } = { key: '', pts: [], scenes: 0, per: 0 };
/** Every figure of the piece at its middle, stacked in order and joined end to end: one stroke, in stage heights. */
function thread() {
  const key = `${V.W}x${V.H}`;
  if (threadOf.key === key) return threadOf;
  const per = V.phone ? 34 : 90, H = V.H / V.U, half = (0.45 * V.W) / V.U, figs = hooks.figures(), out: Pt[] = [];
  figs.forEach((f, k) => {
    const lim = 1.06 * edge(), p = resample(f.map(([x, y]) => [clamp(x, -lim, lim), clamp(y, -H, H)] as Pt), per); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const [x, y] of p) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const s = Math.min((2 * half) / Math.max(0.05, x1 - x0), (0.86 * H) / Math.max(0.05, y1 - y0), 3);
    for (const [x, y] of p) out.push([(x - (x0 + x1) / 2) * s, (y - (y0 + y1) / 2) * s - k * H]);
  });
  return Object.assign(threadOf, { key, pts: out, scenes: figs.length, per });
}
const everyone = chordOf(weigh({}));
const pullBack: Scene = {
  id: 'F-5', cards: ['M7.32', 'M7.32'], tag: 'image', still: true,
  step: (m) => pulled.step(m),
  leave() { threadOf.key = ''; },
  line(m) {
    const T = thread(), p = pulled.get(m), out = E(clamp(p / 0.6)), turn = S((p - 0.6) / 0.4), n = T.pts.length, H = V.H / V.U, k = (1 / T.scenes) ** out, e = edge();
    /* The eye starts on the last picture and backs away until all of them fit. */
    const mid = -((T.scenes - 1) / 2) * H, at = mix(-(T.scenes - 1) * H, mid, (1 - k) / (1 - 1 / T.scenes)), a = (turn * Math.PI) / 2, c = Math.cos(a), s = Math.sin(a), long = (2 * e) / H;
    return { pts: T.pts.map(([x, y], i) => {
      const px = x * k, py = (y - at) * k, u = i / (n - 1), rx = px * c - py * s * mix(1, long, turn), ry = px * s + py * c;
      return [mix(rx, mix(-e, e, u), turn), mix(ry, 0.62 * sweep(everyone, mix(-e, e, u) * 1.6), S(turn * 1.4 - 0.4))] as Pt;
    }), w: mix(2.5, 1.6, out * (1 - turn)), color: INK.bone };
  },
  panel(m) { const T = thread(), p = pulled.get(m), k = T.scenes ** E(clamp(p / 0.6)); return [`pictures in view ${Math.min(T.scenes, Math.max(1, Math.round(k)))} of ${T.scenes}`, p > 0.95 ? 'seen from the side' : 'one stroke']; },
};

/* ---- F-6  The reader's chord ------------------------------------------------------------- */

const mine = { read: 0, w: {} as Weights, parts: [] as Part[], lag: 90, from: -1, rested: false, now: 0, sigil: [] as Pt[] };
/** Taken once, as the card comes up: from here on the chord is the reader's. */
export function readerSeat(): { sigil: Pt[]; plate: string[] } {
  mine.w = weigh(stay.gods); mine.parts = chordOf(mine.w); mine.lag = lagOf(mine.w); mine.now = Date.now(); mine.read = stay.read; mine.from = wall(); mine.rested = false; mine.sigil = boxed(scope(mine.parts, 0.35 + (stay.read % 1), mine.lag));
  lagNow.deg = mine.lag;
  return { sigil: mine.sigil, plate: [mmss(stay.read), 'You', ''] };
}
export const chordStands = () => mine.from >= 0;
const clockAt = (ms: number) => new Date(ms).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
const readers: Scene = {
  id: 'F-6', cards: ['M7.33', 'M7.33'], tag: 'image', still: true,
  step(m) {
    if (mine.from < 0) readerSeat();
    lagNow.deg = mine.lag;
    /* Zero's share of the reader's time is the length of the rest in the middle. */
    if (m.active && !mine.rested && wall() - mine.from > 3) { mine.rested = true; hush(1.2 * (mine.w.zero ?? 0.15)); for (const id of ['ferryman', 'grain', 'faint'] as const) if ((mine.w[id] ?? 0) > 0.5) beatOf(SEATS.find((x) => x.id === id)!); }
  },
  line(m) {
    const e = edge(), b = V.phone ? 0.88 : 1.3, parts = mine.parts.length ? mine.parts : everyone, a = V.phone ? 0.36 : 0.5, y0 = V.phone ? 0.04 : 0.16;
    return { pts: Array.from({ length: V.phone ? 700 : 1300 }, (_, i) => { const n = V.phone ? 699 : 1299, x = mix(-e, e, i / n), inside = clamp((b - Math.abs(x)) / 0.08); return [x, y0 + a * S(inside) * sweep(parts, x * 1.4 - (RM ? 0 : m.t * 0.22)) * 1.25] as Pt; }) };
  },
  under(g) {
    const b = V.phone ? 0.88 : 1.3, y0 = V.phone ? 0.04 : 0.16, h = V.phone ? 0.44 : 0.62;
    for (const [s, at, said] of [[-1, stay.began || mine.now, 'your first scroll'], [1, mine.now, 'this moment']] as const) { const x = X(s * b), al = s < 0 ? 'left' : 'right'; rule(g, x, Y(y0 + h), x, Y(y0 - h), INK.dim, 3); if (at) text(g, clockAt(at), x, Y(y0 - h) + 18, { size: 15, align: al }); text(g, said, x, Y(y0 - h) + 37, { color: SOFT, align: al }); }
  },
  voices: () => sung(mine.parts, wall() - mine.from < 6 ? 1.2 : db(-6), 0.6),
  chip: () => [V.phone ? 186 : V.cx - 56, V.phone ? 8 : 20],
  panel() { const top = longest(stay.gods, 1)[0]; return [`read for ${mmss(mine.read)}`, top ? `longest with ${nameOf(top)}` : 'every god at one weight', 'kept in this tab only']; },
};
export const FINALE: Scene[] = [pure, theBounded, life, rollCall, pullBack, readers];

/* ---- The two pictures ------------------------------------------------------------------------ */

/** Two seconds of z as light: the whole figure faint, its last frame bright. */
function lightOf(g: CanvasRenderingContext2D, parts: Part[], lag: number, x: number, y: number, r: number, k = 1) {
  const all = parts.reduce((s, p) => s + p.a, 0), root = 220;
  g.save(); g.lineJoin = g.lineCap = 'round'; g.globalCompositeOperation = 'lighter';
  const frames = Math.round(2 / FRAME);
  for (let f = 0; f <= frames; f++) {
    const last = f === frames, p = scope(parts, 0.001 + f * FRAME, lag, 1200);
    /* Each frame takes the ink of the pitch leading it, by weight, round the octave. */
    let t = ((f * 0.6180339887) % 1) * all, c = hue(0); for (const q of parts) { t -= q.a; if (t <= 0) { c = hue(1200 * Math.log2(q.f / root) - 1200 * Math.floor(Math.log2(q.f / root))); break; } }
    g.strokeStyle = last ? INK.bone : c; g.globalAlpha = last ? 0.95 : 0.075; g.lineWidth = (last ? 3 : 1.6) * k;
    g.beginPath(); p.forEach(([a, b], i) => (i ? g.lineTo(x + a * r, y - b * r) : g.moveTo(x + a * r, y - b * r))); g.stroke();
  }
  g.restore();
}
/** The Comma's gap, 7.04 degrees of it, on the piece's own twelve-turn spiral. */
function gapMark(g: CanvasRenderingContext2D, x: number, y: number, k: number) {
  g.save(); g.lineWidth = 0.05 * k; g.lineCap = 'round'; g.strokeStyle = INK.bone; g.beginPath();
  for (let i = 0; i <= 700; i++) { const { deg, r } = spiral(i / 700), a = ((deg - 90) * Math.PI) / 180, q = (r / 24) * k; if (i) g.lineTo(x + q * Math.cos(a), y + q * Math.sin(a)); else g.moveTo(x + q * Math.cos(a), y + q * Math.sin(a)); }
  g.stroke(); g.strokeStyle = INK.gold; g.beginPath(); g.arc(x, y, 1.12 * k, -Math.PI / 2, -Math.PI / 2 + (7.04 * Math.PI) / 180); g.lineWidth = 0.09 * k; g.stroke(); g.restore();
}
const TITLE = ['The Song That', 'Cannot Close'];
/** 1200 by 630: the roll-call chord at even weights, the title, and the gap. Nothing in it moves, so it renders alike every run. */
export function shareImage(): HTMLCanvasElement {
  const c = document.createElement('canvas'); c.width = 1200; c.height = 630; const g = c.getContext('2d')!;
  g.fillStyle = INK.stage; g.fillRect(0, 0, 1200, 630);
  lightOf(g, everyone, 90, 800, 300, 330);
  g.fillStyle = INK.bone; g.font = `700 84px ${DISPLAY}`; g.textBaseline = 'alphabetic'; TITLE.forEach((s, i) => g.fillText(s, 56, 480 + i * 88));
  gapMark(g, 1110, 540, 46);
  return c;
}
/** 1080 by 1350: the reader's own, with the date and the three gods they stayed with longest. */
export function keptImage(): HTMLCanvasElement {
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1350; const g = c.getContext('2d')!;
  g.fillStyle = INK.stage; g.fillRect(0, 0, 1080, 1350);
  lightOf(g, mine.parts.length ? mine.parts : everyone, mine.lag, 540, 520, 520, 1.1);
  g.fillStyle = INK.bone; g.textBaseline = 'alphabetic'; g.font = `700 76px ${DISPLAY}`; TITLE.forEach((s, i) => g.fillText(s, 72, 1090 + i * 80));
  g.font = `600 27px ${MONO}`; g.fillStyle = '#C6C9D0';
  const top = longest(stay.gods).map(nameOf);
  g.fillText(new Date(mine.now || Date.now()).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }), 72, 1234);
  if (top.length) g.fillText(top.join(', '), 72, 1278);
  gapMark(g, 962, 1212, 58);
  return c;
}
/** Hands the reader their picture: the device's share sheet where it takes a file, else a download. Nothing is uploaded. */
export async function keepChord(): Promise<void> {
  await document.fonts?.ready;
  const blob = await new Promise<Blob | null>((ok) => keptImage().toBlob(ok, 'image/png')); if (!blob) return;
  const file = new File([blob], 'my-chord.png', { type: 'image/png' });
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); return; } catch (e) { if ((e as Error).name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
