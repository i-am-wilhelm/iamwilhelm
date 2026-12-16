// @ts-nocheck
/**
 * VII · The Spin (build spec, "VII · The Spin"). Everything hangs from the
 * silk button P = (cx, cy - 0.95R) under a branch: the caterpillar spins its
 * mat and button, drops into a J, splits its old skin and works it up like
 * a sleeve, twists free (the bumper holds one pixel of air between the old
 * wad and the new tail, with the clock at 15%), and the shell hardens.
 * Then the three walls, and his hang: the monastery and the gold
 * lighthouse either side of the silk while the externals let go.
 */
import { ctx, P, S, TAU, RM, clamp, lerp, ss, hash, al, txt, line, dot, repeatText, timer, LP } from './core';
import { body, icon, monastery, lighthouse, sweep, capsule } from './acts12';
import { shellPath, shellW } from './shell';

const K = 0.45;
const fall = (tau, R) => 0.5 * 2.2 * R * tau * tau;

/** The J: from the button straight down, then a curl of radius rc through `ca` radians; `len` is the body's length. */
function jLine(R, ca, len, n) {
  const rc = 0.11 * R, Ls = len - rc * ca, pts = [];
  for (let i = 0; i < n; i++) {
    const l = len * (1 - i / (n - 1));
    if (l <= Ls) pts.push([0, l]);
    else { const ph = (l - Ls) / rc; pts.push([rc - rc * Math.cos(ph), Ls + rc * Math.sin(ph)]); }
  }
  return pts; // pts[0] is the head, at the curl's end
}

export function sceneSpin(b, t, dt, f) {
  const R = f.R, Px = f.cx, Py = f.cy - 0.95 * R, Hs = 1.5 * R * K, th = 0.085 * R;
  // the branch
  ctx.strokeStyle = P.INK; ctx.lineCap = 'round'; ctx.lineWidth = 2.4; al(0.8); line(f.cx - 1.15 * R, Py, f.cx + 1.15 * R, Py);
  ctx.lineWidth = 1.6; al(0.6); line(f.cx - 0.8 * R, Py, f.cx - 0.95 * R, Py - 0.12 * R); line(f.cx + 0.7 * R, Py, f.cx + 0.82 * R, Py - 0.1 * R);

  // swing: the J's damped pendulum on entering beat 3, then the ambient sway
  const tJ = timer('spin:J', b >= 2.5, t);
  const pend = tJ >= 0 ? 0.38 * Math.exp(-tJ / 2.4) * Math.cos((TAU * tJ) / 1.9) : 0;
  const rot = pend + 0.02 * Math.sin((TAU * t) / 3.8) * ss(3, 3.6, b);
  const toScreen = (q) => [Px + q[0] * Math.cos(rot) - q[1] * Math.sin(rot), Py + q[0] * Math.sin(rot) + q[1] * Math.cos(rot)];

  // 1, 2: it arrives upside down along the branch, and its head spins the mat, then the button
  const silk = 14 * ss(1, 2, b), a8 = 0.16 * R, c8 = 0.05 * R;
  if (silk > 0) {
    ctx.strokeStyle = P.INK; ctx.lineWidth = 1;
    for (let j = 0; j < Math.ceil(silk); j++) {
      const sc = 1 - (0.5 * j) / 14, part = Math.min(1, silk - j), m = Math.max(2, Math.round(64 * part));
      ctx.beginPath();
      for (let i = 0; i <= m; i++) { const q = (TAU * part * i) / m, x = Px + a8 * sc * Math.sin(q), y = Py + c8 * sc * Math.sin(2 * q); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      al(0.25); ctx.stroke();
    }
  }
  const btn = 0.018 * R * ss(1.6, 2.2, b);
  const hA = ss(0.2, 0.8, b) * (1 - ss(2.4, 2.7, b));
  if (hA > 0.01) {
    const x0 = lerp(1.1 * R, 0, ss(0.3, 1.0, b)), e8 = ss(0.9, 1.2, b) * (1 - ss(2.2, 2.5, b)), q = t * 2.4, sp = th * 0.82, pts = [];
    // drawn mirrored about the branch: upside down, its legs up to the wood
    const hx = Px + x0 + e8 * a8 * Math.sin(q), hy = Py - th * 0.55 * (1 - e8) - e8 * c8 * Math.sin(2 * q);
    pts.push([hx, hy]);
    for (let i = 1; i < 10; i++) { const u = Math.min(1, i / 2.5), bx = Px + x0 + i * sp; pts.push([lerp(hx + i * sp * 0.6, bx, u), Py - th * 0.62 - Math.sin(i * 0.9 - t * 3) * th * 0.08]); }
    ctx.save(); ctx.translate(0, Py); ctx.scale(1, -1); ctx.translate(0, -Py);
    body(pts, th, hA, true);
    ctx.restore();
  }

  // 3 to 5: the J, hanging from the button
  const jA = ss(2.4, 2.7, b) * (1 - ss(5.15, 5.35, b));
  const unbend = ss(5.0, 5.4, b), len = lerp(0.51 * R + 0.11 * R * (150 * Math.PI) / 180, Hs, unbend), ca = ((150 * Math.PI) / 180) * (1 - unbend);
  const J = jLine(R, ca, len, 12);
  if (jA > 0.01) {
    ctx.save(); ctx.translate(Px, Py); ctx.rotate(rot);
    body(J, th, jA, false);
    // the second skin, inside the first
    const s2 = ss(4.2, 4.9, b) * jA;
    if (s2 > 0.01) {
      const off = th * 0.5 - 0.012 * R;
      ctx.setLineDash([3, 4]); ctx.strokeStyle = P.INK; ctx.lineWidth = 1.2; al(s2);
      for (const sd of [-1, 1]) {
        ctx.beginPath();
        for (let i = 0; i < J.length; i++) {
          const a = J[Math.max(0, i - 1)], c = J[Math.min(J.length - 1, i + 1)], dx = c[0] - a[0], dy = c[1] - a[1], d = Math.hypot(dx, dy) || 1;
          const x = J[i][0] - (dy / d) * off * sd, y = J[i][1] + (dx / d) * off * sd; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.stroke();
      }
      ctx.setLineDash([]);
    }
    ctx.restore();
  }

  // 6 to 8: the split, the sleeve, the twist, the fall of the old skin, the hardening
  const shA = ss(5.15, 5.35, b), sp = ss(5.2, 5.9, b), tw = ss(6.5, 6.9, b), Lw = 0.12 * R;
  const tB = timer('spin:barb', tw >= 0.999, t);
  if (shA > 0.01) {
    ctx.save(); ctx.translate(Px, Py); ctx.rotate(rot);
    const yS = lerp((Lw + 1) * sp, 0, tw), yF = yS + (1 - sp) * Hs, xT = 0.03 * R * Math.sin(TAU * 4 * tw) * (1 - tw);
    const A = 0.04 * (1 - ss(7.1, 7.7, b)), sq = (s) => 1 + A * Math.sin(TAU * (3 * s - t / 1.3));
    const lw = lerp(1.6, 2.4, ss(7.1, 7.7, b));
    // the new shell, below the split front
    ctx.save(); ctx.beginPath(); ctx.rect(-R, yF, 2 * R, 2 * R); ctx.clip();
    shellPath(xT, yS, R, K, sq); ctx.fillStyle = P.SLAB; al(shA); ctx.fill(); ctx.strokeStyle = P.INK; ctx.lineWidth = lw; al(shA * 0.95); ctx.stroke();
    const rg = ss(7.1, 7.7, b);
    if (rg > 0.01) {
      ctx.lineWidth = 1.1; al(rg * 0.55 * shA);
      for (const rho of [-0.45, 0, 0.45]) { ctx.beginPath(); for (let i = 0; i <= 24; i++) { const s = 0.12 + (0.76 * i) / 24, x = xT + rho * shellW(s, R, K) * sq(s), y = yS + s * Hs; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
    }
    ctx.restore();
    // the old skin above it: ten rings, bunching to 0.012R as it is worked up; then the wad, which falls
    const wadOn = tB < 0 || !RM;
    const fy = tB >= 0 ? fall(tB, R) : 0, wx = 0.07 * R * tw, spc = Math.max(0.012 * R, yF / 10), rx = lerp(th * 0.5, 0.045 * R, sp), ry = Math.min(rx, spc * 0.75);
    if (wadOn && fy < S.H * 1.5) {
      ctx.save(); ctx.translate(wx, fy + (10 * spc) / 2); ctx.rotate(tB >= 0 ? 1.5 * tB : 0); ctx.translate(0, (-10 * spc) / 2);
      for (let i = 9; i >= 0; i--) {
        const y = (i + 0.5) * spc; if (tB < 0 && y > yF + 1) continue;
        ctx.beginPath(); ctx.ellipse(0, y, rx, ry, 0, 0, TAU); ctx.fillStyle = i % 2 ? P.INK : P.SLAB; al(shA * (i % 2 ? 0.55 : 1)); ctx.fill(); ctx.strokeStyle = P.INK; ctx.lineWidth = 1.2; al(shA * 0.85); ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
    // the barbs set: one white ring at the button
    if (tB >= 0 && tB < 0.5 && !RM) { ctx.strokeStyle = P.WHITE; ctx.lineWidth = 2; al(1 - tB / 0.5); ctx.beginPath(); ctx.arc(Px, Py, 0.06 * R * (tB / 0.5), 0, TAU); ctx.stroke(); }
  }
  if (btn > 0) { ctx.fillStyle = P.INK; al(1); dot(Px, Py, btn); }

  // 4, 5, 10: the four externals at the corners, their static reaching for the J; they let go one by one
  const ex = ss(3.2, 3.8, b) * lerp(0.28, 0.12, ss(4.2, 4.9, b));
  if (ex > 0.005) {
    const px = Math.max(9, R * 0.06), X = S.mobile ? 0.95 : 1.1;
    const EX = [[f.cx - X * R, f.cy - 0.6 * R], [f.cx + X * R, f.cy - 0.6 * R], [f.cx - X * R, f.cy + 0.7 * R], [f.cx + X * R, f.cy + 0.7 * R]];
    const tE = timer('spin:ext', b >= 9.6, t), na = 0.34 * 0.4 * ss(3.3, 3.8, b) * (1 - ss(4.2, 4.9, b));
    const fr = Math.floor(t * 14);
    EX.forEach((q, j) => {
      const tj = tE >= 0 ? tE - 0.25 * j : -1;
      if (tj > 0 && (RM || fall(tj, R) > S.H)) return;
      const y = q[1] + (tj > 0 ? fall(tj, R) : 0);
      if (na > 0.01) {
        const tg = toScreen(J[3 + ((j * 3) % 7)]), dx = tg[0] - q[0], dy = tg[1] - q[1], L = Math.hypot(dx, dy) || 1;
        ctx.strokeStyle = P.INK; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(q[0], q[1]);
        for (let k = 1; k <= 9; k++) { const uu = k / 9, jit = (hash(fr * 1.3 + j * 17 + k * 3.7) - 0.5) * px * 2.4 * Math.sin(Math.PI * uu); ctx.lineTo(q[0] + dx * uu - (dy / L) * jit, q[1] + dy * uu + (dx / L) * jit); }
        al(na * (0.6 + 0.4 * hash(fr + j))); ctx.stroke();
      }
      ctx.save(); ctx.translate(q[0], y); ctx.rotate(tj > 0 ? 1.5 * tj : 0);
      ctx.strokeStyle = P.INK; ctx.lineWidth = 1.7; ctx.lineCap = 'round'; al(ex); icon(j, 0, 0, px * 1.25); ctx.restore();
    });
  }

  // 9, 11: count the walls (the skin, the box, the shell); the first two dim, the third stays
  const mk = ss(8.6, 9.0, b);
  if (mk > 0.01) {
    const my = f.cy + 0.1 * R, gap = 0.3 * R, lit = [ss(9.0, 9.2, b), ss(9.25, 9.45, b), ss(9.5, 9.8, b)], dim = ss(10.3, 11, b);
    for (let j = 0; j < 3; j++) {
      const x = f.cx + (j - 1) * gap, a = mk * lerp(0.12, 0.9, lit[j]) * (j < 2 ? lerp(1, 0.2 / 0.9, dim) : 1);
      ctx.strokeStyle = P.INK; ctx.fillStyle = P.INK; ctx.lineWidth = 1.4; al(a);
      if (j === 0) { ctx.setLineDash([3, 3]); capsule(x, my, 0.075 * R, 0.026 * R); ctx.stroke(); ctx.setLineDash([]); }
      else if (j === 1) { const h = 0.06 * R; ctx.strokeRect(x - h, my - h, 2 * h, 2 * h); for (let k = 0; k < 4; k++) { ctx.save(); ctx.translate(x, my); ctx.rotate((k * Math.PI) / 2); ctx.translate(0, -h - 5); repeatText('OUGHT ', 2 * h + 6, 7); ctx.restore(); } }
      else { shellPath(x, my - 0.08 * R, R, 0.107); ctx.lineWidth = 1.8; ctx.stroke(); }
    }
  }

  // 10: his hang. The monastery and the lighthouse either side of the button line; the compass points up the silk
  const gA = ss(9.6, 10.2, b);
  if (gA > 0.01) {
    const u = 0.07 * R, yb = f.cy + 0.75 * R, mx = Px + 0.5 * R, lx = Px - 0.5 * R, my = yb - 1.15 * u;
    lighthouse(lx, yb, u, gA, ss(9.8, 10.4, b), sweep(t), true, { R, dir: -Math.PI / 2, reveal: gA, a: gA, t });
    ctx.strokeStyle = P.INK; ctx.lineWidth = 1.6; ctx.lineCap = 'round'; al(gA * 0.95); monastery(mx, my + u * 0.25, u);
    ctx.lineWidth = 1.2; al(gA * 0.5); ctx.beginPath(); ctx.arc(mx, my, u * 2.2, 0, TAU); ctx.stroke();
    const an = Math.atan2(Py - my, Px - mx), ca2 = Math.cos(an), sa = Math.sin(an), r1 = u * 2.2, r2 = u * 2.9;
    ctx.beginPath(); ctx.moveTo(mx + ca2 * r1 - sa * u * 0.32, my + sa * r1 + ca2 * u * 0.32); ctx.lineTo(mx + ca2 * r2, my + sa * r2); ctx.lineTo(mx + ca2 * r1 + sa * u * 0.32, my + sa * r1 - ca2 * u * 0.32); ctx.closePath();
    ctx.fillStyle = P.WHITE; al(gA); ctx.fill();
    txt('N', mx + ca2 * u * 3.5, my + sa * u * 3.5, gA * 0.9);
  }

  // readouts
  const y1 = f.cy + 1.02 * R;
  const hang = Math.round(26 * ss(3.2, 4.2, b));
  txt('hang: ' + hang + ' h', f.cx, y1, ss(3.2, 3.6, b) * (1 - ss(5.2, 5.6, b)) * 0.8);
  const set = ss(7.1, 7.7, b);
  txt(set > 0.98 ? 'shell: set' : 'shell: setting', f.cx, y1, ss(6.95, 7.2, b) * (1 - ss(8.4, 8.8, b)) * 0.8);
}
