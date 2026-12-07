/**
 * Before and Behind: the two painted scenes that stand behind the line
 * drawings of Fig. III and Fig. V.
 *
 *   keepersScene  the Greek house at night: a coursed wall under a tiled
 *                 eave, a passage running back from the doorway to a lit
 *                 court, the leaf ajar on its pivots, the herm, Apollo's
 *                 pillar with its flame and smoke, and the three roads
 *                 with Hekate's torches. Each station's light comes up
 *                 when the reader lights it.
 *   playScene     the grove by the Tiber in too much light: hills and the
 *                 river behind, trees in three depths with shafts of sun
 *                 through them, the worn path, the rock in facets, the
 *                 cave with its strata and ivy, grass in front. The two
 *                 walkers leave footprints.
 *
 * Both are drawn in the SVG's own viewBox units (360 wide), so the line
 * drawing on top registers with the paint underneath. The SVG still
 * carries every label and everything the controls move.
 */
import { TAU, clamp01, halo, hash, lerp, noise, spark } from '../kit';
import { BRONZE, EMBER, EOS, HES, INK, PETAL, THORN, rgba } from './head';

const poly = (c: CanvasRenderingContext2D, pts: number[]) => { c.beginPath(); for (let i = 0; i < pts.length; i += 2) { if (i) c.lineTo(pts[i], pts[i + 1]); else c.moveTo(pts[i], pts[i + 1]); } c.closePath(); };
const flick = (t: number, s: number) => 0.82 + 0.1 * Math.sin(t * 7.3 + s) + 0.08 * Math.sin(t * 13.1 + s * 2.3);

/* ------------------------------------------------------------------ */
/* Fig. III                                                            */
/* ------------------------------------------------------------------ */

export type Lit = { hinge: number; before: number; cross: number };

export function keepersScene(c: CanvasRenderingContext2D, w: number, _h: number, on: Lit, t: number) {
  const k = w / 360, G = 160;
  c.save(); c.scale(k, k);
  c.lineWidth = 0.6; c.lineJoin = 'round'; c.lineCap = 'round';
  let g: CanvasGradient;

  /* night over the street */
  g = c.createLinearGradient(0, 0, 0, G); g.addColorStop(0, 'rgba(16,18,34,.95)'); g.addColorStop(1, 'rgba(34,32,46,.6)');
  c.fillStyle = g; c.fillRect(0, 0, 360, G);
  for (let i = 0; i < 40; i++) spark(c, hash(i * 1.7) * 360, hash(i * 2.9 + 3) * 96, 0.35 + hash(i + 5) * 0.4, hash(i) > 0.8 ? HES : INK, (0.3 + hash(i + 2) * 0.6) * (0.75 + 0.25 * Math.sin(t * 1.4 + i)));
  halo(c, 330, 22, 30, HES, 0.22);
  c.beginPath(); c.arc(330, 22, 6.5, 0, TAU); c.fillStyle = 'rgb(206,216,244)'; c.fill();
  c.beginPath(); c.arc(333, 20.5, 6, 0, TAU); c.fillStyle = 'rgb(17,19,35)'; c.fill();
  /* the town beyond, both ways down the street */
  for (let i = 0; i < 12; i++) {
    const left = i < 6, x = left ? 2 + i * 17 + hash(i) * 5 : 300 + (i - 6) * 11, bw = 9 + hash(i + 3) * 8, bh = 10 + hash(i + 7) * 16;
    c.fillStyle = 'rgba(20,20,32,.92)'; c.fillRect(x, G - bh, bw, bh);
    poly(c, [x - 1, G - bh, x + bw / 2, G - bh - 4, x + bw + 1, G - bh]); c.fill();
    if (hash(i + 11) > 0.45) { c.fillStyle = rgba(EOS, 0.5 + 0.3 * Math.sin(t * 0.7 + i)); c.fillRect(x + bw * 0.35, G - bh * 0.6, 1.6, 2.2); }
  }

  /* the house: a coursed wall under a tiled eave */
  const wx0 = 112, wx1 = 304, wy = 30;
  g = c.createLinearGradient(wx0, 0, wx1, 0); g.addColorStop(0, 'rgb(40,41,58)'); g.addColorStop(0.5, 'rgb(34,32,42)'); g.addColorStop(1, 'rgb(48,41,36)');
  c.fillStyle = g; c.fillRect(wx0, wy, wx1 - wx0, G - wy);
  c.beginPath();
  for (let r = 0; r < 10; r++) {
    const y = wy + r * 13;
    c.moveTo(wx0, y); c.lineTo(wx1, y);
    for (let x = wx0 + (r % 2 ? 11 : 0); x < wx1; x += 22) { c.moveTo(x, y); c.lineTo(x, y + 13); }
  }
  c.strokeStyle = 'rgba(8,7,11,.55)'; c.stroke();
  c.beginPath();
  for (let r = 0; r < 10; r++) { const y = wy + r * 13 + 0.7; c.moveTo(wx0, y); c.lineTo(wx1, y); }
  c.strokeStyle = rgba(INK, 0.07); c.stroke();
  for (let i = 0; i < 90; i++) { c.fillStyle = rgba(INK, 0.03 + hash(i * 3.1) * 0.05); c.fillRect(wx0 + hash(i * 1.9) * (wx1 - wx0), wy + hash(i * 2.3 + 1) * (G - wy), 1.4, 0.5); }
  /* the eave: a slope of tiles, and its shadow down the wall */
  poly(c, [wx0 - 6, wy, wx0 + 6, wy - 13, wx1 - 6, wy - 13, wx1 + 6, wy]); c.fillStyle = 'rgb(46,32,26)'; c.fill();
  c.beginPath();
  for (let x = wx0 - 2; x < wx1 + 4; x += 6.5) { c.moveTo(x, wy); c.lineTo(x + 5, wy - 13); }
  c.strokeStyle = 'rgba(10,6,5,.6)'; c.stroke();
  c.fillStyle = 'rgb(58,40,30)';
  for (let x = wx0 - 4; x < wx1 + 4; x += 6.5) { c.beginPath(); c.arc(x + 3.2, wy, 3.1, Math.PI, 0); c.fill(); }
  g = c.createLinearGradient(0, wy, 0, wy + 16); g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.fillRect(wx0, wy, wx1 - wx0, 16);
  /* a barred window with a lamp behind it */
  c.fillStyle = rgba(EOS, 0.55 + 0.12 * Math.sin(t * 0.9)); c.fillRect(246, 56, 12, 15);
  halo(c, 252, 63, 20, EOS, 0.16);
  c.beginPath(); c.moveTo(250, 56); c.lineTo(250, 71); c.moveTo(254, 56); c.lineTo(254, 71); c.rect(246, 56, 12, 15); c.strokeStyle = 'rgba(8,7,11,.9)'; c.lineWidth = 0.9; c.stroke(); c.lineWidth = 0.6;

  /* the passage: back from the door to a lit court */
  const dx0 = 150, dx1 = 228, dy0 = 46, vx = 197, vy = 116;
  c.save(); c.beginPath(); c.rect(dx0, dy0, dx1 - dx0, G - dy0); c.clip();
  c.fillStyle = '#060509'; c.fillRect(dx0, dy0, dx1 - dx0, G - dy0);
  const fx0 = 187, fx1 = 207, fy0 = 100, fy1 = 130;
  /* walls, ceiling and floor run to the far door */
  poly(c, [dx0, dy0, fx0, fy0, fx0, fy1, dx0, G]); c.fillStyle = 'rgb(20,19,28)'; c.fill();
  poly(c, [dx1, dy0, fx1, fy0, fx1, fy1, dx1, G]); c.fillStyle = 'rgb(30,25,22)'; c.fill();
  poly(c, [dx0, dy0, dx1, dy0, fx1, fy0, fx0, fy0]); c.fillStyle = 'rgb(12,11,16)'; c.fill();
  poly(c, [dx0, G, dx1, G, fx1, fy1, fx0, fy1]); c.fillStyle = 'rgb(34,29,26)'; c.fill();
  c.beginPath();
  for (let i = 1; i < 6; i++) { const u = i / 6, e = u * u; c.moveTo(lerp(fx0, dx0, e), lerp(fy1, G, e)); c.lineTo(lerp(fx1, dx1, e), lerp(fy1, G, e)); c.moveTo(lerp(fx0, dx0, e), lerp(fy0, dy0, e)); c.lineTo(lerp(fx1, dx1, e), lerp(fy0, dy0, e)); }
  for (let i = 1; i < 4; i++) { const x = lerp(dx0, dx1, i / 4); c.moveTo(x, G); c.lineTo(lerp(fx0, fx1, i / 4), fy1); }
  c.strokeStyle = rgba(INK, 0.1); c.stroke();
  /* the court at the end, in lamplight */
  g = c.createLinearGradient(0, fy0, 0, fy1); g.addColorStop(0, 'rgb(250,224,170)'); g.addColorStop(1, 'rgb(214,150,70)');
  c.fillStyle = g; c.fillRect(fx0, fy0, fx1 - fx0, fy1 - fy0);
  c.fillStyle = 'rgba(40,24,12,.7)'; c.fillRect(fx0 + 5, fy0 + 9, 2, fy1 - fy0 - 9); c.fillRect(fx1 - 7, fy0 + 9, 2, fy1 - fy0 - 9); c.fillRect(fx0 + 3, fy0 + 7, fx1 - fx0 - 6, 2);
  c.globalCompositeOperation = 'lighter';
  halo(c, vx, vy, 46, EOS, 0.3);
  g = c.createLinearGradient(0, fy1, 0, G); g.addColorStop(0, rgba(EOS, 0.5)); g.addColorStop(1, rgba(EOS, 0.04));
  poly(c, [fx0, fy1, fx1, fy1, 222, G, 172, G]); c.fillStyle = g; c.fill();
  /* a lamp hung halfway down the passage */
  const lf = flick(t, 4);
  halo(c, 190, 74, 26, EOS, 0.3 * lf); spark(c, 190, 76, 1.1, '255,236,190', 0.95);
  c.globalCompositeOperation = 'source-over';
  c.beginPath(); c.moveTo(190, 60); c.lineTo(190, 74); c.strokeStyle = rgba(BRONZE, 0.8); c.stroke();
  /* the leaf, ajar: planks, two straps, studs, and the shadow it throws into the passage */
  poly(c, [186, 156, 205, G, 186, G]); c.fillStyle = 'rgba(0,0,0,.6)'; c.fill();
  poly(c, [150, 50, 186, 59, 186, 156, 150, G]);
  g = c.createLinearGradient(150, 0, 186, 0); g.addColorStop(0, 'rgb(46,31,18)'); g.addColorStop(0.7, 'rgb(96,66,36)'); g.addColorStop(1, 'rgb(66,45,25)');
  c.fillStyle = g; c.fill();
  const leaf = (u: number, v: number): [number, number] => [lerp(150, 186, u), lerp(lerp(50, 59, u), lerp(G, 156, u), v)];
  c.beginPath();
  for (let i = 1; i < 4; i++) { const a = leaf(i / 4, 0), b = leaf(i / 4, 1); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); }
  c.strokeStyle = 'rgba(10,6,4,.6)'; c.stroke();
  for (const v of [0.22, 0.74]) { const a = leaf(0, v), b = leaf(1, v), a2 = leaf(0, v + 0.05), b2 = leaf(1, v + 0.05); poly(c, [a[0], a[1], b[0], b[1], b2[0], b2[1], a2[0], a2[1]]); c.fillStyle = 'rgb(150,104,58)'; c.fill(); }
  c.fillStyle = rgba(EOS, 0.9);
  for (let i = 0; i < 4; i++) for (const v of [0.245, 0.765, 0.5]) { const q = leaf(0.12 + i * 0.25, v); c.beginPath(); c.arc(q[0], q[1], 0.9, 0, TAU); c.fill(); }
  const rp = leaf(0.84, 0.52); c.beginPath(); c.ellipse(rp[0], rp[1], 1.6, 2.6, 0, 0, TAU); c.strokeStyle = rgba(EOS, 0.95); c.lineWidth = 0.8; c.stroke(); c.lineWidth = 0.6;
  c.restore();

  /* the frame: jambs, lintel, pediment, and the step */
  for (const x of [144, 228]) { g = c.createLinearGradient(x, 0, x + 6, 0); g.addColorStop(0, 'rgb(74,70,84)'); g.addColorStop(1, 'rgb(40,37,48)'); c.fillStyle = g; c.fillRect(x, dy0, 6, G - dy0); }
  g = c.createLinearGradient(0, 37, 0, 46); g.addColorStop(0, 'rgb(84,79,92)'); g.addColorStop(1, 'rgb(46,43,54)');
  c.fillStyle = g; c.fillRect(142, 37, 94, 9);
  poly(c, [146, 37, 189, 24, 232, 37]); c.fillStyle = 'rgb(54,50,62)'; c.fill();
  c.beginPath(); c.arc(189, 32.5, 2.4, 0, TAU); c.fillStyle = rgba(EOS, 0.7); c.fill();
  g = c.createLinearGradient(0, 46, 0, 54); g.addColorStop(0, 'rgba(0,0,0,.6)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(150, 46, 78, 8);
  c.fillStyle = 'rgb(66,62,74)'; c.fillRect(140, G - 2.5, 98, 2.5);

  /* the herm at the hinge: a squared shaft with a head, lit cold */
  const hz = 0.35 + 0.65 * on.hinge;
  poly(c, [140, 112, 152, 118, 152, G, 140, G]); c.fillStyle = 'rgba(0,0,0,.4)'; c.fill();
  g = c.createLinearGradient(127, 0, 140, 0); g.addColorStop(0, 'rgb(' + ((70 + 60 * hz) | 0) + ',' + ((78 + 64 * hz) | 0) + ',' + ((108 + 80 * hz) | 0) + ')'); g.addColorStop(1, 'rgb(34,36,52)');
  c.fillStyle = g; c.fillRect(127, 110, 13, 50); c.fillRect(124.5, 156, 18, 4);
  c.beginPath(); c.arc(133.5, 101, 7.5, 0, TAU); c.fill();
  c.fillStyle = 'rgba(8,7,11,.5)'; c.beginPath(); c.arc(135.5, 102, 6.5, -0.6, 1.9); c.fill();
  c.beginPath(); c.moveTo(130.5, 118); c.lineTo(130.5, 152); c.moveTo(136.5, 118); c.lineTo(136.5, 152); c.strokeStyle = 'rgba(8,7,11,.35)'; c.stroke();

  /* Apollo's pillar before the door: a cone bound with fillets, its flame, its smoke */
  const bz = 0.35 + 0.65 * on.before, fb = flick(t, 1);
  c.beginPath(); c.ellipse(288, G + 2.5, 20, 2.6, 0, 0, TAU); c.fillStyle = 'rgba(0,0,0,.45)'; c.fill();
  g = c.createLinearGradient(0, 98, 0, G); g.addColorStop(0, 'rgb(' + ((120 + 110 * bz) | 0) + ',' + ((92 + 74 * bz) | 0) + ',' + ((56 + 30 * bz) | 0) + ')'); g.addColorStop(0.5, 'rgb(72,64,70)'); g.addColorStop(1, 'rgb(38,36,48)');
  poly(c, [268, G, 279, 98, 290, G]); c.fillStyle = g; c.fill();
  poly(c, [279, 98, 290, G, 282, G]); c.fillStyle = 'rgba(0,0,0,.28)'; c.fill();
  c.strokeStyle = rgba(PETAL, 0.55 * bz + 0.15); c.lineWidth = 0.9;
  for (const v of [0.3, 0.52, 0.74]) { const hw = 11 * v; c.beginPath(); c.moveTo(279 - hw, lerp(98, G, v)); c.quadraticCurveTo(279, lerp(98, G, v) + 2.6, 279 + hw, lerp(98, G, v)); c.stroke(); }
  c.lineWidth = 0.6;
  c.fillStyle = 'rgb(70,66,78)'; c.fillRect(259, G - 3, 40, 3);
  for (let i = 0; i < 4; i++) {
    const ph = t * 0.35 + i * 0.25, u = ph % 1, x0 = 279 + Math.sin(u * 5 + i) * 3 * u + u * 9, y0 = 74 - u * 46;
    halo(c, x0, y0, 4 + u * 9, '200,200,214', 0.13 * (1 - u) * bz);
  }

  /* the three roads, and a torch at the end of each */
  const cz = 0.35 + 0.65 * on.cross, cx = 62, cy = 92;
  c.save(); c.beginPath(); c.arc(cx, cy, 40, 0, TAU); c.clip();
  g = c.createRadialGradient(cx, cy, 2, cx, cy, 40); g.addColorStop(0, 'rgb(44,40,44)'); g.addColorStop(1, 'rgb(22,22,32)');
  c.fillStyle = g; c.fillRect(22, 52, 80, 80);
  for (let i = 0; i < 60; i++) { const a = hash(i * 1.3) * TAU, r = Math.sqrt(hash(i * 2.7)) * 39; c.fillStyle = rgba(THORN, 0.1 + hash(i) * 0.14); c.fillRect(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 1.2, 0.6); }
  for (const [ex, ey] of [[62, 50], [28, 119], [96, 119]] as [number, number][]) {
    const dxr = ex - cx, dyr = ey - cy, d = Math.hypot(dxr, dyr), nx = -dyr / d, ny = dxr / d;
    poly(c, [cx + nx * 4, cy + ny * 4, ex + nx * 5.5, ey + ny * 5.5, ex - nx * 5.5, ey - ny * 5.5, cx - nx * 4, cy - ny * 4]);
    c.fillStyle = 'rgb(70,62,56)'; c.fill();
    c.beginPath();
    for (let j = 1; j < 9; j++) { const u = j / 9, wv = lerp(4, 5.5, u); c.moveTo(cx + dxr * u + nx * wv, cy + dyr * u + ny * wv); c.lineTo(cx + dxr * u - nx * wv, cy + dyr * u - ny * wv); }
    c.strokeStyle = 'rgba(8,7,11,.45)'; c.stroke();
  }
  c.restore();
  /* the hekataion where they meet: three backs to one post */
  for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + (i * TAU) / 3 + Math.PI / 3; c.beginPath(); c.arc(cx + Math.cos(a) * 3.6, cy + Math.sin(a) * 3.6, 2.6, 0, TAU); c.fillStyle = 'rgb(' + ((70 + 70 * cz) | 0) + ',' + ((76 + 72 * cz) | 0) + ',' + ((104 + 90 * cz) | 0) + ')'; c.fill(); }

  /* the street */
  g = c.createLinearGradient(0, G, 0, 190); g.addColorStop(0, 'rgba(40,36,38,.96)'); g.addColorStop(1, 'rgba(18,17,22,.7)');
  c.fillStyle = g; c.fillRect(0, G, 360, 30);
  c.beginPath();
  for (const y of [163.5, 168.5, 176, 186]) { c.moveTo(0, y); c.lineTo(360, y); }
  for (let i = -9; i <= 9; i++) { c.moveTo(189 + i * 15, G); c.lineTo(189 + i * 40, 190); }
  c.strokeStyle = 'rgba(8,7,11,.4)'; c.stroke();

  /* light */
  c.globalCompositeOperation = 'lighter';
  halo(c, 279, 86, 78, EOS, 0.34 * fb * bz);
  c.beginPath(); c.ellipse(279, G + 6, 46, 7, 0, 0, TAU); c.fillStyle = rgba(EOS, 0.14 * fb * bz); c.fill();
  g = c.createLinearGradient(0, G, 0, 190); g.addColorStop(0, rgba(EOS, 0.22)); g.addColorStop(1, rgba(EOS, 0));
  poly(c, [172, G, 222, G, 250, 190, 150, 190]); c.fillStyle = g; c.fill();
  ([[62, 47], [30, 107], [94, 107]] as [number, number][]).forEach(([x, y], i) => { halo(c, x, y, 26, EOS, 0.4 * flick(t, i * 2 + 7) * cz); halo(c, x + Math.sin(t * 0.8 + i) * 2, y - 12, 7, '200,200,214', 0.1 * cz); });
  halo(c, 133, 118, 56, HES, 0.26 * on.hinge);
  halo(c, 150, 52, 12, HES, 0.5 * on.hinge); halo(c, 150, 158, 12, HES, 0.5 * on.hinge);
  for (let i = 0; i < 14; i++) { const u = (hash(i * 1.9) + t * (0.05 + hash(i + 3) * 0.08)) % 1; spark(c, 268 + hash(i * 2.3) * 24 + Math.sin(t + i) * 3, 96 - u * 60, 0.35, i % 3 ? EMBER : EOS, (1 - u) * bz * 0.9); }
  c.globalCompositeOperation = 'source-over';
  /* ground mist, and the dark closing in at the edges */
  g = c.createLinearGradient(0, 146, 0, 166); g.addColorStop(0, rgba(INK, 0)); g.addColorStop(0.7, rgba(INK, 0.06)); g.addColorStop(1, rgba(INK, 0));
  c.fillStyle = g; c.fillRect(0, 146, 360, 20);
  g = c.createRadialGradient(180, 100, 110, 180, 100, 230); g.addColorStop(0, 'rgba(14,13,17,0)'); g.addColorStop(1, 'rgba(14,13,17,.8)');
  c.fillStyle = g; c.fillRect(0, 0, 360, 190);
  c.restore();
}

/* ------------------------------------------------------------------ */
/* Fig. V                                                              */
/* ------------------------------------------------------------------ */

/** `lx` and `nx` are where the leader and the nymph stand, in the SVG's units. */
export function playScene(c: CanvasRenderingContext2D, w: number, _h: number, lx: number, nx: number, t: number) {
  const k = w / 360, G = 170, par = (lx - 183) / 109; /* -1 at the grove, +1 at the cave */
  c.save(); c.scale(k, k);
  c.lineWidth = 0.6; c.lineJoin = 'round'; c.lineCap = 'round';
  let g: CanvasGradient;

  /* a sky with too much light in it */
  g = c.createLinearGradient(0, 0, 360, 0); g.addColorStop(0, 'rgb(150,112,62)'); g.addColorStop(0.4, 'rgb(84,76,88)'); g.addColorStop(1, 'rgb(58,66,104)');
  c.fillStyle = g; c.fillRect(0, 0, 360, G);
  g = c.createLinearGradient(0, 0, 0, G); g.addColorStop(0, 'rgba(14,13,20,.32)'); g.addColorStop(1, 'rgba(14,13,20,0)'); c.fillStyle = g; c.fillRect(0, 0, 360, G);
  halo(c, 16, 18, 130, EOS, 0.55); halo(c, 16, 18, 26, '255,226,160', 0.9);
  c.beginPath(); c.arc(16, 18, 7, 0, TAU); c.fillStyle = 'rgb(255,222,150)'; c.fill();
  c.beginPath();
  for (let i = 0; i < 12; i++) { const a = (i * TAU) / 12 + t * 0.05, r0 = 10, r1 = i % 2 ? 15 : 19; c.moveTo(16 + Math.cos(a) * r0, 18 + Math.sin(a) * r0); c.lineTo(16 + Math.cos(a) * r1, 18 + Math.sin(a) * r1); }
  c.strokeStyle = rgba(EOS, 0.8); c.stroke();
  /* long clouds, lit on the edge that faces the sun */
  ([[150, 36, 46], [236, 58, 38], [300, 30, 30]] as [number, number, number][]).forEach(([x, y, rw], i) => {
    const xx = x + Math.sin(t * 0.05 + i) * 6;
    c.beginPath(); c.ellipse(xx, y, rw, 3.2, 0, 0, TAU); c.fillStyle = 'rgba(84,80,100,.5)'; c.fill();
    c.beginPath(); c.ellipse(xx - rw * 0.3, y - 0.8, rw * 0.6, 1.6, 0, 0, TAU); c.fillStyle = rgba(EOS, 0.3); c.fill();
  });
  for (let i = 0; i < 3; i++) { const bx = ((t * (1.2 + i * 0.4) + i * 130) % 420) - 30, by = 30 + i * 13 + Math.sin(t * 0.6 + i) * 3, fl = Math.sin(t * 6 + i * 2) * 1.4; c.beginPath(); c.moveTo(bx - 3, by - fl); c.lineTo(bx, by); c.lineTo(bx + 3, by - fl); c.strokeStyle = 'rgba(14,13,17,.7)'; c.stroke(); }

  /* far hills, the Tiber, nearer hills: each slides a little against the walk */
  const ridge = (y0: number, amp: number, f: number, seed: number, shift: number, fill: string) => {
    c.beginPath(); c.moveTo(-10, G);
    for (let x = -10; x <= 370; x += 6) c.lineTo(x, y0 - noise((x + shift) * f + seed) * amp);
    c.lineTo(370, G); c.closePath(); c.fillStyle = fill; c.fill();
  };
  ridge(122, 26, 0.014, 3, par * 3, 'rgb(50,50,70)');
  g = c.createLinearGradient(0, 0, 360, 0); g.addColorStop(0, 'rgb(214,178,120)'); g.addColorStop(0.5, 'rgb(128,140,186)'); g.addColorStop(1, 'rgb(70,80,120)');
  c.fillStyle = g; c.fillRect(0, 138, 360, 5);
  for (let i = 0; i < 26; i++) { const x = (hash(i * 1.7) * 360 + t * (2 + hash(i) * 3)) % 360; c.fillStyle = rgba(INK, 0.3 + 0.5 * Math.abs(Math.sin(t * 2 + i * 1.3))); c.fillRect(x, 138.5 + hash(i + 4) * 4, 3 + hash(i + 2) * 4, 0.5); }
  ridge(153, 20, 0.024, 9, par * 7, 'rgb(34,34,46)');
  c.fillStyle = 'rgb(28,28,36)'; c.fillRect(0, 153, 360, G - 153);

  /* the grove: trees far, middle and near */
  const tree = (x: number, base: number, ht: number, wd: number, dark: number, lit: number) => {
    c.fillStyle = 'rgb(' + ((34 * dark) | 0) + ',' + ((26 * dark) | 0) + ',' + ((18 * dark) | 0) + ')'; c.fillRect(x - wd * 0.07, base - ht * 0.42, wd * 0.14, ht * 0.42);
    /* the crown: one dark mass, the sun on its west side, then the leaves */
    const crown = () => { c.beginPath(); c.moveTo(x, base - ht); c.bezierCurveTo(x + wd * 0.34, base - ht * 0.8, x + wd * 0.62, base - ht * 0.46, x, base - ht * 0.29); c.bezierCurveTo(x - wd * 0.62, base - ht * 0.46, x - wd * 0.34, base - ht * 0.8, x, base - ht); c.closePath(); };
    crown(); c.fillStyle = 'rgb(' + ((18 * dark) | 0) + ',' + ((34 * dark) | 0) + ',' + ((24 * dark) | 0) + ')'; c.fill();
    const cg = c.createLinearGradient(x - wd * 0.5, 0, x + wd * 0.2, 0); cg.addColorStop(0, rgba('214,180,96', 0.55 * lit)); cg.addColorStop(1, rgba('214,180,96', 0));
    crown(); c.fillStyle = cg; c.fill();
    for (let i = 0; i < 70; i++) {
      const v = hash(i * 1.9 + x), a = hash(i * 3.3 + x) * TAU, rr = Math.sqrt(hash(i * 5.1 + x)), py = base - ht * (0.3 + 0.7 * v), half = wd * 0.5 * Math.pow(Math.sin(Math.PI * clamp01(v * 0.8 + 0.04)), 0.8);
      const px = x + Math.cos(a) * half * rr, sun = clamp01(0.5 - (px - x) / (wd || 1) + (v - 0.5) * 0.3) * lit;
      c.beginPath(); c.ellipse(px, py, wd * 0.09, wd * 0.055, a, 0, TAU);
      c.fillStyle = i % 3 === 0 ? 'rgba(6,12,8,.55)' : 'rgb(' + ((30 * dark + 150 * sun) | 0) + ',' + ((52 * dark + 118 * sun) | 0) + ',' + ((32 * dark + 34 * sun) | 0) + ')'; c.fill();
    }
  };
  for (let i = 0; i < 8; i++) tree(2 + i * 12 + hash(i) * 6 - par * 2, 160 + hash(i + 2) * 4, 30 + hash(i + 5) * 22, 12 + hash(i + 7) * 5, 0.7, 0.2);
  ([[6, 58, 20], [72, 52, 18], [88, 38, 14]] as [number, number, number][]).forEach(([x, ht, wd]) => tree(x - par, G - 1, ht, wd, 0.9, 0.4));
  /* the three the line drawing outlines */
  ([[20, 72, 24], [38, 86, 27], [56, 66, 22]] as [number, number, number][]).forEach(([x, ht, wd]) => tree(x, G, ht, wd, 1.1, 0.7));
  /* shafts of sun through the trees, with the dust in them */
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 5; i++) {
    const x0 = 2 + i * 12, br = 0.035 + 0.018 * Math.sin(t * 0.5 + i * 1.7);
    g = c.createLinearGradient(x0, 0, x0 + 70, G); g.addColorStop(0, rgba(EOS, br * 2.4)); g.addColorStop(0.75, rgba(EOS, br)); g.addColorStop(1, rgba(EOS, 0));
    poly(c, [x0, 0, x0 + 7, 0, x0 + 86, G, x0 + 58, G]); c.fillStyle = g; c.fill();
  }
  for (let i = 0; i < 26; i++) { const u = (hash(i * 2.1) + t * 0.02 * (0.5 + hash(i + 1))) % 1; spark(c, 10 + hash(i * 1.3) * 60 + u * 60 + Math.sin(t * 0.8 + i) * 2, 20 + u * 140, 0.35 + hash(i) * 0.3, EOS, 0.8 * Math.sin(Math.PI * u)); }
  c.globalCompositeOperation = 'source-over';

  /* the ground, the worn path, and what has been walked on it */
  g = c.createLinearGradient(0, G, 0, 200); g.addColorStop(0, 'rgb(46,40,30)'); g.addColorStop(1, 'rgb(22,20,18)');
  c.fillStyle = g; c.fillRect(0, G, 360, 30);
  g = c.createLinearGradient(40, 0, 320, 0); g.addColorStop(0, 'rgba(150,124,84,0)'); g.addColorStop(0.15, 'rgba(150,124,84,.4)'); g.addColorStop(0.85, 'rgba(110,96,80,.35)'); g.addColorStop(1, 'rgba(110,96,80,0)');
  c.fillStyle = g; c.fillRect(40, G, 280, 8);
  for (let i = 0; i < 70; i++) { c.fillStyle = 'rgba(10,9,8,' + (0.2 + hash(i) * 0.3).toFixed(2) + ')'; c.fillRect(44 + hash(i * 1.7) * 270, G + 0.5 + hash(i * 2.9) * 7, 0.8 + hash(i + 3), 0.5); }
  const prints = (from: number, to: number, y: number, a: number) => {
    for (let x = from, i = 0; x < to - 4; x += 5.5, i++) { c.beginPath(); c.ellipse(x, y + (i % 2) * 2.2, 1.5, 0.6, 0, 0, TAU); c.fillStyle = 'rgba(10,8,6,' + (a * (0.3 + 0.7 * clamp01(1 - (to - x) / 150))).toFixed(3) + ')'; c.fill(); }
  };
  prints(40, nx, G + 1.6, 0.6); prints(74, lx, G + 4.4, 0.75);
  for (let i = 0; i < 46; i++) {
    const x = hash(i * 1.9 + 2) * 360, off = x > 44 && x < 316 ? 8.5 : 0.5;
    c.beginPath(); c.moveTo(x, G + off); c.quadraticCurveTo(x + (hash(i) - 0.5) * 3, G + off - 3, x + (hash(i + 4) - 0.5) * 5 + Math.sin(t * 1.2 + i) * 0.6, G + off - 4 - hash(i + 6) * 3);
    c.strokeStyle = rgba(THORN, 0.5 + hash(i + 8) * 0.4); c.stroke();
    if (i % 7 === 0) { c.beginPath(); c.arc(x + 1, G + off - 5, 0.8, 0, TAU); c.fillStyle = rgba(PETAL, 0.9); c.fill(); }
  }

  /* the rock: three faces, the sun on the first */
  c.beginPath(); c.ellipse(222, G + 2.5, 24, 3, 0, 0, TAU); c.fillStyle = 'rgba(0,0,0,.5)'; c.fill();
  poly(c, [160, G, 165, 143, 181, 132, 178, G]); c.fillStyle = 'rgb(126,108,82)'; c.fill();
  poly(c, [181, 132, 201, 138, 196, G, 178, G]); c.fillStyle = 'rgb(70,64,62)'; c.fill();
  poly(c, [201, 138, 210, 155, 213, G, 196, G]); c.fillStyle = 'rgb(36,34,40)'; c.fill();
  c.beginPath(); c.moveTo(170, 146); c.lineTo(174, 158); c.lineTo(171, 166); c.moveTo(188, 140); c.lineTo(191, 152); c.lineTo(187, 161); c.moveTo(203, 146); c.lineTo(205, 160);
  c.strokeStyle = 'rgba(8,7,11,.5)'; c.stroke();
  for (let i = 0; i < 16; i++) { c.fillStyle = rgba(THORN, 0.55 + hash(i) * 0.3); c.fillRect(166 + hash(i * 1.7) * 34, 133 + hash(i * 2.3) * 5 + Math.abs(hash(i * 1.7) - 0.4) * 9, 1.6, 0.9); }

  /* the cave: lit on its west shoulder, strata across it, the dark going back, ivy over the mouth */
  c.beginPath(); c.moveTo(276, G); c.bezierCurveTo(276, 116, 296, 82, 326, 82); c.bezierCurveTo(356, 82, 356, 128, 356, G); c.closePath();
  g = c.createLinearGradient(276, 90, 356, 150); g.addColorStop(0, 'rgb(112,98,80)'); g.addColorStop(0.4, 'rgb(58,54,58)'); g.addColorStop(1, 'rgb(24,23,30)');
  c.fillStyle = g; c.fill();
  c.save(); c.clip();
  c.beginPath();
  for (let i = 0; i < 9; i++) { const y = 92 + i * 9.5; c.moveTo(270, y + 8); c.bezierCurveTo(296, y - 4, 330, y + 6, 360, y - 2); }
  c.strokeStyle = 'rgba(8,7,11,.4)'; c.stroke();
  for (let i = 0; i < 40; i++) { c.fillStyle = rgba(INK, 0.04 + hash(i) * 0.07); c.fillRect(278 + hash(i * 1.9) * 76, 86 + hash(i * 2.7) * 82, 1.6, 0.5); }
  c.restore();
  for (let i = 0; i < 4; i++) {
    const s = 1 - i * 0.2, mw = 15 * s, top = 144 + i * 5 + (1 - s) * 2;
    c.beginPath(); c.moveTo(317 - mw, G); c.lineTo(317 - mw, top); c.arc(317, top, mw, Math.PI, 0); c.lineTo(317 + mw, G); c.closePath();
    c.fillStyle = 'rgb(' + (20 - i * 5) + ',' + (18 - i * 4) + ',' + (24 - i * 5) + ')'; c.fill();
  }
  halo(c, 317, 164, 9, HES, 0.16 + 0.05 * Math.sin(t * 0.8));
  for (let i = 0; i < 7; i++) {
    const x = 302 + i * 5, len = 8 + hash(i * 3.1) * 12, sw = Math.sin(t * 0.9 + i) * 1.2;
    c.beginPath(); c.moveTo(x, 129 - Math.sin((i / 6) * Math.PI) * 14); c.quadraticCurveTo(x + sw * 0.5, 134, x + sw, 129 - Math.sin((i / 6) * Math.PI) * 14 + len);
    c.strokeStyle = rgba(THORN, 0.9); c.stroke();
    for (let j = 1; j < 4; j++) { c.beginPath(); c.ellipse(x + sw * (j / 4) + (j % 2 ? 1.2 : -1.2), 129 - Math.sin((i / 6) * Math.PI) * 14 + (len * j) / 4, 1.3, 0.8, j, 0, TAU); c.fillStyle = rgba(THORN, 0.95); c.fill(); }
  }
  poly(c, [282, G, 285, 163, 292, 161, 297, G]); c.fillStyle = 'rgb(84,74,62)'; c.fill();
  poly(c, [336, G, 339, 164, 347, 162, 351, G]); c.fillStyle = 'rgb(34,32,38)'; c.fill();

  /* grass nearest the reader slides the other way */
  c.fillStyle = 'rgb(12,13,12)';
  for (let i = 0; i < 60; i++) {
    const x = ((hash(i * 1.3 + 9) * 400 - 20 + par * 9) % 400 + 400) % 400 - 20, ht = 5 + hash(i + 3) * 9, lean = (hash(i + 5) - 0.5) * 6 + Math.sin(t * 1.1 + i) * 0.8;
    poly(c, [x - 1.2, 201, x + lean, 201 - ht, x + 1.2, 201]); c.fill();
  }
  g = c.createRadialGradient(180, 100, 120, 180, 100, 240); g.addColorStop(0, 'rgba(14,13,17,0)'); g.addColorStop(1, 'rgba(14,13,17,.75)');
  c.fillStyle = g; c.fillRect(0, 0, 360, 200);
  c.restore();
}
