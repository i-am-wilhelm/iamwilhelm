/**
 * PHARMAKON: Medea. In the third movement a face comes out of the smoke
 * over the censer, in a few strokes: level brows, heavy-lidded eyes that
 * look straight out, high cheekbones over a hollow, a mouth that is not
 * quite even. Her hair is stained purple and runs off into the smoke;
 * there is purple under her eyes and at her mouth. The lines are warm.
 * The look is not.
 */
import { TAU, cache, clamp01, halo, line, reach, rpos, seg, stroke } from '../kit';
import { censerAt, L } from './nave';
import type { Nave } from './nave';

const SKIN = '246,216,172', STAIN = '166,107,255', DEEP = '120,70,210';

export function drawMedea(N: Nave) {
  const { c, W, H } = N;
  const p = reach(L('pharmakon', 1), 0.9, 0.25), a = Math.min(N.cap, 0.82) * clamp01(p * 3) * (1 - reach(L('samedrug', 2), 0.85, 0.35));
  if (a <= 0.01 || !(W > 0 && H > 0)) return;
  const s = N.slim ? Math.min(W * 0.62, H * 0.3) : Math.min(H * 0.32, W * 0.2), fx = censerAt(N).x, fy = N.slim ? H * 0.5 : H * 0.6;
  const X = (u: number) => fx + u * s, Y = (v: number) => fy + v * s;
  cache(c, 'ph-medea', `${Math.round(fx)},${Math.round(fy)},${Math.round(s)}|${Math.round(p * 48)}|${Math.round(a * 24)}`, [fx - s * 0.72, fy - s * 0.64, s * 1.44, s * 1.56], (c2) => {
    c2.save();
    /* a little warmth behind her, as if the censer lit her from below */
    halo(c2, X(0), Y(0.12), s * 0.56, '255,176,106', 0.1 * a);
    /* the hair: long strands from the parting, out past the cheekbones and down, stained */
    for (const m of [-1, 1]) {
      for (let i = 0; i < 8; i++) {
        const hair = line().M(X(m * (0.015 + i * 0.03)), Y(-0.5 + i * 0.012))
          .C(X(m * (0.26 + i * 0.03)), Y(-0.54 + i * 0.01), X(m * (0.4 + i * 0.022)), Y(-0.14 + i * 0.02), X(m * (0.35 + i * 0.03)), Y(0.26 + i * 0.05))
          .Q(X(m * (0.3 + i * 0.035)), Y(0.46 + i * 0.05), X(m * (0.4 + i * 0.035)), Y(0.62 + i * 0.045));
        stroke(c2, hair, seg(p, i * 0.02, 0.5 + i * 0.03), { rgb: i % 3 ? STAIN : DEEP, w: 1, a: a * (0.5 - i * 0.03), glow: 0.5 });
      }
    }
    /* the stains: under the eyes and at the mouth, soaked in, and run a little */
    const st = seg(p, 0.55, 1) * a;
    for (const m of [-1, 1]) {
      halo(c2, X(m * 0.15), Y(-0.045), s * 0.1, STAIN, 0.42 * st);
      const run = line();
      for (const [u, v0, v1] of [[0.105, -0.07, 0.0], [0.15, -0.062, 0.05], [0.2, -0.07, 0.015]]) run.M(X(m * u), Y(v0)).L(X(m * (u + 0.004)), Y(v1));
      stroke(c2, run, seg(p, 0.7, 1), { rgb: STAIN, w: 0.9, a: st * 0.6, glow: 0.4 });
    }
    halo(c2, X(0.005), Y(0.285), s * 0.12, STAIN, 0.46 * st);
    stroke(c2, line().M(X(-0.02), Y(0.33)).L(X(-0.024), Y(0.405)).M(X(0.035), Y(0.326)).L(X(0.04), Y(0.375)), seg(p, 0.8, 1), { rgb: STAIN, w: 0.9, a: st * 0.6, glow: 0.4 });
    /* the face */
    const ink = (w: number, k: number, glow = 0.7) => ({ rgb: SKIN, w, a: a * k, glow });
    for (const m of [-1, 1]) {
      /* jaw, cheekbone, and the hollow under it */
      stroke(c2, line().M(X(m * 0.335), Y(-0.07)).C(X(m * 0.345), Y(0.2), X(m * 0.2), Y(0.44), X(m * 0.02), Y(0.5)), seg(p, 0.2, 0.7), ink(1.2, 0.62));
      stroke(c2, line().M(X(m * 0.33), Y(-0.03)).Q(X(m * 0.27), Y(0.065), X(m * 0.15), Y(0.125)), seg(p, 0.3, 0.75), ink(1.3, 0.8));
      stroke(c2, line().M(X(m * 0.285), Y(0.12)).Q(X(m * 0.235), Y(0.24), X(m * 0.17), Y(0.325)), seg(p, 0.4, 0.85), ink(0.9, 0.34, 0.3));
      /* brow: low at the nose, so she looks out from under it */
      stroke(c2, line().M(X(m * 0.275), Y(-0.2)).Q(X(m * 0.16), Y(-0.275), X(m * 0.045), Y(-0.2 + (m > 0 ? 0.006 : 0))), seg(p, 0.35, 0.8), ink(1.6, 0.9));
      /* the eye: a heavy upper lid, a lower, the fold above */
      stroke(c2, line().M(X(m * 0.255), Y(-0.104)).Q(X(m * 0.15), Y(-0.172), X(m * 0.06), Y(-0.098)), seg(p, 0.45, 0.85), ink(1.5, 0.95));
      stroke(c2, line().M(X(m * 0.24), Y(-0.098)).Q(X(m * 0.15), Y(-0.058), X(m * 0.075), Y(-0.092)), seg(p, 0.5, 0.9), ink(0.9, 0.6, 0.3));
      stroke(c2, line().M(X(m * 0.25), Y(-0.138)).Q(X(m * 0.15), Y(-0.2), X(m * 0.072), Y(-0.132)), seg(p, 0.5, 0.9), ink(0.8, 0.34, 0.2));
      /* the iris, cut off by the lid, and the light in it */
      const on = seg(p, 0.6, 0.95) * a;
      if (on > 0.01) {
        c2.strokeStyle = `rgba(230,185,79,${(0.9 * on).toFixed(3)})`; c2.lineWidth = 1.1;
        c2.beginPath(); c2.arc(X(m * 0.152), Y(-0.118), rpos(s * 0.034), 0.08 * Math.PI, 0.92 * Math.PI); c2.stroke();
        c2.fillStyle = `rgba(20,10,30,${(0.9 * on).toFixed(3)})`;
        c2.beginPath(); c2.arc(X(m * 0.152), Y(-0.108), rpos(s * 0.014), 0, TAU); c2.fill();
        c2.fillStyle = `rgba(255,250,236,${on.toFixed(3)})`;
        c2.fillRect(X(m * 0.152) - s * 0.016, Y(-0.118), Math.max(1.2, s * 0.01), Math.max(1.2, s * 0.01));
      }
      /* the neck */
      stroke(c2, line().M(X(m * 0.17), Y(0.45)).Q(X(m * 0.15), Y(0.6), X(m * 0.21), Y(0.76)), seg(p, 0.5, 1), ink(0.9, 0.3, 0.3));
    }
    /* the nose: one side of the bridge, and the wings */
    stroke(c2, line().M(X(0.014), Y(-0.15)).L(X(-0.012), Y(0.09)).Q(X(-0.06), Y(0.118), X(-0.05), Y(0.15)).Q(X(0), Y(0.178), X(0.05), Y(0.15)).Q(X(0.062), Y(0.12), X(0.03), Y(0.1)), seg(p, 0.5, 0.95), ink(1, 0.6, 0.4));
    /* the mouth: the bow, the parting, the lower lip; one corner a little higher than the other */
    stroke(c2, line().M(X(-0.105), Y(0.27)).Q(X(-0.05), Y(0.238), X(0), Y(0.258)).Q(X(0.05), Y(0.238), X(0.112), Y(0.26)), seg(p, 0.6, 1), { rgb: '214,150,220', w: 1.2, a: a * 0.8, glow: 0.6 });
    stroke(c2, line().M(X(-0.105), Y(0.27)).Q(X(0), Y(0.294), X(0.112), Y(0.26)), seg(p, 0.62, 1), { rgb: STAIN, w: 1.4, a: a * 0.95, glow: 0.7 });
    stroke(c2, line().M(X(-0.072), Y(0.294)).Q(X(0.004), Y(0.348), X(0.078), Y(0.288)), seg(p, 0.66, 1), { rgb: '214,150,220', w: 1.1, a: a * 0.7, glow: 0.5 });
    c2.restore();
  });
}
