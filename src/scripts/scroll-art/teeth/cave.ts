/**
 * Questions Wearing Teeth: the cave. The horizon closes as rock: a ceiling
 * and a floor of stalactites and stalagmites in two depths, wet where the
 * lamp reaches them, a drip that falls and rings on the floor, bats hanging
 * by their feet, rock on the far wall, and the pairs of eyes, each now with
 * the hint of a head around it.
 */
import { env } from './env';
import type { RGB } from './env';
import { TAU, bell, clamp, glow, hash, lerp, mix, rgb, ss } from './pen';

type C2 = CanvasRenderingContext2D;

/* ---------- the far wall ---------- */
let rock: HTMLCanvasElement | null = null;
function rockTile() {
  if (rock) return rock;
  const cv = document.createElement('canvas'), n = 384; cv.width = cv.height = n;
  const g = cv.getContext('2d'); if (!g) return null;
  /* beds of rock, broken by joints: every line wraps so the tile repeats */
  g.lineCap = 'round';
  for (let k = 0; k < 26; k++) {
    const y0 = (k / 26) * n + hash(k) * 8, dark = k % 3 !== 0;
    for (const off of [-n, 0, n]) {
      g.beginPath();
      for (let x = 0; x <= n; x += 8) { const yy = y0 + Math.sin((x / n) * TAU * (1 + (k % 3)) + k) * 7 + Math.sin((x / n) * TAU * 5 + k * 2) * 2.2 + off; if (x) g.lineTo(x, yy); else g.moveTo(x, yy); }
      g.strokeStyle = dark ? 'rgba(0,0,0,' + (0.2 + 0.22 * hash(k * 3)).toFixed(2) + ')' : 'rgba(255,214,170,' + (0.05 + 0.06 * hash(k * 5)).toFixed(2) + ')';
      g.lineWidth = dark ? 1 + 2.4 * hash(k * 7) : 1; g.stroke();
    }
  }
  for (let k = 0; k < 16; k++) {
    let x = hash(k * 2.7) * n, y = hash(k * 4.1) * n; g.beginPath(); g.moveTo(x, y);
    for (let i = 0; i < 7; i++) { x += (hash(k * 9 + i) - 0.5) * 16; y += 10 + hash(k + i * 3) * 12; g.lineTo(x, y); }
    g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 1.1; g.stroke();
  }
  for (let k = 0; k < 500; k++) { g.fillStyle = hash(k) > 0.5 ? 'rgba(0,0,0,.16)' : 'rgba(255,220,180,.05)'; g.fillRect(hash(k * 1.3) * n, hash(k * 2.9) * n, 1 + hash(k * 5) * 2.4, 1 + hash(k * 7) * 1.6); }
  rock = cv;
  return rock;
}
/** Rock on the wall behind everything, painted only where a light can show it. */
export function wall(s: number, wallA: number) {
  const e = env(), c = e.ctx, { W, M } = e;
  if (wallA < 0.3 || s > 10.4) return;
  const p = rockTile(); if (!p) return;
  const L = e.lampPos(), lr = e.lampR(s) * 1.15, shift = Math.round(-(e.caveCam(s) - 0.5) * W * e.ZOOM * 0.7), n = p.width;
  c.save(); c.globalAlpha = wallA;
  /* whole tiles laid edge to edge, only the ones a light falls on */
  const patch = (x: number, y: number, r: number) => {
    c.save(); c.beginPath(); c.rect(Math.round(x - r), Math.round(y - r), Math.round(r * 2), Math.round(r * 2)); c.clip();
    for (let ty = Math.floor((y - r) / n) * n; ty < y + r; ty += n) for (let tx = Math.floor((x - r - shift) / n) * n + shift; tx < x + r; tx += n) c.drawImage(p, tx, ty);
    c.restore();
  };
  patch(L.x, L.y, lr);
  if (Math.hypot(e.S.hand.x - L.x, e.S.hand.y - L.y) > lr * 0.5) patch(e.S.hand.x, e.S.hand.y, M * 0.2);
  c.restore();
}

/* ---------- ceiling and floor ---------- */
function hangingBat(c: C2, x: number, y: number, sz: number, sway: number, lit: number) {
  c.save(); c.translate(x, y); c.rotate(sway);
  const col = mix([14, 10, 14], [86, 52, 40], lit * 0.6);
  c.fillStyle = rgb(col);
  /* feet on the rock, the body a wrapped leaf, ears pointing down */
  c.beginPath(); c.moveTo(-sz * 0.08, 0); c.lineTo(sz * 0.08, 0); c.quadraticCurveTo(sz * 0.42, sz * 0.5, sz * 0.26, sz * 1.25); c.quadraticCurveTo(sz * 0.1, sz * 1.5, 0, sz * 1.52); c.quadraticCurveTo(-sz * 0.1, sz * 1.5, -sz * 0.26, sz * 1.25); c.quadraticCurveTo(-sz * 0.42, sz * 0.5, -sz * 0.08, 0); c.fill();
  c.beginPath(); c.moveTo(-sz * 0.16, sz * 1.42); c.lineTo(-sz * 0.22, sz * 1.86); c.lineTo(-sz * 0.02, sz * 1.56); c.lineTo(sz * 0.02, sz * 1.56); c.lineTo(sz * 0.22, sz * 1.86); c.lineTo(sz * 0.16, sz * 1.42); c.closePath(); c.fill();
  if (lit > 0.05) {
    c.strokeStyle = rgb([255, 190, 130], lit * 0.6); c.lineWidth = Math.max(0.8, sz * 0.05);
    c.beginPath(); c.moveTo(0, sz * 0.1); c.lineTo(0, sz * 1.3); c.moveTo(sz * 0.08, 0); c.quadraticCurveTo(sz * 0.42, sz * 0.5, sz * 0.26, sz * 1.25); c.stroke();
  }
  c.restore();
}
export function caveShell(s: number, cC: number, cF: number, X0: number, X1: number, Y0: number, Y1: number) {
  const e = env(), c = e.ctx, { W, H, M } = e, cam = e.caveCam(s), U = W * e.ZOOM, step = Math.max(3, W / 300);
  const L = e.lampPos(), lr = e.lampR(s), T = e.reduce ? 0 : e.T;
  const edge = (a: number) => { const g = c.createRadialGradient(L.x, L.y, 0, L.x, L.y, lr * 1.7); g.addColorStop(0, rgb([255, 214, 160], 0.85 * a)); g.addColorStop(0.5, rgb([255, 190, 130], 0.4 * a)); g.addColorStop(1, rgb([255, 190, 130], 0)); return g; };
  /* the lit edge is only drawn as far as the lamp reaches */
  const near = (fn: (x: number) => number) => { c.beginPath(); for (let x = Math.max(X0, L.x - lr * 1.7), i = 0; x <= Math.min(X1, L.x + lr * 1.7); x += step, i++) { if (i) c.lineTo(x, fn(x)); else c.moveTo(x, fn(x)); } };
  if (cC > 0.001) {
    const lift = (1 - cC) * H * 0.75;
    /* a further row of teeth, behind and paler */
    c.beginPath(); c.moveTo(X0, Y0);
    for (let x = X0; x <= X1 + step; x += step) { const u = 0.5 + (cam - 0.5) * 0.6 + (x - W / 2) / U + 3.7; c.lineTo(x, e.ceilF(u) * H * 0.8 - lift * 0.9); }
    c.lineTo(X1 + step, Y0); c.closePath(); c.fillStyle = 'rgb(20,15,17)'; c.fill();
    const cy = (x: number) => e.ceilF(cam + (x - W / 2) / U) * H * 1.05 - lift;
    c.beginPath(); c.moveTo(X0, Y0); for (let x = X0; x <= X1 + step; x += step) c.lineTo(x, cy(x)); c.lineTo(X1 + step, Y0); c.closePath();
    const gc = c.createLinearGradient(0, -lift, 0, H * 0.36 - lift); gc.addColorStop(0, 'rgb(5,4,6)'); gc.addColorStop(1, 'rgb(44,31,31)');
    c.fillStyle = gc; c.fill();
    near(cy); c.strokeStyle = edge(cC * 0.45); c.lineWidth = 1.2; c.stroke();
    /* each tooth has a wet side, the one the lamp is on */
    for (let i = 0; i < e.CSP.length; i++) {
      const p = e.CSP[i], xt = (p.c - cam) * U + W / 2; if (xt < -60 || xt > W + 60) continue;
      const yt = cy(xt), d = Math.hypot(xt - L.x, yt - L.y), lit = clamp(1.15 - d / (lr * 1.5)); if (lit <= 0.02) continue;
      const side = L.x >= xt ? 1 : -1, wpx = p.w * U, hpx = p.h * H * 1.05;
      c.beginPath(); c.moveTo(xt, yt); c.lineTo(xt - side * wpx * 0.9, yt - hpx * 0.92); c.lineTo(xt - side * wpx * 0.1, yt - hpx * 0.92); c.closePath(); c.fillStyle = rgb([0, 0, 0], 0.35 * lit); c.fill();
      const g = c.createLinearGradient(xt, yt, xt + side * wpx * 0.7, yt - hpx * 0.75); g.addColorStop(0, rgb([255, 236, 200], 0.95 * lit)); g.addColorStop(1, rgb([255, 190, 130], 0));
      c.strokeStyle = g; c.lineWidth = Math.max(1.2, wpx * 0.14); c.lineCap = 'round';
      c.beginPath(); c.moveTo(xt + side * 0.6, yt - 1.5); c.lineTo(xt + side * wpx * 0.62, yt - hpx * 0.75); c.stroke();
      c.fillStyle = rgb([255, 244, 220], 0.9 * lit); c.beginPath(); c.arc(xt, yt + 0.5, Math.max(1, wpx * 0.07), 0, TAU); c.fill();
    }
    /* bats, hanging by their feet between the teeth */
    const bs = M * 0.022;
    for (let k = 0; k < 14; k++) {
      const u = 0.12 + k * 0.23 + hash(k * 5.3) * 0.08, x = (u - cam) * U + W / 2; if (x < -40 || x > W + 40) continue;
      const y = cy(x) - 1, d = Math.hypot(x - L.x, y - L.y);
      hangingBat(c, x, y, bs * (0.8 + 0.5 * hash(k)), Math.sin(T * 0.9 + k * 2.1) * 0.07, clamp(1.1 - d / (lr * 1.4)));
    }
  }
  if (cF > 0.001) {
    const drop = (1 - cF) * H * 0.5;
    c.beginPath(); c.moveTo(X0, Y1);
    for (let x = X0; x <= X1 + step; x += step) { const u = 0.5 + (cam - 0.5) * 0.6 + (x - W / 2) / U + 5.1; c.lineTo(x, H - (e.floorF(u) + 0.035) * H + drop); }
    c.lineTo(X1 + step, Y1); c.closePath(); c.fillStyle = 'rgb(22,16,17)'; c.fill();
    const fy = (x: number) => H - e.floorF(cam + (x - W / 2) / U) * H + drop;
    c.beginPath(); c.moveTo(X0, Y1); for (let x = X0; x <= X1 + step; x += step) c.lineTo(x, fy(x)); c.lineTo(X1 + step, Y1); c.closePath();
    const gf = c.createLinearGradient(0, H * 0.7 + drop, 0, H + drop); gf.addColorStop(0, 'rgb(52,36,33)'); gf.addColorStop(1, 'rgb(8,6,8)');
    c.fillStyle = gf; c.fill();
    near(fy); c.strokeStyle = edge(cF * 0.3); c.lineWidth = 1.2; c.stroke();
    for (let i = 0; i < e.FSP.length; i++) {
      const p = e.FSP[i], xt = (p.c - cam) * U + W / 2; if (xt < -60 || xt > W + 60) continue;
      const yt = fy(xt), d = Math.hypot(xt - L.x, yt - L.y), lit = clamp(1.15 - d / (lr * 1.5)); if (lit <= 0.02) continue;
      const side = L.x >= xt ? 1 : -1, wpx = p.w * U, hpx = p.h * H;
      c.beginPath(); c.moveTo(xt, yt); c.lineTo(xt - side * wpx * 0.9, yt + hpx * 0.92); c.lineTo(xt - side * wpx * 0.1, yt + hpx * 0.92); c.closePath(); c.fillStyle = rgb([0, 0, 0], 0.4 * lit); c.fill();
      const g = c.createLinearGradient(xt, yt, xt + side * wpx * 0.7, yt + hpx * 0.75); g.addColorStop(0, rgb([255, 230, 190], 0.9 * lit)); g.addColorStop(1, rgb([255, 190, 130], 0));
      c.strokeStyle = g; c.lineWidth = Math.max(1.2, wpx * 0.13); c.lineCap = 'round';
      c.beginPath(); c.moveTo(xt + side * 0.6, yt + 1.5); c.lineTo(xt + side * wpx * 0.62, yt + hpx * 0.75); c.stroke();
    }
  }
}
export function caveBack() { /* the shell is drawn inside the turning world; nothing more behind the walker */ }

/* ---------- the drip, and the eyes ---------- */
/** Four heads, the least that says what is looking: ears, tufts, horns, a hood. */
function headHint(c: C2, kind: number, x: number, y: number, r: number, a: number, rim: RGB) {
  c.beginPath();
  if (kind === 0) { /* a wolf: two ears, a long muzzle below the eyes */
    c.moveTo(x - r * 1.5, y + r * 0.2); c.lineTo(x - r * 1.75, y - r * 2.3); c.lineTo(x - r * 0.55, y - r * 1.15); c.lineTo(x + r * 0.55, y - r * 1.15); c.lineTo(x + r * 1.75, y - r * 2.3); c.lineTo(x + r * 1.5, y + r * 0.2);
    c.quadraticCurveTo(x + r * 0.9, y + r * 1.4, x + r * 0.5, y + r * 2.6); c.lineTo(x - r * 0.5, y + r * 2.6); c.quadraticCurveTo(x - r * 0.9, y + r * 1.4, x - r * 1.5, y + r * 0.2);
  } else if (kind === 1) { /* an owl: round, with tufts */
    c.moveTo(x - r * 1.7, y + r * 0.6); c.quadraticCurveTo(x - r * 1.9, y - r * 0.9, x - r * 1.5, y - r * 2.0); c.lineTo(x - r * 0.7, y - r * 1.2); c.quadraticCurveTo(x, y - r * 1.5, x + r * 0.7, y - r * 1.2); c.lineTo(x + r * 1.5, y - r * 2.0);
    c.quadraticCurveTo(x + r * 1.9, y - r * 0.9, x + r * 1.7, y + r * 0.6); c.quadraticCurveTo(x, y + r * 2.6, x - r * 1.7, y + r * 0.6);
  } else if (kind === 2) { /* something horned */
    c.moveTo(x - r * 1.3, y + r * 0.3); c.quadraticCurveTo(x - r * 1.5, y - r * 0.9, x - r * 0.9, y - r * 1.2); c.quadraticCurveTo(x - r * 2.6, y - r * 1.9, x - r * 2.2, y - r * 3.3); c.quadraticCurveTo(x - r * 1.5, y - r * 2.0, x - r * 0.3, y - r * 1.5);
    c.lineTo(x + r * 0.3, y - r * 1.5); c.quadraticCurveTo(x + r * 1.5, y - r * 2.0, x + r * 2.2, y - r * 3.3); c.quadraticCurveTo(x + r * 2.6, y - r * 1.9, x + r * 0.9, y - r * 1.2); c.quadraticCurveTo(x + r * 1.5, y - r * 0.9, x + r * 1.3, y + r * 0.3);
    c.quadraticCurveTo(x + r * 0.8, y + r * 2.0, x, y + r * 2.9); c.quadraticCurveTo(x - r * 0.8, y + r * 2.0, x - r * 1.3, y + r * 0.3);
  } else { /* a hood, and shoulders */
    c.moveTo(x - r * 2.6, y + r * 3.2); c.quadraticCurveTo(x - r * 2.3, y + r * 1.4, x - r * 1.5, y + r * 0.9); c.quadraticCurveTo(x - r * 1.9, y - r * 1.6, x, y - r * 2.2); c.quadraticCurveTo(x + r * 1.9, y - r * 1.6, x + r * 1.5, y + r * 0.9); c.quadraticCurveTo(x + r * 2.3, y + r * 1.4, x + r * 2.6, y + r * 3.2);
  }
  c.closePath();
  c.fillStyle = rgb([24, 16, 20], 0.85 * a); c.fill();
  c.strokeStyle = rgb(rim, 0.3 * a); c.lineWidth = 1; c.stroke();
}
export function eyesFront(s: number) {
  const e = env(), c = e.ctx, { W, H, M } = e, S = e.S, T = e.reduce ? 0 : e.T;
  const vis = ss(3.1, 3.5, s) * (1 - ss(6.85, 7.1, s)) + 0.65 * bell(s, 7.85, 8.1, 8.9, 9.15); if (vis < 0.01) return;
  const L = e.lampPos(), lr = e.lampR(s), goldT = Math.min(1, S.gold / 3), count = lerp(0.34, 1, ss(3.95, 4.25, s));
  e.eyes.forEach((q, i) => {
    if (q.k >= count) return;
    const x = q.x * W, y = q.y * H, d = Math.hypot(x - L.x, y - L.y);
    q.shy = lerp(q.shy, d < lr * 0.85 ? 1 : 0, e.reduce ? 1 : 0.06);
    const bl = (T + q.ph) % 6.5, open = bl < 0.16 ? Math.abs(bl - 0.08) / 0.08 : 1;
    const al = vis * (1 - q.shy) * (0.5 + 0.5 * S.flare) * open, base = vis * (1 - q.shy);
    const col = mix(q.warm ? [255, 170, 70] : [255, 64, 36], [255, 208, 112], goldT), sz = q.sz * M * 0.006;
    if (base > 0.03) headHint(c, i % 4, x, y, sz * 2.3, base * (0.75 + 0.25 * S.flare), col);
    if (al < 0.02) return;
    c.globalCompositeOperation = 'lighter';
    glow(c, x - sz * 2.3, y, sz * 5, col, al * 0.5); glow(c, x + sz * 2.3, y, sz * 5, col, al * 0.5);
    c.fillStyle = rgb([255, 222, 196], al);
    c.beginPath(); c.ellipse(x - sz * 2.3, y, sz, Math.max(0.3, sz * 0.6 * open), 0, 0, TAU); c.ellipse(x + sz * 2.3, y, sz, Math.max(0.3, sz * 0.6 * open), 0, 0, TAU); c.fill();
    c.globalCompositeOperation = 'source-over';
    if (i % 4 !== 3) { c.fillStyle = rgb([10, 4, 4], al); c.fillRect(x - sz * 2.3 - sz * 0.14, y - sz * 0.6 * open, sz * 0.28, sz * 1.2 * open); c.fillRect(x + sz * 2.3 - sz * 0.14, y - sz * 0.6 * open, sz * 0.28, sz * 1.2 * open); }
  });
}
/** Water finds the lowest point of a tooth, hangs, lets go, and rings on the floor. */
export function caveFront(s: number, fogA: number) {
  const e = env(), c = e.ctx, { W, H } = e;
  if (fogA < 0.2) return;
  const cam = e.caveCam(s), U = W * e.ZOOM, L = e.lampPos(), lr = e.lampR(s), T = e.T;
  for (let i = 3; i < e.CSP.length; i += 7) {
    const p = e.CSP[i], x = (p.c - cam) * U + W / 2; if (x < 0 || x > W) continue;
    const y0 = e.ceilF(p.c) * H * 1.05, y1 = H - e.floorBase(p.c) * H, per = 3.2 + hash(i) * 2.6, ph = e.reduce ? 0.3 : ((T + hash(i * 3) * 9) % per) / per;
    const d = Math.hypot(x - L.x, lerp(y0, y1, 0.5) - L.y), a = (0.22 + 0.78 * clamp(1.2 - d / (lr * 1.6))) * (fogA / 0.8);
    if (ph < 0.5) { /* swelling */
      const r = 1 + 2.2 * (ph / 0.5); c.fillStyle = rgb([255, 226, 190], 0.8 * a); c.beginPath(); c.ellipse(x, y0 + r, r * 0.7, r, 0, 0, TAU); c.fill();
    } else if (ph < 0.8) { /* falling, faster as it goes */
      const t = (ph - 0.5) / 0.3, yy = lerp(y0 + 3, y1, t * t); c.strokeStyle = rgb([255, 226, 190], 0.75 * a); c.lineWidth = 1.5; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x, yy - 3 - t * 9); c.lineTo(x, yy); c.stroke();
    } else { /* the ring */
      const t = (ph - 0.8) / 0.2; c.strokeStyle = rgb([255, 214, 170], 0.7 * a * (1 - t)); c.lineWidth = 1.2;
      c.beginPath(); c.ellipse(x, y1, 4 + t * 22, 1 + t * 5, 0, 0, TAU); c.stroke();
      c.beginPath(); c.ellipse(x, y1, 2 + t * 10, 0.6 + t * 2.4, 0, 0, TAU); c.stroke();
    }
  }
}
