/**
 * Questions Wearing Teeth: Room III, the gap (chaos). A shaft broken
 * through the rock, seen down its length: a lip of split stone where the
 * lamp still reaches, then ledge under ledge of strata, each smaller and
 * darker than the last, and past the last of them nothing. A stone goes
 * over the edge and keeps going.
 *
 * Asked the first question the dark closes in. Asked the second, the
 * bottom turns out to be a sky: the deep ledges go and there are stars,
 * and three sets of them join up.
 */
import { env } from './env';
import type { RGB } from './env';
import { figure } from './figure';
import { Layer, TAU, bell, clamp, glow, hash, lerp, mix, noise, rgb } from './pen';
import type { Pt } from './pen';

const RINGS = 9, SEG = 56;
const ROCK: RGB[] = [[96, 78, 74], [70, 56, 64], [112, 84, 70], [60, 50, 62], [88, 70, 72]];
/** The outline of one ledge: a rough ring, rougher the nearer it is. */
function ring(i: number, cx: number, cy: number, r: number): Pt[] {
  const out: Pt[] = [];
  for (let j = 0; j < SEG; j++) {
    const th = (j / SEG) * TAU, nz = noise(j * 0.45 + i * 13.7) - 0.5 + (hash(j * 3.1 + i * 7.7) - 0.5) * 0.5, rr = r * (1 + nz * (i ? 0.24 : 0.15)) * (1 + 0.05 * Math.cos(th * 2 + i));
    out.push([cx + Math.cos(th) * rr * 1.06, cy + Math.sin(th) * rr * 0.94]);
  }
  return out;
}
const trace = (c: CanvasRenderingContext2D | Path2D, p: Pt[]) => { p.forEach((q, j) => (j ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); };

/** The ledges as the lamp finds them from one side: painted once per direction of the light. */
const ringsL = new Layer();
function paintRings(c: CanvasRenderingContext2D, rings: Pt[][], gx: number, gy: number, gR: number, dx: number, dy: number, chewP: number, seekP: number, M: number) {
  const d = 1, kOf = (i: number) => 1 / (1 + i * 0.3), cyOf = (k: number) => gy + (1 - k) * gR * 0.2;
  c.lineJoin = 'round'; c.lineCap = 'round';
  /* cracks running out from the lip into the wall */
  for (let j = 0; j < 9; j++) {
    const th = (j / 9) * TAU + hash(j * 5.1) * 0.5, p0 = rings[0][Math.floor((th / TAU) * SEG) % SEG]; let x = p0[0], y = p0[1], d = th;
    const len = gR * (0.15 + 0.3 * hash(j * 2.3));
    c.beginPath(); c.moveTo(x, y);
    for (let q = 0; q < 5; q++) { d += (hash(j * 7 + q) - 0.5) * 0.9; x += Math.cos(d) * len / 5; y += Math.sin(d) * len / 5; c.lineTo(x, y); }
    c.strokeStyle = 'rgba(0,0,0,.85)'; c.lineWidth = Math.max(1, M * 0.004 * (1 - j % 3 * 0.25)); c.stroke();
    c.strokeStyle = rgb([168, 128, 104], 0.18); c.lineWidth = 0.8; c.save(); c.translate(1.2, 1.2); c.stroke(); c.restore();
  }
  /* the walls going down: bed under bed of rock, each band thinner on the page than the one above it and darker, three to every ledge */
  const NB = RINGS * 3, at = (j: number): Pt[] => { const i = Math.min(RINGS - 1, Math.floor(j / 3)), f = j / 3 - i, A = rings[i], B = rings[i + 1]; return A.map((p, q) => [lerp(p[0], B[q][0], f), lerp(p[1], B[q][1], f)] as Pt); };
  const lip = new Path2D(); trace(lip, rings[0]);
  for (let j = 0; j < NB; j++) {
    const deep = j >= 9 ? 1 - seekP : 1; if (deep < 0.01) break;
    const t = j / NB, light = (j ? 0.74 : 0.5) * Math.exp(-t * 3.4) * (1 - 0.5 * chewP) * (j % 3 === 1 ? 0.72 : j % 3 === 2 ? 0.86 : 1);
    const p = new Path2D(); trace(p, at(j));
    c.globalAlpha = deep; c.fillStyle = rgb(mix([3, 2, 7], mix(ROCK[(j * 2) % ROCK.length], [120, 100, 200], 0.08 + t * 0.3), light)); c.fill(p);
    c.strokeStyle = rgb([0, 0, 0], 0.5 * (1 - t)); c.lineWidth = Math.max(0.6, M * 0.0022 * (1 - t * 0.7)); c.stroke(p);
  }
  /* the side the lamp is on stands in its own shadow, the far wall takes the light */
  c.globalAlpha = 1; c.save(); c.clip(lip);
  const sh = c.createLinearGradient(gx - dx * gR, gy - dy * gR, gx + dx * gR, gy + dy * gR);
  sh.addColorStop(0, 'rgba(0,0,4,.72)'); sh.addColorStop(0.5, 'rgba(0,0,4,.1)'); sh.addColorStop(0.72, 'rgba(255,190,130,.05)'); sh.addColorStop(1, 'rgba(255,196,140,.26)');
  c.fillStyle = sh; c.fillRect(gx - gR * 1.4, gy - gR * 1.4, gR * 2.8, gR * 2.8);
  /* two ledges, where a bed has broken off and left a shelf: its top catches the light, its underside does not */
  for (const j of [4, 11]) {
    if (j >= 9 && seekP > 0.5) continue;
    const A = at(j), cxj = A.reduce((u, p) => u + p[0], 0) / A.length, cyj = A.reduce((u, p) => u + p[1], 0) / A.length, shelf = new Path2D();
    trace(shelf, A); trace(shelf, A.map((p) => [cxj + (p[0] - cxj) * 0.84 - dx * gR * 0.012, cyj + (p[1] - cyj) * 0.84 - dy * gR * 0.012] as Pt));
    const rj = gR * (j === 4 ? 0.75 : 0.45), lg = c.createLinearGradient(cxj - dx * rj * 0.2, cyj - dy * rj * 0.2, cxj + dx * rj, cyj + dy * rj);
    lg.addColorStop(0, 'rgba(0,0,0,0)'); lg.addColorStop(0.4, 'rgba(0,0,0,0)'); lg.addColorStop(1, rgb(mix([150, 116, 96], [255, 206, 150], 0.5), j === 4 ? 0.85 : 0.5) );
    c.globalAlpha = j >= 9 ? 1 - seekP : 1; c.fillStyle = lg; c.fill(shelf, 'evenodd');
  }
  c.restore(); c.globalAlpha = 1;
  /* the lip: broken rock in the lamp's light, with what has come loose lying round it */
  c.strokeStyle = 'rgba(0,0,0,.7)'; c.lineWidth = Math.max(1.5, M * 0.006); c.stroke(lip);
  c.strokeStyle = rgb([255, 208, 156], 0.8 * (1 - 0.4 * chewP)); c.lineWidth = Math.max(1.2, M * 0.0055); c.beginPath();
  for (let q = 0; q < SEG; q++) { const q0 = rings[0][q], q1 = rings[0][(q + 1) % SEG], nx = q0[0] - gx, ny = q0[1] - gy, nl = Math.hypot(nx, ny) || 1; if ((nx * dx + ny * dy) / nl > 0.1) { c.moveTo(q0[0], q0[1]); c.lineTo(q1[0], q1[1]); } }
  c.stroke();
  for (let q = 0; q < 16; q++) {
    const p0 = rings[0][Math.floor(hash(q * 4.7) * SEG)], out = 1.03 + 0.1 * hash(q * 2.9), x = gx + (p0[0] - gx) * out, y = gy + (p0[1] - gy) * out, u = gR * (0.02 + 0.035 * hash(q * 6.3)), rt = hash(q) * 3;
    const lt = clamp(0.5 + 0.5 * (((x - gx) * dx + (y - gy) * dy) / gR));
    c.save(); c.translate(x, y); c.rotate(rt);
    c.fillStyle = rgb(mix([14, 10, 14], [92, 72, 66], 0.3 + 0.5 * lt)); c.beginPath(); c.moveTo(-u, u * 0.5); c.lineTo(-u * 0.7, -u * 0.5); c.lineTo(u * 0.5, -u * 0.7); c.lineTo(u, u * 0.3); c.lineTo(u * 0.2, u * 0.8); c.closePath(); c.fill();
    c.fillStyle = rgb([255, 204, 150], 0.5 * lt); c.beginPath(); c.moveTo(-u * 0.7, -u * 0.5); c.lineTo(u * 0.5, -u * 0.7); c.lineTo(u * 0.2, -u * 0.2); c.closePath(); c.fill();
    c.restore();
  }
  c.globalAlpha = 1;
  if (seekP < 0.99) { const pit = new Path2D(); trace(pit, rings[RINGS]); c.fillStyle = 'rgb(0,0,2)'; c.fill(pit); }
}

export function gapFront(s: number) {
  const a = bell(s, 5.85, 6.1, 6.85, 7.1); if (a < 0.01) return;
  const e = env(), c = e.ctx, { W, H, M } = e, S = e.S, T = e.reduce ? 0 : e.T, st = S.rooms[2];
  const chewP = e.ap(st.tc, 1) * (1 - e.ap(st.ts, 1)), seekP = e.ap(st.ts, 2.2), conP = e.ap(st.ts + 0.9, 1.8);
  const gx = e.wide ? 0.7 * W : 0.5 * W, gy = H * (e.wide ? 0.47 : 0.46), gR = (e.wide ? 0.3 * M : 0.42 * W) * (1 - 0.12 * chewP);
  const beat = e.reduce ? 0 : Math.pow(Math.max(0, Math.sin((T * TAU) / 1.15)), 14) * (1 - seekP);
  const L = e.lampPos();
  const fx = e.figureX(s), fy = e.floorAt(fx, s, 1);
  c.save(); c.beginPath(); c.rect(0, 0, W, fy + 1); c.clip(); c.globalAlpha = a; c.lineJoin = 'round'; c.lineCap = 'round';
  if (chewP > 0.01) { c.fillStyle = rgb([0, 0, 0], 0.32 * chewP); c.fillRect(0, 0, W, H); }
  /* the ledges, from the lip inward; each sits a little lower, so the shaft goes down as well as in */
  const kOf = (i: number) => 1 / (1 + i * 0.3), cyOf = (k: number) => gy + (1 - k) * gR * 0.2;
  const rings: Pt[][] = [];
  for (let i = 0; i <= RINGS; i++) { const k = kOf(i); rings.push(ring(i, gx, cyOf(k), gR * k * (i ? 1 : 1.13))); }
  const la = Math.round((Math.atan2(gy - L.y, gx - L.x) / TAU) * 32), qs = Math.round(seekP * 16) / 16, qc = Math.round(chewP * 8) / 8;
  ringsL.ensure([W, H, Math.round(gR), la, qs, qc].join(), [gx - gR * 1.62, gy - gR * 1.62, gR * 3.24, gR * 3.24], e.DPR, (lc) => paintRings(lc, rings, gx, gy, gR, Math.cos((la / 32) * TAU), Math.sin((la / 32) * TAU), qc, qs, M));
  c.save(); c.translate(gx, gy); c.scale(1 + 0.012 * beat, 1 + 0.012 * beat); c.translate(-gx, -gy); ringsL.draw(c); c.restore();
  c.globalAlpha = a;
  /* past the last ledge */
  if (seekP > 0.01) {
    const sky = new Path2D(); trace(sky, rings[3]);
    c.save(); c.clip(sky); c.globalAlpha = a * seekP;
    const g = c.createRadialGradient(gx, gy, 0, gx, gy, gR * 0.6); g.addColorStop(0, 'rgb(22,18,52)'); g.addColorStop(1, 'rgb(3,3,12)'); c.fillStyle = g; c.fillRect(gx - gR, gy - gR, gR * 2, gR * 2);
    c.globalCompositeOperation = 'lighter';
    const sR = gR * 0.44;
    for (const p of e.stars) {
      const tw = e.reduce ? 0.8 : 0.55 + 0.45 * Math.sin(T * p.sp + p.ph), al = 0.35 + 0.65 * tw, x = gx + p.x * sR, y = gy + gR * 0.1 + p.y * sR, r = p.sz * (e.wide ? 1 : 0.9);
      if (p.sz > 1.6) glow(c, x, y, r * 6, [210, 200, 255], al * 0.35);
      c.fillStyle = rgb([235, 230, 255], al); c.fillRect(x - r * 0.5, y - r * 0.5, r, r);
    }
    if (conP > 0.01) {
      c.strokeStyle = rgb([242, 210, 140], 0.6 * conP); c.lineWidth = 1;
      for (const cn of e.cons) { c.beginPath(); cn.forEach((i: number, k: number) => { const p = e.stars[i], x = gx + p.x * sR, y = gy + gR * 0.1 + p.y * sR; if (k) c.lineTo(x, y); else c.moveTo(x, y); }); c.stroke(); }
    }
    c.restore();
  }
  /* cold air coming up out of it */
  if (seekP < 0.95 && !e.reduce) {
    c.lineCap = 'round';
    for (let q = 0; q < 6; q++) {
      const t = (T * 0.11 + q / 6 + hash(q) * 0.3) % 1, x = gx + Math.sin(q * 2.3) * gR * 0.3, y = gy + gR * 0.22 - t * gR * 1.05, w = gR * (0.05 + 0.1 * t), al = 0.1 * Math.sin(Math.PI * t) * (1 - seekP);
      c.strokeStyle = rgb([176, 204, 255], al); c.lineWidth = gR * (0.012 + 0.03 * t);
      c.beginPath(); c.moveTo(x - w, y + w * 0.9); c.bezierCurveTo(x + w, y + w * 0.4, x - w, y - w * 0.4, x + w * 0.6 * Math.sin(T * 0.6 + q), y - w); c.stroke();
    }
  }
  /* something goes over the edge and falls a long way */
  if (seekP < 0.95) {
    const per = 6.5, ft = e.reduce ? 0.3 : (T % per) / per, from = rings[0][Math.floor(SEG * 0.3)];
    for (let q = 0; q < 4; q++) {
      const t = clamp(ft * 1.25 - q * 0.05); if (t <= 0 || t >= 1) continue;
      const fall = t * t, k = 1 / (1 + fall * 6), x = lerp(from[0], gx + (q - 1.5) * gR * 0.03, 1 - k) + Math.sin(q * 2.1) * gR * 0.04 * k, y = lerp(from[1] - gR * 0.02, cyOf(k) + gR * 0.2 * k, clamp(t * 3)) * 1 + (1 - k) * 0, sz = (q ? 0.35 + 0.2 * hash(q) : 1) * M * 0.022 * k;
      const yy = lerp(y, gy + gR * 0.18, 1 - k), al = (1 - seekP) * clamp(k * 5) * clamp((1 - t) * 6);
      c.save(); c.translate(x, yy); c.rotate(T * (3 + q) + q);
      c.fillStyle = rgb(mix([10, 8, 12], [150, 116, 96], k), al); c.beginPath(); c.moveTo(-sz, -sz * 0.4); c.lineTo(-sz * 0.2, -sz); c.lineTo(sz, -sz * 0.3); c.lineTo(sz * 0.6, sz * 0.8); c.lineTo(-sz * 0.7, sz * 0.7); c.closePath(); c.fill();
      c.fillStyle = rgb([255, 214, 160], al * 0.7 * k); c.beginPath(); c.moveTo(-sz, -sz * 0.4); c.lineTo(-sz * 0.2, -sz); c.lineTo(0, -sz * 0.5); c.closePath(); c.fill();
      c.restore();
      if (!q) { c.globalCompositeOperation = 'lighter'; glow(c, x, yy, Math.max(3, sz * 3.2), [255, 214, 160], al * 0.7); c.globalCompositeOperation = 'source-over'; }
      /* the line it has fallen along, fading above it */
      if (!q && !e.reduce) { const g2 = c.createLinearGradient(x, yy - gR * 0.3 * k, x, yy); g2.addColorStop(0, 'rgba(220,200,255,0)'); g2.addColorStop(1, rgb([220, 200, 255], 0.25 * al)); c.strokeStyle = g2; c.lineWidth = Math.max(0.6, sz * 0.3); c.beginPath(); c.moveTo(x, yy - gR * 0.3 * k); c.lineTo(x, yy); c.stroke(); }
    }
  }
  c.restore();
  /* he stands in front of it, at the lip */
  figure(fx, fy, Math.min(H * 0.16, M * 0.21), { walk: S.walk, mode: 'cave', s });
}
