/**
 * True Amazons, the depth pass: Echidna's cave (step V).
 *
 * One canvas under the line drawing, painted in the plate's own 600 x 230
 * units. Three depths that slide against the scroll:
 *
 *   in front   the rock around the mouth, lit from outside, in strata, with
 *              stone teeth along the roof and a lip of rubble where the
 *              bones of her meals lie
 *   the middle the floor in perspective, the shaft of light that comes in
 *              from the upper left with dust in it, the nymph half modelled
 *              where it falls, and the first great coil of the snake half
 *   the back   the passage going on through narrower and darker openings,
 *              the coils winding back among the stalagmites, and in the last
 *              chamber the mares she holds, faint in the dark
 *
 * The rock has three faces: the wall the light reaches, the roof in half
 * light, the wall in shadow. The snake is αἰολόχρως, of shifting colour:
 * its back and its speckles pass between verdigris, bronze and tyrian
 * with the plate's place on the screen, so the shift runs with the scroll
 * both ways and holds when the page is still. A slow shimmer rides on top
 * of it, except under reduced motion.
 */
import { TAU, cache, clamp01, halo, hash, lerp, noise, rpos, seg, smooth } from '../kit';
import { BONE, BONE_DIM, BRONZE, BRONZE_HI, BRONZE_LO, INK, TYR, TYR_HI, TYR_MID, VERD, VERD_HI, live, mix, poly, rgba, serpent, type Frame } from './paint';
import { DRAPE, EYE, FIG, GIRDLE, HEM, PLEATS } from './scene-echidna-fig';

const W = 600, H = 230;
/* the passage runs back to a point right of the middle; sections of it at these scales */
const VX = 340, VY = 140, FY = 214, SF = 0.8;
const S = [1, 0.8, 0.63, 0.49, 0.38, 0.29], NJ = 14, SB = S[S.length - 1];
const fl = (s: number) => VY + (FY - VY) * s;
/* parallax: she stands still, the mouth moves one way, the back of the cave the other */
let PAR = 0;
const off = (s: number) => PAR * (s >= SF ? (13 * (s - SF)) / (1 - SF) : (-13 * (SF - s)) / (SF - SB));
const cosp = (a: number) => { const v = Math.cos(a); return Math.sign(v) * Math.pow(Math.abs(v), 0.72); };
const proj = (X: number, Y: number, s: number): [number, number] => [VX + (X - VX) * s, VY + (Y - VY) * s + off(s)];
/** A point on section `k` of the passage: j runs from the foot of the left wall over the roof to the foot of the right. */
function ap(k: number, j: number, m = 1): [number, number] {
  const u = j / NJ, foot = j === 0 || j === NJ, jit = 1 + (hash(k * 17.3 + j * 3.1) - 0.5) * (foot ? 0.04 : 0.11);
  const X = 300 - 262 * jit * m * cosp(Math.PI * u), Y = FY - 194 * jit * m * Math.pow(Math.sin(Math.PI * u), 0.8);
  const s = S[k];
  return [VX + (X - VX) * s, VY + (Y - VY) * s + off(s)];
}

/* stone, mixed from the page's ink, bronze and bone */
const DEEP = '5,6,5';
const ROCK_LIT = mix(mix(BONE_DIM, BRONZE, 0.22), INK, 0.2), ROCK_HALF = '60,57,46', ROCK_SHADE = '20,35,31';
const FACE = [ROCK_SHADE, ROCK_HALF, ROCK_LIT];
const WARM = mix(BRONZE_HI, BONE, 0.45);
const rgb = (t: string) => 'rgb(' + t + ')';

/* ------------------------------------------------------------------ */
/* the mares                                                           */
/* ------------------------------------------------------------------ */

/* a standing mare in a 100 x 80 box, facing left, the mane cut short and upright as on the law's horse */
const MARE = new Path2D('M9 13 L10.4 6.6 L13.4 11.4 C20 11 27 17.6 32.6 26 C42 23.6 56 23.4 68 25.4 C74 25.6 79 28 80.6 32.6 C85.6 37 88 50 86.6 66 L84 66 C84.6 56 83 46 80 41 C80 45 78.6 48.6 79 52 L81.6 62 L80.4 72 L81 79.4 L77.2 79.4 L76.8 72 L77.6 63 L73.6 53 C71.6 50 69 47.6 66 46.4 C57 49 46 48.6 39 46 L38.4 60 L38.8 72 L39.6 79.4 L35.8 79.4 L35.4 72 L34.6 60 L32.6 47 C29.6 43.6 27.4 38.6 26.4 34 C23.4 28.6 19.4 25 16 23 L9.6 30 C6.6 32 3.6 30.4 4.2 27.4 C5.6 21.4 7.4 16.4 9 13 Z');
const MARE_FAR = new Path2D('M31.6 46 L30 60 L30.6 79.4 L27.2 79.4 L26.8 60 L28.2 44 Z M69.6 49 L69 62 L70.4 79.4 L67 79.4 L65.8 62 L65 47 Z');
const MARE_MANE = new Path2D('M14 11 L16 7.4 L18 12 L20.4 9 L22 14 L24.4 11.4 L26 16.6 L28.4 14.4 L29.6 19.6 L31.6 18 L32.4 23');
function mare(c: CanvasRenderingContext2D, x: number, foot: number, k: number, a: number, flip = false) {
  c.save();
  c.translate(x, foot - 80 * k); c.scale(flip ? -k : k, k);
  c.fillStyle = rgba(mix(BONE_DIM, VERD, 0.25), a * 0.5); c.fill(MARE_FAR);
  const g = c.createLinearGradient(0, 4, 0, 80); g.addColorStop(0, rgba(mix(BONE_DIM, BONE, 0.4), a)); g.addColorStop(0.5, rgba(BONE_DIM, a * 0.8)); g.addColorStop(1, rgba(BONE_DIM, a * 0.35));
  c.fillStyle = g; c.fill(MARE);
  /* what little light gets this far lies along the crest, the back and the croup */
  c.lineWidth = 1.5; c.lineJoin = 'round'; c.strokeStyle = rgba(BONE, a * 0.9); c.stroke(MARE_MANE);
  c.beginPath(); c.moveTo(32.6, 26); c.bezierCurveTo(42, 23.6, 56, 23.4, 68, 25.4); c.bezierCurveTo(74, 25.6, 79, 28, 80.6, 32.6); c.strokeStyle = rgba(BONE, a * 0.8); c.stroke();
  c.beginPath(); c.arc(8.8, 18.4, 1, 0, TAU); c.fillStyle = rgba(BRONZE_HI, Math.min(1, a * 3)); c.fill();
  c.restore();
}
/* ------------------------------------------------------------------ */
/* the cave: the passage, its floor, the last chamber                  */
/* ------------------------------------------------------------------ */

function cave(c: CanvasRenderingContext2D) {
  let g: CanvasGradient;
  c.lineJoin = 'round'; c.lineCap = 'round';
  c.fillStyle = rgb(DEEP); c.fillRect(-10, -20, W + 20, H + 40);
  const P: [number, number][][] = S.map((_, k) => { const row: [number, number][] = []; for (let j = 0; j <= NJ; j++) row.push(ap(k, j)); return row; });
  const dep = [1, 0.76, 0.54, 0.38, 0.26, 0.17];

  /* the last chamber, and the mares in it */
  const B = P[S.length - 1], oy = off(SB);
  c.beginPath(); B.forEach((q, j) => (j ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath();
  g = c.createLinearGradient(0, fl(SB) - 56 + oy, 0, fl(SB) + oy); g.addColorStop(0, 'rgb(3,4,4)'); g.addColorStop(0.75, 'rgb(9,14,12)'); g.addColorStop(1, 'rgb(20,24,19)');
  c.fillStyle = g; c.fill();
  c.save(); c.clip();
  const bx = VX + (300 - VX) * SB;
  halo(c, bx, fl(SB) - 22 + oy, 70, mix(VERD, BONE_DIM, 0.5), 0.1);
  mare(c, bx + 64, fl(SB) - 1.5 + oy, 0.4, 0.2, true);
  mare(c, bx - 62, fl(SB) - 0.5 + oy, 0.46, 0.3);
  mare(c, bx - 28, fl(SB) + 0.5 + oy, 0.5, 0.36);
  g = c.createLinearGradient(0, fl(SB) - 8 + oy, 0, fl(SB) + 1 + oy); g.addColorStop(0, 'rgba(3,4,4,0)'); g.addColorStop(1, 'rgba(3,4,4,.6)');
  c.fillStyle = g; c.fillRect(bx - 100, fl(SB) - 8 + oy, 200, 10);
  c.restore();

  for (let k = S.length - 2; k >= 0; k--) {
    /* the floor of this stretch */
    const a0 = P[k][0], a1 = P[k][NJ], b0 = P[k + 1][0], b1 = P[k + 1][NJ];
    g = c.createLinearGradient(0, b0[1], 0, a0[1]);
    g.addColorStop(0, rgb(mix(DEEP, '78,66,46', dep[k + 1]))); g.addColorStop(1, rgb(mix(DEEP, '78,66,46', dep[k])));
    poly(c, [a0[0], a0[1], a1[0], a1[1], b1[0], b1[1], b0[0], b0[1]]); c.fillStyle = g; c.fill(); c.strokeStyle = rgb(mix(DEEP, '78,66,46', dep[k])); c.lineWidth = 0.5; c.stroke();
    /* its walls and roof, a facet at a time: shadow on the left, half light overhead, the light on the right */
    for (let j = 0; j < NJ; j++) {
      const a = P[k][j], b = P[k][j + 1], d = P[k + 1][j], e = P[k + 1][j + 1], um = (j + 0.5) / NJ;
      const face = um < 0.37 ? 0 : um < 0.64 ? 1 : 2, v = (dep[k] * 0.62 + dep[k + 1] * 0.38) * (0.74 + 0.5 * hash(k * 7.7 + j * 2.3));
      const col = rgb(mix(DEEP, FACE[face], v));
      poly(c, [a[0], a[1], b[0], b[1], e[0], e[1], d[0], d[1]]); c.fillStyle = col; c.fill(); c.strokeStyle = col; c.lineWidth = 0.6; c.stroke();
      /* each facet is broken once more: a plane that takes a little more of the light, or a little less */
      const hh = hash(k * 4.3 + j * 8.9), m0 = lerp(a[0], d[0], 0.3 + 0.4 * hh), m1 = lerp(a[1], d[1], 0.3 + 0.4 * hh), n0 = lerp(b[0], e[0], 0.25 + 0.5 * hash(k + j * 3.3)), n1 = lerp(b[1], e[1], 0.25 + 0.5 * hash(k + j * 3.3));
      poly(c, hh > 0.5 ? [a[0], a[1], b[0], b[1], n0, n1, m0, m1] : [m0, m1, n0, n1, e[0], e[1], d[0], d[1]]);
      c.fillStyle = hash(k * 9.1 + j) > 0.45 ? rgba(face === 0 ? mix(VERD, BONE_DIM, 0.5) : WARM, 0.07 * dep[k] * (face === 2 ? 1.5 : 1)) : 'rgba(0,0,0,.22)'; c.fill();
    }
    /* strata: the beds of the rock run back along the walls toward the same point */
    for (let j = 1; j < NJ; j++) for (const h of [0, 0.34, 0.68]) {
      if (h && hash(k * 3.1 + j * 5.3 + h) < 0.3) continue;
      const wob = (hash(k * 1.3 + j * 9.1 + h) - 0.5) * 0.2;
      const a = [lerp(P[k][j][0], P[k][j + 1][0], h), lerp(P[k][j][1], P[k][j + 1][1], h)], b = [lerp(P[k + 1][j][0], P[k + 1][j + 1][0], clamp01(h + wob)), lerp(P[k + 1][j][1], P[k + 1][j + 1][1], clamp01(h + wob))];
      const um = (j + h) / NJ, lit = um > 0.64 ? 1 : um > 0.37 ? 0.6 : 0.55;
      c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.strokeStyle = 'rgba(2,3,2,' + (h ? 0.34 : 0.6) + ')'; c.lineWidth = h ? 0.6 : 0.9; c.stroke();
      c.beginPath(); c.moveTo(a[0], a[1] + 1.1 * S[k]); c.lineTo(b[0], b[1] + 1.1 * S[k + 1]); c.strokeStyle = rgba(mix(BRONZE_HI, BONE, 0.3), (h ? 0.07 : 0.16) * lit * dep[k]); c.lineWidth = 0.6; c.stroke();
    }
    /* stone hanging from the roof of the stretch */
    if (k >= 1 && k <= 3) for (const j of k === 2 ? [5, 8] : [6, 9]) {
      const a = P[k][j], b = P[k][j + 1], len = (26 + 20 * hash(k * 5 + j)) * S[k], mx = lerp(a[0], b[0], 0.45), my = lerp(a[1], b[1], 0.45), hw = 6.5 * S[k];
      poly(c, [mx - hw, my - 1, mx + hw * 0.2, my + len, mx + hw * 0.25, my - 1]); c.fillStyle = rgb(mix(DEEP, ROCK_LIT, dep[k] * 0.8)); c.fill();
      poly(c, [mx + hw * 0.25, my - 1, mx + hw * 0.2, my + len, mx + hw, my - 1]); c.fillStyle = rgb(mix(DEEP, ROCK_SHADE, dep[k] * 0.7)); c.fill();
    }
    /* the opening this stretch is seen through: a rib of rock facing the mouth, so each opening reads smaller and darker than the last */
    if (k >= 1) for (let j = 0; j < NJ; j++) {
      const a = P[k][j], b = P[k][j + 1], d = ap(k, j, 0.93), e = ap(k, j + 1, 0.93), um = (j + 0.5) / NJ;
      const v = dep[k] * (um < 0.37 ? 0.5 : um < 0.64 ? 0.42 : 0.95) * (0.8 + 0.4 * hash(k * 2.9 + j * 6.1));
      const col = rgb(mix(DEEP, mix(ROCK_LIT, ROCK_HALF, 0.35), v));
      poly(c, [a[0], a[1], b[0], b[1], e[0], e[1], d[0], d[1]]); c.fillStyle = col; c.fill(); c.strokeStyle = col; c.lineWidth = 0.5; c.stroke();
      /* its near edge catches the light, its far edge is the dark behind it */
      c.beginPath(); c.moveTo(d[0], d[1]); c.lineTo(e[0], e[1]); c.strokeStyle = rgba(WARM, 0.34 * dep[k] * (um > 0.5 ? 1 : 0.5)); c.lineWidth = 0.8; c.stroke();
    }
  }

  /* the floor in perspective: joints running back to the point, courses across, grit */
  c.save();
  c.beginPath(); c.moveTo(P[0][0][0], P[0][0][1]); for (let k = 1; k < S.length; k++) c.lineTo(P[k][0][0], P[k][0][1]); for (let k = S.length - 1; k >= 0; k--) c.lineTo(P[k][NJ][0], P[k][NJ][1]); c.closePath(); c.clip();
  c.beginPath();
  for (let X = -200; X <= 800; X += 50) { const a = proj(X, FY, 1), b = proj(X, FY, SB); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); }
  for (let i = 0; i < 16; i++) { const s = 1 - 0.71 * Math.pow(i / 16, 0.8), y = fl(s) + off(s); c.moveTo(0, y); c.lineTo(W, y); }
  c.strokeStyle = 'rgba(2,3,2,.42)'; c.lineWidth = 0.7; c.stroke();
  for (let i = 0; i < 150; i++) {
    const s = 0.3 + 0.7 * hash(i * 1.37), X = -80 + 760 * hash(i * 2.91 + 4), q = proj(X, FY, s), lt = hash(i + 9) > 0.5;
    c.fillStyle = lt ? rgba(WARM, 0.12 * s) : 'rgba(0,0,0,.4)'; c.fillRect(q[0], q[1], (2 + 5 * hash(i * 4.1)) * s, 0.9 * s);
  }
  c.restore();
  /* the dark gathers toward the back */
  g = c.createRadialGradient(VX - 8, VY + 4 + oy, 20, VX - 8, VY + 4 + oy, 200); g.addColorStop(0, 'rgba(3,4,4,.5)'); g.addColorStop(1, 'rgba(3,4,4,0)');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
}

/** A stalagmite standing on the floor: the lit side, the dark side, the rings it grew by. */
function stalagmite(c: CanvasRenderingContext2D, x: number, by: number, w: number, h: number, v: number, seed: number) {
  c.beginPath(); c.ellipse(x + w * 0.55, by + 0.5, w * 1.05, w * 0.15, 0, 0, TAU); c.fillStyle = 'rgba(0,0,0,.5)'; c.fill();
  /* it grew in drips: the sides swell and narrow on the way up, and the top is blunt */
  const N = 12, lean = (hash(seed * 1.7) - 0.5) * w * 0.3;
  const half = (u: number) => w * 0.5 * (0.12 + 0.88 * Math.pow(1 - u, 0.82)) * (1 + 0.16 * Math.sin(u * 8.5 + seed) + 0.08 * Math.sin(u * 19 + seed * 2));
  const mid = (u: number) => x + lean * u * u;
  const side = (s: number) => { for (let i = 0; i <= N; i++) { const u = s > 0 ? 1 - i / N : i / N; c.lineTo(mid(u) + s * half(u), by - h * u); } };
  c.beginPath(); c.moveTo(x - half(0), by + 1); side(-1); c.quadraticCurveTo(mid(1), by - h - w * 0.1, mid(1) + half(1), by - h); side(1); c.quadraticCurveTo(x, by + w * 0.2, x - half(0), by + 1); c.closePath();
  const g = c.createLinearGradient(x - w * 0.5, 0, x + w * 0.5, 0);
  g.addColorStop(0, rgb(mix(DEEP, ROCK_LIT, v))); g.addColorStop(0.36, rgb(mix(DEEP, mix(ROCK_LIT, ROCK_HALF, 0.55), v * 0.92))); g.addColorStop(0.6, rgb(mix(DEEP, ROCK_SHADE, v * 0.8))); g.addColorStop(1, rgb(mix(DEEP, ROCK_SHADE, v * 0.42)));
  c.fillStyle = g; c.fill();
  c.save(); c.clip();
  for (let i = 0; i < 4; i++) {
    const u = 0.14 + 0.2 * i + 0.07 * hash(seed + i), y = by - h * u, hw = half(u) * 1.1, cx = mid(u);
    c.beginPath(); c.moveTo(cx - hw, y - 0.6); c.quadraticCurveTo(cx - hw * 0.1, y + hw * 0.42, cx + hw, y - 0.9); c.strokeStyle = 'rgba(2,3,2,.42)'; c.lineWidth = 0.7; c.stroke();
    c.beginPath(); c.moveTo(cx - hw, y + 0.5); c.quadraticCurveTo(cx - hw * 0.5, y + hw * 0.3 + 0.9, cx - hw * 0.05, y + hw * 0.3 + 0.9); c.strokeStyle = rgba(WARM, 0.22 * v); c.lineWidth = 0.5; c.stroke();
  }
  /* runnels down the dark side */
  for (let i = 0; i < 3; i++) { const u0 = 0.25 + 0.2 * i; c.beginPath(); c.moveTo(mid(u0) + half(u0) * (0.2 + 0.25 * i), by - h * u0); c.lineTo(mid(0) + half(0) * (0.3 + 0.25 * i), by); c.strokeStyle = 'rgba(2,3,2,.3)'; c.lineWidth = 0.6; c.stroke(); }
  c.restore();
  c.beginPath(); for (let i = 0; i <= N; i++) { const u = i / N, px = mid(u) - half(u), py = by - h * u; if (i) c.lineTo(px, py); else c.moveTo(px, py); }
  c.strokeStyle = rgba(WARM, 0.5 * v); c.lineWidth = 0.7; c.stroke();
}

/* ------------------------------------------------------------------ */
/* the rock around the mouth                                           */
/* ------------------------------------------------------------------ */

/* stone teeth along the roof of the mouth: [where, how long, half its width at the root] */
const TEETH: [number, number, number][] = [[116, 8, 6], [150, 19, 8.5], [174, 8, 5], [282, 21, 9.5], [309, 9, 5.5], [352, 26, 10.5], [381, 10, 5.5], [421, 15, 8], [458, 7, 5.5]];
/** The roof of the mouth above X, before its teeth. */
function roofY(X: number) {
  const v = clamp01(Math.abs(X - 300) / 246), sn = Math.sqrt(Math.max(0, 1 - Math.pow(v, 2 / 0.72)));
  return 213 - 184 * Math.pow(sn, 0.8) * (1 + (noise(X * 0.021 + 8) - 0.5) * 0.1 + (noise(X * 0.09 + 2) - 0.5) * 0.025);
}
function mouth(c: CanvasRenderingContext2D) {
  const M = 280;
  for (let i = 0; i <= M; i++) {
    const X = 300 + 246 * Math.sin(lerp(-Math.PI / 2, Math.PI / 2, i / M));
    let Y = roofY(X);
    for (const [x0, len, hw] of TEETH) { const d = Math.abs(X - x0) / hw; if (d < 1) Y += len * Math.pow(1 - d, 0.9) * (0.9 + 0.1 * Math.cos(d * 9)); }
    if (i) c.lineTo(X, Y); else c.moveTo(X, Y);
  }
  /* the lip along the bottom: rubble, higher at the corners */
  for (let i = 0; i <= 60; i++) {
    const x = lerp(548, 52, i / 60), e = Math.abs(x - 300) / 248;
    c.lineTo(x, 213 - 3.4 * noise(x * 0.09 + 2) - 2.6 * noise(x * 0.31 + 7) - 13 * Math.pow(e, 5) - (x > 426 && x < 470 ? 7 * Math.sin(((x - 426) / 44) * Math.PI) : 0) + 4);
  }
  c.closePath();
}
function bone(c: CanvasRenderingContext2D, x: number, y: number, len: number, ang: number) {
  c.save(); c.translate(x, y); c.rotate(ang);
  c.beginPath(); c.moveTo(-len / 2, 0); c.lineTo(len / 2, 0); c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 3; c.stroke();
  c.strokeStyle = rgb(mix(BONE, BRONZE, 0.18)); c.lineWidth = 1.5; c.stroke();
  c.fillStyle = rgb(mix(BONE, BRONZE, 0.1));
  for (const s of [-1, 1]) for (const t of [-1, 1]) { c.beginPath(); c.arc((s * len) / 2, t * 0.9, 1.15, 0, TAU); c.fill(); }
  c.restore();
}
function front(c: CanvasRenderingContext2D) {
  let g: CanvasGradient;
  c.lineJoin = 'round'; c.lineCap = 'round';
  c.save();
  c.beginPath(); c.rect(-10, -30, W + 20, H + 60); mouth(c); c.clip('evenodd');
  /* the outer face: daylight from the upper left, falling off to the right and downward */
  g = c.createLinearGradient(40, -10, 520, 250); g.addColorStop(0, rgb(mix(DEEP, ROCK_LIT, 0.7))); g.addColorStop(0.4, rgb(mix(DEEP, ROCK_LIT, 0.4))); g.addColorStop(1, rgb(mix(DEEP, ROCK_HALF, 0.34)));
  c.fillStyle = g; c.fillRect(-10, -30, W + 20, H + 60);
  /* strata: beds of uneven thickness dipping to the right, each a shade from its neighbour; a dark joint, and the light on the bed under it */
  const bed = (i: number, y0: number, x: number) => y0 + x * 0.03 + 6 * noise(x * 0.011 + i * 4.1) + 1.6 * noise(x * 0.07 + i * 1.3);
  let y0 = -34;
  for (let i = 0; i < 40 && y0 < H + 30; i++) {
    const th = 4.5 + 12 * hash(i * 3.3 + 1), thick = hash(i * 1.7) > 0.7, tone = hash(i * 5.9);
    c.beginPath();
    for (let x = -10; x <= W + 10; x += 10) { const y = bed(i, y0, x); if (x > -10) c.lineTo(x, y); else c.moveTo(x, y); }
    for (let x = W + 10; x >= -10; x -= 10) c.lineTo(x, bed(i + 1, y0 + th, x));
    c.closePath(); c.fillStyle = tone > 0.5 ? rgba(WARM, (tone - 0.5) * 0.14) : 'rgba(0,0,0,' + ((0.5 - tone) * 0.5).toFixed(3) + ')'; c.fill();
    c.beginPath();
    for (let x = -10; x <= W + 10; x += 10) { const y = bed(i, y0, x); if (x > -10) c.lineTo(x, y); else c.moveTo(x, y); }
    c.strokeStyle = 'rgba(3,3,2,' + (thick ? 0.7 : 0.45) + ')'; c.lineWidth = thick ? 1.4 : 0.75; c.stroke();
    c.beginPath();
    for (let x = -10; x <= W + 10; x += 10) { const y = bed(i, y0, x) + (thick ? 1.6 : 1.2); if (x > -10) c.lineTo(x, y); else c.moveTo(x, y); }
    c.strokeStyle = rgba(WARM, 0.17 * (1 - i / 44)); c.lineWidth = 0.6; c.stroke();
    /* a crack or two down through the bed */
    for (let q = 0; q < 2; q++) { const x = hash(i * 9.1 + q * 2.7) * W, y = bed(i, y0, x), lean = (hash(q * 3 + i) - 0.5) * 7; c.beginPath(); c.moveTo(x, y); c.lineTo(x + lean * 0.4, y + th * 0.5); c.lineTo(x + lean, bed(i + 1, y0 + th, x + lean)); c.strokeStyle = 'rgba(3,3,2,.4)'; c.lineWidth = 0.6; c.stroke(); }
    y0 += th;
  }
  /* grit */
  for (let i = 0; i < 220; i++) { c.fillStyle = hash(i * 2.3) > 0.5 ? rgba(WARM, 0.07) : 'rgba(0,0,0,.2)'; c.fillRect(hash(i * 1.31) * W, -20 + hash(i * 4.7 + 2) * (H + 40), 1 + hash(i) * 2.4, 0.7); }
  /* the edge of the opening: lit where it turns to the light, and the rock's own shadow just inside it */
  c.beginPath(); mouth(c);
  g = c.createLinearGradient(40, 0, 560, 0); g.addColorStop(0, rgba(WARM, 0.75)); g.addColorStop(0.5, rgba(WARM, 0.4)); g.addColorStop(1, rgba(WARM, 0.12));
  c.strokeStyle = g; c.lineWidth = 2.2; c.stroke();
  c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 9; c.save(); c.translate(-3, -4); c.beginPath(); mouth(c); c.restore(); c.globalAlpha = 0.5; c.stroke(); c.globalAlpha = 1;
  /* the teeth have a dark side */
  for (const [x0, len, hw] of TEETH) {
    const Y = roofY(x0);
    poly(c, [x0 + 0.6, Y - 10, x0 + hw * 1.2, Y - 10, x0 + hw * 0.9, Y, x0 + 0.6, Y + len + 2]); c.fillStyle = 'rgba(0,0,0,.42)'; c.fill();
    c.beginPath(); c.moveTo(x0 - hw * 0.5, Y - 3); c.lineTo(x0 - 0.4, Y + len * 0.8); c.strokeStyle = rgba(WARM, 0.22); c.lineWidth = 0.7; c.stroke();
  }
  /* what she has eaten: bones on the lip, and a scrap of raw flesh */
  bone(c, 92, 220.5, 11, 0.2); bone(c, 108, 224, 9, -0.5); bone(c, 78, 225, 8, 1.1); bone(c, 126, 221, 7, 0.9);
  bone(c, 147, 219.6, 13, -0.32);
  poly(c, [136, 223.4, 137.6, 219.4, 142, 217.6, 147.6, 218.4, 151.4, 221, 152.6, 224.4, 148.6, 226.6, 143.4, 225.6, 139.4, 226.4]);
  c.fillStyle = rgb(mix(TYR, DEEP, 0.25)); c.fill(); c.strokeStyle = 'rgba(0,0,0,.65)'; c.lineWidth = 0.7; c.stroke();
  poly(c, [138.6, 222.4, 140, 220, 143, 218.8, 147, 219.4, 149.6, 221.2, 144, 221.6]); c.fillStyle = rgba(TYR_MID, 0.8); c.fill();
  c.beginPath(); c.moveTo(141, 224.2); c.lineTo(146, 223.4); c.moveTo(145, 225.2); c.lineTo(149.6, 223.6); c.strokeStyle = rgba(TYR_HI, 0.5); c.lineWidth = 0.6; c.stroke();
  /* the picture has no edge: the rock goes off into the page's own dark */
  c.restore();
}

/* ------------------------------------------------------------------ */
/* the snake half                                                      */
/* ------------------------------------------------------------------ */

type Coil = { x: number[]; y: number[]; s: number[]; r: number; flip: boolean; w: number[] };
const widthAt = (u: number) => (0.82 + 0.18 * Math.min(1, u * 4)) * (1 - 0.9 * smooth(seg(u, 0.55, 1)));
const cr = (a: number, b: number, d: number, e: number, t: number) => 0.5 * (2 * b + (-a + d) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (-a + 3 * b - 3 * d + e) * t * t * t);
/**
 * A stretch of the body from points [x, depth, height of its middle above
 * the floor]. The points are spaced by the body's own width there, so the
 * scales keep their size, and everything past `cut` (a share of the
 * points) is packed into the last few units, where a rock hides it: that
 * leaves the stretch thinning only as far as the distance asks.
 */
function coil(pts: [number, number, number][], r: number, cut: number, flip: boolean): Coil {
  const P = pts.map(([x, s, h]) => [x, fl(s) - h, s]);
  const D: number[][] = [];
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
    for (let j = 0; j < 14; j++) D.push([0, 1, 2].map((q) => cr(p0[q], p1[q], p2[q], p3[q], j / 14)));
  }
  D.push(P[P.length - 1]);
  const cum = [0];
  for (let i = 1; i < D.length; i++) cum.push(cum[i - 1] + Math.hypot(D[i][0] - D[i - 1][0], D[i][1] - D[i - 1][1]));
  const total = cum[cum.length - 1];
  const step = (n: number, i: number) => { const u = (i - 0.5) / (n - 1); return r * widthAt(u) * (u > cut ? 0.1 : 0.62); };
  let n = 10;
  for (; n < 200; n++) { let L = 0; for (let i = 1; i < n; i++) L += step(n, i); if (L >= total) break; }
  let L = 0; for (let i = 1; i < n; i++) L += step(n, i);
  const o: Coil = { x: [], y: [], s: [], r, flip, w: [] };
  let d = 0, q = 1;
  for (let i = 0; i < n; i++) {
    if (i) d += (step(n, i) * total) / L;
    while (q < D.length - 1 && cum[q] < d) q++;
    const sp = cum[q] - cum[q - 1], t = sp > 0 ? clamp01((d - cum[q - 1]) / sp) : 0;
    o.x.push(lerp(D[q - 1][0], D[q][0], t)); o.y.push(lerp(D[q - 1][1], D[q][1], t)); o.s.push(lerp(D[q - 1][2], D[q][2], t)); o.w.push(r * widthAt(i / (n - 1)));
  }
  return o;
}
/*
 * Four stretches, near to far. Out from under her dress, down in a loop to
 * the floor and away to the right as far as the great stalagmite; back
 * behind her, a coil further in; out to the right again, further in still,
 * as far as the second stalagmite; and the tail, going off toward the
 * mares. Each turn is behind a rock or behind her, so each stretch can be
 * the size and the darkness its distance asks.
 */
const COILS: Coil[] = [
  coil([[206, 0.8, 53.2], [205, 0.8, 45.2], [200, 0.8, 38.2], [191, 0.8, 33.2], [180, 0.805, 31.6], [169, 0.81, 29.9], [160, 0.825, 26], [156, 0.85, 20.9], [159, 0.875, 14.75], [168, 0.9, 12], [182, 0.91, 12], [198, 0.918, 12], [216, 0.92, 12], [240, 0.91, 12], [264, 0.88, 12], [286, 0.83, 11.5], [306, 0.78, 10.8], [324, 0.73, 10], [338, 0.69, 9.4], [350, 0.66, 9]], 12, 0.72, true),
  coil([[350, 0.64, 8.6], [334, 0.635, 8.6], [312, 0.625, 8.5], [288, 0.615, 8.4], [262, 0.605, 8.2], [238, 0.6, 8], [216, 0.6, 7.8], [198, 0.6, 7.6], [184, 0.6, 7.4]], 8.6, 0.7, false),
  coil([[186, 0.47, 6.4], [200, 0.47, 6.4], [216, 0.47, 6.4], [240, 0.465, 6.3], [270, 0.46, 6.2], [300, 0.455, 6.1], [330, 0.45, 6], [360, 0.445, 5.8], [388, 0.44, 5.6], [410, 0.43, 5.4], [426, 0.42, 5.2]], 6.4, 0.72, true),
  coil([[428, 0.41, 4.6], [412, 0.395, 4.6], [396, 0.375, 4.4], [382, 0.355, 4.2], [372, 0.335, 4], [368, 0.315, 3.6], [374, 0.298, 3.2], [386, 0.292, 2.8]], 4.6, 2, false),
];
const DARK = [0, 0.2, 0.44, 0.62];
const HUE = [VERD, BRONZE, TYR_MID], HUE_HI = [VERD_HI, BRONZE_HI, TYR_HI], HUE_LO = ['31,74,60', mix(BRONZE_LO, BRONZE, 0.2), '64,20,46'];
function shift(arr: string[], ph: number) { const p = ((ph % 3) + 3) % 3, i = Math.floor(p); return mix(arr[i], arr[(i + 1) % 3], smooth(p - i)); }

function snake(c: CanvasRenderingContext2D, k: number, px: number, t: number, light: number) {
  const o = COILS[k], n = o.x.length, dark = DARK[k];
  /* the colour turns with the plate's place on the screen; each coil is a step further round, and a slow shimmer rides on it */
  const ph = PAR * 2.6 + k * 0.8 + 0.1 * Math.sin(t * 0.5 + k * 1.9);
  const ys = o.y.map((y, i) => (o.flip ? -1 : 1) * (y + off(o.s[i])));
  /* its shadow on the floor, thrown away from the light */
  c.beginPath();
  for (let i = 0; i < n; i++) { const x = o.x[i] + o.w[i] * 0.5, y = o.y[i] + off(o.s[i]) + o.w[i] * 0.74; if (i) c.lineTo(x, y); else c.moveTo(x, y); }
  c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = o.r * 1.5; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke();
  c.save();
  if (o.flip) c.scale(1, -1);
  serpent(c, o.x, ys, {
    r: o.r, px, head: false, seed: k * 11, detail: k === 3 ? 0.5 : 1,
    body: mix(shift(HUE_LO, ph), DEEP, dark), back: mix(shift(HUE, ph), DEEP, dark * 0.8), belly: mix(mix('206,198,160', shift(HUE_HI, ph + 1), 0.25), DEEP, dark),
    speck: mix(shift(HUE_HI, ph + 1.3), BONE, 0.3), mark: mix('14,20,16', shift(HUE_LO, ph + 2), 0.2),
  });
  const nx: number[] = [], ny: number[] = [];
  for (let i = 0; i < n; i++) { const i0 = Math.max(0, i - 1), i2 = Math.min(n - 1, i + 1), dx = o.x[i2] - o.x[i0], dy = ys[i2] - ys[i0], l = Math.hypot(dx, dy) || 1; nx.push(-dy / l); ny.push(dx / l); }
  /* the speckles, each a little further round the turn than the one before it */
  if (k < 3) {
    for (let i = 2; i < n - 2; i++) {
      const w = o.w[i];
      if (w < px * 2.2) continue;
      const side = i % 2 ? -0.1 : 0.56, x = o.x[i] + nx[i] * w * side, y = ys[i] + ny[i] * w * side;
      if (hash(i * 3.7 + k * 11) <= 0.7) {
        const col = shift(HUE_HI, ph + 1.3 + i * 0.21 + 0.25 * Math.sin(t * 0.8 + i * 1.7));
        c.beginPath(); c.arc(x, y, rpos(Math.max(px * 0.6, w * (0.1 + hash(i + k * 11) * 0.07))), 0, TAU); c.fillStyle = rgba(mix(mix(col, BONE, 0.2), DEEP, dark * 0.7), 0.95); c.fill();
      }
      /* and a second, smaller row high on the back, where the light is */
      const x2 = o.x[i] + nx[i] * w * 0.8 + ny[i] * w * 0.36, y2 = ys[i] + ny[i] * w * 0.8 - nx[i] * w * 0.36;
      c.beginPath(); c.arc(x2, y2, rpos(Math.max(px * 0.45, w * 0.055)), 0, TAU); c.fillStyle = rgba(mix(shift(HUE_HI, ph + 0.4 + i * 0.21), BONE, 0.45), 0.8 * light * (1 - dark)); c.fill();
    }
  }
  /* the round of the body: its underside in its own shadow, a sheen along the back, the light on its upper edge */
  const ribbon = (k0: number, k1: number, a0 = 0, a1 = n - 1) => {
    c.beginPath();
    for (let i = a0; i <= a1; i++) { const x = o.x[i] + nx[i] * o.w[i] * k1, y = ys[i] + ny[i] * o.w[i] * k1; if (i > a0) c.lineTo(x, y); else c.moveTo(x, y); }
    for (let i = a1; i >= a0; i--) c.lineTo(o.x[i] + nx[i] * o.w[i] * k0, ys[i] + ny[i] * o.w[i] * k0);
    c.closePath();
  };
  ribbon(-0.9, -0.5); c.fillStyle = 'rgba(0,0,0,.4)'; c.fill();
  ribbon(-0.5, -0.2); c.fillStyle = 'rgba(0,0,0,.16)'; c.fill();
  ribbon(0.38, 0.72); c.fillStyle = rgba(mix(shift(HUE_HI, ph), BONE, 0.5), 0.16 * light * (1 - dark)); c.fill();
  ribbon(0.76, 0.9); c.fillStyle = rgba(WARM, 0.5 * light * (1 - dark) * (k === 0 ? 1 : 0.6)); c.fill();
  c.restore();
}

/* ------------------------------------------------------------------ */
/* the nymph half                                                      */
/* ------------------------------------------------------------------ */

const PATH: Record<string, Path2D> = {};
for (const [k, d] of Object.entries(FIG)) PATH[k] = new Path2D(d);
const P_EYE = new Path2D(EYE), P_GIRDLE = new Path2D(GIRDLE), P_HEM = new Path2D(HEM);
const SKIN = ['248,236,212', '222,198,168', '150,112,104'], DRESS = [mix(BRONZE_HI, BONE, 0.42), mix(BRONZE, BRONZE_HI, 0.35), '92,56,30'], HAIR = ['112,62,74', '50,24,36', '18,10,14'];
/**
 * A shape with a body. The light is from the upper left: the shape goes
 * from light to shade across its width, its own shadow gathers along the
 * edges that face away, the mouth's light runs along the edges that face
 * it, and the cave's green comes back onto the far edge.
 */
function vol(c: CanvasRenderingContext2D, p: Path2D, x0: number, x1: number, col: string[], k0 = 0, k1 = 1, rim = 0.9, shade = 1) {
  c.save(); c.clip(p);
  const g = c.createLinearGradient(x0, 0, x1, 0), at = (k: number) => (k < 0.5 ? mix(col[0], col[1], k * 2) : mix(col[1], col[2], k * 2 - 1));
  for (let i = 0; i <= 4; i++) g.addColorStop(i / 4, rgb(at(lerp(k0, k1, i / 4))));
  c.fillStyle = g; c.fillRect(140, 40, 100, 120);
  c.lineJoin = 'round';
  for (const [d, lw, a] of [[2.3, 5.4, 0.16], [1.6, 3.6, 0.2], [0.9, 2, 0.22]]) { c.save(); c.translate(-d, -d * 0.7); c.strokeStyle = rgba(mix(col[2], '30,12,24', 0.5), a * shade); c.lineWidth = lw; c.stroke(p); c.restore(); }
  c.save(); c.translate(-0.55, -0.1); c.strokeStyle = rgba(mix(VERD, VERD_HI, 0.4), 0.42); c.lineWidth = 1.1; c.stroke(p); c.restore();
  c.save(); c.translate(1.1, 0.8); c.strokeStyle = rgba('255,248,230', rim * (1 - k0 * 0.8)); c.lineWidth = 1.9; c.stroke(p); c.restore();
  c.restore();
}
function figure(c: CanvasRenderingContext2D) {
  let g: CanvasGradient;
  c.lineCap = 'round';
  /* the arm on the dark side */
  vol(c, PATH.armFar, 219, 235, SKIN, 0.4, 1, 0.35);
  vol(c, PATH.neck, 198, 213, SKIN, 0.1, 0.9, 0.5);
  c.save(); c.clip(PATH.neck); g = c.createLinearGradient(0, 73, 0, 85); g.addColorStop(0, 'rgba(60,30,40,.62)'); g.addColorStop(1, 'rgba(60,30,40,0)'); c.fillStyle = g; c.fillRect(196, 70, 20, 16); c.restore();
  /* the dress: saffron, pinned at the shoulders, girdled, with a purple hem */
  vol(c, PATH.torso, 186, 227, DRESS, 0, 0.9, 0.85, 0.8);
  c.save(); c.clip(PATH.torso);
  /* the breast under the cloth, each side lit from the left and shaded beneath */
  halo(c, 196.4, 103.4, 8, '255,244,214', 0.46); halo(c, 211.4, 103.6, 7, '255,244,214', 0.26);
  halo(c, 201.2, 111.4, 5.4, '60,30,14', 0.36); halo(c, 217.6, 110.6, 6, '60,30,14', 0.4);
  halo(c, 205.4, 100, 4, '60,30,14', 0.2);
  /* the cloth hangs in loops between the pins: each loop has a shadow under its roll and a light on it */
  for (const [x0, y, x1, dip] of DRAPE) {
    const mx = (x0 + x1) / 2 - 1;
    c.beginPath(); c.moveTo(x0, y + 1.3); c.quadraticCurveTo(mx, y + dip + 1.5, x1, y + 1.3); c.strokeStyle = 'rgba(64,34,14,.24)'; c.lineWidth = 2.4; c.stroke();
    c.beginPath(); c.moveTo(x0 + 1, y - 0.9); c.quadraticCurveTo(mx - 2, y + dip - 1.1, mx + 3, y + dip * 0.82 - 1); c.strokeStyle = 'rgba(255,244,214,.3)'; c.lineWidth = 1; c.stroke();
  }
  /* the head's shadow on her shoulder, the lifted arm's on her side */
  halo(c, 214, 90, 11, '30,12,16', 0.46);
  /* the blouse stands out over the girdle and shades it */
  g = c.createLinearGradient(0, 118, 0, 125.4); g.addColorStop(0, 'rgba(60,30,14,0)'); g.addColorStop(1, 'rgba(60,30,14,.34)'); c.fillStyle = g; c.fillRect(186, 118, 42, 8);
  g = c.createLinearGradient(193, 0, 219, 0); g.addColorStop(0, rgb(mix(BRONZE_HI, BONE, 0.55))); g.addColorStop(0.45, rgb(BRONZE_HI)); g.addColorStop(1, rgb(BRONZE_LO));
  c.fillStyle = g; c.fill(P_GIRDLE);
  for (let i = 0; i < 8; i++) { const x = 195.6 + i * 2.9, y = 128.4 - 1.3 * Math.pow((x - 205.6) / 12.6, 2) + 0.3; c.beginPath(); c.arc(x, y, 0.8, 0, TAU); c.fillStyle = 'rgba(60,34,10,.8)'; c.fill(); c.beginPath(); c.arc(x - 0.22, y - 0.22, 0.34, 0, TAU); c.fillStyle = 'rgba(255,246,220,.85)'; c.fill(); }
  /* the overfold in pleats, each with a lit edge and a dark one */
  for (const [a, b] of PLEATS) {
    poly(c, [a, 131.4, a + 2.1, 131.4, b + 2.3, 141.5, b, 141.5]); c.fillStyle = 'rgba(64,34,14,.22)'; c.fill();
    poly(c, [a - 1.5, 131.4, a - 0.2, 131.4, b - 0.2, 141.5, b - 1.6, 141.5]); c.fillStyle = 'rgba(255,244,214,.2)'; c.fill();
  }
  g = c.createLinearGradient(0, 129.4, 0, 135); g.addColorStop(0, 'rgba(50,24,10,.42)'); g.addColorStop(1, 'rgba(50,24,10,0)'); c.fillStyle = g; c.fillRect(190, 129.4, 32, 6);
  g = c.createLinearGradient(190, 0, 221, 0); g.addColorStop(0, rgb(mix(TYR_MID, TYR_HI, 0.45))); g.addColorStop(0.5, rgb(TYR)); g.addColorStop(1, 'rgb(44,13,30)');
  c.fillStyle = g; c.fill(P_HEM);
  for (let x = 192.6; x < 219.6; x += 2.25) { c.beginPath(); c.arc(x, 143.8, 0.42, 0, TAU); c.fillStyle = rgba(BRONZE_HI, 0.85); c.fill(); }
  c.restore();
  vol(c, PATH.handFar, 213, 227, SKIN, 0.4, 0.95, 0.4);
  /* the arm in the light, the open hand */
  vol(c, PATH.armNear, 157, 192, SKIN, 0, 0.5, 1);
  vol(c, PATH.handNear, 152, 168, SKIN, 0, 0.4, 1, 0.7);
  /* the head: the fair cheek, the eye that glances */
  vol(c, PATH.face, 190, 210, SKIN, 0, 0.66, 1, 0.8);
  c.save(); c.clip(PATH.face);
  halo(c, 199.2, 70, 4.8, TYR_HI, 0.5);
  halo(c, 205.4, 76.4, 6, '70,34,44', 0.42);
  halo(c, 197, 62, 3.4, '110,70,70', 0.3);
  c.restore();
  c.fillStyle = 'rgb(253,250,240)'; c.fill(P_EYE);
  c.beginPath(); c.arc(196.1, 63.5, 1.2, 0, TAU); c.fillStyle = 'rgb(22,34,28)'; c.fill();
  c.beginPath(); c.arc(195.7, 63.1, 0.42, 0, TAU); c.fillStyle = '#fff'; c.fill();
  c.beginPath(); c.moveTo(191.7, 70.9); c.lineTo(192.6, 71.75); c.lineTo(195, 71.3); c.moveTo(192.6, 71.75); c.lineTo(192, 73); c.strokeStyle = rgb(mix(TYR_MID, TYR_HI, 0.25)); c.lineWidth = 1; c.stroke();
  vol(c, PATH.hair, 195, 226, HAIR, 0, 1, 0.55, 0.6);
}

/* ------------------------------------------------------------------ */
/* the plate                                                           */
/* ------------------------------------------------------------------ */

const cvBack = document.querySelector<HTMLCanvasElement>('#echidna-back'), cvFront = document.querySelector<HTMLCanvasElement>('#echidna-front');
let backKey = '', frontKey = '';
/** Size one of the still layers to the plate and hand back its context, in the plate's units. `over` is how far it runs past the plate above and below. */
function layer(cv: HTMLCanvasElement, scale: number, over: number) {
  const cw = Math.round(W * scale), ch = Math.round((H + over * 2) * scale);
  if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
  const c = cv.getContext('2d');
  if (!c) return null;
  c.setTransform(scale, 0, 0, scale, 0, over * scale); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  c.clearRect(-10, -over - 10, W + 20, H + over * 2 + 20);
  return c;
}

const BEAM = [96, -8, 226, -8, 330, 200, 170, 212];
function paint(c: CanvasRenderingContext2D, f: Frame) {
  const k = f.w / W, px = 1 / k, t = f.t, light = 0.3 + 0.7 * smooth(f.p), dpr = c.getTransform().a || 1;
  PAR = f.par;
  let g: CanvasGradient;

  /* the back of the cave is its own canvas underneath, painted again only when the plate has moved on the screen */
  const bk = f.w + '@' + dpr + ':' + PAR.toFixed(3);
  if (cvBack && bk !== backKey) { const b = layer(cvBack, dpr * k, 0); if (b) cave(b); backKey = bk; }
  /* the rock around the mouth is its own canvas on top, painted once and slid by the browser */
  if (cvFront) {
    const fk = f.w + '@' + dpr;
    if (fk !== frontKey) { const b = layer(cvFront, dpr * k, 30); if (b) front(b); frontKey = fk; }
    cvFront.style.transform = 'translate3d(0,' + (off(1) * k).toFixed(2) + 'px,0)';
  }

  c.save(); c.scale(k, k);
  c.lineJoin = 'round'; c.lineCap = 'round';
  /* the light on the floor, where the shaft comes down, and what the floor throws back up the dark wall */
  c.globalCompositeOperation = 'lighter';
  g = c.createLinearGradient(170, 0, 340, 0); g.addColorStop(0, rgba(WARM, 0.05 * light)); g.addColorStop(0.3, rgba(WARM, 0.3 * light)); g.addColorStop(1, rgba(WARM, 0.04 * light));
  poly(c, [140, 213, 308, 213, 346, 186, 214, 185]); c.fillStyle = g; c.fill();
  halo(c, 150, 204, 90, WARM, 0.1 * light);
  c.globalCompositeOperation = 'source-over';
  /* her shadow, thrown back across the floor */
  c.save(); c.translate(204, 199); c.rotate(-0.13); c.beginPath(); c.ellipse(52, 0, 60, 5.5, 0, 0, TAU);
  g = c.createLinearGradient(0, 0, 112, 0); g.addColorStop(0, 'rgba(0,0,0,.7)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fill(); c.restore();

  /* the coils, far to near, each going behind its stalagmite */
  snake(c, 3, px, t, light);
  snake(c, 2, px, t, light);
  stalagmite(c, 428, fl(0.455) + 1 + off(0.455), 16, 28, 0.4, 3);
  snake(c, 1, px, t, light);
  stalagmite(c, 140, fl(0.75) + off(0.75), 17, 25, 0.8, 9);
  snake(c, 0, px, t, light);
  stalagmite(c, 346, fl(0.7) + 1 + off(0.7), 30, 50, 0.74, 5);
  stalagmite(c, 472, fl(0.76) + off(0.76), 21, 31, 0.9, 7);

  /* the nymph half, in the light */
  cache(c, 'echidna-fig', String(f.w), [146, 42, 96, 116], figure);

  /* the shaft: in through the mouth from the upper left, over her and down to the floor, with dust in it */
  c.globalCompositeOperation = 'lighter';
  g = c.createLinearGradient(160, 0, 250, 205); g.addColorStop(0, rgba(WARM, 0.3 * light)); g.addColorStop(0.6, rgba(WARM, 0.14 * light)); g.addColorStop(1, rgba(WARM, 0.04 * light));
  poly(c, BEAM); c.fillStyle = g; c.fill();
  c.globalAlpha = 0.5;
  c.beginPath();
  for (const [a, b] of [[0.08, 0.2], [0.34, 0.42], [0.56, 0.78]]) {
    c.moveTo(lerp(BEAM[0], BEAM[2], a), -8); c.lineTo(lerp(BEAM[0], BEAM[2], b), -8); c.lineTo(lerp(BEAM[6], BEAM[4], b), lerp(BEAM[7], BEAM[5], b)); c.lineTo(lerp(BEAM[6], BEAM[4], a), lerp(BEAM[7], BEAM[5], a)); c.closePath();
  }
  c.fill(); c.globalAlpha = 1;
  for (let i = 0; i < 34; i++) {
    const u = hash(i * 1.93 + 1), v = (hash(i * 2.71 + 5) + t * (0.006 + 0.012 * hash(i * 3.3))) % 1;
    const x = lerp(lerp(BEAM[0], BEAM[2], u), lerp(BEAM[6], BEAM[4], u), v) + Math.sin(t * 0.4 + i) * 2.2, y = lerp(-8, lerp(BEAM[7], BEAM[5], u), v);
    const a = light * (0.35 + 0.6 * Math.abs(Math.sin(t * 0.9 + i * 2.1))) * (0.4 + 0.6 * Math.sin(Math.PI * v)), r = 0.45 + 0.5 * hash(i * 5.1);
    c.beginPath(); c.arc(x, y, r * 2.6, 0, TAU); c.fillStyle = rgba(WARM, a * 0.16); c.fill();
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = rgba(WARM, a); c.fill();
  }
  c.globalCompositeOperation = 'source-over';
  c.restore();
}

live(document.querySelector<HTMLCanvasElement>('#echidna-art'), paint, { from: 0.98, to: 0.5, speed: 0.8 });
