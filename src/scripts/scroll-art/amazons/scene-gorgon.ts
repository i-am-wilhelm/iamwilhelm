/**
 * True Amazons, step VII: the Gorgon's plate, one painted scene.
 *
 * The head (gorgon.ts) stands in a rock-cut niche, its cut neck over the
 * edge of a stone slab: Pindar's "stony death". Blood runs off the slab
 * and falls to the ground of Libya, and a small snake rises wherever a
 * drop lands. Two vessels leave the cut and run down into the two glass
 * vials, the left one tyrian, the right verdigris, a pulse travelling
 * down each. Between the vials the patient lies on a table under a lamp.
 *
 * The page's own script decides the game: it marks `#patient` `stone` or
 * `risen`. This reads that mark every frame. Left vial: stone takes him
 * from the feet and the head inward, two broken fronts with the grain and
 * the cracks showing behind them, and her left light flares. Right vial:
 * colour and breath come back, he sits up on one arm with a knee drawn up
 * and a shadow under him, and her right light flares. Either way the serpents
 * fall still, and the vial that was given stands lower. "Another patient"
 * clears the mark and everything returns.
 */
import { TAU, cache, clamp01, halo, hash, line, reduce, rpos, seg, smooth } from '../kit';
import type { Line } from '../kit';
import { flame } from '../flame';
import { BONE, BRONZE, BRONZE_HI, TYR, TYR_HI, VERD, VERD_HI, ease, live, mix, poly, rgba, serpent, writhe } from './paint';
import { CUT_Y, VESSEL, gorgonClocks, gorgonHead, tickSnakes } from './gorgon';

const cv = document.getElementById('gorgon-art') as HTMLCanvasElement | null;
const headEl = document.getElementById('gorgon-head'), patient = document.getElementById('patient');
const bedEl = document.querySelector<HTMLElement>('.gorgon .patientbed');
const glassL = document.querySelector<HTMLElement>('#vialL .glass'), glassR = document.querySelector<HTMLElement>('#vialR .glass');

type Box = { x: number; y: number; w: number; h: number };
const BLOOD = '132,30,66';

/* what eases between the page's states */
const S = { kL: 0, kR: 0, motion: 1, clocks: gorgonClocks(), grown: [0, 0, 0, 0, 0], lastDrop: -1, time: 0 };

/* ------------------------------------------------------------------ */
/* the niche, the slab and the ground: painted once per size           */
/* ------------------------------------------------------------------ */

function stone(c: CanvasRenderingContext2D, H: Box, cx: number, cy: number, u: number, slabY: number, slabB: number) {
  const x0 = H.x - 20, x1 = H.x + H.w + 20, top = H.y - 26, bot = H.y + H.h + 4;
  let g: CanvasGradient;
  /* the rock face */
  g = c.createLinearGradient(0, top, 0, slabY); g.addColorStop(0, 'rgb(15,16,13)'); g.addColorStop(1, 'rgb(27,27,22)');
  c.fillStyle = g; c.fillRect(x0, top, x1 - x0, slabY - top);
  /* strata: beds of the rock, each with its dark underside */
  for (let i = 0; i < 9; i++) {
    const y = top + (slabY - top) * (0.06 + i * 0.11 + hash(i * 3.3) * 0.04), amp = 3 + hash(i) * 5;
    c.beginPath();
    for (let x = x0; x <= x1; x += 12) { const yy = y + Math.sin(x * 0.012 + i * 1.7) * amp + (hash(Math.floor(x / 12) + i * 31) - 0.5) * 2.4; if (x === x0) c.moveTo(x, yy); else c.lineTo(x, yy); }
    c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 2.2; c.stroke();
    c.translate(0, -1.6); c.strokeStyle = rgba(BONE, 0.07); c.lineWidth = 1; c.stroke(); c.translate(0, 1.6);
  }
  for (let i = 0; i < 240; i++) { c.fillStyle = rgba(BONE, 0.02 + hash(i * 3.1) * 0.045); c.fillRect(x0 + hash(i * 1.9) * (x1 - x0), top + hash(i * 2.3 + 1) * (slabY - top), 1 + hash(i) * 2.4, 0.9); }
  /* the niche: cut back into the rock, an arch over, its two reveals taking the two lights */
  const nx0 = cx - 1.86 * u, nx1 = cx + 1.86 * u, spring = cy - 0.55 * u, rise = 1.5 * u, d = 0.26 * u;
  const arch = (a: number, b: number, sp: number, rs: number) => { c.beginPath(); c.moveTo(a, slabY); c.lineTo(a, sp); c.ellipse((a + b) / 2, sp, (b - a) / 2, rs, 0, Math.PI, TAU); c.lineTo(b, slabY); c.closePath(); };
  arch(nx0, nx1, spring, rise); c.fillStyle = 'rgb(20,21,17)'; c.fill();
  c.save(); arch(nx0, nx1, spring, rise); c.clip();
  /* the left reveal faces right and takes the verdigris; the right one takes the tyrian */
  g = c.createLinearGradient(nx0, 0, nx0 + d, 0); g.addColorStop(0, 'rgb(30,46,40)'); g.addColorStop(1, 'rgb(17,26,22)');
  c.fillStyle = g; c.fillRect(nx0, top, d, slabY - top);
  g = c.createLinearGradient(nx1 - d, 0, nx1, 0); g.addColorStop(0, 'rgb(27,15,22)'); g.addColorStop(1, 'rgb(50,24,40)');
  c.fillStyle = g; c.fillRect(nx1 - d, top, d, slabY - top);
  /* the back of the niche, darker upward, with the chisel still on it */
  arch(nx0 + d, nx1 - d, spring + d * 0.2, rise - d * 0.55);
  g = c.createLinearGradient(0, spring - rise, 0, slabY); g.addColorStop(0, 'rgb(4,5,4)'); g.addColorStop(1, 'rgb(13,14,11)');
  c.fillStyle = g; c.fill();
  c.strokeStyle = 'rgba(0,0,0,.7)'; c.lineWidth = 2; c.stroke();
  for (let i = 0; i < 150; i++) {
    const x = nx0 + d + hash(i * 1.3) * (nx1 - nx0 - 2 * d), y = spring - rise + hash(i * 2.7 + 4) * (slabY - spring + rise), l = 4 + hash(i) * 7;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + l * 0.5, y + l); c.strokeStyle = rgba(BONE, 0.035 + hash(i * 5) * 0.03); c.lineWidth = 1; c.stroke();
  }
  c.restore();
  arch(nx0, nx1, spring, rise); c.strokeStyle = rgba(BONE, 0.1); c.lineWidth = 1.2; c.stroke();
  /* the head's shadow on the back wall */
  halo(c, cx, cy + 0.1 * u, 1.5 * u, '0,0,0', 0.5);
  /* the ground of Libya: sand and stones, under the slab's shadow */
  g = c.createLinearGradient(0, slabB, 0, bot); g.addColorStop(0, 'rgb(13,11,8)'); g.addColorStop(0.35, 'rgb(40,31,19)'); g.addColorStop(1, 'rgb(22,18,12)');
  c.fillStyle = g; c.fillRect(x0, slabB, x1 - x0, bot - slabB);
  for (let i = 0; i < 200; i++) { c.fillStyle = rgba(hash(i * 7) > 0.5 ? BRONZE_HI : '0,0,0', 0.04 + hash(i * 3.3) * 0.09); c.fillRect(x0 + hash(i * 1.7 + 2) * (x1 - x0), slabB + 6 + hash(i * 2.9) * (bot - slabB - 6), 1 + hash(i) * 2.2, 1); }
  for (let i = 0; i < 16; i++) {
    const x = x0 + (0.04 + hash(i * 4.1) * 0.92) * (x1 - x0), y = slabB + (0.35 + hash(i * 6.3) * 0.6) * (bot - slabB), r = 2.5 + hash(i * 2.2) * 5;
    c.beginPath(); c.ellipse(x + r * 0.5, y + r * 0.35, r * 1.3, r * 0.4, 0, 0, TAU); c.fillStyle = 'rgba(0,0,0,.45)'; c.fill();
    c.beginPath(); c.ellipse(x, y, r, r * 0.6, 0, 0, TAU); c.fillStyle = 'rgb(52,45,34)'; c.fill();
    c.beginPath(); c.ellipse(x - r * 0.25, y - r * 0.2, r * 0.55, r * 0.25, 0, 0, TAU); c.fillStyle = rgba(BONE, 0.14); c.fill();
  }
  /* the slab: a top that runs back under the head, a front face in courses, a lip with its shadow */
  const sx0 = cx - 2.25 * u, sx1 = cx + 2.25 * u, lip = slabY + 0.15 * u;
  poly(c, [sx0 + 0.2 * u, slabY, sx1 - 0.2 * u, slabY, sx1, lip, sx0, lip]);
  g = c.createLinearGradient(sx0, 0, sx1, 0); g.addColorStop(0, 'rgb(64,42,54)'); g.addColorStop(0.5, 'rgb(46,46,40)'); g.addColorStop(1, 'rgb(40,62,54)');
  c.fillStyle = g; c.fill();
  g = c.createLinearGradient(0, lip, 0, slabB); g.addColorStop(0, 'rgb(38,38,33)'); g.addColorStop(1, 'rgb(20,20,17)');
  c.fillStyle = g; c.fillRect(sx0, lip, sx1 - sx0, slabB - lip);
  c.beginPath(); c.moveTo(sx0, lip); c.lineTo(sx1, lip); c.strokeStyle = rgba(BONE, 0.22); c.lineWidth = 1.2; c.stroke();
  c.beginPath();
  for (let i = 1; i < 7; i++) { const x = sx0 + ((sx1 - sx0) * i) / 7 + (hash(i * 9) - 0.5) * 14; c.moveTo(x, lip + 2); c.lineTo(x + (hash(i) - 0.5) * 3, slabB); }
  c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 1.6; c.stroke();
  for (let i = 0; i < 60; i++) { c.fillStyle = rgba(BONE, 0.03 + hash(i * 3.7) * 0.05); c.fillRect(sx0 + hash(i * 1.1) * (sx1 - sx0), lip + 2 + hash(i * 2.1) * (slabB - lip - 3), 1 + hash(i) * 3, 0.9); }
  g = c.createLinearGradient(0, slabB, 0, slabB + 0.22 * u); g.addColorStop(0, 'rgba(0,0,0,.8)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.fillRect(sx0 - 6, slabB, sx1 - sx0 + 12, 0.22 * u);
  /* the picture has no hard edge: it gives out into the page */
  c.globalCompositeOperation = 'destination-out';
  const fade = (ax: number, ay: number, bx: number, by: number, rx: number, ry: number, rw: number, rh: number) => { const gg = c.createLinearGradient(ax, ay, bx, by); gg.addColorStop(0, 'rgba(0,0,0,1)'); gg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gg; c.fillRect(rx, ry, rw, rh); };
  fade(x0, 0, x0 + 30, 0, x0 - 2, top - 2, 32, bot - top + 4); fade(x1, 0, x1 - 30, 0, x1 - 30, top - 2, 32, bot - top + 4);
  fade(0, top, 0, top + 30, x0 - 2, top - 2, x1 - x0 + 4, 32); fade(0, bot, 0, bot - 26, x0 - 2, bot - 26, x1 - x0 + 4, 28);
  c.globalCompositeOperation = 'source-over';
}

/* ------------------------------------------------------------------ */
/* a vessel: wall and lumen, with the pulse going down it              */
/* ------------------------------------------------------------------ */

function vessel(c: CanvasRenderingContext2D, ln: Line, w: number, right: boolean, a: number, t: number, flare: number) {
  if (a <= 0.003) return;
  const hi = right ? VERD_HI : TYR_HI, lo = right ? VERD : TYR;
  const run = (k: number, style: string, width: number, dx = 0, dy = 0) => {
    c.beginPath();
    for (let i = 0; i < ln.x.length; i++) { if (i) c.lineTo(ln.x[i] + dx, ln.y[i] + dy); else c.moveTo(ln.x[i] + dx, ln.y[i] + dy); }
    c.strokeStyle = style; c.lineWidth = width * k; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke();
  };
  run(1, 'rgba(0,0,0,' + (0.5 * a).toFixed(3) + ')', w + 3, 2, 3);                 /* its shadow on the stone */
  run(1, rgba(mix(lo, '6,6,6', 0.55), a), w + 2);                                 /* the wall, its dark side */
  run(1, rgba(mix(lo, hi, 0.4), a), w);                                           /* the wall */
  run(1, rgba(mix(lo, '4,4,4', 0.35), a), w * 0.52);                              /* the lumen */
  run(1, rgba(mix(lo, hi, 0.75), a * (0.55 + 0.3 * flare)), w * 0.3);             /* what runs in it */
  run(1, rgba('255,255,255', a * 0.3), Math.max(1, w * 0.12), -w * 0.26, -w * 0.26); /* a light along the wall */
  /* the pulse: a swelling that travels down to the vial */
  const beats = reduce ? [0.56] : [(t * 0.21) % 1, (t * 0.21 + 0.5) % 1];
  beats.forEach((f) => {
    const [x, y] = ln.at(f), k = Math.sin(f * Math.PI);
    halo(c, x, y, w * 2.6, hi, 0.5 * a * k);
    c.beginPath(); c.arc(x, y, rpos(w * 0.62), 0, TAU); c.fillStyle = rgba(mix(hi, '255,255,255', 0.45), a * k); c.fill();
  });
}

/* ------------------------------------------------------------------ */
/* a vial: glass with thickness, a stopper, a meniscus, its own glow   */
/* ------------------------------------------------------------------ */

function vial(c: CanvasRenderingContext2D, B: Box, right: boolean, level: number, a: number, glow: number) {
  if (a <= 0.003 || B.w < 8) return;
  const hi = right ? VERD_HI : TYR_HI, lo = right ? VERD : TYR;
  const k = Math.min(B.w / 72, B.h / 112), cx = B.x + B.w / 2, top = B.y + (B.h - 112 * k) / 2;
  c.save(); c.translate(cx, top); c.scale(k, k);
  halo(c, 0, 70, 62, hi, 0.2 * a * glow);
  /* its shadow on the ground it stands on */
  c.beginPath(); c.ellipse(4, 108, 27, 4.5, 0, 0, TAU); c.fillStyle = rgba('0,0,0', 0.6 * a); c.fill();
  const body = (inset: number) => {
    const n = 7.5 - inset, w = 23 - inset, y0 = 20 + inset * 0.2, yb = 106 - inset * 1.7;
    c.beginPath(); c.moveTo(-n, y0); c.lineTo(-n, 34); c.bezierCurveTo(-n, 44, -w, 46, -w, 58); c.lineTo(-w, yb - 8); c.quadraticCurveTo(-w, yb, -w + 8, yb);
    c.lineTo(w - 8, yb); c.quadraticCurveTo(w, yb, w, yb - 8); c.lineTo(w, 58); c.bezierCurveTo(w, 46, n, 44, n, 34); c.lineTo(n, y0); c.closePath();
  };
  /* the glass itself, dark and a little green, then the hollow in it */
  body(0); c.fillStyle = rgba('30,40,36', 0.78 * a); c.fill();
  body(3.4); c.fillStyle = rgba('7,9,8', 0.92 * a); c.fill();
  /* the liquid, glowing its own colour, to its level */
  const yb = 100, yt = 52, ly = yb - (yb - yt) * clamp01(level);
  c.save(); body(3.4); c.clip();
  const g = c.createLinearGradient(0, ly, 0, yb); g.addColorStop(0, rgba(mix(lo, hi, 0.75), a)); g.addColorStop(0.5, rgba(mix(lo, hi, 0.25), a)); g.addColorStop(1, rgba(mix(lo, '8,8,8', 0.35), a));
  c.fillStyle = g; c.fillRect(-24, ly, 48, yb - ly + 6);
  c.globalCompositeOperation = 'lighter'; halo(c, 0, (ly + yb) / 2, 30, hi, 0.34 * a * glow); c.globalCompositeOperation = 'source-over';
  /* the meniscus: the surface seen from a little above, climbing the glass at its edge */
  c.beginPath(); c.ellipse(0, ly, 19.6, 3.6, 0, 0, TAU); c.fillStyle = rgba(mix(hi, '255,255,255', 0.25), a * 0.95); c.fill();
  c.beginPath(); c.ellipse(0, ly + 0.9, 15.5, 2.3, 0, 0, TAU); c.fillStyle = rgba(mix(lo, hi, 0.55), a); c.fill();
  /* where it stood before it was given: a film left on the glass */
  if (level < 0.7) { c.fillStyle = rgba(hi, 0.1 * a); c.fillRect(-24, yb - (yb - yt) * 0.8, 48, ly - (yb - (yb - yt) * 0.8)); }
  c.restore();
  /* the outside of the glass: an edge all round, a thick foot, a long highlight and a short one */
  body(0); c.strokeStyle = rgba(mix(BONE, hi, 0.3), 0.75 * a); c.lineWidth = 1.5; c.stroke();
  c.beginPath(); c.moveTo(-17, 102.5); c.lineTo(17, 102.5); c.strokeStyle = rgba(BONE, 0.3 * a); c.lineWidth = 1.2; c.stroke();
  c.beginPath(); c.moveTo(-17.5, 60); c.lineTo(-17.5, 94); c.strokeStyle = rgba('255,255,255', 0.6 * a); c.lineWidth = 2.6; c.lineCap = 'round'; c.stroke();
  c.beginPath(); c.moveTo(-12, 48); c.quadraticCurveTo(-16.5, 51, -17.5, 56); c.strokeStyle = rgba('255,255,255', 0.4 * a); c.lineWidth = 1.6; c.stroke();
  c.beginPath(); c.moveTo(18, 64); c.lineTo(18, 90); c.strokeStyle = rgba(hi, 0.4 * a); c.lineWidth = 1.4; c.stroke();
  /* the lip and the stopper, with the vessel let in through it */
  c.beginPath(); c.ellipse(0, 20, 9.6, 2.6, 0, 0, TAU); c.fillStyle = rgba('44,56,50', a); c.fill(); c.strokeStyle = rgba(BONE, 0.6 * a); c.lineWidth = 1.2; c.stroke();
  poly(c, [-7.4, 21, 7.4, 21, 9, 7, -9, 7]); const gs = c.createLinearGradient(-9, 0, 9, 0); gs.addColorStop(0, rgba('92,66,34', a)); gs.addColorStop(0.4, rgba('176,132,74', a)); gs.addColorStop(1, rgba('70,48,24', a));
  c.fillStyle = gs; c.fill();
  c.beginPath(); c.ellipse(0, 7, 9, 2.6, 0, 0, TAU); c.fillStyle = rgba('150,112,62', a); c.fill(); c.strokeStyle = rgba('40,26,12', a); c.lineWidth = 1; c.stroke();
  c.beginPath(); for (let i = 0; i < 4; i++) { c.moveTo(-8.4 + i * 0.3, 10.5 + i * 3); c.lineTo(8.4 - i * 0.3, 10.5 + i * 3); } c.strokeStyle = rgba('40,26,12', 0.5 * a); c.lineWidth = 0.9; c.stroke();
  c.restore();
}

/* ------------------------------------------------------------------ */
/* the patient: a figure with weight on a table, a cloth, a lamp       */
/* ------------------------------------------------------------------ */

function patientScene(c: CanvasRenderingContext2D, B: Box, kS: number, kR: number, a: number, t: number) {
  if (a <= 0.003 || B.w < 20) return;
  const k = Math.min(B.w / 214, B.h / 150);
  c.save(); c.translate(B.x + (B.w - 214 * k) / 2, B.y + (B.h - 150 * k) / 2); c.scale(k, k);
  c.lineJoin = 'round'; c.lineCap = 'round';
  const lampA = clamp01(0.62 - 0.42 * kS + 0.5 * kR), warm = '255,196,120';
  /* the floor, the table's shadow on it, the lamp's pool */
  c.beginPath(); c.ellipse(112, 143, 96, 6, 0, 0, TAU); c.fillStyle = rgba('0,0,0', 0.6 * a); c.fill();
  halo(c, 40, 70, 90, warm, 0.16 * a * lampA);
  /* the lamp on its stand, behind his head */
  c.fillStyle = rgba('74,52,24', a); c.fillRect(13, 56, 3, 86); poly(c, [6, 144, 23, 144, 18, 139, 11, 139]); c.fill();
  c.beginPath(); c.moveTo(5, 52); c.quadraticCurveTo(14, 62, 27, 53); c.lineTo(30, 50); c.lineTo(5, 50); c.closePath(); c.fillStyle = rgba(BRONZE, a); c.fill(); c.strokeStyle = rgba(BRONZE_HI, 0.7 * a); c.lineWidth = 0.9; c.stroke();
  flame(c, 28, 49, 13 * (0.55 + 0.6 * lampA), t, { a: a * (0.5 + 0.5 * lampA), seed: 3, halo: 2.2, w: 1.1 });
  /* the table: a top with thickness, four legs (the far pair darker), a stretcher */
  c.fillStyle = rgba('38,26,12', a); c.fillRect(40, 101, 5, 38); c.fillRect(176, 101, 5, 38);
  c.fillStyle = rgba('104,72,30', a); c.fillRect(28, 101, 6.5, 42); c.fillRect(189, 101, 6.5, 42);
  c.fillStyle = rgba('62,42,18', a); c.fillRect(34, 126, 155, 3.4);
  poly(c, [24, 95, 200, 95, 196, 91, 30, 91]); c.fillStyle = rgba('150,108,48', a); c.fill();
  c.fillStyle = rgba('112,78,32', a); c.fillRect(24, 95, 176, 6.5);
  c.fillStyle = rgba(BRONZE_HI, 0.5 * a); c.fillRect(24, 95, 176, 1);
  /* the cloth under him, hanging over the edge in folds */
  c.beginPath(); c.moveTo(46, 91); c.lineTo(186, 91); c.lineTo(188, 108);
  for (let i = 0; i < 8; i++) { const x = 188 - (i + 1) * 17.6; c.quadraticCurveTo(x + 8.8, 121 - (i % 2) * 4, x, 109 + (i % 3)); }
  c.closePath();
  const gc = c.createLinearGradient(0, 91, 0, 120); gc.addColorStop(0, rgba('190,184,164', a)); gc.addColorStop(1, rgba('112,108,96', a)); c.fillStyle = gc; c.fill();
  c.beginPath(); for (let i = 0; i < 8; i++) { const x = 180 - i * 17.6; c.moveTo(x, 96); c.quadraticCurveTo(x - 3, 104, x - 1, 112 - (i % 2) * 3); } c.strokeStyle = rgba('40,38,32', 0.5 * a); c.lineWidth = 1; c.stroke();

  /* the body. Its colour: pallid at rest, stone from the ends inward, warm when he is raised */
  const flesh = mix('198,176,148', '244,208,164', kR), shade = mix('112,92,78', '170,110,80', kR);
  const breath = reduce ? 0.5 : 0.5 + 0.5 * Math.sin(t * (0.9 + 1.1 * kR)), lift = (0.5 + 1.9 * kR) * breath * (1 - kS);
  /* raised, he sits up from the hip, leaning back on one arm, a knee drawn up, the head brought forward */
  const rise = smooth(kR), ang = rise * 1.0, kb = 9 * rise;
  const rot = (x: number, y: number): [number, number] => { const dx = x - 104, dy = y - 88, cs = Math.cos(ang), sn = Math.sin(ang); return [104 + dx * cs - dy * sn, 88 + dx * sn + dy * cs]; };
  const fill = (top: string, low: string, y0: number, y1: number) => { const gg = c.createLinearGradient(0, y0, 0, y1); gg.addColorStop(0, rgba(top, a)); gg.addColorStop(1, rgba(low, a)); return gg; };
  const legs = () => {
    c.beginPath(); c.moveTo(98, 74.5); c.bezierCurveTo(112, 70 - kb * 0.3, 128, 72 - kb, 142, 75.5 - kb); c.bezierCurveTo(154, 77 - kb * 0.6, 166, 79, 175, 78.5);
    c.lineTo(177.5, 63); c.quadraticCurveTo(182, 59, 185.5, 63.5); c.lineTo(186, 88); c.quadraticCurveTo(186, 91, 182, 91); c.lineTo(170, 91);
    c.bezierCurveTo(160, 91, 152, 90.5 - kb, 142, 90.5 - kb); c.bezierCurveTo(132, 90.5 - kb, 124, 91, 114, 91); c.lineTo(98, 91); c.closePath();
  };
  const trunk = () => {
    c.beginPath(); c.moveTo(54, 78); c.bezierCurveTo(60, 70 - lift * 0.5, 70, 66 - lift, 80, 68 - lift); c.bezierCurveTo(88, 70 - lift * 0.5, 96, 73, 108, 74);
    c.lineTo(108, 91); c.lineTo(52, 91); c.bezierCurveTo(49, 88, 50, 82, 54, 78); c.closePath();
  };
  /* the head in profile, face up: brow, nose, lips, chin, the jaw back to the neck */
  const headShape = () => {
    c.beginPath(); c.moveTo(58, 77.5); c.lineTo(48.5, 76); c.quadraticCurveTo(52.5, 74.5, 52.5, 71.5); c.quadraticCurveTo(52.6, 68.6, 50.6, 68.4); c.quadraticCurveTo(48.6, 68.4, 48, 69.5);
    c.quadraticCurveTo(47.6, 67.6, 46.6, 67.8); c.lineTo(45.5, 68.5); c.quadraticCurveTo(45.6, 66.8, 44.6, 67); c.lineTo(43, 67.5); c.quadraticCurveTo(43.2, 64.5, 42, 63.5); c.quadraticCurveTo(40.4, 66, 38, 67.8);
    c.quadraticCurveTo(37, 66.2, 35.6, 66.4); c.bezierCurveTo(30, 65.6, 22.5, 69, 20.6, 76); c.bezierCurveTo(19, 83, 23, 88.5, 30, 89.5); c.bezierCurveTo(36, 90, 42, 88, 46, 89); c.lineTo(58, 90); c.closePath();
  };
  const hairShape = () => { c.beginPath(); c.moveTo(34.4, 66); c.bezierCurveTo(27, 65, 21.5, 69.5, 20, 76); c.bezierCurveTo(18.4, 83.5, 23, 89.4, 31, 90); c.bezierCurveTo(35, 90.2, 38.4, 88.6, 39.4, 86); c.bezierCurveTo(35, 84, 33.6, 79.6, 35.2, 76.4); c.bezierCurveTo(32.4, 73.4, 32.4, 69, 34.4, 66); c.closePath(); };
  const upper = (paint: () => void) => { c.save(); c.translate(104, 88); c.rotate(ang); c.translate(-104, -88); paint(); c.restore(); };
  const nod = (paint: () => void) => { c.save(); c.translate(55, 84); c.rotate(0.34 * rise); c.translate(-55, -84); paint(); c.restore(); };
  /* the arm: along his side when he lies, a prop behind him when he sits */
  const arm = (top: string, low: string, lineA: number) => {
    const [sx, sy] = rot(62, 80), hx = 116 + (71 - 116) * rise, hy = 86.5 + (88.6 - 86.5) * rise;
    const dx = hx - sx, dy = hy - sy, len = Math.hypot(dx, dy) || 1, bend = 2 + 4.5 * rise, ex = (sx + hx) / 2 - (dy / len) * bend, ey = (sy + hy) / 2 + (dx / len) * bend;
    const seg2 = (x0: number, y0: number, x1: number, y1: number, w: number, style: string) => { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.strokeStyle = style; c.lineWidth = w; c.stroke(); };
    const ink = rgba('20,18,14', Math.min(1, lineA + 0.25) * a), skin = rgba(mix(top, low, 0.32), a), lit = rgba(mix(top, '255,255,255', 0.12), 0.7 * a);
    seg2(sx + (ex - sx) * 0.3, sy + (ey - sy) * 0.3, ex, ey, 9.2, ink); seg2(ex, ey, hx, hy, 7.8, ink);
    c.beginPath(); c.ellipse(hx + 2.6, hy + 0.4, 5.2, 2.9, 0, 0, TAU); c.fillStyle = ink; c.fill();
    seg2(sx, sy, ex, ey, 7.6, skin); seg2(ex, ey, hx, hy, 6.2, skin);
    c.beginPath(); c.ellipse(hx + 2.6, hy + 0.4, 4.4, 2.1, 0, 0, TAU); c.fillStyle = skin; c.fill();
    /* the light along the top of it */
    const ox = (dy / len) * 2.2, oy = (-dx / len) * 2.2, up = oy < 0 ? 1 : -1;
    seg2(sx + ox * up, sy + oy * up, ex + ox * up, ey + oy * up, 1.3, lit);
  };
  /* his shadow: thin under him at rest, thrown long across the cloth when he sits up */
  c.beginPath(); c.ellipse(112 - 22 * kR, 92.5, 74 - 18 * kR, 2.6 + 1.4 * kR, 0, 0, TAU); c.fillStyle = rgba('0,0,0', (0.45 + 0.3 * kR) * a); c.fill();
  if (kR > 0.02) { c.save(); c.globalAlpha = 0.5 * kR; poly(c, [104, 92, 150, 92, 178 + 16 * kR, 97, 120, 97]); c.fillStyle = 'rgba(0,0,0,1)'; c.fill(); c.restore(); }
  const drawBody = (top: string, low: string, lineA: number, hair: string) => {
    const ink = rgba('20,18,14', lineA * a);
    legs(); c.fillStyle = fill(top, low, 62 - kb, 92); c.fill(); c.strokeStyle = rgba('20,18,14', lineA * 0.7 * a); c.lineWidth = 0.9; c.stroke();
    /* the knee, the shin, the line between the two legs, the ankle */
    c.beginPath(); c.moveTo(146, 80 - kb * 0.8); c.quadraticCurveTo(160, 82 - kb * 0.3, 176, 81); c.moveTo(118, 82 - kb * 0.5); c.quadraticCurveTo(132, 85 - kb, 146, 83 - kb * 0.8); c.moveTo(138, 77.5 - kb); c.quadraticCurveTo(142, 79.5 - kb, 146, 78 - kb); c.moveTo(176, 80); c.quadraticCurveTo(179, 84, 184, 84);
    c.strokeStyle = ink; c.lineWidth = 1; c.stroke();
    upper(() => {
      /* the bolster stays on the table; he leaves it */
      trunk(); c.fillStyle = fill(top, low, 64, 92); c.fill(); c.strokeStyle = rgba('20,18,14', lineA * 0.7 * a); c.lineWidth = 0.9; c.stroke();
      /* a few engraved lines: the chest, the ribs, the belly, the collarbone */
      c.beginPath(); c.moveTo(64, 71 - lift); c.quadraticCurveTo(72, 76 - lift, 81, 71.5 - lift); c.moveTo(76, 77); c.quadraticCurveTo(79, 82, 77, 87); c.moveTo(83, 76); c.quadraticCurveTo(86, 81, 84, 87); c.moveTo(90, 76); c.quadraticCurveTo(93, 81, 91, 87);
      c.moveTo(57, 79); c.quadraticCurveTo(61, 76, 66, 77.5); c.moveTo(98, 76.5); c.lineTo(99.5, 77.5);
      c.strokeStyle = ink; c.lineWidth = 1; c.stroke();
      nod(() => {
        headShape(); c.fillStyle = fill(top, low, 63, 91); c.fill(); c.strokeStyle = rgba('20,18,14', lineA * 0.8 * a); c.lineWidth = 0.9; c.stroke();
        hairShape(); c.fillStyle = rgba(hair, a); c.fill();
        /* the ear, the eye (shut until he is raised), the mouth, the jaw */
        c.beginPath(); c.ellipse(37.6, 79, 1.7, 2.5, 0.3, 0, TAU); c.fillStyle = rgba(mix(top, low, 0.5), a); c.fill(); c.strokeStyle = ink; c.lineWidth = 0.8; c.stroke();
        c.beginPath(); c.moveTo(38.2, 70.4); c.lineTo(40.6, 70.8); c.moveTo(45.5, 68.5); c.lineTo(44.6, 70.3);
        c.strokeStyle = ink; c.lineWidth = 0.9; c.stroke();
        if (kR > 0.5) { c.beginPath(); c.arc(39.4, 70.6, 0.95, 0, TAU); c.fillStyle = rgba('14,12,10', a * seg(kR, 0.5, 0.8)); c.fill(); }
      });
    });
    arm(top, low, lineA);
  };
  /* the bolster under his head */
  c.beginPath(); c.ellipse(34, 89.5, 17, 4.6, 0, 0, TAU); c.fillStyle = rgba('120,60,84', a); c.fill(); c.strokeStyle = rgba('40,18,28', a); c.lineWidth = 1; c.stroke();
  const cloth = (col: string) => {
    c.beginPath(); c.moveTo(95, 74.2); c.bezierCurveTo(106, 70.5, 116, 71.5, 124, 75 - kb * 0.5); c.lineTo(125, 91); c.lineTo(95, 91); c.closePath(); c.fillStyle = rgba(col, a); c.fill();
    c.beginPath(); c.moveTo(101, 74.5); c.lineTo(102, 90); c.moveTo(109, 73.5); c.lineTo(110, 90); c.moveTo(117, 74.5); c.lineTo(117.5, 90); c.strokeStyle = rgba('50,46,38', 0.6 * a); c.lineWidth = 1; c.stroke();
  };
  drawBody(flesh, shade, 0.55, mix('44,32,20', '92,60,30', kR));
  /* the loin cloth is his own and goes with him */
  cloth('160,152,130');
  /* stone: from the feet and from the head, inward to the chest. The fronts are broken edges, and cracks run ahead of nothing: they are in the stone, and show as it comes. */
  if (kS > 0.01) {
    const sp = smooth(clamp01(kS * 1.08)), xl = 12 + 94 * sp, xr = 194 - 88 * sp;
    const edge = (x: number, seed: number, i: number) => x + (hash(i * 3.7 + seed) - 0.5) * 9;
    const zig = (x: number, seed: number, close: number) => { c.moveTo(close, 40); for (let i = 0; i <= 8; i++) c.lineTo(edge(x, seed, i), 40 + i * 7.5); c.lineTo(close, 100); c.closePath(); };
    c.save();
    c.beginPath(); zig(xl, 1, 0); zig(xr, 9, 214); c.clip();
    drawBody('150,156,156', '52,58,62', 0.85, '70,74,76');
    cloth('112,116,116');
    /* the grain of it */
    legs(); c.save(); c.clip(); grain(c, a); c.restore();
    trunk(); c.save(); c.clip(); grain(c, a); c.restore();
    headShape(); c.save(); c.clip(); grain(c, a); c.restore();
    /* the cracks: one from the feet up the legs, one from the crown down the neck and chest, each with its branches */
    const cracks = [
      [182, 64, 179, 70, 182, 76, 173, 80, 161, 78, 150, 83, 138, 80, 126, 84, 114, 80, 105, 84],
      [173, 80, 169, 89], [150, 83, 146, 90], [126, 84, 121, 90], [161, 78, 157, 73],
      [21, 77, 28, 74, 33, 80, 40, 76, 47, 81, 56, 79, 64, 83, 74, 77, 84, 82, 93, 79, 104, 83],
      [33, 80, 31, 88], [64, 83, 61, 90], [74, 77, 77, 70], [84, 82, 86, 90], [47, 81, 50, 88],
    ];
    const run = (dx: number, style: string, w: number) => {
      c.beginPath();
      cracks.forEach((p) => { for (let i = 0; i < p.length; i += 2) { if (i) c.lineTo(p[i] + dx, p[i + 1]); else c.moveTo(p[i] + dx, p[i + 1]); } });
      c.strokeStyle = style; c.lineWidth = w; c.stroke();
    };
    run(0, rgba('4,4,6', a), 1.7); run(1, rgba('232,236,236', 0.5 * a), 0.8);
    c.restore();
    /* the edge where the stone is still climbing: a broken line of the poison's light, and chips coming off it */
    if (sp < 0.985) [[xl, 1, 1], [xr, 9, -1]].forEach(([x, seed, dir]) => {
      const k = 1 - sp;
      c.beginPath(); for (let i = 3; i <= 7; i++) { const ex = edge(x, seed, i), ey = 40 + i * 7.5; if (i === 3) c.moveTo(ex, ey); else c.lineTo(ex, ey); }
      c.strokeStyle = rgba(TYR_HI, a * Math.min(1, 0.4 + k)); c.lineWidth = 2; c.stroke();
      halo(c, x, 78, 16, TYR_HI, 0.4 * a * Math.min(1, k * 2));
      for (let i = 0; i < 5; i++) { const q = reduce ? 0.5 : (t * 0.9 + hash(i * 5.1 + seed)) % 1; c.fillStyle = rgba('214,218,216', a * (1 - q) * Math.min(1, k * 3)); c.fillRect(x + dir * (2 + hash(i * 2.3 + seed) * 8), 66 + hash(i * 7.9 + seed) * 16 + q * q * 12, 1.6, 1.6); }
    });
    /* the last crack: it opens across the chest once the two fronts have met */
    const cr = seg(kS, 0.72, 1);
    if (cr > 0) {
      const pts = [104, 73, 107, 77, 102, 80, 108, 83, 104, 87, 108, 91], n = Math.max(2, Math.round((pts.length / 2) * cr));
      c.beginPath(); for (let i = 0; i < n; i++) { if (i) c.lineTo(pts[i * 2], pts[i * 2 + 1]); else c.moveTo(pts[0], pts[1]); }
      c.strokeStyle = rgba('4,4,4', a); c.lineWidth = 2.6; c.stroke();
      c.translate(1.2, 0); c.strokeStyle = rgba('232,236,236', 0.55 * a); c.lineWidth = 0.9; c.stroke(); c.translate(-1.2, 0);
    }
  }
  /* raised: the breath shows, and the antidote's light is on him */
  if (kR > 0.02) {
    const [mx, my] = rot(50, 62);
    halo(c, mx - 6, my + 14, 46, VERD_HI, 0.2 * a * kR);
    if (!reduce || kR > 0.9) for (let i = 0; i < 3; i++) { const u = reduce ? 0.4 + i * 0.2 : (t * 0.35 + i * 0.33) % 1; c.beginPath(); c.arc(mx + 4 + u * 15, my + 4 + Math.sin(u * 5 + i) * 2.4 - u * 5, 2 + u * 3.4, 0, TAU); c.fillStyle = rgba(BONE, 0.22 * a * kR * (1 - u)); c.fill(); }
  }
  c.restore();
}
function grain(c: CanvasRenderingContext2D, a: number) {
  for (let i = 0; i < 190; i++) { c.fillStyle = rgba(hash(i * 3.1) > 0.5 ? '236,240,238' : '14,16,18', (0.18 + hash(i * 7.7) * 0.34) * a); c.fillRect(18 + hash(i * 1.37) * 172, 60 + hash(i * 2.11) * 32, 0.9 + hash(i) * 1.7, 0.9); }
  c.beginPath(); for (let i = 0; i < 30; i++) { const x = 20 + i * 5.8; c.moveTo(x, 62); c.lineTo(x - 5, 92); } c.strokeStyle = rgba('14,16,18', 0.22 * a); c.lineWidth = 0.7; c.stroke();
}

/* ------------------------------------------------------------------ */
/* the plate                                                           */
/* ------------------------------------------------------------------ */

if (cv && headEl) {
  live(cv, (c, f) => {
    const R = cv.getBoundingClientRect();
    const box = (el: Element | null): Box => { if (!el) return { x: 0, y: 0, w: 0, h: 0 }; const r = el.getBoundingClientRect(); return { x: r.left - R.left, y: r.top - R.top, w: r.width, h: r.height }; };
    const H = box(headEl), GL = box(glassL), GR = box(glassR), BED = box(bedEl);
    if (H.w < 40) return;
    const stoneOn = !!patient?.classList.contains('stone'), risenOn = !!patient?.classList.contains('risen'), used = stoneOn || risenOn;
    S.kL = ease(S.kL, stoneOn ? 1 : 0, f.dt, stoneOn ? 0.75 : 2.4);
    S.kR = ease(S.kR, risenOn ? 1 : 0, f.dt, risenOn ? 0.95 : 2.4);
    S.motion = ease(S.motion, used ? 0 : 1, f.dt, used ? 1.5 : 1.2);
    tickSnakes(S.clocks, f.dt, S.motion);
    S.time += f.dt;
    const t = S.time, kL = S.kL, kR = S.kR;
    /* the flare: it leaps as the vial is given and settles a little under its peak; the other side sinks */
    const burst = (k: number) => 0.75 * k + 1.1 * k * (1 - k) * 4 * 0.25;
    const lightL = clamp01(1 - 0.5 * kR) + burst(kL), lightR = clamp01(1 - 0.5 * kL) + burst(kR);

    const u = Math.min(H.h * 0.262, H.w * 0.215), cx = H.x + H.w / 2, cy = H.y + H.h * 0.375;
    const cutY = cy + CUT_Y * u, slabY = cutY - 0.1 * u, slabB = slabY + 0.5 * u, groundY = H.y + H.h * 0.955;
    const eyes = smooth(seg(f.p, 0.0, 0.34)), face = smooth(seg(f.p, 0.26, 0.8)), hair = smooth(seg(f.p, 0.4, 1));
    const rest = smooth(seg(f.p, 0.15, 0.7));

    /* far: the rock, the niche, the slab, the ground; it slides a little against the head */
    c.save(); c.globalAlpha = rest; c.translate(0, f.par * 7);
    cache(c, 'gorgon-stone', [H.w, H.h, u].map((v) => Math.round(v)).join('x'), [H.x - 24, H.y - 30, H.w + 48, H.h + 40], (c2) => stone(c2, H, cx, cy, u, slabY, slabB));
    c.restore();
    /* the two lights on the stone: each reveal and each half of the slab answers its own side */
    c.globalCompositeOperation = 'lighter';
    halo(c, cx - 2.0 * u, cy + 0.2 * u, 2.3 * u, TYR, 0.3 * rest * lightL * face); halo(c, cx + 2.0 * u, cy + 0.2 * u, 2.3 * u, VERD, 0.22 * rest * lightR * face);
    if (kL > 0.01) halo(c, cx - 1.2 * u, cy, 3.2 * u, TYR_HI, 0.2 * kL);
    if (kR > 0.01) halo(c, cx + 1.2 * u, cy, 3.2 * u, VERD_HI, 0.18 * kR);
    c.globalCompositeOperation = 'source-over';

    /* the blood on the slab: a sheet from the cut down the front face to the lip */
    const drip = [cx - 0.08 * u, cx + 0.14 * u, cx - 0.25 * u];
    if (face > 0.02) {
      c.beginPath(); c.ellipse(cx, cutY + 0.07 * u, 0.31 * u, 0.06 * u, 0, 0, TAU); c.fillStyle = rgba('62,10,30', 0.9 * face); c.fill();
      drip.forEach((x, i) => {
        const x0 = cx + (x - cx) * 0.7, w0 = (0.075 - i * 0.012) * u;
        c.beginPath(); c.moveTo(x0 - w0, cutY + 0.07 * u); c.bezierCurveTo(x0 - w0, cutY + 0.3 * u, x - w0 * 0.5, slabB - 0.2 * u, x - w0 * 0.42, slabB);
        c.quadraticCurveTo(x, slabB + 0.05 * u, x + w0 * 0.42, slabB); c.bezierCurveTo(x + w0 * 0.5, slabB - 0.2 * u, x0 + w0, cutY + 0.3 * u, x0 + w0, cutY + 0.07 * u); c.closePath();
        c.fillStyle = rgba(mix(BLOOD, '40,6,20', 0.35), 0.95 * face); c.fill();
        c.beginPath(); c.moveTo(x0 - w0 * 0.45, cutY + 0.14 * u); c.quadraticCurveTo(x0 - w0 * 0.4, cutY + 0.3 * u, x - w0 * 0.12, slabB - 0.08 * u); c.strokeStyle = rgba('255,214,230', 0.5 * face); c.lineWidth = Math.max(1, 0.016 * u); c.lineCap = 'round'; c.stroke();
      });
    }

    /* the drops, and the snakes of Libya where they land */
    const spots = [drip[0], drip[1], drip[2], drip[0], drip[1]];
    const period = 2.3, fallH = groundY - slabB;
    if (reduce) S.grown = S.grown.map(() => 1);
    else if (face > 0.9) { const n = Math.floor(t / period); if (n !== S.lastDrop) { if (S.lastDrop >= 0) { const k = S.lastDrop % 5; S.grown[k] = Math.min(1, S.grown[k] + 0.5); } S.lastDrop = n; } }
    const lairs: [number, number, number][] = [[drip[0] - 0.24 * u, 0.9, -1], [drip[1] + 0.26 * u, 1.0, 1], [drip[2] - 0.3 * u, 0.8, -1], [drip[0] + 0.1 * u, 0.7, 1], [drip[1] + 0.62 * u, 0.85, 1]];
    lairs.forEach(([x, sz, dir], i) => {
      const gr = S.grown[i] * hair;
      /* the stain where the drops have fallen */
      c.beginPath(); c.ellipse(spots[i], groundY + 2, 0.13 * u * (0.5 + 0.5 * S.grown[i]), 0.028 * u, 0, 0, TAU); c.fillStyle = rgba('70,12,34', 0.75 * face); c.fill();
      if (gr <= 0.03) return;
      const len = 0.62 * u * sz * gr, tt = (S.clocks[i] ?? 0) * 3;
      const [xs, ys] = writhe(spots[i] + (x - spots[i]) * 0.25, groundY + 3, -Math.PI / 2 + dir * 0.5, len, 16, { curl: dir * 0.9, wave: 1.3, freq: 2.4, t: tt, phase: i * 1.9, sway: 0.2 });
      c.beginPath(); c.ellipse(xs[0] + 0.08 * u * dir, groundY + 4, 0.16 * u * gr, 0.03 * u, 0, 0, TAU); c.fillStyle = rgba('0,0,0', 0.5); c.fill();
      serpent(c, xs, ys, { r: Math.max(2.1, 0.034 * u * sz), a: 1, seed: i * 13, body: '26,62,52', back: mix(VERD, i % 2 ? VERD_HI : TYR_HI, 0.45), flick: Math.pow(Math.max(0, Math.sin(tt * 1.6 + i)), 8) });
    });
    if (face > 0.9) for (let i = 0; i < 3; i++) {
      const ph = reduce ? 0.3 + i * 0.22 : ((t + i * period * 0.37) % period) / period, x = drip[i];
      /* it gathers on the lip, hangs, falls faster and faster, and lands */
      const hang = seg(ph, 0, 0.42), fall = seg(ph, 0.42, 0.9), y = slabB + 0.02 * u + hang * 0.05 * u + fall * fall * (fallH - 0.05 * u), r = Math.max(1.8, 0.03 * u) * (0.5 + 0.5 * hang);
      if (ph < 0.9) {
        c.beginPath(); c.moveTo(x, y - r * (2 + 2.4 * fall)); c.bezierCurveTo(x + r * 0.9, y - r * 0.6, x + r, y + r * 0.9, x, y + r); c.bezierCurveTo(x - r, y + r * 0.9, x - r * 0.9, y - r * 0.6, x, y - r * (2 + 2.4 * fall)); c.closePath();
        c.fillStyle = rgba(BLOOD, 1); c.fill();
        c.beginPath(); c.arc(x - r * 0.3, y + r * 0.1, rpos(r * 0.28), 0, TAU); c.fillStyle = rgba('255,214,230', 0.9); c.fill();
      } else {
        const sp = seg(ph, 0.9, 1);
        c.beginPath(); c.ellipse(x, groundY + 2, 0.05 * u + sp * 0.16 * u, (0.012 + sp * 0.03) * u, 0, 0, TAU); c.strokeStyle = rgba(TYR_HI, 0.8 * (1 - sp)); c.lineWidth = 1.3; c.stroke();
        for (let k = -1; k <= 1; k += 2) { c.beginPath(); c.arc(x + k * sp * 0.12 * u, groundY - Math.sin(sp * Math.PI) * 0.1 * u, rpos(1.4), 0, TAU); c.fillStyle = rgba(BLOOD, 1 - sp); c.fill(); }
      }
    }

    /* the head */
    gorgonHead(c, cx, cy, u, { eyes, face, hair, lightL, lightR, clocks: S.clocks, stone: 0, px: 1 / u });

    /* near: the two vessels out of the cut, over the slab's edge and down to the vials */
    const rail = (i: number, G: Box) => {
      const x0 = cx + VESSEL[i][0] * u, y0 = cy + VESSEL[i][1] * u, s = i ? 1 : -1;
      const k = Math.min(G.w / 72, G.h / 112), x1 = G.x + G.w / 2, y1 = G.y + (G.h - 112 * k) / 2 + 9 * k;
      const far = Math.abs(x1 - x0);
      return line().M(x0, y0).C(x0 + s * 0.1 * u, y0 + 0.5 * u, x0 + s * far * 0.45, slabB - 0.1 * u, x0 + s * far * 0.62, slabB + (groundY - slabB) * 0.5, 20)
        .C(x0 + s * far * 0.82, groundY + 0.05 * u, x1, y1 - Math.max(34, (y1 - groundY) * 0.7), x1, y1, 22);
    };
    const tw = Math.max(5, 0.078 * u), va = face;
    if (GL.w > 8) vessel(c, rail(0, GL), tw, false, va, t, kL);
    if (GR.w > 8) vessel(c, rail(1, GR), tw, true, va, t + 1.3, kR);
    vial(c, GL, false, 0.82 - 0.56 * smooth(kL), rest, 0.8 + 0.5 * kL + 0.2 * Math.sin(t * 1.1));
    vial(c, GR, true, 0.82 - 0.56 * smooth(kR), rest, 0.8 + 0.5 * kR + 0.2 * Math.sin(t * 1.1 + 2));
    patientScene(c, BED, kL, kR, rest, t);
  }, { from: 0.98, to: 0.3, speed: 0.55, margin: '25% 0px 25% 0px' });
}
