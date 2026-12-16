// @ts-nocheck
/**
 * Acts I and II, ported from the approved review page
 * (_incoming/handoff-2026-12-15-caterpillar/acts-1-2-reference.html) with
 * its math unchanged. What changed, per the build spec:
 *   - every hard-coded colour is a palette token (core.ts), so day mode
 *     swaps the ground and ink and keeps every shape;
 *   - The Wall gains the museum-lighthouse beside the monastery, which
 *     moves right by 0.6u to make room (lighthouse() below);
 *   - bloom (the crack's glow) is night only;
 *   - under reduced motion the shakes, impact flashes and knockback rest.
 * The hero, the act title cards, the caterpillar's body, the flow field,
 * the four externals, the monastery and the lighthouse are exported:
 * Acts III and IV draw them again.
 */
import {
  ctx, S, P, TAU, RM, clamp, lerp, ss, hash, mulberry, al, txt, line, dot, repeatText,
  rgba, hexMix, bloom, unbloom, pulse, LP,
} from './core';

/* ---------- caterpillar ---------- */
export function body(pts, th, a, legs) {
  const n = pts.length;
  for (let i = n - 1; i >= 0; i--) {
    const q = pts[i], r = th * (i === 0 ? 0.58 : 0.5) * (i > n - 3 ? 0.82 : 1);
    if (legs && i > 0 && i < n - 1 && i % 2 === 0) { ctx.strokeStyle = P.INK; ctx.lineWidth = 1.4; al(a * 0.8); line(q[0], q[1] + r * 0.8, q[0] - r * 0.25, q[1] + r * 1.5); }
    ctx.beginPath(); ctx.arc(q[0], q[1], r, 0, TAU); al(a); ctx.fillStyle = i === 0 ? P.HEAD : i % 2 ? P.INK : P.SLAB; ctx.fill();
    ctx.lineWidth = 1.4; ctx.strokeStyle = P.INK; al(a * 0.9); ctx.stroke();
  }
  if (n > 1) {
    const dx = pts[0][0] - pts[1][0], dy = pts[0][1] - pts[1][1], d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
    ctx.lineWidth = 1.4; ctx.strokeStyle = P.INK; al(a * 0.9);
    for (const s of [-1, 1]) { const ax = pts[0][0] + ux * th * 0.5 - uy * s * th * 0.25, ay = pts[0][1] + uy * th * 0.5 + ux * s * th * 0.25; line(ax, ay, ax + ux * th * 0.55 - uy * s * th * 0.3, ay + uy * th * 0.55 + ux * s * th * 0.3); }
  }
}

/* ---------- flow fields ---------- */
export function Flow(n) { this.p = []; this.th = []; for (let i = 0; i < n; i++) { const o = {}; this.spawn(o); o.age = Math.random() * o.life; this.p.push(o); } }
Flow.prototype.spawn = function (o) { const r = Math.sqrt(Math.random()) * 1.25, a = Math.random() * TAU; o.x = r * Math.cos(a); o.y = r * Math.sin(a); o.life = 2.5 + Math.random() * 4; o.age = 0; o.b = 0.35 + Math.random() * 0.65; };
Flow.prototype.step = function (dt, A, B) {
  for (const o of this.p) { const vx = A * o.x - B * o.y, vy = B * o.x + A * o.y; o.x += vx * dt; o.y += vy * dt; o.age += dt; const r2 = o.x * o.x + o.y * o.y; if (o.age > o.life || r2 < 0.0009 || r2 > 1.69) this.spawn(o); }
  for (let i = this.th.length - 1; i >= 0; i--) { const o = this.th[i]; const vx = A * o.x - B * o.y, vy = B * o.x + A * o.y; o.x += vx * dt; o.y += vy * dt; o.age += dt; o.tr.push(o.x, o.y); if (o.tr.length > 70) o.tr.splice(0, 2); const r2 = o.x * o.x + o.y * o.y; if (o.age > 11 || r2 < 0.0004 || r2 > 2.2) this.th.splice(i, 1); }
};
Flow.prototype.draw = function (cx, cy, Sc, A, B, a) {
  ctx.strokeStyle = P.INK; ctx.lineWidth = 1.3; ctx.lineCap = 'round'; const tau = 0.13;
  for (let k = 0; k < 3; k++) {
    ctx.beginPath();
    for (const o of this.p) {
      const f = Math.sin(Math.PI * o.age / o.life) * o.b; if (Math.min(2, Math.floor(f * 3)) !== k) continue;
      const vx = A * o.x - B * o.y, vy = B * o.x + A * o.y; const x = cx + o.x * Sc, y = cy + o.y * Sc; ctx.moveTo(x - vx * tau * Sc, y - vy * tau * Sc); ctx.lineTo(x, y);
    }
    al(a * (0.2 + k * 0.27)); ctx.stroke();
  }
  ctx.lineWidth = 2;
  for (const o of this.th) {
    const f = 1 - ss(8, 11, o.age); ctx.beginPath(); for (let i = 0; i < o.tr.length; i += 2) { const x = cx + o.tr[i] * Sc, y = cy + o.tr[i + 1] * Sc; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.strokeStyle = P.INK; al(a * 0.95 * f); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx + o.x * Sc, cy + o.y * Sc, 2.4, 0, TAU); ctx.fillStyle = P.WHITE; ctx.fill();
  }
};
Flow.prototype.drop = function (x, y) { for (let i = 0; i < 22; i++) { const a = Math.random() * TAU, r = Math.random() * 0.05; this.th.push({ x: x + r * Math.cos(a), y: y + r * Math.sin(a), age: 0, tr: [] }); } if (this.th.length > 160) this.th.splice(0, this.th.length - 160); };

export const FL = { a: null, b: null, last: null };
export function makeFlows() { const n = S.mobile ? 650 : 1300; FL.a = new Flow(n); FL.b = new Flow(n); }

/* ---------- I · Grayscale ---------- */
export const NAMES = [['vermilion', 28], ['ultramarine', 152], ['saffron', 208], ['viridian', 332], ['magenta', 64], ['cerulean', 244]];
/** Where color name i sits, with its drift, as built in Grayscale (The Discs brings them back). */
export function namePos(i, f, t) {
  const ang = NAMES[i][1] * Math.PI / 180, rr = f.R * (i < 4 ? 1.06 : 1.0);
  return [f.cx + Math.cos(ang) * rr * (S.mobile ? 0.9 : 1.12) + Math.sin(t * 0.4 + i) * 5, f.cy - Math.sin(ang) * rr + Math.sin(t * 0.53 + i * 2) * 4];
}
export function sceneGray(b, t, dt, f) {
  const A = lerp(-0.1, -1.0, ss(0.5, 5, b)), B = 1.1, Sc = f.R * 0.78;
  FL.a.step(dt, A, B); FL.a.draw(f.cx, f.cy, Sc, A, B, 1); FL.last = { flow: FL.a, cx: f.cx, cy: f.cy, S: Sc };
  ctx.beginPath(); ctx.arc(f.cx, f.cy, f.R * 0.035, 0, TAU); al(1); ctx.fillStyle = P.BG; ctx.fill(); ctx.strokeStyle = P.INK; ctx.lineWidth = 1.5; al(0.8); ctx.stroke();
  // the palette
  const pa = ss(0.4, 1, b), sw = S.mobile ? 11 : 14, py = f.cy - f.R * 1.1;
  al(pa * 0.9); ctx.fillStyle = P.INK; ctx.fillRect(f.cx - sw - 3, py - sw / 2, sw, sw); ctx.strokeStyle = P.INK; ctx.lineWidth = 1.5; ctx.strokeRect(f.cx + 3, py - sw / 2, sw, sw);
  txt('the palette', f.cx, py + sw + 6, pa * 0.6);
  // colors you can name and cannot see
  const na = ss(2.4, 3, b) * 0.85;
  if (na > 0) for (let i = 0; i < NAMES.length; i++) {
    const [x, y] = namePos(i, f, t);
    ctx.strokeStyle = P.INK; ctx.lineWidth = 1.4; al(na * 0.8); ctx.strokeRect(x - 4.5, y - 17, 9, 9); txt(NAMES[i][0], x, y, na * 0.8);
  }
  txt('stable spiral   λ = ' + A.toFixed(2) + ' ± ' + B.toFixed(2) + 'i', f.cx, f.cy + f.R * 1.1, 0.75);
  txt('every path ends in the same place', f.cx, f.cy + f.R * 1.1 + LP() * 1.7, ss(4.4, 5, b) * 0.75);
}

/* ---------- II · The Ought ---------- */
export const LAMPS = ["a parent's fear", 'a doctrine', 'a boss', 'the feed'];
/** One of the four lamps that project the room's walls, as built: k turns it a quarter at a time about (cx, cy). */
export function lampCone(cx, cy, k, s, d, la) {
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(k * Math.PI / 2);
  ctx.beginPath(); ctx.moveTo(0, -d); ctx.lineTo(-s, -s); ctx.lineTo(s, -s); ctx.closePath(); ctx.fillStyle = P.INK; al(la * 0.055); ctx.fill();
  ctx.strokeStyle = P.INK; ctx.lineWidth = 1.3; al(la * 0.3); line(0, -d, -s, -s); line(0, -d, s, -s); al(la * 0.1); for (let j = 1; j < 6; j++) line(0, -d, -s + j * s / 3, -s);
  ctx.beginPath(); ctx.arc(0, -d, 4.5, 0, TAU); ctx.fillStyle = P.INK; al(la); ctx.fill(); ctx.beginPath(); ctx.arc(0, -d, 9, 0, TAU); al(la * 0.5); ctx.stroke();
  ctx.restore();
}
export function sceneOught(b, t, dt, f) {
  const Rm = f.R * 0.9, s = lerp(0.86, 0.5, ss(0.5, 4, b)) * Rm, d = 1.14 * Rm, la = ss(2.3, 3, b), tell = ss(3.4, 4, b), px = Math.max(9, Rm * 0.075);
  for (let k = 0; k < 4; k++) {
    if (la > 0) lampCone(f.cx, f.cy, k, s, d, la);
    ctx.save(); ctx.translate(f.cx, f.cy); ctx.rotate(k * Math.PI / 2);
    const fl = 0.6 + 0.22 * Math.sin(t * 3.1 + k * 1.7), wa = fl * (1 - 0.72 * tell * (0.5 + 0.5 * Math.sin(t * 1.7 + k * 2.1)));
    ctx.fillStyle = P.INK; ctx.save(); ctx.translate(0, -s - px * 0.7); al(wa); repeatText('OUGHT ', 2 * s + px, px); ctx.restore();
    ctx.strokeStyle = P.INK; ctx.lineWidth = 1.6; al(wa * 0.8); line(-s, -s, s, -s);
    ctx.restore();
  }
  if (la > 0) {
    const lo = d + LP() * 1.6; txt(LAMPS[0], f.cx, f.cy - lo, la * 0.75); txt(LAMPS[2], f.cx, f.cy + lo, la * 0.75);
    ctx.save(); ctx.translate(f.cx + lo, f.cy); ctx.rotate(Math.PI / 2); txt(LAMPS[1], 0, 0, la * 0.75); ctx.restore();
    ctx.save(); ctx.translate(f.cx - lo, f.cy); ctx.rotate(-Math.PI / 2); txt(LAMPS[3], 0, 0, la * 0.75); ctx.restore();
  }
  const path = (u) => [f.cx + 0.52 * s * Math.sin(0.5 * u), f.cy + 0.4 * s * Math.sin(0.83 * u + 1)], pts = [];
  for (let i = 0; i < 9; i++) pts.push(path(t * 0.9 - i * 0.17));
  body(pts, Rm * 0.055, 1);
  const oa = ss(4.4, 5, b);
  if (oa > 0) for (let i = 0; i < 4; i++) {
    const u = t * 0.45 + i * 1.9, x = f.cx + Rm * 1.05 * Math.sin(u * 0.7 + i), y = f.cy + Rm * 0.95 * Math.sin(u * 0.9 + i * 2.3);
    ctx.beginPath(); ctx.arc(x, y, 3.2, 0, TAU); ctx.fillStyle = P.INK; al(oa * 0.9); ctx.fill(); ctx.beginPath(); ctx.arc(x, y, 8, 0, TAU); ctx.strokeStyle = P.INK; ctx.lineWidth = 1.3; al(oa * 0.35); ctx.stroke();
  }
}

/* ---------- III · The Skin That Fit Once ---------- */
const LS = [0.38, 0.58, 0.85, 1.2, 1.7], ROM = ['I', 'II', 'III', 'IV', 'V'];
export function capsule(x, y, hl, r) { ctx.beginPath(); ctx.moveTo(x - hl + r, y - r); ctx.lineTo(x + hl - r, y - r); ctx.arc(x + hl - r, y, r, -Math.PI / 2, Math.PI / 2); ctx.lineTo(x - hl + r, y + r); ctx.arc(x - hl + r, y, r, Math.PI / 2, Math.PI * 1.5); ctx.closePath(); }
export function sceneSkin(b, t, dt, f) {
  const R = f.R, u = clamp((b - 0.3) / 4, 0, 0.99999) * 5, stuck = ss(4.4, 5, b); let k = Math.floor(u), q = u - k; if (stuck > 0) { k = 4; q = 1; }
  const shake = RM ? 0 : 1;
  const cy = f.cy + R * 0.14, L = LS[k] * R, Lb = L * lerp(0.7, 1, q), n = 10, sp = Lb / n, th = Lb * 0.118, sx = Math.sin(t * 31) * stuck * 1.3 * shake;
  const pts = []; for (let i = 0; i < n; i++) pts.push([f.cx + sx + Lb / 2 - sp * (i + 0.5), cy + Math.sin(i * 0.9 - t * 3) * th * 0.2 * (1 - 0.75 * q)]);
  // shed skins
  let x = f.cx - R * 0.98; const yy = f.cy - R * 0.56;
  for (let j = 0; j < k; j++) {
    const l = LS[j] * R * 0.42, r = l * 0.085 + 2; ctx.setLineDash([4, 4]); ctx.strokeStyle = P.INK; ctx.lineWidth = 1.4; al(0.38); capsule(x + l / 2 + r, yy, l / 2 + r, r); ctx.stroke(); ctx.setLineDash([]);
    al(0.5); line(x + r + l * 0.25, yy - r, x + r + l * 0.8, yy - r - 3); txt(ROM[j], x + l / 2 + r, yy + r + LP() * 1.2, 0.5); x += l + r * 2 + R * 0.07;
  }
  if (k > 0) txt('shed', f.cx - R * 0.98, yy - R * 0.13, 0.5, 'left');
  // current skin
  const rs = L * 0.078, hl = L / 2 + rs * 0.55;
  ctx.strokeStyle = P.INK; ctx.lineWidth = 1.8; al(0.85); capsule(f.cx + sx, cy, hl, rs); ctx.stroke();
  const m = Math.floor(ss(0.5, 1, q) * 12 + stuck * 12); ctx.lineWidth = 1.5;
  for (let i = 0; i < m; i++) { const fr = hash(i + k * 31), top = i % 2 === 0, xx = f.cx + sx - hl + rs + fr * (2 * hl - 2 * rs), y0 = cy + (top ? -rs : rs), j = Math.sin(t * 9 + i) * 1.5 * (0.3 + stuck) * shake; al(0.75); line(xx + j, y0 - 5, xx - j * 0.5, y0 + 5); }
  if (k > 0 && q < 0.14 && stuck === 0) { const e = q / 0.14; ctx.beginPath(); ctx.ellipse(f.cx, cy, hl * (1 + e * 0.6), rs * (1 + e * 2.2), 0, 0, TAU); ctx.lineWidth = 2; al((1 - e) * 0.9); ctx.stroke(); }
  body(pts, th, 1, true);
  const y1 = f.cy + R * 0.62, lh = LP() * 1.75;
  txt('instar ' + ROM[k] + ' of V', f.cx, y1, 0.8);
  txt('mass × ' + Math.round(Math.pow(2000, clamp((b - 0.3) / 4, 0, 1))).toLocaleString('en-US'), f.cx, y1 + lh, 0.8);
  const ha = ss(3.5, 4, b);
  txt(stuck > 0.5 ? 'skin fixed · body still growing' : 'status quo hormone: high', f.cx, y1 + lh * 2, ha * 0.8);
}

/* ---------- IV · The Wall ---------- */
const CRACK = (function () {
  const rnd = mulberry(77), segs = []; let max = 0;
  function grow(x, y, ang, len, depth, d) {
    let l = 0;
    while (l < len) {
      const st = 0.045; ang += (rnd() - 0.5) * 0.95; if (depth === 0) ang = lerp(ang, ang > 0 ? Math.PI / 2 : -Math.PI / 2, 0.35);
      const nx = x + Math.cos(ang) * st * (depth ? 1 : 0.55), ny = y + Math.sin(ang) * st; segs.push([x, y, nx, ny, d + l, d + l + st]); x = nx; y = ny; l += st; if (d + l > max) max = d + l;
      if (depth < 2 && rnd() < 0.2) grow(x, y, (rnd() < 0.75 ? 0 : Math.PI) + (rnd() - 0.5) * 1.3, len * 0.32, depth + 1, d + l);
    }
  }
  grow(0, 0, -Math.PI / 2, 0.62, 0, 0); grow(0, 0, Math.PI / 2, 0.62, 0, 0); for (const s of segs) { s[4] /= max; s[5] /= max; } return segs;
})();
export const WS = { phase: 0, hits: 0 };
function wallHit(m, G) {
  const k = Math.floor(hash(m * 3.1 + 7) * 4) % 4, src = G.sy[k], sg = src[1] < G.hy ? -1 : 1;
  const P1 = [G.hx, G.hy], C = [(src[0] + G.hx) / 2 + G.th * 2, (src[1] + G.hy) / 2 + sg * G.th * (0.5 + 1.2 * hash(m * 9.1))];
  const dx = -1, dy = -sg * 0.5, d = Math.hypot(dx, dy);
  return { k, src, C, P1, dir: [dx / d, dy / d], letter: 'OUGHT'[m % 5] };
}
export function monastery(x, y, u) {
  ctx.beginPath(); ctx.rect(x - u * 1.1, y - u * 0.2, u * 2.2, u * 1.1); ctx.moveTo(x - u * 1.25, y - u * 0.2); ctx.lineTo(x, y - u * 1.0); ctx.lineTo(x + u * 1.25, y - u * 0.2);
  for (let k = -1; k <= 1; k++) { const c = x + k * u * 0.62; ctx.moveTo(c - u * 0.2, y + u * 0.9); ctx.lineTo(c - u * 0.2, y + u * 0.35); ctx.arc(c, y + u * 0.35, u * 0.2, Math.PI, 0); ctx.lineTo(c + u * 0.2, y + u * 0.9); }
  ctx.moveTo(x - u * 0.22, y - u * 0.86); ctx.lineTo(x - u * 0.22, y - u * 1.45); ctx.arc(x, y - u * 1.45, u * 0.22, Math.PI, 0); ctx.lineTo(x + u * 0.22, y - u * 0.86); ctx.stroke();
}
/** The four externals: a microphone, a steeple (plain finial, no cross), a table with chairs, a Venus symbol. */
export function icon(j, x, y, u) {
  ctx.beginPath();
  if (j === 0) {
    const w = u * 0.45; ctx.moveTo(x - w, y - u * 0.45); ctx.arc(x, y - u * 0.45, w, Math.PI, 0); ctx.lineTo(x + w, y); ctx.arc(x, y, w, 0, Math.PI); ctx.closePath();
    ctx.moveTo(x + w * 1.7, y); ctx.arc(x, y, w * 1.7, 0, Math.PI); ctx.moveTo(x, y + w * 1.7); ctx.lineTo(x, y + u * 1.15); ctx.moveTo(x - w * 1.2, y + u * 1.15); ctx.lineTo(x + w * 1.2, y + u * 1.15);
  } else if (j === 1) {
    ctx.moveTo(x, y - u * 1.55); ctx.lineTo(x, y - u * 1.25); ctx.moveTo(x, y - u * 1.3); ctx.lineTo(x + u * 0.5, y - u * 0.1); ctx.lineTo(x - u * 0.5, y - u * 0.1); ctx.closePath();
    ctx.rect(x - u * 0.42, y - u * 0.1, u * 0.84, u * 1.1); ctx.moveTo(x - u * 0.15, y + u * 1.0); ctx.lineTo(x - u * 0.15, y + u * 0.55); ctx.arc(x, y + u * 0.55, u * 0.15, Math.PI, 0); ctx.lineTo(x + u * 0.15, y + u * 1.0);
    ctx.moveTo(x - u * 0.9, y + u * 1.0); ctx.lineTo(x + u * 0.9, y + u * 1.0);
  } else if (j === 2) {
    ctx.moveTo(x - u * 0.75, y - u * 0.3); ctx.lineTo(x + u * 0.75, y - u * 0.3); ctx.moveTo(x - u * 0.5, y - u * 0.3); ctx.lineTo(x - u * 0.5, y + u * 0.7); ctx.moveTo(x + u * 0.5, y - u * 0.3); ctx.lineTo(x + u * 0.5, y + u * 0.7);
    for (const d of [-1, 1]) { const cx2 = x + d * u * 1.6; ctx.moveTo(cx2, y - u * 0.95); ctx.lineTo(cx2, y + u * 0.7); ctx.moveTo(cx2, y + u * 0.05); ctx.lineTo(cx2 - d * u * 0.55, y + u * 0.05); ctx.lineTo(cx2 - d * u * 0.55, y + u * 0.7); }
  } else { ctx.moveTo(x + u * 0.55, y - u * 0.45); ctx.arc(x, y - u * 0.45, u * 0.55, 0, TAU); ctx.moveTo(x, y + u * 0.1); ctx.lineTo(x, y + u * 1.1); ctx.moveTo(x - u * 0.4, y + u * 0.65); ctx.lineTo(x + u * 0.4, y + u * 0.65); }
  ctx.stroke();
}
function bez(g, s) { const v = 1 - s; return [v * v * g.src[0] + 2 * v * s * g.C[0] + s * s * g.P1[0], v * v * g.src[1] + 2 * v * s * g.C[1] + s * s * g.P1[1]]; }

/* ---------- the museum-lighthouse (build spec, "The Wall ending") ---------- */
/* The glyph in units of u from its foot, y up, drawn bottom to top in this order. */
const LH = (() => {
  const arc = (cx, cy, r, a0, a1, n) => { const o = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; o.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } return o; };
  const parts = [
    [[-0.6, 0], [0.6, 0], [0.6, 0.45], [-0.6, 0.45], [-0.6, 0]], // the plinth: the museum
    [[-0.36, 0], [-0.36, 0.45]], [[0.36, 0], [0.36, 0.45]], // its two columns
    [[-0.14, 0], [-0.14, 0.2], ...arc(0, 0.2, 0.14, Math.PI, 0, 10), [0.14, 0]], // the arched doorway, top at 0.34
    [[-0.42, 0.45], [-0.26, 2.3]], [[0.42, 0.45], [0.26, 2.3]], // the tower
    [[-0.42, 2.3], [0.42, 2.3]], // the gallery
    [[-0.24, 2.3], [0.24, 2.3], [0.24, 2.8], [-0.24, 2.8], [-0.24, 2.3]], // the lantern room: the window
    [[-0.3, 2.8], [0.3, 2.8], [0, 3.2], [-0.3, 2.8]], // the cap
  ];
  let total = 0;
  const out = parts.map((pts) => { let len = 0; for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); total += len; return { pts, len }; });
  return { parts: out, total };
})();
/**
 * The lighthouse at foot (x, y0), unit u. win: the window's fill (0 to 1);
 * lamp: the beams; theta: the beam's angle, in radians, from `dir` (the
 * direction it holds when theta is 0); gold: off in The Wall (warm white),
 * set from The Spin on. o.R sizes the beams (1.6R long); o.reveal draws the
 * outline in from the bottom (dash offset); o.glow is the soft warm ground
 * glow; o.a is the glyph's alpha. Returns the lamp's centre.
 */
export function lighthouse(x, y0, u, win, lamp, theta, gold, o) {
  const a = o.a == null ? 1 : o.a, reveal = o.reveal == null ? 1 : o.reveal, t = o.t || 0, dir = o.dir || 0;
  const X = (p) => x + p[0] * u, Y = (p) => y0 - p[1] * u, Lx = x, Ly = y0 - 2.55 * u;
  // the ground glow
  if (o.glow > 0) {
    const g = ctx.createRadialGradient(x, y0, 0, x, y0, 3 * u); g.addColorStop(0, rgba(P.WARM, 0.18 * o.glow)); g.addColorStop(1, rgba(P.WARM, 0));
    al(1); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y0, 3 * u, 0, TAU); ctx.fill();
  }
  // the beams, crossing whatever is behind them
  if (lamp > 0.001) {
    const c = gold ? P.GOLD : P.WARM, a0 = (gold ? 0.24 : 0.26) * lamp, len = 1.6 * o.R;
    for (let w = 0; w < 2; w++) {
      const ang = dir + theta + w * Math.PI, ex = Lx + Math.cos(ang) * len, ey = Ly + Math.sin(ang) * len;
      const g = ctx.createLinearGradient(Lx, Ly, ex, ey); g.addColorStop(0, rgba(c, a0 * (w ? 0.5 : 1))); g.addColorStop(1, rgba(c, 0));
      ctx.beginPath(); ctx.moveTo(Lx, Ly); ctx.lineTo(Lx + Math.cos(ang - 0.09) * len, Ly + Math.sin(ang - 0.09) * len); ctx.lineTo(Lx + Math.cos(ang + 0.09) * len, Ly + Math.sin(ang + 0.09) * len); ctx.closePath();
      al(1); ctx.fillStyle = g; ctx.fill();
    }
  }
  // the window
  if (win > 0) {
    const c = gold ? P.GOLD : P.WARM;
    ctx.save(); bloom(14, c); ctx.fillStyle = c; al(win * pulse(t) * a); ctx.fillRect(x - 0.24 * u, y0 - 2.8 * u, 0.48 * u, 0.5 * u); unbloom(); ctx.restore();
  }
  // the outline, bottom to top
  ctx.strokeStyle = P.INK; ctx.lineWidth = 1.6; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; al(a * 0.95);
  let budget = reveal * LH.total;
  for (const p of LH.parts) {
    if (budget <= 0) break;
    ctx.beginPath(); p.pts.forEach((q, i) => (i ? ctx.lineTo(X(q), Y(q)) : ctx.moveTo(X(q), Y(q))));
    if (budget < p.len) ctx.setLineDash([budget * u, p.len * u + 4]);
    ctx.stroke(); ctx.setLineDash([]); budget -= p.len;
  }
  ctx.lineJoin = 'miter';
  return [Lx, Ly];
}
/** The lamp's sweep: 0.6 rad out and back every 9 seconds. */
export const sweep = (t) => 0.6 * Math.sin((TAU * t) / 9);

export function sceneWall(b, t, dt, f) {
  const hm = ss(8.6, 9.4, b), mg = ss(10.6, 11.4, b) * (1 - ss(13.4, 14, b)), mon = ss(14.6, 15.4, b), qt = ss(15.2, 16.2, b), brk = ss(17.3, 18, b), nz = ss(6.6, 7.4, b);
  const lh = ss(15.8, 16.5, b), win = ss(16.2, 16.8, b), lamp = ss(16.5, 17.2, b);
  const shake = RM ? 0 : 1;
  ctx.save(); ctx.translate(Math.sin(t * 37) * brk * 2.2 * shake, Math.sin(t * 29) * brk * 1.4 * shake);
  if (b < 3) WS.hits = 0;
  const R = f.R, cl = ss(0.5, 17.2, b), a = lerp(0.95, 0.44, cl) * R, bb = lerp(0.7, 0.27, cl) * R, wx = f.cx + a, left = f.cx - a, top = f.cy - bb, bot = f.cy + bb;
  const pr = ss(0.6, 3, b), c = ss(16.6, 18, b), door = ss(16.5, 17.2, b), dh = Math.min(R * 0.2, bb * 0.75), lr = ss(16.8, 18, b), px = Math.max(9, R * 0.06);
  // the monastery and the lighthouse: where they stand, and where the lamp points
  const mx = left + a * 0.4, my = f.cy, mu = Math.min(px * 1.2, bb * 0.3), mx2 = mx + 0.6 * mu, lx = mx - 1.55 * mu, ly0 = my + 1.15 * mu;
  const theta = 0.6 * (1 - brk) * Math.sin((TAU * t) / 9), lampDir = Math.atan2(f.cy - (ly0 - 2.55 * mu), wx - lx);
  // the room
  ctx.strokeStyle = P.INK; ctx.lineWidth = 2; al(0.65); ctx.beginPath(); ctx.moveTo(wx, top); ctx.lineTo(left, top); ctx.lineTo(left, bot); ctx.lineTo(wx, bot); ctx.stroke();
  // oughts on the walls it is not heading for
  ctx.fillStyle = P.INK; const oa = 0.3 + 0.08 * Math.sin(t * 2.3);
  ctx.save(); ctx.translate(f.cx, top - px * 0.85); al(oa); repeatText('OUGHT ', 2 * a, px); ctx.restore();
  ctx.save(); ctx.translate(f.cx, bot + px * 0.85); al(oa); repeatText('OUGHT ', 2 * a, px); ctx.restore();
  ctx.save(); ctx.translate(left - px * 0.85, f.cy); ctx.rotate(-Math.PI / 2); al(oa); repeatText('OUGHT ', 2 * bb, px); ctx.restore();
  // the wall it is heading for
  ctx.save(); ctx.translate(wx + px * 0.85, f.cy); ctx.rotate(Math.PI / 2); al(0.6 + 0.15 * Math.sin(t * 3)); repeatText('OUGHT ', 2 * bb, px); ctx.restore();
  ctx.strokeStyle = P.INK; ctx.lineWidth = 2.2; al(0.9); line(wx, top, wx, bot);
  if (door > 0) { ctx.setLineDash([3, 5]); ctx.lineWidth = 1.4; al(0.7 * door); ctx.strokeRect(wx - px * 0.5, f.cy - dh, px * 2.4, 2 * dh); ctx.setLineDash([]); }
  // the spot on the right: the signal it keeps homing on
  ctx.save(); ctx.beginPath(); ctx.rect(left, top, 2 * a, 2 * bb); ctx.clip(); ctx.lineWidth = 1.5; ctx.strokeStyle = P.INK;
  for (let i = 0; i < 6; i++) { const fr = (t * 0.33 + i / 6) % 1; ctx.beginPath(); ctx.arc(wx, f.cy, fr * Math.min(R * 0.8, a * 1.6) + 2, Math.PI * 0.5, Math.PI * 1.5); al((1 - fr) * pr * 0.55); ctx.stroke(); }
  if (hm > 0) for (let h = 2; h <= 3; h++) for (let i = 0; i < 6; i++) { const fr = (t * 0.33 * h + i / 6) % 1; ctx.beginPath(); ctx.arc(wx, f.cy, fr * Math.min(R * 0.8, a * 1.6) / h * 1.4 + 2, Math.PI * 0.5, Math.PI * 1.5); ctx.lineWidth = 1.2; al((1 - fr) * hm * 0.5 / (h - 1)); ctx.stroke(); }
  ctx.restore();
  {
    const r0 = 3.5 + 1.5 * Math.sin(t * 4) + hm * (2 + 1.5 * Math.sin(t * 8)) + 2 * lamp * Math.pow(Math.max(0, Math.cos(theta)), 8);
    if (hm > 0) { const g = ctx.createRadialGradient(wx, f.cy, 0, wx, f.cy, r0 * 5); g.addColorStop(0, rgba(P.WHITE, 0.35 * hm)); g.addColorStop(1, rgba(P.WHITE, 0)); al(1); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(wx, f.cy, r0 * 5, 0, TAU); ctx.fill(); }
    ctx.beginPath(); ctx.arc(wx, f.cy, r0, 0, TAU); ctx.fillStyle = P.WHITE; al(0.4 + 0.6 * pr); ctx.fill();
  }
  // light past the wall
  if (lr > 0) { ctx.lineWidth = 1.4; ctx.strokeStyle = P.INK; for (let i = 0; i < 9; i++) { const an = (i - 4) * 0.2, len = R * (0.28 + 0.25 * hash(i)) * lr; al(0.16 + 0.1 * Math.sin(t * 1.3 + i)); line(wx + px * 1.7, f.cy + an * R * 0.12, wx + px * 1.7 + Math.cos(an) * len, f.cy + an * R * 0.12 + Math.sin(an) * len); } }
  // crack
  if (c > 0) {
    const Sc = Math.max(bb * 1.45, R * 0.4); ctx.save(); bloom(14 * c, P.WHITE); ctx.strokeStyle = P.WHITE; ctx.lineWidth = 1.9; ctx.lineCap = 'round'; al(0.95); ctx.beginPath();
    for (const s of CRACK) { if (s[4] >= c) continue; const e = s[5] <= c ? 1 : (c - s[4]) / (s[5] - s[4]); ctx.moveTo(wx + s[0] * Sc, f.cy + s[1] * Sc); ctx.lineTo(wx + lerp(s[0], s[2], e) * Sc, f.cy + lerp(s[1], s[3], e) * Sc); }
    ctx.stroke(); unbloom(); ctx.restore();
  }
  if (brk > 0) { const rr = R * (0.2 + 0.6 * brk) * (0.93 + 0.07 * Math.sin(t * 9)), g = ctx.createRadialGradient(wx, f.cy, 0, wx, f.cy, rr); g.addColorStop(0, rgba(P.WHITE, 0.75 * brk)); g.addColorStop(0.35, rgba(P.WHITE, 0.22 * brk)); g.addColorStop(1, rgba(P.WHITE, 0)); al(1); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(wx, f.cy, rr, 0, TAU); ctx.fill(); }
  // hits from outside the other walls
  const th = R * 0.075, n = 10, sp = th * lerp(0.92, 0.62, pr), hx = wx - th * 0.72 - th * lerp(0.4, 0.22, hm) * (0.5 - 0.5 * Math.sin(t * lerp(2.4, 3.6, hm))), hy = f.cy;
  const SY = [[left - px * 3.2, top - px * 3.2], [f.cx, top - px * 4.2], [f.cx, bot + px * 4], [left - px * 3.2, bot + px * 3.2]];
  const G = { left, wx, top, bot, px, hx, hy, th, sy: SY }, ha = ss(3.2, 4, b) * (1 - 0.9 * qt), sv = ss(3.2, 4, b) * (1 - 0.62 * qt), Pd = lerp(2.8, 1.45, ss(3.5, 15, b)), IMP = 0.42;
  const before = WS.phase; WS.phase += dt / Pd;
  if (Math.floor(before - IMP) !== Math.floor(WS.phase - IMP) && ha > 0.3) WS.hits++;
  const N = Math.floor(WS.phase), u = WS.phase - N;
  const m = u >= IMP ? N : N - 1, tau = u >= IMP ? (u - IMP) * Pd : (u + 1 - IMP) * Pd, gm = wallHit(m, G), K = RM ? 0 : th * 2.6 * ha;
  const kick = (x) => (x <= 0 ? 0 : K * lerp(1, 0.8, hm) * Math.exp(-lerp(2.2, 4.4, hm) * x) * Math.sin(lerp(4.4, 8.2, hm) * x));
  // the shard in flight
  if (ha > 0.02 && u < IMP) {
    const g = wallHit(N, G), s = u / IMP;
    if (s < 0.25 && !RM) { ctx.beginPath(); ctx.arc(g.src[0], g.src[1], 4 + s * 60, 0, TAU); ctx.strokeStyle = P.INK; ctx.lineWidth = 1.3; al(ha * (1 - s / 0.25) * 0.7); ctx.stroke(); }
    for (let k = 6; k >= 1; k--) { const q = bez(g, Math.max(0, s - k * 0.035)); ctx.beginPath(); ctx.arc(q[0], q[1], 2.2 - k * 0.25, 0, TAU); ctx.fillStyle = P.INK; al(ha * (0.55 - k * 0.07)); ctx.fill(); }
    const q = bez(g, s); txt(g.letter, q[0], q[1], ha, 'center', Math.round(px * 1.7));
  }
  // impact
  if (tau < 0.5 && m >= 0 && !RM) { ctx.beginPath(); ctx.arc(gm.P1[0], gm.P1[1], th * (0.6 + tau * 4.5), 0, TAU); ctx.strokeStyle = P.WHITE; ctx.lineWidth = 2; al(ha * (1 - tau / 0.5)); ctx.stroke(); }
  // the one pushing: knocked back, always turning toward the spot
  const pts = [], own = [];
  for (let i = 0; i < n; i++) {
    const k = kick(tau - i * 0.045); let x = hx - sp * i + gm.dir[0] * k, y = hy + Math.sin(i - t * 2.4) * th * 0.14 + gm.dir[1] * k, ti = -1;
    if (mg > 0 && i > 0) {
      let bw = -1, bd = 1; SY.forEach((q, j) => { const d = Math.hypot(q[0] - x, q[1] - y), w = (0.55 + 0.45 * Math.sin(t * 0.9 + j * 1.6)) / (d + 1); if (w > bw) { bw = w; bd = d; ti = j; } });
      const q = SY[ti], d = bd || 1, amt = Math.min(d * 0.5, mg * th * 2.1 * Math.pow(i / (n - 1), 0.8) * (0.8 + 0.2 * Math.sin(t * 1.6 + i * 0.5))); x += (q[0] - x) / d * amt; y += (q[1] - y) / d * amt;
    }
    pts.push([x, y]); own.push(ti);
  }
  if (mg > 0) {
    ctx.save(); ctx.setLineDash([3, 6]); ctx.lineDashOffset = -t * 24; ctx.strokeStyle = P.INK; ctx.lineWidth = 1.2;
    for (let i = 3; i < n; i++) { const q = SY[own[i]]; if (!q) continue; const p0 = pts[i], qx = (p0[0] + q[0]) / 2 + (q[1] - p0[1]) * 0.25, qy = (p0[1] + q[1]) / 2 - (q[0] - p0[0]) * 0.25; ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.quadraticCurveTo(qx, qy, q[0], q[1]); al(mg * 0.4); ctx.stroke(); }
    ctx.restore();
  }
  if (sv > 0.02) {
    const gN = wallHit(N, G);
    SY.forEach((q, j) => {
      const fire = u < IMP && gN.k === j ? 1 - u / IMP : 0, pu = 0.75 + 0.25 * Math.sin(t * 2 + j * 1.7), r = px * (3.4 + 1.6 * mg + 2 * fire);
      const g = ctx.createRadialGradient(q[0], q[1], 0, q[0], q[1], r); g.addColorStop(0, rgba(P.WARM, (0.1 + 0.3 * mg * pu + 0.35 * fire) * ha)); g.addColorStop(1, rgba(P.WARM, 0)); al(1); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(q[0], q[1], r, 0, TAU); ctx.fill();
      ctx.strokeStyle = P.INK; ctx.lineWidth = 1.7; ctx.lineCap = 'round'; al(sv * (0.6 + 0.4 * Math.max(mg * pu, fire * ha))); icon(j, q[0], q[1], px * 1.25);
    });
  }
  // the noise the externals make
  {
    const na = nz * ha * 0.34;
    if (na > 0.01) {
      const fr = Math.floor(t * 14); ctx.strokeStyle = P.INK; ctx.lineWidth = 1;
      SY.forEach((q, j) => {
        for (let r = 0; r < 2; r++) {
          const tg = pts[2 + ((j * 2 + r * 3) % 7)], dx = tg[0] - q[0], dy = tg[1] - q[1], L = Math.hypot(dx, dy) || 1; ctx.beginPath(); ctx.moveTo(q[0], q[1]);
          for (let k = 1; k <= 9; k++) { const uu = k / 9, jit = (hash(fr * 1.3 + j * 17 + r * 5 + k * 3.7) - 0.5) * px * 2.4 * Math.sin(Math.PI * uu); ctx.lineTo(q[0] + dx * uu - dy / L * jit, q[1] + dy * uu + dx / L * jit); }
          al(na * (0.6 + 0.4 * hash(fr + j + r))); ctx.stroke();
        }
      });
    }
  }
  // the monastery: true north, quieting the externals (moved right 0.6u for the lighthouse)
  if (mon > 0) {
    for (let i = 0; i < 5; i++) { const fr = (t * 0.1 + i / 5) % 1; ctx.beginPath(); ctx.arc(mx2, my, mu * 2.2 + fr * R * 1.3, 0, TAU); ctx.strokeStyle = P.INK; ctx.lineWidth = 1.2; al(qt * (1 - fr) * 0.32); ctx.stroke(); }
    const g = ctx.createRadialGradient(mx2, my, 0, mx2, my, mu * 4); g.addColorStop(0, rgba(P.WARM, 0.22 * mon * (0.85 + 0.15 * Math.sin(t * 1.2)))); g.addColorStop(1, rgba(P.WARM, 0)); al(1); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(mx2, my, mu * 4, 0, TAU); ctx.fill();
    ctx.strokeStyle = P.INK; ctx.lineWidth = 1.6; ctx.lineCap = 'round'; al(mon * 0.95); monastery(mx2, my + mu * 0.25, mu);
    ctx.lineWidth = 1.2; al(mon * 0.5); ctx.beginPath(); ctx.arc(mx2, my, mu * 2.2, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(mx2 + mu * 2.2, my - mu * 0.32); ctx.lineTo(mx2 + mu * 2.9, my); ctx.lineTo(mx2 + mu * 2.2, my + mu * 0.32); ctx.closePath(); ctx.fillStyle = P.WHITE; al(mon); ctx.fill();
    txt('N', mx2 + mu * 2.6, my - mu * 1.0, mon * 0.9);
  }
  // the lighthouse: the light, warm white here, its lamp crossing the walls and holding on the spot as the wall gives
  if (lh > 0) lighthouse(lx, ly0, mu, win, lamp, theta, false, { R, dir: lampDir, reveal: lh, glow: lh, a: lh, t });
  if (hm > 0) {
    const x0 = pts[0][0] + th * 0.45, y0 = pts[0][1], L = wx - x0;
    if (L > 4) {
      ctx.strokeStyle = P.WHITE; ctx.lineWidth = 1.4; ctx.beginPath();
      for (let k = 0; k <= 40; k++) { const u2 = k / 40; let off = 0; for (let h = 1; h <= 3; h++) off += th * hm * (0.28 / h) * Math.sin(h * Math.PI * u2) * Math.cos(h * 6.2 * t); const yy = lerp(y0, f.cy, u2) + off; k ? ctx.lineTo(x0 + L * u2, yy) : ctx.moveTo(x0, yy); }
      al(hm * 0.7); ctx.stroke();
    }
  }
  body(pts, th, 1, true);
  const fl = tau < 0.22 && !RM ? (1 - tau / 0.22) * ha : 0;
  if (fl > 0) { ctx.strokeStyle = P.WHITE; ctx.lineWidth = 2.4; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(pts[i][0], pts[i][1], th * 0.62, 0, TAU); al(fl * (1 - i * 0.3)); ctx.stroke(); } }
  // damage carried
  const sc = Math.floor(ss(3.6, 15, b) * 24); ctx.lineCap = 'round';
  for (let j = 0; j < sc; j++) {
    const sg = 1 + Math.floor(hash(j * 2.3 + 1) * (n - 1)), q = pts[sg], an = hash(j * 4.1) * Math.PI, ox = (hash(j * 6.7) - 0.5) * th * 0.5, oy = (hash(j * 8.9) - 0.5) * th * 0.5, l = th * 0.22;
    ctx.strokeStyle = sg % 2 ? P.BG : P.INK; ctx.lineWidth = 1.8; al(0.9); line(q[0] + ox - Math.cos(an) * l, q[1] + oy - Math.sin(an) * l, q[0] + ox + Math.cos(an) * l, q[1] + oy + Math.sin(an) * l);
  }
  const y1 = Math.max(f.cy + R * 0.62, bot + px * (2.8 + 4.2 * Math.min(1, sv * 1.5))), lh2 = LP() * 1.75;
  txt('room: ' + (2 * a / R).toFixed(2) + ' × ' + (2 * bb / R).toFixed(2), f.cx, y1, 0.7);
  txt('hits taken: ' + WS.hits, f.cx, y1 + lh2, ss(3.2, 4, b) * 0.75);
  txt(brk > 0.5 ? 'the wall: giving' : door > 0.5 ? 'the door goes here' : qt > 0.5 ? 'externals: quiet · heading: true north' : (hm > 0.5 ? 'signal: harmonic · ' : '') + 'heading: the spot on the right', f.cx, y1 + lh2 * 2, ss(1, 2, b) * 0.8);
  ctx.restore();
}

/* ---------- V · The Signal ---------- */
export function sceneSignal(b, t, dt, f) {
  const R = f.R, gw = R * 1.02, gh = R * 0.62, cy = f.cy - R * 0.12, x0 = f.cx - gw, st = gw / 5;
  ctx.strokeStyle = P.INK; ctx.lineWidth = 1; al(0.09); for (let i = -5; i <= 5; i++) line(f.cx + i * st, cy - gh, f.cx + i * st, cy + gh); for (let j = -3; j <= 3; j++) line(x0, cy + j * gh / 3, x0 + 2 * gw, cy + j * gh / 3);
  ctx.lineWidth = 1.4; al(0.4); line(x0, cy, x0 + 2 * gw, cy); line(x0, cy - gh, x0, cy + gh);
  txt('1', x0 - 10, cy - gh * 0.9, 0.5); txt('0', x0 - 10, cy, 0.5); txt('−1', x0 - 12, cy + gh * 0.9, 0.5);
  const A = lerp(0.42, 0.86, ss(0, 1.5, b)), Br = lerp(1.1, -1.1, ss(2.1, 3.1, b)), yB = cy - Br * 0.9 * gh, om = 2.0, kk = TAU * 2.2 / (2 * gw);
  const wy = (x) => cy - A * 0.9 * gh * Math.sin(kk * (x - x0) - om * t);
  // what gets past the brake
  ctx.save(); ctx.beginPath(); ctx.rect(x0, cy - gh - 2, 2 * gw, Math.max(0, yB - (cy - gh - 2))); ctx.clip();
  ctx.beginPath(); ctx.moveTo(x0, yB); for (let x = x0; x <= x0 + 2 * gw; x += 2) ctx.lineTo(x, wy(x)); ctx.lineTo(x0 + 2 * gw, yB); ctx.closePath(); ctx.fillStyle = P.INK; al(0.88); ctx.fill(); ctx.restore();
  ctx.beginPath(); for (let x = x0; x <= x0 + 2 * gw; x += 2) { const y = wy(x); x === x0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.strokeStyle = P.INK; ctx.lineWidth = 2.2; al(0.95); ctx.stroke();
  const yBc = clamp(yB, cy - gh, cy + gh); ctx.setLineDash([7, 6]); ctx.lineWidth = 1.8; al(0.85 * (1 - ss(0.7, 1.0, -Br))); line(x0, yBc, x0 + 2 * gw, yBc); ctx.setLineDash([]);
  const ba = 1 - ss(0.7, 1.0, -Br); txt('the brake', x0 + 6, yBc - LP() * 0.95, 0.85 * ba, 'left'); txt('status quo hormone', x0 + 2 * gw - 6, yBc - LP() * 0.95, 0.6 * ba, 'right');
  const ratio = Br / A, thru = ratio >= 1 ? 0 : ratio <= -1 ? 100 : Math.round(Math.acos(ratio) / Math.PI * 100);
  // the address
  const ma = ss(3.5, 4, b);
  if (ma > 0) {
    const ph = (Math.PI / 2 + om * t) / kk, lam = TAU / kk; let mx = x0 + ((ph % lam) + lam) % lam; if (mx < x0 + gw * 0.5) mx += lam; if (mx > x0 + 2 * gw) mx -= lam; const my = wy(mx);
    ctx.lineWidth = 1.4; al(ma * 0.7); line(mx, my, mx, cy); ctx.beginPath(); ctx.arc(mx, my, 5, 0, TAU); ctx.fillStyle = P.BG; al(ma); ctx.fill(); ctx.strokeStyle = P.INK; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.arc(mx, my, 11 + 2 * Math.sin(t * 4), 0, TAU); ctx.lineWidth = 1.3; al(ma * 0.5); ctx.stroke();
    txt('(' + ((mx - x0) / gw - 1).toFixed(2) + ', ' + A.toFixed(2) + ')', mx, my - LP() * 2.1, ma * 0.9);
  }
  const y1 = cy + gh + LP() * 2.3, lh = LP() * 1.75;
  txt('y = A sin(kx − ωt)    A = ' + A.toFixed(2), f.cx, y1, 0.8);
  txt('signal through: ' + thru + '%', f.cx, y1 + lh, 0.8);
  txt('reads as: ' + (thru === 0 ? 'same again, larger' : thru < 100 ? 'something is ending' : 'the caterpillar is over'), f.cx, y1 + lh * 2, ss(1.5, 2, b) * 0.9);
}

/* ---------- VI · The Question ---------- */
export const DISCS = [[-0.58, 0.34], [0.52, 0.5], [0.64, -0.3], [-0.3, -0.62], [-0.72, -0.14], [0.08, 0.74]];
/**
 * One imaginal disc as built in The Question: three counter-turning arcs on
 * a ground-colored disc; `warm` (0 to 1) is the sixth disc's gold, glow and
 * stroke exactly as built (`pu` is its own breathing, as built).
 */
export function disc(x, y, r, i, t, a, warm, pu) {
  if (warm > 0) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r * 3.2); g.addColorStop(0, rgba(P.GOLD, 0.55 * warm * pu)); g.addColorStop(0.45, rgba(P.GOLD_DEEP, 0.2 * warm * pu)); g.addColorStop(1, rgba(P.GOLD_DEEP, 0));
    al(1); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 3.2, 0, TAU); ctx.fill();
  }
  ctx.beginPath(); ctx.arc(x, y, r * 1.15, 0, TAU); al(1); ctx.fillStyle = P.BG; ctx.fill();
  ctx.strokeStyle = warm > 0 ? hexMix(P.INK, P.GOLD_LIGHT, warm) : P.INK; ctx.lineWidth = 1.6;
  for (let j = 0; j < 3; j++) { const a0 = t * (j % 2 ? -0.22 : 0.22) + i + j * 1.3; ctx.beginPath(); ctx.arc(x, y, r * (1 - j * 0.32), a0, a0 + Math.PI * 1.45); al(a); ctx.stroke(); }
}
export function sceneQuestion(b, t, dt, f) {
  const A = lerp(-0.75, 0.5, ss(0.5, 5, b)), B = 1.1, Sc = f.R * 0.78, R = f.R;
  FL.b.step(dt, A, B); FL.b.draw(f.cx, f.cy, Sc, A, B, 1); FL.last = { flow: FL.b, cx: f.cx, cy: f.cy, S: Sc };
  const glow = ss(2.4, 3.2, b), warm = ss(3.5, 4.3, b), r = R * 0.058;
  for (let i = 0; i < DISCS.length; i++) {
    const x = f.cx + DISCS[i][0] * Sc, y = f.cy - DISCS[i][1] * Sc, pu = 0.75 + 0.25 * Math.sin(t * 1.3 + i * 1.9), a = 0.16 + 0.74 * glow * pu, last = i === DISCS.length - 1;
    disc(x, y, r, i, t, a, last ? warm : 0, pu);
    if (i === 1 && glow > 0.3) { ctx.strokeStyle = P.INK; ctx.lineWidth = 1.2; al(glow * 0.5); line(x + r * 1.2, y - r * 1.2, x + r * 2.2, y - r * 2.2); txt('imaginal disc', x + r * 2.4, y - r * 2.2 - LP() * 0.8, glow * 0.75, 'left'); }
  }
  const wk = ss(4.4, 7, b);
  if (wk > 0) {
    const path = (s) => { s = Math.max(0, s); const rr = (0.1 + 0.82 * s) * Sc, th = 0.8 + s * 5.2; return [f.cx + rr * Math.cos(th), f.cy + rr * Math.sin(th)]; }, pts = [];
    for (let i = 0; i < 9; i++) pts.push(path(wk - i * 0.017 + Math.sin(t * 2.2) * 0.004)); body(pts, R * 0.045, ss(4.4, 4.8, b));
  }
  const lab = A < -0.03 ? 'spiral sink' : A > 0.03 ? 'spiral source' : 'center';
  txt(lab + '   λ = ' + (A < 0 ? '−' : '') + Math.abs(A).toFixed(2) + ' ± ' + B.toFixed(2) + 'i', f.cx, f.cy + R * 1.1, 0.8);
  txt('tap the field to drop a thought', f.cx, f.cy + R * 1.1 + LP() * 1.7, ss(5.4, 6, b) * 0.75);
}

/* ---------- the hero and the act title cards ---------- */
/** The leaf edge the hero's caterpillar walks (Emergence's egg is laid on one like it). */
export const leafY = (x, y0, A) => y0 + A * Math.sin(x * 0.011);
export function sceneHero(b, t) {
  const { W, H } = S;
  const y0 = H * (S.mobile ? 0.84 : 0.8), A = S.mobile ? 10 : 16, fy = (x) => leafY(x, y0, A);
  ctx.strokeStyle = P.INK; ctx.lineWidth = 1.5; al(0.3); ctx.beginPath(); for (let x = 0; x <= W; x += 6) { x ? ctx.lineTo(x, fy(x)) : ctx.moveTo(x, fy(x)); } ctx.stroke();
  const th = S.mobile ? 13 : 18, hx = ((t * 26) % (W + 320)) - 160, pts = []; for (let i = 0; i < 10; i++) { const x = hx - i * th * 0.82; pts.push([x, fy(x) - th * 0.55 + Math.sin(i * 0.9 - t * 3) * th * 0.1]); }
  body(pts, th, 0.95, true);
}
/**
 * The act cards. I: two swatches, one filled, one hollow. II: a travelling
 * pulse. III: one silk thread from the top edge to a button at 28% height,
 * swinging 0.03 sin(2πt/3.8) rad. IV: the two swatches again, the hollow one
 * filled gold. Each sits over the same slow line.
 */
export function sceneAct(which, t) {
  const { W, H } = S;
  const y0 = H * 0.76; ctx.strokeStyle = P.INK; ctx.lineWidth = 1.6; al(0.5); ctx.beginPath();
  const xc = ((t * 90) % (W + 500)) - 250;
  for (let x = 0; x <= W; x += 4) { let y = y0 + 2.5 * Math.sin(x * 0.02 - t); if (which === 2) { const e = Math.exp(-Math.pow((x - xc) / 110, 2)); y = y0 + e * 46 * Math.sin((x - xc) * 0.07); } x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
  ctx.stroke();
  const s = S.mobile ? 16 : 22;
  if (which === 1 || which === 4) {
    al(0.9); ctx.fillStyle = P.INK; ctx.fillRect(W / 2 - s - 5, H * 0.28 - s, s, s); ctx.lineWidth = 1.6; ctx.strokeStyle = P.INK; ctx.strokeRect(W / 2 + 5, H * 0.28 - s, s, s);
    if (which === 4) { ctx.save(); bloom(14, P.GOLD); ctx.fillStyle = P.GOLD; al(0.9 * pulse(t)); ctx.fillRect(W / 2 + 5, H * 0.28 - s, s, s); unbloom(); ctx.restore(); }
  }
  if (which === 3) {
    const L = H * 0.28, ph = 0.03 * Math.sin((TAU * t) / 3.8), bx = W / 2 + Math.sin(ph) * L, by = Math.cos(ph) * L;
    ctx.strokeStyle = P.INK; ctx.lineWidth = 1.2; al(0.8); line(W / 2, 0, bx, by);
    ctx.fillStyle = P.INK; al(0.95); dot(bx, by, S.mobile ? 3 : 4);
  }
}
