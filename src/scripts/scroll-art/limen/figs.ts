/**
 * Before and Behind: what is drawn inside the figures.
 *
 *   heroHead   the head over the title, carved and lit, with its two lines of sight.
 *   elements   Fig. I: fire, air, water and earth as one heap, settling to their places as the face arrives.
 *   timeStrip  Fig. IV: what is coming passes the walker and becomes what has happened; only the faced side is seen.
 *   wheel      Fig. VII: the four hinges, with a drawing for each thing that turns on them.
 *   gatesArt   Fig. VIII: the shrine round the gates; embers while they stand open, a garland when they shut.
 *
 * The page's own script still owns every control. These read the control's
 * state (a slider's value, the pressed button, a class) and draw from it.
 */
import { TAU, clamp01, halo, hash, lerp, line, rpos, seg, smooth, spark, stroke } from '../kit';
import type { Line } from '../kit';
import { BRONZE, EMBER, EOS, HES, INK, PETAL, THORN, beads, beams, rgba, sculpt } from './head';

/* ------------------------------------------------------------------ */
/* hero                                                                */
/* ------------------------------------------------------------------ */

/** The canvas sits exactly under the hero SVG (viewBox -1.62 -1.1 3.24 2.2). */
export function heroHead(c: CanvasRenderingContext2D, w: number, h: number, p: number, t: number) {
  const s = w / 3.24;
  c.save(); c.translate(w / 2, h / 2); c.scale(s, s);
  beads(c, t, seg(p, 0, 0.5));
  beams(c, t, seg(p, 0.45, 1), 1.6);
  sculpt(c, { p: seg(p, 0.1, 1), time: t, px: 1 / s });
  c.restore();
}

/* ------------------------------------------------------------------ */
/* Fig. I                                                              */
/* ------------------------------------------------------------------ */

const FIRE = '244,150,72', AIR = '216,222,238', WATER = HES, EARTH = BRONZE;

/**
 * `tt` is the slider, 0 the ball and 1 the face. (hx, hy, hs) place the
 * head: its centre and the pixels per head unit, taken from the SVG above.
 */
export function elements(c: CanvasRenderingContext2D, w: number, h: number, tt: number, t: number, hx: number, hy: number, hs: number) {
  c.save(); c.translate(hx, hy); c.scale(hs, hs);
  sculpt(c, { t: tt, p: 1, a: 0.25 + 0.75 * seg(tt, 0.5, 1), time: t, px: 1 / hs });
  c.restore();
  c.globalCompositeOperation = 'lighter';
  const n = w < 420 ? 170 : 260;
  for (let i = 0; i < n; i++) {
    const el = i % 4, k = smooth(clamp01(tt * 1.3 - hash(i * 7.1 + 7) * 0.3));
    /* the heap: everything in one ball, turning */
    const an = hash(i * 1.3) * TAU + t * (0.35 + hash(i + 1) * 0.5) * (i % 2 ? 1 : -1);
    const rad = 0.88 * Math.sqrt(hash(i * 2.1 + 2)) * (1 + 0.06 * Math.sin(t * 1.3 + i));
    const x0 = hx + Math.cos(an) * rad * hs, y0 = hy + Math.sin(an) * rad * hs;
    /* its place: fire highest, air under it, then water, and earth lowest */
    let x1 = hash(i * 3.3 + 3) * w, y1 = 0;
    if (el === 0) { const u = (t * 0.22 * (0.5 + hash(i + 5)) + hash(i + 11)) % 1; y1 = h * (0.13 - 0.12 * u) + hash(i + 4) * h * 0.03; x1 += Math.sin(t * 2 + i) * 3; }
    else if (el === 1) { x1 = ((hash(i * 3.3 + 3) + t * 0.012 * (0.4 + hash(i + 6))) % 1) * w; y1 = h * (0.2 + 0.3 * hash(i + 4)) + Math.sin(t * 0.7 + i) * 4; }
    else if (el === 2) y1 = h * (0.8 + 0.07 * hash(i + 4)) + Math.sin(x1 * 0.045 + t * 1.3) * 3.5;
    else y1 = h * (0.915 + 0.075 * hash(i + 4));
    const x = lerp(x0, x1, k), y = lerp(y0, y1, k);
    const rgb = el === 0 ? FIRE : el === 1 ? AIR : el === 2 ? WATER : EARTH;
    const a = el === 1 ? 0.5 : el === 3 ? 0.85 : 0.8, r = (el === 3 ? 1.5 : 1.05) + hash(i + 8) * 0.9;
    if (el === 0) {
      /* fire is a tongue, taller the nearer it is to its place */
      c.beginPath(); c.moveTo(x - r * 0.8, y + r); c.quadraticCurveTo(x - r, y - r * (1 + 2.6 * k), x + Math.sin(t * 5 + i) * 1.2 * k, y - r * (1.6 + 4.4 * k)); c.quadraticCurveTo(x + r, y - r * (1 + 2.6 * k), x + r * 0.8, y + r); c.closePath();
      c.fillStyle = rgba(rgb, a); c.fill();
    } else { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = rgba(rgb, a); c.fill(); }
    if (i % 5 === 0) halo(c, x, y, r * 6, rgb, 0.14);
  }
  /* settled, the water finds a surface and the earth a floor */
  const st = smooth(seg(tt, 0.7, 1));
  if (st > 0) {
    for (let j = 0; j < 2; j++) {
      c.beginPath();
      for (let k = 0; k <= 48; k++) { const x = (k / 48) * w, y = h * (0.795 + j * 0.045) + Math.sin(x * 0.045 + t * 1.3 + j * 2) * 3.5; if (k) c.lineTo(x, y); else c.moveTo(x, y); }
      c.strokeStyle = rgba(WATER, (0.6 - j * 0.25) * st); c.lineWidth = 1.2; c.stroke();
    }
    c.beginPath(); c.moveTo(0, h * 0.905); c.lineTo(w, h * 0.905); c.strokeStyle = rgba(EARTH, 0.6 * st); c.lineWidth = 1; c.stroke();
  }
  c.globalCompositeOperation = 'source-over';
}

/* ------------------------------------------------------------------ */
/* Fig. IV                                                             */
/* ------------------------------------------------------------------ */

/** `mode` is the pressed button: english, homer or janus. Time carries the walker east; what is coming passes him westward. */
export function timeStrip(c: CanvasRenderingContext2D, w: number, h: number, mode: string, t: number) {
  const cx = w / 2, gy = h * 0.72;
  const seeE = mode === 'english' ? EOS : mode === 'janus' ? HES : '', seeW = mode === 'homer' || mode === 'janus' ? EOS : '';
  /* the sight of each face */
  [[-1, seeW], [1, seeE]].forEach(([s, rgb]) => {
    if (!rgb) return;
    const g = c.createLinearGradient(cx, 0, cx + (s as number) * w * 0.5, 0);
    g.addColorStop(0, rgba(rgb as string, 0.34)); g.addColorStop(1, rgba(rgb as string, 0));
    c.beginPath(); c.moveTo(cx, gy - h * 0.34); c.lineTo(cx + (s as number) * w * 0.5, 2); c.lineTo(cx + (s as number) * w * 0.5, gy); c.lineTo(cx, gy); c.closePath(); c.fillStyle = g; c.fill();
  });
  c.beginPath(); c.moveTo(0, gy); c.lineTo(w, gy); c.strokeStyle = rgba(INK, 0.3); c.lineWidth = 1; c.stroke();
  /* events */
  const n = Math.max(14, Math.round(w / 22));
  for (let i = 0; i < n; i++) {
    const u = ((hash(i * 1.9 + 1) - t * 0.028 * (0.7 + hash(i + 3) * 0.6)) % 1 + 1) % 1, x = u * w;
    const rgb = x < cx ? seeW : seeE, tall = 7 + hash(i + 2) * (h * 0.44), near = 1 - Math.min(1, Math.abs(x - cx) / 26);
    if (rgb) {
      c.beginPath(); c.moveTo(x, gy); c.lineTo(x, gy - tall); c.strokeStyle = rgba(rgb, 0.75); c.lineWidth = 1.2; c.stroke();
      const d = 2.6 + hash(i + 5) * 1.6;
      c.beginPath(); c.moveTo(x, gy - tall - d); c.lineTo(x + d, gy - tall); c.lineTo(x, gy - tall + d); c.lineTo(x - d, gy - tall); c.closePath(); c.fillStyle = rgba(rgb, 0.95); c.fill();
      halo(c, x, gy - tall, 9, rgb, 0.3);
    } else {
      /* the unfaced side: it is there, and it is not seen */
      halo(c, x, gy - tall * 0.5, 7, INK, 0.1);
      c.beginPath(); c.moveTo(x, gy); c.lineTo(x, gy - 3); c.strokeStyle = rgba(INK, 0.22); c.lineWidth = 1; c.stroke();
    }
    if (near > 0) halo(c, cx, gy - 6, 16, INK, 0.3 * near);
  }
  /* the walker's place on the line */
  c.beginPath(); c.moveTo(cx, gy + 5); c.lineTo(cx - 4.5, gy + 12); c.lineTo(cx + 4.5, gy + 12); c.closePath(); c.fillStyle = rgba(INK, 0.9); c.fill();
  c.beginPath(); c.moveTo(cx, gy); c.lineTo(cx, gy - h * 0.34); c.strokeStyle = rgba(INK, 0.5); c.setLineDash([2, 3]); c.stroke(); c.setLineDash([]);
}

/* ------------------------------------------------------------------ */
/* Fig. VII                                                            */
/* ------------------------------------------------------------------ */

const R = 88;
const wheels: Record<string, () => { ln: Line; gold?: Line; fill?: (c: CanvasRenderingContext2D, a: number, t: number) => void }> = {
  compass() {
    const ln = line(), gold = line();
    ln.A(0, 0, 58, 58).A(0, 0, 30, 30);
    for (let k = 0; k < 4; k++) {
      const a = (k * TAU) / 4 - Math.PI / 2, b = a + Math.PI / 4, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
      gold.M(ca * 84, sa * 84).L(-sa * 10, ca * 10).L(0, 0).L(sa * 10, -ca * 10).Z();
      ln.M(cb * 50, sb * 50).L(-sb * 7 + cb * 9, cb * 7 + sb * 9).L(0, 0).L(sb * 7 + cb * 9, -cb * 7 + sb * 9).Z();
    }
    return {
      ln, gold, fill(c, a) {
        for (let k = 0; k < 4; k++) { const an = (k * TAU) / 4 - Math.PI / 2, ca = Math.cos(an), sa = Math.sin(an); c.beginPath(); c.moveTo(ca * 84, sa * 84); c.lineTo(-sa * 10, ca * 10); c.lineTo(0, 0); c.closePath(); c.fillStyle = rgba(EOS, 0.34 * a); c.fill(); }
      },
    };
  },
  year() {
    const ln = line(), gold = line();
    ln.A(0, 0, 64, 64);
    for (let k = 0; k < 12; k++) { const a = (k * TAU) / 12, tgt = k % 3 ? ln : gold; tgt.M(Math.cos(a) * 64, Math.sin(a) * 64).L(Math.cos(a) * R, Math.sin(a) * R); }
    /* the first of January, a few days past the lowest hinge */
    const j = Math.PI / 2 + 0.17; gold.M(Math.cos(j) * R, Math.sin(j) * R).L(Math.cos(j) * (R + 12), Math.sin(j) * (R + 12));
    return {
      ln, gold, fill(c, a, t) {
        c.beginPath(); c.moveTo(-64, 0); c.arc(0, 0, 64, Math.PI, 0, true); c.closePath(); c.fillStyle = rgba(HES, 0.16 * a); c.fill();
        c.beginPath(); c.moveTo(-64, 0); c.arc(0, 0, 64, Math.PI, 0); c.closePath(); c.fillStyle = rgba(EOS, 0.1 * a); c.fill();
        /* the sun goes round by the signs: up from the left at spring, highest at summer */
        const an = Math.PI + t * 0.16;
        halo(c, Math.cos(an) * 76, Math.sin(an) * 76, 26, EOS, 0.5 * a);
        c.beginPath(); c.arc(Math.cos(an) * 76, Math.sin(an) * 76, 4.2, 0, TAU); c.fillStyle = rgba('250,224,170', a); c.fill();
      },
    };
  },
  chart() {
    const ln = line(), gold = line();
    ln.A(0, 0, 30, 30).A(0, 0, 72, 72);
    for (let k = 0; k < 12; k++) { if (k % 3 === 0) continue; const a = (k * TAU) / 12; ln.M(Math.cos(a) * 30, Math.sin(a) * 30).L(Math.cos(a) * R, Math.sin(a) * R); }
    gold.M(-R, 0).L(R, 0).M(0, -R).L(0, R);
    return {
      ln, gold, fill(c, a, t) {
        /* under the horizon, the half of the sky that cannot be seen */
        c.beginPath(); c.moveTo(-R, 0); c.arc(0, 0, R, Math.PI, 0, true); c.closePath(); c.fillStyle = 'rgba(4,3,6,' + (0.5 * a).toFixed(3) + ')'; c.fill();
        for (let i = 0; i < 7; i++) { const an = hash(i * 3.7) * TAU - t * 0.05 * (0.4 + hash(i)), rr = 40 + hash(i + 2) * 28; spark(c, Math.cos(an) * rr, Math.sin(an) * rr, 1.6, i % 2 ? HES : EOS, 0.85 * a); }
      },
    };
  },
  town() {
    const ln = line(), gold = line(), q = 60;
    ln.M(-q, -q).L(q, -q).L(q, q).L(-q, q).Z();
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      const x = sx * (9 + i * 25), y = sy * (9 + j * 25);
      ln.M(x, y).L(x + sx * 19, y).L(x + sx * 19, y + sy * 19).L(x, y + sy * 19).Z();
    }
    gold.M(-3, -q - 8).L(-3, q + 8).M(3, -q - 8).L(3, q + 8).M(-q - 8, -3).L(q + 8, -3).M(-q - 8, 3).L(q + 8, 3);
    return { ln, gold, fill(c, a) { c.fillStyle = rgba(EOS, 0.5 * a); c.fillRect(-7, -7, 14, 14); halo(c, 0, 0, 30, EOS, 0.3 * a); } };
  },
  virtue() {
    const ln = line(), gold = line();
    for (let k = 0; k < 4; k++) { const a = (k * TAU) / 4; ln.A(Math.cos(a) * 36, Math.sin(a) * 36, 36, 36, a + Math.PI, a + Math.PI + TAU); }
    gold.A(0, 0, 14, 14).A(0, 0, 72, 72);
    return { ln, gold, fill(c, a) { halo(c, 0, 0, 40, EOS, 0.22 * a); } };
  },
};
const built = new Map<string, ReturnType<(typeof wheels)[string]>>();

/** `mode` is the pressed button; `since` the seconds since it was pressed (the drawing comes in over about a second). */
export function wheel(c: CanvasRenderingContext2D, w: number, h: number, mode: string, since: number, t: number) {
  const s = w / 400;
  c.save(); c.translate(w / 2, h / 2); c.scale(s, s);
  /* the graduated ring the four hinges sit on, and a second that turns round it */
  c.beginPath();
  for (let i = 0; i < 72; i++) { const a = (i * TAU) / 72, r1 = i % 6 ? R + 4 : R + 8; c.moveTo(Math.cos(a) * R, Math.sin(a) * R); c.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); }
  c.strokeStyle = rgba(INK, 0.4); c.lineWidth = 0.9; c.stroke();
  c.save(); c.rotate(t * 0.05); c.setLineDash([1.5, 6.2]); c.beginPath(); c.arc(0, 0, R + 13, 0, TAU); c.strokeStyle = rgba(BRONZE, 0.8); c.lineWidth = 1.4; c.stroke(); c.setLineDash([]); c.restore();
  const mk = wheels[mode];
  if (mk) {
    if (!built.has(mode)) built.set(mode, mk());
    const d = built.get(mode)!, p = smooth(clamp01(since / 1.1));
    if (d.fill) d.fill(c, seg(p, 0.5, 1), t);
    stroke(c, d.ln, p, { rgb: INK, w: 1.1, a: 0.6, glow: 0.8 });
    if (d.gold) stroke(c, d.gold, seg(p, 0.25, 1), { rgb: EOS, w: 1.5, a: 0.95, glow: 1.2 });
  }
  /* the hinges themselves */
  for (let k = 0; k < 4; k++) { const a = (k * TAU) / 4; halo(c, Math.cos(a) * R, Math.sin(a) * R, 20, EOS, 0.3 + 0.14 * Math.sin(t * 1.4 + k * 1.57)); }
  c.restore();
}

/* ------------------------------------------------------------------ */
/* Fig. VIII                                                           */
/* ------------------------------------------------------------------ */

/**
 * (cx, y0) is the top centre of the doorway, dw and dh its size. `q` runs
 * 0 (shut) to 1 (open), eased by the caller.
 */
export function gatesArt(c: CanvasRenderingContext2D, w: number, h: number, cx: number, y0: number, dw: number, dh: number, q: number, t: number) {
  const hw = dw / 2, by = y0 + dh, wall = Math.max(0, Math.min(150, w / 2 - hw - 26));
  const ink = (a: number) => rgba(INK, a);
  c.lineWidth = 1; c.lineJoin = 'round';
  /* the lattice walls either side, as the coins show the shrine */
  for (const s of [-1, 1]) {
    const x0 = cx + s * (hw + 18), x1 = x0 + s * wall, top = y0 + 20;
    if (wall > 20) {
      c.save(); c.beginPath(); c.rect(Math.min(x0, x1), top, wall, by - top); c.clip();
      c.beginPath();
      for (let k = -8; k < 22; k++) { const x = Math.min(x0, x1) + k * 14; c.moveTo(x, by); c.lineTo(x + (by - top), top); c.moveTo(x, top); c.lineTo(x + (by - top), by); }
      c.strokeStyle = rgba(BRONZE, 0.5); c.stroke();
      c.restore();
      c.strokeStyle = ink(0.4); c.strokeRect(Math.min(x0, x1) + 0.5, top + 0.5, wall - 1, by - top - 1);
      c.beginPath(); c.moveTo(x0, top - 5); c.lineTo(x1 + s * 5, top - 5); c.lineTo(x1 + s * 5, top); c.strokeStyle = ink(0.4); c.stroke();
    }
    /* pier */
    c.fillStyle = 'rgb(30,27,36)'; c.fillRect(Math.min(cx + s * (hw + 5), cx + s * (hw + 18)), y0 - 4, 13, dh + 4);
    c.strokeStyle = ink(0.45); c.strokeRect(Math.min(cx + s * (hw + 5), cx + s * (hw + 18)) + 0.5, y0 - 3.5, 12, dh + 3);
    c.beginPath(); for (let j = 1; j < 6; j++) { const y = y0 + (dh * j) / 6; c.moveTo(cx + s * (hw + 5), y); c.lineTo(cx + s * (hw + 18), y); } c.strokeStyle = ink(0.16); c.stroke();
  }
  /* entablature and a low pediment */
  c.fillStyle = 'rgb(34,30,40)'; c.fillRect(cx - hw - 24, y0 - 17, dw + 48, 13);
  c.strokeStyle = ink(0.5); c.strokeRect(cx - hw - 23.5, y0 - 16.5, dw + 47, 12);
  c.beginPath(); c.moveTo(cx - hw - 28, y0 - 17); c.lineTo(cx, y0 - 38); c.lineTo(cx + hw + 28, y0 - 17); c.closePath(); c.fillStyle = 'rgb(26,23,31)'; c.fill(); c.strokeStyle = ink(0.5); c.stroke();
  c.beginPath(); for (let k = -7; k <= 7; k++) { c.moveTo(cx + k * (dw + 40) / 15, y0 - 15); c.lineTo(cx + k * (dw + 40) / 15, y0 - 6); } c.strokeStyle = ink(0.18); c.stroke();
  spark(c, cx, y0 - 26, 1.6, EOS, 0.7);
  /* steps */
  c.beginPath(); c.moveTo(cx - hw - wall - 26, by + 0.5); c.lineTo(cx + hw + wall + 26, by + 0.5); c.moveTo(cx - hw - 40, by + 7.5); c.lineTo(cx + hw + 40, by + 7.5); c.strokeStyle = ink(0.35); c.stroke();

  /* open: Rome in arms */
  if (q > 0.01) {
    c.globalCompositeOperation = 'lighter';
    halo(c, cx, by - dh * 0.3, dw * 1.5, EMBER, 0.36 * q);
    for (let i = 0; i < 46; i++) {
      const u = (hash(i * 1.7 + 3) + t * (0.16 + hash(i + 1) * 0.22)) % 1;
      const x = cx + (hash(i * 2.9) - 0.5) * dw * 0.6 * (1 + u * 2.2) + Math.sin(t * 2 + i) * 5 * u, y = by - 8 - u * (dh + 70);
      spark(c, x, y, 0.8 + hash(i + 7) * 1.2, i % 3 ? EMBER : EOS, (1 - u) * (1 - u) * q);
    }
    c.globalCompositeOperation = 'source-over';
  }
  /* shut: the garland goes up */
  const sh = 1 - q;
  if (sh > 0.01) {
    const gl = line().M(cx - hw - 4, y0 + 1).Q(cx, y0 + 40, cx + hw + 4, y0 + 1, 30);
    stroke(c, gl, sh, { rgb: THORN, w: 2, a: 0.95, glow: 0.8 });
    for (let i = 1; i < 14; i++) {
      const f = i / 14; if (f > sh) continue;
      const g = gl.at(f), sd = i % 2 ? 1 : -1;
      c.beginPath(); c.ellipse(g[0] + Math.cos(g[2] + sd * 1.2) * 5, g[1] + Math.sin(g[2] + sd * 1.2) * 5, 5, 2.1, g[2] + sd * 0.9, 0, TAU); c.fillStyle = rgba(THORN, 0.9 * sh); c.fill();
      if (i % 3 === 0) { c.beginPath(); c.arc(g[0], g[1] + 2, rpos(2.4), 0, TAU); c.fillStyle = rgba(PETAL, 0.95 * sh); c.fill(); }
    }
    halo(c, cx, y0 + dh * 0.5, dw * 1.2, HES, 0.12 * sh);
  }
}
