/**
 * True Amazons, step VII: the Gorgon's head, as a carved thing.
 *
 * Μέδουσα, "the ruler": a severe face that never smiles. Heavy lids, a
 * level gaze straight out, a closed straight mouth, a strong brow and
 * cheekbones. It is built the way limen/head.ts builds the Janus head, a
 * volume with engraver's lines following its planes, but frontal: the
 * volume is a small height field (skull, brow, sockets, nose, cheekbones,
 * lips, chin) lit once from each side into its own layer, tyrian from the
 * side that kills and verdigris from the side that raises, so the seam of
 * the two lights runs down the middle of the face and either side can
 * flare on its own. The eyes, brows, nostrils and mouth are cut over it
 * in line, and the serpents are bodies (paint.ts) at three depths.
 *
 * Left and right are the page's: the left vial, the left vein and the
 * tyrian light are all on the reader's left.
 *
 * Everything is drawn in the head's own units: 0,0 is between the eyes,
 * the chin is near y = 1, the hairline near y = -0.62.
 */
import { TAU, clamp01, halo, hash, lerp, smooth, seg } from '../kit';
import { BONE, TYR, TYR_HI, VERD, VERD_HI, mix, rgba, serpent, writhe } from './paint';

/* ------------------------------------------------------------------ */
/* the volume                                                          */
/* ------------------------------------------------------------------ */

/* half the face's width at each height: brow, cheekbone, a jaw with some corner to it, the chin */
const WIDTH: [number, number][] = [[-0.88, 0], [-0.84, 0.2], [-0.76, 0.36], [-0.62, 0.5], [-0.42, 0.585], [-0.2, 0.62], [0, 0.63], [0.18, 0.61], [0.36, 0.56], [0.52, 0.49], [0.66, 0.405], [0.78, 0.31], [0.88, 0.215], [0.95, 0.125], [0.99, 0]];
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

/** How far the surface stands toward the viewer at a point of the face. */
function height(x: number, y: number) {
  const hw = halfW(y);
  if (hw <= 0 || Math.abs(x) >= hw) return 0;
  const u = x / hw;
  /* the mask of the face: flat in front, turning quickly at the sides, rounding off at crown and chin */
  let h = 0.3 * Math.pow(1 - u * u, 0.4) * (0.6 + 0.4 * Math.sqrt(hw / 0.63));
  h += 0.035 * g(x, y, 0, -0.5, 0.42, 0.2);                    /* the forehead */
  h += 0.07 * g2(x, y, 0.29, -0.232, 0.19, 0.046);             /* the brow, heavy and level */
  h += 0.045 * g2(x, y, 0.12, -0.212, 0.08, 0.05);
  h += 0.03 * g(x, y, 0, -0.22, 0.07, 0.075);
  h -= 0.06 * g2(x, y, 0.27, -0.1, 0.15, 0.07);              /* the sockets under it */
  h += 0.034 * g2(x, y, 0.268, -0.082, 0.11, 0.06);            /* the eyeball under its lid */
  /* the nose: a narrow straight bridge widening to the tip, cut off square underneath */
  const ny = clamp01((y + 0.26) / 0.6), under = sstep(0.365, 0.325, y) * sstep(-0.32, -0.2, y);
  h += (0.05 + 0.17 * Math.pow(ny, 1.25)) * Math.exp(-((x / (0.03 + 0.036 * ny)) ** 2)) * under;
  h += 0.06 * g(x, y, 0, 0.275, 0.07, 0.06) * under;
  h += 0.045 * g2(x, y, 0.086, 0.3, 0.042, 0.04) * sstep(0.37, 0.33, y);
  h += 0.046 * g2(x, y, 0.42, 0.16, 0.17, 0.2);               /* the cheekbones, high */
  h -= 0.026 * g2(x, y, 0.39, 0.46, 0.13, 0.17);                /* and the hollow under them */
  h -= 0.008 * g2(x, y, 0.2, 0.44, 0.045, 0.1);
  h -= 0.012 * g(x, y, 0, 0.43, 0.024, 0.05);
  h += 0.05 * g2(x, y, 0.05, 0.512, 0.08, 0.03);             /* the upper lip, two planes */
  h += 0.03 * g(x, y, 0, 0.52, 0.17, 0.03);
  h -= 0.05 * g(x, y, 0, 0.562, 0.21, 0.012);                  /* the mouth, shut */
  h += 0.076 * g(x, y, 0, 0.618, 0.118, 0.042);                 /* the lower lip */
  h -= 0.038 * g(x, y, 0, 0.71, 0.12, 0.04);
  h += 0.05 * g(x, y, 0, 0.84, 0.17, 0.11);                  /* the chin */
  h += 0.022 * g2(x, y, 0.37, 0.64, 0.1, 0.12);                /* the corner of the jaw */
  return h;
}

/* the layers are built once, on a grid, and laid down scaled */
const X0 = -0.8, Y0 = -1.1, SC = 150, GW = 240, GH = 330, UP = 2;
type Layers = { base: HTMLCanvasElement; l: HTMLCanvasElement; r: HTMLCanvasElement } | null;
let layers: Layers | undefined;

function inEye(x: number, y: number) { return ((Math.abs(x) - 0.27) / 0.165) ** 2 + ((y + 0.092) / 0.075) ** 2 < 1; }
function inMouth(x: number, y: number) { return (x / 0.2) ** 2 + ((y - 0.585) / 0.1) ** 2 < 1; }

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
  /* a light from each side, a little above, grazing the front of the face */
  const ln = Math.hypot(0.84, 0.4, 0.27), lx = 0.84 / ln, ly = -0.4 / ln, lz = 0.27 / ln, hm = Math.hypot(lx, ly);
  for (let j = 1; j < GH - 1; j++) for (let i = 1; i < GW - 1; i++) {
    const k = j * GW + i, x = X0 + (i + 0.5) / SC, y = Y0 + (j + 0.5) / SC, hw = halfW(y);
    const cover = clamp01((hw - Math.abs(x)) * SC);
    if (cover <= 0) continue;
    const dx = (H[k + 1] - H[k - 1]) * SC * 0.5 * K, dy = (H[k + GW] - H[k - GW]) * SC * 0.5 * K;
    const nl = Math.hypot(dx, dy, 1), nx = -dx / nl, ny = -dy / nl, nz = 1 / nl;
    const side = (s: number) => {
      const d = Math.max(0, nx * s * lx + ny * ly + nz * lz);
      /* each light keeps to its own half: the seam is where neither reaches */
      const own = 0.05 + 0.95 * sstep(0.1, -0.1, x * s * -1);
      /* what stands between this point and the light: the brow over the socket, the cheekbone over the hollow */
      let occ = 0;
      for (let t = 1; t <= 20; t++) {
        const ii = Math.round(i + (s * lx / hm) * t * 1.5), jj = Math.round(j + (ly / hm) * t * 1.5);
        if (ii < 0 || jj < 0 || ii >= GW || jj >= GH) break;
        const over = H[jj * GW + ii] * K - (H[k] * K + ((t * 1.5) / SC) * (lz / hm));
        if (over > occ) occ = over;
      }
      const lit = 1 - 0.6 * clamp01(occ * 22);
      const hx = s * lx, hy = ly, hz = lz + 1, hl = Math.hypot(hx, hy, hz);
      const sp = Math.pow(Math.max(0, (nx * hx + ny * hy + nz * hz) / hl), 26);
      return clamp01((Math.pow(d, 3) * 1.75 + sp * 0.5) * own * lit);
    };
    const il = side(-1), ir = side(1);
    IL[k] = il; IR[k] = ir;
    const key = Math.max(0, ny * -0.5 + nz * 0.866), o = k * 4, v = 7 + 62 * key * key * key;
    img[0].data[o] = v * 0.96; img[0].data[o + 1] = v; img[0].data[o + 2] = v * 0.93; img[0].data[o + 3] = 255 * cover;
    const put = (d: Uint8ClampedArray, it: number, lo: number[], mid: number[], hi: number[]) => {
      const t = clamp01(it), a = t < 0.55 ? lo : mid, b = t < 0.55 ? mid : hi, q = t < 0.55 ? t / 0.55 : (t - 0.55) / 0.45;
      d[o] = lerp(a[0], b[0], q); d[o + 1] = lerp(a[1], b[1], q); d[o + 2] = lerp(a[2], b[2], q); d[o + 3] = 255 * clamp01(it * 2.2) * cover;
    };
    put(img[1].data, il, [44, 10, 30], [146, 48, 100], [240, 178, 206]);
    put(img[2].data, ir, [10, 40, 33], [48, 138, 110], [168, 236, 208]);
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
  /* the engraver's lines, cut into each light's own layer: meridians that bow with the mask, and rungs across them that ride up over every form */
  [-1, 1].forEach((s) => {
    const c = big[s < 0 ? 1 : 2].getContext('2d'), arr = s < 0 ? IL : IR, hi = s < 0 ? '244,196,218' : '190,246,224';
    if (!c) return;
    c.setTransform(SC * UP, 0, 0, SC * UP, -X0 * SC * UP, -Y0 * SC * UP);
    c.lineCap = 'round';
    const cut = (x0: number, y0: number, x1: number, y1: number, a: number, w: number) => {
      if (a <= 0.02) return;
      c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.strokeStyle = 'rgba(' + hi + ',' + clamp01(a).toFixed(3) + ')'; c.lineWidth = w; c.stroke();
    };
    for (let j = 7; j < 12; j++) {
      const u = 0.1 + 0.86 * Math.pow(j / 11, 0.85);
      let px = 0, py = 0, on = false;
      for (let y = -0.86; y <= 0.985; y += 0.016) {
        const hw = halfW(y), x = s * hw * u - s * 0.035 * Math.sin((y + 0.2) * 2.2) * (1 - u);
        const skip = hw <= 0 || inEye(x, y) || inMouth(x, y) || (Math.abs(x) < 0.125 && y > 0.08 && y < 0.38);
        if (on && !skip) { const it = I(arr, x, y); cut(px, py, x, y, 0.3 * it, 0.004 + 0.003 * it); }
        px = x; py = y; on = !skip;
      }
    }
    for (let y0 = -0.74; y0 <= 0.98; y0 += 0.038) {
      let px = 0, py = 0, on = false;
      for (let ax = 0.02; ax < 0.64; ax += 0.016) {
        const x = s * ax, hw = halfW(y0);
        const y = y0 - 0.2 * height(x, y0) + 0.07;
        const skip = ax >= hw - 0.012 || inEye(x, y) || inMouth(x, y);
        if (on && !skip) { const it = I(arr, x, y); cut(px, py, x, y, 0.05 + 0.3 * it, 0.004 + 0.003 * it); }
        px = x; py = y; on = !skip;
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
  for (let y = -0.875; y <= 0.988; y += 0.02) { const x = halfW(y); if (first) { c.moveTo(x, y); first = false; } else c.lineTo(x, y); }
  for (let y = 0.988; y >= -0.875; y -= 0.02) c.lineTo(-halfW(y), y);
  c.closePath();
}

/** One eye: `s` is -1 for the eye on the reader's left. `a` brings it up; `lit` is that side's light. */
function eye(c: CanvasRenderingContext2D, s: number, a: number, lit: number, px: number, stone: number) {
  if (a <= 0.003) return;
  c.save();
  c.translate(s * 0.27, -0.082); c.scale(1.24, 1.24);
  /* the almond: inner corner low, outer a touch higher; the upper lid sits heavy across the top of the iris */
  const almond = () => {
    c.beginPath();
    c.moveTo(-s * 0.128, 0.016);
    c.bezierCurveTo(-s * 0.07, -0.05, s * 0.05, -0.058, s * 0.134, -0.012);
    c.bezierCurveTo(s * 0.07, 0.05, -s * 0.05, 0.056, -s * 0.128, 0.016);
    c.closePath();
  };
  const light = s < 0 ? TYR_HI : VERD_HI;
  halo(c, 0, 0, 0.2, mix(BONE, light, 0.35), 0.1 * a);
  almond();
  const gw = c.createLinearGradient(0, -0.05, 0, 0.05);
  gw.addColorStop(0, rgba('58,60,56', a)); gw.addColorStop(0.45, rgba(mix('168,170,158', '120,122,116', stone), a)); gw.addColorStop(1, rgba('132,134,124', a));
  c.fillStyle = gw; c.fill();
  c.save(); almond(); c.clip();
  /* the iris: pale, ringed dark, looking straight out */
  const gi = c.createRadialGradient(0, -0.004, 0.006, 0, -0.004, 0.062);
  gi.addColorStop(0, rgba(mix('200,214,204', '150,152,146', stone), a)); gi.addColorStop(0.55, rgba(mix('232,240,228', '172,174,166', stone), a)); gi.addColorStop(0.86, rgba(mix(mix('176,206,196', light, 0.25), '120,122,116', stone), a)); gi.addColorStop(1, rgba('30,44,40', a));
  c.beginPath(); c.arc(0, -0.004, 0.062, 0, TAU); c.fillStyle = gi; c.fill();
  c.lineWidth = 0.011; c.strokeStyle = rgba('8,12,11', a * 0.95); c.stroke();
  for (let i = 0; i < 18; i++) { const th = (i / 18) * TAU + 0.2; c.beginPath(); c.moveTo(Math.cos(th) * 0.03, -0.004 + Math.sin(th) * 0.03); c.lineTo(Math.cos(th) * 0.054, -0.004 + Math.sin(th) * 0.054); c.strokeStyle = rgba('70,96,90', a * 0.35); c.lineWidth = 0.004; c.stroke(); }
  c.beginPath(); c.arc(0, -0.004, 0.0235, 0, TAU); c.fillStyle = rgba('3,4,4', a); c.fill();
  /* the lid's shadow across the top of the eye */
  const gs = c.createLinearGradient(0, -0.06, 0, 0.0);
  gs.addColorStop(0, rgba('4,5,5', a * 0.85)); gs.addColorStop(1, rgba('4,5,5', 0));
  c.fillStyle = gs; c.fillRect(-0.15, -0.07, 0.3, 0.075);
  /* the catchlight: hard, square-cut, the same side in both eyes */
  c.fillStyle = rgba('255,255,255', a);
  c.beginPath(); c.moveTo(-0.03, -0.031); c.lineTo(-0.009, -0.034); c.lineTo(-0.007, -0.014); c.lineTo(-0.028, -0.011); c.closePath(); c.fill();
  c.beginPath(); c.arc(0.024, 0.018, 0.0055, 0, TAU); c.fillStyle = rgba('255,255,255', a * 0.7); c.fill();
  c.restore();
  /* the lids: the upper one a weight, its fold above it; the lower one a fine edge */
  c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(-s * 0.136, 0.02); c.bezierCurveTo(-s * 0.07, -0.052, s * 0.05, -0.062, s * 0.146, -0.016);
  c.strokeStyle = rgba('4,5,5', a); c.lineWidth = Math.max(0.021, px * 1.6); c.stroke();
  c.beginPath(); c.moveTo(s * 0.146, -0.016); c.lineTo(s * 0.168, -0.024); c.lineWidth = Math.max(0.012, px * 1.2); c.stroke();
  c.beginPath(); c.moveTo(-s * 0.12, 0.022); c.bezierCurveTo(-s * 0.05, 0.058, s * 0.07, 0.052, s * 0.134, -0.01);
  c.strokeStyle = rgba('6,8,8', a * 0.8); c.lineWidth = Math.max(0.008, px * 1.1); c.stroke();
  c.beginPath(); c.moveTo(-s * 0.118, 0.03); c.bezierCurveTo(-s * 0.05, 0.067, s * 0.07, 0.062, s * 0.125, 0.004);
  c.strokeStyle = rgba(mix(BONE, light, 0.5), a * 0.22 * lit); c.lineWidth = Math.max(0.006, px); c.stroke();
  /* the lid itself, a plane that takes the light, and the fold over it */
  c.beginPath(); c.moveTo(-s * 0.13, 0.004); c.bezierCurveTo(-s * 0.07, -0.066, s * 0.05, -0.078, s * 0.146, -0.03);
  c.strokeStyle = rgba(mix(BONE, light, 0.55), a * 0.3 * lit); c.lineWidth = Math.max(0.012, px * 1.2); c.stroke();
  c.beginPath(); c.moveTo(-s * 0.135, -0.022); c.bezierCurveTo(-s * 0.07, -0.094, s * 0.06, -0.104, s * 0.16, -0.05);
  c.strokeStyle = rgba('4,5,5', a * 0.85); c.lineWidth = Math.max(0.009, px * 1.1); c.stroke();
  c.restore();
}

function features(c: CanvasRenderingContext2D, a: number, litL: number, litR: number, px: number) {
  if (a <= 0.003) return;
  c.lineCap = 'round'; c.lineJoin = 'round';
  [-1, 1].forEach((s) => {
    const lit = s < 0 ? litL : litR, light = s < 0 ? TYR_HI : VERD_HI;
    /* the brow: low, level, heaviest toward the nose */
    c.beginPath();
    c.moveTo(s * 0.07, -0.186); c.bezierCurveTo(s * 0.18, -0.236, s * 0.36, -0.256, s * 0.52, -0.2);
    c.bezierCurveTo(s * 0.37, -0.226, s * 0.2, -0.208, s * 0.082, -0.158);
    c.closePath(); c.fillStyle = rgba('4,5,5', a * 0.95); c.fill();
    c.beginPath(); c.moveTo(s * 0.09, -0.212); c.bezierCurveTo(s * 0.19, -0.258, s * 0.34, -0.278, s * 0.49, -0.224);
    c.strokeStyle = rgba(mix(BONE, light, 0.5), a * 0.26 * lit); c.lineWidth = Math.max(0.007, px); c.stroke();
    /* the wing of the nose and the nostril */
    c.beginPath(); c.moveTo(s * 0.118, 0.262); c.bezierCurveTo(s * 0.158, 0.288, s * 0.15, 0.342, s * 0.098, 0.35);
    c.strokeStyle = rgba('4,5,5', a * 0.8); c.lineWidth = Math.max(0.009, px * 1.1); c.stroke();
    c.beginPath(); c.ellipse(s * 0.06, 0.345, 0.033, 0.013, s * -0.25, 0, TAU); c.fillStyle = rgba('3,3,3', a * 0.92); c.fill();
    /* the fold from the nose toward the mouth, barely */
    c.beginPath(); c.moveTo(s * 0.165, 0.36); c.quadraticCurveTo(s * 0.215, 0.44, s * 0.225, 0.52);
    c.strokeStyle = rgba('4,5,5', a * 0.12); c.lineWidth = Math.max(0.006, px); c.stroke();
  });
  c.beginPath(); c.moveTo(-0.05, 0.362); c.quadraticCurveTo(0, 0.378, 0.05, 0.362);
  c.strokeStyle = rgba('4,5,5', a * 0.7); c.lineWidth = Math.max(0.008, px); c.stroke();
  /* the mouth: closed and straight, the corners level, never lifted */
  const lips = c.createLinearGradient(-0.2, 0, 0.2, 0);
  lips.addColorStop(0, rgba(TYR, a * 0.6 * litL)); lips.addColorStop(0.5, rgba('30,12,22', a * 0.55)); lips.addColorStop(1, rgba('40,84,70', a * 0.55 * litR));
  c.beginPath();
  c.moveTo(-0.18, 0.566); c.bezierCurveTo(-0.11, 0.52, -0.066, 0.488, -0.042, 0.494); c.quadraticCurveTo(0, 0.518, 0.042, 0.494);
  c.bezierCurveTo(0.066, 0.488, 0.11, 0.52, 0.18, 0.566);
  c.bezierCurveTo(0.11, 0.682, -0.11, 0.682, -0.18, 0.566); c.closePath();
  c.fillStyle = lips; c.fill();
  c.beginPath(); c.moveTo(-0.186, 0.566); c.bezierCurveTo(-0.1, 0.558, -0.05, 0.572, 0, 0.565); c.bezierCurveTo(0.05, 0.572, 0.1, 0.558, 0.186, 0.566);
  c.strokeStyle = rgba('3,3,3', a); c.lineWidth = Math.max(0.017, px * 1.5); c.stroke();
  
  c.beginPath(); c.moveTo(-0.09, 0.676); c.quadraticCurveTo(0, 0.7, 0.09, 0.676);
  c.strokeStyle = rgba('4,5,5', a * 0.55); c.lineWidth = Math.max(0.01, px * 1.1); c.stroke();
}

/* ------------------------------------------------------------------ */
/* the serpents                                                        */
/* ------------------------------------------------------------------ */

type Snake = { x: number; y: number; ang: number; len: number; r: number; curl: number; wave: number; freq: number; ph: number; sp: number; layer: 0 | 1 | 2; n: number };
const SNAKES: Snake[] = [];
(() => {
  const add = (deg: number, layer: 0 | 1 | 2, len: number, r: number, curl: number, o: Partial<Snake> = {}) => {
    const a = (deg * Math.PI) / 180, i = SNAKES.length;
    SNAKES.push({ x: Math.cos(a) * 0.5, y: -0.3 - Math.sin(a) * 0.5, ang: -a, len, r, curl, wave: 0.9 + hash(i * 3.1) * 0.5, freq: 1.7 + hash(i * 5.3) * 1.2, ph: hash(i * 7.7) * TAU, sp: 0.16 + hash(i * 2.3) * 0.2, layer, n: 30, ...o });
  };
  /* far: long bodies behind the head; the two at the sides run out past the edge of the plate */
  add(176, 0, 2.5, 0.062, 0.35, { ang: Math.PI * 1.03, wave: 0.7 }); add(4, 0, 2.5, 0.062, -0.35, { ang: -0.1, wave: 0.7 });
  add(150, 0, 1.75, 0.058, -0.5); add(30, 0, 1.75, 0.058, 0.5);
  add(118, 0, 1.6, 0.056, 0.7); add(62, 0, 1.6, 0.056, -0.7); add(90, 0, 1.45, 0.054, 0.3);
  /* middle: round the silhouette, thicker */
  add(200, 1, 1.25, 0.074, -0.9, { x: -0.56, y: 0.0 }); add(-20, 1, 1.25, 0.074, 0.9, { x: 0.56, y: 0.0 });
  add(163, 1, 1.2, 0.076, 0.8); add(17, 1, 1.2, 0.076, -0.8);
  add(135, 1, 1.15, 0.078, -0.6); add(45, 1, 1.15, 0.078, 0.6);
  add(104, 1, 1.1, 0.076, 0.9); add(76, 1, 1.1, 0.076, -0.9);
  /* near: three that come forward over the brow and lift their heads beside the temples */
  add(128, 2, 1.0, 0.07, 1.5, { x: -0.2, y: -0.72, ang: Math.PI * 0.62, wave: 0.5 });
  add(52, 2, 1.0, 0.07, -1.5, { x: 0.2, y: -0.72, ang: Math.PI * 0.38, wave: 0.5 });
  add(90, 2, 0.74, 0.064, 1.9, { x: 0.02, y: -0.78, ang: Math.PI * 0.42, wave: 0.4 });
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
    const [xs, ys] = writhe(s.x, s.y, s.ang, s.len * (0.35 + 0.65 * grown), s.n, { curl: s.curl, wave: s.wave, freq: s.freq, t: t * 2.4, phase: s.ph, sway: 0.16 });
    const left = xs[xs.length - 1] < 0, lit = left ? o.lightL : o.lightR, far = layer === 0 ? 0.55 : layer === 1 ? 0.85 : 1;
    const light = left ? TYR_HI : VERD_HI;
    if (layer === 2) {
      /* its shadow on the brow */
      c.beginPath(); for (let k = 0; k < xs.length; k++) { if (k) c.lineTo(xs[k] + 0.012, ys[k] + 0.04); else c.moveTo(xs[k] + 0.012, ys[k] + 0.04); }
      c.strokeStyle = rgba('0,0,0', 0.42 * a); c.lineWidth = s.r * 2.5; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke();
    }
    serpent(c, xs, ys, {
      r: s.r, px: o.px, a: clamp01(a * 1.4), seed: i * 9, detail: layer === 0 ? 0.5 : 1,
      body: mix('8,14,12', mix('22,58,48', left ? '52,26,44' : '22,66,54', 0.45), far),
      back: mix('14,26,22', mix(VERD, light, 0.55), far * clamp01(0.55 + 0.3 * lit)),
      belly: mix('40,40,34', '206,198,160', far), mark: '8,12,10', speck: mix('60,60,52', BONE, far),
      eye: mix('150,140,90', '244,224,150', far), flick: Math.pow(Math.max(0, Math.sin(t * 5.1 + s.ph * 2)), 10),
    });
  });
}

/* the coils that lie across the crown, so the skull is never bare: bodies without heads, their ends under the others */
function crown(c: CanvasRenderingContext2D, o: GorgonState) {
  const a = o.hair;
  if (a <= 0.003) return;
  const arcs: [number, number, number, number, number][] = [[0.02, -0.84, 0.26, 0.08, 0.056], [-0.03, -0.74, 0.4, 0.12, 0.062], [0.02, -0.62, 0.52, 0.14, 0.068], [0, -0.4, 0.615, 0.25, 0.072]];
  arcs.forEach(([cx, cy, rx, ry, r], i) => {
    const xs: number[] = [], ys: number[] = [], n = 22, wob = (o.clocks[i] ?? 0) * 1.3;
    for (let k = 0; k < n; k++) { const th = Math.PI * (1.04 + (0.92 * k) / (n - 1)); xs.push(cx + Math.cos(th) * rx + 0.012 * Math.sin(k * 0.9 + wob)); ys.push(cy + Math.sin(th) * ry + 0.014 * Math.sin(k * 1.3 + i + wob)); }
    if (i % 2) { xs.reverse(); ys.reverse(); }
    serpent(c, xs, ys, { r, px: o.px, a: clamp01(a * 1.4), head: false, seed: 40 + i * 5, body: '20,52,44', back: mix(VERD, i % 2 ? TYR_HI : VERD_HI, 0.4), belly: '190,184,150', mark: '8,12,10' });
  });
}

/* ------------------------------------------------------------------ */
/* the neck                                                            */
/* ------------------------------------------------------------------ */

/** Where the two vessels leave the cut, in head units: [left, right]. */
export const VESSEL: [number, number][] = [[-0.23, 1.3], [0.23, 1.3]];
export const CUT_Y = 1.29;

function neck(c: CanvasRenderingContext2D, o: GorgonState) {
  const a = o.face;
  if (a <= 0.003) return;
  c.beginPath(); c.moveTo(-0.34, 0.74); c.bezierCurveTo(-0.33, 1.0, -0.37, 1.14, -0.385, CUT_Y); c.lineTo(0.385, CUT_Y); c.bezierCurveTo(0.37, 1.14, 0.33, 1.0, 0.34, 0.74); c.closePath();
  const gr = c.createLinearGradient(-0.39, 0, 0.39, 0);
  gr.addColorStop(0, rgba(mix('60,18,42', TYR_HI, 0.35 * o.lightL), a)); gr.addColorStop(0.3, rgba('16,13,14', a)); gr.addColorStop(0.5, rgba('7,8,7', a)); gr.addColorStop(0.7, rgba('12,18,15', a)); gr.addColorStop(1, rgba(mix('26,70,58', VERD_HI, 0.35 * o.lightR), a));
  c.fillStyle = gr; c.fill();
  /* the chin's shadow, and the turn of the neck in a few engraved lines */
  const sh = c.createLinearGradient(0, 0.86, 0, 1.16); sh.addColorStop(0, rgba('0,0,0', 0.9 * a)); sh.addColorStop(1, rgba('0,0,0', 0));
  c.fillStyle = sh; c.fillRect(-0.4, 0.74, 0.8, 0.46);
  for (let i = 0; i < 5; i++) [-1, 1].forEach((s) => {
    const x = s * (0.372 - i * 0.036);
    c.beginPath(); c.moveTo(x - s * 0.02, 0.98 + i * 0.02); c.quadraticCurveTo(x + s * 0.012, 1.14, x, CUT_Y - 0.01);
    c.strokeStyle = rgba(s < 0 ? '244,196,218' : '190,246,224', a * (0.34 - i * 0.06) * (s < 0 ? o.lightL : o.lightR)); c.lineWidth = Math.max(0.005, o.px * 0.9); c.stroke();
  });
  /* the cut: the section of the neck, seen a little from below */
  c.beginPath(); c.ellipse(0, CUT_Y, 0.385, 0.094, 0, 0, TAU);
  const cg = c.createRadialGradient(0, CUT_Y, 0.02, 0, CUT_Y, 0.34);
  cg.addColorStop(0, rgba('96,22,50', a)); cg.addColorStop(0.7, rgba('64,14,36', a)); cg.addColorStop(1, rgba('30,8,18', a));
  c.fillStyle = cg; c.fill();
  c.strokeStyle = rgba('170,120,130', a * 0.8); c.lineWidth = Math.max(0.012, o.px * 1.3); c.stroke();
  c.save(); c.beginPath(); c.ellipse(0, CUT_Y, 0.36, 0.08, 0, 0, TAU); c.clip();
  for (let i = 0; i < 26; i++) { const th = (i / 26) * TAU; c.beginPath(); c.moveTo(Math.cos(th) * 0.1, CUT_Y + Math.sin(th) * 0.028); c.lineTo(Math.cos(th) * 0.35, CUT_Y + Math.sin(th) * 0.078); c.strokeStyle = rgba('150,50,80', a * 0.4); c.lineWidth = Math.max(0.005, o.px * 0.8); c.stroke(); }
  c.restore();
  /* the spine and the windpipe */
  c.beginPath(); c.ellipse(0, CUT_Y - 0.03, 0.062, 0.026, 0, 0, TAU); c.fillStyle = rgba('204,196,170', a); c.fill(); c.strokeStyle = rgba('40,20,26', a); c.lineWidth = Math.max(0.006, o.px); c.stroke();
  c.beginPath(); c.ellipse(0, CUT_Y - 0.03, 0.022, 0.009, 0, 0, TAU); c.fillStyle = rgba('60,30,36', a); c.fill();
  c.beginPath(); c.ellipse(0, CUT_Y + 0.034, 0.04, 0.017, 0, 0, TAU); c.fillStyle = rgba('14,6,10', a); c.fill(); c.strokeStyle = rgba('190,150,150', a * 0.9); c.lineWidth = Math.max(0.008, o.px * 1.1); c.stroke();
  /* the two vessels: a wall and a lumen each, the left one tyrian, the right verdigris */
  VESSEL.forEach(([x, y], i) => {
    const hi = i ? VERD_HI : TYR_HI, lo = i ? VERD : TYR;
    c.beginPath(); c.ellipse(x, y, 0.056, 0.03, 0, 0, TAU); c.fillStyle = rgba(mix(lo, '8,8,8', 0.5), a); c.fill();
    c.strokeStyle = rgba(hi, a); c.lineWidth = Math.max(0.016, o.px * 1.6); c.stroke();
    c.beginPath(); c.ellipse(x, y + 0.004, 0.03, 0.015, 0, 0, TAU); c.fillStyle = rgba(mix(lo, hi, 0.5), a * 0.9); c.fill();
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
  neck(c, o);
  snakes(c, 1, o);
  const f = o.face;
  if (f > 0.003) {
    /* the head's own darkness first, so the far serpents do not show through it */
    outlinePath(c); c.fillStyle = rgba('7,8,7', f); c.fill();
    if (layers) {
      const w = GW / SC, h = GH / SC;
      c.globalAlpha = f; c.drawImage(layers.base, X0, Y0, w, h);
      c.globalCompositeOperation = 'lighter';
      const lay = (cv: HTMLCanvasElement, k: number) => { c.globalAlpha = clamp01(f * Math.min(1, k)); c.drawImage(cv, X0, Y0, w, h); if (k > 1) { c.globalAlpha = clamp01(f * (k - 1)); c.drawImage(cv, X0, Y0, w, h); } };
      lay(layers.l, o.lightL); lay(layers.r, o.lightR);
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    }
    outlinePath(c); c.strokeStyle = rgba('3,4,4', f * 0.9); c.lineWidth = Math.max(0.012, o.px * 1.2); c.stroke();
    features(c, f, o.lightL, o.lightR, o.px);
  }
  eye(c, -1, o.eyes, 0.5 + 0.5 * o.lightL, o.px, o.stone ?? 0);
  eye(c, 1, o.eyes, 0.5 + 0.5 * o.lightR, o.px, o.stone ?? 0);
  crown(c, o);
  snakes(c, 2, o);
  c.restore();
}
