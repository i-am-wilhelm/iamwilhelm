/**
 * Questions Wearing Teeth: the dog at the door. A mastiff, deep in the
 * chest and thick in the neck, with three necks rising from the one pair of
 * shoulders. Each head is its own animal:
 *
 *   Depression, the lowest, pressed down almost to the floor, the eye half
 *   shut, the flews hanging, a string of drool;
 *   Rumination, level, the jaw working on the same bone all night;
 *   Cynicism, the highest, looking down its muzzle with the lip lifted
 *   clear of the teeth.
 *
 * Snakes stand along the necks and the back, the tail is a serpent, and a
 * chain runs from the shoulders to a ring in the rock. He is seen by the
 * walker's lamp: a lit edge on the side toward it, his shadow long on the
 * floor behind. Scrolled toward, the tail wags; scrolled back from, every
 * lip comes up. Each of the page's three controls quiets its own head, and
 * when all three are down he lies down and the way through shows behind him.
 */
import { bump } from './bump';
import { env } from './env';
import type { Hole, RGB } from './env';
import { TAU, bell, blob, clamp, glow, hash, lerp, limb, lit, mix, oval, rgb } from './pen';
import type { Light, Pt } from './pen';

type C2 = CanvasRenderingContext2D;
const IN = (s: number) => bell(s, 7.85, 8.1, 8.95, 9.2);
const HIDE: RGB = [16, 10, 11], FAR: RGB = [9, 6, 7], LAMP: RGB = [255, 176, 112], TOOTH = 'rgb(238,226,200)';

/* which way the reader is going: 0 coming in (he wags), 1 backing out (he shows his teeth) */
let mood = 0, lastS = -1;
export function dogTick(s: number, dt: number) {
  if (lastS >= 0) { const v = s - lastS; if (Math.abs(v) > 0.0004) mood += ((v < 0 ? 1 : 0) - mood) * Math.min(1, dt * 4); }
  lastS = s;
}

/** A lit edge, and then the turn of the form: the side toward the lamp takes a broad low light that dies across the body. */
let formCv: HTMLCanvasElement | null = null;
/** The warm side of a round body, painted once and stamped wherever a body turns to the lamp. */
function formDisc() {
  if (formCv) return formCv;
  formCv = document.createElement('canvas'); formCv.width = formCv.height = 128;
  const c = formCv.getContext('2d'); if (!c) return formCv;
  const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, rgb([170, 92, 58], 0.5)); g.addColorStop(0.5, rgb([110, 52, 40], 0.2)); g.addColorStop(1, 'rgba(60,24,24,0)');
  c.fillStyle = g; c.fillRect(0, 0, 128, 128); return formCv;
}
function mass(c: C2, p: Path2D, dark: RGB, L: Light, cx: number, cy: number, R: number, th: number, amt = 1) {
  lit(c, p, dark, L, cx, cy, th, 0.3);
  let dx = L.x - cx, dy = L.y - cy; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
  c.save(); c.clip(p);
  const k = clamp(amt * (L.a ?? 1)), ga = c.globalAlpha, r = R * 1.5;
  if (k > 0.01) { c.globalAlpha = ga * k; c.drawImage(formDisc(), cx + dx * R * 0.9 - r, cy + dy * R * 0.9 - r, r * 2, r * 2); c.globalAlpha = ga; }
  c.restore();
}
const tri = (c: C2, a: Pt, b: Pt, d: Pt) => { c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(d[0], d[1]); c.closePath(); c.fill(); };
const L3 = (a: Pt, b: Pt, t: number): Pt => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

type HeadO = { kind: number; jaw: number; lip: number; eye: number; sp: number; flare: number; T: number };
/** One head in profile, muzzle to the left, in units of its own skull. */
function head(c: C2, r: number, L: Light, o: HeadO) {
  c.save(); c.scale(r * 0.86, r * 1.08); c.lineCap = 'round'; c.lineJoin = 'round';
  const fl = [0.2, 0.08, 0][o.kind], lip = o.lip, ja = o.jaw, hinge: Pt = [0.2, 0.38];
  const rot = (p: Pt): Pt => { const x = p[0] - hinge[0], y = p[1] - hinge[1], cs = Math.cos(-ja), sn = Math.sin(-ja); return [hinge[0] + x * cs - y * sn, hinge[1] + x * sn + y * cs]; };
  /* inside the mouth */
  if (ja > 0.03 || lip > 0.1) {
    const a = rot([-1.6, 0.34]), b = rot([-0.2, 0.4]);
    c.fillStyle = 'rgb(54,10,14)'; c.beginPath(); c.moveTo(0.3, 0.3); c.lineTo(-1.72, 0.2); c.lineTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.closePath(); c.fill();
    if (ja > 0.12) { const t0 = rot([-1.3, 0.3]), t1 = rot([-0.5, 0.26]), t2 = rot([-0.3, 0.4]); c.fillStyle = 'rgb(128,40,44)'; c.beginPath(); c.moveTo(t2[0], t2[1]); c.quadraticCurveTo(t1[0], t1[1] - 0.08, t0[0], t0[1] - 0.02); c.quadraticCurveTo(t1[0], t1[1] + 0.16, t2[0], t2[1]); c.fill(); }
  }
  /* lower teeth, then the jaw that carries them */
  c.fillStyle = TOOTH;
  tri(c, rot([-1.5, 0.34]), rot([-1.42, 0.0]), rot([-1.3, 0.34]));
  for (let i = 0; i < 4; i++) tri(c, rot([-1.18 + i * 0.2, 0.34]), rot([-1.1 + i * 0.2, 0.15]), rot([-1.0 + i * 0.2, 0.34]));
  for (let i = 0; i < 3; i++) tri(c, rot([-1.66 + i * 0.05, 0.3]), rot([-1.635 + i * 0.05, 0.19]), rot([-1.61 + i * 0.05, 0.3]));
  const jawP = new Path2D(); blob(jawP, ([[0.36, 0.3], [-0.4, 0.3], [-1.2, 0.31], [-1.6, 0.27], [-1.7, 0.42], [-1.5, 0.6], [-0.9, 0.7], [-0.2, 0.8], [0.4, 0.72]] as Pt[]).map(rot), 0.5);
  mass(c, jawP, HIDE, L, -0.6, 0.5, 0.6, 0.035, 0.7);
  if (o.kind === 1 && o.sp < 0.6) { /* the bone it will not put down */
    const bn = new Path2D(), b0: Pt = [-2.15, 0.2 + ja * 0.5], b1: Pt = [-0.75, 0.32 + ja * 0.2];
    limb(bn, b0[0], b0[1], 0.06, b1[0], b1[1], 0.06); oval(bn, b0[0] - 0.03, b0[1] - 0.07, 0.085, 0.075, 0); oval(bn, b0[0] - 0.03, b0[1] + 0.08, 0.085, 0.075, 0);
    c.globalAlpha *= 1 - o.sp / 0.6; lit(c, bn, [150, 136, 112], { ...L, col: [255, 240, 210] }, -1.5, 0.3, 0.04, 0.6); c.globalAlpha /= 1 - o.sp / 0.6 || 1;
  }
  /* the gum and the upper teeth: the lip hides them until it lifts */
  c.fillStyle = 'rgb(104,24,30)'; c.beginPath(); c.moveTo(-1.78, 0.12); c.lineTo(-0.5, 0.2); c.lineTo(-0.5, 0.34); c.lineTo(-1.76, 0.3); c.closePath(); c.fill();
  c.fillStyle = TOOTH;
  tri(c, [-1.66, 0.26], [-1.55, 0.72], [-1.4, 0.28]);
  for (let i = 0; i < 3; i++) tri(c, [-1.84 + i * 0.06, 0.26], [-1.81 + i * 0.06, 0.42], [-1.78 + i * 0.06, 0.26]);
  for (let i = 0; i < 4; i++) tri(c, [-1.32 + i * 0.2, 0.28], [-1.22 + i * 0.2, 0.5 - i * 0.02], [-1.12 + i * 0.2, 0.29]);
  /* the skull and the muzzle */
  const U = new Path2D();
  blob(U, [[0.85, -0.28], [0.58, -0.74], [0.1, -0.9], [-0.36, -0.78], [-0.6, -0.48], [-0.8, -0.32], [-1.3, -0.3], [-1.74, -0.22], [-1.93, -0.04], [-1.9, 0.16], [-1.74, 0.31 - lip * 0.16], [-1.4, 0.52 + fl - lip * (0.36 + fl)], [-1.0, 0.64 + fl - lip * (0.3 + fl * 0.8)], [-0.62, 0.58 + fl * 0.6 - lip * 0.1], [-0.3, 0.46], [0.1, 0.62], [0.6, 0.66], [0.9, 0.25]], 0.5);
  mass(c, U, HIDE, L, -0.5, -0.1, 0.9, 0.04);
  c.save(); c.clip(U);
  /* the cheek and the brow are their own swellings */
  c.fillStyle = 'rgba(0,0,0,.32)'; c.beginPath(); c.ellipse(-0.42, -0.26, 0.3, 0.2, 0.2, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 0.05;
  c.beginPath(); c.moveTo(-0.34, 0.4); c.quadraticCurveTo(-0.05, 0.2, 0.3, 0.44); c.stroke();
  if (o.kind === 0) for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-0.3 + i * 0.16, -0.78 + i * 0.01); c.quadraticCurveTo(-0.24 + i * 0.16, -0.62, -0.36 + i * 0.16, -0.5); c.stroke(); }
  if (lip > 0.25) { c.globalAlpha *= clamp(lip * 1.4 - 0.3); for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-1.5 + i * 0.2, -0.26); c.quadraticCurveTo(-1.36 + i * 0.2, -0.1, -1.46 + i * 0.2, 0.1); c.strokeStyle = 'rgba(0,0,0,.6)'; c.stroke(); c.strokeStyle = rgb(L.col, 0.25); c.lineWidth = 0.022; c.save(); c.translate(-0.035, 0); c.stroke(); c.restore(); c.lineWidth = 0.05; } c.globalAlpha /= clamp(lip * 1.4 - 0.3) || 1; }
  c.restore();
  c.fillStyle = 'rgb(5,3,4)'; c.beginPath(); c.ellipse(-1.82, 0.02, 0.14, 0.12, 0.2, 0, TAU); c.fill();
  c.fillStyle = rgb(L.col, 0.6); c.beginPath(); c.ellipse(-1.87, -0.04, 0.045, 0.025, -0.5, 0, TAU); c.fill();
  /* the ear */
  const ear = new Path2D();
  if (o.kind === 0) blob(ear, [[0.2, -0.76], [0.72, -0.6], [0.98, 0.2], [0.86, 0.86], [0.56, 0.92], [0.38, 0.2]], 0.6);
  else if (o.kind === 1) blob(ear, [[0.2, -0.84], [0.7, -0.78], [0.9, -0.24], [0.64, 0.14], [0.4, -0.3]], 0.6);
  else blob(ear, [[0.26, -0.86], [0.9, -1.04], [1.42, -0.8], [0.94, -0.56], [0.5, -0.54]], 0.6);
  c.save(); c.translate(0.03, 0.03); c.fillStyle = 'rgba(0,0,0,.5)'; c.fill(ear); c.restore();
  mass(c, ear, [20, 13, 14], L, 0.6, -0.2, 0.5, 0.035, 0.8);
  /* the eye, under its brow */
  const ex = -0.5, ey = -0.36, open = o.eye * (1 - o.sp);
  c.fillStyle = 'rgb(4,2,3)'; c.beginPath(); c.ellipse(ex, ey, 0.2, 0.13, 0.1, 0, TAU); c.fill();
  if (open > 0.04) {
    c.globalCompositeOperation = 'lighter';
    glow(c, ex, ey, 1.25, [255, 54, 28], 0.6 * open * (1 + 0.6 * o.flare));
    c.fillStyle = rgb([255, 206, 170], 0.95); c.beginPath(); c.ellipse(ex, ey + 0.01, 0.15, 0.1 * open + 0.01, 0.1, 0, TAU); c.fill();
    c.globalCompositeOperation = 'source-over';
    c.fillStyle = 'rgb(20,4,4)'; c.beginPath(); c.ellipse(ex - 0.04, ey + 0.01, 0.035, 0.08 * open, 0, 0, TAU); c.fill();
  } else { c.strokeStyle = 'rgba(255,140,104,.6)'; c.lineWidth = 0.05; c.beginPath(); c.moveTo(ex - 0.17, ey); c.quadraticCurveTo(ex, ey + 0.1, ex + 0.17, ey); c.stroke(); }
  const bt = [0.2, 0.02, -0.18][o.kind] * (1 - o.sp);
  c.strokeStyle = 'rgb(12,8,9)'; c.lineWidth = 0.15; c.beginPath(); c.moveTo(ex - 0.3, ey - 0.14 - bt); c.quadraticCurveTo(ex, ey - 0.2, ex + 0.3, ey - 0.14 + bt); c.stroke();
  c.strokeStyle = rgb(L.col, 0.4); c.lineWidth = 0.03; c.beginPath(); c.moveTo(ex - 0.3, ey - 0.21 - bt); c.quadraticCurveTo(ex - 0.1, ey - 0.27, ex + 0.06, ey - 0.25 + bt * 0.3); c.stroke();
  if (o.kind === 0 && o.sp < 0.8) { c.strokeStyle = 'rgba(226,210,200,.4)'; c.lineWidth = 0.025; const dl = 0.5 + 0.08 * Math.sin(o.T * 1.3); c.beginPath(); c.moveTo(-1.16, 0.84); c.lineTo(-1.15, 0.84 + dl); c.stroke(); c.fillStyle = 'rgba(226,210,200,.5)'; c.beginPath(); c.arc(-1.15, 0.86 + dl, 0.035, 0, TAU); c.fill(); }
  c.restore();
}

/** A snake standing off the hide: rooted at (x, y), rising along `ang`. */
function snake(c: C2, x: number, y: number, ang: number, len: number, w: number, T: number, seed: number, lx: number, up: number) {
  const n = 9, pts: Pt[] = [], ca = Math.cos(ang), sa = Math.sin(ang);
  for (let i = 0; i <= n; i++) { const t = i / n, wv = Math.sin(t * 5 + T * (2.2 + 2.5 * up) + seed) * len * 0.16 * t * (0.7 + 0.5 * up); pts.push([x + ca * len * t - sa * wv, y + sa * len * t + ca * wv]); }
  const line = (k: number) => { c.beginPath(); pts.slice(0, k + 1).forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); };
  c.lineCap = 'round'; c.lineJoin = 'round';
  c.strokeStyle = 'rgb(12,9,9)'; c.lineWidth = w; line(n - 3); c.stroke(); c.lineWidth = w * 0.7; line(n); c.stroke();
  const sd = lx < x ? -1 : 1; c.save(); c.translate(sd * w * 0.22, -w * 0.1); c.strokeStyle = rgb(LAMP, 0.7); c.lineWidth = Math.max(0.6, w * 0.16); line(n); c.stroke(); c.restore();
  const h = pts[n], q = pts[n - 1], ha = Math.atan2(h[1] - q[1], h[0] - q[0]);
  c.save(); c.translate(h[0], h[1]); c.rotate(ha);
  c.fillStyle = 'rgb(14,10,10)'; c.beginPath(); c.ellipse(w * 0.4, 0, w * 0.95, w * 0.55, 0, 0, TAU); c.fill();
  c.fillStyle = rgb([255, 90, 60], 0.9); c.beginPath(); c.arc(w * 0.6, -w * 0.18, Math.max(0.6, w * 0.12), 0, TAU); c.fill();
  if (((T * 1.3 + seed) % 2.2) < 0.5 + up) { c.strokeStyle = 'rgb(200,40,40)'; c.lineWidth = Math.max(0.5, w * 0.12); c.beginPath(); c.moveTo(w * 1.3, 0); c.lineTo(w * 2.1, 0); c.lineTo(w * 2.5, -w * 0.3); c.moveTo(w * 2.1, 0); c.lineTo(w * 2.5, w * 0.3); c.stroke(); }
  c.restore();
}

function leg(D: number, j: Pt[], rd: number[]): Path2D {
  const p = new Path2D();
  for (let i = 0; i < 3; i++) limb(p, j[i][0] * D, j[i][1] * D, rd[i] * D, j[i + 1][0] * D, j[i + 1][1] * D, rd[i + 1] * D);
  oval(p, (j[3][0] - 0.035) * D, (j[3][1] + 0.004) * D, 0.07 * D, 0.03 * D, 0);
  return p;
}
function claws(c: C2, D: number, paw: Pt) { c.fillStyle = 'rgb(214,200,176)'; for (let i = 0; i < 3; i++) { const x = (paw[0] - 0.085 + i * 0.03) * D, y = (paw[1] + 0.012) * D; tri(c, [x + D * 0.014, y - D * 0.012], [x - D * 0.016, y + D * 0.012], [x + D * 0.018, y + D * 0.006]); } }
const mixP = (a: Pt[], b: Pt[], t: number) => a.map((p, i) => L3(p, b[i], t));

let off: HTMLCanvasElement | null = null;
export function dogFront(s: number) {
  const a = IN(s), e = env(), main = e.ctx;
  /* in the bumper before him: six eyes open in the dark, one pair at a time, before there is a dog to see */
  const bp = s < 8.5 ? bump['the-dog'] || 0 : 0;
  if (bp > 0.01 && a < 0.9) {
    const P = e.dogPos(), D = P.D, at: [number, number][] = [[-0.5, -0.24], [-0.51, -0.61], [-0.31, -0.95]], T = e.reduce ? 0 : e.T;
    main.save(); main.globalCompositeOperation = 'lighter';
    at.forEach((q, k) => { const o = clamp((bp - 0.12 - k * 0.22) / 0.2) * (1 - a), bl = ((T * 0.6 + k * 1.3) % 4.2) < 0.12 ? 0.15 : 1; if (o < 0.01) return; for (const dx of [0, 0.075]) { const x = P.x + (q[0] + dx) * D, y = P.y + (q[1] - dx * 0.2) * D; glow(main, x, y, D * 0.06, [255, 54, 28], 0.7 * o * bl); main.fillStyle = rgb([255, 206, 170], 0.95 * o * bl); main.beginPath(); main.ellipse(x, y, D * 0.014, D * 0.008, 0, 0, TAU); main.fill(); } });
    main.restore();
  }
  if (a < 0.01) return;
  /* while he is arriving or leaving he is drawn whole to one side and laid down at once, so nothing shows through him */
  if (a < 0.995) {
    if (!off) off = document.createElement('canvas');
    if (off.width !== main.canvas.width || off.height !== main.canvas.height) { off.width = main.canvas.width; off.height = main.canvas.height; }
    const oc = off.getContext('2d'); if (!oc) return;
    oc.setTransform(1, 0, 0, 1, 0, 0); oc.clearRect(0, 0, off.width, off.height); oc.setTransform(main.getTransform());
    dog(oc, s);
    main.save(); main.setTransform(1, 0, 0, 1, 0, 0); main.globalAlpha = a; main.drawImage(off, 0, 0); main.restore();
  } else dog(main, s);
}

function dog(c: C2, s: number) {
  const e = env(), { H } = e, S = e.S, T = e.reduce ? 0 : e.T, P = e.dogPos(), D = P.D, lp = e.lampPos();
  const lie = e.ap(S.dogDown, 1.4), sp = [0, 1, 2].map((k) => e.ap(S.dog[k], 0.9)), calm = (sp[0] + sp[1] + sp[2]) / 3;
  const snarl = e.reduce ? 0 : mood * (1 - calm), by = lerp(0, 0.19, lie);
  const L: Light = { x: lp.x - P.x, y: lp.y - P.y, col: LAMP, a: 1 };
  const th = Math.max(0.8, D * 0.0045);
  c.save(); c.translate(P.x, P.y); c.lineCap = 'round'; c.lineJoin = 'round';
  /* the way through, once he is down: a tall crack of daylight-coloured lamplight behind him */
  if (lie > 0.02) {
    c.globalCompositeOperation = 'lighter'; glow(c, D * 0.42, -D * 0.42, D * 0.62, [255, 176, 92], 0.32 * lie);
    const dg = c.createLinearGradient(D * 0.33, 0, D * 0.51, 0); dg.addColorStop(0, 'rgba(255,214,150,0)'); dg.addColorStop(0.5, rgb([255, 226, 170], 0.6 * lie)); dg.addColorStop(1, 'rgba(255,214,150,0)');
    c.fillStyle = dg; c.beginPath(); c.moveTo(D * 0.33, 0); c.lineTo(D * 0.35, -D * 0.78); c.quadraticCurveTo(D * 0.42, -D * 0.96, D * 0.49, -D * 0.78); c.lineTo(D * 0.51, 0); c.closePath(); c.fill();
    c.globalCompositeOperation = 'source-over';
  }
  /* his shadow, thrown along the floor away from the lamp */
  const sg = c.createLinearGradient(-D * 0.3, 0, D * 1.1, 0); sg.addColorStop(0, 'rgba(0,0,0,.7)'); sg.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = sg; c.beginPath(); c.ellipse(D * 0.35, D * 0.012, D * 0.85, D * 0.05, 0, 0, TAU); c.fill();
  /* the ring in the rock and the chain to it */
  const ring: Pt = [D * 0.52, -D * 0.95], from: Pt = [-D * 0.03, (-0.6 + by) * D], ctl: Pt = [(ring[0] + from[0]) / 2 + D * 0.06, (ring[1] + from[1]) / 2 + D * (0.2 + 0.36 * lie)];
  c.fillStyle = 'rgb(26,20,20)'; c.fillRect(ring[0] - D * 0.035, ring[1] - D * 0.06, D * 0.07, D * 0.05);
  c.strokeStyle = rgb(mix([48, 40, 40], LAMP, 0.25)); c.lineWidth = Math.max(1.5, D * 0.012); c.beginPath(); c.arc(ring[0], ring[1] + D * 0.015, D * 0.035, 0, TAU); c.stroke();
  const NL = 20;
  for (let i = 0; i <= NL; i++) {
    const t = i / NL, u = 1 - t, x = u * u * ring[0] + 2 * u * t * ctl[0] + t * t * from[0], y = u * u * ring[1] + 2 * u * t * ctl[1] + t * t * from[1] + D * 0.03;
    const tx = 2 * u * (ctl[0] - ring[0]) + 2 * t * (from[0] - ctl[0]), ty = 2 * u * (ctl[1] - ring[1]) + 2 * t * (from[1] - ctl[1]), an = Math.atan2(ty, tx) + Math.sin(T * 1.7 + i) * 0.03 * (1 - lie);
    c.save(); c.translate(x, y); c.rotate(an);
    c.strokeStyle = 'rgb(40,33,33)'; c.lineWidth = Math.max(1.2, D * 0.011);
    c.beginPath(); if (i % 2) { c.moveTo(-D * 0.022, 0); c.lineTo(D * 0.022, 0); } else c.ellipse(0, 0, D * 0.026, D * 0.014, 0, 0, TAU); c.stroke();
    c.strokeStyle = rgb(LAMP, 0.4); c.lineWidth = Math.max(0.6, D * 0.004); c.beginPath(); if (i % 2) { c.moveTo(-D * 0.02, -D * 0.004); c.lineTo(D * 0.02, -D * 0.004); } else c.ellipse(0, 0, D * 0.026, D * 0.014, 0, Math.PI * 0.9, Math.PI * 1.7); c.stroke();
    c.restore();
  }
  /* the tail: a serpent. It wags for anyone coming in */
  const wag = e.reduce ? 0 : Math.sin(T * 9) * 0.07 * (1 - snarl) * (1 - lie) * (1 - calm * 0.7);
  const tl: Pt[] = mixP([[0.5, -0.46], [0.63, -0.58], [0.56 + wag, -0.74], [0.67 + wag * 1.7, -0.9 - snarl * 0.05]], [[0.5, -0.2], [0.74, -0.17], [0.74, -0.035], [0.5, -0.03]], lie).map((p) => [p[0] * D, p[1] * D] as Pt);
  const tailLine = () => { c.beginPath(); c.moveTo(tl[0][0], tl[0][1]); c.bezierCurveTo(tl[1][0], tl[1][1], tl[2][0], tl[2][1], tl[3][0], tl[3][1]); };
  c.strokeStyle = rgb(HIDE); c.lineWidth = D * 0.055; tailLine(); c.stroke();
  c.save(); c.translate(-D * 0.014, -D * 0.004); c.strokeStyle = rgb(LAMP, 0.6); c.lineWidth = Math.max(0.8, D * 0.006); tailLine(); c.stroke(); c.restore();
  { const ha = Math.atan2(tl[3][1] - tl[2][1], tl[3][0] - tl[2][0]), u = D * 0.04; c.save(); c.translate(tl[3][0], tl[3][1]); c.rotate(ha);
    c.fillStyle = rgb(HIDE); c.beginPath(); c.moveTo(-u * 0.6, -u * 0.7); c.quadraticCurveTo(u * 0.9, -u * 1.0, u * 1.9, -u * 0.25); c.lineTo(u * 0.6, 0); c.lineTo(u * 1.8, u * 0.4); c.quadraticCurveTo(u * 0.8, u * 0.9, -u * 0.6, u * 0.7); c.closePath(); c.fill();
    c.fillStyle = 'rgb(255,96,60)'; c.beginPath(); c.arc(u * 0.6, -u * 0.5, u * 0.14, 0, TAU); c.fill();
    c.strokeStyle = 'rgb(206,44,44)'; c.lineWidth = Math.max(0.7, u * 0.1); c.beginPath(); c.moveTo(u * 0.7, u * 0.05); c.lineTo(u * 2.4, u * 0.1); c.lineTo(u * 2.9, -u * 0.2); c.moveTo(u * 2.4, u * 0.1); c.lineTo(u * 2.9, u * 0.45); c.stroke();
    c.fillStyle = TOOTH; tri(c, [u * 1.5, -u * 0.3], [u * 1.6, u * 0.02], [u * 1.7, -u * 0.26]); c.restore(); }
  /* the far legs, in the body's own shadow */
  const fN = mixP([[-0.11, -0.36], [-0.07, -0.21], [-0.12, -0.075], [-0.14, -0.024]], [[-0.12, -0.2], [-0.05, -0.05], [-0.38, -0.045], [-0.56, -0.026]], lie);
  const hN = mixP([[0.36, -0.38], [0.25, -0.2], [0.44, -0.13], [0.4, -0.024]], [[0.36, -0.2], [0.28, -0.075], [0.5, -0.05], [0.42, -0.024]], lie);
  const sh = (j: Pt[], dx: number, dy: number) => j.map((p, i) => [p[0] + dx, p[1] + (i < 3 ? dy : 0)] as Pt);
  const FR = [0.088, 0.062, 0.046, 0.04], HR = [0.115, 0.078, 0.042, 0.038];
  const fF = sh(fN, 0.14, -0.012), hF = sh(hN, 0.11, -0.01), dim: Light = { ...L, a: 0.45 };
  mass(c, leg(D, fF, FR), FAR, dim, fF[1][0] * D, fF[1][1] * D, D * 0.12, th); claws(c, D, fF[3]);
  mass(c, leg(D, hF, HR), FAR, dim, hF[1][0] * D, hF[1][1] * D, D * 0.14, th);
  /* the trunk: a deep chest, heavy shoulders, the back falling to a lower haunch */
  const trunk = new Path2D(), breathe = e.reduce ? 0 : Math.sin(T * 1.9) * 0.006;
  oval(trunk, -0.05 * D, (-0.4 + by) * D, (0.2 + breathe) * D, (0.215 + breathe) * D, 0);
  oval(trunk, -0.1 * D, (-0.5 + by) * D, 0.165 * D, 0.14 * D, -0.3);
  limb(trunk, -0.02 * D, (-0.43 + by) * D, 0.185 * D, 0.3 * D, (-0.41 + by) * D, 0.135 * D);
  oval(trunk, 0.36 * D, (-0.37 + by) * D, 0.17 * D, (0.175 - 0.02 * lie) * D, 0);
  mass(c, trunk, HIDE, L, 0.0 * D, (-0.42 + by) * D, D * 0.3, th * 1.2);
  c.save(); c.clip(trunk);
  /* ribs showing under the hide, and the hollow of the flank */
  c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = D * 0.012;
  for (let i = 0; i < 5; i++) { const x = (0.06 + i * 0.045) * D; c.beginPath(); c.moveTo(x, (-0.55 + by) * D); c.quadraticCurveTo(x + D * 0.05, (-0.4 + by) * D, x - D * 0.01, (-0.25 + by) * D); c.stroke(); }
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(0.25 * D, (-0.3 + by) * D, 0.08 * D, 0.06 * D, 0, 0, TAU); c.fill();
  c.restore();
  /* snakes along the spine */
  for (let i = 0; i < 6; i++) { const x = (0.0 + i * 0.075) * D, y = (-0.6 + by + i * 0.012) * D; snake(c, x, y, -Math.PI / 2 + 0.25 + (hash(i * 3.3) - 0.5) * 0.7, D * (0.07 + 0.05 * hash(i) + 0.03 * snarl) * (1 - 0.5 * lie), D * 0.022, T, i * 2.1, L.x, snarl); }
  /* the near legs */
  { const hl = leg(D, hN, HR); c.save(); c.translate(D * 0.012, 0); c.fillStyle = 'rgba(0,0,0,.4)'; c.fill(hl); c.restore(); mass(c, hl, HIDE, L, hN[0][0] * D, (hN[0][1] + 0.08) * D, D * 0.17, th); }
  { const fl2 = leg(D, fN, FR); c.save(); c.translate(D * 0.012, 0); c.fillStyle = 'rgba(0,0,0,.4)'; c.fill(fl2); c.restore(); mass(c, fl2, HIDE, L, fN[1][0] * D, fN[1][1] * D, D * 0.12, th); } claws(c, D, fN[3]); claws(c, D, hN[3]);
  /* three necks from the one pair of shoulders, the far one first */
  const stand: Pt[] = [[-0.47, -0.2], [-0.48, -0.57], [-0.28, -0.91]], settle: Pt[] = [[-0.46, -0.19], [-0.45, -0.44], [-0.31, -0.67]], down: Pt[] = [[-0.69, -0.1], [-0.43, -0.3], [-0.3, -0.57]], rest = [0.05, 0.72, 0.1];
  const base: Pt[] = [[-0.17, -0.42], [-0.15, -0.52], [-0.09, -0.6]], tilt = [-0.42, -0.04, 0.16], r = D * 0.128;
  const heads: { x: number; y: number; sp: number }[] = [];
  for (const k of [2, 1, 0]) {
    const q = L3(L3(stand[k], settle[k], sp[k]), down[k], lie); let hx = q[0], hy = q[1];
    if (k === 0) hy -= 0.14 * S.carry * (1 - sp[0]);
    if (!e.reduce && sp[k] < 0.5) { hx += Math.sin(T * (k === 1 ? 3.5 : 0.8) + k) * 0.006; hy += Math.sin(T * (1.1 + k * 0.3) + k * 2) * 0.008 + (k === 2 ? -snarl * 0.02 : 0); }
    const bx = base[k][0], byy = base[k][1] + by, an = (tilt[k] + (k === 2 ? snarl * 0.06 : 0)) * (1 - sp[k]) - 0.16 * sp[k] * (1 - lie) + rest[k] * lie;
    const back: Pt = [hx + Math.cos(an) * 0.05, hy + Math.sin(an) * 0.05], mid: Pt = [lerp(bx, back[0], 0.5) + 0.015, lerp(byy, back[1], 0.5) - 0.04];
    const neck = new Path2D(); limb(neck, bx * D, byy * D, 0.14 * D, mid[0] * D, mid[1] * D, 0.118 * D); limb(neck, mid[0] * D, mid[1] * D, 0.118 * D, back[0] * D, back[1] * D, 0.1 * D);
    c.save(); c.translate(D * 0.012, D * 0.012); c.fillStyle = 'rgba(0,0,0,.45)'; c.fill(neck); c.restore();
    mass(c, neck, HIDE, L, mid[0] * D, mid[1] * D, D * 0.14, th * 1.2);
    /* the dewlap: loose folds under the throat */
    c.save(); c.clip(neck); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = D * 0.01;
    for (let i = 0; i < 3; i++) { const p0 = L3([bx, byy], back, 0.3 + i * 0.2); c.beginPath(); c.moveTo((p0[0] - 0.02) * D, (p0[1] + 0.02) * D); c.quadraticCurveTo(p0[0] * D, (p0[1] + 0.1) * D, (p0[0] + 0.05) * D, (p0[1] + 0.13) * D); c.stroke(); }
    c.restore();
    /* the mane of snakes along the top of the neck */
    const nx = back[0] - bx, ny = back[1] - byy, nl = Math.hypot(nx, ny) || 1, ux = nx / nl, uy = ny / nl, px = uy, py = -ux, sgn = py < 0 ? 1 : -1;
    for (let i = 0; i < 4; i++) { const t = 0.14 + i * 0.2, p0 = L3([bx, byy], back, t), rr = lerp(0.13, 0.095, t); snake(c, (p0[0] + px * sgn * rr * 0.8) * D, (p0[1] + py * sgn * rr * 0.8) * D, Math.atan2(py * sgn, px * sgn) + 0.5 + (hash(k * 9 + i) - 0.5) * 0.8, D * (0.06 + 0.05 * hash(k * 5 + i * 3) + 0.035 * snarl) * (1 - 0.6 * sp[k]), D * 0.021, T, k * 7 + i * 1.9, L.x, snarl); }
    /* an iron collar, studded */
    const cp = L3([bx, byy], back, 0.72), cr = 0.108;
    c.strokeStyle = 'rgb(34,28,29)'; c.lineWidth = D * 0.034; c.beginPath(); c.moveTo((cp[0] + px * cr) * D, (cp[1] + py * cr) * D); c.lineTo((cp[0] - px * cr) * D, (cp[1] - py * cr) * D); c.stroke();
    c.fillStyle = rgb(mix([120, 100, 96], LAMP, 0.5)); for (let i = -2; i <= 2; i++) { c.beginPath(); c.arc((cp[0] + px * cr * i * 0.42) * D, (cp[1] + py * cr * i * 0.42) * D, Math.max(0.8, D * 0.006), 0, TAU); c.fill(); }
    /* the head */
    const chew = k === 1 && sp[1] < 0.5 && !e.reduce ? 0.1 + 0.1 * Math.sin(T * 7) : 0;
    const jaw = ([0.04, 0.1, 0.16][k] + chew + snarl * 0.2) * (1 - sp[k]) + (k === 1 ? 0.09 * lie : 0), lipv = clamp(([0.0, 0.12, 1][k] + snarl * 0.8) * (1 - sp[k] * 1.4));
    c.save(); c.translate(hx * D, hy * D); c.rotate(an);
    const lx0 = L.x - hx * D, ly0 = L.y - hy * D, cs = Math.cos(-an), sn = Math.sin(-an);
    head(c, r, { ...L, x: (lx0 * cs - ly0 * sn) / (r * 0.86), y: (lx0 * sn + ly0 * cs) / (r * 1.08) }, { kind: k, jaw, lip: lipv, eye: [0.45, 0.8, 0.62][k] + snarl * 0.3, sp: k === 2 ? sp[k] * (1 - 0.5 * lie) : sp[k], flare: S.flare, T });
    if (k === 1 && lie > 0.3) { /* asleep on its side, the tongue fallen out */
      c.scale(r * 0.86, r * 1.08); c.globalAlpha *= clamp((lie - 0.3) / 0.4);
      c.fillStyle = 'rgb(168,62,70)'; c.beginPath(); c.moveTo(-1.2, 0.3); c.quadraticCurveTo(-1.5, 0.36, -1.62, 0.62); c.quadraticCurveTo(-1.66, 0.84, -1.5, 0.84); c.quadraticCurveTo(-1.36, 0.82, -1.34, 0.6); c.quadraticCurveTo(-1.2, 0.44, -0.95, 0.36); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(90,20,30,.7)'; c.lineWidth = 0.025; c.beginPath(); c.moveTo(-1.3, 0.4); c.quadraticCurveTo(-1.5, 0.52, -1.52, 0.76); c.stroke();
    }
    c.restore();
    heads[k] = { x: P.x + hx * D, y: P.y + hy * D, sp: sp[k] };
  }
  c.restore();
  /* the three names, each under its own head */
  const names = ['DEPRESSION', 'RUMINATION', 'CYNICISM'];
  c.font = '600 ' + Math.max(8, Math.round(D * 0.028)) + 'px ' + e.MONO; c.textAlign = 'center';
  heads.forEach((hp, i) => { c.fillStyle = rgb([255, 150, 120], 0.6 * (1 - hp.sp * 0.6) * (1 - lie)); c.fillText(names[i], hp.x - D * 0.12, hp.y + D * (i === 0 ? 0.215 : i === 1 ? 0.168 : 0.19)); });
  c.textAlign = 'start';
  c.globalCompositeOperation = 'lighter';
  /* their breath, which is what dims the lamp */
  if (!e.reduce) for (let i = 0; i < 3; i++) { const hp = heads[i]; if (hp.sp > 0.5) continue; const ph = (T * 0.7 + i * 0.33) % 1; glow(c, hp.x - D * 0.24 - ph * D * 0.14, hp.y + D * 0.02 - ph * D * 0.06, D * 0.05 * (1 + ph), [200, 190, 190], 0.14 * (1 - ph)); }
  c.globalCompositeOperation = 'source-over';
  /* honey for the one that chews */
  const hp1 = heads[1], ht = e.ap(S.honeyT, 0.9);
  if (S.honeyT > 0 && ht < 1) {
    const x = lerp(S.hand.x, hp1.x - D * 0.2, ht), y = lerp(S.hand.y, hp1.y, ht) - Math.sin(ht * Math.PI) * H * 0.18, u = D * 0.03;
    c.fillStyle = 'rgb(120,70,26)'; c.beginPath(); c.ellipse(x, y + u * 0.25, u, u * 0.5, 0, 0, TAU); c.fill(); c.fillStyle = 'rgb(236,170,70)'; c.beginPath(); c.ellipse(x, y, u, u * 0.48, 0, 0, TAU); c.fill();
    c.globalCompositeOperation = 'lighter'; glow(c, x, y, D * 0.07, [255, 200, 90], 0.7); c.globalCompositeOperation = 'source-over';
  }
  /* a song for the one that sneers */
  const hp2 = heads[2], notes = e.notes;
  c.globalCompositeOperation = 'lighter';
  for (let i = notes.length - 1; i >= 0; i--) { const n = notes[i], t = (e.T - n.t0) / 2.2; if (t > 1) { notes.splice(i, 1); continue; } if (t < 0) continue; const x = lerp(S.hand.x, hp2.x - D * 0.15, t) + Math.sin(t * 9 + n.ph) * D * 0.04, y = lerp(S.hand.y, hp2.y, t) - Math.sin(t * Math.PI) * H * 0.12; c.font = Math.round(D * 0.07) + 'px ' + e.SERIF; c.fillStyle = rgb([255, 214, 140], 0.9 * (1 - t * t)); c.fillText(n.c, x, y); }
  /* and for the one pressed down, two guides to carry it up into the light: one gold, one silver-blue */
  const hp0 = heads[0], gA = Math.max(S.carry > 0 ? 1 : 0, S.dog[0] > 0 ? 1 - e.ap(S.dog[0] + 2.5, 2) : 0);
  if (gA > 0.01) for (let k = 0; k < 2; k++) { const an = T * 2.2 + k * Math.PI, x = hp0.x + Math.cos(an) * D * 0.22, y = hp0.y - D * 0.06 + Math.sin(an) * D * 0.1; glow(c, x, y, D * 0.09, k ? [250, 214, 120] : [190, 220, 255], 0.75 * gA); c.fillStyle = rgb([255, 250, 236], 0.9 * gA); c.beginPath(); c.arc(x, y, Math.max(1.2, D * 0.008), 0, TAU); c.fill(); }
  c.globalCompositeOperation = 'source-over';
}

/** Enough of the dark is lifted off him that he can be seen: he is the size of the room. */
export function dogHoles(s: number, holes: Hole[]) {
  const a = IN(s); if (a < 0.01) return;
  const P = env().dogPos();
  holes.push([P.x - P.D * 0.1, P.y - P.D * 0.42, P.D * 0.8, 0.5 * a]);
}
