/**
 * True Amazons, the hero: the ground behind the title answers the meaning
 * of ἰός the reader has pressed. The page's own script moves the class
 * `on` between the three buttons; this reads it every frame and
 * cross-fades three painted grounds.
 *
 *   arrow   Iliad 1.48. Night over a low steppe horizon, the Greek camp
 *           far off with its ships and fires, and arrows in flight at three
 *           depths: far ones small, slow and dim, near ones large and fast,
 *           each a shaft with a three-bladed bronze head and fletching.
 *   venom   Ion 1015. One drop has fallen into still liquid and blooms:
 *           fronts that advance and finger, a dark heart, a lit edge,
 *           threads sinking from it. Unhurried.
 *   rust    Republic 609a. The frame is bronze, and verdigris grows in
 *           from its edges and corners toward the title: a crust with
 *           thickness, lit from the upper left, pitted, the bronze showing
 *           through.
 *
 * The title, the dek, the buttons and the note stand over all of it, so
 * the paint is veiled wherever they are and left at full strength in the
 * margins and the gaps. Under reduced motion the chosen ground is drawn
 * whole and still: arrows hung in flight, the bloom spread, the crust grown.
 */
import { TAU, cache, clamp01, halo, hash, lerp, noise, reduce, rpos, seg, smooth } from '../kit';
import { BONE, BONE_DIM, BRONZE, BRONZE_HI, BRONZE_LO, TYR, TYR_HI, TYR_MID, VERD_HI, ease, live, mix, poly, rgba, toward, type Frame } from './paint';

type C2 = CanvasRenderingContext2D;

const cvEl = document.getElementById('hero-art') as HTMLCanvasElement | null;
const hero = cvEl ? (cvEl.closest('.hero') as HTMLElement | null) : null;

/* ------------------------------------------------------------------ */
/* where the words are                                                 */
/* ------------------------------------------------------------------ */

const OVER = ['.eyebrow', 'h1', '.dek', '.triad', '.triadline', '.how'];
/** The blocks of text over the ground, as [x, y, w, h] in the canvas's own pixels. */
let words: number[][] = [];
let rng: Range | null = null;
function measure() {
  if (!cvEl || !hero) return;
  const cr = cvEl.getBoundingClientRect();
  rng = rng || document.createRange();
  words = [];
  for (const s of OVER) {
    const el = hero.querySelector(s);
    if (!el) continue;
    let r: DOMRect;
    if (s === '.triad') r = el.getBoundingClientRect(); else { rng.selectNodeContents(el); r = rng.getBoundingClientRect(); }
    if (r.width > 0 && r.height > 0) words.push([r.left - cr.left, r.top - cr.top, r.width, r.height]);
  }
}

let veilCv: HTMLCanvasElement | null = null, veilKey = '', veilAt = -1e9;
/**
 * Take the paint down behind the words: a soft-edged veil over each block,
 * and the lower edge let go softly. It is a mask on the canvas element, made
 * again only when the words have moved, so it costs the frames nothing.
 */
function veil(w: number, h: number, strength: number, feather: number) {
  if (!cvEl) return;
  const q = 0.25, mw = Math.ceil(w * q), mh = Math.ceil(h * q);
  const key = mw + 'x' + mh + ':' + feather + ':' + Math.round(strength * 25) + ':' + words.map((r) => r.map((v) => Math.round(v / 3)).join(',')).join(';');
  const now = performance.now();
  if (key === veilKey || (now - veilAt < 260 && !reduce)) return;
  if (!veilCv) veilCv = document.createElement('canvas');
  const m = veilCv.getContext('2d');
  if (!m) return;
  veilCv.width = mw; veilCv.height = mh;
  m.fillStyle = '#000'; m.fillRect(0, 0, mw, mh);
  m.globalCompositeOperation = 'destination-out';
  /* only the blurred shadow of each block lands on the mask */
  const off = 4096, pad = feather * 0.5;
  m.save(); m.globalAlpha = strength;
  m.shadowColor = '#000'; m.shadowBlur = feather * q; m.shadowOffsetX = off;
  for (const r of words) m.fillRect((r[0] - pad) * q - off, (r[1] - pad) * q, (r[2] + pad * 2) * q, (r[3] + pad * 2) * q);
  m.restore();
  const g = m.createLinearGradient(0, mh - 44 * q, 0, mh); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)');
  m.fillStyle = g; m.fillRect(0, mh - 44 * q, mw, 44 * q);
  m.globalCompositeOperation = 'source-over';
  const url = 'url(' + veilCv.toDataURL('image/png') + ')';
  for (const pre of ['-webkit-', '']) { cvEl.style.setProperty(pre + 'mask-image', url); cvEl.style.setProperty(pre + 'mask-size', '100% 100%'); cvEl.style.setProperty(pre + 'mask-repeat', 'no-repeat'); }
  veilKey = key; veilAt = now;
}
/** A layer painted now and then into its own canvas, at its own (lower) density. */
const layers = new Map<string, { cv: HTMLCanvasElement; key: string }>();
function layer(name: string, key: string, w: number, h: number, q: number, paint: (c: C2) => void) {
  let L = layers.get(name);
  if (!L) { L = { cv: document.createElement('canvas'), key: '' }; layers.set(name, L); }
  const W = Math.ceil(w * q), H = Math.ceil(h * q);
  if (L.key !== key || L.cv.width !== W || L.cv.height !== H) {
    const x = L.cv.getContext('2d');
    if (!x) return null;
    if (L.cv.width !== W || L.cv.height !== H) { L.cv.width = W; L.cv.height = H; } else { x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); }
    x.setTransform(q, 0, 0, q, 0, 0);
    paint(x);
    L.key = key;
  }
  return L.cv;
}
/** The middle of the gap under the nth block of text (the lanes the large arrows keep to). */
function gap(i: number, h: number) {
  const a = words[i], b = words[i + 1];
  if (!a) return h * 0.5;
  return b ? (a[1] + a[3] + b[1]) / 2 : a[1] + a[3] + 26;
}

/* ------------------------------------------------------------------ */
/* arrow                                                               */
/* ------------------------------------------------------------------ */

/**
 * One arrow, flying along +x, its middle at the origin of (x, y): shaft,
 * sinew binding, the socketed three-bladed head (two blades in profile and
 * the third edge-on toward the eye), three vanes and the nock. `haze` greys
 * it toward the night for distance; `blur` drags it back along its flight.
 */
function arrow(c: C2, x: number, y: number, ang: number, L: number, a: number, haze: number, blur: number) {
  if (a <= 0.004) return;
  const col = (rgb: string) => (haze > 0 ? mix(rgb, '30,32,34', haze) : rgb);
  const th = Math.max(1, L * 0.0105), hl = L * 0.115, hw = Math.max(1.6, L * 0.027), x0 = -L / 2, x1 = L / 2, xs = x1 - hl;
  const big = L > 70;
  c.save(); c.translate(x, y); c.rotate(ang);
  if (blur > 0) {
    /* the air it has just left */
    const g = c.createLinearGradient(x0 - L * blur, 0, x0 + L * 0.5, 0);
    g.addColorStop(0, rgba(BONE, 0)); g.addColorStop(1, rgba(col(BONE), a * 0.1));
    c.fillStyle = g; c.fillRect(x0 - L * blur, -th * 1.6, L * (blur + 0.5), th * 3.2);
  }
  const body = (al: number) => {
    /* shaft: wood, a light along the top, a dark under it */
    c.fillStyle = rgba(col('104,76,42'), al); c.fillRect(x0, -th / 2, xs - x0 + 1, th);
    c.fillStyle = rgba(col(mix(BRONZE_HI, BONE, 0.4)), al * 0.92); c.fillRect(x0, -th / 2, xs - x0 + 1, th * 0.36);
    if (big) { c.fillStyle = rgba('16,11,6', al * 0.8); c.fillRect(x0, th * 0.22, xs - x0 + 1, th * 0.28); }
    /* vanes: one above, one below, one toward the eye */
    const fl = L * 0.15, fh = Math.max(2, L * 0.034), fx = x0 + L * 0.02;
    poly(c, [fx + fl, -th * 0.4, fx + fl * 0.3, -fh, fx - fl * 0.08, -fh, fx + fl * 0.06, -th * 0.4]); c.fillStyle = rgba(col(BONE), al * 0.82); c.fill();
    poly(c, [fx + fl, th * 0.4, fx + fl * 0.3, fh, fx - fl * 0.08, fh, fx + fl * 0.06, th * 0.4]); c.fillStyle = rgba(col(BONE_DIM), al * 0.8); c.fill();
    poly(c, [fx + fl * 0.96, 0, fx + fl * 0.3, -fh * 0.34, fx - fl * 0.02, -fh * 0.3, fx - fl * 0.02, fh * 0.3, fx + fl * 0.3, fh * 0.34]); c.fillStyle = rgba(col(mix(BONE, BONE_DIM, 0.4)), al * 0.9); c.fill();
    if (big) {
      c.beginPath();
      for (let i = 1; i < 7; i++) { const u = i / 7, bx = fx + fl * (0.06 + u * 0.86); c.moveTo(bx, -th * 0.4); c.lineTo(bx - fl * 0.14, -fh * (1 - u * 0.8)); c.moveTo(bx, th * 0.4); c.lineTo(bx - fl * 0.14, fh * (1 - u * 0.8)); }
      c.strokeStyle = rgba('12,12,10', al * 0.5); c.lineWidth = Math.max(0.6, th * 0.22); c.stroke();
      /* the nock, and the sinew that binds vanes and head */
      c.fillStyle = rgba('16,11,6', al); c.fillRect(x0 - 0.5, -th * 0.16, th * 1.3, th * 0.32);
      c.beginPath();
      for (const bx of [fx + fl, fx + fl + th * 0.9, fx - fl * 0.02, xs - hl * 0.34, xs - hl * 0.34 + th * 0.9, xs - hl * 0.34 + th * 1.8]) { c.moveTo(bx, -th * 0.62); c.lineTo(bx + th * 0.3, th * 0.62); }
      c.strokeStyle = rgba(col(mix(BONE, BRONZE, 0.5)), al * 0.9); c.lineWidth = Math.max(0.7, th * 0.3); c.stroke();
    }
    /* the head: socket, two blades in profile, the third toward the eye */
    c.fillStyle = rgba(col(BRONZE_LO), al); c.fillRect(xs - hl * 0.22, -th * 0.85, hl * 0.36, th * 1.7);
    c.fillStyle = rgba(col(BRONZE), al); c.fillRect(xs - hl * 0.22, -th * 0.85, hl * 0.36, th * 0.7);
    c.beginPath(); c.moveTo(x1, 0); c.quadraticCurveTo(xs + hl * 0.5, -hw * 1.28, xs - hl * 0.06, -hw); c.lineTo(xs + hl * 0.12, -th * 0.3); c.lineTo(xs + hl * 0.12, 0); c.closePath();
    c.fillStyle = rgba(col(mix(BRONZE_HI, BONE, 0.18)), al); c.fill();
    c.beginPath(); c.moveTo(x1, 0); c.quadraticCurveTo(xs + hl * 0.5, hw * 1.28, xs - hl * 0.06, hw); c.lineTo(xs + hl * 0.12, th * 0.3); c.lineTo(xs + hl * 0.12, 0); c.closePath();
    c.fillStyle = rgba(col(mix(BRONZE, BRONZE_LO, 0.55)), al); c.fill();
    c.beginPath(); c.moveTo(x1, 0); c.quadraticCurveTo(xs + hl * 0.5, -hw * 0.42, xs + hl * 0.06, -hw * 0.3); c.lineTo(xs + hl * 0.06, hw * 0.3); c.quadraticCurveTo(xs + hl * 0.5, hw * 0.42, x1, 0); c.closePath();
    c.fillStyle = rgba(col(BRONZE), al); c.fill();
    c.beginPath(); c.moveTo(xs + hl * 0.08, 0); c.lineTo(x1 - hl * 0.04, 0);
    c.strokeStyle = rgba(col(mix(BONE, BRONZE_HI, 0.25)), al * 0.95); c.lineWidth = Math.max(0.6, hw * 0.16); c.stroke();
  };
  if (blur > 0.3) for (let k = 3; k >= 1; k--) { c.save(); c.translate(-k * L * 0.03, 0); body(a * 0.16); c.restore(); }
  body(a);
  c.restore();
}

type Shaft = { L: number; y: number; arc: number; fall: number; v: number; ph: number; a: number; haze: number; blur: number };
let quiverKey = '', far: Shaft[] = [], mid: Shaft[] = [], near: Shaft[] = [];
function fletch(w: number, h: number, u: number, hz: number) {
  const key = w + 'x' + h + ':' + words.length + ':' + Math.round(gap(2, h)) + ':' + Math.round(hz);
  if (key === quiverKey) return;
  quiverKey = key;
  far = []; mid = []; near = [];
  const sky = hz - 40;
  for (let i = 0; i < 10; i++) far.push({ L: (30 + hash(i * 3.1) * 22) * Math.max(u, 0.72), y: hz - 40 - sky * (0.08 + 0.5 * hash(i * 7.7 + 1)), arc: 26 + hash(i + 9) * 40, fall: 30 + hash(i * 2.3) * 50, v: 46 + hash(i * 5.3) * 34, ph: (i + hash(i * 1.3) * 0.6) / 10, a: 0.5, haze: 0.5, blur: 0 });
  for (let i = 0; i < 5; i++) mid.push({ L: (92 + hash(i * 4.1 + 2) * 40) * u, y: hz - sky * (0.3 + 0.62 * ((i * 0.618 + 0.2) % 1)), arc: 30 + hash(i + 3) * 30, fall: 20 + hash(i * 3.3) * 26, v: 150 + hash(i * 6.1) * 70, ph: (i * 0.618 + 0.13) % 1, a: 0.74, haze: 0.2, blur: 0.5 });
  /* the near ones keep to the gaps between the blocks of text */
  const lanes = [gap(2, h), gap(0, h), gap(4, h)];
  for (let i = 0; i < lanes.length; i++) near.push({ L: (w < 700 ? 210 : 330 + i * 26), y: lanes[i], arc: 9, fall: 5, v: (w < 700 ? 420 : 760) + i * 90, ph: [0.2, 0.075, 0.62][i], a: 0.9, haze: 0, blur: 0.9 });
}
function volley(c: C2, list: Shaft[], w: number, t: number, dy: number, A: number, lap: number) {
  for (const s of list) {
    const span = (w + s.L * 2) * lap, k = (s.ph + (t * s.v) / span) % 1, q = k * lap;
    if (q > 1) continue; /* between its flights the near arrow is out of the picture */
    const x = -s.L + q * (w + s.L * 2);
    const y = s.y + dy - s.arc * 4 * q * (1 - q) + s.fall * q;
    const ang = Math.atan2(-s.arc * 4 * (1 - 2 * q) + s.fall, w + s.L * 2);
    arrow(c, x, y, ang, s.L, s.a * A, s.haze, s.blur);
  }
}

function campAt(w: number, u: number) {
  const cx0 = w < 700 ? w * 0.16 : w * 0.6, cx1 = w < 700 ? w * 0.92 : w * 0.95;
  return { cx0, cx1, rise: (x: number) => 4 * u * noise(x / (150 * u) + 3) };
}
/** What does not move in the arrow's ground: the night, the plain, the Greek camp. */
function steppe(c: C2, w: number, h: number, u: number, hz: number) {
  let g: CanvasGradient;
  /* night, warming toward the horizon */
  g = c.createLinearGradient(0, hz - 520, 0, hz);
  g.addColorStop(0, 'rgba(22,22,30,0)'); g.addColorStop(0.55, 'rgba(26,24,30,.5)'); g.addColorStop(0.9, rgba(mix(BRONZE_LO, TYR, 0.3), 0.5)); g.addColorStop(1, rgba(mix(BRONZE, TYR, 0.25), 0.55));
  c.fillStyle = g; c.fillRect(0, hz - 520, w, 520);
  const { cx0, cx1, rise } = campAt(w, u), cm = (cx0 + cx1) / 2;
  halo(c, cm, hz, (cx1 - cx0) * 0.7, BRONZE, 0.16);
  /* far rises of the plain */
  c.beginPath(); c.moveTo(0, hz + 2);
  for (let x = 0; x <= w; x += 12) c.lineTo(x, hz - 3 - 11 * u * noise(x / (150 * u) + 3) - 5 * u * noise(x / (40 * u)));
  c.lineTo(w, hz + 2); c.closePath(); c.fillStyle = 'rgb(21,21,22)'; c.fill();
  /* the plain itself, running back to it */
  g = c.createLinearGradient(0, hz, 0, h); g.addColorStop(0, 'rgb(40,34,22)'); g.addColorStop(0.25, 'rgb(26,24,17)'); g.addColorStop(1, 'rgb(13,14,11)');
  c.fillStyle = g; c.fillRect(0, hz, w, h - hz + 60);
  c.beginPath();
  for (let i = 0; i < 110; i++) { const d = Math.pow(hash(i * 1.37), 1.8), y = hz + 3 + d * (h - hz - 6), x = hash(i * 2.91 + 4) * w, l = (10 + 60 * d) * u; c.moveTo(x, y); c.lineTo(x + l, y); }
  c.strokeStyle = rgba(mix(BRONZE, BONE_DIM, 0.4), 0.13); c.lineWidth = 1; c.stroke();
  /* the Greek camp: beached ships and tents, lit from their fires */
  const n = w < 700 ? 9 : 14;
  for (let i = 0; i < n; i++) {
    const x = lerp(cx0, cx1, (i + hash(i * 3.3) * 0.7) / n), s = (0.8 + hash(i + 2) * 0.5) * Math.max(u, 0.75), by = hz - 2 - rise(x);
    if (i % 3 === 0) {
      /* a hull drawn up on the shore, stern post curling */
      c.beginPath(); c.moveTo(x - 17 * s, by - 3 * s); c.quadraticCurveTo(x - 4 * s, by + 2.5 * s, x + 12 * s, by - 3 * s); c.quadraticCurveTo(x + 18 * s, by - 6 * s, x + 16 * s, by - 13 * s); c.lineTo(x + 14.6 * s, by - 12 * s); c.quadraticCurveTo(x + 15 * s, by - 6 * s, x + 10 * s, by - 5 * s); c.lineTo(x - 17 * s, by - 5 * s); c.closePath();
      c.fillStyle = 'rgb(9,9,10)'; c.fill();
      c.beginPath(); c.moveTo(x - 2 * s, by - 5 * s); c.lineTo(x - 2 * s, by - 17 * s); c.strokeStyle = 'rgba(9,9,10,.9)'; c.lineWidth = Math.max(1, s); c.stroke();
    } else {
      poly(c, [x - 6 * s, by, x, by - 8.5 * s, x + 6 * s, by]); c.fillStyle = 'rgb(12,12,12)'; c.fill();
      poly(c, [x - 6 * s, by, x, by - 8.5 * s, x - 1.2 * s, by]); c.fillStyle = rgba(BRONZE, 0.4); c.fill();
    }
  }
}

function groundArrow(c: C2, f: Frame, u: number) {
  const { w, h, t, par } = f;
  const hz0 = Math.round(h - Math.max(128, Math.min(190, h * 0.17))), sh = Math.round(-par * 34), hz = hz0 + sh;
  fletch(w, h, u, hz0);
  if (w < 700) { c.fillStyle = 'rgba(24,24,34,.5)'; c.fillRect(0, 0, w, hz0 - 500); }
  c.save(); c.translate(0, sh);
  cache(c, 'hero-steppe', w + 'x' + h, [0, hz0 - 520, w, h - hz0 + 580], (c2) => steppe(c2, w, h, u, hz0));
  c.restore();
  /* the camp's fires, and their smoke leaning off them */
  const { cx0, cx1 } = campAt(w, u), nf = w < 700 ? 4 : 6;
  for (let i = 0; i < nf; i++) {
    const x = lerp(cx0, cx1, (i + 0.5 + (hash(i * 9.1) - 0.5) * 0.5) / nf), fl = 0.78 + 0.14 * Math.sin(t * 6.1 + i * 2) + 0.08 * Math.sin(t * 11.3 + i);
    halo(c, x, hz - 2, 22 * Math.max(u, 0.8), BRONZE_HI, 0.3 * fl);
    c.beginPath(); c.ellipse(x, hz - 2.5, 1.9, 2.6 * fl, 0, 0, TAU); c.fillStyle = rgba(mix(BRONZE_HI, BONE, 0.5), 0.95); c.fill();
    c.beginPath(); c.moveTo(x, hz - 6);
    for (let k = 1; k <= 8; k++) c.lineTo(x + k * 3.4 * u + Math.sin(k * 0.9 + t * 0.6 + i) * 2.4, hz - 6 - k * 9 * Math.max(u, 0.7));
    c.strokeStyle = 'rgba(120,112,100,.13)'; c.lineWidth = 3; c.stroke();
  }

  volley(c, far, w, t, -par * 26, 1, 1);
  volley(c, mid, w, t, -par * 8, 1, 1);
  /* grass in front: tufts along the bottom edge, leaning in the wind */
  c.beginPath();
  const lean = Math.sin(t * 0.8) * 2.4, base = h + 4 + par * 26;
  for (let i = 0; i < Math.round(w / 9); i++) {
    const x = (i + hash(i * 1.9)) * 9, bl = (18 + hash(i * 4.7) * 30) * Math.max(u, 0.7), sw = (hash(i * 2.2) - 0.4) * 10 + lean * (0.6 + hash(i));
    c.moveTo(x, base); c.quadraticCurveTo(x + sw * 0.3, base - bl * 0.6, x + sw, base - bl);
  }
  c.strokeStyle = 'rgba(62,58,34,.8)'; c.lineWidth = 1.5; c.stroke();
  volley(c, near, w, t, par * 30, 1, 2.6);
}

/* ------------------------------------------------------------------ */
/* venom                                                               */
/* ------------------------------------------------------------------ */

function lobed(c: C2, cx: number, cy: number, R: number, lob: number, seed: number, t: number, sq = 1.12) {
  c.beginPath();
  const N = 72;
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * TAU;
    const r = R * (1 + lob * (0.5 * Math.sin(3 * a + seed + t * 0.05) + 0.34 * Math.sin(5 * a + seed * 2.3 - t * 0.04) + 0.2 * Math.sin(8 * a + seed * 3.1 + t * 0.03) + 0.12 * Math.sin(13 * a + seed * 5.7)));
    const x = cx + Math.cos(a) * r * sq, y = cy + Math.sin(a) * r * (1 + 0.22 * Math.max(0, Math.sin(a)));
    if (i) c.lineTo(x, y); else c.moveTo(x, y);
  }
  c.closePath();
}

function bloom(c: C2, w: number, h: number, t: number, par: number, u: number, grow: number) {
  const wide = w >= 900;
  const cx = wide ? Math.min(w - 250, w * 0.5 + 620 * u * 0.92) : w * 0.7;
  const cy = (wide ? Math.min(h * 0.56, 500) : Math.min(h * 0.3, 430)) - par * 10;
  const Rm = wide ? Math.min(330, w * 0.24) : w * 0.56, ys = 26 - par * 40;
  const G = 1 - (1 - grow) * (1 - grow);
  let g: CanvasGradient;
  /* still liquid: a stained depth, and light coming down through its surface */
  g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, rgba(mix(TYR, '11,12,10', 0.45), 0.3)); g.addColorStop(0.5, rgba(mix(TYR, '11,12,10', 0.7), 0.3)); g.addColorStop(1, rgba(TYR, 0));
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 4; i++) {
    const x = w * (0.12 + i * 0.25) + Math.sin(t * 0.11 + i * 2) * 14 - par * 30, sw = (50 + i * 22) * Math.max(u, 0.6);
    g = c.createLinearGradient(0, ys, 0, ys + h * 0.6); g.addColorStop(0, rgba(TYR_HI, 0.07)); g.addColorStop(1, rgba(TYR_HI, 0));
    poly(c, [x, ys, x + sw, ys, x + sw + 150 * u, ys + h * 0.6, x + 110 * u, ys + h * 0.6]); c.fillStyle = g; c.fill();
  }
  /* far: older stain, already lost into the liquid */
  for (let i = 0; i < 4; i++) {
    const x = w * hash(i * 3.3 + 1), y = h * (0.15 + 0.7 * hash(i * 5.1)) - par * 46 + Math.sin(t * 0.07 + i) * 8;
    halo(c, x, y, (150 + 110 * hash(i)) * Math.max(u, 0.6), TYR, 0.14);
  }
  /* the surface it fell through, and the rings still leaving the place */
  c.beginPath(); c.moveTo(0, ys);
  for (let x = 0; x <= w; x += 16) c.lineTo(x, ys + Math.sin(x * 0.012 + t * 0.4) * 1.4);
  c.strokeStyle = rgba(TYR_HI, 0.3); c.lineWidth = 1.2; c.stroke();
  for (let i = 0; i < 3; i++) {
    const k = ((i + (t * 0.06)) / 3) % 1, rr = (26 + k * 150) * Math.max(u, 0.6) * (0.3 + 0.7 * G);
    c.beginPath(); c.ellipse(cx, ys, rpos(rr), rpos(rr * 0.085), 0, 0, TAU); c.strokeStyle = rgba(TYR_HI, 0.34 * (1 - k) * G); c.lineWidth = 1.2; c.stroke();
  }
  /* the thread the drop drew down, and the drop on its way at first */
  const hy = cy - Rm * 0.1, fallY = lerp(ys, hy, smooth(seg(grow, 0, 0.1)));
  c.beginPath(); c.moveTo(cx, ys);
  for (let k = 1; k <= 16; k++) { const v = k / 16; c.lineTo(cx + Math.sin(v * 5 + t * 0.2) * 5 * v * u, lerp(ys, fallY, v)); }
  c.strokeStyle = rgba(TYR_MID, 0.5); c.lineWidth = 2.2; c.stroke();
  c.strokeStyle = rgba(TYR_HI, 0.3); c.lineWidth = 0.9; c.stroke();
  if (grow < 0.14) { c.beginPath(); c.ellipse(cx, fallY, 5, 7, 0, 0, TAU); c.fillStyle = rgba(TYR_MID, 1); c.fill(); }
  if (G > 0.01) {
    const sg = smooth(seg(grow, 0.06, 1));
    /* sinking threads, each ending in a small cap that curls */
    for (let i = 0; i < 6; i++) {
      const a0 = 0.5 + i * 0.44 + hash(i) * 0.2, len = Rm * (0.9 + hash(i * 3 + 1) * 0.7) * sg, sway = Math.sin(t * 0.13 + i * 1.7) * 0.12;
      let x = cx + Math.cos(a0) * Rm * 0.16, y = hy + Math.sin(a0) * Rm * 0.16, a = a0 + sway;
      c.beginPath(); c.moveTo(x, y);
      for (let k = 1; k <= 22; k++) { const v = k / 22; a += (Math.PI / 2 - a) * 0.07 + Math.sin(v * 7 + i * 2.1 + t * 0.1) * 0.09; x += Math.cos(a) * (len / 22); y += Math.sin(a) * (len / 22); c.lineTo(x, y); }
      c.strokeStyle = rgba(TYR_MID, 0.2); c.lineWidth = 7 * Math.max(u, 0.6); c.lineCap = 'round'; c.stroke();
      c.strokeStyle = rgba(TYR_HI, 0.26); c.lineWidth = 1.1; c.stroke();
      const cr = (12 + hash(i * 7) * 14) * Math.max(u, 0.6) * sg;
      lobed(c, x, y, cr, 0.3, i * 4.1, t, 1.3);
      g = c.createRadialGradient(x, y, 0, x, y, cr * 1.5); g.addColorStop(0, rgba(TYR, 0.6)); g.addColorStop(1, rgba(TYR_MID, 0.16));
      c.fillStyle = g; c.fill();
      g = c.createLinearGradient(x - cr, y - cr, x + cr, y + cr); g.addColorStop(0, rgba(TYR_HI, 0.75)); g.addColorStop(0.6, rgba(TYR_HI, 0));
      c.strokeStyle = g; c.lineWidth = 1.1; c.stroke();
    }
    /* the fronts: each leaves the heart, advances, fingers, thins, and is gone */
    const NF = 6;
    const ages: number[] = [];
    for (let j = 0; j < NF; j++) ages.push(((j + 0.6) / NF + t * 0.018) % 1);
    ages.sort((a, b) => b - a);
    for (const age of ages) {
      const R = Rm * G * (0.2 + 0.92 * Math.pow(age, 0.62)), al = Math.pow(1 - age, 0.9) * smooth(seg(age, 0, 0.1)), sd = Math.floor(age * 0) + age * 2.2;
      const fy = hy + age * Rm * 0.2 * G;
      for (let k = 2; k >= 0; k--) {
        lobed(c, cx, fy, R * (1 + k * 0.05), 0.1 + 0.26 * age, 1.7 + sd, t);
        g = c.createRadialGradient(cx, fy, R * 0.2, cx, fy, R * 1.5);
        g.addColorStop(0, rgba(TYR, 0.05 * al)); g.addColorStop(0.5, rgba(TYR_MID, 0.16 * al)); g.addColorStop(0.72, rgba(TYR_MID, 0.3 * al)); g.addColorStop(1, rgba(TYR_MID, 0.1 * al));
        c.fillStyle = g; c.fill();
      }
      /* its edge takes the light on the upper left */
      lobed(c, cx, fy, R, 0.1 + 0.26 * age, 1.7 + sd, t);
      g = c.createLinearGradient(cx - R, fy - R, cx + R * 0.7, fy + R * 0.7); g.addColorStop(0, rgba(mix(TYR_HI, BONE, 0.25), 0.85 * al)); g.addColorStop(0.55, rgba(TYR_HI, 0.25 * al)); g.addColorStop(1, rgba(TYR_HI, 0.04 * al));
      c.strokeStyle = g; c.lineWidth = 1.5; c.stroke();
    }
    /* the heart, darker than anything round it */
    const hr = Rm * 0.34 * (0.35 + 0.65 * G);
    lobed(c, cx, hy, hr, 0.16, 9.1, t * 0.6);
    g = c.createRadialGradient(cx + hr * 0.1, hy + hr * 0.12, 0, cx, hy, hr * 1.25);
    g.addColorStop(0, 'rgba(30,6,20,.96)'); g.addColorStop(0.5, rgba(mix(TYR, '20,4,14', 0.35), 0.9)); g.addColorStop(1, rgba(TYR, 0.25));
    c.fillStyle = g; c.fill();
    g = c.createLinearGradient(cx - hr, hy - hr, cx + hr * 0.5, hy + hr * 0.5); g.addColorStop(0, rgba(mix(TYR_HI, BONE, 0.3), 0.8)); g.addColorStop(0.5, rgba(TYR_HI, 0.1)); g.addColorStop(1, rgba(TYR_HI, 0));
    c.strokeStyle = g; c.lineWidth = 1.4; c.stroke();
    halo(c, cx - hr * 0.42, hy - hr * 0.46, hr * 0.5, TYR_HI, 0.2);
  }
  /* near: what hangs in the liquid close to the eye, large and out of focus */
  for (let i = 0; i < 6; i++) {
    const x = (hash(i * 2.7 + 5) * 1.2 - 0.1) * w + Math.sin(t * 0.05 + i) * 20, y = ((hash(i * 4.3) + t * 0.004) % 1) * h * 1.2 - h * 0.1 + par * 70, r = (22 + hash(i * 6.1) * 40) * Math.max(u, 0.6);
    g = c.createRadialGradient(x, y, r * 0.2, x, y, r); g.addColorStop(0, rgba(TYR_MID, 0.07)); g.addColorStop(0.55, rgba(TYR_HI, 0.08)); g.addColorStop(1, rgba(TYR_HI, 0));
    c.fillStyle = g; c.beginPath(); c.arc(x, y, rpos(r), 0, TAU); c.fill();
  }
}

let bloomTick = 0;
/** The bloom is slow and soft, so it is painted at a lower density and only every third frame. */
function groundVenom(c: C2, f: Frame, u: number, grow: number) {
  const { w, h, t, par } = f;
  bloomTick++;
  const key = reduce ? 'still' + grow + ':' + par.toFixed(3) : String(Math.floor(bloomTick / 3));
  const L = layer('venom', key, w, h, w < 700 ? 0.75 : 0.5, (c2) => bloom(c2, w, h, t, par, u, grow));
  if (L) c.drawImage(L, 0, 0, L.width, L.height, 0, 0, w, h);
}

/* ------------------------------------------------------------------ */
/* rust                                                                */
/* ------------------------------------------------------------------ */

const h2 = (x: number, y: number) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
function vn(x: number, y: number) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  return lerp(lerp(h2(xi, yi), h2(xi + 1, yi), ux), lerp(h2(xi, yi + 1), h2(xi + 1, yi + 1), ux), uy);
}

/**
 * The crust is worked out as a small height field (how deep the verdigris
 * stands at each point) and lit from the upper left, so it has an edge that
 * catches light and throws a shadow on the bronze. `u` is how far in from
 * the frame a point lies, roughened; the crust stands wherever the growth
 * has passed it.
 */
/** How far in the grown crust stands (in the units of the field). */
const GROWN = 0.5;
type Field = { key: string; S: number; W: number; H: number; u: Float32Array; fine: Float32Array; pit: Float32Array; T: Float32Array; cv: HTMLCanvasElement; img: ImageData; g: number };
let field: Field | null = null;
function sow(w: number, h: number): Field | null {
  const left = words.length ? Math.min(...words.map((r) => r[0])) : 16, top = words.length ? Math.min(...words.map((r) => r[1])) : 80;
  const Rx = Math.max(40, left * 0.9), Ry = Math.max(40, Math.min(90, top * 0.72));
  const key = w + 'x' + h + ':' + Math.round(Rx);
  if (field && field.key === key) return field;
  const S = w >= 900 ? 2.5 : 2, W = Math.ceil(w / S), H = Math.ceil(h / S);
  const cv = field ? field.cv : document.createElement('canvas');
  cv.width = W; cv.height = H;
  const x2 = cv.getContext('2d');
  if (!x2) return null;
  const F: Field = { key, S, W, H, u: new Float32Array(W * H), fine: new Float32Array(W * H), pit: new Float32Array(W * H), T: new Float32Array(W * H), cv, img: x2.createImageData(W, H), g: -1 };
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const x = i * S, y = j * S, a = Math.min(x, w - x) / Rx, b = Math.min(y, h - y) / Ry, k = j * W + i;
    const m = Math.min(a, b) - 1.0 * (1 - clamp01(a / 2.4)) * (1 - clamp01(b / 2.4));
    if (m > 2.6) { F.u[k] = 9; continue; }
    F.u[k] = m + (vn(x / 130, y / 130) * 0.6 + vn(x / 46 + 9, y / 46 + 4) * 0.4 - 0.5) * 1.5 + (vn(x / 13 + 3, y / 13) - 0.5) * 0.36;
    F.fine[k] = vn(x / 26, y / 26) * 0.45 + vn(x / 9 + 20, y / 9) * 0.35 + vn(x / 4.2 + 7, y / 4.2) * 0.2;
    F.pit[k] = vn(x / 11 + 50, y / 11 + 70);
  }
  field = F;
  return F;
}
function crust(F: Field, grow: number) {
  if (Math.abs(F.g - grow) < 0.0015) return;
  F.g = grow;
  const { W, H, u, fine, pit, T } = F, d = F.img.data, G = lerp(-2.3, GROWN, grow);
  for (let k = 0; k < W * H; k++) {
    const uu = u[k];
    if (uu >= G) { T[k] = 0; continue; }
    let v = Math.min(1, (G - uu) / 0.34) * (0.4 + 0.6 * fine[k]);
    const p = pit[k]; if (p > 0.7) v *= Math.max(0, 1 - (p - 0.7) / 0.08);
    T[k] = v;
  }
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const k = j * W + i, o = k * 4, uu = u[k];
    if (uu > G + 0.9) { d[o + 3] = 0; continue; }
    const t0 = T[k], ul = i > 0 && j > 0 ? T[k - W - 1] : t0, ul2 = i > 1 && j > 1 ? T[k - 2 * W - 2] : ul, fn = fine[k];
    /* the bronze of the frame, tarnished, darker where the crust stands over it */
    const shade = Math.max(0, Math.max(ul, ul2) - t0);
    const bz = (0.45 + 0.5 * fn) * (1 - Math.min(0.85, shade * 2.4));
    let r = 96 * bz, g = 66 * bz, b = 27 * bz, a = clamp01((G + 0.9 - uu) / 0.9) * 0.62 + Math.min(0.3, shade);
    if (t0 > 0.012) {
      const ca = Math.min(1, t0 * 6), L = Math.max(-1, Math.min(1, (t0 - ul) * 6 + (t0 - ul2) * 3)), pw = clamp01((fn - 0.52) * 3) * clamp01(t0 * 1.6);
      let cr = lerp(40, 80, fn) + 70 * pw, cg = lerp(108, 170, fn) + 36 * pw, cb = lerp(92, 140, fn) + 40 * pw;
      if (L > 0) { cr = lerp(cr, 158, L * 0.8); cg = lerp(cg, 222, L * 0.8); cb = lerp(cb, 198, L * 0.8); }
      else { cr = lerp(cr, 10, -L * 0.85); cg = lerp(cg, 36, -L * 0.85); cb = lerp(cb, 32, -L * 0.85); }
      r = lerp(r, cr, ca); g = lerp(g, cg, ca); b = lerp(b, cb, ca); a = a + (0.96 - a) * ca;
    } else if (pit[k] > 0.7 && uu < G - 0.1) { r *= 1.7; g *= 1.6; b *= 1.3; a = Math.max(a, 0.85); } /* a pit: bare bronze */
    d[o] = r; d[o + 1] = g; d[o + 2] = b; d[o + 3] = a * 255;
  }
  F.cv.getContext('2d')?.putImageData(F.img, 0, 0);
}

function groundRust(c: C2, f: Frame, u: number, grow: number) {
  const { w, h, par } = f;
  const F = sow(w, h);
  if (!F) return;
  /* grown, it is one still picture, kept */
  if (grow >= 1) { c.save(); c.translate(0, Math.round(-par * 8)); cache(c, 'hero-rust', F.key, [0, 0, w, h], (c2) => rustPaint(c2, w, h, 0, u, 1, F)); c.restore(); return; }
  rustPaint(c, w, h, par, u, grow, F);
}
function rustPaint(c: C2, w: number, h: number, par: number, u: number, grow: number, F: Field) {
  crust(F, grow);
  /* far: the stain that runs ahead of the crust */
  const reachIn = (w >= 900 ? 300 : 110) * (0.3 + 0.7 * grow);
  let g = c.createLinearGradient(0, 0, reachIn, 0); g.addColorStop(0, 'rgba(34,84,70,.34)'); g.addColorStop(1, 'rgba(34,84,70,0)'); c.fillStyle = g; c.fillRect(0, 0, reachIn, h);
  g = c.createLinearGradient(w, 0, w - reachIn, 0); g.addColorStop(0, 'rgba(34,84,70,.34)'); g.addColorStop(1, 'rgba(34,84,70,0)'); c.fillStyle = g; c.fillRect(w - reachIn, 0, reachIn, h);
  g = c.createLinearGradient(0, 0, 0, 200); g.addColorStop(0, 'rgba(34,84,70,.3)'); g.addColorStop(1, 'rgba(34,84,70,0)'); c.fillStyle = g; c.fillRect(0, 0, w, 200);
  g = c.createLinearGradient(0, h, 0, h - 200); g.addColorStop(0, 'rgba(34,84,70,.3)'); g.addColorStop(1, 'rgba(34,84,70,0)'); c.fillStyle = g; c.fillRect(0, h - 200, w, 200);
  /* mid: the crust itself */
  c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
  c.drawImage(F.cv, 0, 0, F.W, F.H, 0, -par * 6, F.W * F.S, F.H * F.S);
  /* near: grains standing proud of it, each with its light and its shadow */
  const G = lerp(-2.3, GROWN, grow), n = Math.round((w * 2 + h * 2) / 9);
  for (let i = 0; i < n; i++) {
    const side = i % 4, v = hash(i * 1.71), dpt = Math.pow(hash(i * 3.3 + 2), 1.6);
    const x = side === 0 ? dpt * 260 * u + 2 : side === 1 ? w - dpt * 260 * u - 2 : v * w;
    const y = side === 2 ? dpt * 110 + 2 : side === 3 ? h - dpt * 110 - 2 : v * h;
    const k = Math.min(F.H - 1, Math.max(0, Math.round(y / F.S))) * F.W + Math.min(F.W - 1, Math.max(0, Math.round(x / F.S)));
    if (F.u[k] > G - 0.25 || F.T[k] < 0.2) continue;
    const r = 1.1 + hash(i * 5.9) * 2.6, yy = y + par * 10;
    c.beginPath(); c.arc(x + r * 0.7, yy + r * 0.7, r, 0, TAU); c.fillStyle = 'rgba(6,22,18,.55)'; c.fill();
    c.beginPath(); c.arc(x, yy, r, 0, TAU); c.fillStyle = hash(i * 7.7) > 0.8 ? rgba(BRONZE_HI, 0.85) : rgba(mix(VERD_HI, BONE, hash(i) * 0.5), 0.9); c.fill();
    c.beginPath(); c.arc(x - r * 0.3, yy - r * 0.3, r * 0.4, 0, TAU); c.fillStyle = rgba(BONE, 0.8); c.fill();
  }
}

/* ------------------------------------------------------------------ */

if (cvEl && hero) {
  const pressed = () => (hero.querySelector('.triad button.on') as HTMLElement | null)?.dataset.state || 'arrow';
  const now = pressed();
  let mA = now === 'arrow' ? 1 : 0, mV = now === 'venom' ? 1 : 0, mR = now === 'rust' ? 1 : 0;
  let gV = now === 'venom' ? 1 : 0, gR = now === 'rust' ? 1 : 0;
  const pic = live(cvEl, (c, f) => {
    const { w, h, dt } = f, st = pressed();
    measure();
    veil(w, h, lerp(w < 700 ? 0.6 : 0.78, 0.88, Math.max(mR, mV * 0.4)), w < 700 ? 22 : 52);
    mA = ease(mA, st === 'arrow' ? 1 : 0, dt, 2.4); mV = ease(mV, st === 'venom' ? 1 : 0, dt, 2.4); mR = ease(mR, st === 'rust' ? 1 : 0, dt, 2.4);
    /* the bloom and the crust take their time arriving, and are cleared once they are out of sight */
    gV = st === 'venom' ? toward(gV, 1, dt, 0.15) : mV < 0.02 ? 0 : gV;
    gR = st === 'rust' ? toward(gR, 1, dt, 0.24) : mR < 0.02 ? 0 : gR;
    /* only the part of the hero that is on the screen is painted */
    const top = cvEl.getBoundingClientRect().top, y0 = Math.max(0, -top - 8), y1 = Math.min(h, (window.innerHeight || h) - top + 8);
    if (y1 <= y0) return;
    c.save(); c.beginPath(); c.rect(0, y0, w, y1 - y0); c.clip();
    const u = Math.max(0.5, Math.min(1.1, w / 1440)), fade = smooth(f.p);
    if (mA > 0.004) { c.save(); c.globalAlpha = mA * fade; groundArrow(c, f, u); c.restore(); }
    if (mV > 0.004) { c.save(); c.globalAlpha = mV * fade; groundVenom(c, f, u, gV); c.restore(); }
    if (mR > 0.004) { c.save(); c.globalAlpha = mR * fade; groundRust(c, f, u, smooth(gR)); c.restore(); }
    c.restore();
  }, { from: 1.4, to: 1.0, speed: 1.2, maxDpr: 1.5 });
  /* the faces arrive after the first paint and move the words */
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => pic?.redraw()).catch(() => {});
}
