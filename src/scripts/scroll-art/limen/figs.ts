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
import { TAU, clamp01, halo, hash, lerp, line, noise, rpos, seg, smooth, spark, stroke } from '../kit';
import type { Line } from '../kit';
import { BRONZE, EMBER, EOS, HES, INK, PETAL, THORN, beads, beams, outline, rgba, ring, sculpt } from './head';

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
  const Rb = 0.92 * hs, ball = 1 - smooth(seg(tt, 0.08, 0.62)), st = smooth(seg(tt, 0.7, 1));
  let g: CanvasGradient;
  const wave = (x: number, j: number) => h * (0.795 + j * 0.032) + Math.sin(x * (0.045 - j * 0.008) + t * (1.3 - j * 0.3) + j * 2) * (3.5 - j * 0.8);
  const land = (x: number) => h * 0.915 - noise(x * 0.03 + 4) * h * 0.04;

  /* settled, each element has a place with some depth to it: laid down back to front */
  if (st > 0) {
    g = c.createLinearGradient(0, 0, 0, h * 0.26); g.addColorStop(0, rgba(FIRE, 0.34 * st)); g.addColorStop(1, rgba(FIRE, 0));
    c.fillStyle = g; c.fillRect(0, 0, w, h * 0.26);
    for (let j = 0; j < 6; j++) {
      const y0 = h * (0.22 + j * 0.055), far = j % 2;
      c.beginPath();
      for (let k = 0; k <= 40; k++) { const x = (k / 40) * w, y = y0 + Math.sin(x * (0.012 + far * 0.006) + t * (0.3 + far * 0.25) + j * 1.7) * (5 + j); if (k) c.lineTo(x, y); else c.moveTo(x, y); }
      c.strokeStyle = rgba(AIR, (far ? 0.08 : 0.16) * st); c.lineWidth = far ? 1 : 1.7; c.stroke();
    }
    for (let j = 0; j < 3; j++) {
      c.beginPath(); c.moveTo(0, h);
      for (let k = 0; k <= 48; k++) { const x = (k / 48) * w; c.lineTo(x, wave(x, j)); }
      c.lineTo(w, h); c.closePath();
      g = c.createLinearGradient(0, h * 0.78, 0, h * 0.93); g.addColorStop(0, rgba(WATER, (0.2 + j * 0.08) * st)); g.addColorStop(1, 'rgba(34,44,84,' + (0.34 * st).toFixed(3) + ')');
      c.fillStyle = g; c.fill();
    }
    c.beginPath(); c.moveTo(0, h);
    for (let k = 0; k <= 48; k++) { const x = (k / 48) * w; c.lineTo(x, land(x)); }
    c.lineTo(w, h); c.closePath();
    g = c.createLinearGradient(0, h * 0.87, 0, h); g.addColorStop(0, 'rgba(128,88,48,' + (0.96 * st).toFixed(3) + ')'); g.addColorStop(1, 'rgba(40,26,15,' + (0.98 * st).toFixed(3) + ')');
    c.fillStyle = g; c.fill();
    c.beginPath();
    for (const f of [0.945, 0.972]) for (let k = 0; k <= 24; k++) { const x = (k / 24) * w, y = h * f + noise(x * 0.02 + f * 40) * 3; if (k) c.lineTo(x, y); else c.moveTo(x, y); }
    c.strokeStyle = 'rgba(20,12,6,' + (0.5 * st).toFixed(3) + ')'; c.lineWidth = 1; c.stroke();
  }

  /* while it is still one heap it is a ball with a far side */
  if (ball > 0.01) {
    g = c.createRadialGradient(hx - Rb * 0.36, hy - Rb * 0.42, Rb * 0.05, hx, hy, Rb);
    g.addColorStop(0, 'rgba(74,76,110,' + (0.62 * ball).toFixed(3) + ')'); g.addColorStop(0.62, 'rgba(20,19,30,' + (0.82 * ball).toFixed(3) + ')'); g.addColorStop(1, 'rgba(5,4,8,' + (0.94 * ball).toFixed(3) + ')');
    c.beginPath(); c.arc(hx, hy, rpos(Rb), 0, TAU); c.fillStyle = g; c.fill();
    c.beginPath(); c.ellipse(hx, hy + Rb * 1.12, Rb * 0.8, Rb * 0.07, 0, 0, TAU); c.fillStyle = 'rgba(0,0,0,' + (0.45 * ball).toFixed(3) + ')'; c.fill();
  }
  c.save(); c.translate(hx, hy); c.scale(hs, hs);
  sculpt(c, { t: tt, p: 1, a: 0.25 + 0.75 * seg(tt, 0.5, 1), time: t, px: 1 / hs });
  c.restore();

  const n = w < 420 ? 200 : 320, tilt = 0.5, ct = Math.cos(tilt), sn = Math.sin(tilt);
  for (let pass = 0; pass < 2; pass++) {
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) {
      const el = i % 4, k = smooth(clamp01(tt * 1.3 - hash(i * 7.1 + 7) * 0.3));
      /* the heap: every grain on its own orbit inside one turning ball */
      const th = hash(i * 1.3) * TAU + t * (0.22 + hash(i + 1) * 0.3), ph = Math.acos(2 * hash(i * 2.1 + 2) - 1), rr = 0.86 * Math.cbrt(hash(i * 4.7 + 9)) * (1 + 0.05 * Math.sin(t * 1.3 + i));
      const x3 = rr * Math.sin(ph) * Math.cos(th), z3 = rr * Math.sin(ph) * Math.sin(th), y3 = rr * Math.cos(ph);
      const depth = (y3 * sn + z3 * ct) / 0.86;
      if ((depth >= 0 ? 1 : 0) !== pass) continue;
      const x0 = hx + x3 * hs, y0 = hy + (y3 * ct - z3 * sn) * hs, near = (1 - k) * depth;
      /* its place: fire highest, air under it, then water, and earth lowest */
      let x1 = hash(i * 3.3 + 3) * w, y1 = 0;
      if (el === 0) { const u = (t * 0.22 * (0.5 + hash(i + 5)) + hash(i + 11)) % 1; y1 = h * (0.13 - 0.12 * u) + hash(i + 4) * h * 0.03; x1 += Math.sin(t * 2 + i) * 3; }
      else if (el === 1) { x1 = ((hash(i * 3.3 + 3) + t * 0.012 * (0.4 + hash(i + 6))) % 1) * w; y1 = h * (0.2 + 0.3 * hash(i + 4)) + Math.sin(t * 0.7 + i) * 4; }
      else if (el === 2) y1 = wave(x1, 0) + 2 + hash(i + 4) * h * 0.06;
      else y1 = land(x1) + 2 + hash(i + 4) * h * 0.07;
      const x = lerp(x0, x1, k), y = lerp(y0, y1, k);
      const rgb = el === 0 ? FIRE : el === 1 ? AIR : el === 2 ? WATER : EARTH;
      const a = (el === 1 ? 0.5 : el === 3 ? 0.85 : 0.8) * (0.62 + 0.38 * near + 0.38 * k), r = ((el === 3 ? 1.5 : 1.05) + hash(i + 8) * 0.9) * (1 + 0.5 * near);
      if (el === 0) {
        /* fire is a tongue, taller the nearer it is to its place */
        c.beginPath(); c.moveTo(x - r * 0.8, y + r); c.quadraticCurveTo(x - r, y - r * (1 + 2.6 * k), x + Math.sin(t * 5 + i) * 1.2 * k, y - r * (1.6 + 4.4 * k)); c.quadraticCurveTo(x + r, y - r * (1 + 2.6 * k), x + r * 0.8, y + r); c.closePath();
        c.fillStyle = rgba(rgb, a); c.fill();
      } else if (el === 3 && k > 0.6) {
        /* earth comes to rest as stones */
        c.beginPath(); c.ellipse(x, y, r * 1.5, r * 0.95, hash(i) * 3, 0, TAU); c.fillStyle = rgba(rgb, a * 0.8); c.fill();
      } else { c.beginPath(); c.arc(x, y, rpos(r), 0, TAU); c.fillStyle = rgba(rgb, a); c.fill(); }
      if (i % 5 === 0) halo(c, x, y, r * 6, rgb, 0.14 * (0.6 + 0.4 * near + 0.4 * k));
    }
    c.globalCompositeOperation = 'source-over';
    /* between the far grains and the near ones: the ball's own shadow and its shine */
    if (pass === 0 && ball > 0.01) {
      c.save(); c.beginPath(); c.arc(hx, hy, rpos(Rb), 0, TAU); c.clip();
      g = c.createRadialGradient(hx - Rb * 0.3, hy - Rb * 0.35, Rb * 0.3, hx, hy, Rb * 1.05); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,' + (0.6 * ball).toFixed(3) + ')');
      c.fillStyle = g; c.fillRect(hx - Rb, hy - Rb, Rb * 2, Rb * 2);
      c.restore();
    }
  }
  if (ball > 0.01) {
    c.globalCompositeOperation = 'lighter';
    halo(c, hx - Rb * 0.4, hy - Rb * 0.45, Rb * 0.5, INK, 0.2 * ball);
    c.lineWidth = 2; c.lineCap = 'round';
    c.beginPath(); c.arc(hx, hy, rpos(Rb - 1), Math.PI * 0.72, Math.PI * 1.28); c.strokeStyle = rgba(HES, 0.6 * ball); c.stroke();
    c.beginPath(); c.arc(hx, hy, rpos(Rb - 1), -Math.PI * 0.28, Math.PI * 0.28); c.strokeStyle = rgba(EOS, 0.6 * ball); c.stroke();
    c.globalCompositeOperation = 'source-over';
  }
  /* glints on the settled water */
  if (st > 0) for (let i = 0; i < 14; i++) {
    const x = (hash(i * 1.7 + 2) * w + t * 6) % w, y = wave(x, 0) + 1;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + 5 + hash(i) * 6, y); c.strokeStyle = rgba(INK, st * (0.25 + 0.5 * Math.abs(Math.sin(t * 2 + i)))); c.lineWidth = 1; c.stroke();
  }
}

/* ------------------------------------------------------------------ */
/* Fig. IV                                                             */
/* ------------------------------------------------------------------ */

/**
 * `mode` is the pressed button: english, homer or janus. Time carries the
 * walker east; what is coming passes him westward, on a plain that runs
 * back to a horizon. The side no face is turned to lies under fog.
 */
export function timeStrip(c: CanvasRenderingContext2D, w: number, h: number, mode: string, t: number) {
  const cx = w / 2, gy = h * 0.82, hz = h * 0.4;
  const seeE = mode === 'english' ? EOS : mode === 'janus' ? HES : '', seeW = mode === 'homer' || mode === 'janus' ? EOS : '';
  let g: CanvasGradient;
  /* the plain */
  g = c.createLinearGradient(0, hz, 0, gy); g.addColorStop(0, rgba(INK, 0)); g.addColorStop(1, rgba(INK, 0.09));
  c.fillStyle = g; c.fillRect(0, hz, w, gy - hz);
  c.beginPath();
  for (const z of [0, 0.12, 0.3, 0.58]) { const y = lerp(hz, gy, z); c.moveTo(0, y); c.lineTo(w, y); }
  for (let k = -10; k <= 10; k++) { c.moveTo(cx + k * w * 0.018, hz); c.lineTo(cx + k * w * 0.13, gy); }
  c.strokeStyle = rgba(INK, 0.09); c.lineWidth = 1; c.stroke();
  /* the sight of each face, laid over it */
  [[-1, seeW], [1, seeE]].forEach(([s, rgb]) => {
    if (!rgb) return;
    g = c.createLinearGradient(cx, 0, cx + (s as number) * w * 0.5, 0);
    g.addColorStop(0, rgba(rgb as string, 0.36)); g.addColorStop(1, rgba(rgb as string, 0));
    c.beginPath(); c.moveTo(cx, gy - h * 0.4); c.lineTo(cx + (s as number) * w * 0.5, 0); c.lineTo(cx + (s as number) * w * 0.5, gy); c.lineTo(cx, gy); c.closePath(); c.fillStyle = g; c.fill();
  });
  /* events: the far ones small, slow and high on the plain; the near ones large and quick */
  const n = Math.max(20, Math.round(w / 15));
  for (let band = 0; band < 3; band++) for (let i = 0; i < n; i++) {
    const z = hash(i * 4.3 + 6);
    if (Math.min(2, Math.floor(z * 3)) !== band) continue;
    const u = ((hash(i * 1.9 + 1) - t * (0.01 + 0.03 * z) * (0.8 + hash(i + 3) * 0.4)) % 1 + 1) % 1, x = u * w;
    const sc = 0.4 + 0.8 * z, y0 = lerp(hz + 3, gy, z * z * 0.6 + z * 0.4), tall = (6 + hash(i + 2) * h * 0.3) * sc, seen = x < cx ? seeW : seeE, rgb = seen || INK, a = (seen ? 0.5 : 0.3) + 0.5 * z;
    c.beginPath(); c.ellipse(x + tall * 0.25, y0 + 0.5, tall * 0.3, 1 + sc, 0, 0, TAU); c.fillStyle = 'rgba(0,0,0,' + (0.3 * z).toFixed(2) + ')'; c.fill();
    c.beginPath(); c.moveTo(x, y0); c.lineTo(x, y0 - tall); c.strokeStyle = rgba(rgb, a * 0.8); c.lineWidth = 0.7 + sc * 0.7; c.stroke();
    const d = (2 + hash(i + 5) * 1.8) * sc, kind = i % 3;
    c.beginPath();
    if (kind === 0) { c.moveTo(x, y0 - tall - d); c.lineTo(x + d, y0 - tall); c.lineTo(x, y0 - tall + d); c.lineTo(x - d, y0 - tall); c.closePath(); }
    else if (kind === 1) c.arc(x, y0 - tall, d * 0.85, 0, TAU);
    else { c.moveTo(x - d, y0 - tall + d * 0.8); c.lineTo(x, y0 - tall - d); c.lineTo(x + d, y0 - tall + d * 0.8); c.closePath(); }
    c.fillStyle = rgba(rgb, a); c.fill();
    if (seen) halo(c, x, y0 - tall, 5 + 7 * sc, rgb, 0.3 * (0.4 + 0.6 * z));
    const near = z * (1 - Math.min(1, Math.abs(x - cx) / 26));
    if (near > 0) halo(c, cx, gy - 8, 18, INK, 0.3 * near);
  }
  /* the unfaced side: it is all there, and none of it is seen */
  [[-1, seeW], [1, seeE]].forEach(([s, rgb]) => {
    if (rgb) return;
    g = c.createLinearGradient(cx, 0, cx + (s as number) * w * 0.5, 0);
    g.addColorStop(0, 'rgba(21,19,26,.25)'); g.addColorStop(0.25, 'rgba(21,19,26,.74)'); g.addColorStop(1, 'rgba(21,19,26,.93)');
    c.fillStyle = g; c.fillRect((s as number) < 0 ? 0 : cx, 0, w / 2, gy + 1);
    for (let i = 0; i < 5; i++) { const x = cx + (s as number) * (w * 0.08 + ((hash(i * 3.3) * w * 0.4 + t * 4 * (0.5 + hash(i))) % (w * 0.42))); halo(c, x, lerp(hz, gy, 0.3 + hash(i + 2) * 0.6), 30 + hash(i + 1) * 30, '60,58,72', 0.16); }
  });
  c.beginPath(); c.moveTo(0, gy); c.lineTo(w, gy); c.strokeStyle = rgba(INK, 0.35); c.lineWidth = 1; c.stroke();
  /* the walker's place on the line */
  c.beginPath(); c.ellipse(cx, gy, 13, 2.6, 0, 0, TAU); c.fillStyle = 'rgba(0,0,0,.5)'; c.fill();
  c.beginPath(); c.moveTo(cx, gy + 5); c.lineTo(cx - 4.5, gy + 12); c.lineTo(cx + 4.5, gy + 12); c.closePath(); c.fillStyle = rgba(INK, 0.9); c.fill();
  c.beginPath(); c.moveTo(cx, gy); c.lineTo(cx, gy - h * 0.4); c.strokeStyle = rgba(INK, 0.5); c.setLineDash([2, 3]); c.stroke(); c.setLineDash([]);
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
/* what gives each drawing its body: laid down under the lines */
const depth: Record<string, (c: CanvasRenderingContext2D, a: number, t: number) => void> = {
  compass(c, a) {
    c.beginPath();
    for (let i = 0; i < 32; i++) { const an = (i * TAU) / 32, r0 = i % 2 ? 58 : 30, r1 = i % 4 === 0 ? 0 : i % 2 ? 66 : 58; if (r1) { c.moveTo(Math.cos(an) * r0, Math.sin(an) * r0); c.lineTo(Math.cos(an) * r1, Math.sin(an) * r1); } }
    c.strokeStyle = rgba(INK, 0.3 * a); c.lineWidth = 0.8; c.stroke();
    /* the dark half of each long point, so the rose stands up off the card */
    for (let k = 0; k < 4; k++) { const an = (k * TAU) / 4 - Math.PI / 2, ca = Math.cos(an), sa = Math.sin(an); c.beginPath(); c.moveTo(ca * 84, sa * 84); c.lineTo(sa * 10, -ca * 10); c.lineTo(0, 0); c.closePath(); c.fillStyle = 'rgba(0,0,0,' + (0.55 * a).toFixed(3) + ')'; c.fill(); }
    c.beginPath(); c.moveTo(0, -92); c.lineTo(-4, -100); c.lineTo(0, -108); c.lineTo(4, -100); c.closePath(); c.fillStyle = rgba(EOS, a); c.fill();
  },
  year(c, a, t) {
    for (let k = 0; k < 12; k += 2) { c.beginPath(); c.arc(0, 0, R, (k * TAU) / 12, ((k + 1) * TAU) / 12); c.arc(0, 0, 64, ((k + 1) * TAU) / 12, (k * TAU) / 12, true); c.closePath(); c.fillStyle = 'rgba(0,0,0,' + (0.34 * a).toFixed(3) + ')'; c.fill(); }
    c.beginPath();
    for (let i = 0; i < 36; i++) { const an = (i * TAU) / 36; c.moveTo(Math.cos(an) * 64, Math.sin(an) * 64); c.lineTo(Math.cos(an) * 68, Math.sin(an) * 68); }
    c.strokeStyle = rgba(INK, 0.4 * a); c.lineWidth = 0.8; c.stroke();
    /* the seasons, a quarter each, from the spring hinge round by the top */
    [THORN, EOS, BRONZE, HES].forEach((rgb, q) => { c.beginPath(); c.arc(0, 0, 58, Math.PI + (q * TAU) / 4 + 0.05, Math.PI + ((q + 1) * TAU) / 4 - 0.05); c.strokeStyle = rgba(rgb, 0.75 * a); c.lineWidth = 3; c.stroke(); });
    /* the moon goes round a little over twelve times to the sun's once */
    const m = Math.PI + t * 0.16 * 12.37; c.beginPath(); c.arc(Math.cos(m) * 48, Math.sin(m) * 48, 2.6, 0, TAU); c.fillStyle = rgba('206,216,244', 0.9 * a); c.fill();
    c.beginPath(); c.arc(0, 0, 48, 0, TAU); c.strokeStyle = rgba(HES, 0.18 * a); c.lineWidth = 0.7; c.stroke();
    const an = Math.PI + t * 0.16; c.beginPath();
    for (let i = 0; i < 8; i++) { const ra = (i * TAU) / 8 + t * 0.4; c.moveTo(Math.cos(an) * 76 + Math.cos(ra) * 6, Math.sin(an) * 76 + Math.sin(ra) * 6); c.lineTo(Math.cos(an) * 76 + Math.cos(ra) * 9.5, Math.sin(an) * 76 + Math.sin(ra) * 9.5); }
    c.strokeStyle = rgba(EOS, 0.9 * a); c.lineWidth = 1; c.stroke();
  },
  chart(c, a, t) {
    for (let k = 0; k < 12; k += 2) { c.beginPath(); c.arc(0, 0, 72, (k * TAU) / 12, ((k + 1) * TAU) / 12); c.arc(0, 0, 30, ((k + 1) * TAU) / 12, (k * TAU) / 12, true); c.closePath(); c.fillStyle = rgba(INK, 0.05 * a); c.fill(); }
    /* the lines the wanderers throw to each other across the wheel */
    const pl = [0, 1, 2, 3, 4, 5, 6].map((i) => { const an = hash(i * 3.7) * TAU - t * 0.05 * (0.4 + hash(i)), rr = 40 + hash(i + 2) * 28; return [Math.cos(an) * rr, Math.sin(an) * rr]; });
    ([[0, 3, HES], [1, 4, EMBER], [2, 6, HES], [0, 5, EOS], [3, 6, EMBER]] as [number, number, string][]).forEach(([i, j, rgb]) => { c.beginPath(); c.moveTo(pl[i][0], pl[i][1]); c.lineTo(pl[j][0], pl[j][1]); c.strokeStyle = rgba(rgb, 0.4 * a); c.lineWidth = 0.8; c.stroke(); });
    pl.forEach((q, i) => halo(c, q[0], q[1], 9, i % 2 ? HES : EOS, 0.3 * a));
  },
  town(c, a) {
    c.fillStyle = 'rgba(40,36,34,' + (0.9 * a).toFixed(3) + ')'; c.fillRect(-60, -60, 120, 120);
    /* each block throws a shadow south-east, so the town stands up off the plan */
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      const x = sx * (9 + i * 25), y = sy * (9 + j * 25), x0 = Math.min(x, x + sx * 19), y0 = Math.min(y, y + sy * 19);
      c.fillStyle = 'rgba(0,0,0,' + (0.6 * a).toFixed(3) + ')'; c.fillRect(x0 + 2.5, y0 + 3.5, 19, 19);
      c.fillStyle = 'rgba(' + (88 + ((i + j) % 2) * 20) + ',' + (60 + ((i + j) % 2) * 12) + ',46,' + a.toFixed(3) + ')'; c.fillRect(x0, y0, 19, 19);
      c.fillStyle = 'rgba(20,14,10,' + (0.8 * a).toFixed(3) + ')'; c.fillRect(x0 + 6, y0 + 6, 7, 7);
    }
    /* towers at the corners and a pair at each gate */
    c.fillStyle = 'rgba(120,100,84,' + a.toFixed(3) + ')';
    for (const [x, y] of [[-60, -60], [60, -60], [60, 60], [-60, 60]]) { c.beginPath(); c.arc(x, y, 5, 0, TAU); c.fill(); }
    for (const [x, y] of [[-9, -60], [9, -60], [-9, 60], [9, 60], [-60, -9], [-60, 9], [60, -9], [60, 9]]) c.fillRect(x - 3, y - 3, 6, 6);
    c.fillStyle = rgba(EOS, 0.16 * a); c.fillRect(-3, -68, 6, 136); c.fillRect(-68, -3, 136, 6);
  },
  virtue(c, a) {
    c.lineWidth = 6; c.strokeStyle = 'rgba(0,0,0,' + (0.5 * a).toFixed(3) + ')';
    for (let k = 0; k < 4; k++) { const an = (k * TAU) / 4; c.beginPath(); c.arc(Math.cos(an) * 36 + 1.5, Math.sin(an) * 36 + 2.5, 36, 0, TAU); c.stroke(); }
    c.lineWidth = 4; c.strokeStyle = rgba(BRONZE, 0.55 * a);
    for (let k = 0; k < 4; k++) { const an = (k * TAU) / 4; c.beginPath(); c.arc(Math.cos(an) * 36, Math.sin(an) * 36, 36, 0, TAU); c.stroke(); }
    /* where two rings cross, a boss */
    for (let k = 0; k < 4; k++) { const an = (k * TAU) / 4 + Math.PI / 4, d = 36 * Math.SQRT2; c.beginPath(); c.arc(Math.cos(an) * d, Math.sin(an) * d, 3.4, 0, TAU); c.fillStyle = rgba(EOS, a); c.fill(); c.beginPath(); c.arc(Math.cos(an) * d - 0.8, Math.sin(an) * d - 0.8, 1.2, 0, TAU); c.fillStyle = 'rgba(255,244,214,' + a.toFixed(3) + ')'; c.fill(); }
  },
};
const built = new Map<string, ReturnType<(typeof wheels)[string]>>();

/** `mode` is the pressed button; `since` the seconds since it was pressed (the drawing comes in over about a second). */
export function wheel(c: CanvasRenderingContext2D, w: number, h: number, mode: string, since: number, t: number) {
  const s = w / 400;
  c.save(); c.translate(w / 2, h / 2); c.scale(s, s);
  /* the instrument: its shadow on the table, a dark face with a few stars in it, and a bronze limb with the degrees cut into it */
  let g = c.createRadialGradient(5, 9, R * 0.7, 5, 9, R + 34); g.addColorStop(0, 'rgba(0,0,0,.6)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.fillRect(-R - 40, -R - 40, R * 2 + 80, R * 2 + 80);
  g = c.createRadialGradient(-R * 0.3, -R * 0.35, R * 0.1, 0, 0, R); g.addColorStop(0, 'rgb(40,38,54)'); g.addColorStop(1, 'rgb(11,10,15)');
  c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fillStyle = g; c.fill();
  for (let i = 0; i < 26; i++) { const a = hash(i * 1.9) * TAU, rr = Math.sqrt(hash(i * 3.1)) * (R - 6); spark(c, Math.cos(a) * rr, Math.sin(a) * rr, 0.5, INK, (0.12 + hash(i) * 0.2) * (0.7 + 0.3 * Math.sin(t * 1.2 + i))); }
  g = c.createLinearGradient(-R, -R, R, R); g.addColorStop(0, 'rgb(226,176,112)'); g.addColorStop(0.45, 'rgb(120,80,42)'); g.addColorStop(0.7, 'rgb(190,140,80)'); g.addColorStop(1, 'rgb(70,44,22)');
  c.beginPath(); c.arc(0, 0, R + 6, 0, TAU); c.strokeStyle = g; c.lineWidth = 12; c.stroke();
  c.beginPath(); c.arc(0, 0, R + 12.4, 0, TAU); c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 1; c.stroke();
  c.beginPath(); c.arc(0, 0, R + 11.4, Math.PI, Math.PI * 1.6); c.strokeStyle = 'rgba(255,238,200,.55)'; c.stroke();
  c.beginPath(); c.arc(0, 0, R - 0.4, 0, TAU); c.strokeStyle = 'rgba(0,0,0,.7)'; c.lineWidth = 1.4; c.stroke();
  c.beginPath();
  for (let i = 0; i < 72; i++) { const a = (i * TAU) / 72, r1 = i % 6 ? R + 5 : R + 9; c.moveTo(Math.cos(a) * (R + 1.5), Math.sin(a) * (R + 1.5)); c.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); }
  c.strokeStyle = 'rgba(30,16,6,.85)'; c.lineWidth = 0.9; c.stroke();
  /* a second ring turns round it */
  c.save(); c.rotate(t * 0.05); c.setLineDash([1.5, 6.2]); c.beginPath(); c.arc(0, 0, R + 16.5, 0, TAU); c.strokeStyle = rgba(BRONZE, 0.8); c.lineWidth = 1.2; c.stroke(); c.setLineDash([]);
  c.beginPath(); c.moveTo(R + 13.5, 0); c.lineTo(R + 20, -2.6); c.lineTo(R + 20, 2.6); c.closePath(); c.fillStyle = rgba(EOS, 0.9); c.fill(); c.restore();
  const mk = wheels[mode];
  if (mk) {
    if (!built.has(mode)) built.set(mode, mk());
    const d = built.get(mode)!, p = smooth(clamp01(since / 1.1));
    if (depth[mode]) depth[mode](c, seg(p, 0.35, 1), t);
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
  const hw = dw / 2, by = y0 + dh, wall = Math.max(0, Math.min(150, w / 2 - hw - 30));
  const ink = (a: number) => rgba(INK, a);
  let g: CanvasGradient;
  c.lineWidth = 1; c.lineJoin = 'round';
  /* its shadow on the ground, and three steps up to it */
  c.beginPath(); c.ellipse(cx, by + 20, hw + wall + 40, 7, 0, 0, TAU); c.fillStyle = 'rgba(0,0,0,.45)'; c.fill();
  ([[hw + wall + 30, 0, 6, 62], [hw + wall + 38, 6, 6, 50], [hw + wall + 46, 12, 7, 40]] as number[][]).forEach(([sw, dy, sh, lum]) => {
    g = c.createLinearGradient(0, by + dy, 0, by + dy + sh); g.addColorStop(0, 'rgb(' + (lum + 24) + ',' + (lum + 20) + ',' + (lum + 30) + ')'); g.addColorStop(1, 'rgb(' + (lum - 14) + ',' + (lum - 16) + ',' + (lum - 8) + ')');
    c.fillStyle = g; c.fillRect(cx - sw, by + dy, sw * 2, sh);
    c.fillStyle = ink(0.22); c.fillRect(cx - sw, by + dy, sw * 2, 1);
  });
  /* the lattice walls either side, as the coins show the shrine: bronze bars over the dark inside */
  for (const s of [-1, 1]) {
    const x0 = cx + s * (hw + 20), x1 = x0 + s * wall, top = y0 + 18, lx = Math.min(x0, x1);
    if (wall > 20) {
      g = c.createLinearGradient(lx, 0, lx + wall, 0); g.addColorStop(0, s < 0 ? 'rgb(16,17,28)' : 'rgb(10,9,13)'); g.addColorStop(1, s < 0 ? 'rgb(10,9,13)' : 'rgb(24,19,15)');
      c.fillStyle = g; c.fillRect(lx, top, wall, by - top);
      c.save(); c.beginPath(); c.rect(lx, top, wall, by - top); c.clip();
      for (const [off, style, lw] of [[2, 'rgba(0,0,0,.7)', 2.2], [0, 'rgb(150,104,58)', 1.6], [-0.6, 'rgba(255,226,170,.35)', 0.6]] as [number, string, number][]) {
        c.beginPath();
        for (let k = -9; k < 24; k++) { const x = lx + k * 13 + off; c.moveTo(x, by + off); c.lineTo(x + (by - top), top + off); c.moveTo(x, top + off); c.lineTo(x + (by - top), by + off); }
        c.strokeStyle = style; c.lineWidth = lw; c.stroke();
      }
      c.restore();
      c.lineWidth = 1;
      /* coping, a post at the end, and the rail's shadow */
      g = c.createLinearGradient(0, top - 7, 0, top); g.addColorStop(0, 'rgb(96,90,104)'); g.addColorStop(1, 'rgb(44,40,52)');
      c.fillStyle = g; c.fillRect(lx - (s < 0 ? 6 : 0), top - 7, wall + 6, 7);
      c.fillStyle = 'rgb(58,54,66)'; c.fillRect(s < 0 ? lx - 6 : lx + wall - 2, top, 8, by - top);
      g = c.createLinearGradient(0, top, 0, top + 10); g.addColorStop(0, 'rgba(0,0,0,.6)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(lx, top, wall, 10);
    }
    /* a fluted pier with a capital and a base */
    const px = Math.min(cx + s * (hw + 5), cx + s * (hw + 20));
    g = c.createLinearGradient(px, 0, px + 15, 0); g.addColorStop(0, s < 0 ? 'rgb(86,90,124)' : 'rgb(70,62,60)'); g.addColorStop(0.5, 'rgb(52,48,60)'); g.addColorStop(1, s < 0 ? 'rgb(34,32,44)' : 'rgb(104,84,58)');
    c.fillStyle = g; c.fillRect(px, y0 - 4, 15, dh + 4);
    c.beginPath(); for (let j = 1; j < 4; j++) { c.moveTo(px + j * 3.75, y0 + 4); c.lineTo(px + j * 3.75, by - 5); } c.strokeStyle = 'rgba(0,0,0,.4)'; c.stroke();
    c.fillStyle = 'rgb(92,86,100)'; c.fillRect(px - 2, y0 - 7, 19, 5); c.fillRect(px - 2, by - 5, 19, 5);
    c.strokeStyle = ink(0.3); c.strokeRect(px - 1.5, y0 - 6.5, 18, 4);
  }
  /* entablature: architrave, a frieze of triglyphs, a cornice that throws a shadow; and a low pediment */
  const ex = cx - hw - 26, ew = dw + 52;
  g = c.createLinearGradient(0, y0 - 21, 0, y0 - 7); g.addColorStop(0, 'rgb(96,90,106)'); g.addColorStop(1, 'rgb(50,46,58)');
  c.fillStyle = g; c.fillRect(ex, y0 - 21, ew, 14);
  c.fillStyle = 'rgba(0,0,0,.4)';
  for (let k = 0; k < 9; k++) { const x = ex + 6 + (k * (ew - 18)) / 8; c.fillRect(x, y0 - 18, 1.6, 8); c.fillRect(x + 3, y0 - 18, 1.6, 8); }
  c.fillStyle = 'rgb(112,106,120)'; c.fillRect(ex - 4, y0 - 24, ew + 8, 3.5);
  g = c.createLinearGradient(0, y0 - 7, 0, y0 + 5); g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(cx - hw - 20, y0 - 7, dw + 40, 12);
  c.beginPath(); c.moveTo(ex - 4, y0 - 24); c.lineTo(cx, y0 - 50); c.lineTo(ex + ew + 4, y0 - 24); c.closePath();
  g = c.createLinearGradient(ex, 0, ex + ew, 0); g.addColorStop(0, 'rgb(64,66,92)'); g.addColorStop(0.5, 'rgb(40,37,48)'); g.addColorStop(1, 'rgb(78,62,44)');
  c.fillStyle = g; c.fill(); c.strokeStyle = ink(0.5); c.stroke();
  c.beginPath(); c.moveTo(ex + 12, y0 - 26.5); c.lineTo(cx, y0 - 44); c.lineTo(ex + ew - 12, y0 - 26.5); c.closePath(); c.fillStyle = 'rgba(0,0,0,.4)'; c.fill();
  /* in the tympanum, the two faces */
  c.save(); c.translate(cx, y0 - 33.5); c.scale(6.6, 6.6);
  c.beginPath(); outline(c, ring(), 1); c.fillStyle = 'rgb(150,104,58)'; c.fill(); c.strokeStyle = rgba(EOS, 0.9); c.lineWidth = 0.12; c.stroke();
  c.fillStyle = 'rgba(20,10,4,.8)'; c.beginPath(); c.arc(-0.5, -0.3, 0.09, 0, TAU); c.arc(0.5, -0.3, 0.09, 0, TAU); c.fill();
  c.restore();
  /* acroteria at the three corners */
  c.strokeStyle = rgba(EOS, 0.8); c.lineWidth = 1;
  for (const [ax, ay] of [[cx, y0 - 50], [ex - 4, y0 - 24], [ex + ew + 4, y0 - 24]]) { c.beginPath(); for (let k = -2; k <= 2; k++) { c.moveTo(ax, ay); c.quadraticCurveTo(ax + k * 2, ay - 5, ax + k * 3.4, ay - 8 + Math.abs(k)); } c.stroke(); }

  /* open: Rome in arms */
  if (q > 0.01) {
    c.globalCompositeOperation = 'lighter';
    halo(c, cx, by - dh * 0.3, dw * 1.5, EMBER, 0.36 * q);
    g = c.createLinearGradient(0, by, 0, by + 20); g.addColorStop(0, rgba(EMBER, 0.5 * q)); g.addColorStop(1, rgba(EMBER, 0));
    c.beginPath(); c.moveTo(cx - hw * 0.7, by); c.lineTo(cx + hw * 0.7, by); c.lineTo(cx + hw * 1.6, by + 20); c.lineTo(cx - hw * 1.6, by + 20); c.closePath(); c.fillStyle = g; c.fill();
    c.globalCompositeOperation = 'source-over';
    /* the heap of weapons inside, against the fire */
    for (let i = 0; i < 7; i++) {
      const x0 = cx + (i - 3) * hw * 0.17, x1 = x0 + (i - 3) * hw * 0.09, y1 = by - dh * (0.62 + hash(i * 2.3) * 0.3);
      c.beginPath(); c.moveTo(x0, by); c.lineTo(x1, y1); c.strokeStyle = 'rgba(14,7,5,' + (0.9 * q).toFixed(3) + ')'; c.lineWidth = 1.8; c.stroke();
      c.beginPath(); c.moveTo(x1, y1 - 8); c.lineTo(x1 - 2.6, y1 + 2); c.lineTo(x1 + 2.6, y1 + 2); c.closePath(); c.fillStyle = 'rgba(14,7,5,' + (0.9 * q).toFixed(3) + ')'; c.fill();
    }
    c.beginPath(); c.arc(cx - hw * 0.2, by - 2, hw * 0.3, Math.PI, 0); c.fillStyle = 'rgba(14,7,5,' + (0.85 * q).toFixed(3) + ')'; c.fill();
    /* smoke over the roof */
    for (let i = 0; i < 7; i++) { const u = (hash(i * 3.1) + t * (0.05 + hash(i) * 0.04)) % 1; halo(c, cx + Math.sin(u * 4 + i) * 10 + u * 26, y0 - 50 - u * 60, 9 + u * 22, '120,110,112', 0.2 * q * (1 - u)); }
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 52; i++) {
      const u = (hash(i * 1.7 + 3) + t * (0.16 + hash(i + 1) * 0.22)) % 1;
      const x = cx + (hash(i * 2.9) - 0.5) * dw * 0.6 * (1 + u * 2.2) + Math.sin(t * 2 + i) * 5 * u, y = by - 8 - u * (dh + 80);
      spark(c, x, y, 0.8 + hash(i + 7) * 1.2, i % 3 ? EMBER : EOS, (1 - u) * (1 - u) * q);
    }
    c.globalCompositeOperation = 'source-over';
  }
  /* shut: the garland goes up, and a lamp burns quietly at each pier */
  const sh = 1 - q;
  if (sh > 0.01) {
    const gl = line().M(cx - hw - 4, y0 + 1).Q(cx, y0 + 40, cx + hw + 4, y0 + 1, 30);
    c.save(); c.translate(1.5, 3); stroke(c, gl, sh, { rgb: '0,0,0', w: 3, a: 0.5, glow: 0 }); c.restore();
    stroke(c, gl, sh, { rgb: THORN, w: 2.2, a: 0.95, glow: 0.8 });
    for (let i = 1; i < 18; i++) {
      const f = i / 18; if (f > sh) continue;
      const p = gl.at(f), sd = i % 2 ? 1 : -1;
      c.beginPath(); c.ellipse(p[0] + Math.cos(p[2] + sd * 1.2) * 5, p[1] + Math.sin(p[2] + sd * 1.2) * 5, 5, 2.1, p[2] + sd * 0.9, 0, TAU); c.fillStyle = rgba(i % 4 < 2 ? THORN : '104,124,80', 0.92 * sh); c.fill();
      if (i % 3 === 0) { for (let k = 0; k < 5; k++) { const an = (k * TAU) / 5 + i; c.beginPath(); c.arc(p[0] + Math.cos(an) * 2, p[1] + 2 + Math.sin(an) * 2, rpos(1.5), 0, TAU); c.fillStyle = rgba(PETAL, 0.95 * sh); c.fill(); } c.beginPath(); c.arc(p[0], p[1] + 2, 1, 0, TAU); c.fillStyle = rgba(EOS, sh); c.fill(); }
    }
    c.globalCompositeOperation = 'lighter';
    for (const s of [-1, 1]) { const lxp = cx + s * (hw + 12.5), fl = 0.8 + 0.2 * Math.sin(t * 5 + s * 2); halo(c, lxp, y0 + 18, 30, s < 0 ? HES : EOS, 0.34 * sh * fl); spark(c, lxp, y0 + 18, 1.6, '255,240,206', 0.95 * sh); }
    halo(c, cx, y0 + dh * 0.5, dw * 1.2, HES, 0.1 * sh);
    c.globalCompositeOperation = 'source-over';
  }
  void h;
}
