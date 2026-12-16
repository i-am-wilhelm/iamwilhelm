// @ts-nocheck
/**
 * VIII · The Broth (build spec, "VIII · The Broth"): a scan of the shell
 * at k = 1. The tissue is 1800 particles (900 on a phone), 1.6px, INK at
 * alpha 0.10, added together at night so density reads as brightness (day
 * multiplies). Each has a home in the caterpillar's anatomy (ten body rings
 * and a straight gut); as the dissolve D passes hash(i) it lets go and
 * follows the curl of a slow stream function, off the shell's wall. Then
 * the danger outside, the order from inside, the two eddies, the scan, the
 * forty clumps, the opaque middle, the long turn and the pull back.
 *
 * The particle state lives here, in R units about the shell's centre, so
 * The Breath, The Discs and The Memory can draw what The Broth left.
 */
import { ctx, P, S, TAU, RM, clamp, lerp, ss, hash, frac, mulberry, al, txt, rgba, timer, sprite, LP } from './core';
import { shellPath, shellW, DISC_AT, DISC_R } from './shell';

/* ---------- the particles ---------- */
export const B = { n: 0, hx: null, hy: null, x: null, y: null, ex: null, ey: null, gut: null, gs: null, go: null, cx: null, cy: null, mobile: null };
export function brothInit() {
  if (B.mobile === S.mobile && B.n) return B;
  const n = S.mobile ? 900 : 1800;
  B.n = n; B.mobile = S.mobile;
  B.hx = new Float32Array(n); B.hy = new Float32Array(n); B.x = new Float32Array(n); B.y = new Float32Array(n);
  B.ex = new Float32Array(n); B.ey = new Float32Array(n); B.gut = new Uint8Array(n); B.gs = new Float32Array(n); B.go = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const h1 = hash(i * 1.71 + 0.3), h2 = hash(i * 2.93 + 1.1), h3 = hash(i * 4.07 + 2.7);
    if (i % 10 < 7) {
      // ten body rings
      const j = i % 10 === 0 ? (i / 10) % 10 : Math.floor(h1 * 10), s = 0.075 + 0.088 * j + (h2 - 0.5) * 0.045, w = shellW(s, 1, 1) * 0.9;
      B.hx[i] = (h3 * 2 - 1) * w; B.hy[i] = -0.75 + 1.5 * s;
    } else {
      // the gut
      B.gut[i] = 1; B.gs[i] = 0.06 + 0.88 * h1; B.go[i] = h2 - 0.5;
      B.hx[i] = B.go[i] * 0.09; B.hy[i] = -0.75 + 1.5 * B.gs[i];
    }
    B.x[i] = B.hx[i]; B.y[i] = B.hy[i];
  }
  // the forty clump centres
  B.cx = new Float32Array(40); B.cy = new Float32Array(40);
  const rnd = mulberry(40);
  for (let c = 0; c < 40; c++) { const s = 0.12 + 0.76 * rnd(); B.cy[c] = -0.75 + 1.5 * s; B.cx[c] = (rnd() * 2 - 1) * shellW(s, 1, 1) * 0.7; }
  return B;
}
/** The gut's centreline and width at s, for a dissolve D (R units). */
export const gutX = (s, D) => 0.08 * D * Math.sin(TAU * (0.5 + 2.5 * D) * s);
export const gutWidth = (D) => lerp(0.09, 0.035, D);

/** The stream's velocity at (x, y), R units per second: the curl of psi, plus the two eddies (strength E). */
function vel(x, y, t, E, out) {
  const a = 4 * Math.PI * x + 0.3 * t, c = 4 * Math.PI * y - 0.2 * t, k = 0.06 * 0.08 * 4 * Math.PI;
  let vx = -k * Math.sin(a) * Math.sin(c), vy = -k * Math.cos(a) * Math.cos(c);
  if (E > 0) {
    const s2 = 0.22 * 0.22, y1 = -0.3, y2 = 0.3, e1 = Math.exp(-(x * x + (y - y1) * (y - y1)) / s2), e2 = Math.exp(-(x * x + (y - y2) * (y - y2)) / s2), A = 0.05 * E;
    // psi_e = A (e1 - e2); v = (d psi/dy, -d psi/dx)
    vx += A * ((-2 * (y - y1)) / s2 * e1 - (-2 * (y - y2)) / s2 * e2);
    vy -= A * ((-2 * x) / s2 * e1 - (-2 * x) / s2 * e2);
  }
  out[0] = vx; out[1] = vy;
}
const V = [0, 0];
function wall(i) {
  const s = (B.y[i] + 0.75) / 1.5;
  if (s < 0.03) B.y[i] = -0.75 + 1.5 * 0.03;
  else if (s > 0.97) B.y[i] = -0.75 + 1.5 * 0.97;
  const w = shellW(clamp(s, 0.03, 0.97), 1, 1) * 0.95;
  if (B.x[i] > w) { B.x[i] = Math.max(0, 2 * w - B.x[i]); B.ex[i] *= -0.5; }
  else if (B.x[i] < -w) { B.x[i] = Math.min(0, -2 * w - B.x[i]); B.ex[i] *= -0.5; }
}
/**
 * One step of the field: D the dissolve, E the eddies, K the clumps'
 * spring stiffness (per second squared), sp the flow's speed factor.
 */
export function brothStep(dt, t, D, E, Kc, sp) {
  const n = B.n, kk = Math.sqrt(Math.max(0, Kc)) * 2;
  // the clump centres ride the flow
  if (Kc > 0) for (let c = 0; c < 40; c++) { vel(B.cx[c], B.cy[c], t, E, V); B.cx[c] += V[0] * dt * sp; B.cy[c] += V[1] * dt * sp; const s = clamp((B.cy[c] + 0.75) / 1.5, 0.1, 0.9), w = shellW(s, 1, 1) * 0.75; B.cy[c] = -0.75 + 1.5 * s; B.cx[c] = clamp(B.cx[c], -w, w); }
  for (let i = 0; i < n; i++) {
    let hx = B.hx[i], hy = B.hy[i];
    if (B.gut[i]) { const s = B.gs[i]; hx = gutX(s, D) + B.go[i] * gutWidth(D); hy = -0.75 + 1.5 * s; }
    if (D > hash(i * 0.917 + 0.13)) {
      vel(B.x[i], B.y[i], t, E, V);
      if (Kc > 0) { const c = i % 40; B.ex[i] += (Kc * (B.cx[c] - B.x[i]) - kk * B.ex[i]) * dt; B.ey[i] += (Kc * (B.cy[c] - B.y[i]) - kk * B.ey[i]) * dt; }
      else { B.ex[i] *= 1 - Math.min(1, dt * 2); B.ey[i] *= 1 - Math.min(1, dt * 2); }
      B.x[i] += (V[0] * sp + B.ex[i]) * dt; B.y[i] += (V[1] * sp + B.ey[i]) * dt;
      wall(i);
    } else {
      const e = Math.min(1, dt * 4); B.x[i] += (hx - B.x[i]) * e; B.y[i] += (hy - B.y[i]) * e; B.ex[i] = 0; B.ey[i] = 0;
    }
  }
}
/**
 * Draw the field at (cx, cy), scale R, particle alpha `a`. `ring(i)` marks
 * a particle drawn as an open ring (the upper eddy); `hot(i)` one drawn at
 * double alpha (the scan line).
 */
export function brothDraw(cx, cy, R, a, ring, hot) {
  const n = B.n, r = 1.6, dotS = sprite(P.INK, r), ringS = ring ? sprite(P.INK, 2.2, true) : null, d = r + 1.5, d2 = 2.2 + 1.5;
  ctx.save();
  ctx.globalCompositeOperation = S.night ? 'lighter' : 'multiply';
  ctx.globalAlpha = clamp(a * S.GA, 0, 1);
  for (let i = 0; i < n; i++) {
    const x = cx + B.x[i] * R, y = cy + B.y[i] * R;
    if (ring && ring(i)) ctx.drawImage(ringS, x - d2, y - d2, 2 * d2, 2 * d2);
    else ctx.drawImage(dotS, x - d, y - d, 2 * d, 2 * d);
  }
  if (hot) for (let i = 0; i < n; i++) if (hot(i)) ctx.drawImage(dotS, cx + B.x[i] * R - d, cy + B.y[i] * R - d, 2 * d, 2 * d);
  ctx.restore();
}

/* ---------- the danger outside ---------- */
const FROST = (() => {
  const rnd = mulberry(5), segs = [];
  function grow(x, y, ang, len, depth, d) {
    let l = 0;
    while (l < len) { const st = 0.03; ang += (rnd() - 0.5) * 0.5; const nx = x + Math.cos(ang) * st, ny = y + Math.sin(ang) * st; segs.push([x, y, nx, ny, d + l]); x = nx; y = ny; l += st; if (depth < 3 && rnd() < 0.3) grow(x, y, ang + (rnd() < 0.5 ? 1 : -1) * (0.6 + rnd() * 0.5), len * 0.4, depth + 1, d + l); }
  }
  for (let k = 0; k < 4; k++) grow(0, 0, 0.15 + k * 0.38, 0.75, 0, 0);
  const m = Math.max(...segs.map((s) => s[4])); segs.forEach((s) => (s[4] /= m)); return segs;
})();
function wasp(x, y, s, t, a) {
  ctx.strokeStyle = P.INK; ctx.fillStyle = P.INK; ctx.lineWidth = 1.3; al(a);
  ctx.beginPath(); ctx.ellipse(x, y, s * 0.55, s * 0.22, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(x + s * 0.7, y, s * 0.2, 0, TAU); ctx.fill();
  const fl = 0.5 + 0.5 * Math.sin(TAU * 9 * t);
  ctx.beginPath(); ctx.ellipse(x + s * 0.1, y - s * 0.35, s * 0.4, s * 0.16 * (0.4 + 0.6 * fl), -0.5, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x - s * 0.1, y - s * 0.32, s * 0.34, s * 0.14 * (0.4 + 0.6 * fl), -0.9, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - s * 0.55, y); ctx.lineTo(x - s * 0.8, y + s * 0.05); ctx.stroke();
}
const BG_SHELL = Array.from({ length: 70 }, (_, i) => { const s = 0.1 + 0.8 * hash(i * 3.3 + 9), w = shellW(s, 1, 1) * 0.85; return [(hash(i * 5.1) * 2 - 1) * w, -0.75 + 1.5 * s, hash(i * 7.7) * TAU]; });

let words = null;
function brothWords() {
  if (!words) words = [...document.querySelectorAll('[data-cbu-word="broth"]')].map((el) => el.textContent.trim());
  return words;
}

export function sceneBroth(b, t, dt, f) {
  brothInit();
  const R = f.R, D = ss(1.6, 4.5, b), E = ss(5.3, 6, b), Kc = 1.2 * ss(7.5, 8.2, b), spd = lerp(1, 0.4, ss(9.5, 10.2, b));
  brothStep(dt, t, D, E, Kc, spd);
  const sc = lerp(1, 0.8, ss(10.2, 11, b)), cx = f.cx, cy = f.cy, Rs = R * sc, top = cy - 0.75 * Rs;

  // 4: the danger outside (frost, the wasp, the second shell that goes dark)
  const dz = ss(3.4, 3.9, b) * (1 - ss(4.8, 5.3, b));
  if (dz > 0.01) {
    const fx = cx - 1.2 * R, fy = cy - 0.95 * R, g = ss(3.4, 4.4, b);
    ctx.strokeStyle = P.INK; ctx.lineWidth = 1.1; al(dz * 0.35); ctx.beginPath();
    for (const s of FROST) if (s[4] < g) { ctx.moveTo(fx + s[0] * R, fy + s[1] * R); ctx.lineTo(fx + s[2] * R, fy + s[3] * R); }
    ctx.stroke();
    const wa = (TAU * t) / 7; wasp(cx + 1.2 * R * Math.cos(wa), cy + 0.9 * R * Math.sin(wa), R * 0.07, t, dz * 0.85);
  }
  const bs = ss(3.4, 3.9, b) * (1 - ss(5.4, 6, b));
  if (bs > 0.01) {
    const k2 = 0.18, bx = cx + 0.88 * R, by = cy - 0.2 * R, still = ss(4.5, 4.9, b);
    shellPath(bx, by - 0.75 * R * k2, R, k2); ctx.strokeStyle = P.INK; ctx.lineWidth = 1.4; al(bs * 0.5); ctx.stroke();
    ctx.fillStyle = P.INK;
    for (const [x, y, ph] of BG_SHELL) { const j = (1 - still) * 0.04; al(bs * 0.5 * lerp(0.7, 0.08, still)); ctx.fillRect(bx + (x + j * Math.sin(t * 1.3 + ph)) * R * k2 - 0.7, by + (y + j * Math.cos(t * 1.1 + ph)) * R * k2 - 0.7, 1.4, 1.4); }
  }

  ctx.save(); ctx.translate(cx, cy); ctx.scale(sc, sc); ctx.translate(-cx, -cy);

  // the tissue
  const scanY = -0.75 + 1.5 * frac(t / 4), scan = ss(6.6, 7.2, b) * (1 - ss(7.8, 8.3, b)), eddyRings = E > 0.3;
  brothDraw(cx, cy, R, 0.1,
    eddyRings ? (i) => { const dx = B.x[i], dy = B.y[i] + 0.3; return dx * dx + dy * dy < 0.0484; } : null,
    scan > 0.3 ? (i) => Math.abs(B.y[i] - scanY) < 0.03 : null);

  // 7: the scan, and what stays put (the dorsal vessel, the six discs)
  if (scan > 0.01) {
    ctx.strokeStyle = P.INK; ctx.lineWidth = 1; al(scan * 0.5); shellPath(cx, top, R, 1); ctx.save(); ctx.clip(); ctx.beginPath(); ctx.moveTo(cx - R, cy + scanY * R); ctx.lineTo(cx + R, cy + scanY * R); ctx.stroke(); ctx.restore();
  }
  const fixed = ss(6.6, 7.2, b);
  if (fixed > 0.01) {
    ctx.strokeStyle = P.INK; ctx.lineWidth = 1.4; al(fixed * 0.45); ctx.beginPath();
    for (let i = 0; i <= 30; i++) { const s = 0.1 + (0.8 * i) / 30, x = cx + 0.015 * R * Math.sin(s * 9), y = cy + (-0.75 + 1.5 * s) * R; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.stroke();
    ctx.lineWidth = 1.2; al(fixed * 0.3);
    for (const [x, y] of DISC_AT) { ctx.beginPath(); ctx.arc(cx + x * R, cy + y * R, DISC_R * R, 0, TAU); ctx.stroke(); }
  }

  // 9: from outside it looks like nothing (opaque at the card's middle, clear as its last paragraph comes)
  const mid = b > 8.5 && b < 9.5 ? Math.pow(Math.sin(Math.PI * (b - 8.5)), 2) : 0;
  if (mid > 0.003) { shellPath(cx, top, R, 1); ctx.fillStyle = P.SLAB; al(mid); ctx.fill(); }

  // the shell
  shellPath(cx, top, R, 1); ctx.strokeStyle = P.INK; ctx.lineWidth = 2.4; al(0.9); ctx.stroke();

  // 5: the order comes from inside: rings from s = 0.12, and The Signal's wave once around the rim
  const ord = ss(4.6, 5, b) * (1 - ss(5.8, 6.4, b));
  if (ord > 0.01) {
    const fr = frac(t / 2.4), oy = top + 0.12 * 1.5 * R;
    ctx.save(); shellPath(cx, top, R, 1); ctx.clip();
    ctx.strokeStyle = P.INK; ctx.lineWidth = 1.4; al(ord * (1 - fr) * 0.8); ctx.beginPath(); ctx.arc(cx, oy, 0.3 * R * fr + 1, 0, TAU); ctx.stroke();
    ctx.restore();
    const tW = timer('broth:rim', b >= 4.7, t);
    if (tW >= 0) {
      const lap = RM ? 1 : clamp(tW / 6, 0, 1), fade = RM ? 0.6 : 1 - ss(6, 7, tW), N = 160, lamb = 0.278, A = 0.035;
      // the rim, inset 8%, as a polyline with its arc length
      const pts = [];
      for (let i = 0; i <= N; i++) { const u = i / N, s = u < 0.5 ? u * 2 : 2 - u * 2, sd = u < 0.5 ? 1 : -1; pts.push([sd * shellW(s, 1, 1) * 0.92, -0.75 + 1.5 * (0.02 + 0.96 * s)]); }
      let L = 0; const ls = [0]; for (let i = 1; i <= N; i++) { L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); ls.push(L); }
      ctx.strokeStyle = P.INK; ctx.lineWidth = 1.6; al(ord * fade * 0.9); ctx.beginPath(); let started = false;
      for (let i = 1; i < N; i++) {
        if (ls[i] > lap * L) break;
        const dx = pts[i + 1][0] - pts[i - 1][0], dy = pts[i + 1][1] - pts[i - 1][1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
        const env = clamp((lap * L - ls[i]) / 0.08, 0, 1), off = A * env * Math.sin((TAU * ls[i]) / lamb - 2.0 * t);
        const x = cx + (pts[i][0] + nx * off) * R, y = cy + (pts[i][1] + ny * off) * R;
        started ? ctx.lineTo(x, y) : (ctx.moveTo(x, y), (started = true));
      }
      ctx.stroke();
    }
  }

  // 3: the three quoted lines rise through the fluid and go under
  const wd = ss(2.5, 2.9, b) * (1 - ss(3.6, 4.1, b));
  if (wd > 0.01) {
    const ws = brothWords(), tq = Math.max(0, timer('broth:words', b >= 2.4, t));
    ws.forEach((w, j) => {
      const u = frac(((RM ? 0 : tq) * 0.05 + j * 0.37) / 1.1), y = cy + (0.55 - 1.1 * u) * R, x = cx + 0.01 * R * Math.sin((TAU * t) / 3 + j * 2);
      const a = 0.3 * ss(0, 0.06, u) * (1 - ss(0.7, 1, u));
      txt(w, x, y, a * wd);
    });
  }
  ctx.restore();

  // the hand's shadow, once on arriving at the danger
  const tH = timer('broth:hand', b >= 3.7 && b < 5, t);
  if (tH >= 0 && tH < 1.2 && !RM) { const v = Math.pow(Math.sin((Math.PI * tH) / 1.2), 2); ctx.fillStyle = S.night ? P.BG : P.INK; al(S.night ? 0.35 * v : 0.14 * v); ctx.fillRect(0, 0, S.W, S.H); }

  // readouts
  const y1 = f.cy + R * 0.98;
  txt('scan: day ' + (1 + Math.floor(1.2 * b)), f.cx, y1, ss(6.6, 7, b) * (1 - ss(7.6, 7.9, b)) * 0.8);
  txt('clumps: ' + Math.round(40 * ss(7.5, 8.2, b)), f.cx, y1, ss(7.5, 7.8, b) * (1 - ss(8.5, 8.8, b)) * 0.8);
}
