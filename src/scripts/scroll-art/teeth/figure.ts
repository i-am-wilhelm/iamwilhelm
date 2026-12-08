/**
 * Questions Wearing Teeth: people. Every human on the page is a body built
 * from joints (hips, knees, feet, shoulders, elbows, hands, head), filled as
 * one dark mass and given a lit edge on the side the light is on. The
 * walker is the same body all the way: bent into the slope with a pack and a
 * pole, tumbling with the rope behind, carrying the lamp, kneeling at the
 * black sun, and upright at the top with the sun in both hands.
 */
import { env } from './env';
import type { FigOut, RGB } from './env';
import { TAU, clamp, lerp, limb, lit, mix, oval, poly, rgb, ss } from './pen';
import type { Light, Pt } from './pen';

type C2 = CanvasRenderingContext2D;
export type Joints = { hip: Pt; neck: Pt; head: Pt; kA: Pt; fA: Pt; kB: Pt; fB: Pt; eA: Pt; hA: Pt; eB: Pt; hB: Pt; toeA?: number; toeB?: number };
export type Dress = { pack?: boolean; skirt?: number; hood?: boolean; hair?: number; wide?: number; nose?: boolean };

/** The middle joint of a two-bone limb. `bend` picks the side the joint folds to. */
export function ik(ax: number, ay: number, bx: number, by: number, l1: number, l2: number, bend: number): Pt {
  const dx = bx - ax, dy = by - ay; let d = Math.hypot(dx, dy);
  d = clamp(d, Math.abs(l1 - l2) + 0.001, l1 + l2 - 0.001);
  const a = Math.atan2(dy, dx), ca = clamp((d * d + l1 * l1 - l2 * l2) / (2 * d * l1), -1, 1), ja = a + bend * Math.acos(ca);
  return [ax + Math.cos(ja) * l1, ay + Math.sin(ja) * l1];
}
const L2 = (a: Pt, b: Pt, t: number): Pt => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
export function blend(A: Joints, B: Joints, t: number): Joints {
  if (t <= 0) return A; if (t >= 1) return B;
  const o = {} as Joints;
  for (const key of ['hip', 'neck', 'head', 'kA', 'fA', 'kB', 'fB', 'eA', 'hA', 'eB', 'hB'] as const) o[key] = L2(A[key], B[key], t);
  o.toeA = lerp(A.toeA ?? 0, B.toeA ?? 0, t); o.toeB = lerp(A.toeB ?? 0, B.toeB ?? 0, t);
  return o;
}

/** One body as one path, facing +x, sized by `k` (its standing height). */
export function bodyPath(k: number, J: Joints, d: Dress = {}): Path2D {
  const p = new Path2D(), m = (v: number) => Math.max(0.55, v * k), w = d.wide ?? 1;
  /* far leg and arm first; they are all one silhouette in the end */
  limb(p, J.hip[0], J.hip[1], m(0.052 * w), J.kB[0], J.kB[1], m(0.04 * w)); limb(p, J.kB[0], J.kB[1], m(0.038 * w), J.fB[0], J.fB[1], m(0.027));
  limb(p, J.hip[0], J.hip[1], m(0.054 * w), J.kA[0], J.kA[1], m(0.041 * w)); limb(p, J.kA[0], J.kA[1], m(0.039 * w), J.fA[0], J.fA[1], m(0.028));
  for (const [f, toe] of [[J.fA, J.toeA ?? 0], [J.fB, J.toeB ?? 0]] as [Pt, number][]) limb(p, f[0] - Math.cos(toe) * k * 0.012, f[1] - Math.sin(toe) * k * 0.012, m(0.026), f[0] + Math.cos(toe) * k * 0.07, f[1] + Math.sin(toe) * k * 0.07 + k * 0.004, m(0.019));
  const chest = L2(J.hip, J.neck, 0.78);
  limb(p, J.hip[0], J.hip[1], m(0.064 * w), chest[0], chest[1], m(0.082 * w));
  oval(p, J.neck[0], J.neck[1] + k * 0.03, m(0.07 * w), m(0.05), 0);
  if (d.skirt) {
    const s = d.skirt * k, tx = J.neck[0] - J.hip[0], ty = J.neck[1] - J.hip[1], n = Math.hypot(tx, ty) || 1, ux = -tx / n, uy = -ty / n;
    poly(p, [[J.hip[0] - k * 0.07 * w, J.hip[1] - k * 0.02], [J.hip[0] + k * 0.072 * w, J.hip[1] - k * 0.02], [J.hip[0] + ux * s + k * 0.1 * w, J.hip[1] + uy * s], [J.hip[0] + ux * s - k * 0.1 * w, J.hip[1] + uy * s * 0.94]]);
  }
  if (d.pack) {
    const tx = J.neck[0] - J.hip[0], ty = J.neck[1] - J.hip[1], a = Math.atan2(ty, tx), mid = L2(J.hip, J.neck, 0.56);
    const bx = mid[0] + Math.cos(a - Math.PI / 2) * k * 0.1, by = mid[1] + Math.sin(a - Math.PI / 2) * k * 0.1;
    limb(p, bx - Math.cos(a) * k * 0.08, by - Math.sin(a) * k * 0.08, m(0.062), bx + Math.cos(a) * k * 0.1, by + Math.sin(a) * k * 0.1, m(0.056));
    oval(p, bx + Math.cos(a) * k * 0.16, by + Math.sin(a) * k * 0.16, m(0.07), m(0.03), a + Math.PI / 2);
  }
  limb(p, J.neck[0], J.neck[1], m(0.032), J.head[0], J.head[1], m(0.03));
  const hr = Math.max(1.2, k * 0.074);
  oval(p, J.head[0], J.head[1], hr * 0.94, hr * 1.06, 0);
  if (d.nose !== false && k > 40) poly(p, [[J.head[0] + hr * 0.8, J.head[1] - hr * 0.2], [J.head[0] + hr * 1.2, J.head[1] + hr * 0.2], [J.head[0] + hr * 0.7, J.head[1] + hr * 0.45]]);
  if (d.hood) { oval(p, J.head[0] - hr * 0.22, J.head[1] - hr * 0.12, hr * 1.12, hr * 1.2, -0.3); poly(p, [[J.head[0] - hr * 1.2, J.head[1]], [J.neck[0] - k * 0.07, J.neck[1] + k * 0.05], [J.neck[0] + k * 0.03, J.neck[1] + k * 0.02]]); }
  if (d.hair) { oval(p, J.head[0] - hr * 0.3, J.head[1] - hr * 0.25, hr * 1.02, hr * 0.98, 0); if (d.hair > 1) limb(p, J.head[0] - hr * 0.6, J.head[1], hr * 0.6, J.neck[0] - k * 0.05, J.neck[1] + k * 0.08 * d.hair, hr * 0.35); }
  limb(p, J.neck[0] - k * 0.01, J.neck[1] + k * 0.035, m(0.034), J.eB[0], J.eB[1], m(0.028)); limb(p, J.eB[0], J.eB[1], m(0.027), J.hB[0], J.hB[1], m(0.021));
  limb(p, J.neck[0] + k * 0.01, J.neck[1] + k * 0.035, m(0.035), J.eA[0], J.eA[1], m(0.029)); limb(p, J.eA[0], J.eA[1], m(0.028), J.hA[0], J.hA[1], m(0.022));
  oval(p, J.hA[0], J.hA[1], m(0.026), m(0.024), 0); oval(p, J.hB[0], J.hB[1], m(0.025), m(0.023), 0);
  return p;
}

/** A standing or walking body. `phase` is the stride, `lean` the forward tilt, `slope` the ground's rise ahead. */
export function walkPose(k: number, phase: number, amt: number, lean: number, slope: number, hand: Pt, back?: Pt): Joints {
  const tl = k * 0.242, sl = k * 0.242, ts = Math.tan(slope);
  const hip: Pt = [0, -k * 0.5 + k * 0.012 * Math.cos(phase * 2) * amt + k * 0.02 * Math.abs(ts)];
  const foot = (ph: number): Pt => { const fx = Math.sin(ph) * k * 0.16 * amt; return [fx, -Math.max(0, Math.cos(ph)) * k * 0.07 * amt - fx * ts]; };
  const fA = foot(phase), fB = foot(phase + Math.PI);
  const kA = ik(hip[0], hip[1], fA[0], fA[1] - k * 0.03, tl, sl, -1), kB = ik(hip[0], hip[1], fB[0], fB[1] - k * 0.03, tl, sl, -1);
  const neck: Pt = [hip[0] + Math.sin(lean) * k * 0.3, hip[1] - Math.cos(lean) * k * 0.3];
  const head: Pt = [neck[0] + Math.sin(lean * 0.5) * k * 0.105, neck[1] - Math.cos(lean * 0.5) * k * 0.105];
  const sh: Pt = [neck[0], neck[1] + k * 0.035];
  const hB: Pt = back ?? [hip[0] - k * 0.05 - Math.sin(phase) * k * 0.09 * amt, hip[1] + k * 0.06];
  return { hip, neck, head, kA, fA: [fA[0], fA[1] - k * 0.03], kB, fB: [fB[0], fB[1] - k * 0.03], eA: ik(sh[0], sh[1], hand[0], hand[1], k * 0.16, k * 0.15, 1), hA: hand, eB: ik(sh[0], sh[1], hB[0], hB[1], k * 0.16, k * 0.15, 1), hB, toeA: -slope * 0.8, toeB: -slope * 0.8 };
}
function kneelPose(k: number, hand: Pt, back: Pt): Joints {
  const hip: Pt = [-k * 0.02, -k * 0.3], neck: Pt = [k * 0.08, -k * 0.585], head: Pt = [k * 0.13, -k * 0.68], sh: Pt = [neck[0], neck[1] + k * 0.035];
  return { hip, neck, head, kA: [k * 0.2, -k * 0.27], fA: [k * 0.2, -k * 0.03], kB: [-k * 0.02, -k * 0.045], fB: [-k * 0.27, -k * 0.03], eA: ik(sh[0], sh[1], hand[0], hand[1], k * 0.16, k * 0.15, 1), hA: hand, eB: ik(sh[0], sh[1], back[0], back[1], k * 0.16, k * 0.15, 1), hB: back, toeA: 0, toeB: 2.6 };
}
function fallPose(k: number, t: number): Joints {
  const w = Math.sin(t * 9) * 0.5;
  const hip: Pt = [0, -k * 0.5], neck: Pt = [k * 0.06, -k * 0.79], head: Pt = [k * 0.12, -k * 0.88];
  return { hip, neck, head, kA: [k * 0.2, -k * 0.4 + w * k * 0.05], fA: [k * 0.3, -k * 0.18], kB: [-k * 0.16, -k * 0.34], fB: [-k * 0.36, -k * 0.42 - w * k * 0.06], eA: [k * 0.22, -k * 0.84], hA: [k * 0.36, -k * 0.98 + w * k * 0.05], eB: [-k * 0.12, -k * 0.88], hB: [-k * 0.26, -k * 1.0 - w * k * 0.05], toeA: 0.6, toeB: 2.4 };
}

/** The walker. Same arguments the page's script has always passed; `o.mode` says which stretch of the story this is. */
export function figure(x: number, y: number, h: number, o: Record<string, any>): FigOut {
  const e = env(), c = e.ctx, { W, H, M } = e, k = h, s = o.s ?? e.S.s, mode = o.mode || 'cave', T = e.reduce ? 0 : e.T;
  const face = o.face === -1 ? -1 : 1;
  let J: Joints, dark: RGB, L: Light, dress: Dress = { pack: o.pack !== false, skirt: 0.13 }, th = Math.max(0.9, k * 0.016);
  const amt = (1 - Math.max(o.kneel || 0, o.arms || 0)) * (o.walkAmt === undefined ? 1 : o.walkAmt);
  if (mode === 'climb') {
    const top = o.top || 0, slope = (o.slope || 0) * (1 - top), lean = lerp(0.3 + slope * 0.55, 0.04, top);
    J = walkPose(k, o.walk || 0, amt, lean, slope, [k * 0.2, -k * 0.56 - slope * k * 0.1]);
    const dusk = ss(1.65, 2.2, s);
    dark = mix([13, 24, 36], [34, 17, 32], dusk);
    L = { x: lerp(0.76, 0.82, dusk) * W, y: lerp(0.16, 0.7, dusk) * H, col: mix([255, 246, 220], [255, 170, 110], dusk), a: 0.95 };
    th = Math.max(0.8, k * 0.02);
  } else if (mode === 'fall') {
    J = fallPose(k, o.fall || 0); dark = [22, 13, 22]; L = { x: W * 0.82, y: H * 0.7, col: [255, 160, 110], a: 0.8 };
  } else if (mode === 'summit') {
    const arms = o.arms || 0;
    J = walkPose(k, o.walk || 0, amt, 0.03, 0, [lerp(k * 0.16, k * 0.21, arms), lerp(-k * 0.5, -k * 1.04, arms)], [lerp(-k * 0.08, -k * 0.2, arms), lerp(-k * 0.44, -k * 1.03, arms)]);
    if (arms > 0.01) { J.eA = ik(J.neck[0], J.neck[1] + k * 0.035, J.hA[0], J.hA[1], k * 0.16, k * 0.15, -1); J.eB = ik(J.neck[0], J.neck[1] + k * 0.035, J.hB[0], J.hB[1], k * 0.16, k * 0.15, 1); J.head = [J.head[0] - k * 0.01 * arms, J.head[1]]; }
    dark = [24, 12, 22]; L = { x: (e.wide ? 0.74 : 0.7) * W, y: H * (e.wide ? 0.36 : 0.3), col: [255, 214, 130], a: 1 }; th = Math.max(1, k * 0.018);
  } else {
    const kn = o.kneel || 0, lp = e.lampPos();
    J = walkPose(k, o.walk || 0, amt, 0.07, 0, [k * 0.215, -k * 0.6]);
    if (kn > 0.001) J = blend(J, kneelPose(k, [k * 0.3, -k * 0.2], [k * 0.26, -k * 0.34]), kn);
    dark = [12, 8, 12];
    L = { x: lp.x, y: lp.y, col: [255, 188, 112], a: 1, r: e.lampR(s) * 1.5 };
    if (o.sit) { J = blend(J, kneelPose(k, [k * 0.1, -k * 0.2], [k * 0.02, -k * 0.2]), 1); dress.pack = false; }
  }
  const body = bodyPath(k, J, dress);
  const rot = o.rot || 0, cs = Math.cos(rot), sn = Math.sin(rot);
  /* local to screen, and back */
  const out = (p: Pt): Pt => { const px = p[0] * face, py = p[1] + k * 0.5; return [x + px * cs - py * sn, y - k * 0.5 + px * sn + py * cs]; };
  const lx0 = L.x - x, ly0 = L.y - (y - k * 0.5), lloc: Light = { ...L, x: (lx0 * cs + ly0 * sn) * face, y: -lx0 * sn + ly0 * cs - k * 0.5 };

  /* the rope, still tied on, trailing up the way he came */
  if (mode === 'fall' && o.from) {
    const wst = out(J.hip), fx = o.from[0], fy = o.from[1], d = Math.hypot(fx - wst[0], fy - wst[1]) || 1, len = Math.min(d, k * 5), ux = (fx - wst[0]) / d, uy = (fy - wst[1]) / d;
    c.beginPath(); c.moveTo(wst[0], wst[1]);
    for (let i = 1; i <= 24; i++) { const t = i / 24, wv = Math.sin(t * 11 - T * 9) * k * 0.16 * t; c.lineTo(wst[0] + ux * len * t - uy * wv, wst[1] + uy * len * t + ux * wv); }
    c.strokeStyle = rgb([24, 14, 24], 0.9); c.lineWidth = Math.max(1, k * 0.022); c.lineCap = 'round'; c.stroke();
    c.strokeStyle = rgb([255, 190, 150], 0.45); c.lineWidth = Math.max(0.6, k * 0.008); c.stroke();
  }
  /* the shadow he throws */
  if (mode === 'climb' || mode === 'summit') {
    c.save(); c.translate(x, y); c.fillStyle = rgb([10, 14, 40], 0.3);
    c.beginPath(); c.ellipse(-k * 0.3, k * 0.035, k * 0.4, Math.max(1, k * 0.045), -0.08, 0, TAU); c.fill(); c.restore();
  } else if (mode === 'cave') {
    const lp = e.lampPos(), away = x - lp.x >= 0 ? 1 : -1, reach = k * clamp(1.4 - Math.abs(x - lp.x) / (M * 0.5), 0.5, 1.4);
    const g = c.createLinearGradient(x, 0, x + away * reach * 1.6, 0); g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(x - k * 0.1, y - 1); c.lineTo(x + away * reach * 1.6, y - k * 0.05); c.lineTo(x + away * reach * 1.6, y + k * 0.1); c.lineTo(x + k * 0.1, y + k * 0.04); c.closePath(); c.fill();
  }
  c.save(); c.translate(x, y - k * 0.5); c.rotate(rot); c.translate(0, k * 0.5); c.scale(face, 1);
  /* the pole, planted a step ahead */
  if (mode === 'climb') {
    const top = o.top || 0, tipX = J.hA[0] + k * lerp(0.1, 0.02, top), tipY = -(tipX) * Math.tan((o.slope || 0) * (1 - top)) + k * 0.01;
    c.strokeStyle = rgb(dark); c.lineWidth = Math.max(1, k * 0.028); c.lineCap = 'round';
    c.beginPath(); c.moveTo(J.hA[0] - k * 0.03, J.hA[1] - k * 0.12); c.lineTo(tipX, tipY); c.stroke();
  }
  if (o.outline) { c.strokeStyle = o.outline; c.lineWidth = Math.max(2, k * 0.03); c.stroke(body); }
  lit(c, body, dark, lloc, 0, -k * 0.5, th, mode === 'cave' ? 0.16 : 0.3);
  c.restore();
  /* breath, in the thin air */
  if (mode === 'climb' && k > 12) {
    const hd = out([J.head[0] + k * 0.1, J.head[1] + k * 0.03]), cold = ss(0.9, 1.5, s) * (1 - (o.top || 0) * 0.3) * (1 - ss(1.9, 2.0, s));
    for (let i = 0; i < 3; i++) {
      const ph = e.reduce ? 0.35 + i * 0.2 : (T * 0.45 + i / 3) % 1, a = cold * 0.5 * Math.sin(ph * Math.PI);
      if (a < 0.01) continue;
      c.fillStyle = rgb([255, 255, 255], a);
      c.beginPath(); c.ellipse(hd[0] + face * ph * k * 0.3, hd[1] - ph * k * 0.22, k * (0.03 + ph * 0.07), k * (0.022 + ph * 0.05), 0, 0, TAU); c.fill();
    }
  }
  const hand = out(J.hA), head = out(J.head);
  return { hx: hand[0], hy: hand[1], headX: head[0], headY: head[1], hr: Math.max(1.2, k * 0.074) };
}
