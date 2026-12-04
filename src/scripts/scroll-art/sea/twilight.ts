/**
 * The twilight zone.
 *
 * The migration: a scattering layer of lanternfish (the blunt head, the
 * great eye, the rows of photophores along the belly), krill (the long
 * feelers, the feeding basket, the beating swimmerets, a lamp under each
 * eye) and small squid (mantle first, fins at the tail end, lights on the
 * arm tips). It comes up past the reader as its paragraph arrives and
 * goes down again before the next. Far animals are dimmer and bluer.
 *
 * The swappers: hatchetfish (Argyropelecus). A body as deep as a hatchet
 * blade and thin as one, tube eyes that look straight up, an upturned
 * mouth, a comb of lamps along the keel, and flanks that are mirrors. Each
 * turns on its own axis; face on, its flank hands back lines of the page
 * with a few of them moved.
 *
 * The last of the sun: the glow overhead closes, and a siphonophore, one
 * long chain of bells and curtains of stinging thread, draws itself across
 * the dark as the first light made down here.
 */
import { TAU, clamp01, hash, lerp, line, memo, seg, smooth, stroke } from '../kit';
import { BIO, boxOf, col, curve, glow, hull, lin, mark, markEl, plate, poly, reach, seen, spine, spot, thin, topOf } from './stage';
import type { Pt, Stage } from './stage';
import { bump } from './mount';
import type { Part } from './mount';

function lamp(c: CanvasRenderingContext2D, x: number, y: number, r: number, a: number, rgb = BIO) {
  if (a <= 0.02) return;
  const spr = memo('sea-lamp-' + rgb, () => {
    const s = document.createElement('canvas'); s.width = s.height = 48;
    const k = s.getContext('2d');
    if (k) { const g = k.createRadialGradient(24, 24, 0, 24, 24, 24); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.18, col(rgb, 0.95)); g.addColorStop(0.5, col(rgb, 0.22)); g.addColorStop(1, col(rgb, 0)); k.fillStyle = g; k.fillRect(0, 0, 48, 48); }
    return s;
  });
  const o = c.globalAlpha; c.globalAlpha = o * clamp01(a); c.drawImage(spr, x - r * 3.4, y - r * 3.4, r * 6.8, r * 6.8); c.globalAlpha = o;
}
export { lamp };

/* ---- the three migrants, each looking left with its snout at the origin --- */

function lanternfish(c: CanvasRenderingContext2D, L: number, t: number, k: number, near: number) {
  const at = spine(L, (s) => 0.035 * s * s * Math.sin(t * 5 + k - s * 3.2));
  const body = hull(at, [[0, -0.005], [0.04, -0.078], [0.13, -0.118], [0.3, -0.128], [0.55, -0.096], [0.8, -0.05], [1, -0.034]], [[0.005, 0.03], [0.05, 0.078], [0.15, 0.108], [0.32, 0.116], [0.55, 0.086], [0.8, 0.046], [1, 0.034]]);
  const fin = (q: [number, number][]) => poly(q.map(([s, v]) => at(s, v)));
  c.fillStyle = col('96,150,170', 0.34 * near);
  c.fill(fin([[1, -0.03], [1.17, -0.14], [1.1, 0], [1.17, 0.14], [1, 0.03]])); c.fill(fin([[0.4, -0.11], [0.47, -0.2], [0.58, -0.09]])); c.fill(fin([[0.56, 0.08], [0.62, 0.16], [0.76, 0.05]]));
  const a0 = at(0.3, -0.13), a1 = at(0.3, 0.12);
  c.fillStyle = lin(c, a0[0], a0[1], a1[0], a1[1], [[0, col('8,26,38', 0.92)], [0.5, col('58,104,124', 0.9 * near + 0.3 * (1 - near))], [1, col('150,196,206', 0.9 * near)]]);
  c.fill(body); c.strokeStyle = col('190,226,234', 0.5 * near); c.lineWidth = 0.9; c.stroke(body);
  /* the mouth, cut back past the eye; the great eye */
  const m0 = at(0, 0.02), m1 = at(0.19, 0.05); c.strokeStyle = col('4,18,26', 0.8); c.lineWidth = 1; c.beginPath(); c.moveTo(m0[0], m0[1]); c.lineTo(m1[0], m1[1]); c.stroke();
  const e = at(0.105, -0.028), er = 0.048 * L;
  c.fillStyle = col('214,236,240', 0.95 * near); c.beginPath(); c.arc(e[0], e[1], er, 0, TAU); c.fill();
  c.fillStyle = 'rgb(3,10,16)'; c.beginPath(); c.arc(e[0], e[1], er * 0.62, 0, TAU); c.fill();
  c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.arc(e[0] - er * 0.25, e[1] - er * 0.25, er * 0.17, 0, TAU); c.fill();
  /* the photophores: the row along the belly, three on the flank, one before the eye */
  const tw = 0.75 + 0.25 * Math.sin(t * 2 + k);
  for (let i = 0; i < 12; i++) { const s = 0.13 + i * 0.066, q = at(s, lerp(0.092, 0.03, i / 11)); lamp(c, q[0], q[1], L * 0.011, tw); }
  for (const [s, v] of [[0.3, 0.04], [0.46, 0.03], [0.62, 0.02], [0.045, -0.03]]) { const q = at(s, v); lamp(c, q[0], q[1], L * 0.011, tw * 0.9); }
}

function krill(c: CanvasRenderingContext2D, L: number, t: number, k: number, near: number) {
  const at = spine(L, (s) => 0.1 * s * s + 0.012 * Math.sin(t * 6 + k) * s);
  const ink = col('255,214,200', 0.75 * near);
  c.strokeStyle = ink; c.lineWidth = 0.9; c.lineCap = 'round'; c.lineJoin = 'round';
  /* the feelers, two long and two short */
  c.beginPath();
  for (const [dx, dy] of [[-0.62, -0.1], [-0.56, 0.04], [-0.22, -0.06], [-0.2, 0.03]]) { const o = at(0.02, -0.02); c.moveTo(o[0], o[1]); c.quadraticCurveTo(o[0] + dx * L * 0.5, o[1] + dy * L * 0.2, o[0] + dx * L, o[1] + (dy + 0.02 * Math.sin(t * 3 + k + dx * 9)) * L); }
  c.stroke();
  /* the carapace and the six rings of the tail, clear as glass */
  const body = hull(at, [[0, -0.01], [0.06, -0.075], [0.2, -0.09], [0.36, -0.08], [0.6, -0.06], [0.84, -0.04], [1, -0.02]], [[0.02, 0.03], [0.1, 0.06], [0.3, 0.065], [0.5, 0.05], [0.8, 0.03], [1, 0.012]]);
  c.fillStyle = col('255,200,180', 0.2 * near); c.fill(body); c.stroke(body);
  c.beginPath();
  for (let i = 0; i < 6; i++) { const s = 0.38 + i * 0.1, p = at(s, -0.075 + i * 0.008), q = at(s + 0.01, 0.055 - i * 0.007); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); }
  /* the tail fan */
  const tl = at(1, 0); c.moveTo(tl[0], tl[1]); c.lineTo(...at(1.12, -0.05)); c.moveTo(tl[0], tl[1]); c.lineTo(...at(1.13, 0.01)); c.moveTo(tl[0], tl[1]); c.lineTo(...at(1.1, 0.06));
  /* the feeding basket under the thorax, and the swimmerets beating in turn */
  for (let i = 0; i < 6; i++) { const p = at(0.08 + i * 0.045, 0.06), q = at(0.02 + i * 0.05, 0.2 - i * 0.012); c.moveTo(p[0], p[1]); c.quadraticCurveTo(p[0] - L * 0.02, q[1], q[0], q[1]); }
  for (let i = 0; i < 5; i++) { const s = 0.42 + i * 0.1, p = at(s, 0.05 - i * 0.006), sw = Math.sin(t * 9 + k - i * 1.1) * 0.05; c.moveTo(p[0], p[1]); c.lineTo(...at(s + 0.04 + sw, 0.14 - i * 0.008)); }
  c.stroke();
  /* a red gut through the glass, the black eye, the lamps */
  c.strokeStyle = col('255,120,70', 0.6 * near); c.lineWidth = 1.4; c.beginPath(); c.moveTo(...at(0.12, -0.02)); c.lineTo(...at(0.34, -0.03)); c.stroke();
  const e = at(0.035, -0.03); c.fillStyle = 'rgb(4,8,12)'; c.beginPath(); c.arc(e[0], e[1], L * 0.036, 0, TAU); c.fill();
  c.strokeStyle = ink; c.lineWidth = 0.8; c.stroke();
  const tw = 0.7 + 0.3 * Math.sin(t * 2.4 + k);
  lamp(c, ...at(0.05, 0.02), L * 0.014, tw);
  for (let i = 0; i < 4; i++) lamp(c, ...at(0.44 + i * 0.1, 0.035 - i * 0.004), L * 0.012, tw * 0.9);
}

function squid(c: CanvasRenderingContext2D, L: number, t: number, k: number, near: number) {
  /* it swims mantle first, so the pointed end with its fins leads and the arms trail */
  const pulse = 1 + 0.06 * Math.sin(t * 3 + k);
  const man = curve([[0, 0], [0.1 * L, -0.085 * L * pulse], [0.32 * L, -0.11 * L * pulse], [0.56 * L, -0.085 * L], [0.6 * L, 0], [0.56 * L, 0.085 * L], [0.32 * L, 0.11 * L * pulse], [0.1 * L, 0.085 * L * pulse]]);
  c.fillStyle = col('210,120,112', 0.34 * near);
  c.fill(poly([[0.02 * L, 0], [0.12 * L, -0.19 * L], [0.27 * L, -0.1 * L]])); c.fill(poly([[0.02 * L, 0], [0.12 * L, 0.19 * L], [0.27 * L, 0.1 * L]]));
  c.fillStyle = lin(c, 0, -0.11 * L, 0, 0.11 * L, [[0, col('120,56,60', 0.75 * near)], [1, col('236,170,150', 0.7 * near)]]); c.fill(man);
  c.strokeStyle = col('255,220,206', 0.6 * near); c.lineWidth = 0.9; c.stroke(man);
  /* the head and its eye, then eight arms and two long tentacles with clubs */
  c.fillStyle = col('186,104,100', 0.7 * near); c.beginPath(); c.ellipse(0.66 * L, 0, 0.08 * L, 0.07 * L, 0, 0, TAU); c.fill();
  c.fillStyle = col('226,240,244', 0.95 * near); c.beginPath(); c.arc(0.66 * L, 0.02 * L, 0.04 * L, 0, TAU); c.fill();
  c.fillStyle = 'rgb(4,8,12)'; c.beginPath(); c.arc(0.665 * L, 0.02 * L, 0.024 * L, 0, TAU); c.fill();
  c.lineCap = 'round';
  for (let i = 0; i < 10; i++) {
    const long = i === 4 || i === 5, v = (i - 4.5) / 4.5, len = (long ? 0.62 : 0.3 + 0.06 * hash(i + k)) * L;
    const y0 = v * 0.045 * L, w = Math.sin(t * 2.6 + k + i) * 0.04 * L;
    const ex = 0.72 * L + len, ey = y0 + v * 0.1 * L + w;
    c.strokeStyle = col('236,170,150', 0.7 * near); c.lineWidth = long ? 0.8 : 1.5;
    c.beginPath(); c.moveTo(0.72 * L, y0); c.quadraticCurveTo(0.72 * L + len * 0.5, y0 + v * 0.14 * L - w, ex, ey); c.stroke();
    if (long) { c.lineWidth = 2.2; c.beginPath(); c.moveTo(ex - 0.06 * L, ey - (ey - y0) * 0.06); c.lineTo(ex, ey); c.stroke(); }
    if (i === 3 || i === 6) lamp(c, ex, ey, L * 0.02, 0.9);
  }
  const tw = 0.7 + 0.3 * Math.sin(t * 1.8 + k);
  for (let i = 0; i < 9; i++) lamp(c, (0.12 + hash(i * 3 + k) * 0.42) * L, (0.02 + hash(i * 7 + k) * 0.07) * L, L * 0.009, tw * 0.8);
  lamp(c, 0.66 * L, 0.06 * L, L * 0.012, tw);
}

function migration(S: Stage) {
  const y0 = topOf(S, 'migrate');
  if (y0 < -S.H * 2.2 || y0 > S.H * 1.5) return;
  const { c, W, H, t } = S;
  const rise = smooth(reach(S, 'migrate', 1.15, 0.5)), sink = smooth(reach(S, 'feed', 0.62, 0.12));
  if (rise <= 0.005 || sink >= 0.995) return;
  const cy = lerp(H * 1.45, H * 0.44, rise) + sink * H * 1.15, thick = H * 0.62;
  /* heads up on the way up, heads down on the way back */
  const pitch = lerp(-1.15, 1.05, smooth(seg(sink, 0.02, 0.3)));
  const strength = S.phone ? 0.6 : 1;
  /* the far ones: short strokes with a light at the belly */
  const nf = S.phone ? 50 : 130;
  c.lineCap = 'round';
  for (let i = 0; i < nf; i++) {
    const x = hash(i * 1.37) * (W + 60) - 30 + Math.sin(t * 0.5 + i) * 6, y = cy + (hash(i * 4.9) + hash(i * 2.3) - 1) * thick * 0.72 + Math.sin(t * 0.7 + i * 1.3) * 5;
    if (y < -20 || y > H + 20) continue;
    const l = 5 + hash(i * 6.1) * 9, an = pitch + (hash(i * 8.7) - 0.5) * 0.5;
    const th = thin(S, x);
    c.strokeStyle = col('92,150,176', 0.4 * strength * th); c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(x - Math.cos(an) * l, y - Math.sin(an) * l * -1); c.lineTo(x + Math.cos(an) * l, y + Math.sin(an) * l * -1); c.stroke();
    if (i % 2) lamp(c, x, y + 2, 1.1, 0.5 * strength * th * (0.6 + 0.4 * Math.sin(t * 2 + i)));
  }
  /* the near ones, drawn whole */
  const nn = S.phone ? 10 : 24;
  for (let i = 0; i < nn; i++) {
    const kind = i % 5 === 3 ? 2 : i % 5 === 1 || i % 5 === 4 ? 1 : 0;
    const depthK = hash(i * 9.9), near = 0.55 + 0.45 * depthK;
    const x = ((i + 0.5) / nn + (hash(i * 3.3) - 0.5) * 0.06) * W + Math.sin(t * 0.4 + i * 2.1) * 12;
    const y = cy + (hash(i * 5.7) - 0.5) * thick + Math.sin(t * 0.6 + i) * 8;
    if (y < -90 || y > H + 90) continue;
    const L = (kind === 1 ? 62 : kind === 2 ? 112 : 112) * (0.62 + 0.6 * depthK) * (S.phone ? 0.62 : 1);
    const left = i % 2 ? 1 : -1;
    c.save(); c.translate(x, y); c.globalAlpha = strength * thin(S, x) * (0.55 + 0.45 * depthK);
    /* the animal looks along -x: turn that to up, or down, and lean it a little */
    c.scale(left, 1); c.rotate(Math.PI / 2 * (pitch > 0 ? -1 : 1) * Math.min(1, Math.abs(pitch) * 0.86) + (hash(i * 7.3) - 0.5) * 0.5);
    if (kind === 0) lanternfish(c, L, t, i, near); else if (kind === 1) krill(c, L, t, i, near); else { c.rotate(0); squid(c, L, t, i, near); }
    c.restore();
  }
}

/* ---- the hatchetfish ---------------------------------------------------- */

const HATCHET: Pt[] = [[0.02, -0.1], [0.07, -0.2], [0.17, -0.27], [0.3, -0.33], [0.4, -0.37], [0.5, -0.3], [0.6, -0.17], [0.72, -0.075], [0.85, -0.05], [0.85, 0.045], [0.72, 0.06], [0.64, 0.1], [0.6, 0.24], [0.5, 0.34], [0.36, 0.37], [0.2, 0.31], [0.08, 0.17], [0.0, 0.03]];

function hatchet(S: Stage, x: number, y: number, L: number, k: number, a: number) {
  const { c, t } = S;
  /* it turns on its own upright axis: edge on it is a blade, face on a mirror */
  const th = S.still ? [0.3, 1.25, 0.75][k % 3] : t * (0.34 + k * 0.05) + k * 2.1, face = Math.cos(th), sx = Math.max(0.07, Math.abs(face));
  const lit = Math.pow(Math.abs(face), 3);
  c.save(); c.translate(x, y + Math.sin(t * 0.8 + k) * 5); c.globalAlpha = a; c.scale((face >= 0 ? 1 : -1) * sx, 1);
  const body = curve(HATCHET.map(([px, py]) => [(px - 0.45) * L, py * L] as Pt), true, 0.12);
  const tail = poly([[0.4 * L, -0.05 * L], [0.56 * L, -0.18 * L], [0.5 * L, 0], [0.56 * L, 0.17 * L], [0.4 * L, 0.045 * L]]);
  c.fillStyle = col('120,170,186', 0.4); c.fill(tail);
  /* the mirror: dark along the back, bright below, brightest when it faces the reader */
  c.fillStyle = lin(c, 0, -0.36 * L, 0, 0.36 * L, [[0, col('10,34,46', 0.95)], [0.3, col('70,112,128', 0.9)], [0.55, `rgba(${lerp(120, 226, lit) | 0},${lerp(160, 240, lit) | 0},${lerp(172, 246, lit) | 0},.95)`], [1, `rgba(${lerp(90, 190, lit) | 0},${lerp(130, 222, lit) | 0},${lerp(146, 232, lit) | 0},.95)`]]);
  c.fill(body);
  c.save(); c.clip(body);
  /* what it hands back: the lines of the page, reversed, and a few of them moved */
  const px = S.ptr[0] > 0 ? clamp01(S.ptr[0] / S.W) : 0.5 + 0.3 * Math.sin(t * 0.3 + k), py = S.ptr[1] > 0 ? clamp01(S.ptr[1] / S.H) : 0.5 + 0.3 * Math.cos(t * 0.23 + k);
  c.fillStyle = col('8,34,48', 0.42 * lit);
  for (let i = 0; i < 9; i++) {
    const edited = (i * 7 + k * 3) % 4 === 0, yy = (-0.18 + i * 0.055) * L, w = (0.3 + hash(i + k * 5) * 0.22) * L;
    c.fillRect((-0.36 + (edited ? 0.09 : 0) + hash(i * 3 + k) * 0.03) * L, yy + (edited ? 0.012 * L : 0), w, 0.02 * L);
  }
  glow(c, (0.3 - px * 0.6) * L, (-0.2 + py * 0.45) * L, 0.2 * L, '255,255,255', 0.85 * lit);
  c.strokeStyle = col('255,255,255', 0.5 * lit); c.lineWidth = L * 0.03; c.beginPath(); c.moveTo(-0.3 * L, 0.3 * L); c.lineTo(-0.02 * L, -0.34 * L); c.stroke();
  c.restore();
  c.strokeStyle = col('214,238,244', 0.7); c.lineWidth = 1.1; c.stroke(body);
  /* the dorsal blade and the fin behind it */
  c.strokeStyle = col('190,226,234', 0.5); c.lineWidth = 0.8; c.beginPath();
  for (let i = 0; i < 7; i++) { c.moveTo((-0.1 + i * 0.03) * L, -0.34 * L); c.lineTo((-0.06 + i * 0.045) * L, -0.43 * L + i * 0.012 * L); }
  c.stroke();
  /* the upturned mouth and the tube eye, lens uppermost */
  c.strokeStyle = col('4,18,26', 0.85); c.lineWidth = 1.3; c.beginPath(); c.moveTo(-0.43 * L, -0.1 * L); c.quadraticCurveTo(-0.36 * L, -0.05 * L, -0.37 * L, 0.06 * L); c.stroke();
  const ex = -0.3 * L, ey = -0.13 * L, er = 0.058 * L;
  c.fillStyle = 'rgb(4,12,18)'; c.beginPath(); c.roundRect(ex - er, ey - er * 0.9, er * 2, er * 2.3, er * 0.6); c.fill();
  c.fillStyle = col('206,236,244', 0.95); c.beginPath(); c.ellipse(ex, ey - er * 0.6, er * 0.84, er * 0.4, 0, 0, TAU); c.fill();
  c.fillStyle = 'rgb(4,12,18)'; c.beginPath(); c.ellipse(ex, ey - er * 0.6, er * 0.4, er * 0.19, 0, 0, TAU); c.fill();
  /* the comb of lamps along the keel, each pointing down, and the few before the tail */
  const tw = 0.7 + 0.3 * Math.sin(t * 1.6 + k);
  for (let i = 0; i < 11; i++) {
    const f = i / 10, lx = lerp(-0.34, 0.07, f) * L, ly = lerp(0.2, 0.345, Math.sin(f * Math.PI * 0.62)) * L;
    c.fillStyle = col('8,26,36', 0.8); c.fillRect(lx - L * 0.013, ly - L * 0.055, L * 0.026, L * 0.05);
    c.fillStyle = col('170,226,255', 0.95 * tw); c.fillRect(lx - L * 0.011, ly - L * 0.012, L * 0.022, L * 0.03);
    lamp(c, lx, ly + L * 0.02, L * 0.012, tw * 0.8);
  }
  for (let i = 0; i < 4; i++) lamp(c, (0.18 + i * 0.045) * L, (0.12 - i * 0.018) * L, L * 0.012, tw * 0.8);
  c.restore();
  /* the light going down from the keel: it is how the fish hides its own shadow */
  glow(c, x, y + L * 0.5, L * 0.5, BIO, 0.1 * a);
}

function swappers(S: Stage) {
  const p = smooth(reach(S, 'swap', 0.98, 0.55));
  const b = spot(S, 'p-swap', 'swap', 1, 460, -20);
  if (!seen(S, b) || p <= 0.01) return;
  const L = Math.min(b.w * (S.phone ? 0.34 : 0.4), b.h * 0.42);
  hatchet(S, b.x + b.w * 0.34, b.y + b.h * 0.3, L * 0.72, 1, p * 0.85);
  hatchet(S, b.x + b.w * 0.72, b.y + b.h * 0.36, L * 0.56, 2, p * 0.7);
  hatchet(S, b.x + b.w * 0.52, b.y + b.h * 0.68, L, 0, p);
}

/* ---- the last of the sun ------------------------------------------------ */

function lastSun(S: Stage) {
  const b = boxOf(S, 'bump-sun');
  if (!seen(S, b, 0.3)) return;
  const { c, W, H, t } = S, p = bump('last-of-the-sun');
  /* the glow overhead closes like an eye */
  const open = 1 - smooth(seg(p, 0.05, 0.6));
  if (open > 0.01) {
    c.save(); c.translate(W / 2, 0); c.scale(1, 0.5 * open + 0.02);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, W * 0.6);
    g.addColorStop(0, col('120,190,214', 0.4 * open)); g.addColorStop(0.5, col('80,150,180', 0.14 * open)); g.addColorStop(1, col('80,150,180', 0));
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, W * 0.6, 0, TAU); c.fill(); c.restore();
  }
  /* the siphonophore: the stem, the swimming bells at its head, the curtains hanging from it */
  const q = smooth(seg(p, 0.25, 0.92));
  if (q <= 0.01) return;
  const oy = b.y + b.h * 0.88 - H * 0.6;
  const stem = line().M(W * 0.07, oy + H * 0.36).C(W * 0.3, oy + H * 0.16, W * 0.42, oy + H * 0.62, W * 0.62, oy + H * 0.5).C(W * 0.76, oy + H * 0.42, W * 0.86, oy + H * 0.56, W * 0.95, oy + H * 0.7);
  c.lineCap = 'round';
  const n = S.phone ? 26 : 46;
  for (let i = 0; i < n; i++) {
    const f = i / (n - 1);
    if (f > q) break;
    const [x, y, an] = stem.at(f), wob = Math.sin(t * 0.9 + i * 0.7);
    const fade = clamp01((q - f) * 8);
    if (f < 0.24) {
      /* the bells, in two ranks either side of the stem, each pumping */
      for (const sd of [-1, 1]) {
        const bx = x + Math.cos(an + sd * 1.3) * 13, by = y + Math.sin(an + sd * 1.3) * 13, pu = 1 + 0.12 * Math.sin(t * 3 + i + sd);
        c.save(); c.translate(bx, by); c.rotate(an + sd * 0.9);
        c.fillStyle = col(BIO, 0.12 * fade); c.strokeStyle = col('200,236,255', 0.7 * fade); c.lineWidth = 1;
        c.beginPath(); c.ellipse(0, 0, 13 * pu, 9 / pu, 0, 0, TAU); c.fill(); c.stroke();
        c.beginPath(); c.ellipse(2, 0, 6.5 * pu, 4.2 / pu, 0, 0, TAU); c.stroke();
        c.restore();
      }
    } else {
      /* a curtain: one long thread with side threads, each ending in a small lure */
      const len = (60 + hash(i * 3.1) * 90) * (S.phone ? 0.7 : 1);
      c.strokeStyle = col('150,214,255', 0.55 * fade); c.lineWidth = 0.9; c.beginPath(); c.moveTo(x, y);
      const ex = x + wob * 12 + (hash(i) - 0.5) * 20, ey = y + len;
      c.quadraticCurveTo(x - wob * 8, y + len * 0.5, ex, ey); c.stroke();
      c.beginPath();
      for (let j = 1; j < 6; j++) { const g = j / 6, tx = lerp(x, ex, g) - wob * 6 * Math.sin(g * 3), ty = y + len * g; c.moveTo(tx, ty); c.lineTo(tx + (j % 2 ? 7 : -7), ty + 9); }
      c.stroke();
      if (i % 3 === 0) lamp(c, ex, ey, 2, 0.9 * fade, '255,150,110');
      /* the feeding polyp and its bract at the stem */
      c.fillStyle = col('200,236,255', 0.5 * fade); c.beginPath(); c.ellipse(x, y + 5, 2.6, 5.5, wob * 0.2, 0, TAU); c.fill();
      lamp(c, x, y, 1.6, 0.8 * fade * (0.6 + 0.4 * Math.sin(t * 2 - i * 0.5)));
    }
  }
  stroke(c, stem, q, { rgb: '170,226,255', w: 1.4, a: 0.85, glow: 1.2 });
}

export const twilight: Part = {
  setup() {
    mark('migrate', 'launches the largest migration on Earth'); mark('feed', 'Some of them come up to feed on you');
    mark('swap', 'He hands your reflection back'); plate('p-swap');
    markEl('bump-sun', '[data-bumper-name="last-of-the-sun"]');
  },
  back(S) { migration(S); },
  front(S) { swappers(S); lastSun(S); },
};
