/**
 * True Amazons, step VII: the Gorgon's head, as a carved thing.
 *
 * Μέδουσα, "the ruler", of the beautiful type: a woman's head in the round,
 * an oval narrowing to a fine chin, high cheekbones, a long straight nose,
 * full lips shut and level, large heavy-lidded eyes set wide. Nothing in
 * the face moves and nothing in it is ugly; what frightens is the stare.
 * The face is let sink into shadow and the pale irises are the brightest
 * thing on the plate.
 *
 * It is built the way limen/head.ts builds the Janus head, a volume with
 * engraver's lines following its planes, but frontal: the volume is a small
 * height field lit once from each side into its own layer, tyrian from the
 * side that kills and verdigris from the side that raises, each with its
 * form shadow, a cast shadow and a little light thrown back up from below.
 * The seam of the two lights runs down the middle of the face and either
 * side can flare on its own. The engraved lines are levels of the
 * surface itself, seen from a little below, so they turn round the brow, the cheek, the nose, the
 * lips and the chin, and crowd together in the shadow. The serpents are
 * bodies (paint.ts) at three depths; some hang beside the face as hair.
 *
 * Left and right are the page's: the left vial, the left vein and the
 * tyrian light are all on the reader's left.
 *
 * Everything is drawn in the head's own units: 0,0 is between the eyes,
 * the chin is at y = 1, the hairline near y = -0.6.
 */
import { TAU, clamp01, halo, hash, lerp, smooth, seg } from '../kit';
import { BONE, TYR, TYR_HI, VERD, VERD_HI, mix, rgba, serpent, writhe } from './paint';

/* ------------------------------------------------------------------ */
/* the volume                                                          */
/* ------------------------------------------------------------------ */

/* half the face's width at each height: the temple, the cheekbone, a jaw that turns in early, a fine chin */
const WIDTH: [number, number][] = [[-0.98, 0], [-0.94, 0.2], [-0.86, 0.34], [-0.72, 0.45], [-0.52, 0.525], [-0.3, 0.56], [-0.08, 0.572], [0.1, 0.565], [0.26, 0.535], [0.4, 0.488], [0.53, 0.44], [0.65, 0.376], [0.76, 0.3], [0.86, 0.224], [0.94, 0.138], [1.0, 0]];
export function halfW(y: number) {
  if (y <= WIDTH[0][0] || y >= WIDTH[WIDTH.length - 1][0]) return 0;
  let i = 1;
  while (WIDTH[i][0] < y) i++;
  const a = WIDTH[i - 1], b = WIDTH[i], t = (y - a[0]) / (b[0] - a[0]);
  /* a curve through the points rather than a polygon */
  const p0 = WIDTH[Math.max(0, i - 2)][1], p3 = WIDTH[Math.min(WIDTH.length - 1, i + 1)][1];
  const v = 0.5 * ((2 * a[1]) + (-p0 + b[1]) * t + (2 * p0 - 5 * a[1] + 4 * b[1] - p3) * t * t + (-p0 + 3 * a[1] - 3 * b[1] + p3) * t * t * t);
  return Math.max(0, v);
}
const g = (x: number, y: number, cx: number, cy: number, sx: number, sy: number) => Math.exp(-(((x - cx) / sx) ** 2) - ((y - cy) / sy) ** 2);
const g2 = (x: number, y: number, cx: number, cy: number, sx: number, sy: number) => g(x, y, cx, cy, sx, sy) + g(x, y, -cx, cy, sx, sy);
const sstep = (a: number, b: number, v: number) => smooth((v - a) / (b - a));

/* the nose ends and the mouth sits a little low, so the chin is short */
const NOSE = 0.03, MOUTH = 0.032;
/** How far the surface stands toward the viewer at a point of the face. */
function height(x: number, y: number) {
  const hw = halfW(y);
  if (hw <= 0 || Math.abs(x) >= hw) return 0;
  const u = x / hw;
  /* the head in the round: it turns away steadily to the ear, and rounds off at crown and chin */
  let h = 0.4 * Math.pow(1 - u * u, 0.5) * (0.5 + 0.5 * Math.sqrt(hw / 0.572));
  h += 0.03 * g(x, y, 0, -0.5, 0.4, 0.25);                     /* the forehead, smooth */
  h += 0.03 * g2(x, y, 0.28, -0.238, 0.2, 0.05);               /* the brow, hardly a ridge */
  h -= 0.066 * g2(x, y, 0.275, -0.1, 0.16, 0.078);             /* the sockets */
  h -= 0.03 * g2(x, y, 0.12, -0.07, 0.055, 0.075);             /* and their inner corners, beside the nose */
  h += 0.036 * g2(x, y, 0.268, -0.085, 0.115, 0.06);           /* the eyeball under its lid */
  /* the nose: long and straight, a narrow bridge, a small tip, cut off underneath */
  const ny = clamp01((y + 0.24) / 0.59), under = sstep(0.38, 0.345, y) * sstep(-0.3, -0.18, y);
  h += (0.04 + 0.12 * Math.pow(ny, 1.3)) * Math.exp(-((x / (0.022 + 0.024 * ny)) ** 2)) * under;
  h += 0.042 * g(x, y, 0, 0.298, 0.042, 0.048) * under;
  h += 0.026 * g2(x, y, 0.06, 0.322, 0.028, 0.032) * sstep(0.385, 0.35, y);
  h += 0.052 * g2(x, y, 0.4, 0.12, 0.16, 0.15);                /* the cheekbones, high */
  h -= 0.03 * g2(x, y, 0.36, 0.52, 0.12, 0.16);                /* and the hollow under them */
  const m = y - MOUTH;
  h -= 0.01 * g(x, m, 0, 0.42, 0.02, 0.05);                    /* the philtrum */
  h += 0.052 * g2(x, m, 0.044, 0.503, 0.068, 0.03);            /* the upper lip, two planes */
  h += 0.03 * g(x, m, 0, 0.508, 0.15, 0.03);
  h -= 0.045 * g(x, m, 0, 0.556, 0.18, 0.011);                 /* the mouth, shut */
  h += 0.08 * g(x, m, 0, 0.612, 0.105, 0.04);                  /* the lower lip, full */
  h -= 0.034 * g(x, m, 0, 0.712, 0.1, 0.035);
  h += 0.05 * g(x, y, 0, 0.875, 0.12, 0.085);                  /* the chin, small and round */
  return h;
}

/* the layers are built once, on a grid, and laid down scaled */
const X0 = -0.8, Y0 = -1.1, SC = 150, GW = 240, GH = 330, UP = 2;
type Layers = { base: HTMLCanvasElement; l: HTMLCanvasElement; r: HTMLCanvasElement } | null;
let layers: Layers | undefined;

const EYE_X = 0.272, EYE_Y = -0.085, EYE_S = 1.46;
function inEye(x: number, y: number) { return ((Math.abs(x) - EYE_X) / 0.21) ** 2 + ((y - EYE_Y + 0.014) / 0.095) ** 2 < 1; }
function inMouth(x: number, y: number) { return (x / 0.19) ** 2 + ((y - 0.575 - MOUTH) / 0.105) ** 2 < 1; }

function build(): Layers {
  if (typeof document === 'undefined') return null;
  const H = new Float32Array(GW * GH), IL = new Float32Array(GW * GH), IR = new Float32Array(GW * GH);
  for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) H[j * GW + i] = height(X0 + (i + 0.5) / SC, Y0 + (j + 0.5) / SC);
  const mk = () => { const cv = document.createElement('canvas'); cv.width = GW; cv.height = GH; return cv; };
  const small = [mk(), mk(), mk()];
  const ctxs = small.map((cv) => cv.getContext('2d'));
  if (!ctxs[0] || !ctxs[1] || !ctxs[2]) return null;
  const img = ctxs.map((c) => c!.createImageData(GW, GH));
  const K = 1.25;
  /* a light from each side and a little above, raking across the face */
  const ln = Math.hypot(0.82, 0.42, 0.3), lx = 0.82 / ln, ly = -0.42 / ln, lz = 0.3 / ln, hm = Math.hypot(lx, ly);
  for (let j = 1; j < GH - 1; j++) for (let i = 1; i < GW - 1; i++) {
    const k = j * GW + i, x = X0 + (i + 0.5) / SC, y = Y0 + (j + 0.5) / SC, hw = halfW(y);
    const cover = clamp01((hw - Math.abs(x)) * SC);
    if (cover <= 0) continue;
    const dx = (H[k + 1] - H[k - 1]) * SC * 0.5 * K, dy = (H[k + GW] - H[k - GW]) * SC * 0.5 * K;
    const nl = Math.hypot(dx, dy, 1), nx = -dx / nl, ny = -dy / nl, nz = 1 / nl;
    const side = (s: number) => {
      const d = Math.max(0, nx * s * lx + ny * ly + nz * lz);
      /* each light keeps to its own half: the seam is where neither reaches */
      const own = 0.04 + 0.96 * sstep(0.09, -0.11, x * s * -1);
      /* what stands between this point and the light: the brow over the socket, the cheekbone over the hollow, the nose over the cheek */
      let occ = 0;
      for (let t = 1; t <= 20; t++) {
        const ii = Math.round(i + (s * lx / hm) * t * 1.5), jj = Math.round(j + (ly / hm) * t * 1.5);
        if (ii < 0 || jj < 0 || ii >= GW || jj >= GH) break;
        const over = H[jj * GW + ii] * K - (H[k] * K + ((t * 1.5) / SC) * (lz / hm));
        if (over > occ) occ = over;
      }
      const lit = 1 - 0.5 * clamp01(occ * 22);
      const hx = s * lx, hy = ly, hz = lz + 1, hl = Math.hypot(hx, hy, hz);
      const sp = Math.pow(Math.max(0, (nx * hx + ny * hy + nz * hz) / hl), 30);
      /* the light thrown back up from the slab, into the planes that face down: under the brow, the nose, the lip, the chin */
      const back = Math.pow(Math.max(0, ny * 0.75 + nz * 0.3 + nx * s * 0.2), 2) * 0.13;
      /* the serpents shade the forehead and the jaw falls away: the light is fullest across the cheekbones, beside the eyes */
      const fall = (0.3 + 0.7 * sstep(-0.74, -0.26, y)) * (1 - 0.4 * sstep(0.4, 1, y));
      return clamp01((Math.pow(d, 3) * 1.15 + sp * 0.4) * own * lit * fall + back * own);
    };
    const il = side(-1), ir = side(1);
    IL[k] = il; IR[k] = ir;
    const key = Math.max(0, ny * -0.5 + nz * 0.866), o = k * 4, v = 6 + 44 * key * key * key;
    img[0].data[o] = v * 0.96; img[0].data[o + 1] = v; img[0].data[o + 2] = v * 0.95; img[0].data[o + 3] = 255 * cover;
    const put = (d: Uint8ClampedArray, it: number, lo: number[], mid: number[], hi: number[]) => {
      const t = clamp01(it), a = t < 0.55 ? lo : mid, b = t < 0.55 ? mid : hi, q = t < 0.55 ? t / 0.55 : (t - 0.55) / 0.45;
      d[o] = lerp(a[0], b[0], q); d[o + 1] = lerp(a[1], b[1], q); d[o + 2] = lerp(a[2], b[2], q); d[o + 3] = 255 * clamp01(it * 2.2) * cover;
    };
    put(img[1].data, il, [40, 9, 28], [138, 44, 96], [228, 160, 194]);
    put(img[2].data, ir, [8, 36, 30], [42, 128, 102], [150, 226, 198]);
  }
  ctxs.forEach((c, n) => c!.putImageData(img[n], 0, 0));
  const I = (arr: Float32Array, x: number, y: number) => {
    const i = Math.round((x - X0) * SC - 0.5), j = Math.round((y - Y0) * SC - 0.5);
    return i < 0 || j < 0 || i >= GW || j >= GH ? 0 : arr[j * GW + i];
  };
  const big = small.map((s) => {
    const cv = document.createElement('canvas'); cv.width = GW * UP; cv.height = GH * UP;
    const c = cv.getContext('2d');
    if (c) { c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(s, 0, 0, cv.width, cv.height); }
    return cv;
  });
  /* The engraver's lines, cut into each light's own layer. Each is a level
     of the carved surface, a ring round the head seen a little from below,
     so it arches over the brow, wraps the cheek, climbs the nose, rides over
     the lips and cups the chin. In the light the lines are few and bright; in shadow a second
     set comes in between them, faint, so the spacing tightens there. */
  const TILT = 0.5;
  [-1, 1].forEach((s) => {
    const c = big[s < 0 ? 1 : 2].getContext('2d'), arr = s < 0 ? IL : IR, hi = s < 0 ? '244,196,218' : '190,246,224';
    if (!c) return;
    c.setTransform(SC * UP, 0, 0, SC * UP, -X0 * SC * UP, -Y0 * SC * UP);
    c.lineCap = 'round';
    const cut = (x0: number, y0: number, x1: number, y1: number, a: number, w: number) => {
      if (a <= 0.015) return;
      c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.strokeStyle = 'rgba(' + hi + ',' + clamp01(a).toFixed(3) + ')'; c.lineWidth = w; c.stroke();
    };
    let n = 0;
    for (let y0 = -0.9; y0 <= 1.26; y0 += 0.0225, n++) {
      const between = n % 2 === 1;
      let px = 0, py = 0, on = false;
      for (let ax = 0.002; ax < 0.6; ax += 0.007) {
        /* the level y0 of the head, seen a little from below: the nearer the surface stands, the higher on the plate it falls */
        let y = y0;
        for (let k = 0; k < 6; k++) y = y0 - TILT * height(ax, y);
        const x = s * ax, ok = ax < halfW(y) - 0.006 && !inEye(x, y) && !inMouth(x, y) && Math.abs(y - (y0 - TILT * height(ax, y))) < 0.008;
        if (on && ok && Math.abs(y - py) < 0.03) {
          const it = I(arr, x, y);
          if (between) { if (it < 0.3) cut(px, py, x, y, 0.12 * (1 - it / 0.3) + 0.04, 0.0036); }
          else cut(px, py, x, y, 0.08 + 0.4 * it, 0.0038 + 0.0034 * it);
        }
        px = x; py = y; on = ok;
      }
    }
  });
  return { base: big[0], l: big[1], r: big[2] };
}

/* ------------------------------------------------------------------ */
/* the features                                                        */
/* ------------------------------------------------------------------ */

function outlinePath(c: CanvasRenderingContext2D) {
  c.beginPath();
  let first = true;
  for (let y = -0.975; y <= 0.998; y += 0.02) { const x = halfW(y); if (first) { c.moveTo(x, y); first = false; } else c.lineTo(x, y); }
  for (let y = 0.998; y >= -0.975; y -= 0.02) c.lineTo(-halfW(y), y);
  c.closePath();
}

/** One eye: `s` is -1 for the eye on the reader's left. `a` brings it up; `lit` is that side's light. */
function eye(c: CanvasRenderingContext2D, s: number, a: number, lit: number, px: number, stone: number) {
  if (a <= 0.003) return;
  c.save();
  c.translate(s * EYE_X, EYE_Y); c.scale(EYE_S, EYE_S);
  /* the almond: long, the inner corner low, the outer a touch higher; the upper lid lies heavy across the top of the iris */
  const almond = () => {
    c.beginPath();
    c.moveTo(-s * 0.13, 0.018);
    c.bezierCurveTo(-s * 0.075, -0.04, s * 0.045, -0.05, s * 0.138, -0.014);
    c.bezierCurveTo(s * 0.075, 0.05, -s * 0.05, 0.054, -s * 0.13, 0.018);
    c.closePath();
  };
  const light = s < 0 ? TYR_HI : VERD_HI;
  /* the socket's own dark, so the eye is set in, and the cold light it gives off */
  halo(c, 0, 0.004, 0.2, '0,0,0', 0.5 * a);
  almond();
  const gw = c.createLinearGradient(0, -0.05, 0, 0.05);
  gw.addColorStop(0, rgba('20,22,22', a)); gw.addColorStop(0.5, rgba(mix('96,104,100', '110,112,108', stone), a)); gw.addColorStop(1, rgba('70,76,72', a));
  c.fillStyle = gw; c.fill();
  c.save(); almond(); c.clip();
  /* the iris: pale, almost white, ringed dark, fixed straight on the reader; the pupil small */
  const ir = 0.064, iy = -0.002;
  const gi = c.createRadialGradient(0, iy, 0.008, 0, iy, ir);
  gi.addColorStop(0, rgba(mix('214,232,224', '150,152,146', stone), a)); gi.addColorStop(0.5, rgba(mix('244,252,246', '176,178,170', stone), a)); gi.addColorStop(0.84, rgba(mix(mix('196,226,214', light, 0.22), '124,126,120', stone), a)); gi.addColorStop(1, rgba('14,26,24', a));
  c.beginPath(); c.arc(0, iy, ir, 0, TAU); c.fillStyle = gi; c.fill();
  c.lineWidth = 0.012; c.strokeStyle = rgba('4,8,8', a); c.stroke();
  for (let i = 0; i < 22; i++) { const th = (i / 22) * TAU + 0.2; c.beginPath(); c.moveTo(Math.cos(th) * 0.026, iy + Math.sin(th) * 0.026); c.lineTo(Math.cos(th) * 0.056, iy + Math.sin(th) * 0.056); c.strokeStyle = rgba('90,120,112', a * 0.3); c.lineWidth = 0.0036; c.stroke(); }
  c.beginPath(); c.arc(0, iy, 0.0165, 0, TAU); c.fillStyle = rgba('0,0,0', a); c.fill();
  /* the lid's shadow across the top of the eye */
  const gs = c.createLinearGradient(0, -0.058, 0, 0.004);
  gs.addColorStop(0, rgba('2,3,3', a * 0.95)); gs.addColorStop(0.45, rgba('2,3,3', a * 0.6)); gs.addColorStop(1, rgba('2,3,3', 0));
  c.fillStyle = gs; c.fillRect(-0.16, -0.07, 0.32, 0.08);
  /* the catchlight: one hard point, the same side in both eyes */
  c.beginPath(); c.arc(-0.02, -0.012, 0.0085, 0, TAU); c.fillStyle = rgba('255,255,255', a); c.fill();
  c.restore();
  c.globalCompositeOperation = 'lighter';
  halo(c, 0, iy, 0.14, mix('220,240,232', light, 0.25), 0.3 * a * (1 - 0.6 * stone));
  c.globalCompositeOperation = 'source-over';
  /* the lids: the upper one a weight with its lashes drawn out at the corner, the fold above it; the lower one a fine edge */
  c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(-s * 0.138, 0.022); c.bezierCurveTo(-s * 0.075, -0.043, s * 0.045, -0.054, s * 0.148, -0.018);
  c.strokeStyle = rgba('2,3,3', a); c.lineWidth = Math.max(0.02, px * 1.5); c.stroke();
  c.beginPath(); c.moveTo(s * 0.14, -0.02); c.quadraticCurveTo(s * 0.165, -0.022, s * 0.182, -0.036); c.lineWidth = Math.max(0.011, px * 1.1); c.stroke();
  c.beginPath(); c.moveTo(-s * 0.122, 0.024); c.bezierCurveTo(-s * 0.05, 0.057, s * 0.075, 0.052, s * 0.138, -0.012);
  c.strokeStyle = rgba('4,6,6', a * 0.8); c.lineWidth = Math.max(0.007, px); c.stroke();
  c.beginPath(); c.moveTo(-s * 0.115, 0.034); c.bezierCurveTo(-s * 0.05, 0.068, s * 0.075, 0.064, s * 0.128, 0.006);
  c.strokeStyle = rgba(mix(BONE, light, 0.5), a * 0.2 * lit); c.lineWidth = Math.max(0.006, px); c.stroke();
  /* the lid itself, a smooth plane that takes the light, and the fold over it */
  c.beginPath(); c.moveTo(-s * 0.13, 0.004); c.bezierCurveTo(-s * 0.075, -0.058, s * 0.045, -0.07, s * 0.148, -0.034);
  c.strokeStyle = rgba(mix(BONE, light, 0.55), a * 0.3 * lit); c.lineWidth = Math.max(0.013, px * 1.2); c.stroke();
  c.beginPath(); c.moveTo(-s * 0.136, -0.018); c.bezierCurveTo(-s * 0.075, -0.086, s * 0.055, -0.098, s * 0.162, -0.056);
  c.strokeStyle = rgba('2,3,3', a * 0.8); c.lineWidth = Math.max(0.008, px); c.stroke();
  c.restore();
}

function features(c: CanvasRenderingContext2D, a: number, litL: number, litR: number, px: number) {
  if (a <= 0.003) return;
  c.lineCap = 'round'; c.lineJoin = 'round';
  [-1, 1].forEach((s) => {
    const lit = s < 0 ? litL : litR, light = s < 0 ? TYR_HI : VERD_HI;
    /* the brow: one fine tapering stroke, level, its inner end drawn a little down */
    c.beginPath();
    c.moveTo(s * 0.09, -0.236); c.bezierCurveTo(s * 0.2, -0.29, s * 0.35, -0.312, s * 0.5, -0.262);
    c.bezierCurveTo(s * 0.36, -0.288, s * 0.21, -0.262, s * 0.105, -0.206);
    c.closePath(); c.fillStyle = rgba('3,4,4', a * 0.92); c.fill();
    c.beginPath(); c.moveTo(s * 0.12, -0.266); c.bezierCurveTo(s * 0.2, -0.31, s * 0.34, -0.33, s * 0.47, -0.286);
    c.strokeStyle = rgba(mix(BONE, light, 0.5), a * 0.2 * lit); c.lineWidth = Math.max(0.006, px); c.stroke();
    /* the wing of the nose and the nostril, small */
    c.beginPath(); c.moveTo(s * 0.076, 0.262 + NOSE); c.bezierCurveTo(s * 0.102, 0.282 + NOSE, s * 0.098, 0.326 + NOSE, s * 0.066, 0.336 + NOSE);
    c.strokeStyle = rgba('3,4,4', a * 0.7); c.lineWidth = Math.max(0.007, px); c.stroke();
    c.beginPath(); c.ellipse(s * 0.04, 0.334 + NOSE, 0.021, 0.0085, s * -0.3, 0, TAU); c.fillStyle = rgba('2,2,2', a * 0.9); c.fill();
  });
  c.beginPath(); c.moveTo(-0.03, 0.352 + NOSE); c.quadraticCurveTo(0, 0.364 + NOSE, 0.03, 0.352 + NOSE);
  c.strokeStyle = rgba('3,4,4', a * 0.6); c.lineWidth = Math.max(0.007, px); c.stroke();
  c.save(); c.translate(0, MOUTH);
  /* the mouth: full, closed, level. The corners neither lift nor fall. */
  const upper = () => {
    c.beginPath(); c.moveTo(-0.168, 0.556);
    c.bezierCurveTo(-0.11, 0.53, -0.07, 0.49, -0.04, 0.487); c.quadraticCurveTo(-0.014, 0.488, 0, 0.503); c.quadraticCurveTo(0.014, 0.488, 0.04, 0.487);
    c.bezierCurveTo(0.07, 0.49, 0.11, 0.53, 0.168, 0.556);
    c.bezierCurveTo(0.09, 0.553, 0.04, 0.562, 0, 0.558); c.bezierCurveTo(-0.04, 0.562, -0.09, 0.553, -0.168, 0.556); c.closePath();
  };
  const lower = () => {
    c.beginPath(); c.moveTo(-0.168, 0.556); c.bezierCurveTo(-0.09, 0.553, -0.04, 0.562, 0, 0.558); c.bezierCurveTo(0.04, 0.562, 0.09, 0.553, 0.168, 0.556);
    c.bezierCurveTo(0.12, 0.628, 0.06, 0.668, 0, 0.668); c.bezierCurveTo(-0.06, 0.668, -0.12, 0.628, -0.168, 0.556); c.closePath();
  };
  const wine = (y0: number, y1: number, k: number) => {
    const gr = c.createLinearGradient(-0.17, y0, 0.17, y1);
    gr.addColorStop(0, rgba(mix('104,22,60', TYR_HI, 0.3 * k * litL), a * 0.88)); gr.addColorStop(0.5, rgba('52,10,30', a * 0.88)); gr.addColorStop(1, rgba(mix('40,44,44', VERD, 0.4 * k * litR), a * 0.88));
    return gr;
  };
  upper(); c.fillStyle = wine(0.5, 0.5, 0.7); c.fill();
  lower(); c.fillStyle = wine(0.6, 0.6, 1); c.fill();
  /* the wet of the lower lip, a bar of light on each side of the seam */
  [-1, 1].forEach((s) => {
    c.beginPath(); c.moveTo(s * 0.022, 0.6); c.quadraticCurveTo(s * 0.06, 0.612, s * 0.1, 0.594);
    c.strokeStyle = rgba(s < 0 ? TYR_HI : VERD_HI, a * 0.42 * (s < 0 ? litL : litR)); c.lineWidth = Math.max(0.012, px * 1.1); c.stroke();
  });
  c.beginPath(); c.moveTo(-0.172, 0.556); c.bezierCurveTo(-0.09, 0.553, -0.04, 0.562, 0, 0.558); c.bezierCurveTo(0.04, 0.562, 0.09, 0.553, 0.172, 0.556);
  c.strokeStyle = rgba('2,2,2', a); c.lineWidth = Math.max(0.013, px * 1.3); c.stroke();
  c.beginPath(); c.moveTo(-0.07, 0.682); c.quadraticCurveTo(0, 0.7, 0.07, 0.682);
  c.strokeStyle = rgba('3,4,4', a * 0.45); c.lineWidth = Math.max(0.008, px); c.stroke();
  c.restore();
}

/* ------------------------------------------------------------------ */
/* the skull, the ears, the neck                                       */
/* ------------------------------------------------------------------ */

/** Where the two vessels leave the cut, in head units: [left, right]. */
export const VESSEL: [number, number][] = [[-0.155, 1.4], [0.155, 1.4]];
export const CUT_Y = 1.39;

function skull(c: CanvasRenderingContext2D, o: GorgonState) {
  const a = o.face;
  if (a <= 0.003) return;
  /* the back of the head, wider than the face at the temple: what the serpents grow from */
  c.beginPath(); c.ellipse(0, -0.34, 0.615, 0.69, 0, 0, TAU);
  const gr = c.createLinearGradient(-0.62, 0, 0.62, 0);
  gr.addColorStop(0, rgba(mix('34,10,26', TYR, 0.5 * o.lightL), a)); gr.addColorStop(0.24, rgba('9,8,9', a)); gr.addColorStop(0.76, rgba('7,10,9', a)); gr.addColorStop(1, rgba(mix('10,30,26', VERD, 0.45 * o.lightR), a));
  c.fillStyle = gr; c.fill();
  /* the ears, set back, mostly behind the hair */
  [-1, 1].forEach((s) => {
    const light = s < 0 ? TYR_HI : VERD_HI, lit = s < 0 ? o.lightL : o.lightR;
    c.beginPath(); c.moveTo(s * 0.52, -0.2); c.bezierCurveTo(s * 0.64, -0.27, s * 0.7, -0.12, s * 0.668, 0.02); c.bezierCurveTo(s * 0.65, 0.1, s * 0.62, 0.2, s * 0.575, 0.21); c.quadraticCurveTo(s * 0.54, 0.21, s * 0.52, 0.16); c.closePath();
    const eg = c.createLinearGradient(s * 0.52, 0, s * 0.7, 0);
    eg.addColorStop(0, rgba('8,8,8', a)); eg.addColorStop(1, rgba(mix(s < 0 ? '120,36,84' : '34,110,88', light, 0.3 * clamp01(lit - 0.5)), a));
    c.fillStyle = eg; c.fill();
    c.strokeStyle = rgba(light, a * 0.6 * clamp01(lit)); c.lineWidth = Math.max(0.009, o.px); c.stroke();
    c.beginPath(); c.moveTo(s * 0.575, -0.15); c.bezierCurveTo(s * 0.65, -0.16, s * 0.655, 0.0, s * 0.6, 0.1);
    c.strokeStyle = rgba('3,4,4', a * 0.8); c.lineWidth = Math.max(0.012, o.px); c.stroke();
  });
}

function neck(c: CanvasRenderingContext2D, o: GorgonState) {
  const a = o.face;
  if (a <= 0.003) return;
  /* long and slender, widening a little to the cut */
  const side = (s: number, rev = false) => {
    if (!rev) { c.lineTo(s * 0.3, 0.66); c.bezierCurveTo(s * 0.25, 0.9, s * 0.238, 1.12, s * 0.272, CUT_Y); }
    else { c.lineTo(s * 0.272, CUT_Y); c.bezierCurveTo(s * 0.238, 1.12, s * 0.25, 0.9, s * 0.3, 0.66); }
  };
  c.beginPath(); c.moveTo(-0.3, 0.66); side(-1); side(1, true); c.closePath();
  const gr = c.createLinearGradient(-0.27, 0, 0.27, 0);
  gr.addColorStop(0, rgba(mix('120,36,84', TYR_HI, 0.5 * clamp01(o.lightL * 0.8)), a)); gr.addColorStop(0.16, rgba('84,24,58', a)); gr.addColorStop(0.4, rgba('16,8,13', a)); gr.addColorStop(0.6, rgba('7,13,11', a)); gr.addColorStop(0.84, rgba('24,76,62', a)); gr.addColorStop(1, rgba(mix('40,120,96', VERD_HI, 0.5 * clamp01(o.lightR * 0.8)), a));
  c.fillStyle = gr; c.fill();
  c.save(); c.clip();
  /* the jaw's shadow on it */
  const sh = c.createLinearGradient(0, 0.8, 0, 1.14); sh.addColorStop(0, rgba('0,0,0', 0.94 * a)); sh.addColorStop(0.5, rgba('0,0,0', 0.45 * a)); sh.addColorStop(1, rgba('0,0,0', 0));
  c.fillStyle = sh; c.fillRect(-0.3, 0.7, 0.6, 0.52);
  /* engraved rings round the column, closer together toward the dark middle, and the two cords that run down to the pit of the throat */
  for (let i = 0; i < 9; i++) {
    const y = 1.0 + i * 0.044;
    [-1, 1].forEach((s) => {
      c.beginPath(); c.moveTo(s * 0.28, y - 0.03); c.quadraticCurveTo(s * 0.15, y + 0.03, s * 0.03, y + 0.04);
      c.strokeStyle = rgba(s < 0 ? '244,196,218' : '190,246,224', a * (0.1 + 0.022 * i) * clamp01(s < 0 ? o.lightL : o.lightR)); c.lineWidth = Math.max(0.0045, o.px * 0.8); c.stroke();
    });
  }
  [-1, 1].forEach((s) => {
    c.beginPath(); c.moveTo(s * 0.23, 0.88); c.bezierCurveTo(s * 0.2, 1.05, s * 0.12, 1.22, s * 0.045, CUT_Y - 0.03);
    c.strokeStyle = rgba('0,0,0', a * 0.55); c.lineWidth = 0.02; c.stroke();
    c.beginPath(); c.moveTo(s * 0.245, 0.9); c.bezierCurveTo(s * 0.215, 1.06, s * 0.135, 1.23, s * 0.06, CUT_Y - 0.03);
    c.strokeStyle = rgba(s < 0 ? TYR_HI : VERD_HI, a * 0.26 * clamp01(s < 0 ? o.lightL : o.lightR)); c.lineWidth = Math.max(0.006, o.px); c.stroke();
  });
  c.restore();
  /* the cut: the section of the neck, seen a little from below */
  c.beginPath(); c.ellipse(0, CUT_Y, 0.27, 0.072, 0, 0, TAU);
  const cg = c.createRadialGradient(0, CUT_Y, 0.02, 0, CUT_Y, 0.26);
  cg.addColorStop(0, rgba('96,22,50', a)); cg.addColorStop(0.7, rgba('64,14,36', a)); cg.addColorStop(1, rgba('30,8,18', a));
  c.fillStyle = cg; c.fill();
  c.strokeStyle = rgba('170,120,130', a * 0.8); c.lineWidth = Math.max(0.01, o.px * 1.2); c.stroke();
  c.save(); c.beginPath(); c.ellipse(0, CUT_Y, 0.25, 0.06, 0, 0, TAU); c.clip();
  for (let i = 0; i < 22; i++) { const th = (i / 22) * TAU; c.beginPath(); c.moveTo(Math.cos(th) * 0.08, CUT_Y + Math.sin(th) * 0.022); c.lineTo(Math.cos(th) * 0.25, CUT_Y + Math.sin(th) * 0.06); c.strokeStyle = rgba('150,50,80', a * 0.4); c.lineWidth = Math.max(0.005, o.px * 0.8); c.stroke(); }
  c.restore();
  /* the spine and the windpipe */
  c.beginPath(); c.ellipse(0, CUT_Y - 0.024, 0.048, 0.02, 0, 0, TAU); c.fillStyle = rgba('204,196,170', a); c.fill(); c.strokeStyle = rgba('40,20,26', a); c.lineWidth = Math.max(0.006, o.px); c.stroke();
  c.beginPath(); c.ellipse(0, CUT_Y - 0.024, 0.017, 0.007, 0, 0, TAU); c.fillStyle = rgba('60,30,36', a); c.fill();
  c.beginPath(); c.ellipse(0, CUT_Y + 0.028, 0.03, 0.013, 0, 0, TAU); c.fillStyle = rgba('14,6,10', a); c.fill(); c.strokeStyle = rgba('190,150,150', a * 0.9); c.lineWidth = Math.max(0.007, o.px); c.stroke();
  /* the two vessels: a wall and a lumen each, the left one tyrian, the right verdigris */
  VESSEL.forEach(([x, y], i) => {
    const hi = i ? VERD_HI : TYR_HI, lo = i ? VERD : TYR;
    c.beginPath(); c.ellipse(x, y, 0.048, 0.026, 0, 0, TAU); c.fillStyle = rgba(mix(lo, '8,8,8', 0.5), a); c.fill();
    c.strokeStyle = rgba(hi, a); c.lineWidth = Math.max(0.014, o.px * 1.5); c.stroke();
    c.beginPath(); c.ellipse(x, y + 0.004, 0.026, 0.013, 0, 0, TAU); c.fillStyle = rgba(mix(lo, hi, 0.5), a * 0.9); c.fill();
  });
}

/* ------------------------------------------------------------------ */
/* the serpents                                                        */
/* ------------------------------------------------------------------ */

type Snake = { x: number; y: number; ang: number; len: number; r: number; curl: number; wave: number; freq: number; ph: number; sp: number; layer: 0 | 1 | 2; n: number; sway: number };
const SNAKES: Snake[] = [];
(() => {
  const add = (deg: number, layer: 0 | 1 | 2, len: number, r: number, curl: number, o: Partial<Snake> = {}) => {
    const a = (deg * Math.PI) / 180, i = SNAKES.length;
    SNAKES.push({ x: Math.cos(a) * 0.5, y: -0.34 - Math.sin(a) * 0.52, ang: -a, len, r, curl, wave: 0.9 + hash(i * 3.1) * 0.5, freq: 1.7 + hash(i * 5.3) * 1.2, ph: hash(i * 7.7) * TAU, sp: 0.16 + hash(i * 2.3) * 0.2, layer, n: 34, sway: 0.16, ...o });
  };
  /* far: long bodies behind the head. The two that leave the plate at its top corners go out in a curve. */
  add(158, 0, 2.5, 0.066, 1.25, { wave: 1.2, freq: 1.5 }); add(22, 0, 2.5, 0.066, -1.25, { wave: 1.2, freq: 1.5 });
  add(140, 0, 1.8, 0.06, -0.9, { wave: 1.3 }); add(40, 0, 1.8, 0.06, 0.9, { wave: 1.3 });
  add(116, 0, 1.6, 0.058, 0.9); add(64, 0, 1.6, 0.058, -0.9); add(90, 0, 1.45, 0.056, 0.5);
  /* far, hanging: two long ones down behind the ears and the neck, like hair on the shoulders, their heads turned out */
  add(190, 0, 1.75, 0.07, -0.85, { x: -0.5, y: -0.2, ang: Math.PI * 0.53, wave: 1.1, freq: 1.6, sway: 0.07 });
  add(-10, 0, 1.75, 0.07, 0.85, { x: 0.5, y: -0.2, ang: Math.PI * 0.47, wave: 1.1, freq: 1.6, sway: 0.07 });
  /* middle: round the silhouette, thicker */
  add(163, 1, 1.2, 0.078, 1.0); add(17, 1, 1.2, 0.078, -1.0);
  add(135, 1, 1.15, 0.08, -0.7); add(45, 1, 1.15, 0.08, 0.7);
  add(104, 1, 1.1, 0.078, 1.0); add(76, 1, 1.1, 0.078, -1.0);
  /* middle, hanging: a lock down each side of the face, over the ear and along the jaw, lifting its head beside the chin */
  add(200, 1, 1.3, 0.08, 0.95, { x: -0.56, y: -0.36, ang: Math.PI * 0.56, wave: 0.9, freq: 1.5, sway: 0.06 });
  add(-20, 1, 1.3, 0.08, -0.95, { x: 0.56, y: -0.36, ang: Math.PI * 0.44, wave: 0.9, freq: 1.5, sway: 0.06 });
  /* near: three that come forward over the hairline and lift their heads beside the temples */
  add(128, 2, 1.0, 0.07, 1.5, { x: -0.2, y: -0.74, ang: Math.PI * 0.62, wave: 0.5 });
  add(52, 2, 1.0, 0.07, -1.5, { x: 0.2, y: -0.74, ang: Math.PI * 0.38, wave: 0.5 });
  add(90, 2, 0.74, 0.064, 1.9, { x: 0.02, y: -0.8, ang: Math.PI * 0.42, wave: 0.4 });
})();

export type GorgonState = {
  /** 0 to 1 each: the eyes come first, then the face, then the hair. */
  eyes: number; face: number; hair: number;
  /** The two lights; 1 is rest, more is a flare. */
  lightL: number; lightR: number;
  /** A clock per serpent (seconds), stopped when a vial is chosen. */
  clocks: number[];
  /** 0 to 1: the eyes go to stone with the patient. */
  stone?: number;
  /** One CSS pixel in head units. */
  px: number;
};
export function gorgonClocks() { return SNAKES.map((s) => s.ph * 3); }
/** Advance the serpents' clocks: each at its own pace, all slowing to nothing as `motion` goes to 0. */
export function tickSnakes(clocks: number[], dt: number, motion: number) { for (let i = 0; i < clocks.length; i++) clocks[i] += dt * SNAKES[i].sp * motion; }

function snakes(c: CanvasRenderingContext2D, layer: number, o: GorgonState) {
  const a = o.hair;
  if (a <= 0.003) return;
  SNAKES.forEach((s, i) => {
    if (s.layer !== layer) return;
    const t = o.clocks[i] ?? 0, grown = smooth(seg(a, layer * 0.12, 0.7 + layer * 0.15));
    if (grown <= 0.02) return;
    const [xs, ys] = writhe(s.x, s.y, s.ang, s.len * (0.35 + 0.65 * grown), s.n, { curl: s.curl, wave: s.wave, freq: s.freq, t: t * 2.4, phase: s.ph, sway: s.sway });
    const left = xs[xs.length - 1] < 0, lit = left ? o.lightL : o.lightR, far = layer === 0 ? 0.55 : layer === 1 ? 0.85 : 1;
    const light = left ? TYR_HI : VERD_HI;
    if (layer === 2) {
      /* its shadow on the brow */
      c.beginPath(); for (let k = 0; k < xs.length; k++) { if (k) c.lineTo(xs[k] + 0.012, ys[k] + 0.04); else c.moveTo(xs[k] + 0.012, ys[k] + 0.04); }
      c.strokeStyle = rgba('0,0,0', 0.42 * a); c.lineWidth = s.r * 2.5; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke();
    }
    serpent(c, xs, ys, {
      r: s.r, px: o.px, a: clamp01(a * 1.4), seed: i * 9, detail: layer === 0 ? 0.5 : 1, swell: 0.5,
      body: mix('8,14,12', mix('22,58,48', left ? '52,26,44' : '22,66,54', 0.45), far),
      back: mix('14,26,22', mix(VERD, light, 0.55), far * clamp01(0.55 + 0.3 * lit)),
      belly: mix('40,40,34', '206,198,160', far), mark: '8,12,10', speck: mix('60,60,52', BONE, far),
      eye: mix('150,140,90', '244,224,150', far), flick: Math.pow(Math.max(0, Math.sin(t * 5.1 + s.ph * 2)), 10),
    });
  });
}

/* the coils that lie across the crown, so the skull is never bare: bodies without heads, their ends under the others. The lowest is the hairline, an arch that comes down at the temples. */
function crown(c: CanvasRenderingContext2D, o: GorgonState) {
  const a = o.hair;
  if (a <= 0.003) return;
  const arcs: [number, number, number, number, number][] = [[0.02, -0.9, 0.26, 0.08, 0.056], [-0.03, -0.8, 0.4, 0.12, 0.062], [0.02, -0.68, 0.52, 0.14, 0.068], [0, -0.42, 0.6, 0.3, 0.07]];
  arcs.forEach(([cx, cy, rx, ry, r], i) => {
    const xs: number[] = [], ys: number[] = [], n = 24, wob = (o.clocks[i] ?? 0) * 1.3;
    for (let k = 0; k < n; k++) { const th = Math.PI * (1.02 + (0.96 * k) / (n - 1)); xs.push(cx + Math.cos(th) * rx + 0.012 * Math.sin(k * 0.9 + wob)); ys.push(cy + Math.sin(th) * ry + 0.014 * Math.sin(k * 1.3 + i + wob)); }
    if (i % 2) { xs.reverse(); ys.reverse(); }
    serpent(c, xs, ys, { r, px: o.px, a: clamp01(a * 1.4), head: false, seed: 40 + i * 5, body: '20,52,44', back: mix(VERD, i % 2 ? TYR_HI : VERD_HI, 0.4), belly: '190,184,150', mark: '8,12,10' });
  });
}

/* ------------------------------------------------------------------ */
/* the head                                                            */
/* ------------------------------------------------------------------ */

/** Paint the head at (cx, cy), `S` pixels to the unit. */
export function gorgonHead(c: CanvasRenderingContext2D, cx: number, cy: number, S: number, o: GorgonState) {
  if (layers === undefined) layers = build();
  c.save();
  c.translate(cx, cy); c.scale(S, S);
  snakes(c, 0, o);
  skull(c, o);
  neck(c, o);
  snakes(c, 1, o);
  const f = o.face;
  if (f > 0.003) {
    /* the head's own darkness first, so nothing behind shows through it */
    outlinePath(c); c.fillStyle = rgba('6,7,7', f); c.fill();
    if (layers) {
      const w = GW / SC, h = GH / SC;
      c.globalAlpha = f; c.drawImage(layers.base, X0, Y0, w, h);
      c.globalCompositeOperation = 'lighter';
      const lay = (cv: HTMLCanvasElement, k: number) => { c.globalAlpha = clamp01(f * Math.min(1, k)); c.drawImage(cv, X0, Y0, w, h); if (k > 1) { c.globalAlpha = clamp01(f * (k - 1) * 0.5);c.drawImage(cv, X0, Y0, w, h); } };
      lay(layers.l, o.lightL); lay(layers.r, o.lightR);
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    }
    outlinePath(c); c.strokeStyle = rgba('2,3,3', f * 0.9); c.lineWidth = Math.max(0.01, o.px * 1.1); c.stroke();
    features(c, f, o.lightL, o.lightR, o.px);
  }
  eye(c, -1, o.eyes, 0.5 + 0.5 * o.lightL, o.px, o.stone ?? 0);
  eye(c, 1, o.eyes, 0.5 + 0.5 * o.lightR, o.px, o.stone ?? 0);
  crown(c, o);
  snakes(c, 2, o);
  c.restore();
}
