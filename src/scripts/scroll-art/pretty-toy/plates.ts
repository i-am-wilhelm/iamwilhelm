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

