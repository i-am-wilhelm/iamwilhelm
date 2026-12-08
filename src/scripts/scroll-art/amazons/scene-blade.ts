/**
 * True Amazons, the depth pass: the Scythian point (ScythianBlade.astro).
 *
 * The trilobate arrowhead as an object in light. It is built as what it is:
 * a tapering socket with three fins set round it a third of a turn apart,
 * each fin a wedge with two faces meeting at the cutting edge. The faces
 * are laid out from that solid for the angle it is turned to and lit from
 * the upper left with a weak second light from the right, so when it turns
 * the side blades foreshorten, the facing blade's ridge crosses the socket
 * and the facets change tone. It stands point up on its shaft over a patch
 * of ground, seen from close: the socket's open mouth is above the eye and
 * shows its hollow, the ground is below it.
 *
 *   arrow   clean bronze, a glint that runs the cutting edges
 *   venom   a tyrian film on the metal with a highlight that travels down
 *           it, beads that creep to the left barb, a drop that swells
 *           there, falls and lands in a pool that keeps what fell
 *   rust    dull metal; the pool is a dried mark
 *   stain   verdigris as a crust with an edge: it starts at the barbs and
 *           the socket's mouth, runs up the cutting edges, spreads in from
 *           edge, root and pits, and at the full level covers the point
 *
 * The page's script decides the state and the stain (`data-state` on the
 * root, `y` on the hidden `.stain` rect); this only reads them. The pinned
 * point also takes its wetness from the `venom` bumper as that is crossed.
 * The turn comes from position alone: the page's scroll for the pinned
 * point, a plate's place on the screen for the others.
 *
 * Everything is drawn in the old viewBox (300 by 390). What does not move by
 * itself is painted into a cached layer that is only repainted when the turn
 * or the state changes; the glint, the wet highlight and the drop go over it.
 */
import { TAU, cache, clamp01, hash, noise, reduce, rpos, seg, smooth } from '../kit';
import { BRONZE, BRONZE_HI, TYR, TYR_HI, VERD, VERD_HI, bump, ease, live, mix, move, rgba } from './paint';

type C = CanvasRenderingContext2D;
const D = Math.PI / 180;
/* the axis, the tip, where the fins rejoin the socket, the socket's mouth, the ground, the eye's height */
const AX = 150, T0 = 10, YB = 214, YM = 266, GY = 366, HZ = 322;
const N = 28, DEL = 26 * D, RSH = 10.5, RXM = 21.6;
const POOLX = AX - 53, POOLY = GY - 5;

const bez = (a: number, b: number, c: number, d: number, t: number) => { const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d; };
/** The socket's radius at a height: a cone to the tip, a tube below the fins, a lip at the mouth. */
const sockR = (y: number) => (y <= YB ? 17.5 * Math.pow(clamp01((y - T0) / (YB - T0)), 0.72) : 17.5 + 3 * clamp01((y - YB) / (YM - YB))) + 1.1 * smooth(seg(y, YM - 7, YM - 2));
/** How much a level ring opens to the eye at a height: frowning above the eye, smiling below. */
const sag = (y: number) => (y - HZ) * 0.0039;

/* one fin in profile: the cutting edge from the tip out to the barb (radius, height), and the root it stands on */
const ER = new Float32Array(N + 1), EY = new Float32Array(N + 1), RY = new Float32Array(N + 1), RS = new Float32Array(N + 1);
for (let i = 0; i <= N; i++) {
  if (i <= 22) { const t = i / 22; ER[i] = bez(0, 17, 68, 76, t); EY[i] = bez(T0, 54, 130, 200, t); }
  else { const t = (i - 22) / 6; ER[i] = bez(76, 78, 72, 61, t); EY[i] = bez(200, 216, 232, 242, t); }
  RY[i] = T0 + (YB - T0) * (i / N); RS[i] = sockR(RY[i]);
}

type Face = { vis: boolean; k: number; fl: number; fore: number; left: boolean; seed: number; rx: Float32Array; ex: Float32Array };
const FACES: Face[] = [];
for (let i = 0; i < 6; i++) FACES.push({ vis: false, k: 0, fl: 0, fore: 1, left: false, seed: 3 + i * 17.3, rx: new Float32Array(N + 1), ex: new Float32Array(N + 1) });

/** Lay the six faces out for a turn of `th`. Faces 0 and 1 are the facing fin, 2 and 3 the right one, 4 and 5 the left. */
function build(th: number) {
  for (let b = 0; b < 3; b++) {
    const phi = th + (b === 1 ? 120 * D : b === 2 ? -120 * D : 0), sp = Math.sin(phi), cp = Math.cos(phi);
    for (let s = 0; s < 2; s++) {
      const f = s ? 1 : -1, F = FACES[b * 2 + s], ar = phi + f * DEL, sr = Math.sin(ar), cr = Math.cos(ar);
      for (let i = 0; i <= N; i++) { F.rx[i] = AX + RS[i] * sr; F.ex[i] = AX + ER[i] * sp; }
      /* the face's normal in plan, turned to point away from the fin's other face */
      const dx = 60 * sp - 12 * sr, dz = 60 * cp - 12 * cr;
      let nx = dz, nz = -dx;
      if (nx * (sr - Math.sin(phi - f * DEL)) + nz * (cr - Math.cos(phi - f * DEL)) < 0) { nx = -nx; nz = -nz; }
      const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l;
      F.vis = nz > 0.03;
      F.k = Math.max(0, nx * -0.6 + nz * 0.8);
      F.fl = Math.max(0, nx * 0.92 + nz * 0.39);
      F.fore = Math.max(0.12, Math.min(1, Math.abs(F.ex[18] - F.rx[18]) / (ER[18] - RS[18])));
      F.left = F.ex[18] < F.rx[18];
    }
  }
}
/** A point on a face: `i` along it from the tip, `v` from the root (0) to the cutting edge (1). */
const fx = (F: Face, i: number, v: number) => F.rx[i] + (F.ex[i] - F.rx[i]) * v;
const fy = (i: number, v: number) => RY[i] + (EY[i] - RY[i]) * v;
function at(F: Face, u: number, v: number): [number, number] {
  const q = clamp01(u) * N, i = Math.min(N - 1, Math.floor(q)), t = q - i;
  return [fx(F, i, v) + (fx(F, i + 1, v) - fx(F, i, v)) * t, fy(i, v) + (fy(i + 1, v) - fy(i, v)) * t];
}
/** A face's outline as a subpath, always down its left side and up its right, so several fill as one shape. */
function subFace(c: C, F: Face, dx: number, dy: number) {
  const L = F.left ? F.ex : F.rx, LY = F.left ? EY : RY, R = F.left ? F.rx : F.ex, RYY = F.left ? RY : EY;
  c.moveTo(L[0] + dx, LY[0] + dy);
  for (let i = 1; i <= N; i++) c.lineTo(L[i] + dx, LY[i] + dy);
  for (let i = N; i >= 0; i--) c.lineTo(R[i] + dx, RYY[i] + dy);
  c.closePath();
}
function subSocket(c: C, dx: number, dy: number) {
  c.moveTo(AX + dx, T0 + dy);
  for (let y = T0 + 6; y < YM; y += 8) c.lineTo(AX - sockR(y) + dx, y + dy);
  c.lineTo(AX - RXM + dx, YM + dy); c.lineTo(AX + RXM + dx, YM + dy);
  for (let y = YM - 4; y > T0; y -= 8) c.lineTo(AX + sockR(y) + dx, y + dy);
  c.closePath();
}
/** The whole point as one path: the six faces and the socket, and for a shadow the mouth and the shaft. */
function whole(c: C, dx: number, dy: number, shaftTo = 0) {
  c.beginPath();
  for (const F of FACES) subFace(c, F, dx, dy);
  subSocket(c, dx, dy);
  if (shaftTo) {
    c.moveTo(AX + RXM + dx, YM + dy); c.ellipse(AX + dx, YM + dy, RXM, rpos(-RXM * sag(YM)), 0, 0, TAU, true);
    c.moveTo(AX - RSH + dx, YM + dy); c.lineTo(AX - RSH + dx, shaftTo + dy); c.lineTo(AX + RSH + dx, shaftTo + dy); c.lineTo(AX + RSH + dx, YM + dy); c.closePath();
  }
}
/** A soft flat patch of light or shade. */
function blob(c: C, x: number, y: number, rx: number, ry: number, rgb: string, a: number, core = 0) {
  if (a <= 0.003 || !(rx > 0) || !(ry > 0)) return;
  c.save(); c.translate(x, y); c.scale(1, ry / rx);
  const g = c.createRadialGradient(0, 0, rx * core, 0, 0, rx);
  g.addColorStop(0, rgba(rgb, a)); g.addColorStop(1, rgba(rgb, 0));
  c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx, 0, TAU); c.fill(); c.restore();
}
function across(c: C, x0: number, x1: number, stops: [number, string][]) {
  const g = c.createLinearGradient(x0, 0, x1, 0);
  for (const [o, col] of stops) g.addColorStop(o, col);
  return g;
}
function down(c: C, y0: number, y1: number, stops: [number, string][]) {
  const g = c.createLinearGradient(0, y0, 0, y1);
  for (const [o, col] of stops) g.addColorStop(o, col);
  return g;
}

/** What a frame is painted from. `s` is the stain already shaped (0 clean, 1 crusted over). */
type Look = { th: number; s: number; wet: number; spec: number; pool: number; pwet: number; lod: number; px: number };

const PITS: [number, number, number, number][] = [[0.78, 0.55, 6, 0.06], [0.6, 0.36, 4.6, 0.2], [0.5, 0.7, 3.8, 0.3], [0.9, 0.32, 5, 0.14], [0.36, 0.5, 3.2, 0.4], [0.68, 0.82, 3.4, 0.24], [0.22, 0.46, 2.4, 0.5]];
const wE = new Float32Array(N + 1), wR = new Float32Array(N + 1);

/** How far the crust has come in on a face, row by row: from the cutting edge (wE) and from the root (wR). */
function crustWidths(F: Face, s: number) {
  const full = smooth(seg(s, 0.8, 1));
  for (let i = 0; i <= N; i++) {
    const u = i / N, nz = 0.8 * noise(u * 4.6 + F.seed) + 0.2 * noise(u * 10.3 + F.seed * 1.7);
    /* the barbs lead and the tip lags */
    const lvl = Math.max(0, s * 1.4 - (1 - u) * 0.38 * (1 - s * 0.6));
    /* in patches: stretches of the edge hold out clean until late */
    wE[i] = clamp01(lvl * Math.max(0, nz * 1.9 - 0.42) + smooth(seg(u, 0.84, 1)) * s * 0.45 + full * 1.1);
    wR[i] = clamp01(Math.max(0, s - 0.3) * 1.1 * (0.3 + 0.9 * noise(u * 5.1 + F.seed + 40)) + full * 0.6);
  }
  /* soften the fronts, so the crust ends in lobes and not in teeth */
  for (const w of [wE, wR]) { let prev = w[0]; for (let i = 1; i < N; i++) { const cur = w[i]; w[i] = (prev + 2 * cur + w[i + 1]) / 4; prev = cur; } }
}
function crustBands(c: C, F: Face, dx: number, dy: number) {
  c.beginPath();
  c.moveTo(F.ex[0] + dx, EY[0] + dy);
  for (let i = 1; i <= N; i++) c.lineTo(F.ex[i] + dx, EY[i] + dy);
  for (let i = N; i >= 0; i--) c.lineTo(fx(F, i, 1 - wE[i]) + dx, fy(i, 1 - wE[i]) + dy);
  c.closePath();
  /* the root band runs the other way round, so where the two overlap they still fill as one */
  c.moveTo(fx(F, 0, wR[0]) + dx, fy(0, wR[0]) + dy);
  for (let i = 1; i <= N; i++) c.lineTo(fx(F, i, wR[i]) + dx, fy(i, wR[i]) + dy);
  for (let i = N; i >= 0; i--) c.lineTo(F.rx[i] + dx, RY[i] + dy);
  c.closePath();
}
const verdOf = (k: number, fl: number) => mix('10,36,30', '66,146,120', clamp01(0.08 + 0.92 * Math.pow(k, 1.5) + 0.1 * fl));

/** Verdigris on one face: a crust with a shadow side and a lit edge, mottled and pitted. */
function crustFace(c: C, F: Face, L: Look) {
  const s = L.s, px = L.px, col = mix(verdOf(F.k, F.fl), '96,60,96', 0.16 * L.wet);
  crustWidths(F, s);
  if (L.lod > 0) { crustBands(c, F, 1.3, 1.7); c.fillStyle = 'rgba(4,14,10,.62)'; c.fill(); }
  crustBands(c, F, 0, 0);
  c.fillStyle = down(c, T0, 244, [[0, rgba(mix(col, VERD_HI, 0.16), 1)], [0.55, rgba(col, 1)], [1, rgba(mix(col, '8,30,24', 0.42), 1)]]);
  c.fill();
  /* the crust stands proud of the cutting edge */
  c.beginPath();
  let pen = false;
  for (let i = 0; i <= N; i++) { if (wE[i] > 0.1) { if (pen) c.lineTo(F.ex[i], EY[i]); else c.moveTo(F.ex[i], EY[i]); pen = true; } else pen = false; }
  c.strokeStyle = rgba(mix(col, VERD_HI, 0.12), 1); c.lineWidth = Math.max(2.1, px * 1.1); c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke();
  if (L.lod === 0) return;
  /* pits: the green starts in them and grows out; once the crust has closed over they stay as pores */
  for (let j = 0; j < PITS.length; j++) {
    const [u0, v0, size, thr] = PITS[j], g = smooth(seg(s, thr, thr + 0.25));
    if (g <= 0.01 || (L.lod < 2 && size < 3.5)) continue;
    const u = u0 + (hash(F.seed + j) - 0.5) * 0.1, v = clamp01(v0 + (hash(F.seed + j * 2.3) - 0.5) * 0.22);
    const [x, y] = at(F, u, v), r = size * g, rx = rpos(r * Math.max(0.4, F.fore)), row = Math.round(clamp01(u) * N);
    const h1 = hash(F.seed * 3 + j), h2 = hash(F.seed * 5 + j * 1.7), tilt = h1 * 3;
    if (F.fore < 0.4) continue;
    if (!(v > 1 - wE[row] || v < wR[row])) {
      /* still on bare metal: a blister of green with its own shadow side */
      c.beginPath(); c.ellipse(x + 1.1, y + 1.5, rx, r * 0.8, tilt, 0, TAU); c.fillStyle = 'rgba(4,14,10,.6)'; c.fill();
      c.beginPath(); c.ellipse(x, y, rx, r * 0.8, tilt, 0, TAU);
      c.moveTo(x, y); c.ellipse(x + rx * (h1 - 0.3) * 0.9, y + r * 0.5, rx * 0.66, r * 0.6, 0, 0, TAU);
      c.moveTo(x, y); c.ellipse(x - rx * 0.5 * h2, y - r * (0.2 + 0.5 * h2), rx * 0.5, r * 0.45, 0, 0, TAU);
      c.fillStyle = rgba(mix(col, VERD_HI, 0.08 + 0.16 * h2), 1); c.fill();
      c.beginPath(); c.ellipse(x, y, rx, r * 0.8, tilt, Math.PI * 1.0, Math.PI * 1.5); c.strokeStyle = rgba('186,236,212', 0.18 + 0.3 * F.k); c.lineWidth = Math.max(0.8, px * 0.6); c.stroke();
      continue;
    }
    /* the pore the green came out of: a dark mouth with a lit lower lip */
    const pr = Math.max(0.7, size * 0.17), pxr = rpos(Math.max(0.5, pr * Math.max(0.4, F.fore))), qx = x + rx * 0.3 * (h1 - 0.5), qy = y + r * 0.1;
    c.beginPath(); c.ellipse(qx, qy, pxr, pr * (0.7 + 0.6 * h2), tilt, 0, TAU); c.fillStyle = 'rgba(3,16,12,.72)'; c.fill();
    if (L.lod > 1) { c.beginPath(); c.ellipse(qx, qy + 0.5, pxr, pr * (0.7 + 0.6 * h2), tilt, 0.2, Math.PI * 0.8); c.strokeStyle = rgba('186,236,212', 0.3); c.lineWidth = 0.7; c.stroke(); }
  }
  /* mottle: pale bloom, dark hollows, chalk */
  const M = L.lod > 1 ? 88 : 20, tones = [rgba(VERD_HI, 0.16), 'rgba(4,24,19,.36)', 'rgba(206,232,216,.12)', 'rgba(122,74,40,.3)'];
  for (let tone = 0; tone < 4; tone++) {
    c.beginPath();
    for (let j = tone; j < M; j += 4) {
      const u = 0.03 + hash(j * 3.1 + F.seed) * 0.95, v = hash(j * 7.3 + F.seed + 9), i = Math.round(u * N);
      if (!(v > 1 - wE[i] || v < wR[i])) continue;
      const big = hash(j * 0.7 + F.seed) > 0.72 ? 2.3 : 1;
      const [x, y] = at(F, u, v), r = ((L.lod > 1 ? 0.8 : 1.5) + hash(j + F.seed * 2) * 1.7) * (tone === 3 ? 0.7 : big);
      /* scabs, longer than wide and lying mostly down the blade */
      c.moveTo(x, y); c.ellipse(x, y, rpos(r * Math.max(0.45, F.fore) * (0.45 + hash(j * 1.3) * 0.4)), r * 1.25, (hash(j * 2.1 + 5) - 0.5) * 1.3, 0, TAU);
    }
    c.fillStyle = tones[tone]; c.fill();
  }
  if (L.lod > 1 && F.fore >= 0.4) {
    /* relief: scabs standing off the crust, each with a shadow under it and a light on its shoulder; some break the outline */
    for (let pass = 0; pass < 2; pass++) {
      c.beginPath();
      for (let j = 0; j < 18; j++) {
        const u = 0.06 + hash(j * 4.7 + F.seed + 3) * 0.9, v = hash(j * 9.1 + F.seed + 1), i = Math.round(u * N);
        if (!(v > 1 - wE[i] + 0.06 || v < wR[i] - 0.06)) continue;
        const [x, y] = at(F, u, v), r = 2 + hash(j * 1.9 + F.seed) * 3, o = pass ? 0 : 1;
        c.moveTo(x + o * 0.9, y + o * 1.2); c.ellipse(x + o * 0.9, y + o * 1.2, rpos(r * Math.max(0.45, F.fore)), r * 0.72, (hash(j * 3.3) - 0.5) * 1.2, 0, TAU);
      }
      for (let j = 0; pass && j < 12; j++) {
        const i = 2 + Math.floor(hash(j * 6.1 + F.seed) * (N - 2));
        if (wE[i] > 0.3) { const r = 1.3 + hash(j + F.seed) * 1.5; c.moveTo(F.ex[i], EY[i]); c.arc(F.ex[i], EY[i], r, 0, TAU); }
      }
      c.fillStyle = pass ? rgba(mix(col, VERD_HI, 0.13), 1) : 'rgba(3,18,14,.5)'; c.fill();
    }
    c.beginPath();
    for (let j = 0; j < 18; j++) {
      const u = 0.06 + hash(j * 4.7 + F.seed + 3) * 0.9, v = hash(j * 9.1 + F.seed + 1), i = Math.round(u * N);
      if (!(v > 1 - wE[i] + 0.06 || v < wR[i] - 0.06)) continue;
      const [x, y] = at(F, u, v), r = 2 + hash(j * 1.9 + F.seed) * 3, rx = rpos(r * Math.max(0.45, F.fore)), rot = (hash(j * 3.3) - 0.5) * 1.2;
      c.moveTo(x + rx * Math.cos(Math.PI) * Math.cos(rot) - r * 0.72 * Math.sin(Math.PI) * Math.sin(rot), y + rx * Math.cos(Math.PI) * Math.sin(rot) + r * 0.72 * Math.sin(Math.PI) * Math.cos(rot));
      c.ellipse(x, y, rx, r * 0.72, rot, Math.PI, Math.PI * 1.55);
    }
    c.strokeStyle = rgba('180,230,206', 0.12 + 0.3 * F.k); c.lineWidth = 0.8; c.stroke();
  }
  /* the lit edge of the crust where it stops on bare metal */
  c.beginPath();
  pen = false;
  for (let i = 0; i <= N; i++) { const on = wE[i] > 0.03 && wE[i] < 0.97; if (on) { const x = fx(F, i, 1 - wE[i]) - 0.5, y = fy(i, 1 - wE[i]) - 0.7; if (pen) c.lineTo(x, y); else c.moveTo(x, y); } pen = on; }
  pen = false;
  for (let i = 0; i <= N; i++) { const on = wR[i] > 0.03 && wR[i] < 0.97 && wR[i] + wE[i] < 1; if (on) { const x = fx(F, i, wR[i]) - 0.5, y = fy(i, wR[i]) - 0.7; if (pen) c.lineTo(x, y); else c.moveTo(x, y); } pen = on; }
  c.strokeStyle = rgba('170,226,200', 0.16 + 0.34 * F.k); c.lineWidth = Math.max(0.9, px * 0.7); c.stroke();
}

const film = (c: C, wet: number) => down(c, T0, YM, [[0, rgba(TYR, 0.44 * wet)], [0.7, rgba('124,34,88', 0.54 * wet)], [1, rgba('96,24,68', 0.62 * wet)]]);
const bronzeOf = (k: number, fl: number) => mix(mix('36,22,8', BRONZE, clamp01(k * 1.1 + fl * 0.1)), BRONZE_HI, clamp01((k - 0.6) * 1.2));

/** One face of a fin: the facet, the ground bevel along its edge, the engraver's lines, the edge itself, then its crust. */
function face(c: C, F: Face, L: Look) {
  /* bare metal dulls to brown as the green takes the rest */
  const px = L.px, col = mix(bronzeOf(F.k, F.fl), '62,42,22', 0.5 * smooth(L.s)), lit = F.k > 0.5;
  c.beginPath(); subFace(c, F, 0, 0);
  c.fillStyle = down(c, T0, 244, [[0, rgba(mix(col, BRONZE_HI, 0.3), 1)], [0.45, rgba(col, 1)], [1, rgba(mix(col, '22,12,4', 0.6), 1)]]);
  c.fill();
  if (L.lod > 0) {
    /* a polished facet: a run of light down the middle of a lit face */
    if (lit) {
      c.beginPath(); c.moveTo(fx(F, 2, 0.4), fy(2, 0.4));
      for (let i = 3; i <= N - 1; i++) c.lineTo(fx(F, i, 0.4), fy(i, 0.4));
      for (let i = N - 1; i >= 2; i--) c.lineTo(fx(F, i, 0.66), fy(i, 0.66));
      c.closePath(); c.fillStyle = rgba('255,236,186', 0.13 * F.k * L.spec * (1 - 0.6 * L.s)); c.fill();
    }
    /* the fin's root sits in its own shade */
    for (const [v, a] of [[0.34, 0.16], [0.16, 0.16]] as const) {
      c.beginPath(); c.moveTo(F.rx[0], RY[0]);
      for (let i = 1; i <= N; i++) c.lineTo(F.rx[i], RY[i]);
      for (let i = N; i >= 0; i--) c.lineTo(fx(F, i, v), fy(i, v));
      c.closePath(); c.fillStyle = rgba('10,6,2', a); c.fill();
    }
    /* the bevel ground along the cutting edge takes the light at its own angle */
    c.beginPath(); c.moveTo(F.ex[1], EY[1]);
    for (let i = 2; i <= N; i++) c.lineTo(F.ex[i], EY[i]);
    for (let i = N; i >= 1; i--) c.lineTo(fx(F, i, 0.85), fy(i, 0.85));
    c.closePath(); c.fillStyle = lit ? rgba('255,238,196', (0.1 + 0.24 * F.k) * (0.4 + 0.6 * L.spec)) : 'rgba(10,6,2,.26)'; c.fill();
  }
  if (L.lod > 1) {
    /* engraver's lines, following the facet from tip to barb */
    c.beginPath();
    for (const v of [0.3, 0.52, 0.7]) { c.moveTo(fx(F, 4, v), fy(4, v)); for (let i = 5; i < N; i++) c.lineTo(fx(F, i, v), fy(i, v)); }
    c.strokeStyle = lit ? 'rgba(255,240,204,.13)' : 'rgba(8,5,2,.3)'; c.lineWidth = Math.max(0.7, px * 0.7); c.stroke();
  }
  if (L.lod > 1) {
    /* a cast surface: small flaws that take the light or lose it */
    for (let tone = 0; tone < 2; tone++) {
      c.beginPath();
      for (let j = tone; j < 30; j += 2) {
        const [x, y] = at(F, 0.12 + hash(j * 2.3 + F.seed) * 0.84, 0.08 + hash(j * 5.9 + F.seed) * 0.74), r = 0.5 + hash(j + F.seed) * 0.9;
        c.moveTo(x + r, y); c.ellipse(x, y, rpos(r * Math.max(0.4, F.fore)), r, 0, 0, TAU);
      }
      c.fillStyle = tone ? 'rgba(255,236,190,.2)' : 'rgba(20,12,4,.3)'; c.fill();
    }
  }
  c.lineJoin = 'round'; c.lineCap = 'round';
  /* the back of the barb, and the seam at the socket */
  c.beginPath(); c.moveTo(F.rx[N], RY[N]); c.lineTo(F.ex[N], EY[N]);
  c.strokeStyle = 'rgba(12,7,2,.75)'; c.lineWidth = Math.max(1.2, px * 0.8); c.stroke();
  /* the cutting edge */
  c.beginPath(); c.moveTo(F.ex[0], EY[0]); for (let i = 1; i <= N; i++) c.lineTo(F.ex[i], EY[i]);
  c.strokeStyle = rgba(mix(BRONZE_HI, '255,248,224', F.k), (0.34 + 0.62 * F.k) * (0.35 + 0.65 * L.spec)); c.lineWidth = Math.max(1.1, px * 0.9); c.stroke();
  if (L.wet > 0.01) {
    /* venom: a film over the metal, thicker toward the barbs, with the long soft light of a wet thing */
    c.beginPath(); subFace(c, F, 0, 0); c.fillStyle = film(c, L.wet); c.fill();
    const v = lit ? 0.42 : 0.62;
    c.beginPath(); c.moveTo(fx(F, 3, v), fy(3, v)); for (let i = 4; i <= N - 3; i++) c.lineTo(fx(F, i, v), fy(i, v));
    c.strokeStyle = rgba('247,217,236', L.wet * (0.1 + 0.2 * F.k)); c.lineWidth = Math.max(1, 5 * F.fore + 0.6); c.stroke();
  }
  if (L.s > 0.004) crustFace(c, F, L);
}

/** The level curve of a ring round the shaft at a height. */
function ring(c: C, y: number, r: number, tilt = 0) {
  c.moveTo(AX - r, y + tilt); c.quadraticCurveTo(AX, y + 2 * r * sag(y), AX + r, y - tilt);
}

/** The shaft: wood out of the socket's dark, the sinew binding, the adder painted round it. */
function shaft(c: C, L: Look, ground: boolean) {
  const top = YM + sag(YM) * RXM * 0.9, bot = ground ? GY : 392, th = L.th, px = L.px;
  const sx = (a: number) => AX + RSH * Math.sin(a), sy = (y: number, a: number) => y + RSH * Math.cos(a) * sag(y);
  c.save();
  c.beginPath(); c.rect(AX - RSH, top, RSH * 2, bot - top); c.clip();
  c.fillStyle = across(c, AX - RSH, AX + RSH, [[0, 'rgb(30,20,8)'], [0.3, 'rgb(156,116,60)'], [0.56, 'rgb(118,84,40)'], [0.86, 'rgb(40,27,11)'], [1, 'rgb(74,56,36)']]);
  c.fillRect(AX - RSH, top, RSH * 2, bot - top);
  /* the adder: a dark zigzag down the back with a bright line in it, a spot in each bay, diamonds on the flanks */
  const y0 = 300, dy = 7.4, nz = Math.floor((bot - 8 - y0) / dy);
  c.lineJoin = 'miter'; c.lineCap = 'butt';
  c.beginPath();
  for (let j = 0; j <= nz; j++) { const a = th + (j % 2 ? 1 : -1) * 31 * D, y = y0 + j * dy; if (j) c.lineTo(sx(a), sy(y, a)); else c.moveTo(sx(a), sy(y, a)); }
  c.strokeStyle = 'rgb(16,11,5)'; c.lineWidth = Math.max(4.4, px * 1.4); c.stroke();
  if (L.lod > 0) { c.strokeStyle = rgba(BRONZE_HI, 0.75); c.lineWidth = Math.max(1, px * 0.6); c.stroke(); }
  c.beginPath();
  for (let j = 0; j <= nz; j++) { const a = th + (j % 2 ? -1 : 1) * 36 * D, y = y0 + j * dy, x = sx(a); c.moveTo(x + 1.8, sy(y, a)); c.ellipse(x, sy(y, a), rpos(1.8 * Math.max(0.3, Math.cos(a))), 1.8, 0, 0, TAU); }
  for (const side of [-1, 1]) {
    const a0 = th + side * 84 * D;
    if (Math.cos(a0) < 0.04) continue;
    for (let y = y0 + 4; y < bot - 10; y += 14.8) {
      c.moveTo(sx(a0 - 13 * D), sy(y, a0)); c.lineTo(sx(a0), sy(y - 4.4, a0)); c.lineTo(sx(a0 + 13 * D), sy(y, a0)); c.lineTo(sx(a0), sy(y + 4.4, a0)); c.closePath();
    }
  }
  c.fillStyle = 'rgb(16,11,5)'; c.fill();
  /* two painted bands close the pattern */
  c.beginPath(); ring(c, y0 - 6.5, RSH); if (ground) ring(c, bot - 7, RSH);
  c.strokeStyle = rgba(BRONZE_HI, 0.8); c.lineWidth = Math.max(1.5, px * 0.7); c.lineCap = 'butt'; c.stroke();
  /* roundness: the paint turns into shade at both limbs, with a light down the lit side */
  c.fillStyle = across(c, AX - RSH, AX + RSH, [[0, 'rgba(0,0,0,.62)'], [0.24, 'rgba(0,0,0,0)'], [0.56, 'rgba(0,0,0,.06)'], [0.9, 'rgba(0,0,0,.66)'], [1, 'rgba(0,0,0,.4)']]);
  c.fillRect(AX - RSH, top, RSH * 2, bot - top);
  c.fillStyle = across(c, AX - RSH * 0.62, AX - RSH * 0.14, [[0, 'rgba(255,238,200,0)'], [0.5, 'rgba(255,238,200,.2)'], [1, 'rgba(255,238,200,0)']]);
  c.fillRect(AX - RSH * 0.62, top, RSH * 0.48, bot - top);
  /* the socket throws its shade down the wood, and the ground takes the foot */
  c.fillStyle = down(c, top, YM + 16, [[0, 'rgba(0,0,0,.92)'], [1, 'rgba(0,0,0,0)']]); c.fillRect(AX - RSH, top, RSH * 2, YM + 16 - top);
  if (ground) { c.fillStyle = down(c, bot - 9, bot, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.6)']]); c.fillRect(AX - RSH, bot - 9, RSH * 2, 9); }
  c.restore();
  /* sinew: seven turns lashed below the socket, each a cord with its own light, and the end tucked and hanging */
  const rb = RSH + 1.6, by = YM + 7;
  c.lineCap = 'round';
  c.beginPath(); c.moveTo(AX + 5, by + 20); c.bezierCurveTo(AX + 9, by + 24, AX + 14.5, by + 25, AX + 13.5, by + 33);
  c.strokeStyle = 'rgb(16,11,5)'; c.lineWidth = Math.max(3.2, px * 1.2); c.stroke();
  c.strokeStyle = 'rgb(176,160,122)'; c.lineWidth = Math.max(1.7, px * 0.7); c.stroke();
  c.beginPath(); for (let t = 0; t < 7; t++) ring(c, by + t * 3, rb, 0.9);
  c.strokeStyle = 'rgb(16,11,5)'; c.lineWidth = 4; c.stroke();
  c.strokeStyle = across(c, AX - rb, AX + rb, [[0, 'rgb(74,60,38)'], [0.3, 'rgb(232,220,188)'], [0.6, 'rgb(172,154,114)'], [0.9, 'rgb(62,50,32)'], [1, 'rgb(96,82,60)']]); c.lineWidth = 2.5; c.stroke();
  if (L.lod > 1) {
    /* the twist of the fibre */
    c.beginPath();
    for (let t = 0; t < 7; t++) for (let x = -rb + 2.5; x < rb - 1; x += 3.4) { const y = by + t * 3 - (x / rb) * 0.9 + rb * sag(by) * (1 - (x / rb) * (x / rb)); c.moveTo(AX + x - 0.7, y + 1); c.lineTo(AX + x + 0.7, y - 1); }
    c.strokeStyle = 'rgba(30,22,10,.42)'; c.lineWidth = Math.max(0.6, px * 0.6); c.stroke();
  }
}

/** The socket's mouth from below: the rim's thickness and the dark inside it. */
function mouth(c: C, L: Look) {
  const ry = rpos(-RXM * sag(YM)), g = smooth(seg(L.s, 0.08, 0.5));
  c.beginPath(); c.ellipse(AX, YM, RXM, ry, 0, 0, TAU);
  c.fillStyle = across(c, AX - RXM, AX + RXM, [[0, rgba(mix('150,104,46', '40,120,98', g), 1)], [0.28, rgba(mix('240,202,128', '150,222,194', g), 1)], [0.6, rgba(mix(BRONZE, VERD, g), 1)], [1, rgba(mix('58,36,13', '18,58,48', g), 1)]]);
  c.fill();
  c.beginPath(); c.ellipse(AX, YM + 0.3, RXM - 3.3, rpos(ry - 1.1), 0, 0, TAU); c.fillStyle = 'rgb(6,4,2)'; c.fill();
  /* a little light gets in and finds the far wall */
  c.beginPath(); c.ellipse(AX, YM + 0.3, RXM - 3.3, rpos(ry - 1.1), 0, 0.15, Math.PI * 0.62);
  c.strokeStyle = rgba(mix('150,104,46', '60,140,116', g), 0.5); c.lineWidth = Math.max(0.8, L.px * 0.5); c.stroke();
}

/** The socket: the cone the fins stand on, the tube below them, the lip. */
function socket(c: C, L: Look) {
  const ry = rpos(-RXM * sag(YM)), px = L.px;
  const body = () => {
    c.beginPath(); c.moveTo(AX, T0);
    for (let y = T0 + 6; y < YM; y += 6) c.lineTo(AX - sockR(y), y);
    c.lineTo(AX - RXM, YM); c.ellipse(AX, YM, RXM, ry, 0, Math.PI, TAU);
    for (let y = YM - 4; y > T0; y -= 6) c.lineTo(AX + sockR(y), y);
    c.closePath();
  };
  body();
  c.fillStyle = across(c, AX - RXM, AX + RXM, [[0, 'rgb(64,40,14)'], [0.26, 'rgb(226,180,102)'], [0.5, 'rgb(170,120,52)'], [0.82, 'rgb(52,32,11)'], [1, 'rgb(112,80,50)']]);
  c.fill();
  c.fillStyle = down(c, T0, YM, [[0, 'rgba(255,240,200,.1)'], [0.7, 'rgba(0,0,0,.12)'], [1, 'rgba(0,0,0,.3)']]); c.fill();
  if (L.wet > 0.01) { c.fillStyle = film(c, L.wet); c.fill(); }
  if (L.s > 0.004) {
    /* verdigris climbs the tube from the mouth */
    const s = L.s, full = smooth(seg(s, 0.8, 1)), cols = 12;
    const band = (dx: number, dy: number) => {
      c.beginPath(); c.moveTo(AX - 26 + dx, YM + 4 + dy);
      for (let j = 0; j <= cols; j++) {
        const a = (-90 + (180 * j) / cols) * D, nzv = 0.6 * noise((a - L.th) * 2.4 + 5) + 0.4 * noise((a - L.th) * 7.1 + 11);
        c.lineTo(AX + 23 * Math.sin(a) + dx, YM - (s * 150 * (0.35 + 1.0 * nzv) + full * 270) + dy);
      }
      c.lineTo(AX + 26 + dx, YM + 4 + dy); c.closePath();
    };
    c.save(); body(); c.clip();
    band(1.2, -1.8); c.fillStyle = 'rgba(4,14,10,.6)'; c.fill();
    band(0, 0); c.fillStyle = across(c, AX - RXM, AX + RXM, [[0, 'rgb(14,46,38)'], [0.26, 'rgb(92,172,144)'], [0.5, 'rgb(56,130,106)'], [0.82, 'rgb(15,48,40)'], [1, 'rgb(40,86,74)']]); c.fill();
    c.fillStyle = down(c, T0, YM, [[0, 'rgba(255,255,255,.04)'], [1, 'rgba(0,0,0,.3)']]); c.fill();
    if (L.lod > 0) {
      const tones = [rgba(VERD_HI, 0.36), 'rgba(8,40,32,.42)'];
      for (let tone = 0; tone < 2; tone++) {
        c.beginPath();
        for (let j = tone; j < 22; j += 2) {
          const a = (hash(j * 2.7 + 1) * 170 - 85) * D + L.th * 0.999, y = YM - 3 - hash(j * 5.3 + 2) * (s * 120 + full * 120), r = 1 + hash(j + 4) * 1.8;
          if (Math.cos(a) < 0.1) continue;
          const x = AX + sockR(y) * Math.sin(a);
          c.moveTo(x + r, y); c.ellipse(x, y, rpos(r * Math.cos(a)), r, 0, 0, TAU);
        }
        c.fillStyle = tones[tone]; c.fill();
      }
    }
    c.restore();
  }
  if (L.lod > 0) {
    /* the lip: a groove cut round the tube above the mouth */
    c.beginPath(); ring(c, YM - 7.5, sockR(YM - 7.5)); c.strokeStyle = 'rgba(10,6,2,.6)'; c.lineWidth = Math.max(1, px * 0.6); c.lineCap = 'butt'; c.stroke();
    c.beginPath(); ring(c, YM - 6.2, sockR(YM - 6.2)); c.strokeStyle = rgba(L.s > 0.3 ? VERD_HI : '255,236,190', 0.34); c.stroke();
  }
}

/** What is behind and under the point; it does not turn, so it is painted once. */
function setting(c: C, L: Look, tiny: boolean) {
  /* a little light on what is behind it, so its shadow has somewhere to fall */
  blob(c, AX - 6, 162, 142, 160, '74,56,32', tiny ? 0.3 : 0.46, 0.05);
  if (tiny) return;
  blob(c, AX - 4, GY + 2, 132, 19, '92,70,42', 0.8, 0.05);
  blob(c, AX - 46, GY + 5, 64, 9, '136,106,64', 0.34);
  if (L.lod > 1) {
    /* the grain of trodden earth, and a few stones with their own shade */
    for (let tone = 0; tone < 2; tone++) {
      c.beginPath();
      for (let j = tone; j < 34; j += 2) {
        const a = hash(j * 1.9) * TAU, r = Math.sqrt(hash(j * 3.3 + 2)) * 0.86, x = AX - 4 + Math.cos(a) * r * 126, y = GY + 2 + Math.sin(a) * r * 15, l = 3 + hash(j + 7) * 8;
        c.moveTo(x - l, y); c.lineTo(x + l, y + (hash(j * 5) - 0.5));
      }
      c.strokeStyle = tone ? 'rgba(190,156,104,.13)' : 'rgba(14,9,4,.3)'; c.lineWidth = Math.max(0.7, L.px * 0.7); c.lineCap = 'round'; c.stroke();
    }
    for (let j = 0; j < 6; j++) {
      const x = AX - 100 + hash(j * 4.1 + 1) * 200, y = GY - 6 + hash(j * 2.9 + 3) * 17, r = 1.6 + hash(j + 5) * 2.2;
      if (Math.abs(x - AX) < 20 || Math.hypot(x - POOLX, (y - POOLY) * 4) < 26) continue;
      blob(c, x + r * 1.5, y + r * 0.4, r * 2.2, r * 0.7, '0,0,0', 0.6);
      c.beginPath(); c.ellipse(x, y, r, r * 0.62, 0, 0, TAU); c.fillStyle = 'rgb(78,62,42)'; c.fill();
      c.beginPath(); c.ellipse(x - r * 0.25, y - r * 0.2, r * 0.6, r * 0.3, 0, 0, TAU); c.fillStyle = 'rgba(214,186,134,.5)'; c.fill();
    }
  }
}

/** What fell: a pool on the ground under the left barb, wet or dried. */
function pool(c: C, L: Look) {
  if (L.pool <= 0.01) return;
  const rx = 5 + 16 * L.pool, ry = Math.max(rx * 0.2, 0.9), w = L.pwet;
  blob(c, POOLX + 1.5, POOLY + 0.8, rx * 1.25, ry * 1.5, '0,0,0', 0.5);
  c.beginPath(); c.ellipse(POOLX, POOLY, rx, ry, 0, 0, TAU);
  c.fillStyle = rgba(mix('34,16,24', '86,22,58', w), 0.78 + 0.2 * w); c.fill();
  c.strokeStyle = rgba(mix('120,84,100', '24,6,16', w), 0.3 + 0.5 * w); c.lineWidth = Math.max(0.7, L.px * 0.6); c.stroke();
  if (w > 0.02) {
    /* wet: it shows the light */
    c.beginPath(); c.ellipse(POOLX, POOLY, rx * 0.74, ry * 0.62, 0, Math.PI * 1.02, Math.PI * 1.55);
    c.strokeStyle = rgba(TYR_HI, 0.75 * w); c.lineWidth = Math.max(1, L.px * 0.7); c.lineCap = 'round'; c.stroke();
    c.beginPath(); c.ellipse(POOLX - rx * 0.3, POOLY - ry * 0.25, rx * 0.2, ry * 0.2, 0, 0, TAU); c.fillStyle = rgba('255,236,246', 0.6 * w); c.fill();
  } else if (L.lod > 1) {
    c.beginPath(); c.ellipse(POOLX, POOLY, rx * 0.66, ry * 0.6, 0, 0, TAU); c.strokeStyle = 'rgba(150,104,126,.3)'; c.lineWidth = 0.8; c.stroke();
  }
}

/** Everything that holds still until the point turns or changes: its shadows, and the point in its state. */
function still(c: C, L: Look, tiny: boolean) {
  const deg = L.th / D;
  if (!tiny) {
    /* the shadow it throws: dense at the foot, lying off to the right along the ground, and standing on what is behind */
    blob(c, AX + 18, GY + 1, 34, 6, '0,0,0', 0.78);
    blob(c, AX + 86 - deg * 0.7, GY - 3, 62, 7.5, '0,0,0', 0.55);
    const dx = 24 - deg * 0.55, dy = 14;
    whole(c, dx, dy, GY - 12 - dy); c.fillStyle = 'rgba(0,0,0,.44)'; c.fill();
  }
  for (let i = 2; i < 6; i++) if (FACES[i].vis) face(c, FACES[i], L);
  mouth(c, L);
  shaft(c, L, !tiny);
  if (!tiny) {
    /* the earth heaped where the shaft goes in */
    c.beginPath(); c.ellipse(AX, GY - 0.5, 16, 4, 0, 0, Math.PI); c.fillStyle = 'rgb(62,47,28)'; c.fill();
    c.beginPath(); c.ellipse(AX, GY - 0.5, 16, 4, 0, Math.PI * 0.55, Math.PI * 0.98); c.strokeStyle = 'rgba(190,156,104,.4)'; c.lineWidth = Math.max(0.8, L.px * 0.6); c.stroke();
  }
  socket(c, L);
  for (let i = 0; i < 2; i++) if (FACES[i].vis) face(c, FACES[i], L);
  if (!tiny) pool(c, L);
}

function teardrop(c: C, x: number, y: number, r: number, stretch: number) {
  const cy = y + r * 1.5 * stretch;
  c.beginPath(); c.moveTo(x, y);
  c.bezierCurveTo(x + r * 0.15, y + r * 0.7 * stretch, x + r, cy - r * 0.7, x + r, cy);
  c.arc(x, cy, rpos(r), 0, Math.PI);
  c.bezierCurveTo(x - r, cy - r * 0.7, x - r * 0.15, y + r * 0.7 * stretch, x, y);
  c.closePath();
  const g = c.createRadialGradient(x - r * 0.3, cy - r * 0.3, 0, x, cy, rpos(r * 1.4));
  g.addColorStop(0, 'rgb(190,84,150)'); g.addColorStop(0.5, 'rgb(128,38,92)'); g.addColorStop(1, 'rgb(64,14,44)');
  c.fillStyle = g; c.fill();
  c.strokeStyle = 'rgba(30,6,20,.7)'; c.lineWidth = Math.max(0.5, r * 0.14); c.stroke();
  c.beginPath(); c.ellipse(x - r * 0.34, cy - r * 0.3, rpos(r * 0.26), rpos(r * 0.4), 0.5, 0, TAU); c.fillStyle = 'rgba(255,240,248,.86)'; c.fill();
}

/** The glint down a cutting edge: a short run of white with a soft light round it. */
function glint(c: C, F: Face, u: number, a: number, L: Look) {
  if (a <= 0.01 || u < -0.1 || u > 1.1) return;
  const i0 = Math.max(0, Math.floor((u - 0.09) * N)), i1 = Math.min(N, Math.ceil((u + 0.09) * N));
  if (i1 <= i0) return;
  const q = Math.max(0, Math.min(N, Math.round(u * N)));
  blob(c, F.ex[q], EY[q], 16, 16, '255,240,200', 0.3 * a);
  c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(F.ex[i0], EY[i0]); for (let i = i0 + 1; i <= i1; i++) c.lineTo(F.ex[i], EY[i]);
  c.strokeStyle = rgba('255,240,200', 0.4 * a); c.lineWidth = Math.max(3, L.px * 1.6); c.stroke();
  c.strokeStyle = rgba('255,252,240', 0.95 * a); c.lineWidth = Math.max(1.2, L.px * 0.9); c.stroke();
  if (L.lod > 1) {
    c.beginPath(); c.moveTo(F.ex[q] - 5, EY[q]); c.lineTo(F.ex[q] + 5, EY[q]);
    c.strokeStyle = rgba('255,252,240', 0.4 * a); c.lineWidth = 0.7; c.stroke();
  }
}

type Inst = { set: boolean; s: number; wet: number; rust: number; pool: number; pwet: number; landed: number };
const CYCLE = 3.6;

/** What moves by itself, over the still layer. */
function moving(c: C, L: Look, I: Inst, t: number, tiny: boolean) {
  const dry = (1 - L.wet) * (1 - I.rust) * (1 - smooth(seg(L.s, 0.5, 0.95)));
  if (dry > 0.02) {
    /* arrow: the light runs each cutting edge it can find, the left blade's first */
    const left = FACES[5].vis ? FACES[5] : FACES[4], front = FACES[0].vis ? FACES[0] : FACES[1];
    glint(c, left, reduce ? 0.34 : ((t * 0.3) % 1.9) - 0.12, dry, L);
    glint(c, front, reduce ? 0.2 : ((t * 0.3 + 0.8) % 1.9) - 0.12, dry * 0.8, L);
  }
  if (L.wet <= 0.02) return;
  const wet = L.wet;
  /* the highlight that travels: a bright window sliding down each wet face */
  c.save(); whole(c, 0, 0); c.clip();
  c.lineCap = 'round'; c.lineJoin = 'round';
  for (const F of FACES) {
    if (!F.vis) continue;
    const v = F.k > 0.5 ? 0.42 : 0.62, yc = reduce ? 120 + F.seed : ((t * 26 + F.seed * 9) % 330) - 40;
    const g = c.createLinearGradient(0, yc - 34, 0, yc + 34);
    g.addColorStop(0, 'rgba(255,240,248,0)'); g.addColorStop(0.5, rgba('255,240,248', wet * (0.35 + 0.5 * F.k))); g.addColorStop(1, 'rgba(255,240,248,0)');
    c.beginPath(); c.moveTo(fx(F, 3, v), fy(3, v)); for (let i = 4; i <= N - 3; i++) c.lineTo(fx(F, i, v), fy(i, v));
    c.strokeStyle = g; c.lineWidth = Math.max(L.px * 0.9, 2.2 * F.fore + 0.5); c.stroke();
  }
  c.restore();
  const F = FACES[5].vis ? FACES[5] : FACES[4];
  if (L.lod > 1) {
    /* beads creeping down the lit blade toward the barb */
    for (let j = 0; j < 3; j++) {
      const u = reduce ? 0.3 + j * 0.2 : (t * 0.045 + j * 0.37) % 1, v = [0.55, 0.8, 0.3][j];
      const [x, y] = at(F, 0.1 + u * 0.85, v), r = 1.5 + 0.8 * hash(j + 2), a = wet * smooth(seg(u, 0, 0.08)) * (1 - smooth(seg(u, 0.9, 1)));
      if (a <= 0.02) continue;
      c.beginPath(); c.ellipse(x, y, rpos(r * 0.8), r * 1.3, 0, 0, TAU); c.fillStyle = rgba('112,30,80', a); c.fill();
      c.beginPath(); c.arc(x - r * 0.25, y - r * 0.4, rpos(r * 0.3), 0, TAU); c.fillStyle = rgba('255,240,248', 0.85 * a); c.fill();
    }
  }
  /* the drop: it swells on the barb, lets go, falls, and lands in what fell before it */
  const bx = F.ex[N], by = EY[N] - 0.5, r = Math.max(4, L.px * 1.9), yg = tiny ? 300 : POOLY, dripping = wet > 0.85;
  if (!dripping || reduce) { teardrop(c, bx, by, r * (reduce ? 1 : 0.85) * smooth(seg(wet, 0.35, 0.85)), 1); return; }
  const q = (t % CYCLE) / CYCLE;
  if (q < 0.62) teardrop(c, bx, by, r * (0.25 + 0.75 * smooth(q / 0.62)), 1);
  else if (q < 0.68) teardrop(c, bx, by + (q - 0.62) * 30, r, 1 + (q - 0.62) * 6);
  else if (q < 0.86) {
    const e = (q - 0.68) / 0.18, y = by + 1.8 + (yg - r * 2 - by) * e * e;
    c.globalAlpha = tiny ? 1 - e * e : 1; teardrop(c, bx, y, r * 0.92, 1.25); c.globalAlpha = 1;
    teardrop(c, bx, by, r * 0.22, 1);
  } else {
    const e = (q - 0.86) / 0.14;
    teardrop(c, bx, by, r * (0.22 + 0.06 * e), 1);
    if (!tiny) {
      const rx = 4 + (10 + 15 * L.pool) * e;
      c.beginPath(); c.ellipse(POOLX, POOLY, rx, rx * 0.2, 0, 0, TAU); c.strokeStyle = rgba(TYR_HI, 0.85 * (1 - e)); c.lineWidth = Math.max(1, L.px * 0.7); c.stroke();
      c.beginPath();
      for (const sd of [-1, 0.7]) { const x = POOLX + sd * e * 11, y = POOLY - Math.sin(Math.PI * e) * (7 + 3 * sd); c.moveTo(x + 1.3, y); c.arc(x, y, Math.max(1.2, L.px * 0.6), 0, TAU); }
      c.fillStyle = rgba('170,66,130', 1 - e * e); c.fill();
    }
  }
}

let serial = 0;
const venomBumper = document.querySelector('[data-bumper-name="venom"]');
function mount(root: HTMLElement) {
  const cv = root.querySelector<HTMLCanvasElement>('canvas.blade-art'), rect = root.querySelector('rect.stain');
  if (!cv) return;
  const pinned = !!root.closest('.sticky'), name = 'amazons-blade-' + serial++;
  const I: Inst = { set: false, s: 0, wet: 0, rust: 0, pool: 0, pwet: 0, landed: -1 };
  const held: { key: string; look: Look | null; rest: number; w: number; h: number } = { key: '', look: null, rest: 0, w: 0, h: 0 };
  const h = live(cv, (c, f) => {
    const state = root.dataset.state || 'arrow';
    const y = parseFloat(rect?.getAttribute('y') ?? '390'), level = clamp01(1 - (isFinite(y) ? y : 390) / 390);
    /* the pinned point goes wet as the venom bumper is crossed; the page's own switch to venom ends in the same picture */
    const wetGoal = state === 'venom' ? 1 : state === 'arrow' && pinned ? move('venom') : 0;
    /* rusted, the pool is a dried mark, if the venom ever ran: a plate past the venom steps, or the pinned point once the reader is past the bumper (not the hero's rust button at the top of the page) */
    const ran = !pinned || (bump.venom ?? 0) > 0.99 || venomBumper?.getAttribute('data-bumper-state') === 'after';
    if (!I.set) { I.set = true; I.s = level; I.wet = wetGoal; I.rust = state === 'rust' ? 1 : 0; I.pool = state === 'rust' ? (ran ? 1 : 0) : state === 'venom' ? (reduce ? 1 : 0.3) : 0; I.pwet = state === 'venom' ? 1 : 0; }
    I.s = ease(I.s, level, f.dt, 2.6);
    I.wet = ease(I.wet, wetGoal, f.dt, 7);
    I.rust = ease(I.rust, state === 'rust' ? 1 : 0, f.dt, 3);
    const dripping = I.wet > 0.85;
    if (state === 'rust') I.pool = ease(I.pool, ran ? 1 : 0, f.dt, 0.8);
    else if (dripping) {
      if (reduce) I.pool = 1;
      else { const n = Math.floor(f.t / CYCLE); if ((f.t % CYCLE) / CYCLE >= 0.86 && I.landed !== n) { I.landed = n; I.pool += (1 - I.pool) * 0.16; } }
    } else I.pool = ease(I.pool, 0, f.dt, 1.4);
    I.pwet = ease(I.pwet, dripping ? 1 : 0, f.dt, 1.6);

    /* the turn, from position alone */
    const vh = window.innerHeight || 1;
    const deg = pinned ? 13 * Math.sin((window.scrollY / vh) * 1.9) : Math.max(-14, Math.min(14, -f.par * 30));
    const tiny = f.w < 70;
    const k = tiny ? Math.min(f.w / 220, f.h / 286) : Math.min(f.w / 300, f.h / 390);
    const ox = f.w / 2 - AX * k, oy = tiny ? -2 * k : (f.h - 390 * k) / 2;
    let L: Look = { th: (Math.round(deg * 6) / 6) * D, s: Math.pow(I.s, 1.4), wet: I.wet, spec: 1 - 0.7 * I.rust, pool: I.pool, pwet: I.pwet, lod: tiny ? 0 : f.w < 220 ? 1 : 2, px: 1 / k };
    let key = [Math.round(deg * 6), Math.round(L.s * 500), Math.round(L.wet * 100), Math.round(L.spec * 50), Math.round(L.pool * 100), Math.round(L.pwet * 50), L.lod, f.w, f.h].join(',');
    /* the still layer is the costly one. While the point turns or changes it is repainted, but never on two frames
       running, and a machine that paints it slowly sits out more frames in proportion: the turn then runs at a lower
       rate and the scroll keeps its own. What moves by itself is drawn every frame over the last still. */
    if (key !== held.key && held.look && held.rest > 0 && held.w === f.w && held.h === f.h && !reduce) { held.rest--; key = held.key; L = held.look; }
    const look = L, fresh = key !== held.key, t0 = fresh ? performance.now() : 0;
    build(look.th);
    cache(c, name + '-set', 'lod' + look.lod, [0, 0, f.w, f.h], (c2) => { c2.save(); c2.translate(ox, oy); c2.scale(k, k); setting(c2, look, tiny); c2.restore(); });
    cache(c, name, key, [0, 0, f.w, f.h], (c2) => { c2.save(); c2.translate(ox, oy); c2.scale(k, k); still(c2, look, tiny); c2.restore(); });
    if (fresh) { held.key = key; held.look = look; held.w = f.w; held.h = f.h; held.rest = Math.max(1, Math.min(5, Math.round((performance.now() - t0) / 7))); }
    c.save(); c.translate(ox, oy); c.scale(k, k);
    moving(c, look, I, f.t, tiny);
    c.restore();
  }, { margin: '6% 0px 6% 0px' });
  /* under reduced motion nothing loops, so a state the page sets is painted when it is set */
  if (reduce && h && 'MutationObserver' in window) new MutationObserver(() => h.redraw()).observe(root, { attributes: true, subtree: true, attributeFilter: ['data-state', 'y'] });
}

document.querySelectorAll<HTMLElement>('.amazons .blade').forEach(mount);
