/**
 * True Amazons, step VII: the Gorgon's head.
 *
 * Μέδουσα, "the ruler", of the beautiful type: a woman's head in the round,
 * an oval narrowing to a fine chin, high cheekbones, a long straight nose,
 * full lips shut and level, large heavy-lidded eyes set wide. Nothing in
 * the face moves and nothing in it is ugly; what frightens is the stare.
 * The face is let sink into shadow and the pale irises are the brightest
 * thing on the plate. They are ringed in heavy tyrian-purple liner, winged,
 * and it has run: thin uneven drips of it down both cheeks, let down as the
 * step arrives and still after that.
 *
 * It is built the way limen/head.ts builds the Janus head, a volume with
 * engraver's lines following its planes, but frontal: the volume is a small
 * height field: matte skin, pale and a little cool, lit once from each side
 * into its own layer of coloured light, tyrian from the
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
import { TAU, clamp01, halo, hash, smooth, seg } from '../kit';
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
  const K = 1.22;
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
      /* each light keeps to its own half, and the two cross softly at the seam */
      const own = 0.03 + 0.97 * sstep(0.17, -0.2, x * s * -1);
      /* what stands between this point and the light: the brow over the socket, the cheekbone over the hollow, the nose over the cheek */
      let occ = 0;
      for (let t = 1; t <= 20; t++) {
        const ii = Math.round(i + (s * lx / hm) * t * 1.5), jj = Math.round(j + (ly / hm) * t * 1.5);
        if (ii < 0 || jj < 0 || ii >= GW || jj >= GH) break;
        const over = H[jj * GW + ii] * K - (H[k] * K + ((t * 1.5) / SC) * (lz / hm));
        if (over > occ) occ = over;
      }
      const lit = 1 - 0.55 * clamp01(occ * 15);
      const hx = s * lx, hy = ly, hz = lz + 1, hl = Math.hypot(hx, hy, hz);
      /* skin has no mirror in it: only a broad, faint sheen */
      const sp = Math.pow(Math.max(0, (nx * hx + ny * hy + nz * hz) / hl), 5);
      /* the light thrown back up from the slab, into the planes that face down: under the brow, the nose, the lip, the chin */
      const back = Math.pow(Math.max(0, ny * 0.75 + nz * 0.3 + nx * s * 0.2), 2) * 0.1;
      /* the serpents shade the forehead and the jaw falls away: the light is fullest across the cheekbones, beside the eyes */
      const fall = (0.4 + 0.6 * sstep(-0.78, -0.3, y)) * (1 - 0.32 * sstep(0.45, 1, y));
      /* a soft, diffuse falloff, and a little of the colour left in the shadow */
      return clamp01((Math.pow(d, 2.15) * 1.02 + sp * 0.06) * own * lit * fall + back * own + 0.035 * own);
    };
    const il = side(-1), ir = side(1);
    IL[k] = il; IR[k] = ir;
    /* the skin itself: pale and a little cool, as skin is at night, under a faint light from the front */
    const key = Math.max(0, ny * -0.4 + nz * 0.917), o = k * 4;
    const amb = (0.06 + 0.24 * Math.pow(key, 2.2)) * (0.5 + 0.5 * sstep(-0.82, -0.3, y)) * (1 - 0.3 * sstep(0.5, 1, y)) * (0.72 + 0.28 * Math.min(1, il + ir + 0.6));
    img[0].data[o] = 212 * amb; img[0].data[o + 1] = 196 * amb; img[0].data[o + 2] = 198 * amb; img[0].data[o + 3] = 255 * cover;
    /* each light is its colour as that skin returns it; how much of it falls here is the layer's alpha */
    const put = (d: Uint8ClampedArray, it: number, col: number[]) => { d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = 255 * clamp01(it) * cover; };
    put(img[1].data, il, [178, 78, 126]);
    put(img[2].data, ir, [76, 152, 128]);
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
     the lips and cups the chin. They are cut only into the shadows, fine, and closer together the
     deeper the shadow, so the lit skin stays skin. */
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
          /* on skin the lines are a fine hatching, and only where the light does not reach */
          const all = it + I(s < 0 ? IR : IL, x, y);
          if (all < 0.3) cut(px, py, x, y, (between ? 0.07 : 0.13) * (1 - all / 0.3), 0.003);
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

/* the liner: tyrian purple, laid on heavy, and what runs from it */
const LINER = '54,10,62', LINER_HI = '156,54,166', LASH = '14,6,16';
const bz = (p: number[], t: number): [number, number] => { const u = 1 - t; return [u * u * u * p[0] + 3 * u * u * t * p[2] + 3 * u * t * t * p[4] + t * t * t * p[6], u * u * u * p[1] + 3 * u * u * t * p[3] + 3 * u * t * t * p[5] + t * t * t * p[7]]; };

/** One eye: `s` is -1 for the eye on the reader's left. `a` brings it up; `lit` is that side's light. */
function eye(c: CanvasRenderingContext2D, s: number, a: number, lit: number, px: number, stone: number) {
  if (a <= 0.003) return;
  c.save();
  c.translate(s * EYE_X, EYE_Y); c.scale(EYE_S, EYE_S);
  c.lineCap = 'round'; c.lineJoin = 'round';
  /* the almond: long, the inner corner low, the outer a touch higher; the upper lid lies heavy across the top of the iris */
  const LID = [-s * 0.138, 0.022, -s * 0.075, -0.043, s * 0.045, -0.054, s * 0.148, -0.018], LOW = [-s * 0.126, 0.03, -s * 0.05, 0.07, s * 0.08, 0.066, s * 0.142, -0.004];
  const almond = () => {
    c.beginPath();
    c.moveTo(-s * 0.13, 0.018);
    c.bezierCurveTo(-s * 0.075, -0.04, s * 0.045, -0.05, s * 0.138, -0.014);
    c.bezierCurveTo(s * 0.075, 0.05, -s * 0.05, 0.054, -s * 0.13, 0.018);
    c.closePath();
  };
  const light = s < 0 ? TYR_HI : VERD_HI, live = 1 - stone;
  /* the socket's own dark, and the liner smoked out round the whole eye */
  halo(c, 0, 0.004, 0.2, '0,0,0', 0.26 * a);
  halo(c, s * 0.02, 0.002, 0.175, '74,16,84', 0.55 * a * live);
  /* the upper lid: skin, thin enough to be warm */
  c.beginPath(); c.moveTo(-s * 0.136, -0.016); c.bezierCurveTo(-s * 0.075, -0.084, s * 0.055, -0.096, s * 0.16, -0.054); c.lineTo(s * 0.148, -0.018); c.bezierCurveTo(s * 0.045, -0.054, -s * 0.075, -0.043, -s * 0.138, 0.022); c.closePath();
  c.fillStyle = rgba(mix(mix('158,104,112', light, 0.3), '120,120,118', stone), a * 0.5 * lit); c.fill();
  /* the white of the eye, shaded by the lid above and turning away at both corners */
  almond();
  const gw = c.createLinearGradient(0, -0.05, 0, 0.05);
  gw.addColorStop(0, rgba('44,42,50', a)); gw.addColorStop(0.45, rgba(mix('216,216,212', '128,130,126', stone), a)); gw.addColorStop(1, rgba(mix('152,152,154', '96,98,94', stone), a));
  c.fillStyle = gw; c.fill();
  c.save(); almond(); c.clip();
  const gc = c.createLinearGradient(-0.14, 0, 0.14, 0);
  gc.addColorStop(0, rgba('22,14,24', 0.62 * a)); gc.addColorStop(0.27, rgba('22,14,24', 0)); gc.addColorStop(0.73, rgba('22,14,24', 0)); gc.addColorStop(1, rgba('22,14,24', 0.62 * a));
  c.fillStyle = gc; c.fillRect(-0.16, -0.07, 0.32, 0.14);
  /* the tear duct */
  c.beginPath(); c.ellipse(-s * 0.112, 0.017, 0.021, 0.012, s * 0.4, 0, TAU); c.fillStyle = rgba(mix('202,104,114', '110,110,106', stone), a * 0.9); c.fill();
  /* the iris: pale, with depth in it, ringed dark, fixed straight on the reader; the pupil small */
  const ir = 0.064, iy = -0.003;
  const gi = c.createRadialGradient(0, iy, 0.012, 0, iy, ir);
  gi.addColorStop(0, rgba(mix('240,250,246', '176,178,170', stone), a)); gi.addColorStop(0.32, rgba(mix('214,240,230', '160,162,156', stone), a)); gi.addColorStop(0.62, rgba(mix(mix('158,208,194', light, 0.18), '136,138,132', stone), a)); gi.addColorStop(0.86, rgba(mix('78,128,120', '100,102,98', stone), a)); gi.addColorStop(1, rgba('12,26,26', a));
  c.beginPath(); c.arc(0, iy, ir, 0, TAU); c.fillStyle = gi; c.fill();
  c.lineWidth = 0.009; c.strokeStyle = rgba('6,12,12', a); c.stroke();
  for (let i = 0; i < 30; i++) {
    const th = (i / 30) * TAU + 0.2 + hash(i * 3.3) * 0.12, r0 = 0.022 + hash(i * 1.9) * 0.008, r1 = 0.046 + hash(i * 5.1) * 0.014;
    c.beginPath(); c.moveTo(Math.cos(th) * r0, iy + Math.sin(th) * r0); c.lineTo(Math.cos(th) * r1, iy + Math.sin(th) * r1);
    c.strokeStyle = i % 2 ? rgba('248,255,252', a * 0.42) : rgba('40,84,78', a * 0.36); c.lineWidth = 0.0034; c.stroke();
  }
  c.beginPath(); c.arc(0, iy, 0.0245, 0, TAU); c.strokeStyle = rgba('250,255,252', a * 0.5); c.lineWidth = 0.0045; c.stroke();
  c.beginPath(); c.arc(0, iy, 0.017, 0, TAU); c.fillStyle = rgba('0,0,0', a); c.fill();
  /* the lid's shadow across the top of the eye */
  const gs = c.createLinearGradient(0, -0.058, 0, 0.0);
  gs.addColorStop(0, rgba('4,2,6', a * 0.92)); gs.addColorStop(0.5, rgba('4,2,6', a * 0.5)); gs.addColorStop(1, rgba('4,2,6', 0));
  c.fillStyle = gs; c.fillRect(-0.16, -0.07, 0.32, 0.08);
  /* the catchlight: one hard point, the same side in both eyes, and the faintest answer to it below */
  c.beginPath(); c.arc(-0.02, -0.013, 0.0088, 0, TAU); c.fillStyle = rgba('255,255,255', a); c.fill();
  c.beginPath(); c.arc(0.02, 0.016, 0.0042, 0, TAU); c.fillStyle = rgba('255,255,255', a * 0.3); c.fill();
  c.restore();
  c.globalCompositeOperation = 'lighter';
  halo(c, 0, iy, 0.13, mix('220,240,232', light, 0.25), 0.26 * a * (1 - 0.6 * stone));
  c.globalCompositeOperation = 'source-over';
  /* the lower lid's rim, wet */
  c.beginPath(); c.moveTo(-s * 0.118, 0.026); c.bezierCurveTo(-s * 0.05, 0.059, s * 0.075, 0.055, s * 0.136, -0.009);
  c.strokeStyle = rgba(mix('208,128,140', '120,120,116', stone), a * 0.8); c.lineWidth = Math.max(0.0085, px * 0.9); c.stroke();
  /* the liner: heavy along the upper lid and drawn out to a wing, lighter under the lower */
  const liner = mix(LINER, '40,42,42', stone);
  c.beginPath(); c.moveTo(LID[0], LID[1]); c.bezierCurveTo(LID[2], LID[3], LID[4], LID[5], LID[6], LID[7]);
  c.strokeStyle = rgba(liner, a); c.lineWidth = Math.max(0.032, px * 2.2); c.stroke();
  c.beginPath(); c.moveTo(s * 0.128, -0.036); c.quadraticCurveTo(s * 0.175, -0.036, s * 0.225, -0.078); c.quadraticCurveTo(s * 0.178, -0.008, s * 0.13, 0.004); c.closePath();
  c.fillStyle = rgba(liner, a); c.fill();
  c.beginPath(); c.moveTo(LOW[0], LOW[1]); c.bezierCurveTo(LOW[2], LOW[3], LOW[4], LOW[5], LOW[6], LOW[7]);
  c.strokeStyle = rgba(liner, a * 0.95); c.lineWidth = Math.max(0.021, px * 1.7); c.stroke();
  /* its colour, where the light catches the top of it */
  c.beginPath(); c.moveTo(-s * 0.12, -0.004); c.bezierCurveTo(-s * 0.07, -0.058, s * 0.045, -0.07, s * 0.15, -0.036); c.quadraticCurveTo(s * 0.185, -0.045, s * 0.212, -0.07);
  c.strokeStyle = rgba(LINER_HI, a * 0.6 * lit * live); c.lineWidth = Math.max(0.0075, px * 0.8); c.stroke();
  /* the lashes: long at the outer corner above, a few short ones below */
  c.strokeStyle = rgba(LASH, a); c.lineWidth = Math.max(0.0062, px * 0.75);
  c.beginPath();
  for (let i = 0; i < 11; i++) {
    const t = 0.2 + (0.8 * i) / 10, [x, y] = bz(LID, t), dx = s * (0.008 + 0.034 * t), dy = -(0.034 - 0.012 * t) * (0.8 + 0.4 * hash(i * 2.7));
    c.moveTo(x, y - 0.008); c.quadraticCurveTo(x + dx * 0.25, y + dy * 0.9, x + dx, y + dy - 0.006);
  }
  for (let i = 0; i < 6; i++) {
    const t = 0.38 + (0.56 * i) / 5, [x, y] = bz(LOW, t);
    c.moveTo(x, y + 0.006); c.lineTo(x + s * 0.01 * t, y + 0.02 + 0.006 * hash(i * 4.1));
  }
  c.stroke();
  /* the fold above the lid */
  c.beginPath(); c.moveTo(-s * 0.136, -0.018); c.bezierCurveTo(-s * 0.075, -0.086, s * 0.055, -0.098, s * 0.162, -0.056);
  c.strokeStyle = rgba('20,8,22', a * 0.6); c.lineWidth = Math.max(0.0075, px); c.stroke();
  c.restore();
}

/* what runs from the lower lids: [how far out from the middle of the eye, how long, how wide, its own wander] */
const DRIPS: [number, number, number, number][][] = [
  [[-0.115, 0.1, 0.013, 1.1], [-0.04, 0.36, 0.019, 2.7], [0.045, 0.17, 0.014, 4.3], [0.115, 0.62, 0.021, 5.9], [0.17, 0.07, 0.012, 0.4]],
  [[-0.1, 0.24, 0.016, 3.1], [-0.02, 0.08, 0.012, 1.6], [0.055, 0.5, 0.021, 0.9], [0.13, 0.13, 0.013, 4.8], [0.175, 0.3, 0.016, 2.2]],
];
/** The liner in tears: thin runs of it down the cheeks, dark at the lid, fading as they go. `grow` lets them down. */
function drips(c: CanvasRenderingContext2D, a: number, grow: number, px: number) {
  if (a <= 0.003 || grow <= 0.01) return;
  c.lineCap = 'round';
  [-1, 1].forEach((s, e) => DRIPS[e].forEach(([dx, len, w, seed]) => {
    const xl = dx / EYE_S, x0 = s * (EYE_X + dx), y0 = EYE_Y + EYE_S * (0.052 * (1 - (xl / 0.145) ** 2)) + 0.012, L = len * grow, n = 16;
    let qx = x0, qy = y0;
    for (let i = 1; i <= n; i++) {
      const t = i / n, x = x0 + s * 0.05 * t * t * (0.35 + dx * 4) * (len / 0.4) + 0.011 * Math.sin(t * 5 + seed) * t * (len / 0.4), y = y0 + L * t;
      c.beginPath(); c.moveTo(qx, qy); c.lineTo(x, y);
      c.strokeStyle = rgba(mix(LINER, LINER_HI, 0.2 + 0.7 * t), a * (0.96 - 0.55 * t)); c.lineWidth = Math.max(w * (1 - 0.58 * t), px * (1.5 - 0.4 * t)); c.stroke();
      qx = x; qy = y;
    }
    /* a drop hangs at the end of the long ones */
    if (len > 0.34 && grow > 0.6) {
      const r = Math.max(w * 0.85, px * 1.7);
      c.beginPath(); c.moveTo(qx, qy - r * 2.2); c.bezierCurveTo(qx + r * 0.9, qy - r * 0.5, qx + r, qy + r, qx, qy + r); c.bezierCurveTo(qx - r, qy + r, qx - r * 0.9, qy - r * 0.5, qx, qy - r * 2.2); c.closePath();
      c.fillStyle = rgba(mix(LINER, LINER_HI, 0.75), a * 0.92); c.fill();
      c.beginPath(); c.arc(qx - r * 0.3, qy + r * 0.1, r * 0.26, 0, TAU); c.fillStyle = rgba('255,236,255', a * 0.7); c.fill();
    }
  }));
}

function features(c: CanvasRenderingContext2D, a: number, litL: number, litR: number, px: number) {
  if (a <= 0.003) return;
  c.lineCap = 'round'; c.lineJoin = 'round';
  [-1, 1].forEach((s) => {
    const lit = s < 0 ? litL : litR;
    /* the brow: hair, each one laid outward, standing a little at the inner end and lying flat at the tail; level, the inner end drawn faintly down */
    const B = [0.1, -0.214, 0.2, -0.28, 0.35, -0.304, 0.505, -0.252];
    c.beginPath(); c.moveTo(s * 0.092, -0.226); c.bezierCurveTo(s * 0.2, -0.292, s * 0.35, -0.314, s * 0.5, -0.258); c.bezierCurveTo(s * 0.36, -0.288, s * 0.21, -0.262, s * 0.105, -0.2); c.closePath();
    c.fillStyle = rgba('16,10,14', a * 0.42); c.fill();
    c.strokeStyle = rgba('12,8,12', a * 0.85); c.lineWidth = Math.max(0.0066, px * 0.8);
    c.beginPath();
    for (let i = 0; i < 58; i++) {
      const t = Math.min(1, (i + hash(i * 9.1)) / 58), [bx, by] = bz(B, t), th = 0.036 * (1 - 0.8 * t) + 0.006;
      const ang = 1.2 - 1.1 * Math.min(1, t * 1.5) + (hash(i * 7.1) - 0.5) * 0.3, len = 0.028 + 0.024 * hash(i * 1.7);
      const x = s * bx, y = by + (hash(i * 3.3) - 0.5) * th, ux = s * Math.cos(ang), uy = -Math.sin(ang);
      c.moveTo(x - ux * len * 0.4, y - uy * len * 0.4); c.lineTo(x + ux * len * 0.6, y + uy * len * 0.6);
    }
    c.stroke();
    /* the wing of the nose, soft, and the nostril with a little blood showing through it */
    halo(c, s * 0.052, 0.335 + NOSE, 0.06, '190,66,60', 0.2 * a * clamp01(lit));
    c.beginPath(); c.moveTo(s * 0.08, 0.27 + NOSE); c.bezierCurveTo(s * 0.104, 0.288 + NOSE, s * 0.1, 0.326 + NOSE, s * 0.07, 0.338 + NOSE);
    c.strokeStyle = rgba('26,10,14', a * 0.5); c.lineWidth = Math.max(0.007, px); c.stroke();
    c.beginPath(); c.ellipse(s * 0.041, 0.335 + NOSE, 0.021, 0.0085, s * -0.3, 0, TAU); c.fillStyle = rgba('24,6,8', a * 0.85); c.fill();
    /* the side of the nose, the hollow under the cheekbone, the temple; and a little blood in the cheek */
    c.beginPath(); c.moveTo(s * 0.095, -0.19); c.bezierCurveTo(s * 0.06, -0.1, s * 0.06, 0.1, s * 0.105, 0.25 + NOSE);
    c.strokeStyle = rgba('10,6,12', a * 0.15); c.lineWidth = 0.04; c.stroke(); c.lineWidth = 0.018; c.stroke();
    halo(c, s * 0.37, 0.5, 0.2, '8,4,10', 0.3 * a); halo(c, s * 0.5, -0.3, 0.16, '8,4,10', 0.26 * a);
    halo(c, s * 0.34, 0.24, 0.15, '196,84,96', 0.1 * a * clamp01(lit));
    /* the small soft lights skin gives back: the brow bone, the cheekbone */
    c.globalCompositeOperation = 'lighter';
    halo(c, s * 0.33, -0.36, 0.13, s < 0 ? '255,214,232' : '214,255,240', 0.07 * a * lit);
    halo(c, s * 0.43, 0.1, 0.12, s < 0 ? '255,214,232' : '214,255,240', 0.1 * a * lit);
    c.globalCompositeOperation = 'source-over';
  });
  /* the bridge and the tip of the nose */
  c.globalCompositeOperation = 'lighter';
  c.save(); c.scale(0.42, 1); halo(c, 0, 0.04, 0.2, '236,226,232', 0.1 * a); c.restore();
  halo(c, 0, 0.268 + NOSE, 0.05, '240,230,236', 0.13 * a);
  c.globalCompositeOperation = 'source-over';
  c.beginPath(); c.moveTo(-0.03, 0.352 + NOSE); c.quadraticCurveTo(0, 0.364 + NOSE, 0.03, 0.352 + NOSE);
  c.strokeStyle = rgba('26,10,14', a * 0.5); c.lineWidth = Math.max(0.007, px); c.stroke();
  c.save(); c.translate(0, MOUTH);
  /* the mouth: a clear bow above, a fuller lip below, closed, level. The corners neither lift nor fall. */
  const upper = () => {
    c.beginPath(); c.moveTo(-0.172, 0.556);
    c.bezierCurveTo(-0.112, 0.532, -0.074, 0.486, -0.043, 0.481); c.quadraticCurveTo(-0.016, 0.481, 0, 0.506); c.quadraticCurveTo(0.016, 0.481, 0.043, 0.481);
    c.bezierCurveTo(0.074, 0.486, 0.112, 0.532, 0.172, 0.556);
    c.bezierCurveTo(0.09, 0.553, 0.04, 0.563, 0, 0.559); c.bezierCurveTo(-0.04, 0.563, -0.09, 0.553, -0.172, 0.556); c.closePath();
  };
  const lower = () => {
    c.beginPath(); c.moveTo(-0.172, 0.556); c.bezierCurveTo(-0.09, 0.553, -0.04, 0.563, 0, 0.559); c.bezierCurveTo(0.04, 0.563, 0.09, 0.553, 0.172, 0.556);
    c.bezierCurveTo(0.125, 0.636, 0.064, 0.68, 0, 0.68); c.bezierCurveTo(-0.064, 0.68, -0.125, 0.636, -0.172, 0.556); c.closePath();
  };
  /* lips are blood under thin skin: a dark rose, each half taking its own light */
  const rose = (k: number) => {
    const gr = c.createLinearGradient(-0.17, 0, 0.17, 0);
    gr.addColorStop(0, rgba(mix('150,50,84', TYR_HI, 0.22 * k * litL), a * 0.94)); gr.addColorStop(0.5, rgba('112,34,56', a * 0.94)); gr.addColorStop(1, rgba(mix('110,62,74', VERD, 0.3 * k * litR), a * 0.94));
    return gr;
  };
  upper(); c.fillStyle = rose(0.6); c.fill();
  const gu = c.createLinearGradient(0, 0.48, 0, 0.56); gu.addColorStop(0, rgba('0,0,0', 0)); gu.addColorStop(1, rgba('20,2,10', 0.5 * a)); c.fillStyle = gu; c.fill();
  lower(); c.fillStyle = rose(1); c.fill();
  const gl = c.createLinearGradient(0, 0.6, 0, 0.68); gl.addColorStop(0, rgba('0,0,0', 0)); gl.addColorStop(1, rgba('20,2,10', 0.45 * a)); c.fillStyle = gl; c.fill();
  /* the soft light on the lower lip, one to each side of the seam, and the edge of the bow */
  c.globalCompositeOperation = 'lighter';
  halo(c, -0.058, 0.606, 0.05, '255,196,220', 0.2 * a * litL); halo(c, 0.058, 0.606, 0.05, '200,255,232', 0.16 * a * litR);
  c.globalCompositeOperation = 'source-over';
  c.beginPath(); c.moveTo(-0.1, 0.512); c.bezierCurveTo(-0.07, 0.484, -0.05, 0.476, -0.043, 0.476); c.quadraticCurveTo(-0.016, 0.476, 0, 0.5); c.quadraticCurveTo(0.016, 0.476, 0.043, 0.476); c.bezierCurveTo(0.05, 0.476, 0.07, 0.484, 0.1, 0.512);
  c.strokeStyle = rgba('236,214,222', a * 0.16); c.lineWidth = Math.max(0.006, px * 0.8); c.stroke();
  c.beginPath(); c.moveTo(-0.176, 0.556); c.bezierCurveTo(-0.09, 0.553, -0.04, 0.563, 0, 0.559); c.bezierCurveTo(0.04, 0.563, 0.09, 0.553, 0.176, 0.556);
  c.strokeStyle = rgba('26,4,12', a); c.lineWidth = Math.max(0.012, px * 1.2); c.stroke();
  c.beginPath(); c.moveTo(-0.07, 0.696); c.quadraticCurveTo(0, 0.714, 0.07, 0.696);
  c.strokeStyle = rgba('20,8,12', a * 0.35); c.lineWidth = Math.max(0.008, px); c.stroke();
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
    /* the light comes through the ear a little, warm */
    eg.addColorStop(0, rgba('40,26,28', a)); eg.addColorStop(1, rgba(mix(s < 0 ? '176,82,112' : '120,138,118', '206,96,84', 0.3), a * clamp01(0.55 + 0.3 * lit)));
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
  gr.addColorStop(0, rgba(mix('150,74,110', '196,104,146', clamp01(o.lightL - 1)), a)); gr.addColorStop(0.2, rgba('112,58,84', a)); gr.addColorStop(0.44, rgba('50,42,45', a)); gr.addColorStop(0.56, rgba('44,46,46', a)); gr.addColorStop(0.8, rgba('58,104,90', a)); gr.addColorStop(1, rgba(mix('78,136,116', '104,176,150', clamp01(o.lightR - 1)), a));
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
      c.strokeStyle = rgba(s < 0 ? '244,196,218' : '190,246,224', a * (0.05 + 0.012 * i) * clamp01(s < 0 ? o.lightL : o.lightR)); c.lineWidth = Math.max(0.004, o.px * 0.7); c.stroke();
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
  drips(c, f * o.eyes, smooth(seg(f, 0.35, 1)), o.px);
  crown(c, o);
  snakes(c, 2, o);
  c.restore();
}
