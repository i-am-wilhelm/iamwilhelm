/**
 * Questions Wearing Teeth: the others on the road. Three people the tower
 * warned Psyche about, each asking for a hand she must not give: a lame
 * man with a lame donkey whose load of sticks has slipped, a dead man
 * afloat in the river with the ferry going away behind him, and old women
 * at a loom who only want a moment's help with the thread.
 *
 * The walker has two honey cakes in his free hand and two coins with them.
 * Where the reader leaves a light, a lantern stands on the ground from then
 * on, and whoever is there lifts their head into it.
 */
import { env } from './env';
import type { Hole, RGB } from './env';
import { bodyPath, ik, walkPose } from './figure';
import type { Joints } from './figure';
import { TAU, bell, clamp, glow, hash, lerp, limb, lit, mix, oval, rgb } from './pen';
import type { Light, Pt } from './pen';

type C2 = CanvasRenderingContext2D;
const IN = (s: number) => bell(s, 6.85, 7.1, 7.85, 8.1);
const DARK: RGB = [17, 12, 16], WARM: RGB = [255, 188, 112];
const size = () => { const e = env(); return Math.min(e.H * 0.16, e.M * 0.21) * (e.wide ? 1.2 : 1.1); };
/**
 * Where each of the three stands. They are met one after another: each comes
 * up out of the dark ahead as its own lines come up the page, stands in the
 * lamp while those lines are being read, and is left behind.
 */
let names: HTMLElement[] | null = null;
export function otherAt(i: number) {
  const e = env(), { W, H } = e;
  if (!names) names = Array.from(document.querySelectorAll<HTMLElement>('#others .w-name'));
  /* the three sets of lines sit close together on the page, so the middle one sets the pace and the others stand a fixed way before and after */
  const el = names[1], r = el ? el.getBoundingClientRect() : null, yc = r ? r.top + r.height / 2 : H * 0.5;
  const sep = e.wide ? W * 0.4 : W * 1.02, fx = e.figureX(e.S.s);
  const x = (e.wide ? fx + W * 0.17 : W * 0.75) + (i - 1) * sep + ((yc - H * 0.5) / (H * (e.wide ? 0.36 : 0.3))) * sep;
  const xc = clamp(x, -W, W * 2);
  return { x: xc, y: e.floorAt(clamp(xc, 0, W), e.S.s, 1) };
}
/** How much of the walker's lamp reaches a place. */
function lampOn(x: number, y: number) { const e = env(), lp = e.lampPos(); return clamp(1.3 - Math.hypot(x - lp.x, (y - lp.y) * 0.6) / (e.M * (e.wide ? 0.5 : 0.6))); }
/** Where the lantern stands for each of the three, from the place the page gives them. */
const LX = [0.86, 0.72, -0.92];
function spot(i: number) { const e = env(), p = otherAt(i), h = size(); return { x: p.x, y: p.y, h, lx: p.x + LX[i] * h * (e.wide || i !== 0 ? 1 : 0.9), ly: p.y - h * 0.02 }; }

/** A body from joints, turned to face one way, lit from a point on the page. */
function person(c: C2, J: Joints, k: number, dress: Parameters<typeof bodyPath>[2], x: number, y: number, face: number, L: Light, dark: RGB = DARK) {
  c.save(); c.translate(x, y); c.scale(face, 1);
  lit(c, bodyPath(k, J, dress), dark, { ...L, x: (L.x - x) * face, y: L.y - y }, 0, -k * 0.5, Math.max(0.8, k * 0.014), 0.35);
  c.restore();
}
const bow = (J: Joints, k: number, down: number): Joints => ({ ...J, head: [J.head[0] + k * 0.035 * down, J.head[1] + k * 0.045 * down] });

function donkeyAndMan(c: C2, x: number, y: number, u: number, L: Light, up: number, T: number) {
  /* the donkey: head hung low, one foreleg held off the ground */
  const dx = x - u * 0.34, p = new Path2D(), q = (a: number, b: number): Pt => [a * u, b * u];
  const L2 = (a: Pt, ra: number, b: Pt, rb: number) => limb(p, a[0], a[1], ra * u, b[0], b[1], rb * u);
  oval(p, 0, -0.45 * u, 0.3 * u, 0.15 * u, -0.04); oval(p, -0.21 * u, -0.47 * u, 0.15 * u, 0.155 * u, 0);
  const nod = Math.sin(T * 0.9) * 0.012 - up * 0.05;
  L2(q(0.2, -0.52), 0.115, q(0.4, -0.5 + nod), 0.07); L2(q(0.4, -0.5 + nod), 0.07, q(0.55, -0.3 + nod * 2), 0.042); oval(p, 0.56 * u, (-0.27 + nod * 2) * u, 0.04 * u, 0.045 * u, 0);
  L2(q(0.4, -0.57 + nod), 0.03, q(0.31, -0.78 + nod), 0.012); L2(q(0.43, -0.57 + nod), 0.03, q(0.38, -0.81 + nod), 0.012);
  L2(q(0.2, -0.38), 0.05, q(0.215, -0.19), 0.03); L2(q(0.215, -0.19), 0.028, q(0.205, -0.035), 0.022); oval(p, 0.21 * u, -0.018 * u, 0.032 * u, 0.02 * u, 0);
  L2(q(0.12, -0.38), 0.05, q(0.17, -0.22), 0.03); L2(q(0.17, -0.22), 0.028, q(0.09, -0.12), 0.02); oval(p, 0.078 * u, -0.1 * u, 0.026 * u, 0.02 * u, 0.6);
  L2(q(-0.25, -0.42), 0.085, q(-0.32, -0.21), 0.036); L2(q(-0.32, -0.21), 0.03, q(-0.28, -0.035), 0.022); oval(p, -0.275 * u, -0.018 * u, 0.032 * u, 0.02 * u, 0);
  L2(q(-0.16, -0.4), 0.07, q(-0.2, -0.2), 0.034); L2(q(-0.2, -0.2), 0.03, q(-0.17, -0.035), 0.022); oval(p, -0.165 * u, -0.018 * u, 0.032 * u, 0.02 * u, 0);
  L2(q(-0.35, -0.52), 0.022, q(-0.42, -0.28), 0.012); oval(p, -0.425 * u, -0.24 * u, 0.02 * u, 0.045 * u, 0.1);
  c.save(); c.translate(dx, y);
  c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(0, 0, u * 0.42, u * 0.03, 0, 0, TAU); c.fill();
  const Ll = { ...L, x: L.x - dx, y: L.y - y };
  lit(c, p, [22, 16, 18], Ll, 0, -0.4 * u, Math.max(0.8, u * 0.014), 0.4);
  /* the load: a faggot of sticks slipped to one side, the rope gone slack */
  const ld = new Path2D();
  for (let i = 0; i < 11; i++) { const oy = (hash(i * 3.7) - 0.5) * 0.17, len = 0.3 + 0.12 * hash(i * 1.3), tilt = -0.2 + (hash(i * 9.1) - 0.5) * 0.14; limb(ld, (-0.04 - len) * u, (-0.69 + oy + len * tilt) * u, 0.016 * u, (-0.04 + len) * u, (-0.69 + oy - len * tilt) * u, 0.011 * u); }
  oval(ld, -0.04 * u, -0.68 * u, 0.2 * u, 0.1 * u, 0.2);
  lit(c, ld, [34, 24, 18], Ll, -0.04 * u, -0.68 * u, Math.max(0.7, u * 0.01), 0.5);
  c.strokeStyle = rgb(mix([52, 40, 30], WARM, 0.25 * (L.a ?? 0))); c.lineWidth = Math.max(1, u * 0.012); c.beginPath();
  c.moveTo(-0.14 * u, -0.8 * u); c.quadraticCurveTo(-0.2 * u, -0.5 * u, -0.12 * u, -0.31 * u); c.moveTo(0.07 * u, -0.74 * u); c.quadraticCurveTo(0.12 * u, -0.5 * u, 0.05 * u, -0.3 * u); c.stroke();
  /* and what has already fallen */
  const fl = new Path2D(); limb(fl, 0.5 * u, -0.012 * u, 0.012 * u, 0.82 * u, -0.03 * u, 0.009 * u); limb(fl, 0.58 * u, -0.03 * u, 0.011 * u, 0.86 * u, -0.012 * u, 0.008 * u); limb(fl, 0.42 * u, -0.02 * u, 0.01 * u, 0.62 * u, -0.05 * u, 0.008 * u);
  lit(c, fl, [34, 24, 18], Ll, 0.6 * u, 0, Math.max(0.6, u * 0.008), 0.5);
  c.restore();
  /* the man: bent over a crutch, one leg dragging, a hand out toward whoever is passing */
  const mx = x + u * 0.42, k = u * 0.94;
  let J = walkPose(k, 0.5, 0.55, 0.42, 0, [k * 0.34, -k * (0.44 + 0.04 * up)], [k * 0.14, -k * 0.5]);
  J = bow(J, k, 1 - up); J.toeB = 0.5;
  c.strokeStyle = rgb(mix([40, 30, 24], WARM, 0.3 * (L.a ?? 0))); c.lineWidth = Math.max(1.2, k * 0.022); c.lineCap = 'round';
  c.beginPath(); c.moveTo(mx + k * 0.14, y - k * 0.62); c.lineTo(mx + k * 0.2, y - 1); c.moveTo(mx + k * 0.09, y - k * 0.615); c.lineTo(mx + k * 0.19, y - k * 0.625); c.stroke();
  person(c, J, k, { pack: false, skirt: 0.2, hood: true }, mx, y, 1, L);
}

function riverAndDead(c: C2, x: number, y: number, u: number, L: Light, up: number, T: number) {
  const la = L.a ?? 0;
  /* the ferry, going away: it has its fare already */
  const bx = x - u * 0.52 - Math.sin(T * 0.3) * u * 0.03, by = y - u * 0.115, b = u * 0.62;
  c.fillStyle = 'rgb(9,8,13)'; c.beginPath(); c.moveTo(bx - b * 0.46, by - b * 0.15); c.quadraticCurveTo(bx - b * 0.3, by + b * 0.03, bx, by + b * 0.03); c.quadraticCurveTo(bx + b * 0.32, by + b * 0.03, bx + b * 0.5, by - b * 0.2); c.quadraticCurveTo(bx + b * 0.3, by - b * 0.05, bx, by - b * 0.05); c.quadraticCurveTo(bx - b * 0.3, by - b * 0.05, bx - b * 0.46, by - b * 0.15); c.fill();
  const fk = b * 0.62, FJ = walkPose(fk, 0, 0, 0.12, 0, [-fk * 0.16, -fk * 0.62], [-fk * 0.12, -fk * 0.42]);
  c.strokeStyle = 'rgb(12,10,15)'; c.lineWidth = Math.max(1, fk * 0.03); c.beginPath(); c.moveTo(bx - b * 0.14 - fk * 0.1, by - b * 0.04 - fk * 1.02); c.lineTo(bx - b * 0.14 - fk * 0.26, by + b * 0.14); c.stroke();
  person(c, FJ, fk, { pack: false, skirt: 0.42, hood: true, wide: 1.15, nose: false }, bx - b * 0.14, by - b * 0.03, -1, { ...L, a: la * 0.45 }, [10, 8, 13]);
  /* the river: black water with the little light there is lying on it in broken lines */
  const g = c.createLinearGradient(0, y - u * 0.12, 0, y + u * 0.07); g.addColorStop(0, 'rgb(7,9,14)'); g.addColorStop(0.5, rgb(mix([12, 20, 28], [40, 44, 46], la * 0.5))); g.addColorStop(1, 'rgb(6,8,12)');
  c.fillStyle = g; c.beginPath(); c.ellipse(x - u * 0.1, y - u * 0.02, u * 1.12, u * 0.105, 0, 0, TAU); c.fill();
  c.save(); c.beginPath(); c.ellipse(x - u * 0.1, y - u * 0.02, u * 1.12, u * 0.105, 0, 0, TAU); c.clip();
  c.lineWidth = Math.max(0.7, u * 0.008); c.lineCap = 'round';
  for (let i = 0; i < 22; i++) {
    const ry = y - u * 0.1 + hash(i * 2.9) * u * 0.16, rx = x - u * 1.1 + ((hash(i * 7.3) * 2.2 + T * 0.035 * (0.5 + hash(i))) % 2.2) * u, len = u * (0.05 + 0.1 * hash(i * 4.1));
    const near = clamp(1.1 - Math.abs(rx - L.x) / (u * 1.1));
    c.strokeStyle = rgb(mix([84, 104, 122], WARM, la * near), 0.16 + 0.5 * la * near); c.beginPath(); c.moveTo(rx, ry); c.lineTo(rx + len, ry); c.stroke();
  }
  c.restore();
  /* the dead man: head and shoulders out of the water, one arm up, the fingers open */
  const p = new Path2D(), bob = Math.sin(T * 0.8) * u * 0.008, m = (v: number) => v * u, rise = lerp(0, -0.03, up);
  oval(p, 0, m(-0.03), m(0.105), m(0.12), 0); oval(p, m(0.015), m(-0.2 + rise), m(0.058), m(0.068), 0.25);
  limb(p, m(0.03), m(-0.15), m(0.03), m(0.012), m(-0.19 + rise), m(0.026));
  const sh: Pt = [m(0.08), m(-0.1)], hd: Pt = [m(0.2 + 0.03 * up), m(-0.47 - 0.03 * Math.sin(T * 0.5))], el = ik(sh[0], sh[1], hd[0], hd[1], m(0.2), m(0.2), -1);
  limb(p, sh[0], sh[1], m(0.036), el[0], el[1], m(0.026)); limb(p, el[0], el[1], m(0.025), hd[0], hd[1], m(0.018)); oval(p, hd[0], hd[1] - m(0.01), m(0.024), m(0.03), 0);
  for (let f = 0; f < 5; f++) { const an = -Math.PI / 2 + (f - 2) * 0.36 + 0.15; limb(p, hd[0], hd[1] - m(0.015), m(0.008), hd[0] + Math.cos(an) * m(0.075 - Math.abs(f - 2) * 0.008), hd[1] - m(0.015) + Math.sin(an) * m(0.075 - Math.abs(f - 2) * 0.008), m(0.005)); }
  limb(p, m(-0.08), m(-0.08), m(0.032), m(-0.2), m(-0.01), m(0.022));
  c.save(); c.translate(x + u * 0.08, y - u * 0.012 + bob); c.beginPath(); c.rect(-u, -u, u * 2, u); c.clip();
  lit(c, p, [24, 30, 34], { ...L, x: L.x - x - u * 0.08, y: L.y - y }, 0, -0.2 * u, Math.max(0.8, u * 0.014), 0.4);
  c.restore();
  /* rings where he breaks the water */
  c.strokeStyle = rgb(mix([90, 112, 130], WARM, la * 0.6), 0.3 + 0.3 * la); c.lineWidth = Math.max(0.7, u * 0.007);
  for (let i = 0; i < 3; i++) { const t = ((T * 0.25 + i / 3) % 1), r = u * (0.12 + 0.2 * t); c.globalAlpha *= 1 - t * 0.85; c.beginPath(); c.ellipse(x + u * 0.08, y - u * 0.012, r, r * 0.16, 0, 0, TAU); c.stroke(); c.globalAlpha /= 1 - t * 0.85; }
}

function loomAndWomen(c: C2, x: number, y: number, u: number, L: Light, up: number, T: number, ledge: boolean) {
  const la = L.a ?? 0, m = (v: number) => v * u;
  if (ledge) { /* on a phone they sit up on a shelf of the rock, out of the walker's way */
    c.fillStyle = 'rgb(15,11,14)'; c.beginPath(); c.moveTo(x - m(1.25), y + m(0.02)); c.lineTo(x - m(1.05), y - m(0.02)); c.lineTo(x + m(1.4), y - m(0.01)); c.lineTo(x + m(1.4), y + m(0.5)); c.lineTo(x - m(0.2), y + m(0.34)); c.lineTo(x - m(0.9), y + m(0.16)); c.closePath(); c.fill();
    c.strokeStyle = rgb(mix([60, 46, 44], WARM, la * 0.5), 0.7); c.lineWidth = 1.2; c.beginPath(); c.moveTo(x - m(1.25), y + m(0.02)); c.lineTo(x - m(1.05), y - m(0.02)); c.lineTo(x + m(1.4), y - m(0.01)); c.stroke();
  }
  /* the one standing behind the loom, turned to the road, a hand held out */
  const k = u * 0.9, J2 = bow(walkPose(k, 0, 0, 0.3, 0, [k * 0.3, -k * (0.5 + 0.05 * up)], [k * 0.1, -k * 0.5]), k, 1 - up);
  person(c, J2, k, { pack: false, skirt: 0.44, hood: true, wide: 1.2 }, x + m(0.5), y, -1, L);
  /* the loom: two posts, a beam, the cloth wound at the top, the warp hanging in bunches from its weights */
  const wood = mix([44, 32, 26], WARM, la * 0.3), x0 = x - m(0.26), x1 = x + m(0.3), top = y - m(1.0);
  c.lineCap = 'round'; c.strokeStyle = rgb(wood); c.lineWidth = Math.max(1.6, m(0.04));
  c.beginPath(); c.moveTo(x0, y); c.lineTo(x0 + m(0.02), top); c.moveTo(x1, y); c.lineTo(x1 - m(0.02), top); c.moveTo(x0 - m(0.07), top + m(0.03)); c.lineTo(x1 + m(0.07), top + m(0.03)); c.stroke();
  c.strokeStyle = rgb(mix(wood, [255, 220, 170], 0.3 * la)); c.lineWidth = 1; c.beginPath(); c.moveTo(x0 - m(0.02), y); c.lineTo(x0, top); c.stroke();
  const cl = top + m(0.06), cb = top + m(0.36);
  c.fillStyle = rgb(mix([58, 34, 34], [150, 70, 56], la * 0.6)); c.fillRect(x0 + m(0.04), cl, x1 - x0 - m(0.08), cb - cl);
  c.fillStyle = rgb(mix([84, 66, 44], [226, 180, 96], la * 0.7)); c.fillRect(x0 + m(0.04), cl + (cb - cl) * 0.3, x1 - x0 - m(0.08), m(0.035)); c.fillRect(x0 + m(0.04), cl + (cb - cl) * 0.62, x1 - x0 - m(0.08), m(0.018));
  c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1; c.beginPath(); for (let i = 1; i < 9; i++) { const yy = cl + ((cb - cl) * i) / 9; c.moveTo(x0 + m(0.04), yy); c.lineTo(x1 - m(0.04), yy); } c.stroke();
  const n = 13;
  for (let i = 0; i < n; i++) {
    const tx = lerp(x0 + m(0.06), x1 - m(0.06), i / (n - 1)), grp = Math.floor(i / 3), gx = lerp(x0 + m(0.1), x1 - m(0.1), (grp + 0.3) / 4.3), sw = Math.sin(T * 1.1 + grp) * m(0.008), by = y - m(0.17);
    c.strokeStyle = rgb(mix([98, 84, 70], [240, 214, 170], la * 0.6), 0.75); c.lineWidth = Math.max(0.6, m(0.007)); c.beginPath(); c.moveTo(tx, cb); c.lineTo(tx, cb + m(0.14)); c.lineTo(gx + sw, by); c.stroke();
    if (i % 3 === 0) { c.fillStyle = rgb(mix([52, 40, 36], [176, 130, 96], la * 0.6)); c.beginPath(); c.ellipse(gx + sw, by + m(0.045), m(0.03), m(0.045), 0, 0, TAU); c.fill(); }
  }
  c.strokeStyle = rgb(wood); c.lineWidth = Math.max(1.2, m(0.022)); c.beginPath(); c.moveTo(x0 - m(0.03), cb + m(0.14)); c.lineTo(x1 + m(0.03), cb + m(0.14)); c.stroke();
  /* the one on the stool in front of it, working the thread */
  const sx = x - m(0.56), sk = u * 0.92;
  c.strokeStyle = rgb(wood); c.lineWidth = Math.max(1.4, m(0.03)); c.beginPath(); c.moveTo(sx - m(0.16), y - m(0.25)); c.lineTo(sx + m(0.1), y - m(0.25)); c.moveTo(sx - m(0.13), y - m(0.25)); c.lineTo(sx - m(0.16), y); c.moveTo(sx + m(0.07), y - m(0.25)); c.lineTo(sx + m(0.1), y); c.stroke();
  const hip: Pt = [-sk * 0.03, -sk * 0.31], neck: Pt = [sk * 0.07, -sk * 0.59], head: Pt = [sk * (0.12 + 0.01 * (1 - up)), -sk * (0.685 + 0.01 * up)], shd: Pt = [neck[0], neck[1] + sk * 0.035];
  const work = Math.sin(T * 1.6) * sk * 0.03, hA: Pt = [sk * 0.31, -sk * 0.62 + work], hB: Pt = [sk * 0.3, -sk * 0.42 - work];
  const SJ: Joints = bow({ hip, neck, head, kA: [sk * 0.2, -sk * 0.3], fA: [sk * 0.22, -sk * 0.03], kB: [sk * 0.17, -sk * 0.29], fB: [sk * 0.16, -sk * 0.03], eA: ik(shd[0], shd[1], hA[0], hA[1], sk * 0.16, sk * 0.15, 1), hA, eB: ik(shd[0], shd[1], hB[0], hB[1], sk * 0.16, sk * 0.15, 1), hB, toeA: 0, toeB: 0 }, sk, (1 - up) * 0.6);
  person(c, SJ, sk, { pack: false, skirt: 0.3, hood: true, wide: 1.2 }, sx, y, 1, L);
}

export function wanderersBack(s: number) {
  const a = IN(s); if (a < 0.01) return;
  const e = env(), c = e.ctx, S = e.S, T = e.reduce ? 0 : e.T, lp = e.lampPos();
  c.save(); c.globalAlpha = a;
  for (let i = 0; i < 3; i++) {
    const p = spot(i), up = e.ap(S.lights[i], 1.2); if (p.x < -p.h * 1.6 || p.x > e.W + p.h * 1.6) continue;
    /* seen by the walker's lamp as he comes level with them, and by the lantern once one is left */
    const nr = lampOn(p.x, p.y - p.h * 0.5), L: Light = { x: lerp(lp.x, p.lx, up), y: lerp(lp.y, p.ly - p.h * 0.22, up), col: WARM, a: Math.max(0.12 + 0.86 * nr, 0.98 * up) };
    if (i === 0) donkeyAndMan(c, p.x, p.y, p.h, L, up, T);
    else if (i === 1) riverAndDead(c, p.x, p.y, p.h, L, up, T);
    else loomAndWomen(c, p.x, p.y, p.h, L, up, T, !e.wide);
  }
  c.restore();
}

export function othersHoles(s: number, holes: Hole[]) {
  const a = IN(s); if (a < 0.01) return;
  const e = env();
  for (let i = 0; i < 3; i++) { const p = spot(i), up = e.ap(e.S.lights[i], 1.2), nr = Math.max(lampOn(p.x, p.y - p.h * 0.5), up); if (nr < 0.02) continue; holes.push([p.x, p.y - p.h * 0.45, p.h * (1.2 + 0.5 * up), (0.25 + 0.65 * nr) * a]); }
}

/** A lantern: a foot, four thin posts, a cap, a ring to carry it by, and the flame behind horn. */
function lantern(c: C2, x: number, y: number, u: number, a: number, T: number, seed: number) {
  const fl = 1 + 0.1 * Math.sin(T * 13 + seed) + 0.07 * Math.sin(T * 7.3 + seed * 2);
  c.globalCompositeOperation = 'lighter';
  glow(c, x, y - u * 0.55, u * 4.6 * fl, [255, 176, 92], 0.34 * a); glow(c, x, y - u * 0.55, u * 1.3, [255, 220, 160], 0.5 * a);
  c.globalCompositeOperation = 'source-over';
  c.globalAlpha *= a;
  c.fillStyle = rgb([255, 226, 170], 0.5); c.fillRect(x - u * 0.24, y - u * 0.92, u * 0.48, u * 0.8);
  c.fillStyle = 'rgb(255,244,214)'; c.beginPath(); c.ellipse(x, y - u * 0.48, u * 0.07 * fl, u * 0.2 * fl, 0, 0, TAU); c.fill();
  c.fillStyle = 'rgb(30,20,16)'; c.fillRect(x - u * 0.32, y - u * 0.14, u * 0.64, u * 0.14);
  c.beginPath(); c.moveTo(x - u * 0.36, y - u * 0.9); c.lineTo(x, y - u * 1.22); c.lineTo(x + u * 0.36, y - u * 0.9); c.closePath(); c.fill();
  c.strokeStyle = 'rgb(30,20,16)'; c.lineWidth = Math.max(1, u * 0.07); c.beginPath();
  for (const px of [-0.26, -0.09, 0.09, 0.26]) { c.moveTo(x + px * u, y - u * 0.12); c.lineTo(x + px * u, y - u * 0.92); }
  c.stroke(); c.lineWidth = Math.max(0.8, u * 0.05); c.beginPath(); c.arc(x, y - u * 1.3, u * 0.14, 0, TAU); c.stroke();
  c.strokeStyle = rgb([255, 214, 150], 0.7); c.lineWidth = 0.8; c.beginPath(); c.moveTo(x - u * 0.36, y - u * 0.9); c.lineTo(x, y - u * 1.22); c.stroke();
  c.globalAlpha /= a || 1;
}

export function wanderersFront(s: number) {
  const a = IN(s); if (a < 0.01) return;
  const e = env(), c = e.ctx, S = e.S, T = e.reduce ? 0 : e.T, { H, M } = e;
  c.save(); c.globalAlpha = a;
  for (let i = 0; i < 3; i++) { const p = spot(i), up = e.ap(S.lights[i], 1.2); if (up > 0.01) lantern(c, p.lx, p.ly, p.h * 0.19, up, T, i); }
  /* what the tower told him to carry: two honey cakes in the free hand, two coins with them */
  const fx = e.figureX(s), fy = e.floorAt(fx, s, 1), k = Math.min(H * 0.16, M * 0.21);
  const J = walkPose(k, S.walk || 0, 1, 0.07, 0, [k * 0.215, -k * 0.6]), hx = fx + J.hB[0], hy = fy + J.hB[1];
  for (let j = 0; j < 2; j++) {
    const cy = hy - k * 0.012 - j * k * 0.026;
    c.fillStyle = 'rgb(96,58,24)'; c.beginPath(); c.ellipse(hx, cy + k * 0.008, k * 0.05, k * 0.02, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgb(226,160,70)'; c.beginPath(); c.ellipse(hx, cy, k * 0.05, k * 0.019, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,232,170,.9)'; c.beginPath(); c.ellipse(hx + k * 0.012, cy - k * 0.004, k * 0.022, k * 0.006, 0, 0, TAU); c.fill();
  }
  for (let j = 0; j < 2; j++) {
    const qx = hx - k * 0.03 + j * k * 0.034, qy = hy + k * 0.04 + j * k * 0.006, tw = e.reduce ? 1 : 0.7 + 0.3 * Math.sin(T * 3 + j * 2);
    c.fillStyle = 'rgb(250,214,110)'; c.beginPath(); c.arc(qx, qy, Math.max(1.4, k * 0.016), 0, TAU); c.fill();
    c.globalCompositeOperation = 'lighter'; glow(c, qx, qy, k * 0.07, [255, 220, 130], 0.5 * tw); c.globalCompositeOperation = 'source-over';
  }
  c.restore();
}
