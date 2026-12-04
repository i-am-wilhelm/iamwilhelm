/**
 * The Dual Thing: the landscape of the tablet. Under the two glows the
 * page already has: on the left a white cypress, a spring at its foot,
 * and the dead crowding in to it with their heads down; on the right the
 * lake of Memory, cold water running out of it, and two guards standing
 * in front with their spears.
 */
import { cache, hash, line, reduce, rpos, seg, smooth, stroke, TAU } from '../kit';
import { BONE, GOLD, STEEL, WHITE, come, para, rgba } from './sky';
import type { Sky } from './sky';

export function drawSprings(S: Sky) {
  const { c, W, H, P } = S;
  const on = smooth(seg(P.springs, 0.2, 0.7));
  if (on <= 0.01 || !(W > 0 && H > 0)) return;
  let pl = come(para('forgetting', 0), 0.8, 0.3), pr = come(para('forgetting', 1), 0.85, 0.4);
  if (reduce) { pl = pl > 0 ? 1 : 0; pr = pr > 0 ? 1 : 0; }
  const gy = H * 0.91, cw = S.slim ? W * 0.2 : Math.max(96, W * 0.07), lx = S.slim ? W * 0.25 : W * 0.085, rx = S.slim ? W * 0.75 : W * 0.925;
  const a = on * (S.cap < 1 || S.slim ? 0.5 : 0.85), t = reduce ? 0 : S.t;
  const tall = S.slim ? H * 0.2 : H * 0.3, hd = S.slim ? 32 : 58, hg = S.slim ? 48 : 90;
  const sx = lx + cw * 0.2, lakeX = rx + cw * 0.12, lrx = cw * 0.8, lry = lrx * 0.2;

  /* ---- the left: cypress, spring, the dead ---- */
  if (pl > 0.01) {
    const dead = Math.min(1, 1 + 0) * (0.75 + 0.25 * S.lethe);
    cache(c, 'dt-left', `${Math.round(lx)},${Math.round(gy)},${Math.round(cw)}|${Math.round(pl * 40)}|${Math.round(a * 25)}|${Math.round(dead * 10)}`, [lx - cw * 1.25, gy - tall - 12, cw * 2.6, tall + 30], (c2) => {
      const tx = lx - cw * 0.72, w = tall * (S.slim ? 0.095 : 0.12);
      /* the white cypress: a tall flame of a tree, feathered inside */
      const tree = line().M(tx, gy).L(tx, gy - tall * 0.1)
        .M(tx - w, gy - tall * 0.1).C(tx - w * 1.5, gy - tall * 0.5, tx - w * 0.5, gy - tall * 0.86, tx, gy - tall)
        .C(tx + w * 0.5, gy - tall * 0.86, tx + w * 1.5, gy - tall * 0.5, tx + w, gy - tall * 0.1).Q(tx, gy - tall * 0.05, tx - w, gy - tall * 0.1);
      stroke(c2, tree, seg(pl, 0, 0.6), { rgb: WHITE, w: 1.1, a, glow: 1 });
      const fea = line();
      for (let i = 0; i < 11; i++) {
        const v = 0.16 + 0.07 * i, half = w * Math.sin(Math.PI * Math.min(1, v * 1.05)) * 0.95, sd = i % 2 ? 1 : -1, y = gy - tall * v;
        fea.M(tx, y).Q(tx + sd * half * 0.5, y - tall * 0.02, tx + sd * half * 0.85, y - tall * 0.075);
      }
      stroke(c2, fea, seg(pl, 0.3, 0.9), { rgb: WHITE, w: 0.8, a: a * 0.6, glow: 0 });
      /* the ground and the lip of the spring */
      const gr = line().M(lx - cw * 1.2, gy).Q(lx, gy - 3, lx + cw * 1.3, gy + 1).A(sx, gy + 5, cw * 0.42, cw * 0.09);
      stroke(c2, gr, seg(pl, 0.1, 0.6), { rgb: STEEL, w: 0.8, a: a * 0.6, glow: 0 });
      /* the dead: thin shades, tapering to nothing at the foot, each bent to the water */
      const n = S.slim ? 7 : 8, pd = seg(pl, 0.35, 1);
      for (let i = 0; i < n; i++) {
        const side = i % 2 ? 1 : -1, off = (0.5 + 0.5 * hash(i * 2.9)) * cw * (0.5 + 0.11 * i) * side;
        const x = sx + off + (side < 0 ? cw * 0.1 : 0), y = gy + 2 + 9 * hash(i * 5.7), h = hd * (0.8 + 0.4 * hash(i * 7.3)), lean = -side * (0.22 + 0.3 * hash(i * 4.1));
        const pi = seg(pd, (i / n) * 0.6, (i / n) * 0.6 + 0.4);
        if (pi <= 0) continue;
        c2.save(); c2.translate(x, y); c2.rotate(lean);
        c2.beginPath();
        c2.moveTo(-0.1 * h, -0.76 * h); c2.quadraticCurveTo(-0.15 * h, -0.4 * h, 0, 0); c2.quadraticCurveTo(0.15 * h, -0.4 * h, 0.1 * h, -0.76 * h); c2.quadraticCurveTo(0, -0.84 * h, -0.1 * h, -0.76 * h);
        c2.moveTo(0.1 * h, -0.93 * h); c2.arc(0, -0.93 * h, 0.1 * h, 0, TAU);
        c2.fillStyle = rgba(STEEL, 0.2 * a * pi * dead); c2.fill();
        c2.strokeStyle = rgba(STEEL, 0.62 * a * pi * dead); c2.lineWidth = 0.8; c2.stroke();
        c2.restore();
      }
    });
    /* the spring itself, unsteady */
    c.save();
    c.lineWidth = 0.8;
    for (let k = 0; k < 3; k++) {
      const f = reduce ? (k + 0.5) / 3 : (t * 0.22 + k / 3) % 1;
      c.strokeStyle = rgba(STEEL, 0.5 * a * pl * (1 - f));
      c.beginPath(); c.ellipse(sx, gy + 5, rpos(cw * 0.38 * (0.2 + 0.8 * f)), rpos(cw * 0.08 * (0.2 + 0.8 * f)), 0, 0, TAU); c.stroke();
    }
    c.restore();
  }

  /* ---- the right: the lake, its outflow, the guards ---- */
  if (pr > 0.01) {
    cache(c, 'dt-right', `${Math.round(rx)},${Math.round(gy)},${Math.round(cw)}|${Math.round(pr * 40)}|${Math.round(a * 25)}`, [rx - cw * 1.6, gy - hg * 1.55, cw * 2.9, hg * 1.55 + lry * 2 + 34], (c2) => {
      /* the lake: a still rim, and the cold water leaving it */
      const lake = line().A(lakeX, gy, lrx, lry).A(lakeX, gy, lrx * 0.62, lry * 0.6)
        .M(lakeX - lrx * 0.9, gy + lry * 0.5).C(lakeX - lrx * 1.3, gy + lry * 1.6, lakeX - lrx * 1.5, gy + lry * 0.6, lakeX - lrx * 1.95, gy + lry * 2.2)
        .M(lakeX - lrx * 0.78, gy + lry * 0.72).C(lakeX - lrx * 1.2, gy + lry * 2.0, lakeX - lrx * 1.4, gy + lry * 1.1, lakeX - lrx * 1.8, gy + lry * 2.6);
      stroke(c2, lake, seg(pr, 0, 0.6), { rgb: GOLD, w: 1, a: a * 0.9, glow: 0.8 });
      /* the guards, in front of it: tall, cloaked, a crest on the helmet, a spear grounded */
      const pg = seg(pr, 0.35, 1);
      for (let i = 0; i < 2; i++) {
        const x = lakeX + (i ? lrx * 0.3 : -lrx * 0.42), y = gy + lry + 7 + i * 3, h = hg * (i ? 0.94 : 1), face = i ? -1 : 1, pi = seg(pg, i * 0.3, i * 0.3 + 0.6);
        if (pi <= 0) continue;
        c2.save(); c2.translate(x, y);
        c2.beginPath();
        c2.moveTo(-0.12 * h, -0.8 * h); c2.lineTo(-0.17 * h, 0); c2.lineTo(0.17 * h, 0); c2.lineTo(0.12 * h, -0.8 * h); c2.quadraticCurveTo(0, -0.87 * h, -0.12 * h, -0.8 * h);
        c2.moveTo(0.095 * h, -0.95 * h); c2.arc(0, -0.95 * h, 0.095 * h, 0, TAU);
        c2.fillStyle = rgba(BONE, 0.17 * a * pi); c2.fill();
        c2.strokeStyle = rgba(BONE, 0.75 * a * pi); c2.lineWidth = 0.9; c2.stroke();
        c2.beginPath();
        /* crest, spear, the arm that holds it */
        c2.moveTo(-0.1 * h * face, -1.02 * h); c2.quadraticCurveTo(0, -1.2 * h, 0.14 * h * face, -1.0 * h);
        c2.moveTo(0.27 * h * face, 0); c2.lineTo(0.27 * h * face, -1.36 * h);
        c2.moveTo(0.27 * h * face, -1.36 * h); c2.lineTo(0.24 * h * face, -1.27 * h); c2.lineTo(0.3 * h * face, -1.27 * h); c2.closePath();
        c2.moveTo(0.1 * h * face, -0.7 * h); c2.lineTo(0.27 * h * face, -0.62 * h);
        c2.strokeStyle = rgba(GOLD, 0.8 * a * pi); c2.lineWidth = 0.9; c2.stroke();
        c2.restore();
      }
    });
    /* one slow ring on the lake; it brightens when it has been drunk from */
    c.save();
    const f = reduce ? 0.5 : (t * 0.12) % 1;
    c.strokeStyle = rgba(GOLD, (0.35 + 0.4 * S.memory) * a * pr * (1 - f)); c.lineWidth = 0.8;
    c.beginPath(); c.ellipse(lakeX, gy, rpos(lrx * (0.15 + 0.8 * f)), rpos(lry * (0.15 + 0.8 * f)), 0, 0, TAU); c.stroke();
    c.restore();
  }
}
