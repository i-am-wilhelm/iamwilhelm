// @ts-nocheck
/**
 * XI · The Memory (build spec, "XI · The Memory"). Ink line again, with
 * one gold mark. A Y-shaped tube for beats 1 to 4: the caterpillar learns
 * to turn from a smell, the drawing goes under the broth, and the moth
 * turns up the same arm along the same path. Then a life line for beats 5
 * to 10: two dots cross the chrysalis block and only the one taught late
 * keeps its gold-cored mark; past the study's end the line is drawn by
 * hand; the essay's quoted word comes apart in the dark; three gold-cored
 * dots lead five dim ones; one breathing line from caterpillar to moth.
 */
import { ctx, P, S, TAU, RM, clamp, lerp, ss, hash, frac, al, txt, line, dot, timer, bloom, unbloom, LP } from './core';
import { body } from './acts12';
import { shellPath } from './shell';
import { brothInit, brothDraw } from './broth';

const S35 = Math.sin((35 * Math.PI) / 180), C35 = Math.cos((35 * Math.PI) / 180);

/* The moth: a body dot and two triangle wings, the wings beating at angle 0.6 sin(2π·3t). */
export function moth(x, y, s, t, a, heading = -Math.PI / 2) {
  const w = 0.6 * Math.sin(TAU * 3 * t);
  ctx.save(); ctx.translate(x, y); ctx.rotate(heading + Math.PI / 2);
  ctx.fillStyle = P.INK; ctx.strokeStyle = P.INK; ctx.lineWidth = 1.3;
  for (const sd of [-1, 1]) {
    const sx = Math.cos(w);
    ctx.beginPath(); ctx.moveTo(0, -s * 0.2); ctx.lineTo(sd * s * 1.1 * sx, -s * 0.55); ctx.lineTo(sd * s * 0.8 * sx, s * 0.55); ctx.closePath(); al(a * 0.35); ctx.fill(); al(a * 0.9); ctx.stroke();
  }
  ctx.beginPath(); ctx.ellipse(0, 0, s * 0.18, s * 0.6, 0, 0, TAU); al(a); ctx.fill();
  ctx.restore();
}

function bez(p0, p1, p2, p3, u) {
  const v = 1 - u;
  return [v * v * v * p0[0] + 3 * v * v * u * p1[0] + 3 * v * u * u * p2[0] + u * u * u * p3[0], v * v * v * p0[1] + 3 * v * v * u * p1[1] + 3 * v * u * u * p2[1] + u * u * u * p3[1]];
}

let word = null;
const parts = Array.from({ length: 60 }, (_, i) => [hash(i * 1.7) * TAU, 0.03 + 0.09 * hash(i * 2.9)]);
const FOL = { init: false, d: [] };

export function sceneMemory(b, t, dt, f) {
  const R = f.R, cx = f.cx, cy = f.cy, X = (x) => cx + x * R, Y = (y) => cy + y * R;
  const fold = ss(4.0, 4.5, b), yA = 1 - ss(4.2, 4.5, b), sq = 1 - fold;

  /* ---------- the Y (beats 1 to 4) ---------- */
  if (yA > 0.01) {
    ctx.save(); ctx.translate(0, cy); ctx.scale(1, Math.max(0.001, sq)); ctx.translate(0, -cy);
    const hw = 0.07, armL = [-S35, -C35], armR = [S35, -C35];
    const tipL = [armL[0] * 0.7, armL[1] * 0.7], tipR = [armR[0] * 0.7, armR[1] * 0.7];
    // walls: stem, arms, the crotch between them
    const nL = [-C35, S35], nR = [C35, S35]; // outward normals of the two arms
    const outerL = (y) => [-hw, y], crossL = [-hw, (-hw - nL[0] * hw) / armL[0] * armL[1] + nL[1] * hw];
    const crossR = [hw, crossL[1]], crotch = [0, -hw / S35];
    ctx.strokeStyle = P.INK; ctx.lineWidth = 1.4; ctx.lineCap = 'round'; al(yA * 0.85);
    const P2 = (q) => [X(q[0]), Y(q[1])];
    const seg = (a, c) => { const p = P2(a), q = P2(c); line(p[0], p[1], q[0], q[1]); };
    seg([-hw, 0.8], crossL); seg(crossL, [tipL[0] + nL[0] * hw, tipL[1] + nL[1] * hw]);
    seg([hw, 0.8], crossR); seg(crossR, [tipR[0] + nR[0] * hw, tipR[1] + nR[1] * hw]);
    seg(crotch, [tipL[0] - nL[0] * hw, tipL[1] - nL[1] * hw]); seg(crotch, [tipR[0] - nR[0] * hw, tipR[1] - nR[1] * hw]);
    txt('the smell', X(tipL[0]), Y(tipL[1]) - LP() * 1.6, yA * 0.75);
    txt('clean air', X(tipR[0]), Y(tipR[1]) - LP() * 1.6, yA * 0.75);
    // the air: dashes moving toward the stem at 24px a second; the smell rides the left arm as puffs
    const v = 24 / R, Larm = 0.7, Lstem = 0.8, sp = 0.07;
    const along = (side, l) => (l < Larm ? [side * S35 * (Larm - l), -C35 * (Larm - l)] : [side * 0.022, l - Larm]);
    ctx.lineWidth = 1.2; al(yA * 0.35);
    for (const side of [-1, 1]) for (let l = frac((t * v) / sp) * sp; l < Larm + Lstem; l += sp) { const a = along(side, l), c = along(side, l + 0.02); seg(a, c); }
    const puffGap = 1.5 * v, pa = yA * 0.25;
    ctx.fillStyle = P.INK;
    for (let l = frac((t * v) / puffGap) * puffGap; l < Larm + Lstem; l += puffGap) { const q = along(-1, l); al(pa); dot(X(q[0]), Y(q[1]), 0.03 * R); }

    // 2: conditioning, then the turn up the clean arm (a cubic, looping every 5 s)
    const S0 = [0, 0.5], C1 = [0, 0.12], C2 = [0.03, -0.05], E = [S35 * 0.42, -C35 * 0.42];
    const walk = ss(1.6, 2, b), cA = ss(0.6, 1, b) * (1 - ss(2.4, 2.6, b)), mA = ss(2.6, 2.8, b);
    const tC = timer('mem:cond', b >= 0.9, t), tW = timer('mem:walk', walk > 0.5, t), tM = timer('mem:moth', b >= 2.6, t);
    const pathU = (tt) => (tt < 0 ? 0 : RM ? 1 : ss(0, 3.5, tt % 5));
    // the path, dashed once it has been walked; lit at 4
    const pathA = ss(2.0, 2.4, b);
    if (pathA > 0.01) {
      const lit = ss(3.3, 4, b);
      ctx.save(); ctx.setLineDash(lit > 0.5 ? [] : [4, 5]); ctx.strokeStyle = lit > 0 ? P.WHITE : P.INK; ctx.lineWidth = lerp(1.2, 2, lit); al(yA * Math.max(pathA * 0.5, lit));
      ctx.beginPath(); for (let i = 0; i <= 40; i++) { const q = P2(bez(S0, C1, C2, E, i / 40)); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); } ctx.stroke(); ctx.restore();
    }
    if (cA > 0.01) {
      const u = walk > 0.5 ? pathU(tW) : 0, th = 0.06 * R, pts = [];
      for (let i = 0; i < 5; i++) { const uu = u - i * 0.07; const q = uu >= 0 ? bez(S0, C1, C2, E, uu) : [0, 0.5 - uu * 0.55]; pts.push(P2(q)); }
      body(pts, th, cA, true);
      // the shock: 0.3 s after each puff reaches it, for 0.12 s
      if (walk <= 0.5 && tC >= 0 && !RM) {
        const ph = (tC % 1.5);
        if (ph > 0.3 && ph < 0.42) {
          ctx.strokeStyle = P.WHITE; ctx.lineWidth = 2; al(cA); ctx.beginPath();
          const [x0, y0] = pts[2]; for (let k = 0; k <= 6; k++) { const x = x0 - th * 1.2 + (k * th * 2.4) / 6, y = y0 + (k % 2 ? -1 : 1) * th * 0.35; k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
        }
      }
      txt('pairings: ' + (tC < 0 ? 0 : RM ? 12 : Math.min(12, Math.floor(tC / 1.5))), cx, Y(0.95), cA * ss(0.9, 1.2, b) * 0.8);
    }
    if (mA > 0.01) {
      const u = pathU(tM), q = bez(S0, C1, C2, E, u), q2 = bez(S0, C1, C2, E, Math.min(1, u + 0.02)), hd = Math.atan2(q2[1] - q[1], q2[0] - q[0] || 1e-6);
      moth(X(q[0]), Y(q[1]), 0.05 * R, t, mA * yA, u >= 1 ? -Math.PI / 2 + 0.6 : hd);
    }
    ctx.restore();
  }

  // 3: under the broth and back
  const under = Math.sin(Math.PI * ss(2.2, 2.9, b));
  if (under > 0.01) {
    brothInit();
    ctx.fillStyle = P.BG; al(under * 0.85); ctx.fillRect(0, 0, S.W, S.H);
    brothDraw(cx, cy, R, 0.1 * 0.3 * under);
    txt('days in the dark: ' + Math.round(30 * ss(2.2, 2.9, b)), cx, Y(0.95), ss(2.2, 2.4, b) * (1 - ss(3.2, 3.5, b)) * 0.8);
  } else if (b > 2.9 && b < 3.5) txt('days in the dark: 30', cx, Y(0.95), (1 - ss(3.2, 3.5, b)) * 0.8);

  /* ---------- the life line (beats 5 to 10) ---------- */
  const lA = ss(4.2, 4.6, b);
  if (lA > 0.01) {
    const px = (p) => X(-1 + 2 * p), jitA = ss(5.3, 6, b), fr = Math.floor(t * 6), unbroken = ss(9.3, 10, b), rest = 1 - unbroken;
    const jy = (x, k) => (x > px(0.84) ? (hash(k * 1.31 + fr * 7.7) - 0.5) * 2.4 * jitA : 0);
    // the line
    const lw = lerp(1.4, 1.6 + 0.8 * Math.sin((TAU * t) / 6), unbroken);
    ctx.strokeStyle = P.INK; ctx.lineWidth = lw; ctx.lineCap = 'round'; al(lA * 0.9); ctx.beginPath();
    for (let k = 0, x = px(0); x <= px(1) + 0.1; k++, x += 6) { const y = cy + jy(x, k); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.stroke();
    // the instar ticks; the last two brighten at 7
    const tk = ss(6.3, 7, b);
    [0.08, 0.18, 0.28, 0.38, 0.48].forEach((p, i) => { ctx.lineWidth = 1.6; al(lA * rest * (i < 3 ? lerp(0.8, 0.3, tk) : lerp(0.8, 1, tk))); line(px(p), cy - 0.04 * R, px(p), cy + 0.04 * R); });
    // the chrysalis block, with the shell inside
    const bx0 = px(0.52), bx1 = px(0.8), bh = 0.1 * R;
    ctx.fillStyle = P.SLAB; al(lA * rest); ctx.fillRect(bx0, cy - bh, bx1 - bx0, 2 * bh);
    ctx.save(); ctx.translate((bx0 + bx1) / 2, cy); ctx.rotate(-Math.PI / 2); shellPath(0, -(bx1 - bx0) * 0.36, R, ((bx1 - bx0) * 0.72) / (1.5 * R)); ctx.restore();
    ctx.strokeStyle = P.INK; ctx.lineWidth = 1.3; al(lA * rest * 0.7); ctx.stroke();
    ctx.lineWidth = 1.4; al(lA * rest * 0.8); ctx.strokeRect(bx0, cy - bh, bx1 - bx0, 2 * bh);
    // 6: where the study ends
    if (jitA > 0.01) {
      ctx.save(); ctx.setLineDash([4, 5]); ctx.lineWidth = 1.3; al(jitA * rest * 0.8); line(px(0.84), cy - 0.32 * R, px(0.84), cy + 0.32 * R); ctx.restore();
      txt('the study ends here', px(0.84), cy - 0.32 * R - LP(), jitA * rest * 0.8);
    }
    // 5: the two dots. Taught at the fifth tick (gold core, through the block and out) and at the third (mark lost in the block)
    const pos = ss(4.3, 5.8, b), dA = lA * (1 - ss(8.6, 9.1, b));
    if (dA > 0.01) {
      const x = px(pos), late = pos >= 0.48, early = pos >= 0.28, ea = 1 - ss(0.55, 0.75, pos);
      const y1 = cy - 0.04 * R + (x > px(0.84) ? jy(x, 1) : 0), y2 = cy + 0.04 * R + (x > px(0.84) ? jy(x, 2) : 0);
      ctx.fillStyle = P.INK; al(dA); dot(x, y1, 5); dot(x, y2, 5);
      if (late) { ctx.save(); bloom(14, P.GOLD); ctx.fillStyle = P.GOLD; al(dA); dot(x, y1, 3); unbloom(); ctx.restore(); ctx.strokeStyle = P.INK; ctx.lineWidth = 1.3; al(dA * 0.7); ctx.beginPath(); ctx.arc(x, y1, 9, 0, TAU); ctx.stroke(); }
      if (early && ea > 0.01) { ctx.strokeStyle = P.INK; ctx.lineWidth = 1.3; al(dA * 0.7 * ea); ctx.beginPath(); ctx.arc(x, y2, 9, 0, TAU); ctx.stroke(); }
    }
    // 8: the quoted word drifts into the block and comes apart there
    const tWd = timer('mem:word', b >= 7.6 && b < 8.9, t);
    if (tWd >= 0 && !RM) {
      if (!word) { const el = document.querySelector('[data-cbu-word="worthy"]'); word = el ? el.textContent.trim() : ''; }
      const bc = (bx0 + bx1) / 2, x0 = bx0 - 0.2 * R, dur = (bc - x0) / (0.08 * R);
      if (tWd < dur) txt(word, x0 + 0.08 * R * tWd, cy - 0.16 * R + 0.12 * R * (tWd / dur), 0.8, 'center', LP());
      else if (tWd < dur + 1.5) { const e = (tWd - dur) / 1.5; ctx.fillStyle = P.INK; for (const [a, v] of parts) { al(0.8 * (1 - e)); ctx.fillRect(bc + Math.cos(a) * v * R * e * 1.4 - 1, cy - 0.04 * R + Math.sin(a) * v * R * e - 1, 2, 2); } }
    }
    // 9: three gold-cored dots leave on the hand-drawn side; rings from the lead; five dim dots fall in behind
    const tL = timer('mem:lead', b >= 8.5, t), gA = ss(8.5, 8.9, b) * (1 - ss(9.4, 9.9, b));
    if (tL < 0) FOL.init = false;
    if (gA > 0.01) {
      const span = px(1) - px(0.8), lead = px(0.8) + frac(((RM ? 0.6 * 9 : tL) * 0.06 * R) / span) * span;
      if (!FOL.init) { FOL.init = true; FOL.d = Array.from({ length: 5 }, (_, i) => ({ x: px(0.82) + hash(i * 3.3) * span * 0.8, y: cy + (hash(i * 5.7) - 0.5) * 0.5 * R, h: (hash(i * 7.9) - 0.5) * 2.6 })); }
      const fr2 = frac(t / 2.4);
      ctx.strokeStyle = P.INK; ctx.lineWidth = 1.3; al(gA * (1 - fr2) * 0.7); ctx.beginPath(); ctx.arc(lead, cy, 0.25 * R * fr2 + 2, 0, TAU); ctx.stroke();
      for (const d of FOL.d) {
        if (!RM) { d.h += (0 - d.h) * Math.min(1, 0.8 * dt); d.x += Math.cos(d.h) * 0.05 * R * dt; d.y += Math.sin(d.h) * 0.05 * R * dt + (cy - d.y) * 0.25 * dt; }
        else { d.h = 0; d.y = lerp(d.y, cy, 0.9); }
        if (d.x > px(1)) d.x -= span;
        const align = Math.max(0, Math.cos(d.h)); ctx.fillStyle = P.INK; al(gA * lerp(0.3, 0.9, align * align)); dot(d.x, d.y + jy(d.x, 9), 3.5);
      }
      for (let k = 0; k < 3; k++) {
        let x = lead - k * 0.045 * R; if (x < px(0.8)) x += span;
        const y = cy + jy(x, 20 + k);
        ctx.fillStyle = P.INK; al(gA); dot(x, y, 5);
        ctx.save(); bloom(14, P.GOLD); ctx.fillStyle = P.GOLD; al(gA); dot(x, y, 3); unbloom(); ctx.restore();
      }
    }
    // 10: one unbroken line from caterpillar to moth, breathing
    if (unbroken > 0.01) {
      const th = 0.05 * R, pts = []; for (let i = 0; i < 5; i++) pts.push([px(0) + th * 0.8 * (4 - i), cy - th * 0.55 + Math.sin(i * 0.9 - t * 3) * th * 0.08]);
      body(pts, th, unbroken, true);
      moth(px(1) + 0.02 * R, cy - 0.06 * R, 0.05 * R, t, unbroken, -Math.PI / 2);
    }
  }
}
