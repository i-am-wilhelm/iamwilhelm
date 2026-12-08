/**
 * True Amazons, the depth pass: the bow and the belt (step V).
 *
 * One canvas, painted in the plate's own 600 x 190 units: a wall of the
 * cave and the ground at its foot, lit from the upper left.
 *
 *   the bow    a Scythian composite: a horn belly toward the archer, a wood
 *              core, a sinew back, in three layers along each limb; bound
 *              at the ears and either side of a wrapped grip; bone nocks.
 *              Its shape is bow.ts's at the draw the page's meter shows, so
 *              the curves close as it is drawn, the light moves along the
 *              limbs as they turn, and the sinew back whitens with strain.
 *   the string twisted sinew with a served middle; a V at the fingers when
 *              drawn; a blur as it settles after the loose; two limp ends
 *              when it has snapped.
 *   the arrow  a painted shaft, three vanes, a three-bladed bronze point.
 *   the belt   Herodotus 4.10: gold plaques in relief with beaded edges,
 *              hung between two pegs, the clasp at one end and the cup (a
 *              phiale) hanging from the clasp by a loop.
 *
 * The page's script owns the test. This reads what it writes: the meter's
 * width for the draw, the sons' classes and the line under them for how
 * each pull ended. A pull that falls short lets the bow down; one past
 * the band breaks the string, and the arrow drops; the son who strings it
 * looses the arrow, and the bow stands strung and lit. The cup swings at
 * each loose. Under reduced motion nothing swings, flies or shakes: each
 * outcome is simply shown.
 *
 * On a phone the canvas is taller than it is wide and the belt hangs
 * above the bow, each at a size that can be read.
 */
import { TAU, cache, clamp01, hash, lerp, noise, reduce, smooth } from '../kit';
import { BONE, BRONZE, BRONZE_HI, BRONZE_LO, TYR, TYR_MID, VERD, VERD_HI, ease, live, mix, rgba, type Frame } from './paint';
import { bowGeom, limbPoints, type BowGeom } from './bow';

const plate = document.querySelector<HTMLElement>('#bowplate');
const cv = document.querySelector<HTMLCanvasElement>('#bow-art');
const fill = document.querySelector<HTMLElement>('#bowfill'), out = document.querySelector<HTMLElement>('#bowout');
const sons = Array.from(document.querySelectorAll<HTMLElement>('#sons span'));

const rgb = (t: string) => 'rgb(' + t + ')';
const WARM = mix(BRONZE_HI, BONE, 0.45), GOLD_HI = '255,236,178', GOLD_LO = '74,44,12', DARK = '8,7,5';
const SINEW = mix(BONE, BRONZE_HI, 0.42), WOOD = mix(BRONZE, BRONZE_LO, 0.4), HORN = '36,31,25', LEATHER = '104,62,32';
/* the ground, and where a thing's shadow falls on it: the light is high on the left, so shadows run off to the right */
const GY = 173;
const sh = (x: number, y: number): [number, number] => [x + (GY - y) * 0.6 + 5, GY + 3 + (GY - y) * 0.055];

/* ------------------------------------------------------------------ */
/* what the page has decided                                           */
/* ------------------------------------------------------------------ */

type Mode = 'idle' | 'weak' | 'snapped' | 'king';
let mode: Mode = 'idle', released = false, relD = 0, age = 99, marks = 0, glow = 0;
const drawNow = () => clamp01((parseFloat(fill?.style.width || '0') || 0) / 100);
function read() {
  const m = sons.filter((s) => s.classList.contains('gone') || s.classList.contains('king')).length;
  if (m === 0) { if (marks) { mode = 'idle'; released = false; age = 99; } }
  else if (m > marks) {
    mode = sons.some((s) => s.classList.contains('king')) ? 'king' : /snapped/.test(out?.textContent || '') ? 'snapped' : 'weak';
    released = true; relD = drawNow(); age = reduce ? 99 : 0;
  }
  marks = m;
}

/* ------------------------------------------------------------------ */
/* wall and ground                                                     */
/* ------------------------------------------------------------------ */

function ground(c: CanvasRenderingContext2D, w: number, h: number, gy: number, ku: number, light: number) {
  let g = c.createLinearGradient(0, 0, 0, gy); g.addColorStop(0, 'rgb(13,14,11)'); g.addColorStop(1, 'rgb(27,26,20)');
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  g = c.createRadialGradient(w * 0.16, -h * 0.12, 0, w * 0.16, -h * 0.12, Math.max(w, h) * 0.95); g.addColorStop(0, rgba(WARM, 0.2 * light)); g.addColorStop(0.5, rgba(WARM, 0.07 * light)); g.addColorStop(1, rgba(WARM, 0));
  c.fillStyle = g; c.fillRect(0, 0, w, gy);
  /* the beds of the rock, dipping a little, a dark joint and the light on the bed under it */
  c.lineCap = 'round'; c.lineJoin = 'round';
  let y0 = -8 * ku;
  for (let i = 0; y0 < gy; i++) {
    const bed = (x: number) => y0 + x * 0.028 + 5 * ku * noise((x / ku) * 0.012 + i * 3.7) + 1.4 * ku * noise((x / ku) * 0.08 + i);
    const th = (8 + 30 * Math.pow(hash(i * 3.3 + 2), 2)) * ku, tone = hash(i * 5.9 + 1);
    c.beginPath(); for (let x = 0; x <= w + 12; x += 12) { if (x) c.lineTo(x, bed(x)); else c.moveTo(x, bed(x)); }
    c.lineTo(w, bed(w) + th); c.lineTo(0, bed(0) + th); c.closePath(); c.fillStyle = tone > 0.5 ? rgba(WARM, (tone - 0.5) * 0.07) : 'rgba(0,0,0,' + ((0.5 - tone) * 0.4).toFixed(3) + ')'; c.fill();
    c.beginPath(); for (let x = 0; x <= w + 12; x += 12) { if (x) c.lineTo(x, bed(x)); else c.moveTo(x, bed(x)); }
    c.strokeStyle = 'rgba(2,2,1,.6)'; c.lineWidth = (hash(i * 1.7) > 0.6 ? 1.3 : 0.8) * ku; c.stroke();
    c.beginPath(); for (let x = 0; x <= w + 12; x += 12) { if (x) c.lineTo(x, bed(x) + 1.4 * ku); else c.moveTo(x, bed(x) + 1.4 * ku); }
    c.strokeStyle = rgba(WARM, 0.1 * light * (1 - (0.6 * y0) / gy)); c.lineWidth = 0.6 * ku; c.stroke();
    for (let q = 0; q < 2; q++) { const x = hash(i * 9.1 + q * 2.7) * w, lean = (hash(q * 3 + i) - 0.5) * 8 * ku; c.beginPath(); c.moveTo(x, bed(x)); c.lineTo(x + lean, bed(x) + th); c.strokeStyle = 'rgba(2,2,1,.4)'; c.lineWidth = 0.6 * ku; c.stroke(); }
    y0 += th;
  }
  for (let i = 0; i < 140; i++) { c.fillStyle = hash(i * 2.3) > 0.5 ? rgba(WARM, 0.06) : 'rgba(0,0,0,.25)'; c.fillRect(hash(i * 1.31) * w, hash(i * 4.7 + 2) * gy, (1 + hash(i) * 2.4) * ku, 0.7 * ku); }
  /* the ground at the wall's foot: lighter than the wall, its near edge going off into the dark */
  g = c.createLinearGradient(0, gy - 9 * ku, 0, gy); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.6)'); c.fillStyle = g; c.fillRect(0, gy - 9 * ku, w, 9 * ku);
  g = c.createLinearGradient(0, gy, 0, h); g.addColorStop(0, rgb(mix('20,19,15', '86,76,56', 0.35 + 0.65 * light))); g.addColorStop(0.5, 'rgb(40,37,28)'); g.addColorStop(1, 'rgb(15,15,12)');
  c.fillStyle = g; c.fillRect(0, gy, w, h - gy);
  g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, rgba(WARM, 0.2 * light)); g.addColorStop(0.5, rgba(WARM, 0.06 * light)); g.addColorStop(1, 'rgba(0,0,0,.35)');
  c.fillStyle = g; c.fillRect(0, gy, w, h - gy);
  c.beginPath(); c.moveTo(0, gy); c.lineTo(w, gy); c.strokeStyle = rgba(WARM, 0.3 * light); c.lineWidth = 0.7 * ku; c.stroke();
  c.beginPath();
  for (const v of [0.3, 0.62]) { c.moveTo(0, lerp(gy, h, v)); c.lineTo(w, lerp(gy, h, v)); }
  for (let i = -4; i < 30; i++) { const x = i * 46 * ku; c.moveTo(x + 14 * ku, gy); c.lineTo(x - 8 * ku, h); }
  c.strokeStyle = 'rgba(2,2,1,.4)'; c.lineWidth = 0.6 * ku; c.stroke();
  for (let i = 0; i < 60; i++) { c.fillStyle = hash(i * 3.3) > 0.5 ? rgba(WARM, 0.1) : 'rgba(0,0,0,.4)'; c.fillRect(hash(i * 1.7 + 9) * w, gy + hash(i * 2.9) * (h - gy), (2 + 3 * hash(i)) * ku, 0.8 * ku); }
}

/* ------------------------------------------------------------------ */
/* the bow                                                             */
/* ------------------------------------------------------------------ */

const L: [number, number] = [-0.55, -0.835]; /* toward the light */
function limb(c: CanvasRenderingContext2D, g: BowGeom, sgn: number, strain: number, px: number, lit: number) {
  const pts = limbPoints(g, 36).map(([x, y]) => [x, 95 + sgn * (y - 95)]), n = pts.length;
  /* the normal toward the archer, where the horn is; the sinew is on the other side */
  const nx: number[] = [], ny: number[] = [], hw: number[] = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, u = i / (n - 1);
    nx.push((-dy / l) * sgn); ny.push((dx / l) * sgn);
    hw.push(lerp(1.5, 4.4, smooth(u / 0.34)) * (1 - 0.14 * smooth((u - 0.72) / 0.28)));
  }
  const X = (i: number, k: number) => pts[i][0] + nx[i] * hw[i] * k, Y = (i: number, k: number) => pts[i][1] + ny[i] * hw[i] * k;
  const ribbon = (k0: number, k1: number, a = 0, b = n - 1) => { c.beginPath(); for (let i = a; i <= b; i++) { if (i > a) c.lineTo(X(i, k1), Y(i, k1)); else c.moveTo(X(i, k1), Y(i, k1)); } for (let i = b; i >= a; i--) c.lineTo(X(i, k0), Y(i, k0)); c.closePath(); };
  const rail = (k: number) => { c.beginPath(); for (let i = 0; i < n; i++) { if (i) c.lineTo(X(i, k), Y(i, k)); else c.moveTo(X(i, k), Y(i, k)); } };
  c.lineJoin = 'round'; c.lineCap = 'round';
  ribbon(-1, 1); c.fillStyle = rgb(DARK); c.fill(); c.strokeStyle = rgb(DARK); c.lineWidth = Math.max(1.3, px * 1.2); c.stroke();
  /* sinew on the back, the wood between, horn on the belly */
  ribbon(-1, -0.3); c.fillStyle = rgb(mix(SINEW, DARK, 0.1 + 0.25 * (1 - lit))); c.fill();
  ribbon(-0.3, 0.3); c.fillStyle = rgb(mix(WOOD, DARK, 0.3 * (1 - lit))); c.fill();
  ribbon(0.3, 1); c.fillStyle = rgb(HORN); c.fill();
  rail(-0.3); c.strokeStyle = rgba(GOLD_LO, 0.85); c.lineWidth = Math.max(0.45, px * 0.5); c.stroke();
  rail(0.3); c.strokeStyle = rgba(DARK, 0.9); c.stroke();
  /* the sinew's fibres run the length of the limb; the horn has a dull polish */
  c.setLineDash([3.2, 1.6]); rail(-0.64); c.strokeStyle = rgba(BRONZE_LO, 0.5); c.lineWidth = Math.max(0.35, px * 0.4); c.stroke(); c.setLineDash([]);
  rail(0.62); c.strokeStyle = rgba(mix(VERD_HI, BONE, 0.5), 0.22 + 0.2 * lit); c.lineWidth = Math.max(0.5, px * 0.5); c.stroke();
  /* the light along each edge, by how squarely that part of the limb faces it: it moves as the limb turns */
  for (let i = 0; i < n - 1; i++) {
    const d = nx[i] * L[0] + ny[i] * L[1];
    if (d > 0.05) { c.beginPath(); c.moveTo(X(i, 0.92), Y(i, 0.92)); c.lineTo(X(i + 1, 0.92), Y(i + 1, 0.92)); c.strokeStyle = rgba(mix(VERD_HI, BONE, 0.7), Math.pow(d, 1.2) * 0.7); c.lineWidth = Math.max(0.7, px * 0.7); c.stroke(); }
    else if (d < -0.05) { c.beginPath(); c.moveTo(X(i, -0.9), Y(i, -0.9)); c.lineTo(X(i + 1, -0.9), Y(i + 1, -0.9)); c.strokeStyle = rgba('255,248,226', Math.pow(-d, 1.2) * 0.85); c.lineWidth = Math.max(0.7, px * 0.7); c.stroke(); }
    else { ribbon(-1, 1, i, i + 1); c.fillStyle = 'rgba(0,0,0,.12)'; c.fill(); }
  }
  /* strain: where the limb works hardest the sinew stretches white, and the horn under it darkens */
  if (strain > 0.02) for (let i = 2; i < n - 3; i++) {
    const u = i / (n - 1), bell = Math.pow(Math.sin(Math.PI * clamp01((u - 0.16) / 0.74)), 1.5), a = Math.pow(strain, 1.3) * bell;
    ribbon(-0.98, -0.42, i, i + 1); c.fillStyle = rgba('255,252,240', a * 0.8); c.fill();
    ribbon(0.36, 0.98, i, i + 1); c.fillStyle = rgba('0,0,0', a * 0.35); c.fill();
  }
  /* bindings: thread wound round the limb at the ear and where it meets the grip */
  const at = (u: number, k: number): [number, number] => { const f = u * (n - 1), i = Math.min(n - 2, Math.floor(f)), t = f - i; return [lerp(X(i, k), X(i + 1, k), t), lerp(Y(i, k), Y(i + 1, k), t)]; };
  for (const [u0, u1, turns] of [[0.19, 0.27, 5], [0.86, 0.985, 7]] as [number, number, number][]) {
    for (let j = 0; j < turns; j++) {
      const u = lerp(u0, u1, j / (turns - 1)), a = at(u, -1.14), b = at(u + 0.012, 1.14);
      c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.strokeStyle = rgb(DARK); c.lineWidth = Math.max(1.5, px * 1.4); c.stroke();
      c.strokeStyle = rgb(j % 2 ? mix(TYR_MID, TYR, 0.4) : mix(BRONZE_HI, BRONZE, 0.3)); c.lineWidth = Math.max(0.9, px * 0.8); c.stroke();
    }
  }
  /* the nock: a tip of bone with a groove for the loop */
  const t1 = at(0.075, 0);
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); c.lineTo(t1[0], t1[1]); c.strokeStyle = rgb(DARK); c.lineWidth = 4.6; c.stroke();
  c.strokeStyle = rgb(mix(BONE, BRONZE_HI, 0.15)); c.lineWidth = 3.2; c.stroke();
  c.beginPath(); c.arc(pts[0][0] - 0.5, pts[0][1] - 0.5, 0.8, 0, TAU); c.fillStyle = '#fff'; c.fill();
  const gA = at(0.05, -1.5), gB = at(0.05, 1.5);
  c.beginPath(); c.moveTo(gA[0], gA[1]); c.lineTo(gB[0], gB[1]); c.strokeStyle = rgba(DARK, 0.8); c.lineWidth = 0.8; c.stroke();
}
function grip(c: CanvasRenderingContext2D, g: BowGeom, px: number) {
  const x = g.gx, y0 = 86, y1 = 104, hw = 4.5;
  c.beginPath(); c.moveTo(x - hw + 1, y0); c.quadraticCurveTo(x - hw - 0.8, 95, x - hw + 1, y1); c.lineTo(x + hw - 1, y1); c.quadraticCurveTo(x + hw + 0.8, 95, x + hw - 1, y0); c.closePath();
  const gr = c.createLinearGradient(x - hw, 0, x + hw, 0); gr.addColorStop(0, rgb(mix(LEATHER, BRONZE_HI, 0.35))); gr.addColorStop(0.4, rgb(LEATHER)); gr.addColorStop(1, 'rgb(34,18,10)');
  c.fillStyle = gr; c.fill(); c.strokeStyle = rgb(DARK); c.lineWidth = Math.max(1, px); c.stroke();
  /* the wrapping, turn by turn */
  c.save(); c.clip();
  for (let y = y0 - 2, j = 0; y < y1 + 1; y += 1.9, j++) {
    c.beginPath(); c.moveTo(x - hw - 1, y + 1.5); c.lineTo(x + hw + 1, y); c.strokeStyle = 'rgba(10,5,2,.7)'; c.lineWidth = 0.7; c.stroke();
    c.beginPath(); c.moveTo(x - hw - 1, y + 0.8); c.lineTo(x - 0.5, y + 0.3); c.strokeStyle = rgba(GOLD_HI, 0.3); c.lineWidth = 0.5; c.stroke();
  }
  c.restore();
}

/** The cord: twisted sinew, as a path already laid in the context. */
function cord(c: CanvasRenderingContext2D, px: number, a: number, taut: number) {
  c.lineCap = 'round'; c.lineJoin = 'round';
  c.strokeStyle = rgba(DARK, a * 0.9); c.lineWidth = Math.max(2.2, px * 2); c.stroke();
  c.strokeStyle = rgba(mix(BONE, BRONZE_HI, 0.25), a); c.lineWidth = Math.max(1.3, px * 1.25); c.stroke();
  c.setLineDash([1.1, 1.8]); c.strokeStyle = rgba(BRONZE_LO, a * 0.6); c.stroke(); c.setLineDash([]);
  if (taut > 0) { c.strokeStyle = rgba('255,255,246', a * taut); c.lineWidth = Math.max(0.5, px * 0.45); c.stroke(); }
}
function string(c: CanvasRenderingContext2D, g: BowGeom, fx: number, px: number, vib: number, taut: number) {
  const ax = g.tx, ay = g.ty + 2, by = 190 - ay;
  const lay = (x: number) => { c.beginPath(); c.moveTo(ax, ay); c.lineTo(x, 95); c.lineTo(ax, by); };
  /* still shaking after the loose: it is seen in more than one place at once */
  if (Math.abs(vib) > 0.15) for (const s of [-1, -0.5, 0.5, 1]) { lay(fx + vib * s); c.strokeStyle = rgba(mix(BONE, BRONZE_HI, 0.25), 0.2); c.lineWidth = Math.max(1.2, px * 1.2); c.stroke(); }
  lay(fx + vib * 0.3); cord(c, px, 1, 0.25 + 0.6 * taut);
  /* the serving: thread wound over the middle, where the arrow sits and the fingers pull */
  const leg = Math.hypot(ax - fx, ay - 95) || 1, sx = ((ax - fx) / leg) * 9, sy = ((ay - 95) / leg) * 9, x = fx + vib * 0.3;
  c.beginPath(); c.moveTo(x + sx, 95 + sy); c.lineTo(x, 95); c.lineTo(x + sx, 95 - sy);
  c.strokeStyle = rgb(DARK); c.lineWidth = Math.max(2.6, px * 2.2); c.stroke();
  c.strokeStyle = rgb(mix(TYR_MID, BRONZE, 0.75)); c.lineWidth = Math.max(1.7, px * 1.5); c.stroke();
  c.setLineDash([0.7, 1.1]); c.strokeStyle = rgba(GOLD_HI, 0.55); c.lineWidth = Math.max(1.7, px * 1.5); c.stroke(); c.setLineDash([]);
  /* the loops over the nocks */
  for (const y of [ay, by]) { c.beginPath(); c.arc(ax, y, 1.7, 0, TAU); c.strokeStyle = rgb(DARK); c.lineWidth = 1.6; c.stroke(); c.strokeStyle = rgb(mix(BONE, BRONZE_HI, 0.25)); c.lineWidth = 0.9; c.stroke(); }
}
/** The string broken: one end hangs from the upper nock, the other has fallen from the lower one to the ground. */
function broken(c: CanvasRenderingContext2D, g: BowGeom, px: number, t: number) {
  const ax = g.tx, ay = g.ty + 2, by = 190 - ay, sw = 7 * Math.exp(-t * 1.6) * Math.sin(t * 6.5), fall = clamp01(t * 3.2);
  const fray = (x: number, y: number, ang: number) => { for (const d of [-0.5, 0, 0.5]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(ang + d) * 4, y + Math.sin(ang + d) * 4); c.strokeStyle = rgba(mix(BONE, BRONZE_HI, 0.25), 0.9); c.lineWidth = Math.max(0.5, px * 0.5); c.stroke(); } };
  const ex = ax + 3 + sw * 2.2, ey = ay + lerp(40, 74, fall);
  c.beginPath(); c.moveTo(ax, ay); c.bezierCurveTo(ax + 5 + sw * 0.4, ay + 20, ax - 4 + sw * 1.3, ay + lerp(30, 52, fall), ex, ey); cord(c, px, 1, 0);
  fray(ex, ey, 1.4 + sw * 0.05);
  const gx = ax + lerp(6, 30, fall), gy = GY + 5;
  c.beginPath(); c.moveTo(ax, by); c.bezierCurveTo(ax + 2, by + 6, ax + 2, gy - 1, ax + 8, gy); c.bezierCurveTo(ax + 16, gy + 2.5, gx - 8, gy - 3, gx, gy + 1); cord(c, px, 1, 0);
  fray(gx, gy + 1, 0.2);
  for (const y of [ay, by]) { c.beginPath(); c.arc(ax, y, 1.7, 0, TAU); c.strokeStyle = rgb(DARK); c.lineWidth = 1.6; c.stroke(); c.strokeStyle = rgb(mix(BONE, BRONZE_HI, 0.25)); c.lineWidth = 0.9; c.stroke(); }
}

/** The arrow, its nock at the origin, pointing along +x: 120 long. */
function arrow(c: CanvasRenderingContext2D, x: number, y: number, ang: number, px: number, a = 1) {
  c.save(); c.translate(x, y); c.rotate(ang); c.globalAlpha = a;
  c.lineCap = 'butt'; c.lineJoin = 'round';
  /* the shaft: reed, painted like an adder behind the point as the shafts in step IV were */
  let g = c.createLinearGradient(0, -1.5, 0, 1.5); g.addColorStop(0, rgb(mix(BRONZE_HI, BONE, 0.45))); g.addColorStop(0.5, rgb(BRONZE_HI)); g.addColorStop(1, rgb(BRONZE_LO));
  c.fillStyle = rgb(DARK); c.fillRect(1, -1.9, 105, 3.8);
  c.fillStyle = g; c.fillRect(1.5, -1.3, 104, 2.6);
  c.beginPath(); for (let i = 0; i <= 14; i++) { const zx = 66 + i * 2.5, zy = i % 2 ? 1.1 : -1.1; if (i) c.lineTo(zx, zy); else c.moveTo(zx, zy); }
  c.strokeStyle = 'rgba(20,14,8,.85)'; c.lineWidth = 0.8; c.stroke();
  for (const [bx, col] of [[28, TYR_MID], [31, VERD], [62, TYR_MID]] as [number, string][]) { c.fillStyle = rgb(col); c.fillRect(bx, -1.3, 1.6, 2.6); }
  /* the vanes: two seen flat, the third edge on */
  for (const s of [-1, 1]) {
    c.beginPath(); c.moveTo(5, s * 1.2); c.lineTo(8, s * 5.6); c.lineTo(24, s * 5); c.lineTo(27, s * 1.2); c.closePath();
    c.fillStyle = rgb(s < 0 ? mix(BONE, '255,255,250', 0.4) : mix(BONE, BRONZE_LO, 0.35)); c.fill(); c.strokeStyle = rgb(DARK); c.lineWidth = Math.max(0.6, px * 0.6); c.stroke();
    c.beginPath(); for (let i = 0; i < 6; i++) { c.moveTo(9 + i * 3, s * 1.4); c.lineTo(11.5 + i * 2.6, s * 5.1); } c.strokeStyle = 'rgba(40,30,20,.5)'; c.lineWidth = 0.45; c.stroke();
  }
  c.beginPath(); c.moveTo(5, 0); c.lineTo(27, 0); c.strokeStyle = rgba(BONE, 0.9); c.lineWidth = 0.7; c.stroke();
  c.fillStyle = rgb(mix(BONE, BRONZE_HI, 0.2)); c.fillRect(-0.6, -1.7, 3.2, 3.4); c.fillStyle = rgb(DARK); c.fillRect(-0.6, -0.5, 1.8, 1);
  /* the point: three blades on a socket, one toward the eye, one above, one below, with a barb */
  c.fillStyle = rgb(DARK); c.fillRect(102.4, -2.5, 6, 5);
  g = c.createLinearGradient(0, -2, 0, 2); g.addColorStop(0, rgb(GOLD_HI)); g.addColorStop(0.5, rgb(BRONZE)); g.addColorStop(1, rgb(GOLD_LO)); c.fillStyle = g; c.fillRect(103, -1.9, 5, 3.8);
  const blade = () => { c.beginPath(); c.moveTo(121, 0); c.bezierCurveTo(116, -1.6, 111, -4.4, 106.4, -4.8); c.lineTo(104.2, -6.6); c.lineTo(106.6, -1.8); c.lineTo(106.6, 1.8); c.lineTo(105, 4.8); c.bezierCurveTo(111, 4.4, 116, 1.6, 121, 0); c.closePath(); };
  blade(); c.fillStyle = rgb(DARK); c.fill(); c.strokeStyle = rgb(DARK); c.lineWidth = Math.max(1.2, px * 1.1); c.stroke();
  c.save(); blade(); c.clip();
  c.fillStyle = rgb(mix(BRONZE_HI, GOLD_HI, 0.5)); c.fillRect(102, -8, 22, 8);
  c.fillStyle = rgb(mix(BRONZE, BRONZE_LO, 0.5)); c.fillRect(102, 0, 22, 8);
  /* the blade that faces out, a narrow leaf down the middle, and the wet on it */
  c.beginPath(); c.moveTo(121, 0); c.quadraticCurveTo(112, -1.5, 105, -0.9); c.lineTo(105, 0.9); c.quadraticCurveTo(112, 1.5, 121, 0); c.closePath(); c.fillStyle = rgb(BRONZE_HI); c.fill();
  c.beginPath(); c.moveTo(120, -0.2); c.lineTo(106, -0.5); c.strokeStyle = 'rgba(255,250,228,.9)'; c.lineWidth = 0.5; c.stroke();
  c.fillStyle = rgba(VERD_HI, 0.4); c.fillRect(113, -8, 10, 16);
  c.restore();
  c.restore();
}

/* ------------------------------------------------------------------ */
/* the belt                                                            */
/* ------------------------------------------------------------------ */

const PEG1: [number, number] = [404, 53], PEG2: [number, number] = [568, 48], SAG = 15, NPL = 7;
const beltAt = (u: number): [number, number] => [lerp(PEG1[0] + 5, PEG2[0] - 5, u), lerp(PEG1[1] + 4, PEG2[1] + 4, u) + SAG * 4 * u * (1 - u)];
const rr = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => { c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r); c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h); c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r); c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath(); };
const gold = (c: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number) => { const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, rgb(GOLD_HI)); g.addColorStop(0.3, rgb(BRONZE_HI)); g.addColorStop(0.72, rgb(BRONZE)); g.addColorStop(1, rgb(mix(BRONZE_LO, GOLD_LO, 0.4))); return g; };
/** A bead of gold: a boss with a light on it. */
function bead(c: CanvasRenderingContext2D, x: number, y: number, r: number) {
  c.beginPath(); c.arc(x + r * 0.22, y + r * 0.26, r * 1.12, 0, TAU); c.fillStyle = rgba(GOLD_LO, 0.9); c.fill();
  c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = rgb(BRONZE_HI); c.fill();
  c.beginPath(); c.arc(x - r * 0.3, y - r * 0.32, r * 0.42, 0, TAU); c.fillStyle = 'rgba(255,250,226,.95)'; c.fill();
}
/** A line raised from the sheet from behind: its shadow, its body, the light along its upper side. */
function raised(c: CanvasRenderingContext2D, lay: () => void, w: number) {
  c.lineCap = 'round'; c.lineJoin = 'round';
  c.save(); c.translate(0.7, 0.85); lay(); c.strokeStyle = rgba(GOLD_LO, 0.9); c.lineWidth = w * 1.15; c.stroke(); c.restore();
  lay(); c.strokeStyle = rgb(mix(BRONZE_HI, BRONZE, 0.25)); c.lineWidth = w; c.stroke();
  c.save(); c.translate(-0.4, -0.5); lay(); c.strokeStyle = 'rgba(255,248,216,.9)'; c.lineWidth = w * 0.36; c.stroke(); c.restore();
}
function plaque(c: CanvasRenderingContext2D, i: number) {
  const w = 20, h = 23;
  rr(c, -w / 2, -h / 2, w, h, 1.8); c.fillStyle = gold(c, -w / 2, -h / 2, w / 2, h / 2); c.fill(); c.strokeStyle = rgb(DARK); c.lineWidth = 0.7; c.stroke();
  /* the turned edge of the sheet */
  c.beginPath(); c.moveTo(-w / 2 + 0.9, h / 2 - 1.4); c.lineTo(-w / 2 + 0.9, -h / 2 + 0.9); c.lineTo(w / 2 - 1.4, -h / 2 + 0.9); c.strokeStyle = 'rgba(255,250,226,.85)'; c.lineWidth = 0.6; c.stroke();
  c.beginPath(); c.moveTo(w / 2 - 0.9, -h / 2 + 1.4); c.lineTo(w / 2 - 0.9, h / 2 - 0.9); c.lineTo(-w / 2 + 1.4, h / 2 - 0.9); c.strokeStyle = rgba(GOLD_LO, 0.9); c.lineWidth = 0.6; c.stroke();
  /* the field, sunk a little, and the beading above and below it */
  rr(c, -7.8, -6.9, 15.6, 13.8, 1); c.fillStyle = rgba(GOLD_LO, 0.34); c.fill();
  c.beginPath(); c.moveTo(-7.8, 6.9); c.lineTo(-7.8, -6.9); c.lineTo(7.8, -6.9); c.strokeStyle = rgba(GOLD_LO, 0.8); c.lineWidth = 0.5; c.stroke();
  c.beginPath(); c.moveTo(7.8, -6.9); c.lineTo(7.8, 6.9); c.lineTo(-7.8, 6.9); c.strokeStyle = 'rgba(255,246,210,.55)'; c.lineWidth = 0.5; c.stroke();
  for (let j = 0; j < 7; j++) for (const y of [-9.2, 9.2]) bead(c, -7.5 + j * 2.5, y, 0.88);
  if (i === 3) {
    /* the middle plaque: a boss in a ring of beads */
    for (let j = 0; j < 10; j++) bead(c, Math.cos((j * TAU) / 10) * 5.2, Math.sin((j * TAU) / 10) * 5.2, 0.8);
    const g = c.createRadialGradient(-1.2, -1.3, 0.2, 0, 0, 3.6); g.addColorStop(0, 'rgb(255,250,226)'); g.addColorStop(0.4, rgb(BRONZE_HI)); g.addColorStop(1, rgb(GOLD_LO));
    c.beginPath(); c.arc(0.4, 0.5, 3.6, 0, TAU); c.fillStyle = rgba(GOLD_LO, 0.9); c.fill();
    c.beginPath(); c.arc(0, 0, 3.3, 0, TAU); c.fillStyle = g; c.fill();
  } else {
    /* a snake in relief, turned the other way on every second plaque */
    const m = i % 2 ? -1 : 1;
    raised(c, () => { c.beginPath(); c.moveTo(-5 * m, 3.8); c.bezierCurveTo(-6.2 * m, -2.8, -0.6 * m, -5.2, 0, 0); c.bezierCurveTo(0.6 * m, 5.2, 6.2 * m, 2.8, 5 * m, -3.4); }, 2.3);
    bead(c, 5 * m, -3.8, 1.5);
    c.beginPath(); c.arc(5 * m - 0.1, -4, 0.38, 0, TAU); c.fillStyle = rgb(DARK); c.fill();
  }
}
/** A peg driven into the wall. */
function peg(c: CanvasRenderingContext2D, x: number, y: number) {
  c.beginPath(); c.ellipse(x + 3.2, y + 4.2, 4.4, 3.4, 0.6, 0, TAU); c.fillStyle = 'rgba(0,0,0,.55)'; c.fill();
  const g = c.createRadialGradient(x - 1, y - 1.2, 0.3, x, y, 3.6); g.addColorStop(0, rgb(GOLD_HI)); g.addColorStop(0.5, rgb(BRONZE)); g.addColorStop(1, rgb(GOLD_LO));
  c.beginPath(); c.arc(x, y, 3.5, 0, TAU); c.fillStyle = g; c.fill(); c.strokeStyle = rgb(DARK); c.lineWidth = 0.7; c.stroke();
}
/** The strap on its pegs and the clasp: everything of the belt that hangs still. */
function belt(c: CanvasRenderingContext2D) {
  const P: [number, number, number][] = [];
  for (let i = 0; i < NPL; i++) { const u = (i + 0.5) / NPL, a = beltAt(u - 0.02), b = beltAt(u + 0.02), m = beltAt(u); P.push([m[0], m[1], Math.atan2(b[1] - a[1], b[0] - a[0])]); }
  /* its shadow on the wall */
  for (const [x, y, ang] of P) { c.save(); c.translate(x + 3.4, y + 4.6); c.rotate(ang); rr(c, -10.4, -11.9, 20.8, 23.8, 2); c.fillStyle = 'rgba(0,0,0,.5)'; c.fill(); c.restore(); }
  c.beginPath(); c.arc(397 + 3.4, 67 + 4.6, 9, 0, TAU); c.fillStyle = 'rgba(0,0,0,.5)'; c.fill();
  /* links from the pegs to the ends of the strap, and hinges between the plaques */
  const link = (x0: number, y0: number, x1: number, y1: number) => { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.lineCap = 'round'; c.strokeStyle = rgb(DARK); c.lineWidth = 2.6; c.stroke(); c.strokeStyle = rgb(BRONZE_HI); c.lineWidth = 1.5; c.stroke(); c.strokeStyle = 'rgba(255,248,216,.7)'; c.lineWidth = 0.5; c.stroke(); };
  for (const s of [-1, 1]) {
    const a = P[0], b = P[NPL - 1];
    link(PEG1[0], PEG1[1], a[0] - Math.cos(a[2]) * 9 - Math.sin(a[2]) * 6 * s, a[1] - Math.sin(a[2]) * 9 + Math.cos(a[2]) * 6 * s);
    link(PEG2[0], PEG2[1], b[0] + Math.cos(b[2]) * 9 - Math.sin(b[2]) * 6 * s, b[1] + Math.sin(b[2]) * 9 + Math.cos(b[2]) * 6 * s);
  }
  for (let i = 0; i < NPL - 1; i++) {
    const a = P[i], b = P[i + 1], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, ang = (a[2] + b[2]) / 2;
    for (const s of [-6.4, 6.4]) { const x = mx - Math.sin(ang) * s, y = my + Math.cos(ang) * s; c.beginPath(); c.ellipse(x, y, 2.4, 1.3, ang, 0, TAU); c.strokeStyle = rgb(DARK); c.lineWidth = 1.7; c.stroke(); c.strokeStyle = rgb(BRONZE_HI); c.lineWidth = 0.9; c.stroke(); }
  }
  P.forEach(([x, y, ang], i) => { c.save(); c.translate(x, y); c.rotate(ang); plaque(c, i); c.restore(); });
  /* the clasp, hooked over the first peg: a disc with a beaded rim and a coil in relief, a ring under it for the cup */
  link(PEG1[0], PEG1[1], 399.4, 60.4);
  const g = c.createRadialGradient(394, 63.4, 1, 397, 67, 9); g.addColorStop(0, rgb(GOLD_HI)); g.addColorStop(0.45, rgb(BRONZE_HI)); g.addColorStop(1, rgb(mix(BRONZE, GOLD_LO, 0.5)));
  c.beginPath(); c.arc(397, 67, 8.6, 0, TAU); c.fillStyle = g; c.fill(); c.strokeStyle = rgb(DARK); c.lineWidth = 0.7; c.stroke();
  for (let j = 0; j < 16; j++) bead(c, 397 + Math.cos((j * TAU) / 16) * 7.1, 67 + Math.sin((j * TAU) / 16) * 7.1, 0.8);
  c.beginPath(); c.arc(397, 67, 5.6, 0, TAU); c.fillStyle = rgba(GOLD_LO, 0.4); c.fill();
  raised(c, () => { c.beginPath(); for (let i = 0; i <= 26; i++) { const a = i * 0.36 + 0.6, r = 0.5 + i * 0.165, x = 397 + Math.cos(a) * r, y = 67 + Math.sin(a) * r; if (i) c.lineTo(x, y); else c.moveTo(x, y); } }, 1.5);
  peg(c, PEG1[0], PEG1[1]); peg(c, PEG2[0], PEG2[1]);
}
/** The cup, a phiale, hanging from the clasp by a loop at its rim; `th` is how far it has swung. Drawn about its pivot. */
const PIVOT: [number, number] = [396.4, 76.4];
function cup(c: CanvasRenderingContext2D, th: number, lit: number, px: number) {
  const body = (dx: number) => { c.beginPath(); c.ellipse(dx, 21, 10.8, 14, 0, 0, TAU); };
  c.lineCap = 'round'; c.lineJoin = 'round';
  /* its shadow on the wall swings with it */
  c.save(); c.translate(PIVOT[0] + 4, PIVOT[1] + 5.4); c.rotate(th); c.beginPath(); c.ellipse(-1.4, 21, 12.2, 14.4, 0, 0, TAU); c.fillStyle = 'rgba(0,0,0,.5)'; c.fill(); c.restore();
  c.save(); c.translate(PIVOT[0], PIVOT[1]); c.rotate(th);
  /* the ring on the clasp, the loop through it, the lug it is soldered to */
  c.beginPath(); c.arc(0, -1.4, 2.5, 0, TAU); c.strokeStyle = rgb(DARK); c.lineWidth = 2; c.stroke(); c.strokeStyle = rgb(BRONZE_HI); c.lineWidth = 1.1; c.stroke();
  c.beginPath(); c.ellipse(0, 3.4, 2.2, 3.6, 0, 0, TAU); c.strokeStyle = rgb(DARK); c.lineWidth = 2; c.stroke(); c.strokeStyle = rgb(mix(BRONZE_HI, GOLD_HI, 0.4)); c.lineWidth = 1.1; c.stroke();
  /* the outside of the bowl, seen past its rim on the dark side: fluted */
  body(-3.4); c.fillStyle = gold(c, -16, 8, 2, 36); c.fill(); c.strokeStyle = rgb(DARK); c.lineWidth = Math.max(0.8, px * 0.8); c.stroke();
  c.save(); c.clip();
  for (let j = 0; j < 9; j++) { const y = 9.5 + j * 3; c.beginPath(); c.moveTo(-15, y); c.quadraticCurveTo(-9, y + 1.6, -2, y + 0.4); c.strokeStyle = j % 2 ? rgba(GOLD_LO, 0.75) : 'rgba(255,246,210,.5)'; c.lineWidth = 0.7; c.stroke(); }
  c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(-16, 6, 14, 30);
  c.restore();
  /* the inside: the wall of the bowl falls away from the rim, darkest under the lit edge, bright where the light strikes across */
  body(0); c.fillStyle = rgb(DARK); c.fill();
  c.save(); c.beginPath(); c.ellipse(0, 21, 9.9, 13.1, 0, 0, TAU); c.clip();
  let g = c.createLinearGradient(-8, 9, 8, 33); g.addColorStop(0, rgb(mix(GOLD_LO, DARK, 0.3))); g.addColorStop(0.4, rgb(BRONZE)); g.addColorStop(0.75, rgb(BRONZE_HI)); g.addColorStop(1, rgb(GOLD_HI));
  c.fillStyle = g; c.fillRect(-11, 6, 22, 30);
  /* petals beaten out from the boss to the rim */
  for (let j = 0; j < 14; j++) {
    const a = (j * TAU) / 14 + 0.2, ca = Math.cos(a), sa = Math.sin(a);
    c.beginPath(); c.moveTo(ca * 3.6, 21 + sa * 4.6); c.lineTo(ca * 9.6, 21 + sa * 12.8); c.strokeStyle = rgba(GOLD_LO, 0.7); c.lineWidth = 0.7; c.stroke();
    c.beginPath(); c.moveTo(ca * 3.6 - 0.5, 21 + sa * 4.6 - 0.5); c.lineTo(ca * 9.6 - 0.5, 21 + sa * 12.8 - 0.5); c.strokeStyle = 'rgba(255,248,216,.5)'; c.lineWidth = 0.45; c.stroke();
  }
  /* the shadow the rim throws into the bowl */
  c.beginPath(); c.ellipse(4.4, 26, 9.9, 13.1, 0, 0, TAU); c.rect(-12, 4, 24, 34); c.fillStyle = 'rgba(30,14,2,.5)'; c.fill('evenodd');
  /* the boss in the middle */
  c.beginPath(); c.ellipse(0.5, 21.6, 3.3, 4.2, 0, 0, TAU); c.fillStyle = rgba(GOLD_LO, 0.95); c.fill();
  g = c.createRadialGradient(-0.9, 19.6, 0.2, 0, 21, 4); g.addColorStop(0, 'rgb(255,252,232)'); g.addColorStop(0.45, rgb(BRONZE_HI)); g.addColorStop(1, rgb(mix(BRONZE, GOLD_LO, 0.5)));
  c.beginPath(); c.ellipse(0, 21, 2.9, 3.8, 0, 0, TAU); c.fillStyle = g; c.fill();
  /* where it catches the light */
  c.beginPath(); c.ellipse(5.2, 28.6, 1.5, 3, -0.5, 0, TAU); c.fillStyle = rgba('255,252,236', 0.6 + 0.4 * lit); c.fill();
  c.restore();
  /* the rim: a rolled edge, bright on the side toward the light */
  c.beginPath(); c.ellipse(0, 21, 10.4, 13.6, 0, 0, TAU); c.strokeStyle = gold(c, -9, 8, 9, 34); c.lineWidth = 1.3; c.stroke();
  c.beginPath(); c.ellipse(0, 21, 10.5, 13.7, 0, Math.PI * 0.95, Math.PI * 1.6); c.strokeStyle = 'rgba(255,252,232,.95)'; c.lineWidth = 0.7; c.stroke();
  c.restore();
}

/* ------------------------------------------------------------------ */
/* the plate                                                           */
/* ------------------------------------------------------------------ */

function bowAll(c: CanvasRenderingContext2D, px: number, light: number, d: number) {
  /* how far the limbs are bent, and whether the string is shaking */
  let vd = d, vib = 0;
  if (mode === 'snapped') vd = released ? lerp(relD, -0.3, 1 - Math.exp(-age * 16)) + 0.07 * Math.exp(-age * 5) * Math.sin(age * 31) : -0.3;
  else if (released) vd = Math.max(-0.07, relD * Math.exp(-age * 15) * Math.cos(age * 44));
  if ((mode === 'weak' || mode === 'king') && age < 1.4) vib = (mode === 'king' ? 6 : 3.4) * relD * Math.exp(-age * 5.5) * Math.sin(age * 82);
  const g = bowGeom(vd), strain = Math.max(0, vd), lit = 0.55 + 0.45 * light + 0.25 * glow;
  const up = limbPoints(g, 30);

  /* the arrow: on the string; or loosed; or fallen, when the string has gone */
  let ax = g.nx + vib * 0.3, ay = 95, aa = 0, alpha = 1;
  if (mode === 'king') { ax = bowGeom(0).nx + age * 1500; alpha = age > 0.34 ? 0 : 1; }
  else if (mode === 'snapped') { const fall = reduce ? 1 : clamp01(age * 2.4), e = fall * fall; ax = bowGeom(Math.max(0, relD)).nx + 46 * Math.min(1, age * 5) + 6 * e; ay = lerp(95, GY + 6, e); aa = lerp(0, 0.045, e) + (fall < 1 ? 0.2 * Math.sin(fall * Math.PI) : 0); }
  else if (mode === 'weak' && released) { aa = 0.05 * Math.exp(-age * 4) * Math.sin(age * 30); }

  /* shadows on the ground: the bow's, the string's, the arrow's */
  c.lineCap = 'round'; c.lineJoin = 'round';
  const lay = () => { c.beginPath(); for (const s of [1, -1]) up.forEach(([x, y], i) => { const q = sh(x, 95 + s * (y - 95)); if (i) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); }); };
  lay(); c.strokeStyle = 'rgba(0,0,0,.16)'; c.lineWidth = 7; c.stroke(); c.strokeStyle = 'rgba(0,0,0,.46)'; c.lineWidth = 3.2; c.stroke();
  if (mode !== 'snapped') { const a = sh(g.tx, g.ty + 2), m = sh(g.nx, 95), b = sh(g.tx, 188 - g.ty); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(m[0], m[1]); c.lineTo(b[0], b[1]); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 1; c.stroke(); }
  if (alpha > 0) {
    const co = Math.cos(aa), si = Math.sin(aa), a = sh(ax, ay), b = sh(ax + 120 * co, ay + 120 * si), near = ay > GY - 4;
    c.beginPath(); c.moveTo(near ? ax + 2 : a[0], near ? ay + 2.6 : a[1]); c.lineTo(near ? ax + 120 * co + 2 : b[0], near ? ay + 120 * si + 2.6 : b[1]); c.strokeStyle = 'rgba(0,0,0,.14)'; c.lineWidth = 5; c.stroke(); c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 2.2; c.stroke();
  }
  /* the son who strings it: the bow stands lit */
  if (glow > 0.01) { const gr = c.createRadialGradient(226, 95, 4, 226, 95, 120); gr.addColorStop(0, rgba(mix(VERD_HI, GOLD_HI, 0.6), 0.22 * glow)); gr.addColorStop(1, rgba(VERD_HI, 0)); c.fillStyle = gr; c.fillRect(100, -30, 260, 250); }

  /* string behind the limbs, limbs, grip, then the arrow across the grip */
  if (mode === 'snapped') broken(c, g, px, reduce ? 9 : age); else string(c, g, g.nx, px, vib, strain);
  limb(c, g, 1, strain, px, lit); limb(c, g, -1, strain, px, lit * 0.86);
  grip(c, g, px);
  if (alpha > 0) arrow(c, ax, ay, aa, px, alpha);
}

function paint(c: CanvasRenderingContext2D, f: Frame) {
  const light = 0.3 + 0.7 * smooth(f.p), d = drawNow();
  age = reduce ? 99 : age + f.dt;
  if (released && d === 0) released = false;
  if (!released && d > 0 && (mode === 'weak' || mode === 'snapped')) mode = 'idle';
  glow = ease(glow, mode === 'king' ? 1 : 0, f.dt, 2.4);

  /* wide: bow and belt side by side. On a phone: the belt above, the bow below, each larger */
  const stack = f.w / f.h < 1.6;
  const kb = stack ? f.w / 270 : f.w / 600, ke = stack ? f.w / 228 : kb;
  const bowX = stack ? -100 * kb : 0, bowY = stack ? 104 * ke : 0, beltX = stack ? -366 * ke : 0, beltY = stack ? -28 * ke : 0;
  cache(c, 'bow-ground', f.w + 'x' + f.h + ':' + Math.round(light * 14), [0, 0, f.w, f.h], (b) => ground(b, f.w, f.h, bowY + GY * kb, kb, light));

  /* the belt */
  c.save(); c.translate(beltX, beltY); c.scale(ke, ke);
  cache(c, 'bow-belt', f.w + 'x' + f.h, [384, 36, 200, 62], belt);
  const thNow = mode !== 'idle' && age < 6 ? (mode === 'weak' ? 0.13 : 0.34) * Math.exp(-age * 0.95) * Math.sin(age * 5.4) : 0;
  cup(c, thNow, glow, 1 / ke);
  if (glow > 0.01) { c.globalCompositeOperation = 'lighter'; const gr = c.createRadialGradient(480, 66, 4, 480, 66, 108); gr.addColorStop(0, rgba(GOLD_HI, 0.12 * glow)); gr.addColorStop(1, rgba(GOLD_HI, 0)); c.fillStyle = gr; c.fillRect(366, -50, 234, 230); c.globalCompositeOperation = 'source-over'; }
  c.restore();

  /* the bow */
  c.save(); c.translate(bowX, bowY); c.scale(kb, kb);
  bowAll(c, 1 / kb, light, d);
  c.restore();
}

if (cv && plate && fill && sons.length) {
  plate.classList.add('painted');
  read();
  const lv = live(cv, paint, { from: 0.98, to: 0.55, speed: 0.9 });
  /* under reduced motion nothing runs by itself: the plate is redrawn when the page moves the meter or marks a son */
  const sonsEl = document.querySelector('#sons');
  if (sonsEl) new MutationObserver(() => { read(); if (reduce) lv?.redraw(); }).observe(sonsEl, { subtree: true, attributes: true, attributeFilter: ['class'] });
  if (reduce) new MutationObserver(() => lv?.redraw()).observe(fill, { attributes: true, attributeFilter: ['style'] });
}
