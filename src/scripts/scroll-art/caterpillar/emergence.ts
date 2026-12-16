// @ts-nocheck
/**
 * XII · Emergence (build spec, "XII · Emergence"). The shell hangs at
 * k = 0.7 from the button, as The Spin left it. It goes clear, its seams
 * show, glow and part (along the drawn seams only, unlike The Wall's
 * random crack) while the OUGHT box beside it stays closed. The butterfly
 * comes out crumpled, opens its wings as the veins fill, lets four red
 * drops fall, opens and closes its wings; the four lamps aim at it and go
 * out; the gold band lights and the colour comes to full; it flies; the
 * empty shell is mounted beside the gold lighthouse; nine marks recap the
 * piece and go into the shell; the stage fades to the ground colour.
 */
import { ctx, P, S, TAU, RM, clamp, lerp, ss, hash, frac, tri, al, txt, line, dot, repeatText, timer, bloom, unbloom, pulse, LP, hexMix } from './core';
import { body, lampCone, lighthouse, sweep, leafY } from './acts12';
import { shellPath, shellW, PINHOLES, wingMap, WING_BASE, VEINS, RGB, css, sat, mix3, structural, goldDot, SAFFRON, VERMILION, VEIN } from './shell';

const K = 0.7;
const fallY = (tau, R) => 0.5 * 1.8 * R * tau * tau;
let lampWords = null;

function colourOf(c, s, t) {
  if (!c.fin) c.fin = RGB(c.col);
  const base = c.patch ? structural(c.x, c.y, t).c : c.fin;
  return css(sat(base, s));
}
function satOf(c, b) {
  const all = lerp(0.35, 1, ss(10.9, 11.6, b));
  return c.saffron ? Math.max(all, lerp(0.35, 1, ss(10.3, 10.8, b))) : all;
}

/** The butterfly at thorax (x, y): wing size wsz (of The Discs' wing), each wing's x-scale xs, expansion E, the pump. */
function adult(x, y, R, wsz, xs, E, a, b, t, rot) {
  const M = wingMap(), cr = 0.02 * R * (1 - E), sw = Math.max(1.2, M.sw * R * wsz), sh = Math.max(1.2, M.sh * R * wsz);
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0);
  const pump = 1 + 0.01 * Math.sin(TAU * 1.1 * t) * ss(5.3, 5.8, b);
  ctx.scale(pump, pump);
  // the wings
  for (const c of M.scales) {
    const px = c.x * xs * wsz * R + cr * (c.h - 0.5) * 2, py = (c.y + 0.17) * wsz * R + cr * (hash(c.h * 91.7) - 0.5) * 2;
    ctx.fillStyle = colourOf(c, satOf(c, b), t); al(a * 0.92); ctx.fillRect(px - (sw * Math.abs(xs)) / 2, py - sh / 2, sw * Math.max(0.15, Math.abs(xs)), sh);
  }
  // the veins fill from the base
  const vf = Math.pow(E, 0.8);
  if (vf > 0.01) {
    ctx.strokeStyle = VEIN; ctx.lineWidth = 2; ctx.lineCap = 'round'; al(a * 0.9);
    for (let w = 0; w < 2; w++) for (const side of [-1, 1]) for (const v of VEINS[w]) {
      const [bx, by] = WING_BASE[w], ex = bx + (v[0] - bx) * vf, ey = by + (v[1] - by) * vf;
      line(side * bx * xs * wsz * R, (by + 0.17) * wsz * R, side * ex * xs * wsz * R, (ey + 0.17) * wsz * R);
    }
  }
  // the body: head, thorax, the abdomen thinning as it pumps the wings
  const ah = lerp(0.11, 0.06, E) * R;
  ctx.strokeStyle = P.INK; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.ellipse(0, 0.04 * R + 0.1 * R, ah / 2, 0.1 * R, 0, 0, TAU); ctx.fillStyle = P.SLAB; al(a); ctx.fill(); al(a * 0.9); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, 0, 0.035 * R, 0.05 * R, 0, 0, TAU); ctx.fillStyle = P.HEAD; al(a); ctx.fill(); al(a * 0.9); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -0.065 * R, 0.022 * R, 0, TAU); ctx.fillStyle = P.HEAD; al(a); ctx.fill(); al(a * 0.9); ctx.stroke();
  ctx.lineWidth = 1.2; al(a * 0.8);
  for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 0.01 * R, -0.085 * R); ctx.quadraticCurveTo(sd * 0.03 * R, -0.15 * R, sd * 0.06 * R, -0.18 * R); ctx.stroke(); }
  ctx.restore();
}

/* The nine recap marks, drawn in a unit box of side m about (0, 0). */
function mark(j, m, t, a, R) {
  ctx.strokeStyle = P.INK; ctx.fillStyle = P.INK; ctx.lineWidth = 1.2; al(a);
  const h = m / 2;
  if (j === 0) { ctx.beginPath(); for (let i = 0; i <= 12; i++) { const x = -h + (i * m) / 12, y = h * 0.4 + Math.sin(i * 0.6) * m * 0.05; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); for (let i = 0; i < 4; i++) dot(-h * 0.2 + i * m * 0.09, h * 0.22, m * 0.045); }
  else if (j === 1) { ctx.beginPath(); for (let i = 0; i <= 24; i++) { const x = -h + (i * m) / 24, y = -Math.sin((i / 24) * TAU * 1.5) * h * 0.5; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
  else if (j === 2) { ctx.beginPath(); for (let i = 0; i <= 30; i++) { const s = i / 30, r = (0.1 + 0.82 * s) * h * 0.9, th = 0.8 + s * 5.2; i ? ctx.lineTo(r * Math.cos(th), r * Math.sin(th)) : ctx.moveTo(r * Math.cos(th), r * Math.sin(th)); } ctx.stroke(); }
  else if (j === 3) { line(0, -h, 0, h * 0.2); dot(0, h * 0.2, m * 0.08); }
  else if (j === 4) { shellPath(0, -0.45 * m, m, 0.6); ctx.stroke(); }
  else if (j === 5) { for (let i = 0; i < 16; i++) dot((hash(i * 3.1) - 0.5) * m * 0.8, (hash(i * 7.3) - 0.5) * m * 0.8, 1.1); }
  else if (j === 6) { const br = (x, y, an, l, d) => { if (d > 3) return; const x2 = x + Math.cos(an) * l, y2 = y + Math.sin(an) * l; line(x, y, x2, y2); br(x2, y2, an - 0.5, l * 0.66, d + 1); br(x2, y2, an + 0.45, l * 0.66, d + 1); }; br(0, h * 0.9, -Math.PI / 2, m * 0.34, 0); }
  else if (j === 7) goldDot(0, 0, m * 0.12, a, pulse(t));
  else {
    const cols = [SAFFRON, VERMILION];
    for (const sd of [-1, 1]) for (let w = 0; w < 2; w++) {
      ctx.beginPath(); ctx.ellipse(sd * m * (w ? 0.18 : 0.22), w ? m * 0.14 : -m * 0.1, m * (w ? 0.15 : 0.22), m * (w ? 0.13 : 0.15), sd * (w ? 0.4 : -0.5), 0, TAU);
      ctx.fillStyle = cols[w]; al(a); ctx.fill();
    }
    ctx.fillStyle = P.INK; al(a); ctx.fillRect(-1, -m * 0.25, 2, m * 0.5);
  }
}

export function sceneEmergence(b, t, dt, f) {
  const fade = 1 - ss(15.1, 15.8, b);
  if (fade <= 0.001) return;
  S.GA *= fade;
  const R = f.R, cx = f.cx, cy = f.cy, Px = cx, Py = cy - 0.95 * R, Hs = 1.5 * R * K, mid = Py + Hs / 2, M = wingMap();
  const rot = lerp(0.02 * Math.sin((TAU * t) / 3.8), 0.06 * Math.sin((TAU * t) / 2.6), ss(12.6, 13, b));
  const toS = (x, y) => [Px + x * Math.cos(rot) - y * Math.sin(rot), Py + x * Math.sin(rot) + y * Math.cos(rot)];

  // the branch and the button
  ctx.strokeStyle = P.INK; ctx.lineCap = 'round'; ctx.lineWidth = 2.4; al(0.8); line(cx - 1.15 * R, Py, cx + 1.15 * R, Py);
  ctx.lineWidth = 1.6; al(0.6); line(cx - 0.8 * R, Py, cx - 0.95 * R, Py - 0.12 * R); line(cx + 0.7 * R, Py, cx + 0.82 * R, Py - 0.1 * R);
  ctx.fillStyle = P.INK; al(1); dot(Px, Py, 0.018 * R);

  // 7: the ground line; the four red drops land there and stay
  const gY = cy + 1.05 * R, gl = ss(6.3, 6.7, b);
  if (gl > 0.01) { ctx.strokeStyle = P.INK; ctx.lineWidth = 1.2; al(gl * 0.3); line(cx - 1.1 * R, gY, cx + 1.1 * R, gY); }

  ctx.save(); ctx.translate(Px, Py); ctx.rotate(rot);
  const open = 0.5 * ss(3.4, 4, b), hinge = 0.55 * Hs, sw = ss(2.2, 3, b);
  // 1 to 4: the folded wings inside, at 35% saturation, pleated; the body swells with air
  const padA = ss(0.1, 0.6, b) * (1 - ss(4.4, 4.8, b));
  if (padA > 0.01) {
    const sc = 1 + 0.09 * sw + 0.012 * Math.sin(TAU * 1.5 * t) * ss(2.2, 2.6, b), y0 = hinge * 0.82;
    const pw = Math.max(1.2, M.sw * R * 0.28), ph = Math.max(1.2, M.sh * R * 0.28);
    ctx.save(); ctx.translate(0, y0); ctx.scale(sc, sc);
    for (const c of M.scales) {
      const xs = 0.28 * c.x, ys = 0.28 * c.y, x = (0.3 * xs + 0.02 * tri(8 * ys)) * R, y = ys * R;
      ctx.fillStyle = colourOf(c, 0.35, t); al(padA * 0.9); ctx.fillRect(x - pw / 2, y - ph / 2, pw, ph);
    }
    ctx.restore();
  }
  // the shell: clear from 1; at 4 the two halves below the hinge swing apart along the front seam
  const fillA = lerp(0.92, 0.08, ss(0.2, 1, b)), seamA = ss(1.4, 2, b), glow = ss(3.2, 3.6, b);
  const halves = [[-1, open / 2], [1, -open / 2]];
  // the upper part
  ctx.save(); ctx.beginPath(); ctx.rect(-R, -1, 2 * R, hinge + 1); ctx.clip();
  shellPath(0, 0, R, K); ctx.fillStyle = P.SLAB; al(fillA); ctx.fill(); ctx.strokeStyle = P.INK; ctx.lineWidth = 2.4; al(0.9); ctx.stroke();
  ctx.restore();
  for (const [sd, an] of halves) {
    ctx.save(); ctx.translate(0, hinge); ctx.rotate(an); ctx.translate(0, -hinge);
    ctx.beginPath(); ctx.rect(sd < 0 ? -R : 0, hinge, R, Hs); ctx.clip();
    shellPath(0, 0, R, K); ctx.fillStyle = P.SLAB; al(fillA); ctx.fill(); ctx.strokeStyle = P.INK; ctx.lineWidth = 2.4; al(0.9); ctx.stroke();
    // 2, 4: the seams (dotted), then glowing
    if (seamA > 0.01) {
      ctx.save(); ctx.setLineDash(glow > 0.5 ? [] : [2, 4]); ctx.strokeStyle = glow > 0 ? hexMix(P.INK, P.WHITE, glow) : P.INK; ctx.lineWidth = 1.6; bloom(10 * glow, P.WHITE); al(seamA);
      ctx.beginPath(); ctx.moveTo(0, hinge); ctx.lineTo(0, Hs); ctx.stroke();
      const y86 = 0.86 * Hs, w86 = shellW(0.86, R, K);
      ctx.beginPath(); ctx.moveTo(sd * w86, y86); ctx.quadraticCurveTo(sd * w86 * 0.5, y86 + 0.04 * R, 0, y86 + 0.03 * R); ctx.stroke();
      unbloom(); ctx.restore();
    }
    ctx.restore();
  }
  // 3: air in at the eighteen pinholes, three dots a second each
  const air = ss(2.2, 2.6, b) * (1 - ss(3.3, 3.7, b));
  if (air > 0.01) {
    ctx.fillStyle = P.INK;
    PINHOLES.forEach(([x, y, a], i) => { const ph = frac(3 * t + i * 0.37), d = 0.05 * R * ph; al(air * (1 - ph) * 0.8); dot(x * K * R + Math.cos(a) * d, Hs / 2 + y * K * R + Math.sin(a) * d, 1.6); });
  }
  // 10: the gold band on the shell: twelve on an arc at s = 0.18, four lower; lit 60 ms apart
  const tBand = timer('em:band', b >= 9.8, t);
  if (tBand >= 0) {
    const w18 = shellW(0.18, R, K), w42 = shellW(0.42, R, K), pts = [];
    for (let i = 0; i < 12; i++) { const x = -0.8 * w18 + (1.6 * w18 * i) / 11; pts.push([x, 0.18 * Hs + 0.015 * R * (1 - (x / (0.8 * w18)) ** 2)]); }
    for (const q of [-0.62, -0.3, 0.3, 0.62]) pts.push([q * w42, 0.42 * Hs]);
    pts.forEach(([x, y], i) => { const a = clamp((tBand - 0.06 * i) / 0.1, 0, 1); if (a > 0) goldDot(x, y, 0.012 * R, a, pulse(t)); });
  }
  ctx.restore();

  // 4: the OUGHT box from Act I, closed, no seam anywhere on it
  const box = ss(3.6, 4, b) * (1 - ss(5, 5.6, b));
  if (box > 0.01) {
    const h = 0.081 * R, bx = cx + (S.mobile ? 0.62 : 0.55) * R, by = mid, px = 6;
    ctx.strokeStyle = P.INK; ctx.fillStyle = P.INK; ctx.lineWidth = 1.3; al(box * 0.85); ctx.strokeRect(bx - h, by - h, 2 * h, 2 * h);
    for (let k = 0; k < 4; k++) { ctx.save(); ctx.translate(bx, by); ctx.rotate((k * Math.PI) / 2); ctx.translate(0, -h - px * 0.8); al(box * 0.6); repeatText('OUGHT ', 2 * h + px, px); ctx.restore(); }
  }

  // 5 to 12: the butterfly
  const tOut = timer('em:out', b >= 4.6, t), aA = ss(4.6, 5, b) * (1 - ss(12.6, 12.9, b));
  const [Tx, Ty] = toS(0, Hs + 0.06 * R);
  if (aA > 0.01) {
    const E = ss(5.3, 7.5, b), fly = ss(11.6, 12.8, b), flyOn = ss(11.6, 11.8, b);
    let xs = lerp(1, Math.cos(0.6 + 0.6 * Math.sin((TAU * t) / 5)), ss(7.3, 7.8, b));
    xs = lerp(xs, Math.cos(0.9 * Math.sin(TAU * 4 * t)), flyOn);
    const wsz = lerp(0.3, 1, E) * 0.5 * lerp(1, 0.55, ss(11.6, 12, b));
    let x = Tx, y = Ty;
    if (fly > 0) {
      const lead = 1 - ss(0, 0.25, fly);
      x = cx + 0.5 * R * Math.sin(TAU * fly); y = cy - 0.6 * R * fly + 0.08 * R * Math.sin(TAU * 3 * fly) + (Ty - cy) * lead;
      x = lerp(Tx, x, ss(0, 0.05, fly));
    }
    adult(x, y, R, wsz, xs, E, aA, b, t, fly > 0 ? 0 : rot);
    // legs gripping the shell while it hangs
    if (fly <= 0) { ctx.strokeStyle = P.INK; ctx.lineWidth = 1.2; al(aA * 0.8); for (const sd of [-1, 1]) line(Tx + sd * 0.02 * R, Ty - 0.02 * R, Tx + sd * 0.045 * R, Ty - 0.07 * R); }
  }
  // 7: the drops, 0.5 s apart, from the abdomen tip; they land and stay
  const tD = timer('em:drops', b >= 6.6, t);
  if (tD >= 0) {
    const tipY = Ty + 0.24 * R;
    for (let j = 0; j < 4; j++) {
      const tj = tD - 0.5 * j; if (tj < 0) continue;
      const x = cx + (j - 1.5) * 0.035 * R, y = tipY + fallY(tj, R);
      ctx.fillStyle = P.MECONIUM;
      if (y >= gY) { al(0.9); ctx.beginPath(); ctx.ellipse(x, gY, 0.02 * R, 0.006 * R, 0, 0, TAU); ctx.fill(); }
      else { al(0.9); ctx.beginPath(); ctx.ellipse(x, y, 0.007 * R, 0.01 * R, 0, 0, TAU); ctx.fill(); }
    }
  }
  // 9: the four lamps from The Ought aim at the wings, then go out one at a time
  const lampOn = ss(8.3, 8.8, b);
  if (lampOn > 0.01) {
    if (!lampWords) lampWords = [...document.querySelectorAll('[data-cbu-word="lamp"]')].map((el) => el.textContent.trim());
    const Cx = Tx, Cy = Ty + 0.08 * R, s = 0.3 * R, d = 0.8 * R, lo = d + LP() * 1.6;
    for (let k = 0; k < 4; k++) {
      const la = lampOn * (1 - ss(9.45 + 0.1 * k, 9.55 + 0.1 * k, b)); if (la < 0.01) continue;
      lampCone(Cx, Cy, k, s, d, la);
      const w = lampWords[k] || '';
      if (k === 0) txt(w, Cx, Cy - lo, la * 0.75);
      else if (k === 2) txt(w, Cx, Cy + lo, la * 0.75);
      else { ctx.save(); ctx.translate(Cx + (k === 1 ? lo : -lo), Cy); ctx.rotate(k === 1 ? Math.PI / 2 : -Math.PI / 2); txt(w, 0, 0, la * 0.75); ctx.restore(); }
    }
  }
  // 12: three flowers on its way, and the leaf from the hero with one egg
  const fl = ss(11.5, 11.9, b) * (1 - ss(12.8, 13.2, b));
  if (fl > 0.01) {
    for (const p of [0.3, 0.55, 0.8]) {
      const x = cx + 0.5 * R * Math.sin(TAU * p), y = cy - 0.6 * R * p + 0.08 * R * Math.sin(TAU * 3 * p) + 0.14 * R, r = 0.03 * R;
      ctx.strokeStyle = P.INK; ctx.lineWidth = 1.3; al(fl * 0.8);
      for (let k = 0; k < 5; k++) { const a = (k * TAU) / 5; ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.8, r * 0.45, a, 0, TAU); ctx.stroke(); }
      ctx.fillStyle = P.INK; dot(x, y, r * 0.35); line(x, y + r * 1.6, x, y + r * 4);
    }
  }
  const lf = ss(11.8, 12.2, b) * (1 - ss(12.9, 13.3, b));
  if (lf > 0.01) {
    const y0 = cy + 1.18 * R, A = S.mobile ? 10 : 16, x0 = Math.max(0, cx - 1.3 * R), x1 = Math.min(S.W, cx + 1.3 * R);
    ctx.strokeStyle = P.INK; ctx.lineWidth = 1.5; al(lf * 0.4); ctx.beginPath(); for (let x = x0; x <= x1; x += 6) { const y = leafY(x, y0, A); x === x0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke();
    const eg = ss(12.4, 12.7, b), ex = cx - 0.45 * R;
    if (eg > 0) { ctx.fillStyle = P.INK; al(lf * eg); ctx.beginPath(); ctx.ellipse(ex, leafY(ex, y0, A) - 4, 2.6, 3.6, 0, 0, TAU); ctx.fill(); }
  }

  // 13: the mount: a frame and a blank plate draw in; the gold lighthouse at its lower corner, its lamp passing over the shell
  const mt = ss(12.8, 13.4, b);
  if (mt > 0.001) {
    const w = 0.9 * R, h = 1.5 * R, x0 = cx - w / 2, y0 = mid - h / 2, per = 2 * (w + h);
    ctx.save(); ctx.strokeStyle = P.INK; ctx.lineWidth = 1.2; ctx.setLineDash([per * mt, per]); al(0.8); ctx.strokeRect(x0, y0, w, h); ctx.restore();
    ctx.strokeStyle = P.INK; ctx.lineWidth = 1.2; al(mt * 0.8); ctx.strokeRect(cx - 0.15 * R, y0 + h - 0.11 * R, 0.3 * R, 0.05 * R);
    const u = 0.07 * R, lx = cx - 0.33 * R, ly = y0 + h - 0.03 * R, th = sweep(t), dir = Math.atan2(mid - (ly - 2.55 * u), cx - lx), lamp = ss(13.0, 13.4, b);
    // its light stays inside the mount
    ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, w, h); ctx.clip();
    lighthouse(lx, ly, u, mt, lamp, th, true, { R, dir, reveal: mt, a: mt, t });
    ctx.restore();
    // the shell's edge answers the beam
    const gl2 = Math.pow(Math.max(0, Math.cos(th)), 8) * lamp;
    if (gl2 > 0.01) { ctx.save(); ctx.translate(Px, Py); ctx.rotate(rot); bloom(10, P.WHITE); shellPath(0, 0, R, K); ctx.strokeStyle = P.WHITE; ctx.lineWidth = 1.6; al(gl2 * 0.8); ctx.stroke(); unbloom(); ctx.restore(); }
  }

  // 14, 15: nine marks along the bottom, one a sentence of the recap; then they go into the shell
  const row = ss(12.9, 13.1, b);
  if (row > 0.01) {
    const m = 0.16 * R, gap = 0.19 * R, ry = cy + 0.6 * R, e = ss(14.2, 15, b);
    for (let j = 0; j < 9; j++) {
      const lit = ss(13.1 + 0.09 * j, 13.2 + 0.09 * j, b), x = lerp(cx + (j - 4) * gap, Px, e), y = lerp(ry, mid, e), s = 1 - e;
      if (s < 0.01) continue;
      ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
      ctx.strokeStyle = P.INK; ctx.lineWidth = 1; al(row * 0.3); ctx.strokeRect(-m / 2, -m / 2, m, m);
      ctx.beginPath(); ctx.rect(-m / 2, -m / 2, m, m); ctx.clip();
      mark(j, m * 0.82, t, row * lerp(0.15, 0.95, lit), R);
      ctx.restore();
    }
  }

  // readouts
  const y1 = cy + 0.86 * R;
  if (tOut >= 0) { const sec = RM ? 48 : Math.min(48, Math.floor(tOut * 12)); txt('0:' + String(sec).padStart(2, '0'), cx, y1, ss(4.6, 4.9, b) * (1 - ss(5.8, 6.2, b)) * 0.8); }
  txt(Math.round(4 * ss(7.2, 8.2, b)) + ' h', cx, y1, ss(7.2, 7.5, b) * (1 - ss(8.4, 8.8, b)) * 0.8);
}
