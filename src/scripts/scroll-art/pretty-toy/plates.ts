/**
 * The Pretty Toy: the plates. Each is a drawing set in a gap of the essay,
 * above the heading or the line it belongs to, drawn in as the scroll
 * reaches it.
 */
import { TAU, halo, hash, line, rpos, seg, smooth, stroke } from '../kit';
import type { PlateDraw } from '../kit';
import { narcissus, narcissusHead } from '../narcissus';
import { star } from '../constellation';

const PETAL = '241,232,194', CUP = '227,154,60', WATER = '233,227,212', GREEN = '138,170,126', COOL = '176,196,212', BLOOD = '196,74,66', STONE = '176,170,158';

/* ---------------- one gesture ---------------- */
/** An open hand reaching along +x from a forearm, as one outline. Unit: wrist to fingertip. */
function hand(s: number, curl: number) {
  const k = 1 - curl * 0.25;
  return line()
    .M(-1.7 * s, -0.2 * s).L(-0.05 * s, -0.17 * s)
    .C(0.2 * s, -0.24 * s, 0.4 * s, -0.24 * s, 0.52 * s, -0.2 * s)
    .L(1.0 * s * k, (-0.15 + curl * 0.1) * s).Q(1.05 * s * k, (-0.09 + curl * 0.1) * s, 0.98 * s * k, (-0.06 + curl * 0.1) * s).L(0.57 * s, -0.05 * s)
    .L(1.07 * s * k, (0.0 + curl * 0.14) * s).Q(1.11 * s * k, (0.05 + curl * 0.14) * s, 1.04 * s * k, (0.08 + curl * 0.14) * s).L(0.57 * s, 0.06 * s)
    .L(1.0 * s * k, (0.13 + curl * 0.16) * s).Q(1.03 * s * k, (0.18 + curl * 0.16) * s, 0.96 * s * k, (0.2 + curl * 0.16) * s).L(0.54 * s, 0.16 * s)
    .L(0.86 * s * k, (0.25 + curl * 0.16) * s).Q(0.88 * s * k, (0.3 + curl * 0.16) * s, 0.81 * s * k, (0.31 + curl * 0.16) * s).L(0.46 * s, 0.25 * s)
    .C(0.3 * s, 0.3 * s, 0.1 * s, 0.26 * s, -0.05 * s, 0.2 * s).L(-1.7 * s, 0.26 * s)
    /* the thumb, lifted away from the palm */
    .M(0.1 * s, -0.19 * s).C(0.2 * s, -0.36 * s, 0.36 * s, -0.5 * s, 0.5 * s, -0.5 * s).Q(0.56 * s, -0.44 * s, 0.48 * s, -0.38 * s).Q(0.38 * s, -0.3 * s, 0.36 * s, -0.22 * s);
}

export const plateHands: PlateDraw = (c, w, h, p, t) => {
  const wy = h * 0.5, cx = w * 0.5;
  const r = Math.min(w * 0.07, h * 0.1), s = Math.min(w * 0.17, h * 0.3);
  /* the waterline the two halves of the gesture meet at */
  stroke(c, line().M(w * 0.04, wy).L(w * 0.96, wy), seg(p, 0, 0.25), { rgb: WATER, w: 1, a: 0.4, glow: 1.2 });
  for (let i = 0; i < 4; i++) {
    const ph = ((t ? t * 0.1 : 0.4) + i / 4) % 1, rr = rpos(ph * w * 0.3);
    c.beginPath(); c.ellipse(cx, wy + 2, rr, rr * 0.16, 0, 0, TAU);
    c.strokeStyle = 'rgba(' + WATER + ',' + ((1 - ph) * 0.16 * seg(p, 0.2, 0.5)).toFixed(3) + ')'; c.lineWidth = 1; c.stroke();
  }
  /* the flower on the surface, and the flower in it */
  const fp = seg(p, 0.1, 0.5);
  narcissusHead(c, cx, wy - r * 1.3, r, { face: -Math.PI / 2, turn: 0.15, p: fp });
  stroke(c, line().M(cx, wy - r * 0.9).L(cx + 1, wy), fp, { rgb: GREEN, w: 1.1, a: 0.8 });
  c.save(); c.translate(0, wy); c.scale(1, -0.9); c.translate(0, -wy);
  narcissusHead(c, cx + (t ? Math.sin(t) * 1.5 : 0), wy - r * 1.3, r, { face: -Math.PI / 2, turn: 0.15, p: fp, a: 0.5 });
  c.restore();
  /* her hands come down to the flower; his come up to the reflection: the same reach, turned over */
  const reachIn = smooth(seg(p, 0.3, 1));
  const gap = w * 0.5 * (1 - reachIn * 0.5);
  const two = (above: boolean, rgb: string, a: number) => {
    for (const side of [-1, 1]) {
      c.save();
      c.translate(cx + side * gap, wy + (above ? -1 : 1) * (h * 0.34 - reachIn * h * 0.14));
      c.scale(-side, above ? 1 : -1);
      c.rotate(0.5 - reachIn * 0.12);
      stroke(c, hand(s, 0.25 + reachIn * 0.5), seg(p, 0.3, 0.9), { rgb, w: 1.2, a, glow: 1 });
      c.restore();
    }
  };
  two(true, PETAL, 0.95);
  two(false, COOL, 0.7);
};

/* ---------------- a hundred heads from one root ---------------- */
export const plateHeads: PlateDraw = (c, w, h, p) => {
  const cx = w * 0.5, base = h * 0.95;
  const R = Math.min(w * 0.46, h * 0.86);
  const small = w < 520;
  const total = small ? 56 : 100, hr = Math.max(4.5, R * (small ? 0.05 : 0.04));
  /* the one root */
  const bp = seg(p, 0, 0.2);
  stroke(c, line().M(cx - hr * 1.4, base).C(cx - hr * 2.4, base - hr * 2.6, cx - hr * 0.5, base - hr * 3.2, cx, base - hr * 4.4).C(cx + hr * 0.5, base - hr * 3.2, cx + hr * 2.4, base - hr * 2.6, cx + hr * 1.4, base).Z(), bp, { rgb: '214,178,120', w: 1.2, a: 0.9 });
  halo(c, cx, base - hr * 2, hr * 6, CUP, 0.12 * bp);
  /* the bloom, multiplying: one head, then a few, then the dome */
  const shown = Math.max(1, Math.floor(1 + smooth(seg(p, 0.15, 0.95)) * (total - 1)));
  const heads: { x: number; y: number; k: number; i: number }[] = [];
  for (let i = 0; i < total; i++) {
    const k = Math.sqrt((i + 0.5) / total), th = i * 2.39996;
    /* a fan above the root: only the upper half of the spiral */
    const ax = Math.cos(th) * k, ay = Math.abs(Math.sin(th)) * k;
    heads.push({ x: cx + ax * R * 0.98, y: base - hr * 5 - ay * R * 0.9 - (1 - k) * hr * 2, k, i });
  }
  heads.sort((m, n) => n.y - m.y); /* far heads first */
  for (const hd of heads) {
    if (hd.i >= shown) continue;
    const hp = seg(p, 0.15 + (hd.i / total) * 0.7, 0.3 + (hd.i / total) * 0.7);
    if (hp <= 0) continue;
    const bend = (hd.x - cx) * 0.25;
    stroke(c, line().M(cx, base - hr * 4.2).Q(cx + bend, hd.y + (base - hd.y) * 0.45, hd.x, hd.y + hr * 0.6), hp, { rgb: GREEN, w: 0.8, a: 0.4, glow: 0 });
    narcissusHead(c, hd.x, hd.y, hr * (0.8 + hash(hd.i) * 0.5), { face: -Math.PI / 2 + ((hd.x - cx) / R) * 1.1, turn: 0.2 + hash(hd.i * 3) * 0.5, p: hp, seed: hd.i, a: 0.6 + hd.k * 0.4, w: 0.8 });
  }
};

/* ---------------- Thespiae ---------------- */
export const plateThespiae: PlateDraw = (c, w, h, p, t) => {
  const ground = h * 0.86;
  /* the door: threshold, two jambs leaning in a little, a lintel that oversails them */
  const dx = w * 0.25, dw = Math.min(w * 0.3, h * 0.5), dh = h * 0.66;
  const dp = seg(p, 0, 0.4);
  const ink = { rgb: STONE, w: 1.3, a: 0.85, glow: 0.9 };
  stroke(c, line().M(dx - dw * 0.9, ground).L(dx + dw * 0.9, ground).M(dx - dw * 0.7, ground - h * 0.035).L(dx + dw * 0.7, ground - h * 0.035), dp, ink);
  stroke(c, line().M(dx - dw * 0.5, ground - h * 0.035).L(dx - dw * 0.44, ground - dh).M(dx + dw * 0.5, ground - h * 0.035).L(dx + dw * 0.44, ground - dh), seg(p, 0.1, 0.45), ink);
  stroke(c, line().M(dx - dw * 0.62, ground - dh).L(dx + dw * 0.62, ground - dh).L(dx + dw * 0.58, ground - dh - h * 0.05).L(dx - dw * 0.58, ground - dh - h * 0.05).Z(), seg(p, 0.2, 0.5), ink);
  c.fillStyle = 'rgba(0,0,0,' + (0.3 * seg(p, 0.3, 0.5)).toFixed(3) + ')';
  c.fillRect(dx - dw * 0.46, ground - dh, dw * 0.92, dh - h * 0.035);
  /* the sword left at it: a leaf blade, point down on the step */
  const sp = seg(p, 0.3, 0.65), sl = dh * 0.62;
  c.save(); c.translate(dx + dw * 0.2, ground - h * 0.04); c.rotate(-0.16);
  const blade = line().M(0, 0).C(-sl * 0.09, -sl * 0.2, -sl * 0.03, -sl * 0.5, -sl * 0.055, -sl * 0.7).L(sl * 0.055, -sl * 0.7).C(sl * 0.03, -sl * 0.5, sl * 0.09, -sl * 0.2, 0, 0);
  stroke(c, blade, sp, { rgb: WATER, w: 1.2, a: 0.95, glow: 1.2 });
  stroke(c, line().M(0, -sl * 0.04).L(0, -sl * 0.7), seg(sp, 0.4, 1), { rgb: WATER, w: 0.7, a: 0.5, glow: 0 });
  stroke(c, line().M(-sl * 0.13, -sl * 0.7).L(sl * 0.13, -sl * 0.7).M(0, -sl * 0.7).L(0, -sl * 0.9).A(0, -sl * 0.94, sl * 0.04, sl * 0.04, Math.PI / 2, Math.PI * 2.5, true), seg(sp, 0.5, 1), { rgb: CUP, w: 1.3, a: 0.9, glow: 0.8 });
  c.restore();
  /* the spring: a drop of blood falling, the ring where it lands, and the flower coming up out of the ring */
  const wx = w * 0.72, wy = h * 0.8;
  stroke(c, line().M(w * 0.5, wy).L(w * 0.97, wy), seg(p, 0.35, 0.6), { rgb: WATER, w: 1, a: 0.4, glow: 1.2 });
  const fall = seg(p, 0.5, 0.68);
  if (fall > 0 && fall < 1) {
    const y = wy - h * 0.5 * (1 - fall * fall), dr = Math.max(2.5, h * 0.016);
    halo(c, wx, y, dr * 5, BLOOD, 0.3);
    c.beginPath(); c.moveTo(wx, y - dr * 2.4); c.quadraticCurveTo(wx + dr * 1.3, y, wx, y + dr); c.quadraticCurveTo(wx - dr * 1.3, y, wx, y - dr * 2.4);
    c.fillStyle = 'rgba(' + BLOOD + ',0.95)'; c.fill();
  }
  const landed = seg(p, 0.68, 1);
  if (landed > 0) {
    halo(c, wx, wy, h * 0.16, BLOOD, 0.22 * (1 - landed * 0.5));
    for (let i = 0; i < 3; i++) {
      const ph = t ? ((t * 0.16 + i / 3) % 1) : (i + 1) / 4, rr = rpos((0.15 + ph * 0.85) * w * 0.2 * smooth(landed));
      c.beginPath(); c.ellipse(wx, wy + 1, rr, rr * 0.2, 0, 0, TAU);
      c.strokeStyle = 'rgba(' + BLOOD + ',' + ((1 - ph) * 0.5).toFixed(3) + ')'; c.lineWidth = 1; c.stroke();
    }
    narcissus(c, wx, wy, Math.min(w * 0.05, h * 0.085), { p: landed, stem: h * 0.3 * smooth(landed), nod: 0.5, side: -1, leaves: 2 });
  }
};

/* ---------------- the garland and Arcturus ---------------- */
export const plateGarland: PlateDraw = (c, w, h, p, t) => {
  /* the horizon, low, and the star just risen over it */
  const hy = h * 0.84;
  stroke(c, line().M(w * 0.03, hy).Q(w * 0.5, hy - h * 0.02, w * 0.97, hy), seg(p, 0, 0.3), { rgb: WATER, w: 1, a: 0.35, glow: 1 });
  const ap = seg(p, 0.55, 0.85);
  const ax = w * 0.86, ay = hy - h * 0.13;
  halo(c, ax, hy, h * 0.3, '255,196,120', 0.1 * ap);
  star(c, ax, ay, Math.max(1.8, h * 0.011), '255,196,120', ap, t);
  /* two garlands, one through the other: the Two */
  const R = Math.min(h * 0.3, w * 0.17), n = 10;
  const ring = (cx: number, cy: number, from: number, seed: number) => {
    const rp = seg(p, from, from + 0.5);
    if (rp <= 0) return;
    /* the twined band the flowers are tied to */
    stroke(c, line().A(cx, cy, R, R * 0.94, -Math.PI / 2, Math.PI * 1.5), rp, { rgb: GREEN, w: 1.1, a: 0.6, glow: 0.6 });
    stroke(c, line().A(cx, cy, R * 0.93, R * 0.88, -Math.PI / 2 + 0.3, Math.PI * 1.5 + 0.3), rp, { rgb: GREEN, w: 0.8, a: 0.35, glow: 0 });
    for (let i = 0; i < n; i++) {
      const hp = seg(rp, (i / n) * 0.8, (i / n) * 0.8 + 0.25);
      if (hp <= 0) continue;
      const th = -Math.PI / 2 + ((i + 0.5) / n) * TAU;
      const x = cx + Math.cos(th) * R, y = cy + Math.sin(th) * R * 0.94;
      /* a pair of leaves between each flower and the next */
      const lt = th + TAU / n / 2;
      const lx = cx + Math.cos(lt) * R, ly = cy + Math.sin(lt) * R * 0.94;
      for (const side of [-1, 1]) {
        stroke(c, line().M(lx, ly).Q(lx + Math.cos(lt + side * 0.9) * R * 0.2, ly + Math.sin(lt + side * 0.9) * R * 0.2, lx + Math.cos(lt + side * 0.5) * R * 0.36, ly + Math.sin(lt + side * 0.5) * R * 0.36), hp, { rgb: GREEN, w: 0.9, a: 0.5, glow: 0 });
      }
      narcissusHead(c, x, y, R * 0.2, { face: th, turn: 0.1, p: hp, seed: seed + i, w: 0.9 });
    }
  };
  const cy = h * 0.42;
  ring(w * 0.34 - R * 0.55, cy, 0.05, 1);
  ring(w * 0.34 + R * 0.55, cy + R * 0.08, 0.25, 30);
};
