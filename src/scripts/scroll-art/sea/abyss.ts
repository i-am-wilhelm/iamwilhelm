/**
 * The abyss.
 *
 * The plain: silt with manganese nodules, sea pens standing in it like
 * quills and running light up their leaves, a tripod fish propped on three
 * long fin rays with its pectoral rays up like aerials, brittle stars.
 *
 * The whale fall, for the family line: the skeleton of a great whale laid
 * along the bottom (the long arched jaw, the bowed mandibles, the spine
 * with its tall spines dwindling to the tail, the cage of ribs, the bones
 * of one flipper) and the town that lives on it: bone-eating worms in red
 * tufts, hagfish through the ribs, squat lobsters, mussels, a mat of
 * bacteria glowing under it all, a rattail passing over.
 *
 * Odysseus at the pit: the trench he cut, the blood dark in it, the shades
 * pressing in from every side and held off by his sword, and his mother
 * kneeling at the lip. She drinks. Then she lifts her head and knows him.
 * Then she speaks.
 */
import { TAU, cache, clamp01, hash, lerp, seg, smooth } from '../kit';
import { flame } from '../flame';
import { DAWN, col, curve, glow, hull, light, limb, lin, mark, plate, poly, reach, seen, spine, spot } from './stage';
import type { Box, Pt, Stage } from './stage';
import { lamp } from './twilight';
import type { Part } from './mount';

const BONE = '226,222,204';

/** A patch of the bottom: silt that fades out at its edges, with nodules lying on it. */
function silt(c: CanvasRenderingContext2D, x: number, y: number, rx: number, a: number, seed = 0) {
  c.save(); c.translate(x, y); c.scale(1, 0.2);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, rx);
  g.addColorStop(0, col('150,160,160', 0.3 * a)); g.addColorStop(0.6, col('120,134,140', 0.14 * a)); g.addColorStop(1, col('120,134,140', 0));
  c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx, 0, TAU); c.fill(); c.restore();
  for (let i = 0; i < 9; i++) {
    const nx = x + (hash(i * 3.1 + seed) - 0.5) * rx * 1.5, ny = y + (hash(i * 7.3 + seed) - 0.5) * rx * 0.2, r = 2 + hash(i + seed) * 4;
    c.fillStyle = col('14,18,22', 0.9 * a); c.beginPath(); c.ellipse(nx, ny, r * 1.3, r, 0, 0, TAU); c.fill();
    c.strokeStyle = col('170,184,190', 0.5 * a); c.lineWidth = 1; c.beginPath(); c.ellipse(nx, ny, r * 1.3, r, 0, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
  }
}

function seaPen(c: CanvasRenderingContext2D, x: number, y: number, h: number, t: number, k: number, a: number) {
  const sway = Math.sin(t * 0.6 + k) * 0.08;
  c.save(); c.translate(x, y); c.rotate(sway); c.lineCap = 'round';
  /* the bulb in the silt, the stalk, then leaves in pairs, each a row of polyps */
  c.strokeStyle = col('255,190,150', 0.8 * a); c.lineWidth = Math.max(1.4, h * 0.022); c.beginPath(); c.moveTo(0, h * 0.04); c.quadraticCurveTo(h * 0.03, -h * 0.5, 0, -h); c.stroke();
  const n = 15;
  for (let i = 0; i < n; i++) {
    const f = i / (n - 1), yy = -h * (0.26 + f * 0.72), w = h * 0.2 * Math.sin(Math.PI * (0.15 + f * 0.85)) + 2;
    const run = Math.pow(Math.max(0, Math.sin(f * 4 - t * 1.6 + k * 2)), 4);
    for (const sd of [-1, 1]) {
      const leaf = new Path2D(); leaf.moveTo(0, yy); leaf.quadraticCurveTo(sd * w * 0.6, yy - h * 0.01, sd * w, yy - h * 0.085); leaf.quadraticCurveTo(sd * w * 0.5, yy - h * 0.065, 0, yy - h * 0.035);
      c.fillStyle = col('255,150,110', (0.42 + 0.2 * f) * a); c.fill(leaf); c.strokeStyle = col('255,214,190', 0.6 * a); c.lineWidth = 0.8; c.stroke(leaf);
      lamp(c, sd * w * 0.9, yy - h * 0.075, h * 0.012, a * (0.15 + 0.85 * run), '120,255,214');
    }
  }
  c.restore();
}

function tripod(S: Stage, x: number, y: number, L: number, a: number) {
  const { c, t } = S, up = L * 0.62, lit = clamp01(0.5 + light(S, x, y - up));
  c.save(); c.translate(x - L * 0.5, y - up + Math.sin(t * 0.5) * 1.5); c.globalAlpha = a;
  const at = spine(L, (s) => 0.012 * Math.sin(t * 0.8 - s * 3) * s);
  /* the three rays it stands on: two from the pelvic fins, one from the lower lobe of the tail */
  c.strokeStyle = col('214,224,232', 0.8 * lit); c.lineWidth = 1.3; c.lineCap = 'round'; c.beginPath();
  const p1 = at(0.33, 0.05), p2 = at(0.36, 0.05), p3 = at(1.0, 0.02);
  c.moveTo(p1[0], p1[1]); c.quadraticCurveTo(p1[0] - L * 0.1, up * 0.5, p1[0] - L * 0.22, up);
  c.moveTo(p2[0], p2[1]); c.quadraticCurveTo(p2[0] + L * 0.02, up * 0.5, p2[0] + L * 0.1, up);
  c.moveTo(p3[0], p3[1]); c.quadraticCurveTo(p3[0] + L * 0.1, up * 0.4, p3[0] + L * 0.16, up);
  c.stroke();
  /* the pectoral rays held up and forward: it feels the water with them */
  c.strokeStyle = col('214,224,232', 0.5 * lit); c.lineWidth = 0.8; c.beginPath();
  for (let i = 0; i < 9; i++) { const o = at(0.2, -0.02), an = -2.5 + i * 0.2 + Math.sin(t * 0.7 + i) * 0.04, len = L * (0.5 + 0.06 * (i % 3)); c.moveTo(o[0], o[1]); c.quadraticCurveTo(o[0] + Math.cos(an) * len * 0.5, o[1] + Math.sin(an) * len * 0.62, o[0] + Math.cos(an + 0.25) * len, o[1] + Math.sin(an + 0.25) * len); }
  c.stroke();
  const body = hull(at, [[0, 0], [0.05, -0.04], [0.16, -0.058], [0.4, -0.054], [0.7, -0.036], [0.92, -0.02], [1, -0.016]], [[0.01, 0.014], [0.08, 0.036], [0.2, 0.05], [0.45, 0.048], [0.75, 0.03], [1, 0.016]]);
  c.fillStyle = col('120,134,150', 0.4 * lit); c.fill(poly([at(1, -0.016), at(1.12, -0.07), at(1.07, 0), at(1.1, 0.04), at(1, 0.016)])); c.fill(poly([at(0.42, -0.054), at(0.5, -0.12), at(0.62, -0.04)]));
  c.fillStyle = lin(c, 0, -L * 0.06, 0, L * 0.05, [[0, col('60,70,84', 0.95)], [1, col('170,182,196', 0.95 * lit)]]); c.fill(body);
  c.strokeStyle = col('226,236,242', 0.7 * lit); c.lineWidth = 1; c.stroke(body);
  const e = at(0.07, -0.02); c.fillStyle = col('226,236,242', 0.8 * lit); c.beginPath(); c.arc(e[0], e[1], L * 0.012, 0, TAU); c.fill();
  c.strokeStyle = col('10,16,22', 0.8); c.beginPath(); c.moveTo(...at(0, 0.008)); c.lineTo(...at(0.1, 0.022)); c.stroke();
  c.restore();
}

function brittle(c: CanvasRenderingContext2D, x: number, y: number, r: number, t: number, k: number, a: number) {
  c.save(); c.translate(x, y); c.scale(1, 0.42); c.rotate(k * 1.3); c.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const an = (i / 5) * TAU;
    c.strokeStyle = col('236,200,170', 0.8 * a); c.lineWidth = Math.max(1.2, r * 0.05); c.beginPath(); c.moveTo(Math.cos(an) * r * 0.16, Math.sin(an) * r * 0.16);
    for (let j = 1; j <= 12; j++) { const f = j / 12, w = Math.sin(f * 5 + t * 0.9 + i * 2 + k) * 0.35 * f; c.lineTo(Math.cos(an + w) * r * (0.16 + f * 0.9), Math.sin(an + w) * r * (0.16 + f * 0.9)); }
    c.stroke();
  }
  c.fillStyle = col('210,150,120', 0.95 * a); c.beginPath(); for (let i = 0; i < 5; i++) { const an = (i / 5) * TAU + TAU / 10; c.lineTo(Math.cos(an) * r * 0.22, Math.sin(an) * r * 0.22); c.lineTo(Math.cos(an + TAU / 10) * r * 0.15, Math.sin(an + TAU / 10) * r * 0.15); } c.fill();
  c.restore();
}

function plain(S: Stage) {
  const p = smooth(reach(S, 'plain', 1.0, 0.6));
  if (p <= 0.01) return;
  const { c, t } = S;
  const pens = (b: Box, fx: number, fy: number, sc: number) => {
    const gx = b.x + b.w * fx, gy = b.y + b.h * fy;
    silt(c, gx, gy, b.w * 0.46 * sc, p, 3);
    seaPen(c, gx - 60 * sc, gy - 2, 150 * sc, t, 0, p); seaPen(c, gx + 6 * sc, gy + 6, 210 * sc, t, 1, p); seaPen(c, gx + 78 * sc, gy, 120 * sc, t, 2, p);
    brittle(c, gx - 120 * sc, gy + 16 * sc, 34 * sc, t, 0, p); brittle(c, gx + 130 * sc, gy + 20 * sc, 26 * sc, t, 1, p); brittle(c, gx + 30 * sc, gy + 34 * sc, 30 * sc, t, 2, p);
  };
  if (S.phone) {
    const b = spot(S, 'p-plain', 'plain', 1, 0);
    if (!seen(S, b)) return;
    silt(c, b.x + b.w * 0.3, b.y + b.h * 0.56, b.w * 0.36, p, 1); tripod(S, b.x + b.w * 0.3, b.y + b.h * 0.56, b.w * 0.36, p);
    pens(b, 0.7, 0.86, 0.62);
    return;
  }
  let b = spot(S, 'p-plain', 'plain', -1, 420, 40);
  if (seen(S, b)) { silt(c, b.x + b.w * 0.5, b.y + b.h * 0.78, b.w * 0.6, p, 1); tripod(S, b.x + b.w * 0.5, b.y + b.h * 0.78, b.w * 0.6, p); }
  b = spot(S, 'p-plain', 'plain', 1, 420, 80);
  if (seen(S, b)) pens(b, 0.5, 0.72, 1);
}

/* ---- the whale fall ----------------------------------------------------- */

/** The centre line of the spine at a place along the animal (0 skull tip, 1 tail tip), as a height off the bottom. */
const backY = (x: number) => -(0.03 + 0.05 * Math.sin(clamp01((x - 0.26) / 0.7) * Math.PI * 0.92) * (1 - 0.3 * clamp01((x - 0.5) / 0.5)) + 0.022 * clamp01(1 - (x - 0.28) / 0.3)) * clamp01((1.02 - x) / 0.3 + 0.12);

function skeleton(c: CanvasRenderingContext2D, x0: number, gy: number, L: number) {
  const X = (v: number) => x0 + v * L, Y = (v: number) => gy + v * L;
  const bone = (p: Path2D, shade = 1) => { c.fillStyle = lin(c, 0, gy - L * 0.13, 0, gy + L * 0.01, [[0, col('244,240,224', shade)], [1, col('150,150,140', shade)]]); c.fill(p); c.strokeStyle = col('255,252,240', 0.75 * shade); c.lineWidth = 1; c.lineJoin = 'round'; c.stroke(p); };
  /* the mat under everything */
  c.save(); c.translate(X(0.45), Y(0.004)); c.scale(1, 0.07);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, L * 0.56); g.addColorStop(0, col('220,236,214', 0.34)); g.addColorStop(0.7, col('170,200,190', 0.14)); g.addColorStop(1, col('170,200,190', 0));
  c.fillStyle = g; c.beginPath(); c.arc(0, 0, L * 0.56, 0, TAU); c.fill(); c.restore();
  /* the far ribs, the far mandible */
  const rib = (x: number, far: boolean) => {
    /* each rib leaves the spine, bows out toward the head and comes back in to the ground */
    const y0 = backY(x) + 0.006, k = Math.sin(clamp01((x - 0.3) / 0.24) * Math.PI), bulge = (0.016 + 0.03 * k) * (far ? 0.7 : 1), end = far ? -0.012 : 0.006, dx = far ? 0.012 : 0, w = 0.0052;
    const p = new Path2D();
    p.moveTo(X(x + dx), Y(y0));
    p.bezierCurveTo(X(x + dx - bulge), Y(y0 + 0.012), X(x + dx - bulge * 1.3), Y(end - 0.03), X(x + dx + 0.012), Y(end));
    p.lineTo(X(x + dx + 0.012 + w * 0.5), Y(end));
    p.bezierCurveTo(X(x + dx - bulge * 1.3 + w * 1.7), Y(end - 0.03), X(x + dx - bulge + w * 1.5), Y(y0 + 0.014), X(x + dx + w), Y(y0)); p.closePath();
    bone(p, far ? 0.45 : 1);
  };
  for (let i = 0; i < 13; i++) rib(0.305 + i * 0.0185, true);
  /* the skull: the long arched upper jaw running back into the braincase, the socket of the eye */
  const jaw2 = curve([[X(0.262), Y(-0.03)], [X(0.14), Y(0.0)], [X(0.02), Y(-0.008)], [X(0.0), Y(0)], [X(0.02), Y(0.006)], [X(0.14), Y(0.014)], [X(0.27), Y(-0.012)]], true, 0.12);
  bone(jaw2, 0.6);
  const skull = curve([[X(0.004), Y(-0.016)], [X(0.06), Y(-0.046)], [X(0.14), Y(-0.076)], [X(0.215), Y(-0.1)], [X(0.262), Y(-0.118)], [X(0.292), Y(-0.1)], [X(0.3), Y(-0.062)], [X(0.288), Y(-0.036)], [X(0.262), Y(-0.03)], [X(0.245), Y(-0.05)], [X(0.225), Y(-0.058)], [X(0.14), Y(-0.046)], [X(0.06), Y(-0.022)], [X(0.006), Y(-0.006)]], true, 0.12);
  bone(skull);
  c.fillStyle = 'rgba(2,6,10,.7)'; c.beginPath(); c.ellipse(X(0.262), Y(-0.07), L * 0.014, L * 0.01, -0.3, 0, TAU); c.fill();
  c.strokeStyle = col('90,90,84', 0.6); c.lineWidth = 1; c.beginPath(); c.moveTo(X(0.03), Y(-0.022)); c.quadraticCurveTo(X(0.13), Y(-0.062), X(0.24), Y(-0.086)); c.stroke();
  /* the near mandible, bowed, lying out in front on the silt */
  bone(curve([[X(0.275), Y(-0.02)], [X(0.2), Y(0.014)], [X(0.1), Y(0.03)], [X(0.012), Y(0.016)], [X(0.0), Y(0.02)], [X(0.012), Y(0.028)], [X(0.1), Y(0.044)], [X(0.2), Y(0.03)], [X(0.285), Y(-0.006)]], true, 0.12));
  /* the spine: each vertebra a drum with its spine on top; chevrons under the tail */
  const n = 46;
  for (let i = 0; i < n; i++) {
    const f = i / (n - 1), x = lerp(0.298, 1.0, Math.pow(f, 1.08)), y = backY(x), step = (0.702 / n) * (1.1 - 0.25 * f);
    const hgt = lerp(0.03, 0.006, Math.pow(f, 0.8)), sp = 0.04 * Math.pow(Math.sin(clamp01(f / 0.74) * Math.PI), 0.7) * (f < 0.74 ? 1 : 0);
    if (sp > 0.004) { const s = new Path2D(); s.moveTo(X(x - step * 0.2), Y(y - hgt * 0.4)); s.lineTo(X(x + step * 0.5), Y(y - hgt * 0.5 - sp)); s.lineTo(X(x + step * 0.85), Y(y - hgt * 0.5 - sp * 0.96)); s.lineTo(X(x + step * 0.3), Y(y - hgt * 0.4)); s.closePath(); bone(s, 0.85); }
    if (f > 0.6 && f < 0.93) { const s = new Path2D(); s.moveTo(X(x), Y(y + hgt * 0.4)); s.lineTo(X(x + step * 0.5), Y(y + hgt * 0.5 + 0.014)); s.lineTo(X(x + step * 0.4), Y(y + hgt * 0.4)); s.closePath(); bone(s, 0.7); }
    const d = new Path2D(); d.roundRect(X(x - step * 0.4), Y(y - hgt * 0.5), L * step * 0.8, L * hgt, L * hgt * 0.28); bone(d);
  }
  /* the near ribs over the spine's shadow, two of them fallen */
  for (let i = 0; i < 13; i++) if (i !== 4 && i !== 9) rib(0.305 + i * 0.0185, false);
  for (const [fx, rot] of [[0.6, 0.2], [0.5, -0.12]] as Pt[]) { c.save(); c.translate(X(fx), Y(0.02)); c.rotate(rot); const p = new Path2D(); p.moveTo(0, 0); p.quadraticCurveTo(L * 0.05, -L * 0.022, L * 0.1, 0); p.quadraticCurveTo(L * 0.05, -L * 0.012, 0, L * 0.006); bone(p, 0.9); c.restore(); }
  /* the shoulder blade and the flipper laid out: one arm bone, two forearm bones, the finger bones in rows */
  const blade = curve([[X(0.33), Y(-0.058)], [X(0.362), Y(-0.05)], [X(0.368), Y(-0.02)], [X(0.345), Y(-0.008)], [X(0.325), Y(-0.022)]], true); bone(blade, 0.95);
  const A = (x1: number, y1: number, x2: number, y2: number, r: number) => bone(limb(X(x1), Y(y1), L * r, X(x2), Y(y2), L * r * 0.8));
  A(0.345, -0.012, 0.325, 0.016, 0.009); A(0.322, 0.02, 0.298, 0.036, 0.006); A(0.33, 0.024, 0.31, 0.044, 0.005);
  for (let fgr = 0; fgr < 4; fgr++) for (let j = 0; j < 4 - (fgr === 3 ? 1 : 0); j++) { const bx = 0.292 - j * 0.017 - fgr * 0.003, by = 0.04 + fgr * 0.008 + j * 0.004; A(bx, by, bx - 0.012, by + 0.003, 0.003); }
}

function whale(S: Stage) {
  const b = spot(S, 'p-whale', 'line', 1, 0);
  if (!seen(S, b)) return;
  const { c, W, t } = S, p = smooth(reach(S, 'line', 1.0, 0.5));
  if (p <= 0.01) return;
  const L = Math.min(W * (S.phone ? 0.96 : 0.84), 1240), x0 = (W - L) / 2, gy = b.h * 0.72;
  c.save(); c.translate(0, Math.round(b.y));
  const lit = clamp01(0.62 + light(S, W * 0.5, b.y + gy - L * 0.05) * 0.5) * p;
  c.globalAlpha = lit;
  /* painted once: the rise of silt it lies on, the glow of the mat, which is the town's own light, and the bones */
  cache(c, 'sea-whale', `${W}x${Math.round(b.h)}`, [Math.max(0, x0 - L * 0.07), gy - L * 0.16, Math.min(W, L * 1.14), L * 0.16 + b.h * 0.3], (k) => {
    k.fillStyle = lin(k, 0, gy - 4, 0, gy + b.h * 0.3, [[0, col('110,124,130', 0.4)], [1, col('110,124,130', 0)]]);
    k.beginPath(); k.moveTo(x0 - L * 0.06, gy + b.h * 0.3); k.quadraticCurveTo(x0 + L * 0.1, gy - 4, x0 + L * 0.5, gy - 6); k.quadraticCurveTo(x0 + L * 0.9, gy - 4, x0 + L * 1.06, gy + b.h * 0.3); k.fill();
    k.save(); k.translate(x0 + L * 0.45, gy); k.scale(1, 0.24); glow(k, 0, 0, L * 0.56, '150,230,214', 0.26); k.restore();
    skeleton(k, x0, gy, L);
  });
  c.globalAlpha = p;
  const X = (v: number) => x0 + v * L, Y = (v: number) => gy + v * L;
  /* mussels in the lee of the ribs */
  for (let i = 0; i < (S.phone ? 9 : 16); i++) { const mx = X(0.3 + hash(i * 3.3) * 0.34), my = Y(0.006 + hash(i * 5.1) * 0.014), r = L * 0.006; c.fillStyle = 'rgba(20,16,26,.95)'; c.beginPath(); c.ellipse(mx, my, r * 1.6, r, hash(i) * 2, 0, TAU); c.fill(); c.strokeStyle = col('190,170,220', 0.6); c.lineWidth = 0.8; c.beginPath(); c.ellipse(mx, my, r * 1.6, r, hash(i) * 2, 3.4, 5.6); c.stroke(); }
  /* the bone-eating worms: red plumes on the bones, moving with the water */
  c.lineCap = 'round';
  const nw = S.phone ? 40 : 90;
  for (let i = 0; i < nw; i++) {
    const wx = 0.03 + hash(i * 1.9) * 0.86, onSkull = wx < 0.29, wy = onSkull ? lerp(-0.012, -0.105, clamp01(wx / 0.27)) * (0.5 + 0.5 * hash(i * 4.1)) : backY(wx) * (hash(i * 2.7) < 0.5 ? 1.5 : 0.4) - 0.006;
    const px = X(wx), py = Y(wy), h = L * (0.006 + 0.008 * hash(i * 6.3)), sw = Math.sin(t * 1.3 + i) * 0.4;
    c.strokeStyle = col('255,70,60', 0.85); c.lineWidth = 1;
    c.beginPath(); for (let j = -1; j <= 1; j++) { c.moveTo(px, py); c.quadraticCurveTo(px + j * h * 0.3, py - h * 0.6, px + (j * 0.7 + sw) * h, py - h * 1.2); } c.stroke();
  }
  /* hagfish through the ribs */
  for (let k = 0; k < 3; k++) {
    c.strokeStyle = col('224,168,176', 0.85); c.lineWidth = Math.max(2.5, L * 0.0055); c.beginPath();
    for (let j = 0; j <= 24; j++) { const f = j / 24, hx = X(0.33 + k * 0.1 + f * 0.13), hy = Y(-0.012 - k * 0.006 + Math.sin(f * 7 + t * 1.5 + k * 2) * 0.012 * (0.4 + f) - f * 0.02 * (k - 1)); if (j) c.lineTo(hx, hy); else c.moveTo(hx, hy); }
    c.stroke();
  }
  /* squat lobsters walking the spine: a small shield, two long claws held out */
  for (let k = 0; k < (S.phone ? 3 : 6); k++) {
    const f = ((hash(k * 3.7) + t * 0.004 * (k % 2 ? 1 : -1)) % 1 + 1) % 1, wx = 0.34 + f * 0.56, px = X(wx), py = Y(backY(wx) - 0.028 * Math.max(0.2, 1 - f)), s = L * 0.008, dir = k % 2 ? 1 : -1;
    c.fillStyle = col('255,196,160', 0.95); c.beginPath(); c.ellipse(px, py, s, s * 0.7, 0, 0, TAU); c.fill();
    c.strokeStyle = col('255,196,160', 0.9); c.lineWidth = 1.1; c.beginPath();
    for (const sd of [-1, 1]) { c.moveTo(px + dir * s * 0.6, py + sd * s * 0.3); c.lineTo(px + dir * s * 2.6, py + sd * s * (0.9 + 0.3 * Math.sin(t * 2 + k))); }
    for (let j = 0; j < 3; j++) { c.moveTo(px - dir * j * s * 0.4, py); c.lineTo(px - dir * j * s * 0.4 + s * 0.5, py + s * 1.2); }
    c.stroke();
  }
  /* a rattail going over: the big head, the body drawn out to a whip */
  const rx = ((t * 0.012 + 0.2) % 1.3) - 0.15, rL = L * 0.16;
  c.save(); c.translate(X(1 - rx), Y(-0.2 - 0.02 * Math.sin(t * 0.4))); c.globalAlpha = p * 0.7;
  const at = spine(rL, (s) => 0.05 * s * s * Math.sin(t * 2 - s * 4));
  const rat = hull(at, [[0, 0], [0.05, -0.07], [0.16, -0.095], [0.34, -0.07], [0.6, -0.035], [1, -0.004]], [[0.02, 0.03], [0.1, 0.07], [0.22, 0.075], [0.4, 0.05], [0.7, 0.02], [1, 0.004]]);
  c.fillStyle = lin(c, 0, -rL * 0.1, 0, rL * 0.08, [[0, col('30,44,60', 0.95)], [1, col('110,140,170', 0.8)]]); c.fill(rat); c.strokeStyle = col('170,200,226', 0.6); c.lineWidth = 1; c.stroke(rat);
  c.fillStyle = col('210,230,244', 0.9); c.beginPath(); c.arc(...at(0.09, -0.03), rL * 0.03, 0, TAU); c.fill(); c.fillStyle = '#000'; c.beginPath(); c.arc(...at(0.09, -0.03), rL * 0.017, 0, TAU); c.fill();
  c.restore();
  c.restore();
}

/* ---- Odysseus at the pit ------------------------------------------------ */

function shade(c: CanvasRenderingContext2D, x: number, y: number, h: number, lean: number, a: number, far: number) {
  /* a head, shoulders, and a body that never reaches the ground */
  const rgb = far > 0.5 ? '120,160,190' : '190,210,226';
  c.save(); c.translate(x, y); c.rotate(lean);
  const p = curve([[0, -h], [h * 0.07, -h * 0.93], [h * 0.06, -h * 0.82], [h * 0.17, -h * 0.74], [h * 0.15, -h * 0.4], [h * 0.07, 0], [-h * 0.07, 0], [-h * 0.15, -h * 0.4], [-h * 0.17, -h * 0.74], [-h * 0.06, -h * 0.82], [-h * 0.07, -h * 0.93]], true, 0.15);
  c.fillStyle = lin(c, 0, -h, 0, 0, [[0, col(rgb, 0.5 * a)], [0.45, col(rgb, 0.22 * a)], [1, col(rgb, 0)]]); c.fill(p);
  c.strokeStyle = lin(c, 0, -h, 0, -h * 0.2, [[0, col(rgb, 0.7 * a)], [1, col(rgb, 0)]]); c.lineWidth = 1; c.stroke(p);
  c.restore();
}

/** The shades, standing round the pit at the origin. They are painted once: the dead do not fidget. */
function crowd(c: CanvasRenderingContext2D, u: number, wide: number, n: number) {
  for (let i = n - 1; i >= 0; i--) {
    const far = hash(i * 2.1), side = hash(i * 5.7) * 2 - 1;
    const x = side * wide * (0.2 + 0.8 * hash(i * 9.3)), y = -u * (0.06 + far * 1.0);
    if (Math.abs(x) < u * 4 && far < 0.45) continue;
    shade(c, x, y, u * lerp(1.9, 1.15, far), (-x / wide) * 0.16 + (hash(i * 4.3) - 0.5) * 0.06, lerp(1, 0.5, far), far);
  }
}

function pit(S: Stage, cx: number, gy: number, u: number, a: number, p: number) {
  const { c, t } = S, U = (v: number) => v * u;
  c.save(); c.translate(cx, gy); c.globalAlpha = a;
  /* the ground, the fire of the offering behind him, the trench and what is in it */
  c.fillStyle = lin(c, 0, -U(0.2), 0, U(1.4), [[0, col('90,100,110', 0.3)], [1, col('90,100,110', 0)]]); c.beginPath(); c.ellipse(0, U(0.3), U(5.4), U(1.1), 0, 0, TAU); c.fill();
  glow(c, U(3.6), -U(0.5), U(2.6), '255,150,60', 0.22);
  flame(c, U(3.65), -U(0.02), U(0.8), S.still ? 0 : t, { a: 0.9, halo: 1.6, seed: 3 });
  const hole = new Path2D(); hole.ellipse(0, U(0.22), U(1.55), U(0.36), 0, 0, TAU);
  c.fillStyle = 'rgb(3,2,4)'; c.fill(hole);
  c.save(); c.clip(hole);
  c.fillStyle = lin(c, 0, U(0.1), 0, U(0.6), [[0, 'rgba(60,4,8,.95)'], [1, 'rgba(150,14,20,.95)']]); c.beginPath(); c.ellipse(0, U(0.36), U(1.5), U(0.27), 0, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(255,120,110,.5)'; c.lineWidth = 1; for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(U(-0.9 + 0.1 * Math.sin(t * 0.6 + i)), U(0.4), U(0.2 + i * 0.16) * (1 + 0.2 * Math.sin(t + i)), U(0.04 + i * 0.03), 0, 0, TAU); c.stroke(); }
  c.restore();
  c.strokeStyle = col('170,180,190', 0.6); c.lineWidth = 1.2; c.beginPath(); c.ellipse(0, U(0.22), U(1.55), U(0.36), 0, Math.PI, TAU); c.stroke();
  /* the turned earth along the far lip */
  c.fillStyle = col('70,78,86', 0.8); for (let i = 0; i < 9; i++) { c.beginPath(); c.ellipse(U(-1.3 + i * 0.33), U(-0.14 - 0.05 * hash(i)), U(0.24), U(0.09 + 0.05 * hash(i * 3)), 0, 0, TAU); c.fill(); }

  /* his mother: a shade, veiled, kneeling at the lip. She bends to the blood, then lifts her head */
  const lift = smooth(seg(p, 0.5, 0.78)), speak = smooth(seg(p, 0.82, 1));
  const M = (v0: number, v1: number) => lerp(v0, v1, lift);
  const sh: Pt = [M(-2.15, -2.75), M(-0.78, -1.36)], hd: Pt = [M(-1.58, -2.6), M(-0.4, -1.8)];
  const el: Pt = [M(-1.9, -2.35), M(-0.3, -0.9)], ha: Pt = [M(-1.56, -1.9), M(0.0, -1.14)];
  const fa = M(1.1, 0.05), fx = Math.cos(fa), fy = Math.sin(fa);
  const mum: Path2D[] = [];
  const add = (q: Path2D) => mum.push(q);
  add(limb(U(-2.95), U(-0.34), U(0.24), U(-2.05), U(-0.16), U(0.15)));
  add(limb(U(-2.05), U(-0.1), U(0.12), U(-3.3), U(-0.07), U(0.08)));
  add(limb(U(-2.95), U(-0.4), U(0.25), U(sh[0]), U(sh[1]), U(0.2)));
  add(limb(U(sh[0]), U(sh[1]), U(0.1), U(el[0]), U(el[1]), U(0.075)));
  add(limb(U(el[0]), U(el[1]), U(0.075), U(ha[0]), U(ha[1]), U(0.055)));
  const face = new Path2D(); face.ellipse(U(hd[0]), U(hd[1]), U(0.17), U(0.2), fa, 0, TAU); add(face);
  add(limb(U(hd[0] + fx * 0.12), U(hd[1] + fy * 0.12), U(0.05), U(hd[0] + fx * 0.21 - fy * 0.02), U(hd[1] + fy * 0.21 + fx * 0.02), U(0.028)));
  /* the veil: over the head and down the back to the ground behind her */
  add(curve([[U(hd[0] + fx * 0.06 + fy * 0.2), U(hd[1] + fy * 0.06 - fx * 0.24)], [U(hd[0] - fx * 0.14 + fy * 0.2), U(hd[1] - fy * 0.14 - fx * 0.22)], [U(hd[0] - fx * 0.3), U(hd[1] - fy * 0.3)], [U(sh[0] - 0.26), U(sh[1] - 0.02)], [U(-3.25), U(-0.62)], [U(-3.62), U(0.02)], [U(-2.9), U(0.04)], [U(-2.8), U(-0.4)], [U(sh[0] + 0.05), U(sh[1] + 0.2)], [U(hd[0] - fx * 0.04 - fy * 0.14), U(hd[1] - fy * 0.04 + fx * 0.16)]], true, 0.15));
  c.strokeStyle = col('226,238,250', 0.85); c.lineWidth = 2; c.lineJoin = 'round'; for (const q of mum) c.stroke(q);
  c.fillStyle = lin(c, 0, U(-1.9), 0, U(0.05), [[0, 'rgb(128,146,166)'], [0.6, 'rgb(62,78,96)'], [1, 'rgb(14,22,30)']]); for (const q of mum) c.fill(q);
  /* the folds of the veil */
  c.strokeStyle = col('236,244,252', 0.5); c.lineWidth = 1; c.beginPath();
  c.moveTo(U(hd[0] - fx * 0.22), U(hd[1] - fy * 0.22 + 0.06)); c.quadraticCurveTo(U(sh[0] - 0.2), U(sh[1] + 0.4), U(-3.3), U(-0.05));
  c.moveTo(U(sh[0] - 0.05), U(sh[1] + 0.3)); c.quadraticCurveTo(U(-2.85), U(-0.5), U(-3.0), U(0));
  c.stroke();
  /* her eye, once she looks up; blood on her mouth; then her words going over to him */
  c.fillStyle = col('255,255,255', 0.95 * lift); c.beginPath(); c.ellipse(U(hd[0] + fx * 0.09 + fy * 0.05), U(hd[1] + fy * 0.09 - fx * 0.05), U(0.045), U(0.02), fa, 0, TAU); c.fill();
  c.fillStyle = col('210,30,36', 0.95 * smooth(seg(p, 0.3, 0.5))); c.beginPath(); c.arc(U(hd[0] + fx * 0.15 - fy * 0.09), U(hd[1] + fy * 0.15 + fx * 0.09), U(0.04), 0, TAU); c.fill();
  for (let i = 0; i < 4; i++) {
    const q = S.still ? (i + 0.5) / 4 : (t * 0.25 + i / 4) % 1, xx = U(hd[0] + 0.45 + q * 3.2);
    c.strokeStyle = col('226,238,250', 0.75 * speak * (1 - q)); c.lineWidth = 1.3; c.beginPath(); c.ellipse(xx, U(hd[1] + 0.1 + q * 0.1), U(0.08 + q * 0.2), U(0.16 + q * 0.5), 0, -1, 1); c.stroke();
  }

  /* Odysseus: alive, so solid and warm. On one knee, the sword out over the pit, the felt cap */
  const man: Path2D[] = [];
  const Lm = (x1: number, y1: number, r1: number, x2: number, y2: number, r2: number) => man.push(limb(U(x1), U(y1), U(r1), U(x2), U(y2), U(r2)));
  Lm(2.85, -0.75, 0.2, 2.3, -0.06, 0.13); Lm(2.3, -0.04, 0.12, 3.25, -0.02, 0.08);
  Lm(2.75, -0.75, 0.2, 2.0, -0.82, 0.14); Lm(2.0, -0.82, 0.13, 1.92, -0.06, 0.09); Lm(1.92, -0.02, 0.08, 1.62, 0.0, 0.06);
  man.push(curve([[U(2.45), U(-1.66)], [U(2.72), U(-1.72)], [U(3.0), U(-1.5)], [U(3.2), U(-0.9)], [U(3.1), U(-0.55)], [U(2.6), U(-0.6)], [U(2.42), U(-1.0)]], true));
  Lm(2.52, -1.55, 0.13, 2.05, -1.3, 0.1); Lm(2.05, -1.3, 0.1, 1.6, -1.12, 0.075);
  Lm(2.56, -1.7, 0.09, 2.5, -1.85, 0.085);
  const head = new Path2D(); head.ellipse(U(2.44), U(-2.02), U(0.2), U(0.23), 0.1, 0, TAU); man.push(head);
  man.push(poly([[U(2.26), U(-1.98)], [U(2.2), U(-1.86)], [U(2.26), U(-1.84)], [U(2.24), U(-1.72)], [U(2.36), U(-1.7)], [U(2.44), U(-1.82)]]));
  man.push(curve([[U(2.24), U(-2.1)], [U(2.36), U(-2.42)], [U(2.5), U(-2.5)], [U(2.62), U(-2.36)], [U(2.66), U(-2.08)], [U(2.45), U(-2.16)]], true));
  c.strokeStyle = col(DAWN, 0.85); c.lineWidth = 2.2; c.lineJoin = 'round'; for (const q of man) c.stroke(q);
  c.fillStyle = 'rgb(10,10,14)'; for (const q of man) c.fill(q);
  c.strokeStyle = col('236,244,250', 0.95); c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(U(1.58), U(-1.12)); c.lineTo(U(0.5), U(-0.78)); c.stroke();
  c.strokeStyle = col(DAWN, 0.9); c.lineWidth = 2.4; c.beginPath(); c.moveTo(U(1.62), U(-1.26)); c.lineTo(U(1.54), U(-0.98)); c.stroke();
  c.restore();
}

function pitScene(S: Stage) {
  const p = reach(S, 'pit', 0.95, 0.3), a = smooth(seg(p, 0, 0.3));
  if (a <= 0.01) return;
  const b = spot(S, 'p-pit', 'pit', 1, 0);
  if (!seen(S, b)) return;
  const u = Math.min(b.w / 10.5, b.h / 4.3, 124), cx = b.x + b.w * 0.5, gy = b.y + b.h * 0.8;
  const wide = Math.max(b.w * 0.5, u * 5), { c } = S;
  c.save(); c.translate(Math.round(cx), Math.round(gy)); c.globalAlpha = a;
  cache(c, 'sea-shades', `${Math.round(u)}|${Math.round(wide)}`, [-wide - u * 0.5, -u * 3.1, wide * 2 + u, u * 3.2], (k) => crowd(k, u, wide, S.phone ? 30 : 84));
  c.restore();
  pit(S, cx, gy, u, a, p);
}

export const abyss: Part = {
  setup() {
    mark('plain', 'Four thousand meters down'); plate('p-plain');
    mark('line', 'So does a family line'); plate('p-whale');
    mark('pit', 'She drinks. Then she knows him'); plate('p-pit');
  },
  front(S) { plain(S); whale(S); pitScene(S); },
};
