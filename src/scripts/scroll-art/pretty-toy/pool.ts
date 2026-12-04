/**
 * The Pretty Toy: the pool. A bank with grasses at the right, a sky of a
 * few stars over the water and the same stars given back in it, a surface
 * line and the shimmer under it, so the plane reads as water. Below the
 * line the bank goes on down as soil, and the water has things drifting in
 * it: what the reader sees more of as the page sinks.
 */
import { TAU, clamp01, hash, line, memo, rpos, seg, stroke } from '../kit';
import { bankRise, groundY, mirrorY } from './scene';
import type { Scene } from './scene';

const WATER = '233,227,212', GREEN = '138,170,126', SOIL = '176,150,116';

export function drawPool(S: Scene) {
  const { c, W, H, t, wy } = S;
  const a = S.cap;
  const lit = 1 - S.depth * 0.6;

  /* the sky, and the sky in the water: each star has its twin below the line, drawn out long by the ripple */
  const nStar = S.tight ? 14 : 26;
  for (let i = 0; i < nStar; i++) {
    const sx = hash(i * 3.1) * W, up = (0.08 + hash(i * 5.7) * 0.9) * H * 0.6;
    const sy = wy - up;
    const tw = t ? 0.7 + 0.3 * Math.sin(t * (0.8 + hash(i) * 1.4) + i) : 1;
    const sa = (0.28 + hash(i * 9.3) * 0.4) * a * lit * tw;
    if (sy > 0) { c.beginPath(); c.arc(sx, sy, rpos(0.6 + hash(i * 2.2) * 0.8), 0, TAU); c.fillStyle = 'rgba(' + WATER + ',' + sa.toFixed(3) + ')'; c.fill(); }
    const my = mirrorY(S, sy);
    if (my < H && sx < S.bankX) {
      const wob = t ? Math.sin(t * 1.3 + i * 1.7) * (1 + S.ripple * 2.5) : 0;
      const len = 5 + S.ripple * 9;
      stroke(c, line().M(sx + wob, my - len / 2).Q(sx - wob, my, sx + wob * 0.6, my + len / 2), 1, { rgb: WATER, w: 0.9, a: sa * 0.55, glow: 0.4 });
    }
  }

  /* the surface: one bright line where the water meets the air, then shimmer falling away from it */
  stroke(c, line().M(0, wy).L(S.bankX, wy), 1, { rgb: WATER, w: 1, a: 0.3 * a * lit, glow: 1.4 });
  const rows = S.tight ? 7 : 10;
  for (let i = 0; i < rows; i++) {
    const k = (i + 1) / rows, y = wy + k * k * H * 0.3;
    if (y > H) break;
    const n = 4 + Math.round(hash(i * 4.4) * 3);
    for (let j = 0; j < n; j++) {
      const drift = t ? t * (5 + i * 2) * (j % 2 ? 1 : -1) : 0;
      const span = S.bankX + 80;
      const x0 = ((((hash(i * 7.3 + j * 2.9) * span + drift) % span) + span) % span) - 40;
      const len = (26 + hash(j * 3.3 + i) * 60) * (0.6 + k);
      if (x0 > S.bankX - 6) continue;
      stroke(c, line().M(x0, y).Q(x0 + len / 2, y + (j % 2 ? 1.5 : -1.5), Math.min(S.bankX - 4, x0 + len), y), 1, { rgb: WATER, w: 0.8, a: 0.2 * (1 - k * 0.75) * a * lit, glow: 0.3 });
    }
  }

  /* the bank: its shoulder above the water, and the same earth going down below it */
  const rise = bankRise(S);
  const top = line().M(S.bankX - 2, wy + 1);
  for (let x = S.bankX; x <= W + 8; x += 8) top.L(x, groundY(S, x));
  stroke(c, top, 1, { rgb: SOIL, w: 1.3, a: 0.6 * a, glow: 0.9 });
  const under = line().M(S.bankX - 2, wy + 1)
    .C(S.bankX - rise * 1.5, wy + H * 0.1, S.bankX - rise * 0.6, wy + H * 0.28, S.bankX - rise * 3.2, wy + H * 0.5)
    .Q(S.bankX - rise * 5, wy + H * 0.68, S.bankX - rise * 8, wy + H * 0.82);
  stroke(c, under, 1, { rgb: SOIL, w: 1, a: 0.3 * a, glow: 0.5 });
  /* strata in the soil: short level strokes, fainter with depth */
  for (let i = 0; i < 9; i++) {
    const y = wy + 14 + i * H * 0.06, x0 = S.bankX + hash(i * 6.1) * (W - S.bankX) * 0.5 - rise * i * 0.2;
    const len = 18 + hash(i * 2.7) * 46;
    stroke(c, line().M(x0, y).L(x0 + len, y + (hash(i) - 0.5) * 3), 1, { rgb: SOIL, w: 0.8, a: 0.2 * a * (1 - i / 11), glow: 0 });
  }

  /* grasses on the bank, and the reeds at its foot with their reflections */
  const blades = memo('toy-grass-' + (S.tight ? 't' : 'w'), () => {
    const list: { u: number; h: number; lean: number; s: number }[] = [];
    const n = S.tight ? 14 : 22;
    for (let i = 0; i < n; i++) list.push({ u: hash(i * 8.8), h: 0.5 + hash(i * 3.9) * 1.1, lean: (hash(i * 5.1) - 0.5) * 1.4, s: hash(i * 1.3) });
    return list;
  });
  const span = Math.max(40, W - S.bankX + 10);
  for (const b of blades) {
    const x = S.bankX + b.u * b.u * span - 4, y = groundY(S, x);
    if (Math.abs(x - S.bx) < S.r0 * 0.5) continue; /* leave the plant its ground */
    const h = rise * (1.1 + b.h * 1.5), wind = t ? Math.sin(t * 0.7 + b.s * 6) * 0.12 : 0;
    const tipX = x + (b.lean + wind) * h * 0.5, tipY = y - h;
    const blade = line().M(x, y).Q(x + b.lean * h * 0.1, y - h * 0.6, tipX, tipY);
    stroke(c, blade, 1, { rgb: GREEN, w: 1, a: (0.3 + b.s * 0.3) * a, glow: 0.4 });
    if (x < S.bankX + rise * 1.6) {
      const my = mirrorY(S, tipY), wob = t ? Math.sin(t * 1.1 + b.s * 9) * 2 : 0;
      stroke(c, line().M(x, wy + 1).Q(x + b.lean * h * 0.1 + wob, wy + (my - wy) * 0.6, tipX - wob, my), 1, { rgb: GREEN, w: 0.9, a: 0.14 * a * lit, glow: 0 });
    }
  }

  /* under the surface: slow motes rising through the water, more of them the deeper the page */
  const deep = seg(S.depth, 0.15, 0.7);
  if (deep > 0) {
    const n = S.tight ? 14 : 24;
    for (let i = 0; i < n; i++) {
      const u = hash(i * 4.9), rate = 0.012 + hash(i * 2.3) * 0.02;
      const v = (hash(i * 6.7) + (t ? t * rate : 0)) % 1;
      const x = u * S.bankX + (t ? Math.sin(t * 0.4 + i) * 6 : 0), y = H - v * (H - wy - 8);
      if (y < wy + 6) continue;
      c.beginPath(); c.arc(x, y, rpos(0.7 + hash(i) * 1.1), 0, TAU);
      c.fillStyle = 'rgba(' + WATER + ',' + clamp01(0.22 * deep * a * (0.4 + hash(i * 3) * 0.6)).toFixed(3) + ')'; c.fill();
    }
  }
}
