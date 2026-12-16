// @ts-nocheck
/**
 * IX · The Breath (build spec, "IX · The Breath"). The broth fades to
 * alpha 0.03 and the breathing tubes are what is left: a Collatz tree from
 * each of the eighteen pinholes, built once (its layout never changes),
 * thickening with scroll and breathing on a 6-second sine, light running
 * inward on the inhale. A ring outside follows the breath, a counter counts
 * it, and a second, smaller shell falls into step.
 */
import { ctx, P, S, TAU, RM, clamp, lerp, ss, frac, al, txt, timer, LP } from './core';
import { shellPath, shellW, inShell, PINHOLES } from './shell';
import { brothInit, brothDraw, gutX, gutWidth } from './broth';

const BUCKETS = 28;
let TREE = null, TREE_MOBILE = null;
/**
 * For each n up to 1200 (500 on a phone), n mod 18 picks a pinhole; its
 * Collatz path from n down to 1 is drawn outward from the pinhole, from 1:
 * a halving step turns the heading +8.5 degrees, a 3n + 1 step -16, each
 * segment 0.011R, the first along the inward normal. Shared stretches of
 * path are drawn once. Segments outside the shell are left out (the trees
 * are clipped to it). Kept in R units, bucketed by depth into Path2Ds.
 */
function tree() {
  if (TREE && TREE_MOBILE === S.mobile) return TREE;
  const nMax = S.mobile ? 500 : 1200, seg = 0.011, hv = (8.5 * Math.PI) / 180, tv = (-16 * Math.PI) / 180;
  const raw = []; let maxD = 0;
  const nodes = PINHOLES.map(([x, y, a]) => new Map([[1, { x, y, h: a, d: 0 }]]));
  for (let n = 2; n <= nMax; n++) {
    const p = n % 18, map = nodes[p], seq = [n];
    let v = n; while (v !== 1) { v = v % 2 ? 3 * v + 1 : v / 2; seq.push(v); }
    for (let i = seq.length - 2; i >= 0; i--) {
      const val = seq[i]; if (map.has(val)) continue;
      // the turns are mirrored on the right-hand side, so both rows of trees branch inward alike
      const par = map.get(seq[i + 1]), h = par.h + (p < 9 ? 1 : -1) * (val % 2 === 0 && val / 2 === seq[i + 1] ? hv : tv);
      const node = { x: par.x + Math.cos(h) * seg, y: par.y + Math.sin(h) * seg, h, d: seq.length - 1 - i };
      map.set(val, node);
      if (inShell(par.x, par.y, -0.002) && inShell(node.x, node.y, 0.004)) { raw.push([par.x, par.y, node.x, node.y, node.d]); if (node.d > maxD) maxD = node.d; }
    }
  }
  const paths = Array.from({ length: BUCKETS }, () => new Path2D());
  for (const [x1, y1, x2, y2, d] of raw) { const k = Math.min(BUCKETS - 1, Math.floor((d / (maxD + 1)) * BUCKETS)); paths[k].moveTo(x1, y1); paths[k].lineTo(x2, y2); }
  TREE = { paths, maxD, count: raw.length }; TREE_MOBILE = S.mobile;
  return TREE;
}

const SH = { p2: 0, w2: 0, init: false };

export function sceneBreath(b, t, dt, f) {
  brothInit();
  const R = f.R, cx = f.cx, cy = f.cy, top = cy - 0.75 * R;
  const p1 = (TAU * t) / 6, br = 1 + 0.022 * Math.sin(p1);

  // what is left of the broth
  brothDraw(cx, cy, R, lerp(0.1, 0.03, ss(0, 1, b)));

  ctx.save(); ctx.translate(cx, cy); ctx.scale(br, br); ctx.translate(-cx, -cy);
  shellPath(cx, top, R, 1); ctx.strokeStyle = P.INK; ctx.lineWidth = 2.4; al(0.9); ctx.stroke();

  // 2: the trees grow inward; their layout is fixed, their width grows with scroll, their light breathes inward
  const vis = ss(1.1, 2.6, b), G = lerp(0.6, 1.25, ss(1, 5, b));
  if (vis > 0.001) {
    const T = tree();
    ctx.save(); ctx.translate(cx, cy); ctx.scale(R, R); ctx.lineCap = 'round'; ctx.strokeStyle = P.INK;
    for (let k = 0; k < BUCKETS; k++) {
      const dm = (k + 0.5) / BUCKETS; if (dm > vis) break;
      ctx.lineWidth = (0.6 + 2.2 * (1 - dm) * G) / R;
      al(0.55 * (0.6 + 0.4 * Math.sin(TAU * (t / 6 - dm))));
      ctx.stroke(T.paths[k]);
    }
    ctx.restore();
  }
  // 1: the eighteen pinholes
  const ph = ss(0.2, 1, b);
  if (ph > 0) { ctx.fillStyle = P.INK; al(ph); for (const [x, y] of PINHOLES) { ctx.beginPath(); ctx.arc(cx + x * R, cy + y * R, 2.5, 0, TAU); ctx.fill(); } }
  // 3: the gut narrows beside trees that grow
  const gA = ss(2.3, 2.7, b) * (1 - ss(3.6, 4, b));
  if (gA > 0.01) {
    const D = lerp(0.4, 1, clamp(b - 2.5, 0, 1)), w = gutWidth(D) / 2;
    ctx.strokeStyle = P.INK; ctx.lineWidth = 1.2; al(gA * 0.25);
    for (const sd of [-1, 1]) { ctx.beginPath(); for (let i = 0; i <= 40; i++) { const s = 0.06 + (0.88 * i) / 40, x = cx + (gutX(s, D) + sd * w) * R, y = cy + (-0.75 + 1.5 * s) * R; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
  }
  ctx.restore();

  // 5: a ring outside that opens and closes with the breath
  const rA = ss(4.4, 5, b);
  if (rA > 0.01) {
    ctx.strokeStyle = P.INK; ctx.lineWidth = 1.2; al(rA * 0.4); ctx.beginPath(); ctx.arc(cx, cy, R * (1 + 0.06 * Math.sin(p1)), 0, TAU); ctx.stroke();
    txt(Math.cos(p1) >= 0 ? 'in' : 'out', cx + R * 1.12, cy - R * 0.72, rA * 0.8, 'left');
  }

  // 7: a second, smaller shell breathing fast and shallow falls into step
  const tS = timer('breath:second', b >= 6.3, t), sA = ss(6.3, 6.8, b);
  const w1 = TAU / 6, w0 = TAU / 4.3;
  if (tS < 0) SH.init = false;
  if (sA > 0.01) {
    if (!SH.init) { SH.init = true; SH.w2 = RM ? w1 : w0; SH.p2 = RM ? p1 : p1 + 2.1; }
    if (!RM) { SH.w2 += (w1 - SH.w2) * Math.min(1, 0.15 * dt); SH.p2 += (SH.w2 + 0.6 * Math.sin(p1 - SH.p2)) * dt; }
    else SH.p2 = p1;
    const lock = clamp((w0 - SH.w2) / (w0 - w1), 0, 1), amp = lerp(0.008, 0.022, lock), k2 = 0.55, bx = cx + 0.66 * R, by = cy + 0.22 * R, s2 = 1 + amp * Math.sin(SH.p2);
    ctx.save(); ctx.translate(bx, by); ctx.scale(s2, s2); ctx.translate(-bx, -by);
    shellPath(bx, by - 0.75 * R * k2, R, k2); ctx.strokeStyle = P.INK; ctx.lineWidth = 1.8; al(sA * 0.9); ctx.stroke();
    ctx.fillStyle = P.INK; al(sA * 0.8);
    for (const [x, y] of PINHOLES) { ctx.beginPath(); ctx.arc(bx + x * R * k2, by + y * R * k2, 1.8, 0, TAU); ctx.fill(); }
    ctx.restore();
  }

  // readouts
  const y1 = cy + R * 0.98, lh = LP() * 1.75, rd = ss(2.6, 3, b) * (1 - ss(3.7, 4.1, b));
  txt('gut: narrowing', cx, y1, rd * 0.8);
  txt('tubes: larger · layout: same', cx, y1 + lh, rd * 0.8);
  const tIn = timer('breath:in', true, t);
  txt('breaths: ' + (RM ? Math.floor(t / 6) : Math.floor(tIn / 6)), cx, y1, ss(5.4, 5.8, b) * 0.8);
}
