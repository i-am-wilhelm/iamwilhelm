/**
 * The Song That Cannot Close: the page's one loop. It reads the scroll as
 * beats (a card at rest under the stage is a whole number), gives each
 * scene its progress, hands the line from one figure to the next, and
 * paints: ground, furniture, the line with its afterglow and glow, the
 * tick strip, the god on stage. Panel, tag and name plate are text in the
 * page; the canvas is decoration to a screen reader, and the cards carry
 * the essay without it.
 *
 * Acts II and III add their scenes to SCENES and their gods to GODS.
 */
import { E, GODS, S, TAU, clamp, handoff, handoffAt, mix, spiral, type God, type Pt } from './math';
import { INK, RM, V, X, Y, rule, spot, type Fig, type Moment, type Scene } from './stage';
import { ACT_1, depth, holdZoom, hooks } from './act1';
import { click, db, hush, onSound, toggleSound, train } from './sound';

const SCENES: Scene[] = ACT_1;
const $ = <T extends HTMLElement>(q: string) => document.querySelector<T>(q)!;

const stage = $('#song-stage');
const canvas = $<HTMLCanvasElement>('#song-canvas');
const g = canvas.getContext('2d')!;
const panel = $('#song-panel'), tag = $('#song-tag'), plate = $('#song-plate'), act = $('#song-act'), plus = $<HTMLButtonElement>('#song-plus');
const dial = $<HTMLCanvasElement>('#song-spiral');
const steps = [...document.querySelectorAll<HTMLElement>('[data-card]')];
const ids = steps.map((s) => s.dataset.card!);

/* ---- Where each scene stands --------------------------------------- */

const range = SCENES.map((s) => ({ a: ids.indexOf(s.cards[0]), b: ids.indexOf(s.cards[1]) }));
const size = (i: number) => range[i].b - range[i].a + 1;
let rests: number[] = [];

const layer = () => { const c = document.createElement('canvas'); return { c, g: c.getContext('2d')! }; };
const trail = layer(), glow = layer(), before = layer();

function measure() {
  const r = stage.getBoundingClientRect();
  const mobile = innerWidth < 860;
  V.W = stage.clientWidth; V.H = stage.clientHeight; V.phone = mobile;
  V.U = 0.45 * Math.min(V.W, V.H); V.cx = V.W / 2; V.cy = V.H * (mobile ? 0.54 : 0.5);
  V.dpr = Math.min(devicePixelRatio || 1, mobile ? 1.5 : 2); V.N = mobile ? 1024 : 2048;
  for (const c of [canvas, trail.c, before.c]) { c.width = Math.round(V.W * V.dpr); c.height = Math.round(V.H * V.dpr); }
  glow.c.width = Math.ceil(V.W / 4); glow.c.height = Math.ceil(V.H / 4);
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
  const q = n > 1 ? Math.round((2 * at) / (n - 1)) / 2 : 0;
  return SCENES[i].id === 'P-A' ? Math.min(q, 0.5) : SCENES[i].id === '2-A' ? Math.min(q, 0.6) : q;
}

/* ---- The clicks' twin on screen -------------------------------------- */

let now = 0;
/** Click times on the strip; `to` marks a stretch too fast to tell apart. */
let strip: { t: number; to?: number; seen?: boolean }[] = [];
let lit = -9, dimFrom = -9;
/** The line's head brightens for 80 ms, never more than three times a second. */
const flash = () => { if (now - lit > 0.34) lit = now; };
hooks.flash = flash;
hooks.tick = () => { strip.push({ t: now, seen: true }); flash(); };
hooks.solid = (dt) => { const last = strip[strip.length - 1]; if (last?.to && now - last.to < 0.1) last.to = now; else strip.push({ t: now - dt, to: now, seen: true }); flash(); };
function drawStrip() {
  strip = strip.filter((e) => now - (e.to ?? e.t) < 2.1);
  const v = 0.5 * V.W, y = V.H - 7;
  for (const e of strip) {
    if (e.t > now) continue;
    if (!e.seen) { e.seen = true; flash(); }
    const x = V.W - (now - e.t) * v;
    if (e.to) { g.save(); g.fillStyle = INK.bone; g.globalAlpha *= 0.75; g.fillRect(x, y - 8, V.W - (now - e.to) * v - x + 1, 8); g.restore(); }
    else rule(g, x, y - 8, x, y, INK.bone, 2, 0.85);
  }
}

/* ---- God entrances ----------------------------------------------------- */

const gods = GODS.map((x) => ({ ...x, at: ids.indexOf(x.card) }));
let guest: (God & { at: number }) | null = null, since = 0, leaving = 0;
const voiced = new Set<string>();
let embers: { x: number; y: number; ph: number; born: number; gold: boolean }[] = [];

/** The new god's click signature for 4 s, with every god already on stage. */
function voice(id: string) {
  const i = gods.findIndex((x) => x.id === id);
  if (!gods[i].rate) { hush(); dimFrom = now; return; }
  for (const x of gods.slice(0, i + 1)) {
    if (!x.rate) continue;
    for (let k = 0; k / x.rate < 4; k++) { click(1000 * x.rate, db(x.db!), k / x.rate); strip.push({ t: now + k / x.rate }); }
  }
}
function slot() {
  const half = Math.max(24, 0.15 * V.U);
  return V.phone ? { half, x: 20 + half, y: V.H - 24 - half } : { half, x: V.W - 34 - half, y: V.H - 30 - half };
}
function entrances(beat: number, dt: number) {
  const next = gods.find((x) => beat > x.at - 0.08 && beat < x.at + 0.9) ?? null;
  if (next && next !== guest) {
    guest = next; since = now; leaving = 0;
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
  const pts = guest.sigil.map(([x, y]) => [s.x + x * s.half, s.y - y * s.half] as Pt);
  let len = 0;
  const at = pts.map((p, i) => (len += i ? Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0));
  g.save();
  g.globalAlpha *= a; g.strokeStyle = INK.bone; g.lineWidth = 2.5; g.lineJoin = g.lineCap = 'round';
  g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    if (at[i] <= len * q) { g.lineTo(pts[i][0], pts[i][1]); continue; }
    const f = (len * q - at[i - 1]) / (at[i] - at[i - 1]);
    g.lineTo(mix(pts[i - 1][0], pts[i][0], f), mix(pts[i - 1][1], pts[i][1], f));
    break;
  }
  g.stroke(); g.restore();
  /* The stroke comes off the head of the line, and lets go once the sigil stands. */
  if (!RM) rule(g, X(head[0]), Y(head[1]), pts[0][0], pts[0][1], INK.bone, 1.5, 0.4 * (1 - S((now - since - 1.1) / 0.5)) * a);
}

/* ---- The line ------------------------------------------------------------ */

function trace(c: CanvasRenderingContext2D, pts: Pt[], k: number) {
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(X(x) * k, Y(y) * k) : c.moveTo(X(x) * k, Y(y) * k)));
  c.lineJoin = c.lineCap = 'round'; c.strokeStyle = INK.bone;
  c.stroke();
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
  t.lineWidth = w; t.globalAlpha = a; trace(t, fig.pts, 1); t.globalAlpha = 1;
  g.drawImage(trail.c, 0, 0, V.W, V.H);
  const b = glow.g;
  b.clearRect(0, 0, glow.c.width, glow.c.height);
  b.filter = 'blur(3px)'; b.lineWidth = w * 0.7; trace(b, fig.pts, 0.25); b.filter = 'none';
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = (V.night ? 0.8 : 0.55) * a; g.imageSmoothingEnabled = true;
  g.drawImage(glow.c, 0, 0, V.W, V.H); g.restore();
  const on = 1 - (now - lit) / 0.08, h = fig.pts[fig.pts.length - 1];
  if (on > 0) { spot(g, X(h[0]), Y(h[1]), 5, INK.bone, a); spot(g, X(h[0]), Y(h[1]), 13, INK.bone, 0.3 * a); }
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

/* ---- The act plate ------------------------------------------------------------ */

let plateFrom = -1;
const KEY = 'iw:song-act-1';
let plated = false;
try { plated = sessionStorage.getItem(KEY) === '1'; } catch { /* no storage: the plate shows once a load */ }
function plates(beat: number) {
  if (!plated && beat > -0.45 && beat < 1) { plated = true; plateFrom = now; try { sessionStorage.setItem(KEY, '1'); } catch { /* as above */ } }
  if (plateFrom < 0) return;
  const s = now - plateFrom, o = s < 0.3 ? s / 0.3 : s < 1.5 ? 1 : 1 - (s - 1.5) / 0.3;
  act.style.visibility = s < 1.8 ? 'visible' : 'hidden';
  act.style.opacity = String(clamp(o));
  if (s >= 1.8) plateFrom = -1;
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
  if (!visible) { train(0); return; }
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

  if (RM) {
    const key = `${active}:${here.p}`;
    if (key !== state) { if (state) { before.g.clearRect(0, 0, before.c.width, before.c.height); before.g.drawImage(canvas, 0, 0); fadeFrom = now; } state = key; }
  }
  const fa = A.line(m), fb = B?.line(n!);
  const fig: Fig = fb ? { pts: handoff(fa.pts, fb.pts, q, V.N), w: mix(fa.w ?? 2.5, fb.w ?? 2.5, S(q)) } : fa;
  const sa = 1 - S(q * 2), sb = S(q * 2 - 1);
  g.setTransform(V.dpr, 0, 0, V.dpr, 0, 0); g.globalAlpha = 1;
  g.fillStyle = INK.stage; g.fillRect(0, 0, V.W, V.H);
  paper(mix(A.grid?.(m) ?? 0, B?.grid?.(n!) ?? 0, S(q)));
  /* The leaving scene's furniture is gone by the middle of a hand-off; the next one's comes in after it. */
  const layerOf = (k: 'under' | 'over') => { if (sa > 0) { g.globalAlpha = sa; A[k]?.(g, m); } if (B && sb > 0) { g.globalAlpha = sb; B[k]?.(g, n!); } g.globalAlpha = 1; };
  layerOf('under'); drawLine(fig, dt); layerOf('over');
  drawGod(fig.pts[fig.pts.length - 1]); drawStrip();
  const f = 1 - (now - fadeFrom) / 0.35;
  if (RM && f > 0) { g.globalAlpha = f; g.drawImage(before.c, 0, 0, V.W, V.H); g.globalAlpha = 1; }

  drawSpiral(clamp(y / Math.max(1, rests[rests.length - 1])));
  if (now - panelAt > 0.1) {
    panelAt = now;
    const lines = scene.panel(here).join('\n'), is = typeof scene.tag === 'function' ? scene.tag(here) : scene.tag;
    if (panel.textContent !== lines) panel.textContent = lines;
    if (tag.textContent !== is) { tag.textContent = is; tag.dataset.is = is; }
    plus.hidden = !(scene.id === '2-A' && here.p > 0.5);
  }
  cost += (performance.now() - started - cost) * 0.05;
}

/* ---- The reader's hands ------------------------------------------------------------- */

const live = () => visible && beat < ids.length - 0.5;
const doTap = () => { const s = SCENES[active]; if (!s.tap || !live()) return false; s.tap(moment(active, 0)); return true; };
stage.addEventListener('click', (e) => { if (!(e.target as Element).closest('a, button')) doTap(); });
plus.addEventListener('pointerdown', (e) => { e.preventDefault(); plus.setPointerCapture(e.pointerId); SCENES[active].key?.(1); holdZoom(1); });
for (const type of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur']) plus.addEventListener(type, () => holdZoom(0));
plus.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); SCENES[active].key?.(1); } });
document.addEventListener('iw:key', (e) => SCENES[active].key?.((e as CustomEvent).detail.dir));

/* Space, Left and Right reach the scene before the pager sees them; the pager leaves a key that has been answered. */
addEventListener('keydown', (e) => {
  if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
  const el = e.target as Element;
  if (el.closest?.('input, textarea, select, [contenteditable]')) return;
  if (e.key === 's' || e.key === 'S') { if (!e.repeat) void toggleSound(); return; }
  if (e.key === ' ' && !e.shiftKey && !el.closest?.('a, button') && SCENES[active].tap && live()) { e.preventDefault(); if (!e.repeat) doTap(); return; }
  const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
  if (d && SCENES[active].id === '2-A' && live() && progress(active, beat) > 0.5) { e.preventDefault(); if (!e.repeat) SCENES[active].key?.(d); holdZoom(d); }
}, true);
addEventListener('keyup', (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') holdZoom(0); });
addEventListener('blur', () => holdZoom(0));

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
document.addEventListener('visibilitychange', () => { if (document.hidden) { train(0); speed = 0; lastY = scrollY; } });
new ResizeObserver(measure).observe(document.querySelector('.song-show')!);
addEventListener('resize', measure);
void document.fonts?.ready.then(measure);
measure();
/* For the checks: where the piece stands. */
(window as unknown as { __song: object }).__song = { get beat() { return beat; }, get scene() { return SCENES[active].id; }, get p() { return progress(active, beat); }, get shown() { return [...shown]; }, get cost() { return cost; }, get depth() { return depth(progress(active, beat)); }, get rests() { return rests; } };
requestAnimationFrame((ms) => { last = ms; frame(ms); });
