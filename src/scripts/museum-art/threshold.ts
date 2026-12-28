/**
 * The Threshold: the doorkeeper's wall.
 *
 * Behind the popup's words stands the wall he keeps. The coin hangs in an
 * arched niche of coursed stone. From it a line of sight runs each way: a
 * cool daylight toward the work done for others, and firelight toward the
 * hearth. At the foot of the wall are the two things the couplet names:
 * the people (a temple front on the forum, a crowd before it) on the
 * elder's side, and the household god (a lararium by a lit hearth) on the
 * youth's. Pointing at a door brings up the side it stands on.
 *
 * The canvas lies under the popup's scrolling column and is as tall as it,
 * so on a phone the wall scrolls with the doors. Where things stand is read
 * from the page each frame (the coin, the two wings), never assumed.
 */
import { TAU, clamp01, halo, hash, line, noise, reduce, stroke } from '../scroll-art/kit';
import { flame, embers } from '../scroll-art/flame';
import { layer, mountStage, rgba } from './stage';

const DAY = '158,178,226', FIRE = '236,184,98', EMBER = '232,112,60', STONE = '243,234,216', GILT = '217,184,114';

type Box = { x: number; y: number; w: number; h: number };

function paintWall(c: CanvasRenderingContext2D, w: number, h: number) {
  const bh = 46, bw = 124;
  for (let r = 0, y = 0; y < h; r++, y += bh) {
    for (let k = -1, x = (r % 2 ? -bw / 2 : 0); x < w; k++, x += bw) {
      const v = hash(r * 31 + k * 7);
      c.fillStyle = rgba(STONE, 0.008 + v * 0.03); c.fillRect(x + 1, y + 1, bw - 2, bh - 2);
      /* each block takes a little light on its upper edge and loses it on the lower */
      c.fillStyle = rgba(STONE, 0.05); c.fillRect(x + 1, y + 1, bw - 2, 1);
      c.fillStyle = 'rgba(0,0,0,0.26)'; c.fillRect(x, y + bh - 1, bw, 1); c.fillRect(x, y, 1, bh);
    }
  }
}

/* the niche, cut in stone (public/museum/niche.webp); the drawn one stands in until it lands */
const NICHE = { img: null as HTMLImageElement | null, w: 11.6, h: 10.4, drop: 0.6, coin: 7.9 };
function stone(c: CanvasRenderingContext2D, kx: number, ky: number, D: number, t: number, lo: number, li: number) {
  const img = NICHE.img;
  if (!img?.complete || !img.naturalWidth) return false;
  const k = D / NICHE.coin, w = NICHE.w * k, h = NICHE.h * k, x = kx - w / 2, y = ky - NICHE.drop * k - h / 2;
  c.save(); c.shadowColor = 'rgba(0,0,0,0.75)'; c.shadowBlur = D * 0.12; c.shadowOffsetY = D * 0.05; c.drawImage(img, x, y, w, h); c.restore();
  /* daylight on the elder's side of the stones, firelight on the youth's */
  c.save(); c.globalCompositeOperation = 'lighter';
  halo(c, kx - D * 0.66, ky, D * 0.5, DAY, 0.05 + lo * 0.16);
  halo(c, kx + D * 0.66, ky, D * 0.5, FIRE, 0.07 + li * 0.18 + 0.02 * noise(t * 2.2));
  c.restore();
  return true;
}

/** The niche the coin hangs in: piers, imposts, an arch of stones with its keystone, a sill. */
function niche(c: CanvasRenderingContext2D, kx: number, ky: number, D: number, t: number, lo: number, li: number) {
  const ri = D * 0.56, ro = D * 0.68, base = ky + D * 0.5 + 6, pw = ro - ri;
  /* the recess */
  c.beginPath(); c.moveTo(kx - ri, base); c.lineTo(kx - ri, ky); c.arc(kx, ky, ri, Math.PI, TAU); c.lineTo(kx + ri, base); c.closePath();
  const g = c.createLinearGradient(kx - ri, 0, kx + ri, 0);
  g.addColorStop(0, '#0d0f16'); g.addColorStop(0.5, '#070605'); g.addColorStop(1, '#17100a');
  c.fillStyle = g; c.fill();
  c.save(); c.clip();
  halo(c, kx - ri * 0.9, ky, ri * 1.3, DAY, 0.1 + lo * 0.16);
  halo(c, kx + ri * 0.9, ky, ri * 1.3, FIRE, 0.12 + li * 0.18 + 0.03 * noise(t * 2.2));
  halo(c, kx, ky + D * 0.1, ri * 1.1, GILT, 0.16);
  /* the jamb's shadow down the recess */
  const sh = c.createLinearGradient(0, ky - ri, 0, ky - ri * 0.3);
  sh.addColorStop(0, 'rgba(0,0,0,0.6)'); sh.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = sh; c.fillRect(kx - ri, ky - ri, ri * 2, ri);
  c.restore();

  const face = (side: number) => {
    const lg = c.createLinearGradient(kx - ro, 0, kx + ro, 0);
    lg.addColorStop(0, rgba(DAY, 0.1 + lo * 0.07)); lg.addColorStop(0.5, rgba(STONE, 0.05)); lg.addColorStop(1, rgba(FIRE, 0.1 + li * 0.08));
    return side ? lg : lg;
  };
  const edge = (a: number) => rgba(GILT, a);
  c.lineJoin = 'round'; c.lineWidth = 1;
  /* piers, coursed */
  for (const s of [-1, 1]) {
    const x0 = s < 0 ? kx - ro : kx + ri;
    c.fillStyle = '#14110d'; c.fillRect(x0, ky, pw, base - ky);
    c.fillStyle = face(s); c.fillRect(x0, ky, pw, base - ky);
    c.strokeStyle = edge(0.42); c.strokeRect(x0 + 0.5, ky + 0.5, pw - 1, base - ky - 1);
    const n = Math.max(2, Math.round((base - ky) / (D * 0.16)));
    c.beginPath();
    for (let i = 1; i < n; i++) { const y = ky + ((base - ky) * i) / n; c.moveTo(x0, y); c.lineTo(x0 + pw, y); }
    c.strokeStyle = edge(0.2); c.stroke();
    /* the impost */
    c.fillStyle = '#1b1610'; c.fillRect(x0 - pw * 0.14, ky - D * 0.035, pw * 1.28, D * 0.05);
    c.strokeStyle = edge(0.6); c.strokeRect(x0 - pw * 0.14 + 0.5, ky - D * 0.035 + 0.5, pw * 1.28 - 1, D * 0.05 - 1);
  }
  /* the arch: eleven stones, the middle one the key */
  const nV = 11;
  for (let i = 0; i < nV; i++) {
    const a0 = Math.PI + (i / nV) * Math.PI, a1 = Math.PI + ((i + 1) / nV) * Math.PI, key = i === (nV - 1) / 2;
    const r1 = key ? ro + D * 0.045 : ro, r0 = key ? ri - D * 0.012 : ri, sp = ky - D * 0.035;
    c.beginPath(); c.arc(kx, sp, r1, a0, a1); c.arc(kx, sp, r0, a1, a0, true); c.closePath();
    c.fillStyle = key ? '#221b11' : '#15120e'; c.fill();
    const u = (i + 0.5) / nV;
    c.fillStyle = u < 0.5 ? rgba(DAY, (0.5 - u) * (0.2 + lo * 0.16)) : rgba(FIRE, (u - 0.5) * (0.22 + li * 0.18)); c.fill();
    c.strokeStyle = edge(key ? 0.8 : 0.42); c.stroke();
  }
  /* the sill */
  const sx = kx - ro - pw * 0.4, sw = (ro + pw * 0.4) * 2, shh = D * 0.05;
  c.fillStyle = '#1b1610'; c.fillRect(sx, base, sw, shh);
  c.fillStyle = face(0); c.fillRect(sx, base, sw, shh);
  c.strokeStyle = edge(0.6); c.strokeRect(sx + 0.5, base + 0.5, sw - 1, shh - 1);
  c.fillStyle = 'rgba(0,0,0,0.4)'; c.fillRect(sx + 6, base + shh, sw - 12, 3);
}

/** A line of sight from the coin: a cone of light with dust carried out along it. */
function sight(c: CanvasRenderingContext2D, s: number, x0: number, y: number, far: number, D: number, t: number, a: number) {
  const rgb = s < 0 ? DAY : FIRE, x1 = x0 + s * far, sp = D * 0.42;
  /* four cones, each narrower than the last, so the light has no edge */
  for (let k = 0; k < 4; k++) {
    const f = 1 - k * 0.24, g = c.createLinearGradient(x0, 0, x1, 0);
    g.addColorStop(0, rgba(rgb, 0.12 * a)); g.addColorStop(0.45, rgba(rgb, 0.045 * a)); g.addColorStop(1, rgba(rgb, 0));
    c.beginPath(); c.moveTo(x0, y - D * 0.05 * f); c.lineTo(x1, y - sp * f); c.lineTo(x1, y + sp * 0.8 * f); c.lineTo(x0, y + D * 0.05 * f); c.closePath();
    c.fillStyle = g; c.fill();
  }
  for (let i = 0; i < 16; i++) {
    const u = (hash(i * 2.3 + (s < 0 ? 5 : 0)) + t * 0.035 * (0.5 + hash(i + 9))) % 1;
    const x = x0 + s * u * far * 0.9, yy = y + (hash(i + 3) - 0.5) * u * sp * 1.6;
    c.beginPath(); c.arc(x, yy, 0.8 + hash(i + 1) * 1.1, 0, TAU);
    c.fillStyle = rgba(rgb, (1 - u) * Math.min(1, u * 6) * 0.85 * a); c.fill();
  }
}

/** Haec populum spectat: a temple front on the forum and the people before it. */
function forum(c: CanvasRenderingContext2D, b: Box, t: number, a: number) {
  const g = b.y + b.h, ink = (al: number, w = 1.1, glow = 0.8) => ({ rgb: DAY, a: al * a, w, glow });
  halo(c, b.x + b.w * 0.5, g - b.h * 0.6, b.h * 1.25, DAY, 0.13 * a);
  /* a far arcade, small and faint, running off behind */
  const ah = b.h * 0.34, n = 6, aw = (b.w * 0.44) / n;
  for (let i = 0; i < n; i++) {
    const x = b.x + b.w * 0.02 + i * aw;
    stroke(c, line().M(x, g).L(x, g - ah * 0.55).A(x + aw / 2, g - ah * 0.55, aw / 2, aw / 2, Math.PI, TAU, true).L(x + aw, g), 1, ink(0.3, 0.9, 0.4));
  }
  stroke(c, line().M(b.x + b.w * 0.02, g - ah).L(b.x + b.w * 0.02 + n * aw, g - ah), 1, ink(0.3, 0.9, 0.4));
  /* the temple: three steps, six columns, the entablature, the pediment */
  const tw = b.w * 0.52, tx = b.x + b.w * 0.44, th = b.h * 0.86, st = th * 0.05;
  for (let i = 0; i < 3; i++) {
    const inset = i * st * 0.9;
    c.fillStyle = rgba(DAY, 0.07 * a); c.fillRect(tx - st * 2 + inset, g - (i + 1) * st, tw + st * 4 - inset * 2, st);
    stroke(c, line().M(tx - st * 2 + inset, g - (i + 1) * st).L(tx + tw + st * 2 - inset, g - (i + 1) * st), 1, ink(0.7));
  }
  const cb = g - st * 3, ct = g - th * 0.6, cw = tw * 0.06;
  for (let i = 0; i < 6; i++) {
    const x = tx + tw * 0.05 + (i * (tw * 0.9 - cw)) / 5;
    const lg = c.createLinearGradient(x, 0, x + cw, 0);
    lg.addColorStop(0, rgba(DAY, 0.3 * a)); lg.addColorStop(0.45, rgba(DAY, 0.1 * a)); lg.addColorStop(1, rgba(DAY, 0.02 * a));
    c.fillStyle = lg; c.fillRect(x, ct, cw, cb - ct);
    stroke(c, line().M(x, cb).L(x + cw * 0.08, ct).M(x + cw, cb).L(x + cw * 0.92, ct).M(x - cw * 0.2, ct).L(x + cw * 1.2, ct).M(x - cw * 0.15, cb).L(x + cw * 1.15, cb), 1, ink(0.75, 1));
    stroke(c, line().M(x + cw * 0.36, cb).L(x + cw * 0.38, ct).M(x + cw * 0.66, cb).L(x + cw * 0.64, ct), 1, ink(0.28, 0.7, 0));
  }
  const et = ct - th * 0.09;
  c.fillStyle = rgba(DAY, 0.08 * a); c.fillRect(tx, et, tw, ct - et);
  stroke(c, line().M(tx, ct).L(tx, et).L(tx + tw, et).L(tx + tw, ct).M(tx, et + (ct - et) * 0.45).L(tx + tw, et + (ct - et) * 0.45), 1, ink(0.8));
  const peak = g - th;
  c.beginPath(); c.moveTo(tx - tw * 0.02, et); c.lineTo(tx + tw / 2, peak); c.lineTo(tx + tw * 1.02, et); c.closePath(); c.fillStyle = rgba(DAY, 0.07 * a); c.fill();
  stroke(c, line().M(tx - tw * 0.02, et).L(tx + tw / 2, peak).L(tx + tw * 1.02, et).M(tx + tw * 0.1, et - th * 0.012).L(tx + tw / 2, peak + th * 0.05).L(tx + tw * 0.9, et - th * 0.012), 1, ink(0.85, 1.2));
  stroke(c, line().A(tx + tw / 2, et - (et - peak) * 0.36, th * 0.035, th * 0.035), 1, ink(0.7, 1));
  for (const [x, y] of [[tx + tw / 2, peak], [tx - tw * 0.02, et], [tx + tw * 1.02, et]]) stroke(c, line().M(x, y).L(x, y - th * 0.05).M(x - th * 0.02, y - th * 0.035).L(x + th * 0.02, y - th * 0.035), 1, ink(0.7, 1));
  /* the ground, and the people on it */
  stroke(c, line().M(b.x, g).L(b.x + b.w, g), 1, ink(0.5));
  for (let i = 0; i < 17; i++) {
    const u = hash(i * 4.1 + 2), depth = hash(i * 2.7 + 6), x = b.x + b.w * (0.03 + u * 0.94), s = b.h * (0.1 + depth * 0.07);
    const y = g - 1 + depth * 2, bob = reduce ? 0 : Math.sin(t * (0.5 + depth) + i * 1.9) * s * 0.03;
    c.beginPath(); c.moveTo(x - s * 0.32, y); c.quadraticCurveTo(x - s * 0.36, y - s * 0.74 + bob, x, y - s * 0.78 + bob); c.quadraticCurveTo(x + s * 0.36, y - s * 0.74 + bob, x + s * 0.32, y); c.closePath();
    c.fillStyle = rgba('12,14,22', 0.85 * a); c.fill(); c.fillStyle = rgba(DAY, (0.1 + depth * 0.14) * a); c.fill();
    c.strokeStyle = rgba(DAY, (0.4 + depth * 0.4) * a); c.lineWidth = 1; c.stroke();
    c.beginPath(); c.arc(x, y - s * 0.95 + bob, s * 0.15, 0, TAU); c.fillStyle = rgba('12,14,22', 0.85 * a); c.fill(); c.fillStyle = rgba(DAY, (0.2 + depth * 0.2) * a); c.fill(); c.stroke();
  }
  /* birds over the roof */
  for (let i = 0; i < 3; i++) {
    const u = (hash(i + 70) + t * 0.012 * (1 + i * 0.3)) % 1, x = b.x + u * b.w, y = peak - b.h * 0.02 + Math.sin(t * 0.4 + i * 2) * 5 + i * 9, s = 5 + i;
    stroke(c, line().M(x - s, y - s * 0.4).Q(x - s * 0.4, y - s * 0.5, x, y).Q(x + s * 0.4, y - s * 0.5, x + s, y - s * 0.4), 1, ink(0.55 * Math.sin(u * Math.PI), 1, 0));
  }
}

/** At illa Larem: the household shrine, and the hearth it stands beside. */
function hearth(c: CanvasRenderingContext2D, b: Box, t: number, a: number) {
  const g = b.y + b.h, ink = (al: number, w = 1.1, glow = 0.8) => ({ rgb: FIRE, a: al * a, w, glow });
  const hx = b.x + b.w * 0.3, flick = 0.85 + 0.15 * noise(t * 3.1);
  halo(c, hx, g - b.h * 0.3, b.h * 1.5, FIRE, 0.17 * a * flick);
  halo(c, hx, g - b.h * 0.1, b.h * 0.7, EMBER, 0.16 * a * flick);
  stroke(c, line().M(b.x, g).L(b.x + b.w, g), 1, ink(0.5));
  /* the hearth: a low curb of stones, the fire on it */
  const hw = b.w * 0.34, hh = b.h * 0.12;
  for (let i = 0; i < 5; i++) {
    const x = hx - hw / 2 + (i * hw) / 5;
    c.fillStyle = rgba(FIRE, 0.07 * a); c.fillRect(x + 1, g - hh, hw / 5 - 2, hh);
    c.strokeStyle = rgba(FIRE, 0.6 * a); c.lineWidth = 1; c.strokeRect(x + 1.5, g - hh + 0.5, hw / 5 - 3, hh - 1);
  }
  embers(c, hx, g - hh - 2, hw * 0.7, t, { rgb: EMBER, a });
  flame(c, hx - hw * 0.16, g - hh, b.h * 0.34, t, { rgb: '255,170,84', a, seed: 1, halo: 0, w: 1.3 });
  flame(c, hx + hw * 0.02, g - hh, b.h * 0.5, t, { rgb: '255,186,96', a, seed: 2, halo: 1.6, w: 1.4 });
  flame(c, hx + hw * 0.2, g - hh, b.h * 0.3, t, { rgb: '255,160,78', a, seed: 3, halo: 0, w: 1.2 });
  /* sparks going up */
  for (let i = 0; i < 12; i++) {
    const u = (hash(i * 3.3 + 1) + t * (0.06 + hash(i + 5) * 0.08)) % 1;
    const x = hx + (hash(i + 12) - 0.5) * hw * 0.6 + Math.sin(t * 1.3 + i * 2.2) * 6 * u, y = g - hh - u * b.h * 0.95;
    c.beginPath(); c.arc(x, y, 0.7 + (1 - u) * 1.1, 0, TAU); c.fillStyle = rgba(u < 0.4 ? '255,214,150' : EMBER, (1 - u) * 0.9 * a); c.fill();
  }
  /* the lararium: a little house for the god, lit from the hearth side */
  const lw = b.w * 0.28, lx = b.x + b.w * 0.6, lh = b.h * 0.92, base = lh * 0.22;
  const lg = c.createLinearGradient(lx, 0, lx + lw, 0);
  lg.addColorStop(0, rgba(FIRE, 0.22 * a * flick)); lg.addColorStop(1, rgba(FIRE, 0.03 * a));
  c.fillStyle = lg; c.fillRect(lx, g - base, lw, base);
  stroke(c, line().M(lx, g).L(lx, g - base).L(lx + lw, g - base).L(lx + lw, g).M(lx - lw * 0.05, g - base).L(lx + lw * 1.05, g - base), 1, ink(0.8));
  const ct = g - lh * 0.7, cw = lw * 0.1;
  for (const x of [lx + lw * 0.06, lx + lw * 0.94 - cw]) {
    c.fillStyle = lg; c.fillRect(x, ct, cw, g - base - ct);
    stroke(c, line().M(x, g - base).L(x, ct).M(x + cw, g - base).L(x + cw, ct).M(x - cw * 0.3, ct).L(x + cw * 1.3, ct), 1, ink(0.8, 1));
  }
  c.fillStyle = 'rgba(6,4,2,0.55)'; c.fillRect(lx + lw * 0.2, ct, lw * 0.6, g - base - ct);
  const et = ct - lh * 0.06, peak = g - lh;
  c.fillStyle = lg; c.fillRect(lx - lw * 0.03, et, lw * 1.06, ct - et);
  stroke(c, line().M(lx - lw * 0.03, ct).L(lx - lw * 0.03, et).L(lx + lw * 1.03, et).L(lx + lw * 1.03, ct).L(lx - lw * 0.03, ct), 1, ink(0.8));
  c.beginPath(); c.moveTo(lx - lw * 0.06, et); c.lineTo(lx + lw / 2, peak); c.lineTo(lx + lw * 1.06, et); c.closePath(); c.fillStyle = lg; c.fill();
  stroke(c, line().M(lx - lw * 0.06, et).L(lx + lw / 2, peak).L(lx + lw * 1.06, et), 1, ink(0.9, 1.2));
  /* the Lar inside: a small dancing figure with a raised horn, and his lamp */
  const fx = lx + lw / 2, fy = g - base, fs = (g - base - ct) * 0.8;
  stroke(c, line().M(fx - fs * 0.12, fy).L(fx - fs * 0.04, fy - fs * 0.38).M(fx + fs * 0.14, fy).L(fx + fs * 0.03, fy - fs * 0.38)
    .M(fx - fs * 0.16, fy - fs * 0.34).Q(fx, fy - fs * 0.5, fx + fs * 0.16, fy - fs * 0.34).L(fx + fs * 0.08, fy - fs * 0.7).L(fx - fs * 0.08, fy - fs * 0.7).Z()
    .M(fx + fs * 0.08, fy - fs * 0.66).Q(fx + fs * 0.26, fy - fs * 0.74, fx + fs * 0.22, fy - fs * 0.98)
    .M(fx - fs * 0.08, fy - fs * 0.64).Q(fx - fs * 0.24, fy - fs * 0.56, fx - fs * 0.22, fy - fs * 0.42), 1, ink(0.85, 1));
  c.beginPath(); c.arc(fx, fy - fs * 0.79, fs * 0.075, 0, TAU); c.strokeStyle = rgba(FIRE, 0.85 * a); c.lineWidth = 1; c.stroke();
  flame(c, fx + fs * 0.22, fy - fs * 0.98, fs * 0.16, t, { rgb: '255,196,110', a, seed: 7, halo: 2, w: 1 });
  /* an amphora leaning by the wall */
  const ax = b.x + b.w * 0.94, as = b.h * 0.5;
  stroke(c, line().M(ax - as * 0.08, g - as).L(ax + as * 0.08, g - as).M(ax - as * 0.06, g - as).C(ax - as * 0.08, g - as * 0.8, ax - as * 0.26, g - as * 0.72, ax - as * 0.22, g - as * 0.45).C(ax - as * 0.18, g - as * 0.2, ax - as * 0.04, g - as * 0.1, ax, g)
    .M(ax + as * 0.06, g - as).C(ax + as * 0.08, g - as * 0.8, ax + as * 0.26, g - as * 0.72, ax + as * 0.22, g - as * 0.45).C(ax + as * 0.18, g - as * 0.2, ax + as * 0.04, g - as * 0.1, ax, g)
    .M(ax - as * 0.07, g - as * 0.93).Q(ax - as * 0.24, g - as * 0.92, ax - as * 0.2, g - as * 0.68).M(ax + as * 0.07, g - as * 0.93).Q(ax + as * 0.24, g - as * 0.92, ax + as * 0.2, g - as * 0.68), 1, ink(0.6, 1, 0.5));
}

export function mountThreshold(dlg: HTMLElement | null) {
  const cv = dlg?.querySelector<HTMLCanvasElement>('[data-thr-art]'), host = dlg?.querySelector<HTMLElement>('[data-thr-stage]');
  if (!dlg || !cv || !host) return;
  const wallL: { cv?: HTMLCanvasElement; key?: string } = {};
  const q = (s: string) => dlg.querySelector<HTMLElement>(s);
  const coin = q('.coin__turn'), wingOut = q('.thr__wing--out'), wingIn = q('.thr__wing--in'), epi = q('.thr__epigraph blockquote'), between = q('.thr__between');
  let side = 0, fo = 0, fi = 0;
  const rel = (el: HTMLElement | null, o: DOMRect): Box | null => {
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return r.width ? { x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height } : null;
  };
  const stage = mountStage(cv, (c, w, h, t) => {
    const o = host.getBoundingClientRect(), k = rel(coin, o), wo = rel(wingOut, o), wi = rel(wingIn, o), ep = rel(epi, o), bt = rel(between, o);
    const dpr = c.getTransform().a || 1;
    const ease = reduce ? 1 : 0.09;
    fo += ((side < 0 ? 1 : 0) - fo) * ease; fi += ((side > 0 ? 1 : 0) - fi) * ease;
    c.drawImage(layer(wallL, w + 'x' + h, w, h, dpr, (c2) => paintWall(c2, w, h)), 0, 0, w, h);
    /* the wall is lit from each end by what stands there */
    const lw = c.createLinearGradient(0, 0, w, 0);
    lw.addColorStop(0, rgba(DAY, 0.07 + fo * 0.07)); lw.addColorStop(0.42, rgba(DAY, 0)); lw.addColorStop(0.58, rgba(FIRE, 0)); lw.addColorStop(1, rgba(FIRE, 0.08 + fi * 0.08));
    c.fillStyle = lw; c.fillRect(0, 0, w, h);
    if (k) {
      const D = k.w, kx = k.x + D / 2, ky = k.y + D / 2;
      c.globalCompositeOperation = 'lighter';
      sight(c, -1, kx - D * 0.62, ky - D * 0.06, kx, D, t, 0.5 + fo * 0.5 - fi * 0.2);
      sight(c, 1, kx + D * 0.62, ky - D * 0.06, w - kx, D, t, 0.5 + fi * 0.5 - fo * 0.2);
      c.globalCompositeOperation = 'source-over';
      if (!stone(c, kx, ky, D, t, fo, fi)) niche(c, kx, ky, D, t, fo, fi);
    }
    /* the foot of the wall: whatever room is left under the doors */
    const floor = Math.max(wo ? wo.y + wo.h : 0, wi ? wi.y + wi.h : 0, bt ? bt.y + bt.h : 0);
    const room = h - floor - 10, narrow = w < 620;
    let sh = Math.min(narrow ? 132 : 210, w * 0.17 + 60), ghost = 1;
    if (room < sh) { if (room > 84) sh = room; else ghost = 0.2; }
    const gy = h - sh - 12, mid = ep && !narrow && ep.y + ep.h > gy ? ep.w / 2 + 18 : 12;
    const lb: Box = { x: 14, y: gy, w: Math.max(40, w / 2 - mid - 14), h: sh };
    const rb: Box = { x: w / 2 + mid, y: gy, w: lb.w, h: sh };
    if (lb.w > 420) { lb.w = 420; rb.x = w - 14 - 420; rb.w = 420; }
    forum(c, lb, t, ghost * clamp01(0.62 + fo * 0.38 - fi * 0.22));
    hearth(c, rb, t, ghost * clamp01(0.62 + fi * 0.38 - fo * 0.22));
    /* dust in the room */
    for (let i = 0; i < 22; i++) {
      const u = hash(i * 1.7 + 4), v = hash(i * 2.9 + 8), sp = 0.006 + hash(i + 20) * 0.012;
      const x = ((u + t * sp) % 1) * w, y = ((v + 1 - ((t * sp * 0.8) % 1)) % 1) * h;
      c.beginPath(); c.arc(x, y, 0.6 + hash(i + 2) * 1.1, 0, TAU);
      c.fillStyle = rgba(x < w / 2 ? DAY : FIRE, 0.12 + 0.2 * (0.5 + 0.5 * Math.sin(t * 0.7 + i))); c.fill();
    }
  }, { fps: 36 });
  NICHE.img = new Image(); NICHE.img.onload = () => stage?.redraw(); NICHE.img.src = '/museum/niche.webp';
  const point = (e: Event) => {
    const d = (e.target as Element | null)?.closest?.('.door');
    const next = !d || e.type === 'pointerout' || e.type === 'focusout' ? 0 : d.closest('.thr__wing--out') ? -1 : 1;
    if (next !== side) { side = next; if (reduce) stage?.redraw(); }
  };
  for (const ev of ['pointerover', 'pointerout', 'focusin', 'focusout']) dlg.addEventListener(ev, point);
  dlg.classList.add('has-art');
}
