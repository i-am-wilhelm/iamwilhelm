/**
 * The Song That Cannot Close: the page's one loop. It reads the scroll as
 * beats (a card at rest under the stage is a whole number), gives each
 * scene its progress, hands the line from one figure to the next, and
 * paints: ground, furniture, the line with its afterglow and glow, the
 * tick strip, the god on stage. Panel, tag and name plate are text in the
 * page; the canvas is decoration to a screen reader, and the cards carry
 * the essay without it.
 *
 * It also keeps what outlives a scene: the shards of the broken box, the
 * time the reader rests with each god (chord.ts), and the reader's own seat.
 */
import { E, GODS, S, TAU, clamp, handoff, handoffAt, hue, mix, mixHex, spiral, type God, type GodId, type Pt } from './math';
import { Ease, INK, RM, V, X, Y, hooks, rule, sigil, spot, type Fig, type Moment, type Scene } from './stage';
import { ACT_1, depth } from './act1';
import { ACT_2 } from './act2';
import { M5 } from './m5';
import { M6 } from './m6';
import { M7, heard } from './m7';
import { FINALE, chordStands, keepChord, lagNow, readerSeat, shareImage, sung, tonesNow } from './finale';
import { SEATS, homes, linger, partsOf, recall, stay } from './chord';
import { BITS } from './math3';
import { beats, click, db, hush, lag, onSound, packetTone, population, soundOn, strike, toggleSound, train, voices, type Voice } from './sound';

const SCENES: Scene[] = [...ACT_1, ...ACT_2, ...M5, ...M6, ...M7, ...FINALE];
const $ = <T extends HTMLElement>(q: string) => document.querySelector<T>(q)!;

const stage = $('#song-stage');
const canvas = $<HTMLCanvasElement>('#song-canvas');
const g = canvas.getContext('2d')!;
const panel = $('#song-panel'), tag = $('#song-tag'), plate = $('#song-plate'), act = $('#song-act'), plus = $<HTMLButtonElement>('#song-plus');
const dial = $<HTMLCanvasElement>('#song-spiral');
const grip = $('#song-grip'), chip = $<HTMLButtonElement>('#song-chip');
const steps = [...document.querySelectorAll<HTMLElement>('[data-card]')];
const ids = steps.map((s) => s.dataset.card!);

/* ---- Where each scene stands --------------------------------------- */

const range = SCENES.map((s) => ({ a: ids.indexOf(s.cards[0]), b: ids.indexOf(s.cards[1]) }));
const size = (i: number) => range[i].b - range[i].a + 1;
let rests: number[] = [];

const layer = () => { const c = document.createElement('canvas'); return { c, g: c.getContext('2d')! }; };
const trail = layer(), sharp = layer(), glow = layer(), before = layer();

function measure() {
  const r = stage.getBoundingClientRect();
  const mobile = innerWidth < 860;
  V.W = stage.clientWidth; V.H = stage.clientHeight; V.phone = mobile;
  V.U = 0.45 * Math.min(V.W, V.H); V.cx = V.W / 2; V.cy = V.H * (mobile ? 0.54 : 0.5);
  V.dpr = Math.min(devicePixelRatio || 1, mobile ? 1.5 : 2); V.N = mobile ? 1024 : 2048;
  for (const c of [canvas, trail.c, before.c]) { c.width = Math.round(V.W * V.dpr); c.height = Math.round(V.H * V.dpr); }
  for (const c of [sharp.c, glow.c]) { c.width = Math.ceil(V.W / 4); c.height = Math.ceil(V.H / 4); }
  dial.width = dial.height = 56 * Math.min(2, devicePixelRatio || 1);
  dialAt = -1;
  /* A card is at rest with its top 34 px under the stage, where the pager sets it. */
  rests = steps.map((s) => s.getBoundingClientRect().top + scrollY - r.height - 34);
  const last = steps[steps.length - 1].closest<HTMLElement>('.song-slot')!.getBoundingClientRect();
  rests.push(last.bottom + scrollY - r.height - 34);
}

/** Beats: 3.25 is a quarter of the way from the fourth card's rest to the fifth's. */
function beatAt(y: number): number {
  if (y <= rests[0]) return Math.max(-1, (y - rests[0]) / Math.max(1, rests[0]));
  for (let i = 1; i < rests.length; i++) if (y < rests[i]) return i - 1 + (y - rests[i - 1]) / (rests[i] - rests[i - 1]);
  return rests.length - 1;
}
/** With motion reduced a scene shows its states at 0, a half and 1; the prologue keeps its dot, and the zoom stops at its first level, for the keys and the + to take on. */
function progress(i: number, beat: number): number {
  const p = clamp((beat - range[i].a) / size(i));
  if (!RM) return p;
  const n = size(i), at = clamp(Math.floor(beat + 0.35) - range[i].a, 0, n - 1);
  if (SCENES[i].still) return at / n;
  const q = n > 1 ? Math.round((2 * at) / (n - 1)) / 2 : 0;
  return SCENES[i].id === 'P-A' ? Math.min(q, 0.5) : SCENES[i].id === '2-A' ? Math.min(q, 0.6) : q;
}

/* ---- The clicks' twin on screen -------------------------------------- */

let now = 0;
/** Click times on the strip; `to` marks a stretch too fast to tell apart. */
let strip: { t: number; to?: number; seen?: boolean; color?: string }[] = [];
let lit = -9, dimFrom = -9;
/** The line's head brightens for 80 ms, never more than three times a second. */
const flash = () => { if (now - lit > 0.34) lit = now; };
hooks.flash = flash;
hooks.tick = (color) => { strip.push({ t: now, seen: true, color }); flash(); };
hooks.solid = (dt, color) => { const last = strip.findLast((e) => e.to && e.color === color); if (last && now - last.to! < 0.1) last.to = now; else strip.push({ t: now - dt, to: now, seen: true, color }); flash(); };
const phases = new Map<string, number>();
hooks.pace = (id, rate, dt, color) => {
  /* Ticks under 6 px apart are a line. */
  if (0.5 * V.W < 6 * rate) { hooks.solid(dt, color); return; }
  let ph = (phases.get(id) ?? 0) + rate * dt;
  while (ph >= 1) { ph -= 1; hooks.tick(color); }
  phases.set(id, ph);
};
function drawStrip() {
  strip = strip.filter((e) => now - (e.to ?? e.t) < 2.1);
  const v = 0.5 * V.W, y = V.H - 7;
  for (const e of strip) {
    if (e.t > now) continue;
    if (!e.seen) { e.seen = true; flash(); }
    const x = V.W - (now - e.t) * v;
    if (e.to) { g.save(); g.fillStyle = e.color ?? INK.bone; g.globalAlpha *= 0.75; g.fillRect(x, y - 8, V.W - (now - e.to) * v - x + 1, 8); g.restore(); }
    else rule(g, x, y - 8, x, y, e.color ?? INK.bone, 2, 0.85);
  }
}

/* ---- God entrances ----------------------------------------------------- */

const gods: (God & { at: number })[] = GODS.map((x) => ({ ...x, at: ids.indexOf(x.card) }));
/* The twenty-second seat: its sigil and its plate are made as the reader reaches it. */
gods.push({ id: 'reader', card: 'M7.33', at: ids.indexOf('M7.33'), plate: ['', 'You', ''], sigil: [[0, 0], [0, 0]] });
/** A Warden's percussion as rings from the sigil: [when, how long, how far]. */
let rings: [number, number, number][] = [];
let guest: (God & { at: number }) | null = null, since = 0, leaving = 0;
const voiced = new Set<string>();
let embers: { x: number; y: number; ph: number; born: number; gold: boolean }[] = [];

/** The new god's click signature for 4 s, with every god already on stage. */
function voice(id: string) {
  const i = gods.findIndex((x) => x.id === id);
  if (id === 'zero') { hooks.rest(); return; }
  if (gods[i].beats) {
    rings = id === 'ferryman' ? [[now, 0.5, 1], [now + 0.499, 0.5, 0.7]] : id === 'grain' ? [0, 1, 2].map((k) => [now + k * 0.5, 0.25, 0.5]) : id === 'faint' ? [[now, 1, 0.6]] : id === 'exile' ? [[now, 3, 3]] : [];
    if (id === 'ferryman') { beats.ferryman(); strip.push({ t: now }, { t: now + 0.499 }); }
    else if (id === 'grain') for (const k of [0, 1, 2]) { beats.grain(k * 0.5); strip.push({ t: now + k * 0.5 }); }
    else if (id === 'faint') { beats.faint(); strip.push({ t: now }); }
    else if (id === 'exile') beats.exile();
    else if (id === 'omega') { beats.omega(BITS); BITS.forEach((b, k) => { if (b) strip.push({ t: now + 0.3 + k / 16 }); }); }
    return;
  }
  /* From the quarter turn on a god has a pitch, and enters as a tone; the choir sings inside the Unbroken's voice. */
  if (i > gods.findIndex((x) => x.id === 'returner')) { if (gods[i].tones) strike(id === 'choir' ? [...gods[i].tones!, ...gods.find((x) => x.id === 'unbroken')!.tones!.map(([f, a]) => [f, a / 2] as [number, number])] : gods[i].tones!); return; }
  hooks.signatures(gods.slice(0, i + 1).map((x) => [x.id, 0, 4]));
}
hooks.rest = () => { hush(); dimFrom = now; };
hooks.signatures = (list) => {
  const doubled = beat > ids.indexOf('M3.05') - 0.1, hued = beat > ids.indexOf('M3.20') - 0.1;
  for (const [id, from, long] of list) {
    const x = GODS.find((y) => y.id === id)!;
    if (!x.rate) continue;
    for (let k = 0; k / x.rate < long; k++) {
      const at = from + k / x.rate, hz = 1000 * x.rate, a = db(x.db!);
      /* Once the Turner is here every click sounds twice, left then right, a quarter of its period apart. */
      if (doubled) { click(hz, a, at, 1, 0); click(hz, a, at + 0.25 / x.rate, 0, 1); } else click(hz, a, at);
      strip.push({ t: now + at, color: hued && x.cents !== undefined ? hue(x.cents) : undefined });
    }
  }
};
/** A god the reader's own touch brings in. */
let called: { id: GodId; from: number } | null = null;
hooks.enter = (id) => { called = { id, from: beat }; };
function slot() {
  const half = Math.max(24, 0.15 * V.U);
  return V.phone ? { half, x: 20 + half, y: V.H - 24 - half } : { half, x: V.W - 34 - half, y: V.H - 30 - half };
}
function entrances(beat: number, dt: number) {
  if (called && Math.abs(beat - called.from) > 0.9) called = null;
  const next = gods.find((x) => (x.called ? called?.id === x.id : beat > x.at - 0.08 && beat < x.at + 0.9)) ?? null;
  if (next && next !== guest) {
    guest = next; since = now; leaving = 0;
    if (next.id === 'reader') Object.assign(next, readerSeat());
    const [n, name, epithet] = next.plate, lines = [n, name ?? '', epithet ?? ''];
    [...plate.children].forEach((el, i) => { el.textContent = lines[i]; });
    if (!voiced.has(next.id)) { voiced.add(next.id); voice(next.id); }
    if (V.night && !RM) { const s = slot(); embers = Array.from({ length: 40 }, (_, i) => ({ x: s.x + (Math.random() * 2 - 1) * s.half, y: s.y + (Math.random() * 2 - 1) * s.half, ph: Math.random() * TAU, born: now + Math.random() * 1.2, gold: i % 2 === 0 })); }
  }
  leaving = clamp(leaving + (next ? -dt : dt) / 0.4);
  if (!next && leaving >= 1) guest = null;
  const set = RM ? 1 : S((now - since - 0.9) / 0.5);
  plate.style.opacity = guest ? String((set * (1 - leaving)).toFixed(3)) : '0';
}
function drawGod(head: Pt) {
  if (!guest) return;
  for (const e of embers) {
    const age = now - e.born;
    if (age < 0 || age > 2.5) continue;
    spot(g, e.x + 0.02 * V.U * Math.sin(TAU * 0.7 * now + e.ph), e.y - 0.15 * V.U * age, 1.6, e.gold ? INK.gold : INK.dim, Math.sin((Math.PI * age) / 2.5) * (1 - leaving));
  }
  const s = slot(), q = RM ? 1 : E((now - since) / 1.4), a = 1 - leaving;
  const color = guest.at > ids.indexOf('M3.20') && guest.cents !== undefined ? hue(guest.cents) : INK.bone, [x0, y0] = guest.sigil[0];
  sigil(g, guest.sigil, s.x, s.y, s.half, q, color, a);
  if (q > 0.9) for (const [x, y] of guest.dots ?? []) spot(g, s.x + x * s.half, s.y - y * s.half, 2, color, a);
  for (const [at, long, far] of rings) { const u = (now - at) / long; if (u > 0 && u < 1 && !RM) { g.save(); g.globalAlpha *= 0.8 * (1 - u) * a; g.strokeStyle = color; g.lineWidth = 2; g.beginPath(); g.arc(s.x, s.y, s.half * (1 + far * u), 0, TAU); g.stroke(); g.restore(); } }
  /* The stroke comes off the head of the line, and lets go once the sigil stands. */
  if (!RM) rule(g, X(head[0]), Y(head[1]), s.x + x0 * s.half, s.y - y0 * s.half, color, 1.5, 0.4 * (1 - S((now - since - 1.1) / 0.5)) * a);
}

/* ---- The line ------------------------------------------------------------ */

function trace(c: CanvasRenderingContext2D, fig: Fig, k: number, a = 1) {
  c.lineCap = 'round'; c.lineJoin = fig.runs ? 'bevel' : 'round';
  for (const r of fig.runs ?? [{ a: 0, b: fig.pts.length - 1, color: fig.color ?? INK.bone, alpha: 1 }]) {
    c.globalAlpha = a * r.alpha; c.strokeStyle = r.color;
    c.beginPath();
    for (let i = r.a; i <= r.b; i++) { const [x, y] = fig.pts[i]; if (i > r.a) c.lineTo(X(x) * k, Y(y) * k); else c.moveTo(X(x) * k, Y(y) * k); }
    c.stroke();
  }
  c.globalAlpha = 1;
}
/** A figure in a hand-off: its runs found again on the resampled stroke, and evened out as it leaves. */
function carried(f: Fig, n: number, q: number): Fig['runs'] {
  if (!f.runs) return undefined;
  let len = 0;
  const at = f.pts.map((p, i) => (len += i ? Math.hypot(p[0] - f.pts[i - 1][0], p[1] - f.pts[i - 1][1]) : 0));
  const to = (i: number) => Math.round((at[i] / len) * (n - 1));
  return f.runs.map((r) => ({ a: to(r.a), b: to(r.b), color: mixHex(r.color, f.color ?? INK.bone, q), alpha: mix(r.alpha, 1, q) }));
}
let owed = 0;
function drawLine(fig: Fig, dt: number) {
  const w = fig.w ?? 2.5, a = mix(1, 0.2, dimFrom > 0 ? clamp((now - dimFrom) / 0.15) * (1 - clamp((now - dimFrom - 1.35) / 0.15)) : 0);
  /* The afterglow: the line's own layer fades under it. Small fades are saved up, so eight-bit alpha always reaches nothing. */
  const t = trail.g;
  t.setTransform(1, 0, 0, 1, 0, 0);
  if (RM) t.clearRect(0, 0, trail.c.width, trail.c.height);
  else {
    owed = 1 - (1 - owed) * (1 - (V.night ? 0.08 : 0.2)) ** (dt * 60);
    if (owed >= 0.2) { t.globalCompositeOperation = 'destination-out'; t.fillStyle = `rgba(0,0,0,${owed})`; t.fillRect(0, 0, trail.c.width, trail.c.height); t.globalCompositeOperation = 'source-over'; owed = 0; }
  }
  t.setTransform(V.dpr, 0, 0, V.dpr, 0, 0);
  t.lineWidth = w; trace(t, fig, 1, a);
  g.drawImage(trail.c, 0, 0, V.W, V.H);
  /* Drawn sharp, then blurred once: a blur for every stretch of the stroke would cost a frame. */
  const b = glow.g, c = sharp.g;
  c.clearRect(0, 0, sharp.c.width, sharp.c.height); b.clearRect(0, 0, glow.c.width, glow.c.height);
  c.lineWidth = w * 0.7; trace(c, fig, 0.25);
  b.filter = 'blur(3px)'; b.drawImage(sharp.c, 0, 0); b.filter = 'none';
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = (V.night ? 0.8 : 0.55) * a; g.imageSmoothingEnabled = true;
  g.drawImage(glow.c, 0, 0, V.W, V.H); g.restore();
  const on = 1 - (now - lit) / 0.08, h = fig.pts[fig.pts.length - 1];
  if (on > 0) { const c = fig.color ?? INK.bone; spot(g, X(h[0]), Y(h[1]), 5, c, a); spot(g, X(h[0]), Y(h[1]), 13, c, 0.3 * a); }
}

function paper(a: number) {
  const u = V.U / 4;
  a *= V.night ? 0.6 : 1;
  if (a <= 0) return;
  g.save(); g.globalAlpha = a; g.strokeStyle = INK.grid; g.lineWidth = 1.5; g.beginPath();
  for (let x = V.cx % u; x < V.W; x += u) { g.moveTo(x, 0); g.lineTo(x, V.H); }
  for (let y = V.cy % u; y < V.H; y += u) { g.moveTo(0, y); g.lineTo(V.W, y); }
  g.stroke(); g.restore();
  rule(g, 0, V.cy, V.W, V.cy, INK.dim, 1.5, 0.5 * a); rule(g, V.cx, 0, V.cx, V.H, INK.dim, 1.5, 0.5 * a);
}

/* ---- The progress spiral --------------------------------------------------- */

let dialAt = -1;
function drawSpiral(P: number) {
  if (Math.abs(P - dialAt) < 0.0008) return;
  dialAt = P;
  const c = dial.getContext('2d')!, k = dial.width / 56;
  /* From the start line at the top, clockwise. */
  const at = (q: number): Pt => { const { deg, r } = spiral(q), a = ((deg - 90) * Math.PI) / 180; return [28 + r * Math.cos(a), 28 + r * Math.sin(a)]; };
  c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, 56, 56);
  c.lineWidth = 1.5; c.lineCap = 'round'; c.strokeStyle = INK.dim;
  c.beginPath(); c.moveTo(28, 20); c.lineTo(28, 2); c.stroke();
  c.fillStyle = INK.dim;
  for (let i = 1; i <= 12; i++) { const [x, y] = at(i / 12); c.beginPath(); c.arc(x, y, 1.7, 0, TAU); c.fill(); }
  c.strokeStyle = INK.bone; c.beginPath();
  const n = Math.max(1, Math.ceil(P * 420));
  for (let i = 0; i <= n; i++) { const [x, y] = at((P * i) / n); if (i) c.lineTo(x, y); else c.moveTo(x, y); }
  c.stroke();
  const [x, y] = at(P);
  c.fillStyle = INK.bone; c.beginPath(); c.arc(x, y, 2.6, 0, TAU); c.fill();
}

/* ---- The act plates ------------------------------------------------------------ */

let plateFrom = -1;
/** Each act's plate, once a visit, as its first card comes up. */
const ACTS = [['P.01', 'Act I', 'The Count'], ['M3.01', 'Act II', 'The Song'], ['M5.01', 'Act III', 'The World']].map(([card, n, name], i) => {
  const key = `iw:song-act-${i + 1}`; let seen = false;
  try { seen = sessionStorage.getItem(key) === '1'; } catch { /* no storage: the plate shows once a load */ }
  return { at: ids.indexOf(card), lines: [n, name], key, seen };
});
function plates(beat: number) {
  const up = ACTS.find((x) => !x.seen && beat > x.at - 0.45 && beat < x.at + 1);
  if (up) { up.seen = true; plateFrom = now; [...act.children].forEach((el, i) => { el.textContent = up.lines[i]; }); try { sessionStorage.setItem(up.key, '1'); } catch { /* as above */ } }
  if (plateFrom < 0) return;
  const s = now - plateFrom, o = s < 0.3 ? s / 0.3 : s < 1.5 ? 1 : 1 - (s - 1.5) / 0.3;
  act.style.visibility = s < 1.8 ? 'visible' : 'hidden';
  act.style.opacity = String(clamp(o));
  if (s >= 1.8) plateFrom = -1;
}

/* ---- What stays on the floor ---------------------------------------------------- */

/** The box in nine pieces: each keeps the place it broke from, and lies where it lands from M7.11 to the end. */
const BROKE = ids.indexOf('M7.11');
let broke: { at: number; x: number; y: number; half: number } | null = null;
hooks.shatter = (x, y, half) => { broke = { at: RM ? now - 9 : now, x: x / V.W, y: y / V.H, half }; };
const SHARDS = ([[-1.25, 1.25, 1.1, 0.14], [-0.35, 1.25, 0.8, 0.14], [0.45, 1.25, 0.7, 0.14], [1.2, 1.25, 0.8, 0.14], [-1.1, 0.62, 0.2, 0.75], [-1.06, -0.1, 0.16, 0.7], [-1.03, -0.75, 0.1, 0.5], [1.1, 0.5, 0.2, 0.9], [1.05, -0.5, 0.13, 0.95]] as const).map(([x, y, w, h], i) => ({ x, y, w, h, side: ((i * 5) % 9) / 4 - 1, turn: ((i * 7) % 9) / 4 - 1 }));
function drawShards() {
  if (beat < BROKE - 0.4) { broke = null; return; }
  if (!broke) { if (beat < BROKE + 0.7) return; broke = { at: RM ? -9 : now - 9, x: 0.6, y: 0.5, half: 0.17 * V.U }; }
  const { half } = broke, t = now - broke.at, floor = V.H - 9;
  g.save(); g.fillStyle = INK.dim;
  for (const s of SHARDS) {
    const x0 = broke.x * V.W + s.x * half, y0 = broke.y * V.H - s.y * half, flat = Math.min(s.w, s.h) * half * 0.6, drop = Math.max(0, floor - flat - y0), land = Math.sqrt((2 * drop) / (2.4 * V.U)), u = Math.min(t, land);
    /* They come down turning, and lie along the floor. */
    const x = clamp(x0 + s.side * 0.28 * V.U * u, 12, V.W - 12), y = y0 + 1.2 * V.U * u * u, rest = s.w > s.h ? 0.08 * s.turn : (Math.PI / 2) * (s.turn < 0 ? -1 : 1) + 0.08 * s.turn;
    g.save(); g.translate(x, y); g.rotate(rest * (land ? u / land : 1)); g.beginPath();
    g.moveTo((-s.w / 2) * half, (-s.h / 2) * half); g.lineTo((s.w / 2) * half, (-s.h / 2) * half * 0.6); g.lineTo((s.w / 2) * half * 0.8, (s.h / 2) * half); g.lineTo((-s.w / 2) * half * 0.9, (s.h / 2) * half * 0.8); g.closePath(); g.fill(); g.restore();
  }
  g.restore();
}
/** Every scene before the finale, at its middle. */
hooks.figures = () => { Ease.whole = true; try { return SCENES.slice(0, SCENES.length - FINALE.length).map((s) => s.line({ p: 0.5, t: 8, dt: 0, since: 9, rest: 9, speed: 0, active: false, leaving: 0 }).pts); } finally { Ease.whole = false; } };

/* ---- How long the reader stays --------------------------------------------------- */

const HOME = homes(ids);
recall();
/** Once the reader's chord has sounded, the way back up plays the gods as the page passes them. */
let ended = false;

/* ---- What sounds ------------------------------------------------------------- */

/** Infinity: her clicks climb for 8 s into a low drone at the quarter turn, held to the page's end. */
let endless = -1;
const DRONE = ids.indexOf('M3.20');
function sounding(here: Moment): Voice[] {
  const id = SCENES[active].id;
  lag(FINALE.some((s) => s.id === id) ? (id === 'F-4' || id === 'F-6' ? lagNow.deg : 90) : 90);
  population(id === '7-D' ? heard() : null);
  packetTone(id === 'F-2' || id === 'F-3' ? tonesNow.J : null);
  const list = SCENES[active].voices?.(here) ?? [];
  if (id === 'F-6') ended = true;
  else if (ended && dir < 0 && now - moved < 0.5) { const home = HOME[clamp(Math.round(beat), 0, ids.length - 1)], x = SEATS.find((s) => s.id === home); if (x) list.push(...sung(partsOf(x), 1, 0.05)); }
  if (beat >= DRONE - 0.05) {
    if (endless < 0) endless = now;
    const t = now - endless;
    list.push({ id: 'infinity', f: 110 ** E(t / 8), g: db(-12) * clamp(t / 8), mix: S((t - 5) / 3), tc: 0.6 });
  }
  return list;
}

/* ---- The loop ------------------------------------------------------------------- */

const shown = SCENES.map(() => 0);
let beat = -1, lastY = scrollY, moved = -1, speed = 0, dir = 1, active = 0, activeAt = 0, clock = RM ? 8 : 0, last = 0, panelAt = 0, visible = true, first = true;
let state = '', fadeFrom = -9, cost = 0, odd = false;

const moment = (i: number, dt: number): Moment => ({ p: progress(i, beat), t: clock, dt, since: now - activeAt, rest: now - moved, speed, active: i === active, leaving: i < SCENES.length - 1 ? shown[i] : 0 });

function frame(ms: number) {
  requestAnimationFrame(frame);
  /* A phone that cannot keep 60 drops to 30 before it drops any content. */
  odd = !odd;
  if (V.phone && cost > 14 && odd) return;
  const started = performance.now(), dt = Math.min(0.05, Math.max(0.001, (ms - last) / 1000));
  last = ms; now += dt;
  const y = scrollY, dy = y - lastY;
  lastY = y;
  if (Math.abs(dy) > 0.2) { moved = now; dir = dy > 0 ? 1 : -1; }
  speed += (Math.abs(dy) / dt - speed) * (1 - Math.exp(-dt / 0.06));
  /* A rest a pixel off the mark is still a rest. */
  const near = beatAt(y), want = Math.abs(near - Math.round(near)) < 0.012 ? Math.round(near) : near;
  beat = first || RM ? want : beat + (want - beat) * (1 - Math.exp(-dt / 0.12));
  if (Math.abs(want - beat) < 0.0005) beat = want;
  plates(want);
  if (!document.hidden && beat > -0.9) { stay.began ||= Date.now(); const i = Math.round(want); linger(now - moved > 0.3 && Math.abs(want - i) < 0.05 ? HOME[i] ?? null : null, dt, now); }
  if (!visible) { train(0); voices([]); population(null); packetTone(null); return; }
  if (!RM) clock += dt;

  /* Each boundary's hand-off follows the scroll one way at a time, and finishes when the reader stops: no card rests on a half-made figure. */
  for (let i = 0; i < SCENES.length - 1; i++) {
    const d = beat - range[i + 1].a, q = handoffAt(d, size(i), size(i + 1));
    let to = RM ? +(Math.floor(beat + 0.35) >= range[i + 1].a) : q;
    if (!RM && q > 0 && q < 1) to = now - moved > 0.18 ? +(d > -0.05) : dir > 0 ? Math.max(shown[i], q) : Math.min(shown[i], q);
    shown[i] = first || RM ? to : shown[i] + (to - shown[i]) * (1 - Math.exp(-dt / 0.1));
    if (Math.abs(shown[i] - to) < 0.002) shown[i] = to;
  }
  first = false;
  let i = 0;
  while (i < SCENES.length - 1 && shown[i] >= 1) i++;
  const q = i < SCENES.length - 1 ? shown[i] : 0, lead = q > 0.5 ? i + 1 : i;
  if (lead !== active) { SCENES[active].leave?.(); active = lead; activeAt = now; }

  const m = moment(i, dt), n = q > 0 ? moment(i + 1, dt) : null, here = active === i ? m : n!;
  const A = SCENES[i], B = n ? SCENES[i + 1] : null, scene = SCENES[active];
  entrances(beat, dt);
  scene.step?.(here);
  voices(sounding(here));

  if (RM) {
    const key = `${active}:${here.p}`;
    if (key !== state) { if (state) { before.g.clearRect(0, 0, before.c.width, before.c.height); before.g.drawImage(canvas, 0, 0); fadeFrom = now; } state = key; }
  }
  const fa = A.line(m), fb = B?.line(n!);
  const fig: Fig = fb ? { pts: handoff(fa.pts, fb.pts, q, V.N), w: mix(fa.w ?? 2.5, fb.w ?? 2.5, S(q)), color: mixHex(fa.color ?? INK.bone, fb.color ?? INK.bone, S(q)), runs: q < 0.5 ? carried(fa, V.N, S(q * 2)) : carried(fb, V.N, 1 - S(q * 2 - 1)) } : fa;
  const sa = 1 - S(q * 2), sb = S(q * 2 - 1);
  g.setTransform(V.dpr, 0, 0, V.dpr, 0, 0); g.globalAlpha = 1;
  g.fillStyle = INK.stage; g.fillRect(0, 0, V.W, V.H);
  paper(mix(A.grid?.(m) ?? 0, B?.grid?.(n!) ?? 0, S(q)));
  /* The leaving scene's furniture is gone by the middle of a hand-off; the next one's comes in after it. */
  const layerOf = (k: 'under' | 'over') => { if (sa > 0) { g.globalAlpha = sa; A[k]?.(g, m); } if (B && sb > 0) { g.globalAlpha = sb; B[k]?.(g, n!); } g.globalAlpha = 1; };
  layerOf('under'); drawLine(fig, dt); layerOf('over'); drawShards();
  drawGod(fig.pts[fig.pts.length - 1]); drawStrip();
  const f = 1 - (now - fadeFrom) / 0.35;
  if (RM && f > 0) { g.globalAlpha = f; g.drawImage(before.c, 0, 0, V.W, V.H); g.globalAlpha = 1; }

  drawSpiral(clamp(y / Math.max(1, rests[rests.length - 1])));
  if (now - panelAt > 0.1) {
    panelAt = now;
    const lines = scene.panel(here).join('\n'), is = typeof scene.tag === 'function' ? scene.tag(here) : scene.tag;
    if (panel.textContent !== lines) panel.textContent = lines;
    if (tag.textContent !== is) { tag.textContent = is; tag.dataset.is = is; }
    const word = live() ? scene.button?.(here) ?? null : null;
    plus.hidden = !word;
    if (word && plus.textContent !== word) { plus.textContent = word; plus.classList.toggle('is-word', word !== '+'); if (word === '+') plus.setAttribute('aria-label', 'Zoom in'); else plus.removeAttribute('aria-label'); }
  }
  /* The part a finger can take hold of never scrolls the page; the rest of the stage does. */
  const hold = live() ? scene.grip?.(here) ?? null : null;
  if (!gripped) { grip.hidden = !hold; if (hold) Object.assign(grip.style, { left: `${hold[0]}px`, top: `${hold[1]}px`, width: `${hold[2]}px`, height: `${hold[3]}px` }); }
  const offer = soundOn() ? null : scene.chip?.(here) ?? null;
  chip.hidden = !offer;
  if (offer) Object.assign(chip.style, { left: `${Math.min(offer[0], V.W - 112)}px`, top: `${offer[1]}px` });
  cost += (performance.now() - started - cost) * 0.05;
}

/* ---- The reader's hands ------------------------------------------------------------- */

const live = () => visible && beat < ids.length - 0.5;
let gripped = false;
/** A scene whose button comes and goes takes Space only while it shows. */
const tappable = () => { const s = SCENES[active]; return !!s.tap && (!s.button || !!s.button(moment(active, 0))); };
const doTap = () => { const s = SCENES[active]; if (!s.tap || !live()) return false; s.tap(moment(active, 0)); return true; };
stage.addEventListener('click', (e) => { if (!(e.target as Element).closest('a, button, #song-grip')) doTap(); });
for (const [type, phase] of [['pointerdown', 'down'], ['pointermove', 'move'], ['pointerup', 'up'], ['pointercancel', 'up']] as const) grip.addEventListener(type, (e) => {
  if (phase === 'down') { if (e.button) return; grip.setPointerCapture(e.pointerId); gripped = true; } else if (!gripped) return;
  const r = stage.getBoundingClientRect();
  SCENES[active].drag?.(phase, e.clientX - r.left - stage.clientLeft, e.clientY - r.top - stage.clientTop, moment(active, 0));
  if (phase === 'up') gripped = false;
});
for (const type of ['pointermove', 'pointerdown'] as const) stage.addEventListener(type, (e) => { const s = SCENES[active]; if (!s.point || !live()) return; const r = stage.getBoundingClientRect(); s.point(e.clientX - r.left - stage.clientLeft, e.clientY - r.top - stage.clientTop, moment(active, 0)); });
document.querySelector('[data-keep]')?.addEventListener('click', () => { if (!chordStands()) readerSeat(); void keepChord(); });
chip.addEventListener('click', () => void toggleSound(true));
/** One fine step of the scene's dial. */
const nudge = (dir: number) => { const s = SCENES[active]; s.key?.(dir, moment(active, 0), false); s.keyUp?.(); };
/* The stage's button does what a tap does; the zoom's + is held down like the Right key. */
plus.addEventListener('pointerdown', (e) => { const s = SCENES[active]; if (s.tap || e.button) return; e.preventDefault(); plus.setPointerCapture(e.pointerId); s.key?.(1, moment(active, 0), false); });
for (const type of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur']) plus.addEventListener(type, () => SCENES[active].keyUp?.());
plus.addEventListener('click', () => doTap());
plus.addEventListener('keydown', (e) => { if (!SCENES[active].tap && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.stopPropagation(); nudge(1); } });
document.addEventListener('iw:key', (e) => nudge((e as CustomEvent).detail.dir));

/* Space, Left and Right reach the scene before the pager sees them; the pager leaves a key that has been answered. */
addEventListener('keydown', (e) => {
  if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
  const el = e.target as Element;
  if (el.closest?.('input, textarea, select, [contenteditable]')) return;
  if (e.key === 's' || e.key === 'S') { if (!e.repeat) void toggleSound(); return; }
  if (e.key === ' ' && !e.shiftKey && !el.closest?.('a, button') && tappable() && live()) { e.preventDefault(); if (!e.repeat) doTap(); return; }
  const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
  const s = SCENES[active], m = moment(active, 0);
  if (d && s.dial?.(m) && live()) { e.preventDefault(); s.key?.(d, m, e.repeat); }
}, true);
addEventListener('keyup', (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') SCENES[active].keyUp?.(); });
addEventListener('blur', () => SCENES[active].keyUp?.());

const switches = [...document.querySelectorAll<HTMLButtonElement>('[data-sound]')];
switches.forEach((b) => b.addEventListener('click', () => void toggleSound()));
onSound((on) => switches.forEach((b) => {
  b.setAttribute('aria-pressed', String(on));
  if (b.dataset.sound === 'card') b.textContent = on ? 'Sound off' : 'Sound on';
  else b.setAttribute('aria-label', on ? 'Sound off' : 'Sound on');
}));

const night = () => { V.night = document.documentElement.dataset.song !== 'day'; };
new MutationObserver(night).observe(document.documentElement, { attributes: true, attributeFilter: ['data-song'] });
night();
new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(stage);
document.addEventListener('visibilitychange', () => { if (document.hidden) { train(0); voices([]); population(null); packetTone(null); speed = 0; lastY = scrollY; } });
new ResizeObserver(measure).observe(document.querySelector('.song-show')!);
addEventListener('resize', measure);
void document.fonts?.ready.then(measure);
measure();
/* The share image (scripts/og-scrollies.mjs): drawn by the page, laid over it. */
(window as unknown as { __songOG: object }).__songOG = async () => { await document.fonts.ready; await Promise.all([700, 600].map((w) => document.fonts.load(`${w} 40px Literata`))); const c = shareImage(); c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:99'; document.body.append(c); };
/* For the checks: where the piece stands. */
(window as unknown as { __song: object }).__song = { get beat() { return beat; }, get scene() { return SCENES[active].id; }, get p() { return progress(active, beat); }, get shown() { return [...shown]; }, get cost() { return cost; }, get depth() { return depth(progress(active, beat)); }, get rests() { return rests; }, get stay() { return stay; }, get scenes() { return SCENES.map((s) => s.id); } };
requestAnimationFrame((ms) => { last = ms; frame(ms); });
