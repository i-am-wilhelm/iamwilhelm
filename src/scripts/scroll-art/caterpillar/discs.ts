// @ts-nocheck
/**
 * X · The Discs (build spec, "X · The Discs"). The gold disc returns first
 * and the other five light in ink; the broth streams into them; each grows
 * by packing cells on the golden angle; they resolve into a wing pair, a
 * leg, a compound eye and an antenna (the gold disc stays itself); the
 * pale wings tile one scale at a time; gold comes in first, then the warm
 * shades, then the darks; a blue patch with no pigment in it; the six
 * colour names from Grayscale fill their boxes; and the wings fold into the
 * shell while The Signal's wave runs in and ends on the gold disc.
 */
import { ctx, P, S, TAU, RM, clamp, lerp, ss, hash, al, txt, line, rgba, timer, sprite, pulse, LP, MONO } from './core';
import { disc, NAMES, namePos } from './acts12';
import { shellPath, shellW, DISC_AT, DISC_R, wingMap, RGB, mix3, css, structural, VEIN } from './shell';
import { B, brothInit } from './broth';

const HUES = { vermilion: '#e2452c', ultramarine: '#2b3fbf', saffron: '#f4a52a', viridian: '#2f8f72', magenta: '#c2328f', cerulean: '#3a8fd6' };
const CELLS = 400, GOLD = 5;
const sm = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
const invSS = (y) => 0.5 - Math.sin(Math.asin(1 - 2 * clamp(y, 0, 1)) / 3);

/* ---------- where each disc's cells go (R units about the shell's centre) ---------- */
let TG = null, TG_MOBILE = null;
function targets() {
  if (TG && TG_MOBILE === S.mobile) return TG;
  const M = wingMap(), out = [];
  for (let d = 0; d < 6; d++) {
    const [dx, dy] = DISC_AT[d], packed = [], tgt = [];
    for (let m = 0; m < CELLS; m++) { const r = 0.006 * Math.sqrt(m), a = (m * 137.508 * Math.PI) / 180; packed.push([dx + r * Math.cos(a), dy + r * Math.sin(a)]); }
    if (d === 0 || d === 1) {
      const pool = M.scales.filter((c) => c.wing === d), step = pool.length / CELLS;
      for (let m = 0; m < CELLS; m++) { const c = pool[Math.floor(m * step) % pool.length]; tgt.push([c.x, c.y]); }
    } else if (d === 2) {
      // a leg: three joints
      const L = [[0.0, 0.26], [-0.035, 0.46], [0.02, 0.6], [0.0, 0.72]];
      for (let m = 0; m < CELLS; m++) { const u = (m / CELLS) * 3, k = Math.min(2, Math.floor(u)), e = u - k, a = L[k], b2 = L[k + 1]; tgt.push([lerp(a[0], b2[0], e) + (hash(m * 3.1) - 0.5) * 0.014, lerp(a[1], b2[1], e) + (hash(m * 5.3) - 0.5) * 0.01]); }
    } else if (d === 3) {
      // a compound eye: a hexagonal grid, pitch 0.012R
      const pts = [], p = 0.012;
      for (let j = -14; j <= 14; j++) for (let i = -14; i <= 14; i++) { const x = (i + (j % 2 ? 0.5 : 0)) * p, y = j * p * 0.866; pts.push([x, y, x * x + y * y]); }
      pts.sort((a, b2) => a[2] - b2[2]);
      for (let m = 0; m < CELLS; m++) tgt.push([pts[m][0], -0.56 + pts[m][1]]);
    } else if (d === 4) {
      // an antenna, clubbed
      for (let m = 0; m < CELLS; m++) {
        if (m < CELLS * 0.7) { const u = m / (CELLS * 0.7); tgt.push([0.02 + 0.24 * u + 0.05 * Math.sin(Math.PI * u), -0.68 - 0.3 * u + (hash(m) - 0.5) * 0.006]); }
        else { const r = 0.006 * Math.sqrt(m - CELLS * 0.7), a = m * 2.4; tgt.push([0.27 + r * Math.cos(a), -1.0 + r * Math.sin(a)]); }
      }
    } else for (let m = 0; m < CELLS; m++) tgt.push(packed[m]);
    out.push({ packed, tgt });
  }
  TG = out; TG_MOBILE = S.mobile;
  return TG;
}

/* ---------- the stream into the discs ---------- */
const ST = { n: 0, x: null, y: null, vx: null, vy: null, live: null, eaten: 0, reset: true };
function streamReset() {
  brothInit();
  const n = B.n;
  if (ST.n !== n) { ST.n = n; ST.x = new Float32Array(n); ST.y = new Float32Array(n); ST.vx = new Float32Array(n); ST.vy = new Float32Array(n); ST.live = new Uint8Array(n); }
  ST.x.set(B.x); ST.y.set(B.y); ST.vx.fill(0); ST.vy.fill(0); ST.live.fill(1); ST.eaten = 0;
}
function streamStep(dt, pull, supply) {
  for (let i = 0; i < ST.n; i++) {
    if (!ST.live[i]) continue;
    let bx = 0, by = 0, bd = 1e9;
    for (const [cx, cy] of DISC_AT) { const d = (cx - ST.x[i]) ** 2 + (cy - ST.y[i]) ** 2; if (d < bd) { bd = d; bx = cx; by = cy; } }
    const k = (0.02 * pull) / (bd + 0.0025);
    ST.vx[i] += ((bx - ST.x[i]) * k - 0.8 * ST.vx[i]) * dt; ST.vy[i] += ((by - ST.y[i]) * k - 0.8 * ST.vy[i]) * dt;
    ST.x[i] += ST.vx[i] * dt; ST.y[i] += ST.vy[i] * dt;
    if (bd < DISC_R * DISC_R) {
      ST.eaten++;
      if (hash(i * 0.37 + ST.eaten * 0.013) < supply) {
        const s = 0.1 + 0.8 * hash(i + ST.eaten * 0.7), sd = hash(i * 1.9 + ST.eaten) < 0.5 ? -1 : 1;
        ST.x[i] = sd * shellW(s, 1, 1) * 0.94; ST.y[i] = -0.75 + 1.5 * s; ST.vx[i] = 0; ST.vy[i] = 0;
      } else ST.live[i] = 0;
    }
  }
}

/* ---------- each scale's colour ---------- */
const PAPER_N = () => RGB(P.PAPER);
function scaleColour(c, b, t) {
  const paper = PAPER_N();
  if (c.bs == null) { const q = 0.75 * (1 - c.Y) + 0.25 * c.d; c.bs = 6.2 + 1.6 * invSS(q); c.fin = RGB(c.col); }
  let col, ink = 1;
  if (c.warm) {
    const e1 = sm((b - c.bs) / 0.35), e2 = sm((b - c.bs - 0.5) / 0.4);
    col = mix3(mix3(paper, RGB(P.GOLD), e1), c.fin, e2); ink = 1 - e1;
  } else {
    const e = sm((b - c.bs) / 0.5); col = mix3(paper, c.fin, e); ink = 1 - e;
  }
  if (c.patch) { const sA = ss(7.6, 8.2, b); if (sA > 0) col = mix3(col, structural(c.x, c.y, t).c, sA); }
  return [col, ink];
}

export function sceneDiscs(b, t, dt, f) {
  const R = f.R, cx = f.cx, cy = f.cy, top = cy - 0.75 * R, TG = targets(), M = wingMap();
  const X = (x) => cx + x * R, Y = (y) => cy + y * R;
  const fd = ss(9.4, 10, b), fx = lerp(1, 0.3, fd), fy = lerp(1, 0.9, fd);

  // the shell
  shellPath(cx, top, R, 1); ctx.strokeStyle = P.INK; ctx.lineWidth = 2.4; al(0.9); ctx.stroke();

  // 2: the broth streams into the discs while the supply lasts
  if (b < 1.15 || ST.reset) { streamReset(); ST.reset = b >= 1.15 ? false : true; }
  if (b >= 1.15) {
    streamStep(dt, ss(1.15, 1.8, b), 1 - ss(1.5, 4, b));
    const dS = sprite(P.INK, 1.6), d = 3.1;
    ctx.save(); ctx.globalCompositeOperation = S.night ? 'lighter' : 'multiply'; ctx.globalAlpha = clamp(0.1 * S.GA * (1 - ss(4.5, 5.5, b)), 0, 1);
    for (let i = 0; i < ST.n; i++) if (ST.live[i]) ctx.drawImage(dS, X(ST.x[i]) - d, Y(ST.y[i]) - d, 2 * d, 2 * d);
    ctx.restore();
  } else {
    const dS = sprite(P.INK, 1.6), d = 3.1;
    ctx.save(); ctx.globalCompositeOperation = S.night ? 'lighter' : 'multiply'; ctx.globalAlpha = clamp(0.1 * S.GA, 0, 1);
    for (let i = 0; i < B.n; i++) ctx.drawImage(dS, X(B.x[i]) - d, Y(B.y[i]) - d, 2 * d, 2 * d);
    ctx.restore();
  }

  // 1: the discs: gold first, then the other five in ink; the five resolve into the parts at 5
  const glowG = ss(0, 0.8, b), glowO = ss(0.6, 1.6, b), resolve = 1 - ss(4.2, 4.8, b), r = DISC_R * R;
  for (let i = 0; i < 6; i++) {
    const pu = 0.75 + 0.25 * Math.sin(t * 1.3 + i * 1.9), gold = i === GOLD;
    const a = gold ? (0.16 + 0.74 * pu) * glowG : (0.16 + 0.74 * glowO * pu) * ss(0.2, 0.8, b) * resolve;
    if (a < 0.01) continue;
    disc(X(DISC_AT[i][0]), Y(DISC_AT[i][1]), r, i, t, a, gold ? glowG : 0, pu);
  }

  // 3 to 5: cells packed on the golden angle, then eased out to their parts
  // a cell is 1.6px on a desktop, smaller on a small stage so a full disc stays a packing and not a blot
  const shown = Math.floor(CELLS * ss(2, 4, b)), mv = ss(4.2, 5.2, b), cs = clamp(0.0055 * R, 0.8, 1.6);
  if (shown > 0) {
    for (let d = 0; d < 6; d++) {
      const gold = d === GOLD, wingD = d < 2;
      const a = gold ? 1 - ss(4.6, 5.2, b) : wingD ? 1 - ss(5.4, 6.2, b) : 1 - fd * 0.4;
      if (a < 0.01) continue;
      ctx.fillStyle = gold ? P.GOLD_LIGHT : P.INK; al(a * (S.night ? 0.9 : 0.75));
      const { packed, tgt } = TG[d];
      for (let m = 0; m < shown; m++) {
        const e = gold ? 0 : sm((mv - 0.4 * hash(m * 1.13 + d)) / 0.6);
        let x = lerp(packed[m][0], tgt[m][0], e), y = lerp(packed[m][1], tgt[m][1], e);
        if (!gold && d !== 2 && d !== 3 && d !== 4) { x *= fx; y *= fy; }
        ctx.fillRect(X(x) - cs / 2, Y(y) - cs / 2, cs, cs);
      }
    }
  }

  // 6 to 10: the scales, tiled from the base out; colour arrives; the patch; then the fold
  const total = M.scales.length, tiled = Math.floor(total * ss(5.2, 6.2, b));
  if (tiled > 0) {
    const sw = M.sw * R * lerp(1, 0.35, fd), sh = M.sh * R * fy, day = !S.night;
    if (day) { ctx.strokeStyle = P.INK; ctx.lineWidth = 1; }
    for (const c of M.scales) {
      if (c.rank >= tiled) continue;
      const [col, ink] = scaleColour(c, b, t), x = X(c.x * fx) - sw / 2, y = Y(c.y * fy) - sh / 2;
      ctx.fillStyle = css(col); al(0.85 + 0.15 * (1 - ink)); ctx.fillRect(x, y, sw, sh);
      if (day && ink > 0.05) { al(ink * 0.35); ctx.strokeRect(x + 0.5, y + 0.5, sw - 1, sh - 1); }
    }
  }

  // 8: the two formulas beside the patch
  const fm = ss(7.7, 8.1, b) * (1 - ss(8.7, 9, b));
  if (fm > 0.01) {
    const { lam } = structural(0, 0, t), x = cx + (S.mobile ? 0 : 0.3 * R), y = cy + 0.74 * R, lh = LP() * 1.75;
    txt('g = sin X cos Y + sin Y cos Z + sin Z cos X', x, y, fm * 0.8);
    txt('λ = 2 · 1.56 · 150 nm · cos θ = ' + Math.round(lam) + ' nm', x, y + lh, fm * 0.8);
  }

  // 9: the six names from Grayscale, each box filling with its own hue
  const na = ss(8.2, 8.6, b) * (1 - ss(9.6, 10, b)) * 0.85;
  if (na > 0.01) for (let i = 0; i < NAMES.length; i++) {
    const [x, y] = namePos(i, f, t), fill = ss(8.6 + 0.1 * i, 9.4 + 0.1 * i, b);
    // a ground-coloured knockout, so a name reads where it crosses a wing
    ctx.font = `600 ${LP()}px ${MONO}`; const tw = ctx.measureText(NAMES[i][0]).width;
    ctx.fillStyle = P.BG; al(na * 0.85); ctx.fillRect(x - tw / 2 - 4, y - 21, tw + 8, 21 + LP() * 0.75);
    if (fill > 0) { ctx.fillStyle = HUES[NAMES[i][0]]; al(na * fill); ctx.fillRect(x - 4.5, y - 17, 9, 9); }
    ctx.strokeStyle = P.INK; ctx.lineWidth = 1.4; al(na * 0.8); ctx.strokeRect(x - 4.5, y - 17, 9, 9); txt(NAMES[i][0], x, y, na * 0.8);
  }

  // 10: The Signal's wave, at 40%, runs in from the left and its marker lands on the gold disc
  const wv = ss(9.5, 9.8, b);
  if (wv > 0.01) {
    const gx = X(DISC_AT[GOLD][0]), gy = Y(DISC_AT[GOLD][1]), xL = cx - 1.1 * R, xE = lerp(xL, gx, ss(9.5, 10, b));
    const A = 0.86 * 0.9 * 0.62 * R * 0.4, kk = (TAU * 2.2) / (2 * 1.02 * R * 0.4), env = (x) => clamp((xE - x) / (0.15 * R), 0, 1);
    ctx.strokeStyle = P.INK; ctx.lineWidth = 2.2; al(0.5 * wv); ctx.beginPath();
    for (let x = xL; x <= xE; x += 2) { const y = gy - A * env(x) * Math.sin(kk * (x - xL) - 2.0 * t); x === xL ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
    ctx.stroke();
    ctx.beginPath(); ctx.arc(xE, gy, 5, 0, TAU); ctx.fillStyle = P.BG; al(wv); ctx.fill(); ctx.strokeStyle = P.INK; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.arc(xE, gy, 11 + 2 * Math.sin(t * 4), 0, TAU); ctx.lineWidth = 1.3; al(wv * 0.5); ctx.stroke();
  }

  // readouts
  const y1 = cy + R * 0.98;
  txt('stored on the leaf: mass × 2,000', cx, y1, ss(2.6, 3, b) * (1 - ss(3.15, 3.3, b)) * 0.8);
  txt('spent: ' + Math.round(100 * ss(3.2, 4.2, b)) + '%', cx, y1, ss(3.2, 3.35, b) * (1 - ss(4.4, 4.8, b)) * 0.8);
}
/** For the share image: every scale's colour decided by beat alone (the clock is frozen there). */
export function discsReset() { ST.reset = true; }
