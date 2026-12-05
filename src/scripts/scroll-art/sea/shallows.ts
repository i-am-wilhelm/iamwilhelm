/**
 * The sunlight zone.
 *
 * Going under: the surface seen from below is Snell's window, the whole sky
 * squeezed into one bright disc overhead with the dark mirror of the deep
 * all round it. The feed's cards are small dark tiles on it now. A net of
 * caustics lies on the first metres and the bubbles of the entry go up.
 *
 * The shoal: every fish steers by the fish ahead of it, so a turn runs
 * through the shoal from front to back and the flanks flash as they come
 * round.
 *
 * The mimic octopus (Thaumoctopus mimicus): banded brown and white, eyes on
 * stalks with a horn over each. It does its three impressions as the
 * section passes: a lionfish (arms held out stiff all round as it jets
 * mantle first), a banded sea snake (six arms down a burrow, two laid out
 * in a line), a flatfish (every arm swept back into one leaf, gliding over
 * the sand). At the line about the costume it lets them go.
 */
import { TAU, cache, clamp01, hash, lerp, seg, smooth } from '../kit';
import { boxOf, col, curve, glow, lin, mark, markEl, plate, reach, seen, spot, thin, topOf } from './stage';
import type { Pt, Stage } from './stage';
import { bump } from './mount';
import type { Part } from './mount';

/* ---- Snell's window, the caustics, the bubbles -------------------------- */

function under(S: Stage) {
  const b = boxOf(S, 'bump-under');
  if (!b || b.y > S.H * 1.2 || b.y + b.h < -S.H * 1.3) return;
  const { c, W, H, t } = S, p = bump('going-under');
  const gone = clamp01((H * 0.6 - (b.y + b.h)) / (H * 1.1));
  const a = smooth(seg(p, 0.02, 0.4)) * (1 - gone);
  if (a <= 0.01) return;
  const rx = Math.min(W * (S.phone ? 0.62 : 0.4), H * 0.72), ry = rx * 0.4;
  const cx = W / 2, cy = H * 0.19 - gone * H * 0.5 + (1 - smooth(seg(p, 0, 0.5))) * -H * 0.25;

  /* the caustic net on the first metres: two families of wavering lines, each line fading as it goes down */
  /* each family is painted once; the two slide against each other, and it is their crossing that moves */
  const gap = S.phone ? 46 : 66, n = Math.ceil(W / gap) + 10, deep = Math.round(H * 0.46);
  for (let fam = 0; fam < 2; fam++) {
    c.save(); c.globalAlpha = a;
    c.translate(Math.round(Math.sin(t * (0.55 + fam * 0.19) + fam * 2.1) * 18), Math.round(Math.sin(t * 0.41 + fam * 1.3) * 5));
    cache(c, 'sea-caustic-' + fam, `${W}x${H}`, [-gap * 2, -8, W + gap * 4, deep + 16], (k2) => {
      k2.lineWidth = 1.3;
      const lean = fam ? -0.55 : 0.5;
      for (let band = 0; band < 3; band++) {
        k2.strokeStyle = col('214,246,252', [0.26, 0.14, 0.05][band]);
        k2.beginPath();
        for (let k = -8; k < n; k++) {
          for (let j = 0; j <= 5; j++) {
            const y = ((band * 5 + j) / 15) * deep;
            const x = k * gap + y * lean + Math.sin(y * 0.021 + k * 1.9 + fam * 1.3) * 17 + Math.sin(y * 0.047 - k * 0.7) * 7 + (fam ? gap * 0.5 : 0);
            if (j) k2.lineTo(x, y); else k2.moveTo(x, y);
          }
        }
        k2.stroke();
      }
    });
    c.restore();
  }

  /* the dark mirror round the window, the window and the sun in it: painted once and laid down whole */
  const wob = (th: number, tt: number) => rx * (1 + 0.022 * Math.sin(th * 7 + tt * 1.1) + 0.014 * Math.sin(th * 13 - tt * 1.7));
  c.save(); c.translate(Math.round(cx), Math.round(cy)); c.globalAlpha = a;
  cache(c, 'sea-snell', String(Math.round(rx)), [-rx * 1.76, -ry * 1.76, rx * 3.52, ry * 3.52], (k) => {
    k.save(); k.scale(1, ry / rx);
    const ring = k.createRadialGradient(0, 0, rx * 0.96, 0, 0, rx * 1.75);
    ring.addColorStop(0, col('4,40,56', 0.62)); ring.addColorStop(0.45, col('4,40,56', 0.24)); ring.addColorStop(1, col('4,40,56', 0));
    k.fillStyle = ring; k.beginPath(); k.arc(0, 0, rx * 1.75, 0, TAU); k.fill();
    const disc = new Path2D(); disc.arc(0, 0, rx * 0.975, 0, TAU);
    const sky = k.createRadialGradient(rx * 0.28, -rx * 0.1, 0, 0, 0, rx);
    sky.addColorStop(0, col('250,254,255', 0.98)); sky.addColorStop(0.25, col('214,240,246', 0.86)); sky.addColorStop(0.8, col('150,212,226', 0.62)); sky.addColorStop(1, col('110,190,210', 0.5));
    k.fillStyle = sky; k.fill(disc);
    k.restore();
    glow(k, rx * 0.28, -ry * 0.1, rx * 0.5, '255,250,230', 0.7);
    /* the band of the rim */
    k.save(); k.scale(1, ry / rx); k.strokeStyle = 'rgba(122,196,214,.55)'; k.lineWidth = rx * 0.07; k.beginPath(); k.arc(0, 0, rx, 0, TAU); k.stroke(); k.restore();
  });
  c.scale(1, ry / rx);
  /* the swell from underneath: bright seams sliding across the disc, each stopping short of the rim, so nothing needs clipping */
  c.strokeStyle = 'rgba(255,255,255,.34)'; c.lineWidth = 2; c.beginPath();
  for (let i = 0; i < 9; i++) {
    const yy = -rx + (i + 0.5) * rx * 0.22 + Math.sin(t * 0.5 + i) * rx * 0.03, half = rx * 0.95 * Math.sqrt(Math.max(0, 1 - (yy * yy) / (rx * rx)));
    if (half < rx * 0.2) continue;
    for (let k = 0; k <= 28; k++) { const x = -half + (k / 14) * half, y2 = yy + Math.sin(x * 0.012 + i * 2.1 + t * 0.7) * rx * 0.04 * Math.sin((k / 28) * Math.PI); if (k) c.lineTo(x, y2); else c.moveTo(x, y2); }
  }
  c.stroke();
  /* the feed, from below: six dark tiles and the dent each makes */
  for (let i = 0; i < 6; i++) {
    const tx = (hash(i * 3.3) - 0.5) * rx * 1.36, ty = (hash(i * 7.1) - 0.5) * rx * 1.0 + Math.sin(t * 0.5 + i) * 4, s = rx * (0.055 + 0.03 * hash(i));
    c.save(); c.translate(tx, ty); c.rotate(hash(i * 5) * 3 + Math.sin(t * 0.3 + i) * 0.1);
    c.fillStyle = 'rgba(20,70,90,.5)'; c.beginPath(); c.roundRect(-s, -s * 0.92, s * 2, s * 1.84, s * 0.24); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1.2; c.beginPath(); c.roundRect(-s * 1.14, -s * 1.06, s * 2.28, s * 2.12, s * 0.3); c.stroke();
    c.restore();
  }
  /* its rim wavers with the swell above */
  c.beginPath();
  for (let i = 0; i <= 72; i++) { const th = (i / 72) * TAU, r = wob(th, t); if (i) c.lineTo(Math.cos(th) * r, Math.sin(th) * r); else c.moveTo(Math.cos(th) * r, Math.sin(th) * r); }
  c.closePath();
  c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 2.2; c.stroke();
  c.restore();

  /* the plume from the entry: bubbles wobbling up toward the window, each with its glint */
  const plume = smooth(seg(p, 0, 0.25)) * (1 - seg(p, 0.75, 1) * 0.7) * (1 - gone);
  const nb = S.phone ? 26 : 40;
  for (let i = 0; i < nb; i++) {
    const sp = 0.05 + hash(i * 1.7) * 0.09, q = (hash(i * 9.3) + t * sp) % 1;
    const y = lerp(H * 1.02, cy + ry * 0.4, q), spread = 20 + q * (S.phone ? 90 : 170);
    const x = cx + (hash(i * 4.1) - 0.5) * 2 * spread + Math.sin(t * (1.2 + hash(i)) + i) * (4 + q * 9);
    const r = (1.5 + hash(i * 2.9) * 7) * (0.6 + q * 0.6), al = plume * (0.3 + 0.5 * hash(i * 6.1)) * Math.min(1, (1 - q) * 5);
    if (al < 0.02) continue;
    c.fillStyle = col('210,244,250', al * 0.16); c.strokeStyle = col('235,250,253', al); c.lineWidth = 1;
    c.beginPath(); c.ellipse(x, y, r, r * (0.86 + 0.1 * Math.sin(t * 5 + i)), 0, 0, TAU); c.fill(); c.stroke();
    if (r > 3) { c.strokeStyle = col('255,255,255', al); c.lineWidth = 1.3; c.beginPath(); c.arc(x, y, r * 0.62, -2.5, -1.5); c.stroke(); }
  }
}

/* ---- the shoal ---------------------------------------------------------- */

const FISH: Pt[] = [[-0.5, 0.01], [-0.3, -0.13], [0, -0.165], [0.26, -0.09], [0.4, -0.035], [0.52, -0.15], [0.47, 0], [0.52, 0.15], [0.4, 0.035], [0.26, 0.085], [0, 0.15], [-0.3, 0.12]];
let fishPath: Path2D | null = null;

function shoal(S: Stage) {
  const y0 = topOf(S, 'shoal');
  if (y0 < -S.H * 0.9 || y0 > S.H * 1.6) return;
  const { c, W, H } = S, p = smooth(reach(S, 'shoal', 1.2, 0.7));
  if (p <= 0.01) return;
  if (!fishPath) fishPath = curve(FISH, true, 0.14);
  const n = S.phone ? 60 : 104, rx = S.phone ? 120 : 270, ry = S.phone ? 60 : 110, T = S.t;
  /* each fish is set straight onto the canvas by its own matrix: no saving and restoring a hundred times a frame */
  const m0 = c.getTransform(), dpr = m0.a;
  /* where the shoal is, and which way it heads, at a moment */
  const where = (t: number): [number, number, number, number] => {
    const a = t * 0.13;
    return [W * (0.5 + 0.4 * Math.sin(a)), y0 - H * 0.1 + H * 0.17 * Math.sin(a * 2 + 0.6), Math.cos(a), 0.6 * Math.cos(a * 2 + 0.6)];
  };
  const base = (S.phone ? 0.5 : 1) * p;
  for (let i = 0; i < n; i++) {
    /* a fish further back in the shoal does what the lead did a moment ago */
    const along = hash(i * 2.3) * 2 - 1, across = (hash(i * 5.9) + hash(i * 8.3) - 1), back = (along + 1) * 0.5;
    const [cx, cy, vx, vy] = where(T - back * 2.4 - hash(i * 3.1) * 0.3);
    const sp = Math.hypot(vx, vy) || 1, hx = vx / sp, turn = Math.abs(hx);
    const dir = hx >= 0 ? 1 : -1;
    const x = cx - dir * along * rx * 0.25 * turn + (hash(i * 7.7) - 0.5) * rx * (1.2 - 0.7 * turn) + Math.sin(T * 1.3 + i) * 3;
    const y = cy + across * ry * Math.sqrt(1 - along * along * 0.6) + Math.cos(T * 1.1 + i * 1.7) * 3;
    if (x < -40 || x > W + 40 || y < -40 || y > H + 40) continue;
    /* behind the words a fish is thinned, so it never costs them their contrast */
    const strength = base * (S.phone ? 1 : thin(S, x));
    const far = hash(i * 11.3), len = (S.phone ? 16 : 24) * (0.6 + 0.55 * (1 - far));
    const flash = Math.pow(1 - turn, 2) * (0.5 + 0.5 * hash(i)) + 0.12 * Math.max(0, Math.sin(T * 2 + i * 2.2));
    const rot = Math.atan2(vy, Math.abs(vx) + 0.15) * dir * 0.8, cs = Math.cos(rot), sn = Math.sin(rot), kx = -dir * len * Math.max(0.22, turn) * dpr, ky = len * (1 + Math.sin(T * 9 + i) * 0.04) * dpr;
    c.setTransform(cs * kx, sn * kx, -sn * ky, cs * ky, x * dpr + m0.e, y * dpr + m0.f);
    /* far fish are dimmer and bluer: they take the water's colour */
    c.fillStyle = col(far > 0.6 ? '18,74,92' : '6,38,52', (far > 0.6 ? 0.6 : 0.88) * strength); c.fill(fishPath);
    const fa = clamp01(0.16 + flash) * strength * (far > 0.6 ? 0.6 : 1);
    if (fa > 0.1) { c.fillStyle = col('226,250,252', fa); c.beginPath(); c.ellipse(-0.06, 0.035, 0.3, 0.05 + 0.07 * flash, 0, 0, TAU); c.fill(); }
  }
  c.setTransform(m0);
}

/* ---- the mimic octopus -------------------------------------------------- */

type Pose = { beta: number[]; len: number[]; curl: number[]; tip: number; amp: number; k: number; uni: number; mantle: number; band: number; flat: number };
const idx = [0, 1, 2, 3, 4, 5, 6, 7];
const LION: Pose = { beta: idx.map((i) => Math.PI + (i - 3.5) * 0.6), len: idx.map((i) => 0.95 + 0.16 * hash(i)), curl: idx.map((i) => -(i - 3.5) * 0.1), tip: 0.2, amp: 0.1, k: 1.2, uni: 0, mantle: 0, band: 1, flat: 0 };
const SNAKE: Pose = { beta: idx.map((i) => (i === 0 ? 0.06 : i === 7 ? Math.PI - 0.06 : Math.PI / 2 + (i - 3.5) * 0.2)), len: idx.map((i) => (i === 0 || i === 7 ? 1.3 : 0.13)), curl: idx.map(() => 0), tip: 0, amp: 0.5, k: 1.6, uni: 0, mantle: Math.PI / 2, band: 1.25, flat: 0 };
const SOLE: Pose = { beta: idx.map((i) => Math.PI + (i - 3.5) * 0.36), len: idx.map((i) => 0.9 - Math.abs(i - 3.5) * 0.02), curl: idx.map((i) => -(i - 3.5) * 0.66), tip: 0, amp: 0.07, k: 1.1, uni: 1, mantle: 0, band: 0.14, flat: 1 };
const SELF: Pose = { beta: idx.map((i) => Math.PI / 2 + (i - 3.5) * 0.4), len: idx.map((i) => 0.78 + 0.3 * hash(i * 3)), curl: idx.map((i) => (i - 3.5) * 0.42), tip: 2.6, amp: 0.2, k: 0.8, uni: 0, mantle: -Math.PI / 2 - 0.5, band: 0.92, flat: 0 };
const POSES = [LION, SNAKE, SOLE, SELF];

function blend(q: number): Pose {
  const i = Math.min(2, Math.floor(q)), f = smooth(q - i), A = POSES[i], B = POSES[i + 1];
  const mix = (a: number[], b: number[]) => a.map((v, k) => lerp(v, b[k], f));
  return { beta: mix(A.beta, B.beta), len: mix(A.len, B.len), curl: mix(A.curl, B.curl), tip: lerp(A.tip, B.tip, f), amp: lerp(A.amp, B.amp, f), k: lerp(A.k, B.k, f), uni: lerp(A.uni, B.uni, f), mantle: lerp(A.mantle, B.mantle, f), band: lerp(A.band, B.band, f), flat: lerp(A.flat, B.flat, f) };
}

const BROWN = '74,40,24', CREAM = '246,234,210';

/** The animal it is doing, far off behind it: dimmer and bluer, as things are at a distance. */
function model(c: CanvasRenderingContext2D, which: number, u: number, t: number, a: number) {
  if (a <= 0.01) return;
  c.strokeStyle = col('168,214,224', a); c.fillStyle = col('168,214,224', a * 0.5); c.lineCap = 'round'; c.lineJoin = 'round';
  if (which === 0) {
    /* a lionfish: the deep body, the fan of dorsal spines, the great pectoral fans */
    const body = curve([[-0.42 * u, 0], [-0.3 * u, -0.13 * u], [0, -0.17 * u], [0.3 * u, -0.07 * u], [0.42 * u, 0], [0.3 * u, 0.07 * u], [0, 0.15 * u], [-0.3 * u, 0.11 * u]]);
    c.fill(body); c.lineWidth = 1; c.beginPath();
    for (let i = 0; i < 12; i++) { const bx = (-0.24 + i * 0.045) * u, an = -1.95 + i * 0.07; c.moveTo(bx, -0.13 * u); c.lineTo(bx + Math.cos(an) * 0.34 * u, -0.13 * u + Math.sin(an) * 0.34 * u); }
    for (let i = 0; i < 11; i++) { const an = 0.5 + i * 0.2 + Math.sin(t + i) * 0.03; c.moveTo(-0.16 * u, 0.04 * u); c.lineTo(-0.16 * u + Math.cos(an) * 0.42 * u, 0.04 * u + Math.sin(an) * 0.42 * u); }
    for (let i = 0; i < 7; i++) { const an = -0.5 + i * 0.17; c.moveTo(0.4 * u, 0); c.lineTo(0.4 * u + Math.cos(an) * 0.2 * u, Math.sin(an) * 0.2 * u); }
    c.stroke();
  } else if (which === 1) {
    /* a banded sea krait: a rope of a body in loops, the tail flattened to a paddle */
    c.lineWidth = 0.05 * u; c.setLineDash([0.07 * u, 0.045 * u]); c.beginPath();
    for (let i = 0; i <= 40; i++) { const f = i / 40, x = (-0.6 + f * 1.2) * u, y = Math.sin(f * 7 + t * 1.2) * 0.1 * u * (0.5 + f); if (i) c.lineTo(x, y); else c.moveTo(x, y); }
    c.stroke(); c.setLineDash([]);
  } else {
    /* a sole: an oval fringed all round by its fins, both eyes on the upper side */
    c.beginPath(); c.ellipse(0, 0, 0.42 * u, 0.2 * u, 0, 0, TAU); c.fill();
    c.lineWidth = 1; c.beginPath();
    for (let i = 0; i < 44; i++) { const th = (i / 44) * TAU, w = 1 + 0.2 * Math.sin(th * 9 + t * 3); c.moveTo(Math.cos(th) * 0.42 * u, Math.sin(th) * 0.2 * u); c.lineTo(Math.cos(th) * 0.5 * u * w, Math.sin(th) * 0.27 * u * w); }
    c.moveTo(0.42 * u, 0); c.lineTo(0.6 * u, -0.07 * u); c.lineTo(0.6 * u, 0.07 * u); c.closePath(); c.stroke();
  }
}

function octopus(S: Stage, x: number, y: number, u: number, q: number, a: number, sand: boolean) {
  const { c, t } = S, P = blend(q);
  const wL = clamp01(1 - q), wSn = clamp01(1 - Math.abs(q - 1)), wSo = clamp01(1 - Math.abs(q - 2)), wSelf = clamp01(q - 2);
  c.save(); c.translate(x, y); c.globalAlpha = a;

  /* the animals it is taking off */
  c.save(); c.translate(-u * 0.25, -u * 1.42); model(c, 0, u * 0.9, t, 0.32 * wL); model(c, 1, u * 0.9, t, 0.32 * wSn); model(c, 2, u * 0.9, t, 0.32 * wSo); c.restore();

  /* the sand it works over, with the mouth of its burrow */
  if (sand) {
    const sa = clamp01(wSn + wSo + wSelf);
    const sy = u * lerp(0.28, 0.95, wSelf);
    c.fillStyle = lin(c, 0, sy - u * 0.1, 0, sy + u * 0.7, [[0, col('206,196,150', 0.5 * sa)], [1, col('206,196,150', 0)]]);
    c.beginPath(); c.ellipse(0, sy + u * 0.3, u * 2.0, u * 0.42, 0, 0, TAU); c.fill();
    c.strokeStyle = col('240,232,196', 0.34 * sa); c.lineWidth = 1;
    for (let i = 0; i < 7; i++) { const yy = sy + u * (0.12 + i * 0.07), w = u * (1.6 - i * 0.14); c.beginPath(); c.moveTo(-w, yy); c.quadraticCurveTo(0, yy - u * 0.05 + Math.sin(i * 2.3) * 5, w, yy + Math.sin(i) * 4); c.stroke(); }
    if (wSn > 0.01) { c.fillStyle = col('6,30,40', 0.7 * wSn); c.beginPath(); c.ellipse(0, u * 0.3, u * 0.34, u * 0.09, 0, 0, TAU); c.fill(); c.strokeStyle = col('240,232,196', 0.6 * wSn); c.lineWidth = 1.5; c.beginPath(); c.ellipse(0, u * 0.3, u * 0.38, u * 0.11, 0, 0.1, Math.PI - 0.1); c.stroke(); }
  }

  /* as a flatfish it lies low: the whole animal is pressed flat */
  c.scale(1, lerp(1, 0.8, P.flat));
  /* the eight arms: where each runs, then its bands */
  const N = 22, glide = P.flat * Math.sin(t * 1.6) * 0.03;
  /* a flounder goes over the sand in one long ripple, snout to tail */
  if (wSo > 0.02 && !S.still) c.translate(Math.sin(t * 0.7) * u * 0.06 * wSo, Math.sin(t * 1.4) * u * 0.02 * wSo);
  c.translate(u * 0.3 * wSo, 0);
  const arms = idx.map((i) => {
    const pts: Pt[] = [], ph = P.uni ? lerp(i * 1.9, 0, P.uni) : i * 1.9, L = P.len[i] * u;
    let ax = Math.cos(P.beta[i]) * u * 0.1, ay = Math.sin(P.beta[i]) * u * 0.1;
    const side = i < 4 ? -1 : 1;
    for (let j = 0; j <= N; j++) {
      const s = j / N;
      const ang = P.beta[i] + P.curl[i] * s + side * P.tip * s * s * s + P.amp * Math.sin(P.k * s * TAU - t * (1.4 + wSn * 1.6) + ph) * (0.25 + s) + glide;
      pts.push([ax, ay]); ax += (Math.cos(ang) * L) / N; ay += (Math.sin(ang) * L) / N;
    }
    return pts;
  });
  const w0 = u * 0.105;
  const drawArm = (i: number) => {
    const pts = arms[i], thick = (s: number) => (w0 * Math.pow(1 - s, 0.85) + 0.9) * (P.len[i] < 0.3 ? 0.6 : 1);
    c.lineCap = 'round';
    /* its shadow side first, wider, so the arm has a body */
    for (let pass = 0; pass < 2; pass++) {
      for (let j = 0; j < N; j++) {
        const s = j / N, band = Math.floor(s * 15 + 0.5) % 2;
        const mixv = 0.5 + (band ? 0.5 : -0.5) * Math.min(1, P.band);
        c.strokeStyle = pass ? `rgb(${lerp(74, 246, mixv) | 0},${lerp(40, 234, mixv) | 0},${lerp(24, 210, mixv) | 0})` : col('4,26,36', 0.6);
        c.lineWidth = thick(s) + (pass ? 0 : 3);
        c.beginPath(); c.moveTo(pts[j][0], pts[j][1] + (pass ? 0 : 1.5)); c.lineTo(pts[j + 1][0], pts[j + 1][1] + (pass ? 0 : 1.5)); c.stroke();
      }
    }
    /* a line of light along the upper edge */
    c.strokeStyle = col('255,252,240', 0.5); c.lineWidth = 1; c.beginPath();
    for (let j = 0; j <= N - 3; j++) { const s = j / N, w = thick(s) * 0.32; if (j) c.lineTo(pts[j][0], pts[j][1] - w); else c.moveTo(pts[j][0], pts[j][1] - w); }
    c.stroke();
  };
  /* as a flatfish the arms lie in one skin */
  if (wSo > 0.02) {
    /* the mantle is the fish's snout: one outline from its tip round the outer arms and back */
    const hullPts: Pt[] = ([[u * 0.8, 0], [u * 0.42, -u * 0.27]] as Pt[]).concat(arms[0].slice(3), [arms[2][N], arms[3][N], arms[4][N], arms[5][N]], arms[7].slice(3).reverse(), [[u * 0.42, u * 0.27]]);
    const skin = curve(hullPts, true, 0.1);
    c.fillStyle = col('4,26,36', 0.5 * wSo); c.save(); c.translate(0, 4); c.fill(skin); c.restore();
    c.fillStyle = lin(c, 0, -u * 0.5, 0, u * 0.5, [[0, col('196,160,108', 0.97 * wSo)], [1, col('138,100,64', 0.97 * wSo)]]); c.fill(skin);
    /* the fins that fringe a flounder all the way round, a wave running back along them */
    c.strokeStyle = col('222,196,150', 0.85 * wSo); c.lineWidth = 1.1; c.lineCap = 'round'; c.beginPath();
    const cxm = -u * 0.2;
    for (let k = 2; k < hullPts.length - 1; k++) {
      const [hx, hy] = hullPts[k], dxn = hx - cxm, dyn = hy * 2.2, dn = Math.hypot(dxn, dyn) || 1, ln = u * 0.075 * (1 + 0.45 * Math.sin(k * 0.8 - t * 4));
      c.moveTo(hx, hy); c.lineTo(hx + (dxn / dn) * ln - u * 0.02, hy + (dyn / dn) * ln);
    }
    c.stroke();
    c.strokeStyle = col(CREAM, 0.85 * wSo); c.lineWidth = 1.3; c.stroke(skin);
    /* the tail, where the arm tips are gathered into a fan */
    const tipA = arms[3][N], tipB = arms[4][N], tx = (tipA[0] + tipB[0]) / 2, ty = (tipA[1] + tipB[1]) / 2;
    const fan = curve([[tx + u * 0.1, ty - u * 0.05], [tx - u * 0.2, ty - u * 0.2], [tx - u * 0.3, ty], [tx - u * 0.2, ty + u * 0.2], [tx + u * 0.1, ty + u * 0.05]], true, 0.12);
    c.fillStyle = col('150,110,72', 0.95 * wSo); c.fill(fan); c.stroke(fan);
    c.lineWidth = 0.9; c.beginPath(); for (let k = -2; k <= 2; k++) { c.moveTo(tx + u * 0.06, ty + k * u * 0.02); c.lineTo(tx - u * 0.26, ty + k * u * 0.075); } c.stroke();
    /* its back: mottled like the sand it lies on, the lateral line arched over where the gut is */
    for (let k = 0; k < 26; k++) {
      const f = hash(k * 3.1), sx2 = lerp(u * 0.3, tx + u * 0.25, f), half = u * 0.5 * Math.sin(Math.PI * clamp01(0.12 + f * 0.8)), sy2 = (hash(k * 7.7) * 2 - 1) * half * 0.8, r = u * (0.018 + 0.03 * hash(k * 5.3));
      c.fillStyle = k % 3 ? col('92,62,38', 0.55 * wSo) : col('236,216,176', 0.6 * wSo);
      c.beginPath(); c.ellipse(sx2, sy2, r * 1.3, r, 0, 0, TAU); c.fill();
    }
    c.strokeStyle = col('80,52,32', 0.6 * wSo); c.lineWidth = 1; c.beginPath(); c.moveTo(u * 0.3, -u * 0.02); c.quadraticCurveTo(u * 0.05, -u * 0.16, -u * 0.25, -u * 0.02); c.lineTo(tx + u * 0.1, ty); c.stroke();
  }
  /* inside that skin the arms are only ridges */
  c.globalAlpha = a * (1 - 0.82 * wSo);
  for (const i of [1, 3, 5, 6]) drawArm(i);
  c.globalAlpha = a;

  /* the mantle: a soft sac, banded, breathing */
  const br = 1 + Math.sin(t * 1.7) * 0.035, mx = Math.cos(P.mantle), my = Math.sin(P.mantle);
  c.save(); c.translate(mx * u * 0.36, my * u * 0.36); c.rotate(P.mantle);
  /* down the burrow the mantle is out of sight */
  c.scale(1 - 0.85 * wSn, 1 - 0.5 * wSn);
  const mw = u * 0.3, mh = u * lerp(0.2, 0.16, P.flat) * br;
  const sac = curve([[-mw * 0.9, 0], [-mw * 0.5, -mh * 0.9], [mw * 0.3, -mh], [mw * 1.05, -mh * 0.5], [mw * 1.25, 0], [mw * 1.05, mh * 0.5], [mw * 0.3, mh], [-mw * 0.5, mh * 0.9]]);
  c.fillStyle = col('4,26,36', 0.6); c.save(); c.translate(0, 2); c.fill(sac); c.restore();
  c.fillStyle = lin(c, 0, -mh, 0, mh, [[0, `rgb(${BROWN.split(',').map((v) => Math.min(255, +v + 70)).join(',')})`], [1, `rgb(${BROWN})`]]); c.fill(sac);
  c.save(); c.clip(sac);
  c.strokeStyle = col(CREAM, 0.9 * Math.min(1, P.band)); c.lineWidth = u * 0.045;
  for (let i = 0; i < 5; i++) { const bx = -mw * 0.6 + i * mw * 0.42; c.beginPath(); c.moveTo(bx, -mh * 1.1); c.quadraticCurveTo(bx + mw * 0.14, 0, bx, mh * 1.1); c.stroke(); }
  c.restore();
  c.strokeStyle = col('255,250,236', 0.6); c.lineWidth = 1; c.beginPath(); c.moveTo(-mw * 0.5, -mh * 0.86); c.quadraticCurveTo(mw * 0.4, -mh * 1.1, mw * 1.1, -mh * 0.4); c.stroke();
  c.restore();

  /* the head, and the eyes on their stalks with a horn over each */
  c.fillStyle = col('4,26,36', 0.6); c.beginPath(); c.ellipse(0, 2, u * 0.18, u * 0.15, 0, 0, TAU); c.fill();
  c.fillStyle = `rgb(${BROWN})`; c.beginPath(); c.ellipse(0, 0, u * 0.17, u * 0.14, 0, 0, TAU); c.fill();
  c.fillStyle = col(CREAM, 0.85); c.beginPath(); c.ellipse(-u * 0.02, -u * 0.02, u * 0.07, u * 0.04, 0.3, 0, TAU); c.fill();
  c.globalAlpha = a * (1 - 0.82 * wSo);
  for (const i of [0, 2, 4, 7]) drawArm(i);
  c.globalAlpha = a;
  const up = P.mantle < -0.6 ? [0.2, -1] : [0.15, -1];
  for (const e of [-1, 1]) {
    const ex = (e * 0.085 + up[0] * 0.1) * u, ey = -u * 0.19;
    c.strokeStyle = `rgb(${BROWN})`; c.lineWidth = u * 0.06; c.lineCap = 'round'; c.beginPath(); c.moveTo(ex * 0.7, -u * 0.08); c.lineTo(ex, ey); c.stroke();
    c.fillStyle = col(CREAM, 1); c.beginPath(); c.ellipse(ex, ey, u * 0.05, u * 0.042, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgb(10,14,18)'; c.fillRect(ex - u * 0.035, ey - u * 0.009, u * 0.07, u * 0.018);
    c.strokeStyle = `rgb(${BROWN})`; c.lineWidth = u * 0.022; c.beginPath(); c.moveTo(ex, ey - u * 0.04); c.lineTo(ex + e * u * 0.015, ey - u * 0.115); c.stroke();
  }
  c.restore();
}

function front(S: Stage) {
  under(S);
  if (S.phone) {
    c2(S);
    return;
  }
  /* on a desk it keeps the reader company down the left margin for the length of the section */
  const zone = boxOf(S, 'zone-sun');
  if (!zone) return;
  const yA = topOf(S, 'mimic'), yB = topOf(S, 'costume'), H = S.H;
  const a = smooth(reach(S, 'mimic', 0.98, 0.62)) * clamp01((zone.y + zone.h - H * 0.42) / (H * 0.3));
  if (a <= 0.01) return;
  const f = clamp01((H * 0.56 - yA) / Math.max(1, yB - yA));
  const q = smooth(seg(f, 0.24, 0.36)) + smooth(seg(f, 0.56, 0.68)) + smooth(seg(f, 0.88, 1));
  const u = Math.min(150, S.colL * 0.36);
  const drift = S.still ? 0 : Math.sin(S.t * 0.4) * 10;
  octopus(S, S.colL * 0.5 + drift * (q < 2.5 ? 1 : 0.2), H * 0.52 + Math.sin(S.t * 0.6) * 6, u, q, a, true);
}

/** On a phone: the impressions in one plate, one after another as it crosses the screen, and itself in a second. */
function c2(S: Stage) {
  let b = spot(S, 'p-mimic', 'mimic', -1, 0);
  if (seen(S, b)) {
    const f = clamp01((S.H * 0.8 - b.y) / (S.H * 0.8 + b.h * 0.25));
    const q = smooth(seg(f, 0.36, 0.46)) + smooth(seg(f, 0.62, 0.72));
    octopus(S, b.x + b.w * 0.5, b.y + b.h * 0.56, Math.min(b.w * 0.3, b.h * 0.32), q, smooth(seg(f, 0, 0.14)), true);
  }
  b = spot(S, 'p-self', 'costume', -1, 0);
  if (seen(S, b)) octopus(S, b.x + b.w * 0.5, b.y + b.h * 0.36, Math.min(b.w * 0.3, b.h * 0.36), 3, smooth(reach(S, 'costume', 0.9, 0.45)), true);
}

export const shallows: Part = {
  setup() {
    markEl('bump-under', '[data-bumper-name="going-under"]'); markEl('zone-sun', '[data-zone-id="sun"]');
    mark('shoal', 'Up here, life runs on borrowed light'); mark('mimic', 'This is where the mimic lives'); mark('costume', 'He made the costume himself');
    plate('p-mimic'); plate('p-self');
  },
  back(S) { if (!S.phone) shoal(S); },
  front(S) { if (S.phone) shoal(S); front(S); },
};
