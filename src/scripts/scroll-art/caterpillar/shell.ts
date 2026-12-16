// @ts-nocheck
/**
 * What Acts III and IV share: the shell, its pinholes, where the six discs
 * sit inside it, and the wing's scale map (The Discs colours it; Emergence
 * folds it, opens it and flies it).
 *
 * Coordinates here are in units of R, about the shell's centre, y down.
 */
import { ctx, P, S, TAU, clamp, lerp, hash, mulberry, lum, al, rgba, hexMix, bloom, unbloom } from './core';
import { DISCS } from './acts12';

/* ---------- the shell (build spec, "Shared shape: the shell") ---------- */
/** Half-width at s (0 at the silk, 1 at the foot), in px for a given R and scale k. */
export const shellW = (s, R, k) => 0.34 * R * k * Math.pow(Math.sin(Math.PI * Math.pow(clamp(s, 0, 1), 0.72)), 0.85) * (1 - 0.25 * s);
/** The outline as the current path, top at (cx, top), height 1.5Rk; sq(s), if given, multiplies the half-width. */
export function shellPath(cx, top, R, k, sq, n = 56) {
  const Hs = 1.5 * R * k;
  ctx.beginPath();
  for (let i = 0; i <= n; i++) { const s = i / n, w = shellW(s, R, k) * (sq ? sq(s) : 1); i ? ctx.lineTo(cx + w, top + s * Hs) : ctx.moveTo(cx + w, top + s * Hs); }
  for (let i = n; i >= 0; i--) { const s = i / n, w = shellW(s, R, k) * (sq ? sq(s) : 1); ctx.lineTo(cx - w, top + s * Hs); }
  ctx.closePath();
}
/** Is the point (x, y), in R units about the centre of a k = 1 shell, inside it (inset by `m`)? */
export function inShell(x, y, m = 0) {
  const s = (y + 0.75) / 1.5;
  if (s <= 0.01 || s >= 0.99) return false;
  return Math.abs(x) < shellW(s, 1, 1) - m;
}
/** The eighteen pinholes, nine a side at s = 0.16 + 0.075j: [x, y, inward normal angle] in R units for a k = 1 shell. */
export const PINHOLES = (() => {
  const out = [];
  for (const side of [-1, 1]) for (let j = 0; j < 9; j++) {
    const s = 0.16 + 0.075 * j, e = 0.002, dw = (shellW(s + e, 1, 1) - shellW(s - e, 1, 1)) / (2 * e);
    const x = side * shellW(s, 1, 1), y = -0.75 + 1.5 * s;
    // tangent along the outline (side*dw, 1.5); the inward normal turns it toward the axis
    const tx = side * dw, ty = 1.5, nx = side > 0 ? -ty : ty, ny = side > 0 ? tx : -tx, ang = Math.atan2(ny, nx);
    out.push([x, y, ang]);
  }
  return out;
})();

/** The six discs of The Question, scaled by 0.6 into the k = 1 shell (and kept off its wall), in R units. */
export const DISC_AT = DISCS.map(([dx, dy]) => {
  const y = -dy * 0.6 * 0.78, s = (y + 0.75) / 1.5, wmax = shellW(s, 1, 1) - 0.075;
  return [clamp(dx * 0.6 * 0.78, -wmax, wmax), y];
});
export const DISC_R = 0.05;

/* ---------- the wing (The Discs, Emergence) ---------- */
/* One side's forewing and hindwing, in R units about the shell's centre (the body runs down x = 0). */
const K = 0.86;
const FORE = [[0.04, -0.28], [0.35, -0.62], [0.78, -0.66], [0.92, -0.5], [0.7, -0.1], [0.3, 0.02], [0.06, -0.05]].map(([x, y]) => [x * K, y * K]);
const HIND = [[0.05, -0.05], [0.35, 0.0], [0.62, 0.15], [0.66, 0.42], [0.45, 0.62], [0.2, 0.6], [0.05, 0.25]].map(([x, y]) => [x * K, y * K]);
export const WING_POLYS = [FORE, HIND];
export const WING_BASE = [[0.05 * K, -0.2 * K], [0.06 * K, -0.02 * K]];
/** The veins: from each wing's base to five points on its outer edge. */
export const VEINS = [
  [[0.35, -0.6], [0.62, -0.64], [0.86, -0.52], [0.78, -0.25], [0.55, -0.06]].map(([x, y]) => [x * K, y * K]),
  [[0.35, 0.02], [0.58, 0.17], [0.64, 0.4], [0.45, 0.58], [0.22, 0.56]].map(([x, y]) => [x * K, y * K]),
];
/* The blue patch: no pigment, colour from structure (The Discs 8). */
export const PATCH = [0.42 * K, 0.32 * K, 0.085];

/* Colours past gold: proposals in the spec. */
export const SAFFRON = '#f0962a', VERMILION = '#d9542b', VEIN = '#141210', MDOT = '#f3efe4';

function inPoly(x, y, poly) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
function segDist(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy, u = clamp(((px - ax) * dx + (py - ay) * dy) / l2, 0, 1);
  return [Math.hypot(px - ax - u * dx, py - ay - u * dy), u];
}
function edgeDist(x, y, poly) {
  let best = 1e9, along = 0, acc = 0;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [d, u] = segDist(x, y, a[0], a[1], b[0], b[1]);
    if (d < best) { best = d; along = acc + u * L; }
    acc += L;
  }
  return [best, along];
}

let MAP = null, MAP_MOBILE = null;
/**
 * The scale map: offset rows of scales over both sides' wings, 0.016R by
 * 0.022R, each row overlapping the one below by 35% (so the row pitch is
 * 65% of a scale's height), 2400 on a desktop and 1000 on a phone (the
 * scales grow to tile the same wing with fewer). Each scale knows its final
 * colour, its lightness Y (L*, scaled across the wing's colours) and its
 * distance d from its wing's base (both 0 to 1), whether it is warm
 * (passes through gold), saffron (the gold-hued ones Emergence brings up
 * first), or in the blue patch.
 */
export function wingMap() {
  if (MAP && MAP_MOBILE === S.mobile) return MAP;
  const target = S.mobile ? 1000 : 2400;
  // area of both wings, both sides, by sampling
  let area = 0; const rnd = mulberry(11);
  for (let i = 0; i < 20000; i++) { const x = rnd() * 0.85, y = -0.62 + rnd() * 1.2; if (inPoly(x, y, FORE) || inPoly(x, y, HIND)) area++; }
  area = (area / 20000) * 0.85 * 1.2 * 2;
  const f = Math.max(1, Math.sqrt(area / (0.016 * 0.022 * 0.65) / target));
  const sw = 0.016 * f, sh = 0.022 * f, pitch = sh * 0.65;
  const out = [];
  let row = 0;
  for (let y = 0.62; y > -0.62; y -= pitch, row++) {
    for (let x = (row % 2 ? sw / 2 : 0) + sw / 2; x < 0.85; x += sw) {
      for (const side of [-1, 1]) {
        const w = inPoly(x, y, FORE) ? 0 : inPoly(x, y, HIND) ? 1 : -1;
        if (w < 0) continue;
        out.push({ x: side * x, y, ax: x, side, wing: w });
      }
    }
  }
  let dmax = 0;
  for (const c of out) { const b = WING_BASE[c.wing]; c.d = Math.hypot(c.ax - b[0], c.y - b[1]); dmax = Math.max(dmax, c.d); }
  out.forEach((c, i) => {
    c.d /= dmax;
    const poly = WING_POLYS[c.wing], [ed, along] = edgeDist(c.ax, c.y, poly);
    let col, warm = false;
    const vein = VEINS[c.wing].some(([vx, vy]) => segDist(c.ax, c.y, WING_BASE[c.wing][0], WING_BASE[c.wing][1], vx, vy)[0] < 0.007 * f + 0.002);
    c.patch = c.wing === 1 && Math.hypot(c.ax - PATCH[0], c.y - PATCH[1]) < PATCH[2];
    if (ed < 0.05) col = ed > 0.012 && ed < 0.034 && ((along / 0.055) % 1) < 0.38 ? MDOT : VEIN;
    else if (vein || c.patch) col = VEIN;
    else if (c.wing === 0 && c.d > 0.3) { col = SAFFRON; warm = true; c.saffron = true; }
    else { col = VERMILION; warm = true; }
    c.col = col; c.warm = warm; c.Y = lightness(col);
    c.h = hash(i * 1.37 + 0.5);
  });
  // Y runs 0 to 1 across the wing's own colours, darkest vein to lightest dot
  let y0 = 1, y1 = 0;
  for (const c of out) { y0 = Math.min(y0, c.Y); y1 = Math.max(y1, c.Y); }
  for (const c of out) c.Y = (c.Y - y0) / Math.max(1e-6, y1 - y0);
  // the order they tile in: by distance from the base
  const byD = out.map((c, i) => i).sort((a, b) => out[a].d - out[b].d);
  byD.forEach((i, r) => (out[i].rank = r));
  MAP = { scales: out, sw, sh, f };
  MAP_MOBILE = S.mobile;
  return MAP;
}

/* ---------- colour ---------- */
const rgbOf = (hex) => { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
export const RGB = rgbOf;
export function mix3(a, b, u) { return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]; }
export const css = (c) => `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
/** Perceived lightness L* of a colour, 0 to 100, from its relative luminance. */
function lightness(hex) {
  const y = lum(hex);
  return (y > 0.008856 ? 116 * Math.cbrt(y) - 16 : 903.3 * y) / 100;
}

/** Desaturate toward the colour's own grey: sat 1 is the colour, 0 its luminance grey. */
export function sat(c, s) { const g = 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]; return [g + (c[0] - g) * s, g + (c[1] - g) * s, g + (c[2] - g) * s]; }

/** Thin film on the gyroid (The Discs 8): the patch's colour for a scale at (x, y) R units, clock t. */
const LAMBDA = [[420, rgbOf('#4b3fd6')], [468, rgbOf('#2f6fe8')], [500, rgbOf('#2fb7d6')]];
export function structural(x, y, t) {
  const X = (TAU * x) / 0.03, Y = (TAU * y) / 0.03, Z = 0.6 * Math.sin((TAU * t) / 7);
  const g = Math.sin(X) * Math.cos(Y) + Math.sin(Y) * Math.cos(Z) + Math.sin(Z) * Math.cos(X);
  const th = 0.35 * Math.sin((TAU * t) / 7), lam = 2 * 1.56 * 150 * Math.cos(th);
  let c;
  if (lam <= 420) c = LAMBDA[0][1];
  else if (lam >= 500) c = LAMBDA[2][1];
  else { const i = lam < 468 ? 0 : 1, a = LAMBDA[i], b = LAMBDA[i + 1]; c = mix3(a[1], b[1], (lam - a[0]) / (b[0] - a[0])); }
  const u = clamp((g + 0.2) / 0.4, 0, 1), br = u * u * (3 - 2 * u);
  return { c: mix3(rgbOf(VEIN), c, br), lam };
}

/** A gold dot: a GOLD_LIGHT core in a GOLD glow, breathing on the one gold pulse. Night blooms. */
export function goldDot(x, y, r, a, pu) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r * 4);
  g.addColorStop(0, rgba(P.GOLD, 0.55 * a * pu)); g.addColorStop(1, rgba(P.GOLD, 0));
  al(1); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 4, 0, TAU); ctx.fill();
  ctx.save(); bloom(14, P.GOLD); ctx.fillStyle = P.GOLD_LIGHT; al(a); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); unbloom(); ctx.restore();
}
export { hexMix, lerp };
