/**
 * The Only Sighted One: the chains. Links, not lines: each chain hangs in
 * a shallow curve from a shackle at the wrist to an iron pin driven into
 * the rock, the links alternating face-on and edge-on, and the ember in
 * his side picks a glint off whichever link it catches.
 */
import { TAU, clamp01, lerp, rpos, seg } from '../kit';
import { wrists } from './figure';
import { layer, rgba } from './scene';
import type { Scene } from './scene';

function chain(S: Scene, a: [number, number], b: [number, number], sag: number, a0: number, phase: number, tq: number) {
  const { c, u } = S;
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), link = Math.max(4.5, u * 0.095), n = Math.max(3, Math.round(len * (1 + sag * 0.3) / (link * 0.72)));
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 + len * sag;
  const at = (k: number): [number, number] => [(1 - k) * (1 - k) * a[0] + 2 * k * (1 - k) * mx + k * k * b[0], (1 - k) * (1 - k) * a[1] + 2 * k * (1 - k) * my + k * k * b[1]];
  const e = clamp01(S.P.ember), ox = S.fx - S.u * 0.14, oy = S.fy - S.u * 1.5;
  /* the glint walks slowly up the chain and back */
  const g = S.held ? 0.35 : 0.5 + 0.5 * Math.sin(tq * 0.7 + phase);
  c.lineWidth = Math.max(1.1, u * 0.022);
  for (let i = 0; i < n; i++) {
    const p = at((i + 0.5) / n), q = at((i + 0.9) / n), ang = Math.atan2(q[1] - p[1], q[0] - p[0]);
    const near = clamp01(1 - Math.hypot(p[0] - ox, p[1] - oy) / (u * 2.6));
    const glint = Math.max(0, 1 - Math.abs((i + 0.5) / n - g) * n * 0.5);
    const al = (a0 + 0.34 * e * near + 0.5 * glint * e) * S.cap;
    c.strokeStyle = rgba(lerp(150, 255, glint), lerp(156, 206, glint), lerp(176, 150, glint), al);
    c.beginPath();
    if (i % 2) { c.moveTo(p[0] - Math.cos(ang) * link * 0.42, p[1] - Math.sin(ang) * link * 0.42); c.lineTo(p[0] + Math.cos(ang) * link * 0.42, p[1] + Math.sin(ang) * link * 0.42); }
    else c.ellipse(p[0], p[1], rpos(link * 0.5), rpos(link * 0.28), ang, 0, TAU);
    c.stroke();
  }
}

/** An iron pin driven into the rock, with the ring the chain ends in. */
function pin(S: Scene, x: number, y: number, dir: number) {
  const { c, u } = S, a = (0.3 + 0.3 * S.d + 0.25 * clamp01(S.P.ember)) * S.cap;
  c.save(); c.translate(x, y); c.rotate(dir); c.scale(0.7, 0.7);
  /* only its head shows: the shank is in the rock */
  c.fillStyle = rgba(120, 126, 146, a);
  c.fillRect(-u * 0.09, -u * 0.11, u * 0.1, u * 0.22);
  c.strokeStyle = rgba(60, 64, 80, a); c.lineWidth = 1;
  c.beginPath(); c.moveTo(u * 0.01, -u * 0.16); c.lineTo(u * 0.08, -u * 0.26); c.moveTo(u * 0.01, u * 0.16); c.lineTo(u * 0.1, u * 0.24); c.stroke();
  c.strokeStyle = rgba(170, 176, 196, a); c.lineWidth = Math.max(1.1, u * 0.022);
  c.beginPath(); c.arc(-u * 0.14, 0, rpos(u * 0.07), 0, TAU); c.stroke();
  c.restore();
}

/** The glint moves slowly, so the chains are repainted a dozen times a second at most, and not at all while nothing changes. */
const STEP = 0.09;
export function drawChains(S: Scene) {
  const { fx, fy, u } = S, there = 1 - seg(S.P.end, 0.3, 0.8), tick = S.held ? 0 : Math.floor(S.t / STEP);
  layer(S, 'chains', `${tick}|${Math.round(clamp01(S.P.ember) * 30)}|${Math.round(S.d * 30)}|${Math.round(there * 20)}`, paint, [fx - 1.75 * u, fy - 2.95 * u, 3.2 * u, 3.3 * u]);
}

function paint(S: Scene) {
  const { c, u } = S, w = wrists(S), tq = Math.floor(S.t / STEP) * STEP;
  const there = 1 - seg(S.P.end, 0.3, 0.8);
  const base = 0.2 + 0.25 * S.d;
  pin(S, S.pinL[0], S.pinL[1], Math.PI); pin(S, S.pinR[0], S.pinR[1], 0);
  pin(S, S.fx + u * 0.62, S.fy - u * 0.02, Math.PI / 2);
  if (there > 0.01) {
    c.save(); c.globalAlpha = there;
    chain(S, [w.l[0] - u * 0.04, w.l[1]], [S.pinL[0] + u * 0.1, S.pinL[1]], 0.2, base, 0, tq);
    chain(S, [w.r[0] + u * 0.03, w.r[1]], [S.pinR[0] - u * 0.1, S.pinR[1]], 0.22, base, 2.1, tq);
    chain(S, w.ankle, [S.fx + u * 0.62, S.fy - u * 0.16], 0.3, base, 4, tq);
    /* the shackles */
    c.strokeStyle = rgba(176, 182, 202, (base + 0.3 * clamp01(S.P.ember)) * S.cap); c.lineWidth = Math.max(2, u * 0.05); c.lineCap = 'butt';
    c.beginPath(); c.moveTo(w.l[0] - u * 0.07, w.l[1] - u * 0.03); c.lineTo(w.l[0] + u * 0.05, w.l[1] + u * 0.06);
    c.moveTo(w.r[0] - u * 0.05, w.r[1] + u * 0.06); c.lineTo(w.r[0] + u * 0.07, w.r[1] - u * 0.02);
    c.moveTo(w.ankle[0] - u * 0.08, w.ankle[1] + u * 0.02); c.lineTo(w.ankle[0] + u * 0.08, w.ankle[1] + u * 0.03);
    c.stroke();
    c.restore();
  } else {
    /* the ledge empty: the chains hang slack from their pins */
    chain(S, [S.pinL[0] + u * 0.14, S.pinL[1]], [S.pinL[0] + u * 0.2, S.pinL[1] + u * 0.9], 0, base * 0.8, 0, tq);
    chain(S, [S.pinR[0] - u * 0.14, S.pinR[1]], [S.pinR[0] - u * 0.2, S.pinR[1] + u * 0.8], 0, base * 0.8, 2, tq);
  }
}
