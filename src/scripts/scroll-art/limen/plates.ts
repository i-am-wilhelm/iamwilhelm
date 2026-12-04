/**
 * Before and Behind: the four plates set into the column.
 *
 *   gape       χάος, a gap standing open: the rock parts and both lights fall in.
 *   crossing   Olympus to the Janiculum: the ship he is said to have invented, on its way.
 *   twoFronts  "Every door has two fronts": the head parts down its seam and the gap is a doorway.
 *   saturn     The moon named for him trading places with Epimetheus, round the exile he took in.
 *
 * Each is drawn for (w, h) in CSS pixels at progress p (how far the scroll
 * has brought it in) and time t in seconds.
 */
import { TAU, clamp01, halo, hash, lerp, line, noise, rpos, seg, smooth, spark, stroke } from '../kit';
import { BEARD, BRONZE, EOS, HES, INK, beam, face, half, rgba } from './head';

/* ------------------------------------------------------------------ */
/* χάος                                                                */
/* ------------------------------------------------------------------ */

export function gape(c: CanvasRenderingContext2D, w: number, h: number, p: number, t: number) {
  const e = smooth(p), cx = w / 2;
  const mid = (y: number) => cx + (noise(y * 0.011 + 7) - 0.5) * w * 0.16 + (noise(y * 0.05 + 21) - 0.5) * w * 0.03;
  const halfW = (y: number) => 0.6 + e * w * 0.085 * (0.12 + 0.88 * Math.pow(Math.sin(Math.PI * clamp01((y / h) * 0.9 + 0.05)), 0.8));
  const L = (y: number) => mid(y) - halfW(y) * (0.7 + 0.6 * noise(y * 0.02 + 11)) - noise(y * 0.045 + 3) * 12 * e;
  const R = (y: number) => mid(y) + halfW(y) * (0.7 + 0.6 * noise(y * 0.02 + 57)) + noise(y * 0.045 + 40) * 12 * e;

  /* the strata of whatever was there before, sagging toward the break */
  const rows = 15;
  for (let j = 0; j < rows; j++) {
    const y0 = ((j + 0.5) / rows) * h;
    for (const s of [-1, 1]) {
      const xe = s < 0 ? L(y0) : R(y0), x0 = s < 0 ? -2 : w + 2, ln = line();
      for (let k = 0; k <= 26; k++) {
        const x = lerp(x0, xe, k / 26), d = Math.abs(xe - x);
        const y = y0 + e * 15 * Math.exp(-d / 70) + (noise(x * 0.02 + j * 9.1) - 0.5) * 6;
        if (k) ln.L(x, y); else ln.M(x, y);
      }
      stroke(c, ln, 1, { rgb: s < 0 ? '176,186,220' : '226,200,150', w: 0.9, a: 0.13 + hash(j * 3 + s) * 0.14, glow: 0.3 });
    }
  }
  /* the opening itself */
  const n = 90;
  c.beginPath();
  for (let i = 0; i <= n; i++) { const y = (i / n) * h; if (i) c.lineTo(L(y), y); else c.moveTo(L(y), y); }
  for (let i = n; i >= 0; i--) { const y = (i / n) * h; c.lineTo(R(y), y); }
  c.closePath();
  c.fillStyle = '#040306'; c.fill();
  c.save(); c.clip();
  /* each wall of the gap is lit from its own side; the middle stays black */
  c.lineJoin = 'round'; c.lineCap = 'butt';
  for (const s of [-1, 1]) {
    c.beginPath();
    for (let i = 0; i <= n; i++) { const y = (i / n) * h, x = s < 0 ? L(y) : R(y); if (i) c.lineTo(x, y); else c.moveTo(x, y); }
    for (let k = 0; k < 16; k++) { c.strokeStyle = rgba(s < 0 ? HES : EOS, (0.035 + k * 0.004) * e); c.lineWidth = w * 0.13 * Math.pow(0.8, k); c.stroke(); }
  }
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 46; i++) {
    const u = (hash(i * 1.7) + t * (0.03 + hash(i + 4) * 0.05)) % 1, y = h * (1 - u);
    const x = lerp(L(y) + 3, R(y) - 3, hash(i * 2.3 + 1));
    spark(c, x, y, 0.6 + hash(i + 2) * 1.1, x < mid(y) ? HES : EOS, e * 0.85 * Math.sin(Math.PI * u));
  }
  c.restore();
  c.globalCompositeOperation = 'source-over';
  for (const s of [-1, 1]) {
    const ln = line();
    for (let i = 0; i <= n; i++) { const y = (i / n) * h, x = s < 0 ? L(y) : R(y); if (i) ln.L(x, y); else ln.M(x, y); }
    stroke(c, ln, 1, { rgb: s < 0 ? HES : EOS, w: 1.3, a: 0.3 + 0.6 * e, glow: 1.1 });
  }
  /* the plate has no frame: it goes out into the page on every side */
  c.globalCompositeOperation = 'destination-out';
  const fade = (x0: number, y0: number, x1: number, y1: number, rx: number, ry: number, rw: number, rh: number) => {
    const f = c.createLinearGradient(x0, y0, x1, y1); f.addColorStop(0, 'rgba(0,0,0,1)'); f.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = f; c.fillRect(rx, ry, rw, rh);
  };
  fade(0, 0, 0, h * 0.16, 0, 0, w, h * 0.16); fade(0, h, 0, h * 0.84, 0, h * 0.84, w, h * 0.16);
  fade(0, 0, w * 0.1, 0, 0, 0, w * 0.1, h); fade(w, 0, w * 0.9, 0, w * 0.9, 0, w * 0.1, h);
  c.globalCompositeOperation = 'source-over';
}

/* ------------------------------------------------------------------ */
/* the crossing                                                        */
/* ------------------------------------------------------------------ */

export function crossing(c: CanvasRenderingContext2D, w: number, h: number, p: number, t: number) {
  const sea = h * 0.74;
  let g = c.createLinearGradient(0, 0, w, 0);
  g.addColorStop(0, rgba(HES, 0.2)); g.addColorStop(0.5, 'rgba(14,13,17,0)'); g.addColorStop(1, rgba(EOS, 0.26));
  c.fillStyle = g; c.fillRect(0, 0, w, sea);
  for (let i = 0; i < 26; i++) { const x = Math.pow(hash(i * 1.9), 1.5) * w * 0.6; spark(c, x, hash(i * 3.1 + 2) * sea * 0.8, 0.5 + hash(i) * 0.6, INK, (0.25 + hash(i + 5) * 0.4) * (1 - x / (w * 0.6)) * (0.8 + 0.2 * Math.sin(t * 1.3 + i))); }
  /* the sun coming up over Italy */
  halo(c, w * 0.95, sea, h * 1.1, EOS, 0.42);
  c.save(); c.beginPath(); c.rect(0, 0, w, sea); c.clip();
  c.beginPath(); c.arc(w * 0.95, sea + h * 0.02, rpos(h * 0.11), 0, TAU); c.fillStyle = rgba('250,224,170', 0.9); c.fill();
  c.restore();

  /* Olympus, over Perrhaebia */
  const mp = smooth(seg(p, 0, 0.35));
  const peaks: [number, number][] = [[0, 0.1], [0.03, 0.28], [0.065, 0.46], [0.095, 0.37], [0.13, 0.6], [0.165, 0.42], [0.2, 0.3], [0.24, 0.12], [0.28, 0]];
  const mt = line().M(-2, sea);
  peaks.forEach(([x, y]) => mt.L(x * w, sea - y * h));
  c.beginPath(); c.moveTo(-2, sea); peaks.forEach(([x, y]) => c.lineTo(x * w, sea - y * h)); c.closePath();
  c.fillStyle = 'rgba(22,22,34,' + (0.96 * mp).toFixed(3) + ')'; c.fill();
  stroke(c, mt, mp, { rgb: HES, w: 1.3, a: 0.85, glow: 1 });
  [[0.065, 0.46], [0.13, 0.6], [0.165, 0.42]].forEach(([x, y], i) => {
    const sn = line().M(x * w - h * 0.045, sea - y * h + h * 0.085).L(x * w - h * 0.012, sea - y * h + h * 0.05).L(x * w, sea - y * h + h * 0.085).L(x * w + h * 0.02, sea - y * h + h * 0.045).L(x * w + h * 0.05, sea - y * h + h * 0.09);
    stroke(c, sn, seg(mp, 0.6 + i * 0.1, 1), { rgb: INK, w: 0.9, a: 0.7, glow: 0.5 });
  });
  /* the hill that kept his name */
  const hp = smooth(seg(p, 0.25, 0.6));
  const hills: [number, number][] = [[0.75, 0], [0.79, 0.1], [0.835, 0.16], [0.875, 0.27], [0.915, 0.17], [0.955, 0.2], [1.01, 0.15]];
  c.beginPath(); c.moveTo(hills[0][0] * w, sea); hills.forEach(([x, y]) => c.lineTo(x * w, sea - y * h)); c.lineTo(w + 2, sea); c.closePath();
  c.fillStyle = 'rgba(34,27,20,' + (0.96 * hp).toFixed(3) + ')'; c.fill();
  const hl = line().M(hills[0][0] * w, sea); hills.forEach(([x, y]) => hl.L(x * w, sea - y * h));
  stroke(c, hl, hp, { rgb: EOS, w: 1.3, a: 0.85, glow: 1 });

  /* the sea */
  for (let j = 0; j < 5; j++) {
    const y = sea + 3 + j * (h - sea - 4) / 5, ln = line();
    for (let k = 0; k <= 60; k++) { const x = (k / 60) * w; const yy = y + Math.sin(x * 0.05 + t * (0.9 - j * 0.1) + j * 2) * (1.2 + j * 0.5); if (k) ln.L(x, yy); else ln.M(x, yy); }
    stroke(c, ln, 1, { rgb: INK, w: 0.8, a: 0.2 - j * 0.025, glow: 0.2 });
  }
  c.beginPath(); c.moveTo(0, sea); c.lineTo(w, sea); c.strokeStyle = rgba(INK, 0.3); c.lineWidth = 1; c.stroke();

  /* the ship */
  const sp = smooth(seg(p, 0.15, 0.95)), sx = lerp(w * 0.3, w * 0.63, sp), u = Math.min(h * 0.2, w * 0.07), bob = Math.sin(t * 1.4) * 1.3, sy = sea + 2 + bob;
  const X = (x: number) => sx + x * u, Y = (y: number) => sy + y * u;
  /* the way it has come, and its wake */
  const way = line().M(w * 0.26, sea + 5).Q(lerp(w * 0.26, sx, 0.5), sea + 10, X(-1.5), sy + 2);
  c.setLineDash([2, 5]); stroke(c, way, 1, { rgb: INK, w: 1, a: 0.3, glow: 0 }); c.setLineDash([]);
  /* its light on the water */
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(X(-0.9 + i * 0.3 + Math.sin(t + i) * 0.1), Y(0.5 + i * 0.07)); c.lineTo(X(-0.6 + i * 0.3 + Math.sin(t + i) * 0.1), Y(0.5 + i * 0.07)); c.strokeStyle = rgba(EOS, 0.3 - i * 0.03); c.lineWidth = 1; c.stroke(); }
  c.globalCompositeOperation = 'source-over';
  const hull = line().M(X(-1.55), Y(-0.82)).C(X(-1.85), Y(-0.6), X(-1.75), Y(-0.15), X(-1.45), Y(0.02)).C(X(-1.1), Y(0.46), X(1), Y(0.46), X(1.4), Y(-0.04)).L(X(1.66), Y(-0.52)).M(X(-1.4), Y(-0.12)).L(X(1.48), Y(-0.16));
  c.beginPath(); c.moveTo(X(-1.45), Y(0.02)); c.bezierCurveTo(X(-1.1), Y(0.46), X(1), Y(0.46), X(1.4), Y(-0.04)); c.lineTo(X(1.48), Y(-0.16)); c.lineTo(X(-1.4), Y(-0.12)); c.closePath(); c.fillStyle = 'rgb(30,22,16)'; c.fill();
  stroke(c, hull, 1, { rgb: INK, w: 1.4, a: 0.95, glow: 0.8 });
  c.beginPath(); c.arc(X(1.2), Y(-0.02), rpos(u * 0.06), 0, TAU); c.fillStyle = rgba(EOS, 0.95); c.fill();
  const belly = 0.16 + 0.05 * Math.sin(t * 0.9);
  c.beginPath(); c.moveTo(X(-0.78), Y(-1.52)); c.lineTo(X(0.78), Y(-1.52)); c.quadraticCurveTo(X(0.98 + belly), Y(-1), X(0.82), Y(-0.5)); c.lineTo(X(-0.7), Y(-0.5)); c.quadraticCurveTo(X(-0.56 + belly), Y(-1), X(-0.78), Y(-1.52)); c.closePath();
  g = c.createLinearGradient(X(-0.8), 0, X(1), 0); g.addColorStop(0, rgba(HES, 0.3)); g.addColorStop(1, rgba(EOS, 0.5)); c.fillStyle = g; c.fill();
  const rig = line().M(X(0), Y(-0.14)).L(X(0), Y(-1.66)).M(X(-0.86), Y(-1.52)).L(X(0.86), Y(-1.52)).M(X(0.78), Y(-1.52)).Q(X(0.98 + belly), Y(-1), X(0.82), Y(-0.5)).L(X(-0.7), Y(-0.5)).Q(X(-0.56 + belly), Y(-1), X(-0.78), Y(-1.52)).M(X(0), Y(-1.6)).L(X(1.6), Y(-0.5)).M(X(0), Y(-1.6)).L(X(-1.5), Y(-0.76));
  stroke(c, rig, 1, { rgb: INK, w: 1, a: 0.8, glow: 0.5 });
  const row = Math.sin(t * 1.6) * 0.14;
  for (let i = 0; i < 6; i++) { const ox = -1 + i * 0.4; stroke(c, line().M(X(ox), Y(0.02)).L(X(ox - 0.34 + row), Y(0.62)), 1, { rgb: BRONZE, w: 1, a: 0.85, glow: 0.3 }); }

  /* lamps on the hill once he lands */
  const lit = seg(p, 0.82, 1);
  [[0.81, 0.1], [0.84, 0.14], [0.87, 0.22], [0.895, 0.17], [0.93, 0.13]].forEach(([x, y], i) => spark(c, x * w, sea - y * h, 1.3, EOS, seg(lit, i * 0.16, i * 0.16 + 0.3) * (0.75 + 0.25 * Math.sin(t * 2.3 + i * 1.9))));
}

/* ------------------------------------------------------------------ */
/* every door has two fronts                                           */
/* ------------------------------------------------------------------ */

export function twoFronts(c: CanvasRenderingContext2D, w: number, h: number, p: number, t: number) {
  const e = smooth(seg(p, 0.18, 0.92)), gp = e * 0.44;
  const s = Math.min(h / 2.95, w / (2 * (1.66 + 0.44))), px = 1 / s;
  c.save();
  c.translate(w / 2, h * 0.585); c.scale(s, s);
  /* the sill */
  c.beginPath(); c.moveTo(-2.4, 1); c.lineTo(2.4, 1); c.moveTo(-2.1, 1.07); c.lineTo(2.1, 1.07);
  c.strokeStyle = rgba(INK, 0.28); c.lineWidth = px; c.stroke();
  if (gp > 0.004) {
    /* what the seam opens on */
    c.save();
    c.beginPath(); c.moveTo(-gp, 1); c.lineTo(-gp, -1); c.arc(0, -1, gp, Math.PI, 0); c.lineTo(gp, 1); c.closePath(); c.clip();
    let g = c.createLinearGradient(-gp, 0, gp, 0);
    g.addColorStop(0, rgba(HES, 0.75 * e)); g.addColorStop(0.5, rgba(INK, 0.5 * e)); g.addColorStop(1, rgba(EOS, 0.8 * e));
    c.fillStyle = g; c.fillRect(-gp, -1 - gp, gp * 2, 2 + gp);
    g = c.createLinearGradient(0, -1.4, 0, 1); g.addColorStop(0, 'rgba(14,13,17,.7)'); g.addColorStop(0.55, 'rgba(14,13,17,0)'); g.addColorStop(1, 'rgba(14,13,17,.35)');
    c.fillStyle = g; c.fillRect(-gp, -1 - gp, gp * 2, 2 + gp);
    c.restore();
    /* light out over the sill, both ways */
    c.globalCompositeOperation = 'lighter';
    for (const sd of [-1, 1]) {
      const g2 = c.createLinearGradient(0, 1, 0, 1.42); g2.addColorStop(0, rgba(sd < 0 ? HES : EOS, 0.5 * e)); g2.addColorStop(1, rgba(sd < 0 ? HES : EOS, 0));
      c.beginPath(); c.moveTo(0, 1); c.lineTo(sd * gp, 1); c.lineTo(sd * gp * 3.4, 1.42); c.lineTo(0, 1.42); c.closePath(); c.fillStyle = g2; c.fill();
    }
    halo(c, 0, -0.2, 0.3 + gp * 2.4, INK, 0.16 * e);
    c.globalCompositeOperation = 'source-over';
    /* the arch that joins the two halves into one door */
    c.lineWidth = px * 1.4; c.strokeStyle = rgba(INK, 0.8 * e); c.beginPath(); c.arc(0, -1, gp, Math.PI, 0); c.stroke();
    c.beginPath(); c.arc(0, -1, gp + 0.1, Math.PI * 1.02, Math.PI * 1.98); c.strokeStyle = rgba(INK, 0.35 * e); c.lineWidth = px; c.stroke();
    c.beginPath();
    for (let i = 1; i < 9; i++) { const th = Math.PI + (i / 9) * Math.PI; c.moveTo(Math.cos(th) * gp, -1 + Math.sin(th) * gp); c.lineTo(Math.cos(th) * (gp + 0.1), -1 + Math.sin(th) * (gp + 0.1)); }
    c.strokeStyle = rgba(INK, 0.3 * e); c.stroke();
  }
  /* the two halves: each a face in its own light, each a jamb */
  for (const sd of [-1, 1]) {
    const rgb = sd < 0 ? HES : EOS;
    c.save();
    c.translate(sd * gp, 0);
    beam(c, sd, t, 0.9, 1.66);
    c.beginPath(); half(c, sd, BEARD);
    c.fillStyle = 'rgb(19,17,24)'; c.fill();
    c.save(); c.clip();
    const g = c.createLinearGradient(0, 0, sd * 0.86, 0);
    g.addColorStop(0, 'rgba(6,5,9,.7)'); g.addColorStop(0.4, rgba(rgb, 0.13)); g.addColorStop(1, rgba(rgb, 0.56));
    c.fillStyle = g; c.fillRect(-1, -1.05, 2, 2.1);
    halo(c, sd * 0.62, -0.2, 0.5, rgb, 0.24);
    /* the cut face of the seam takes the light that comes through */
    const g3 = c.createLinearGradient(0, 0, sd * 0.16, 0); g3.addColorStop(0, rgba(sd < 0 ? EOS : HES, 0.55 * e)); g3.addColorStop(1, rgba(sd < 0 ? EOS : HES, 0));
    c.fillStyle = g3; c.fillRect(sd < 0 ? -0.16 : 0, -1, 0.16, 2);
    face(c, sd, { p: Math.min(1, p * 3), a: 1, time: t, px });
    c.restore();
    c.beginPath(); half(c, sd, BEARD);
    c.strokeStyle = rgba(rgb, 0.16); c.lineWidth = px * 6; c.lineJoin = 'round'; c.stroke();
    c.strokeStyle = rgba(rgb, 0.95); c.lineWidth = px * 1.5; c.stroke();
    c.restore();
  }
  c.restore();
}

/* ------------------------------------------------------------------ */
/* Janus and Epimetheus                                                */
/* ------------------------------------------------------------------ */

type Moon = { th: number; inner: boolean; k: number };
const moons: Moon[] = [{ th: 0.4, inner: true, k: 1 }, { th: 2.6, inner: false, k: 0 }];
let swapCool = 0;

export function saturn(c: CanvasRenderingContext2D, w: number, h: number, p: number, t: number, dt: number) {
  const e = smooth(p), cx = w * 0.5, cy = h * 0.52, Rp = Math.min(h * 0.27, w * 0.1), tilt = -0.2;
  for (let i = 0; i < 70; i++) spark(c, hash(i * 1.3) * w, hash(i * 2.7 + 3) * h, 0.4 + hash(i + 6) * 0.7, hash(i) > 0.8 ? HES : INK, (0.15 + hash(i + 2) * 0.45) * (0.8 + 0.2 * Math.sin(t * 1.1 + i)));
  halo(c, cx, cy, Rp * 5, EOS, 0.1 * e);

  /* the two moons share one road, fifty kilometres apart; the inner runs faster, and when it comes up behind the other they trade */
  const A = moons[0], B = moons[1];
  if (dt > 0) {
    for (const m of moons) { m.k += ((m.inner ? 1 : 0) - m.k) * Math.min(1, dt * 2.2); m.th = (m.th + dt * lerp(0.36, 0.78, m.k)) % TAU; }
    swapCool = Math.max(0, swapCool - dt);
    const fast = A.inner ? A : B, slow = A.inner ? B : A, behind = (slow.th - fast.th + TAU * 2) % TAU;
    if (behind < 0.3 && swapCool <= 0) { fast.inner = false; slow.inner = true; swapCool = 3; }
  }
  const rxo = Rp * 2.86, ryo = rxo * 0.3;
  const place = (m: Moon): [number, number, number] => {
    const rr = 1 + lerp(0.045, -0.045, m.k), x = Math.cos(m.th) * rxo * rr, y = Math.sin(m.th) * ryo * rr;
    return [cx + x * Math.cos(tilt) - y * Math.sin(tilt), cy + x * Math.sin(tilt) + y * Math.cos(tilt), Math.sin(m.th)];
  };
  const drawMoon = (m: Moon, janus: boolean) => {
    const q = place(m), rr = Math.max(2.2, Rp * 0.085) * (janus ? 1.15 : 1);
    halo(c, q[0], q[1], rr * 5, janus ? INK : '200,196,188', 0.3 * e);
    if (janus) {
      c.beginPath(); c.arc(q[0], q[1], rr, Math.PI / 2, -Math.PI / 2); c.fillStyle = rgba(HES, e); c.fill();
      c.beginPath(); c.arc(q[0], q[1], rr, -Math.PI / 2, Math.PI / 2); c.fillStyle = rgba(EOS, e); c.fill();
    } else { c.beginPath(); c.arc(q[0], q[1], rr, 0, TAU); c.fillStyle = rgba('206,200,190', 0.95 * e); c.fill(); }
  };
  const rings = (a0: number, a1: number) => {
    c.save(); c.translate(cx, cy); c.rotate(tilt);
    [[1.42, 0.5, 2.2], [1.62, 0.8, 3.4], [1.84, 0.9, 4.2], [2.06, 0.7, 2.6], [2.3, 0.45, 2], [2.46, 0.3, 1]].forEach(([k, a, lw], i) => {
      c.beginPath(); c.ellipse(0, 0, Rp * k, Rp * k * 0.3, 0, a0, a1);
      c.strokeStyle = rgba(i % 2 ? '226,200,150' : EOS, a * 0.8 * e); c.lineWidth = lw * Math.max(0.6, Rp / 46); c.stroke();
    });
    c.setLineDash([2, 5]); c.beginPath(); c.ellipse(0, 0, rxo, ryo, 0, a0, a1); c.strokeStyle = rgba(INK, 0.3 * e); c.lineWidth = 1; c.stroke(); c.setLineDash([]);
    c.restore();
  };
  /* far side of the rings and any moon behind the planet */
  rings(Math.PI, TAU);
  moons.forEach((m, i) => { if (place(m)[2] < 0) drawMoon(m, i === 0); });
  /* the planet */
  const g = c.createRadialGradient(cx - Rp * 0.5, cy - Rp * 0.45, Rp * 0.1, cx, cy, Rp);
  g.addColorStop(0, 'rgba(246,222,170,' + e.toFixed(3) + ')'); g.addColorStop(0.6, 'rgba(196,150,86,' + e.toFixed(3) + ')'); g.addColorStop(1, 'rgba(70,48,30,' + e.toFixed(3) + ')');
  c.beginPath(); c.arc(cx, cy, rpos(Rp), 0, TAU); c.fillStyle = g; c.fill();
  c.save(); c.beginPath(); c.arc(cx, cy, rpos(Rp), 0, TAU); c.clip(); c.translate(cx, cy); c.rotate(tilt);
  for (let i = -4; i <= 4; i++) { c.beginPath(); c.ellipse(0, i * Rp * 0.2, Rp * 1.1, Rp * 0.07, 0, 0, Math.PI); c.strokeStyle = 'rgba(90,60,34,' + (0.28 * e).toFixed(3) + ')'; c.lineWidth = Rp * (0.04 + (i & 1) * 0.04); c.stroke(); }
  /* the ring's shadow across the globe */
  c.beginPath(); c.ellipse(0, Rp * 0.1, Rp * 1.7, Rp * 0.5, 0, Math.PI, TAU); c.strokeStyle = 'rgba(20,12,8,' + (0.4 * e).toFixed(3) + ')'; c.lineWidth = Rp * 0.09; c.stroke();
  c.restore();
  /* near side */
  rings(0, Math.PI);
  moons.forEach((m, i) => { if (place(m)[2] >= 0) drawMoon(m, i === 0); });
}
