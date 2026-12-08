/**
 * True Amazons, step III: the painted kurgan under the line drawing.
 *
 * A steppe at dusk, the sun gone down on the left. Behind the mound the
 * cemetery recedes to the horizon: forty-five more mounds on the plain,
 * which with this one make forty-six armed burials. The reader's guess is
 * staked out on them as they move the slider (a verdigris pennant on each
 * mound they claim for a woman). "Open the mounds" cuts the near one from
 * left to right and lights the ones that hold armed women: seventeen of the
 * forty-six, which is Mayor's 37%.
 *
 * The cut is a section: sod, the black earth mantle, the clay thrown up
 * from the pit, the first small mound of stacked turf, the stone ring at
 * the foot, the old ground, the subsoil in its beds, the pit roofed with
 * logs (seen end on) and the chamber running back from the cut, plank
 * walled. She lies on a mat with her bow, her quiver, bronze arrowheads,
 * her mirror and her beads, and each catches the light as the cut passes
 * over it. One arrowhead is in the bone, as the text says.
 *
 * Drawn in the svg's own 600 x 262 units so the line drawing registers.
 */
import { TAU, cache, clamp01, halo, hash, lerp, noise, reduce, rpos, seg, smooth, spark } from '../kit';
import { BONE, BRONZE, BRONZE_HI, TYR_HI, VERD, VERD_HI, live, mix, move, poly, rgba, toward, type Frame } from './paint';

const W = 600, H = 262, HZ = 80, G = 150;
const rgb = (t: string) => 'rgb(' + t + ')';

/* the mound's profile: the svg's own curve, and any smaller mound of the same family */
function dome(c: CanvasRenderingContext2D, cx: number, base: number, hw: number, top: number) {
  c.moveTo(cx - hw, base);
  c.bezierCurveTo(cx - hw * 0.652, base, cx - hw * 0.478, top, cx, top);
  c.bezierCurveTo(cx + hw * 0.478, top, cx + hw * 0.652, base, cx + hw, base);
}
const bez = (t: number, a: number, b: number, c2: number, d: number) => { const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c2 + t * t * t * d; };
/** Half the near mound's width at height y. */
function mainHalf(y: number) {
  if (y >= G) return 230;
  if (y <= 42) return 0;
  let a = 0, b = 1;
  for (let i = 0; i < 22; i++) { const m = (a + b) / 2; if (bez(m, 150, 150, 42, 42) > y) a = m; else b = m; }
  return 300 - bez((a + b) / 2, 70, 150, 190, 300);
}
/** The near mound's surface above x. */
function mainTop(x: number) {
  const d = Math.abs(x - 300);
  if (d >= 230) return G;
  let a = 0, b = 1;
  for (let i = 0; i < 22; i++) { const m = (a + b) / 2; if (300 - bez(m, 70, 150, 190, 300) > d) a = m; else b = m; }
  return bez((a + b) / 2, 150, 150, 42, 42);
}

/* ------------------------------------------------------------------ */
/* the cemetery                                                        */
/* ------------------------------------------------------------------ */

type Mound = { x: number; y: number; hw: number; h: number; d: number; lit: boolean; rank: number; s: number };
const FAR = 45, WOMEN = 17; /* with the near mound: 17 of 46 is 37% */
const mounds: Mound[] = (() => {
  const out: Mound[] = [], counts = [13, 10, 8, 6, 4, 2, 2];
  counts.forEach((n, r) => {
    const u = r / (counts.length - 1), yb0 = HZ + 66 * Math.pow(u, 1.5);
    const hw0 = 4 + 31 * ((yb0 - HZ) / 66), half = mainHalf(yb0 - hw0 * 0.3) + hw0 * 0.75 + 5;
    const L: [number, number] = [-6 + hw0 * 0.4, 300 - half], R: [number, number] = [300 + half, 606 - hw0 * 0.4];
    const nl = r % 2 ? Math.ceil(n / 2) : Math.floor(n / 2), nr = n - nl;
    ([[L, nl], [R, nr]] as [[number, number], number][]).forEach(([iv, k], side) => {
      for (let j = 0; j < k; j++) {
        const s = r * 31 + side * 17 + j * 3.3, sp = (iv[1] - iv[0]) / k;
        const x = iv[0] + (j + 0.5 + (hash(s) - 0.5) * 0.5) * sp;
        const y = yb0 + (hash(s + 1.3) - 0.5) * (r < 6 ? 5 + r * 1.2 : 2), d = clamp01((y - HZ) / 66);
        const hw = (4 + 31 * d) * (0.86 + hash(s + 2.1) * 0.3);
        out.push({ x, y, hw, h: Math.max(2.4, hw * (0.46 + hash(s + 4.7) * 0.16)), d, lit: false, rank: 0, s });
      }
    });
  });
  out.sort((a, b) => a.y - b.y);
  /* the women are spread evenly through the depth of the field */
  out.forEach((m, i) => { m.lit = Math.floor(((i + 1) * (WOMEN - 1)) / FAR + 0.5) > Math.floor((i * (WOMEN - 1)) / FAR + 0.5); });
  /* the order a guess is staked out in: the near mound first, then the women's, then the rest */
  const order = out.slice().sort((a, b) => (a.lit === b.lit ? hash(a.s + 9) - hash(b.s + 9) : a.lit ? -1 : 1));
  order.forEach((m, i) => { m.rank = i + 1; });
  return out;
})();

const HORIZON = '96,74,44';

function pennant(c: CanvasRenderingContext2D, x: number, y: number, sh: number, u: number, t: number, s: number) {
  const pw = sh * 0.62, fl = Math.sin(t * 2.2 + s) * pw * 0.08;
  c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - sh);
  c.strokeStyle = rgb('8,10,8'); c.lineWidth = Math.max(1.5, 2.3 * u); c.stroke();
  c.strokeStyle = rgb(mix(VERD_HI, BONE, 0.25)); c.lineWidth = Math.max(0.8, 1.1 * u); c.stroke();
  poly(c, [x, y - sh, x + pw, y - sh + pw * 0.3 + fl, x, y - sh + pw * 0.62]);
  c.fillStyle = rgb(VERD_HI); c.fill(); c.strokeStyle = rgb('8,10,8'); c.lineWidth = Math.max(0.4, 0.5 * u); c.stroke();
}

function farMound(c: CanvasRenderingContext2D, m: Mound, e: number, par: number, cutX: number, staked: boolean, t: number, u: number) {
  const sw = smooth(seg(e, m.d * 0.4, m.d * 0.4 + 0.6));
  const h = m.h * sw, hw = m.hw * (0.75 + 0.25 * sw), x = m.x + par * (1.5 + m.d * 9), yb = m.y;
  if (h < 0.2) return;
  const haze = (1 - m.d) * 0.62;
  /* its long evening shadow, away from the sun */
  c.beginPath(); c.ellipse(x + hw * 1.05, yb + 0.3, hw * 1.35, Math.max(0.6, h * 0.14), 0, 0, TAU);
  c.fillStyle = 'rgba(5,7,5,' + (0.5 * (1 - haze * 0.6)).toFixed(3) + ')'; c.fill();
  const g = c.createLinearGradient(x - hw, 0, x + hw, 0);
  g.addColorStop(0, rgb(mix('168,132,62', HORIZON, haze)));
  g.addColorStop(0.3, rgb(mix('92,88,44', HORIZON, haze)));
  g.addColorStop(0.62, rgb(mix('36,48,34', '52,50,38', haze)));
  g.addColorStop(1, rgb(mix('14,26,24', '40,42,34', haze)));
  c.beginPath(); dome(c, x, yb, hw, yb - h); c.closePath(); c.fillStyle = g; c.fill();
  if (m.d > 0.3) {
    /* turf: the lit flank's edge, and blades along the back */
    c.save(); c.clip();
    c.beginPath(); dome(c, x + hw * 0.07, yb, hw, yb - h + h * 0.07); c.strokeStyle = rgba(BRONZE_HI, 0.5 * m.d); c.lineWidth = Math.max(0.7, 0.8 * u) * 2; c.stroke();
    const gg = c.createLinearGradient(0, yb - h, 0, yb); gg.addColorStop(0.4, 'rgba(0,0,0,0)'); gg.addColorStop(1, 'rgba(0,0,0,.4)');
    c.fillStyle = gg; c.fillRect(x - hw, yb - h, hw * 2, h);
    c.beginPath();
    for (let i = 0; i < 16 * m.d; i++) { const a = hash(m.s + i * 2.1), bx = x + (a - 0.5) * hw * 1.5, by = yb - h * (0.1 + 0.8 * hash(m.s + i * 3.7)) * Math.pow(Math.sin(Math.PI * a), 0.5); c.moveTo(bx, by); c.lineTo(bx + (a - 0.3) * 1.6, by - 1.6 - m.d * 2); }
    c.strokeStyle = 'rgba(8,12,8,.35)'; c.lineWidth = Math.max(0.5, 0.6 * u); c.stroke();
    c.restore();
  }
  /* opened, and a woman with weapons in it: light stands in the cut */
  const L = m.lit ? smooth(seg(cutX - x, 0, 70)) : 0;
  if (L > 0.01) {
    poly(c, [x - hw * 0.16, yb, x - hw * 0.02, yb - h * 0.86, x + hw * 0.05, yb - h * 0.84, x + hw * 0.2, yb]);
    c.fillStyle = rgba('10,8,6', 0.9 * L); c.fill();
    const tw = reduce ? 1 : 0.86 + 0.14 * Math.sin(t * 1.3 + m.s);
    c.globalCompositeOperation = 'lighter';
    const bh = h * 2 + 8 + m.d * 10, bw = Math.max(1.6 * u, hw * 0.3);
    const bg = c.createLinearGradient(0, yb - h * 0.4, 0, yb - h * 0.4 - bh); bg.addColorStop(0, rgba(BRONZE_HI, 0.5 * L * tw)); bg.addColorStop(1, rgba(BRONZE_HI, 0));
    poly(c, [x - bw * 0.4, yb - h * 0.3, x + bw * 0.5, yb - h * 0.3, x + bw * 1.5, yb - h * 0.4 - bh, x - bw * 1.3, yb - h * 0.4 - bh]); c.fillStyle = bg; c.fill();
    halo(c, x, yb - h * 0.45, hw * 1.5 + 4 * u, BRONZE_HI, 0.5 * L * tw);
    spark(c, x + hw * 0.02, yb - h * 0.34, Math.max(0.9 * u, hw * 0.1), '255,230,168', L);
    c.globalCompositeOperation = 'source-over';
  }
  if (staked) pennant(c, x, yb - h + 0.4, Math.max(5.2 * u, 4 + hw * 0.42), u, t, m.s);
}

/* ------------------------------------------------------------------ */
/* the still layers                                                    */
/* ------------------------------------------------------------------ */

/** Sky, the plain to the horizon and on toward the reader, the near mound's shadow. */
function back(c: CanvasRenderingContext2D) {
  let g = c.createLinearGradient(0, 0, 0, HZ);
  g.addColorStop(0, 'rgb(12,15,14)'); g.addColorStop(0.5, 'rgb(22,36,33)'); g.addColorStop(0.86, 'rgb(74,66,44)'); g.addColorStop(1, 'rgb(150,108,52)');
  c.fillStyle = g; c.fillRect(0, 0, W, HZ + 1);
  /* the light left in the west, on the left; the cold coming up on the right */
  halo(c, 20, HZ + 4, 250, BRONZE_HI, 0.5); halo(c, 30, HZ, 70, '255,222,160', 0.5);
  g = c.createLinearGradient(260, 0, W, 0); g.addColorStop(0, 'rgba(14,30,28,0)'); g.addColorStop(1, 'rgba(14,30,28,.66)');
  c.fillStyle = g; c.fillRect(0, 0, W, HZ);
  for (let i = 0; i < 26; i++) spark(c, 150 + hash(i * 1.7) * 450, hash(i * 2.9 + 3) * 44, 0.35 + hash(i + 5) * 0.35, BONE, 0.2 + hash(i + 2) * 0.5);
  /* long clouds, lit from under */
  ([[138, 30, 70], [352, 21, 92], [498, 47, 62], [246, 55, 50], [60, 52, 44]] as [number, number, number][]).forEach(([x, y, rw]) => {
    c.beginPath(); c.ellipse(x, y, rw, 2.6, 0, 0, TAU); c.fillStyle = 'rgba(30,38,36,.8)'; c.fill();
    c.beginPath(); c.ellipse(x - rw * 0.25, y + 1.3, rw * 0.7, 1.1, 0, 0, TAU); c.fillStyle = rgba(BRONZE_HI, 0.5 * clamp01(1.25 - x / 520)); c.fill();
  });
  /* the far edge of the plain, in haze */
  c.beginPath(); c.moveTo(0, HZ + 1);
  for (let x = 0; x <= W; x += 6) c.lineTo(x, HZ - 0.4 - noise(x * 0.03 + 4) * 2.4);
  c.lineTo(W, HZ + 1); c.closePath(); c.fillStyle = 'rgb(58,50,36)'; c.fill();
  /* the plain */
  g = c.createLinearGradient(0, HZ, 0, H);
  g.addColorStop(0, 'rgb(98,82,44)'); g.addColorStop(0.16, 'rgb(64,64,36)'); g.addColorStop(0.42, 'rgb(36,42,26)'); g.addColorStop(1, 'rgb(14,18,13)');
  c.fillStyle = g; c.fillRect(0, HZ, W, H - HZ);
  g = c.createLinearGradient(0, 0, W, 0); g.addColorStop(0, rgba(BRONZE_HI, 0.2)); g.addColorStop(0.45, rgba(BRONZE_HI, 0)); g.addColorStop(1, 'rgba(6,16,14,.4)');
  c.fillStyle = g; c.fillRect(0, HZ, W, H - HZ);
  /* grass, as streaks that lengthen toward the reader */
  for (let i = 0; i < 420; i++) {
    const v = Math.pow(hash(i * 1.37), 1.8), y = HZ + 1 + v * (H - HZ - 2), x = hash(i * 2.11 + 1) * W, len = 3 + v * 26;
    c.fillStyle = hash(i + 7) > 0.5 ? rgba(BRONZE_HI, 0.05 + 0.1 * (1 - x / W)) : 'rgba(6,9,6,.22)';
    c.fillRect(x, y, len, 0.5 + v * 0.7);
  }
  /* the near mound's shadow, thrown long across the grass */
  g = c.createLinearGradient(330, 0, W, 0); g.addColorStop(0, 'rgba(4,6,4,0)'); g.addColorStop(0.5, 'rgba(4,6,4,.6)'); g.addColorStop(1, 'rgba(4,6,4,.4)');
  poly(c, [330, G - 1, W, G - 5, W, G + 13, 420, G + 9]); c.fillStyle = g; c.fill();
  /* grass standing between the reader and the mound, in three depths */
  const tufts = Array.from({ length: 96 }, (_, i) => { const v = Math.pow(hash(i * 1.9 + 3), 1.5); return { v, y: G + 7 + v * 104, x: hash(i * 2.7) * 640 - 20, i }; }).sort((a, b) => a.y - b.y);
  for (const { v, y, x, i } of tufts) {
    const sc = 0.55 + v * 1.7, lit = clamp01(1.15 - x / 440) * (0.55 + 0.45 * hash(i + 11)), n = 5 + Math.floor(hash(i + 2) * 5);
    c.beginPath(); c.ellipse(x + 7 * sc, y + 0.6, 9 * sc, 1.3 * sc, 0, 0, TAU); c.fillStyle = 'rgba(3,5,3,.42)'; c.fill();
    for (let j = 0; j < n; j++) {
      const a = (j / (n - 1) - 0.5) * 1.5 + (hash(i * 7 + j) - 0.5) * 0.3, ht = (5 + hash(i * 3 + j) * 7) * sc, tx = x + Math.sin(a) * ht * 0.8, ty = y - Math.cos(a) * ht;
      c.beginPath(); c.moveTo(x + (j - n / 2) * 0.5 * sc, y); c.quadraticCurveTo(x + Math.sin(a) * ht * 0.2, y - ht * 0.6, tx, ty);
      const plume = (i + j) % 7 === 0;
      c.strokeStyle = plume ? rgba(mix(BRONZE_HI, BONE, 0.5), 0.35 + 0.55 * lit) : rgb(mix('12,20,14', a < 0 ? '150,128,62' : '70,84,48', (a < 0 ? 0.9 : 0.6) * lit));
      c.lineWidth = (plume ? 1.1 : 0.8) * (0.7 + 0.5 * sc); c.stroke();
    }
  }
}

/** The mound whole, under its turf. */
function closedMound(c: CanvasRenderingContext2D) {
  c.lineJoin = 'round'; c.lineCap = 'round';
  let g = c.createLinearGradient(0, G - 2, 0, G + 9); g.addColorStop(0, 'rgba(0,0,0,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.fillRect(78, G - 2, 444, 11);
  c.beginPath(); dome(c, 300, G, 230, 42); c.closePath();
  g = c.createLinearGradient(70, 0, 530, 0);
  g.addColorStop(0, 'rgb(150,120,58)'); g.addColorStop(0.2, 'rgb(112,100,50)'); g.addColorStop(0.42, 'rgb(58,68,40)'); g.addColorStop(0.68, 'rgb(26,40,31)'); g.addColorStop(1, 'rgb(12,22,21)');
  c.fillStyle = g; c.fill();
  c.save(); c.clip();
  g = c.createLinearGradient(0, 42, 0, G); g.addColorStop(0, rgba(BRONZE_HI, 0.14)); g.addColorStop(0.4, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.42)');
  c.fillStyle = g; c.fillRect(70, 42, 460, 108);
  /* the engraver's lines round the form: level bands, sagging where they come toward the reader */
  c.beginPath();
  for (let i = 1; i < 10; i++) { const y = 42 + i * 10.6, hw = mainHalf(y); c.moveTo(300 - hw, y); c.quadraticCurveTo(300, y + 5 + i * 1.5, 300 + hw, y); }
  c.strokeStyle = 'rgba(6,10,7,.2)'; c.lineWidth = 0.8; c.stroke();
  /* turf: blades over the whole back of it, warm on the sun's side, cold on the other */
  for (let i = 0; i < 620; i++) {
    const x = 74 + hash(i * 1.31) * 452, top = mainTop(x), y = top + 1 + Math.pow(hash(i * 2.17 + 2), 1.2) * (G - top - 1);
    const lit = clamp01(0.95 - (x - 70) / 330 - (y - top) / 260), ht = 2.4 + hash(i + 3) * 4.4, lean = (hash(i + 9) - 0.4) * 3;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + lean * 0.3, y - ht * 0.6, x + lean, y - ht);
    c.strokeStyle = i % 6 === 0 ? rgba(mix(BRONZE_HI, BONE, 0.35), 0.25 + 0.5 * lit) : i % 3 === 0 ? 'rgba(6,10,7,.42)' : rgba(mix(VERD, BRONZE_HI, 0.3 + 0.6 * lit), 0.2 + 0.35 * lit);
    c.lineWidth = 0.7; c.stroke();
  }
  /* the last light along the west flank, the sky's cold along the east */
  c.beginPath(); dome(c, 304, G, 230, 45); c.strokeStyle = rgba(BRONZE_HI, 0.55); c.lineWidth = 3; c.stroke();
  g = c.createLinearGradient(380, 0, 530, 0); g.addColorStop(0, rgba(VERD, 0)); g.addColorStop(1, rgba(VERD, 0.22));
  c.fillStyle = g; c.fillRect(380, 42, 150, 108);
  c.restore();
}

/** A stone in the ring, cut through: lit on its upper left. */
function stone(c: CanvasRenderingContext2D, x: number, w: number, h: number, s: number) {
  c.beginPath(); c.moveTo(x, G); c.bezierCurveTo(x + w * 0.05, G - h * 1.25, x + w * 0.9, G - h * 1.3, x + w, G); c.closePath();
  const g = c.createLinearGradient(x, G - h, x + w, G); g.addColorStop(0, 'rgb(206,196,166)'); g.addColorStop(0.5, 'rgb(128,120,102)'); g.addColorStop(1, 'rgb(50,50,46)');
  c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(8,8,6,.8)'; c.lineWidth = 0.7; c.stroke();
  c.beginPath(); c.moveTo(x + w * 0.3, G - h * 0.75); c.lineTo(x + w * (0.45 + hash(s) * 0.2), G - h * 0.3); c.strokeStyle = 'rgba(8,8,6,.45)'; c.stroke();
}

/* the pit's mouth on the cut, and the chamber's far wall */
const F = { x0: 171, x1: 429, y0: 160, y1: 246 }, B = { x0: 225, x1: 375, y0: 160, y1: 210 };
/** A point on the chamber floor: a from left to right, d from the cut back to the far wall. */
const floorAt = (a: number, d: number): [number, number] => [lerp(lerp(F.x0, B.x0, d), lerp(F.x1, B.x1, d), a), lerp(F.y1, B.y1, d)];

/** A bronze three-bladed point, tip toward `ang`. */
function point(c: CanvasRenderingContext2D, x: number, y: number, ang: number, s: number, green = 0.4) {
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s);
  poly(c, [3.6, 0, -1.6, -1.5, -0.8, 0, -1.6, 1.5]); c.fillStyle = rgb(mix(BRONZE, VERD, green)); c.fill(); c.strokeStyle = 'rgba(8,8,6,.8)'; c.lineWidth = 0.35; c.stroke();
  poly(c, [3.6, 0, -1.6, -1.5, -0.8, 0]); c.fillStyle = rgba(BRONZE_HI, 0.85); c.fill();
  c.beginPath(); c.moveTo(3.4, 0); c.lineTo(-2.4, 0); c.strokeStyle = 'rgba(60,38,14,.9)'; c.lineWidth = 0.4; c.stroke();
  c.restore();
}

/** The mound cut through, the ground under it, the chamber and what lies in it. */
function openMound(c: CanvasRenderingContext2D) {
  c.lineJoin = 'round'; c.lineCap = 'round';
  let g: CanvasGradient;
  const bed = (y0: number, amp: number, seed: number, fill: string) => {
    c.beginPath(); c.moveTo(0, H);
    for (let x = 0; x <= W; x += 8) c.lineTo(x, y0 + (noise(x * 0.018 + seed) - 0.5) * amp);
    c.lineTo(W, H); c.closePath(); c.fillStyle = fill; c.fill();
  };
  /* under the turf: black earth, the pale loess, clay, then gravel */
  c.fillStyle = 'rgb(26,22,15)'; c.fillRect(0, G, W, H - G);
  bed(162, 3, 2, 'rgb(112,84,46)'); bed(176, 6, 11, 'rgb(98,72,40)'); bed(199, 6, 5, 'rgb(72,50,31)'); bed(231, 5, 8, 'rgb(44,33,23)');
  /* the black earth runs down into the loess in tongues */
  c.fillStyle = 'rgb(26,22,15)';
  for (let i = 0; i < 70; i++) { const x = hash(i * 1.7 + 2) * W, d = 1.5 + hash(i * 2.3) * 4.5; poly(c, [x - 1.6, 161, x + 1.6, 161, x + (hash(i) - 0.5) * 2, 163 + d]); c.fill(); }
  for (let i = 0; i < 900; i++) {
    const x = hash(i * 1.13) * W, y = G + 2 + hash(i * 2.71 + 1) * (H - G - 2), dk = hash(i + 4) > 0.45;
    c.fillStyle = dk ? 'rgba(10,8,6,.3)' : rgba(BRONZE_HI, 0.1 + hash(i + 8) * 0.14);
    c.fillRect(x, y, 0.8 + hash(i + 2) * 2.2, 0.5 + hash(i + 6) * 0.5);
  }
  /* bedding lines, and the stones in the lower beds */
  c.beginPath();
  for (let j = 0; j < 9; j++) { const y0 = 168 + j * 10.5; for (let x = -10 + hash(j) * 30; x < W; x += 34 + hash(j + x) * 30) { c.moveTo(x, y0 + (noise(x * 0.02 + j) - 0.5) * 5); c.lineTo(x + 14 + hash(x + j) * 12, y0 + (noise((x + 20) * 0.02 + j) - 0.5) * 5); } }
  c.strokeStyle = 'rgba(10,8,6,.26)'; c.lineWidth = 0.6; c.stroke();
  for (let i = 0; i < 64; i++) {
    const x = hash(i * 3.1 + 1) * W, y = 204 + Math.pow(hash(i * 1.9), 0.7) * 54, r = 1.2 + hash(i + 2) * 2.4;
    c.beginPath(); c.ellipse(x, y, r * 1.35, r, hash(i) - 0.5, 0, TAU); c.fillStyle = 'rgb(88,80,66)'; c.fill();
    c.beginPath(); c.ellipse(x - r * 0.3, y - r * 0.3, r * 0.8, r * 0.5, hash(i) - 0.5, 0, TAU); c.fillStyle = 'rgba(190,178,150,.55)'; c.fill();
    c.beginPath(); c.ellipse(x, y, r * 1.35, r, hash(i) - 0.5, 0.2, 2.4); c.strokeStyle = 'rgba(6,6,5,.7)'; c.lineWidth = 0.6; c.stroke();
  }
  /* the living turf either side of the mound, with its roots */
  for (const [x0, x1] of [[0, 78], [522, W]] as [number, number][]) {
    c.fillStyle = 'rgb(52,62,34)'; c.fillRect(x0, G - 1.6, x1 - x0, 3);
    c.beginPath();
    for (let x = x0 + 1; x < x1; x += 2.3) { const l = 3 + hash(x) * 8; c.moveTo(x, G + 1); c.quadraticCurveTo(x + (hash(x + 1) - 0.5) * 3, G + l * 0.6, x + (hash(x + 2) - 0.5) * 4, G + l); }
    c.strokeStyle = 'rgba(150,130,84,.3)'; c.lineWidth = 0.5; c.stroke();
    c.beginPath();
    for (let x = x0 + 1; x < x1; x += 2.6) { c.moveTo(x, G - 1); c.lineTo(x + (hash(x + 5) - 0.4) * 3, G - 3.5 - hash(x + 3) * 4); }
    c.strokeStyle = rgba(mix(VERD, BRONZE_HI, x0 ? 0.2 : 0.6), 0.8); c.lineWidth = 0.7; c.stroke();
  }

  /* the mound in section: sod over the mantle of black earth */
  c.beginPath(); dome(c, 300, G, 230, 42); c.closePath(); c.fillStyle = 'rgb(60,66,34)'; c.fill();
  c.save(); c.clip();
  c.beginPath();
  for (let x = 74; x < 528; x += 2.1) { const top = mainTop(x), l = 3 + hash(x * 1.3) * 5; c.moveTo(x, top + 1); c.lineTo(x + (hash(x) - 0.5) * 2, top + l); }
  c.strokeStyle = 'rgba(16,14,8,.6)'; c.lineWidth = 0.6; c.stroke();
  c.restore();
  c.beginPath(); dome(c, 300, G, 222, 49); c.closePath(); c.fillStyle = 'rgb(36,30,20)'; c.fill();
  c.save(); c.clip();
  /* tip lines: each basket of earth lies on the last */
  c.beginPath();
  for (let i = 0; i < 7; i++) { const s = 0.99 - i * 0.022; dome(c, 300, G, 222 * s, G - (G - 49) * s); }
  c.strokeStyle = rgba(BRONZE, 0.16); c.lineWidth = 0.6; c.stroke();
  for (let i = 0; i < 300; i++) { const x = 80 + hash(i * 1.7) * 440, y = 50 + hash(i * 2.9) * 100; c.fillStyle = hash(i) > 0.6 ? rgba(BRONZE_HI, 0.2) : 'rgba(6,6,4,.4)'; c.fillRect(x, y, 1 + hash(i + 3) * 2, 0.6); }
  c.restore();
  /* the clay thrown up from the pit */
  c.beginPath(); dome(c, 300, G, 188, 68); c.closePath();
  g = c.createLinearGradient(0, 68, 0, G); g.addColorStop(0, 'rgb(132,100,54)'); g.addColorStop(1, 'rgb(104,76,42)');
  c.fillStyle = g; c.fill();
  c.save(); c.clip();
  for (let i = 0; i < 260; i++) { const x = 112 + hash(i * 1.9 + 4) * 376, y = 68 + hash(i * 2.3 + 1) * 82; c.fillStyle = hash(i + 1) > 0.5 ? 'rgba(40,26,12,.34)' : rgba(BONE, 0.16); c.fillRect(x, y, 1.2 + hash(i + 5) * 3, 0.6 + hash(i + 2) * 0.6); }
  c.beginPath();
  for (let i = 1; i < 5; i++) { const s = 1 - i * 0.045; dome(c, 300, G, 188 * s, G - (G - 68) * s); }
  c.strokeStyle = 'rgba(40,26,12,.22)'; c.lineWidth = 0.6; c.stroke();
  c.restore();
  /* the first mound, built of cut turves laid in courses */
  c.beginPath(); dome(c, 300, G, 150, 94); c.closePath(); c.fillStyle = 'rgb(66,54,32)'; c.fill();
  c.save(); c.clip();
  for (let r = 0; r < 9; r++) {
    const y = G - (r + 1) * 6.4;
    for (let x = 150 + (r % 2 ? 0 : 7) - 14; x < 450; x += 14) {
      c.fillStyle = rgb(mix('74,60,36', '48,40,25', hash(r * 7 + x))); c.fillRect(x + 0.4, y + 0.4, 13.2, 5.6);
      c.fillStyle = 'rgba(24,30,16,.9)'; c.fillRect(x + 0.4, y + 4.6, 13.2, 1.5);
    }
  }
  c.restore();
  /* the sun's side of the cut, and the far side going cold */
  c.save(); c.beginPath(); dome(c, 300, G, 230, 42); c.lineTo(W, G); c.lineTo(W, H); c.lineTo(0, H); c.lineTo(0, G); c.closePath(); c.clip();
  g = c.createLinearGradient(0, 0, W, 0); g.addColorStop(0, rgba(BRONZE_HI, 0.2)); g.addColorStop(0.35, rgba(BRONZE_HI, 0.04)); g.addColorStop(0.6, 'rgba(4,8,7,.12)'); g.addColorStop(1, 'rgba(4,12,11,.6)');
  c.fillStyle = g; c.fillRect(0, 40, W, H - 40);
  g = c.createLinearGradient(0, G, 0, H); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.5)');
  c.fillStyle = g; c.fillRect(0, G, W, H - G);
  c.restore();
  /* the old ground surface the mound stands on: a dark line of buried turf */
  c.fillStyle = 'rgb(16,15,10)'; c.fillRect(78, G - 0.8, 444, 2.2);
  /* the ring of stones at the foot */
  ([[104, 10, 8.2], [114, 10, 7.4], [124, 9, 6.4], [467, 9, 6.4], [476, 10, 7.4], [486, 10, 8.2]] as [number, number, number][]).forEach(([x, w2, h2], i) => stone(c, x, w2, h2, i));

  /* the pit and the chamber: dark first, then its walls running back */
  c.fillStyle = 'rgb(7,7,6)'; c.fillRect(F.x0, 150, F.x1 - F.x0, F.y1 - 150);
  c.fillRect(156, 149.6, 288, 10.8);
  /* far wall, in planks: the light falls across it from the left of the cut */
  g = c.createLinearGradient(B.x0, 0, B.x1, 0); g.addColorStop(0, 'rgb(40,30,19)'); g.addColorStop(0.7, 'rgb(104,76,40)'); g.addColorStop(1, 'rgb(82,60,32)');
  c.fillStyle = g; c.fillRect(B.x0, B.y0, B.x1 - B.x0, B.y1 - B.y0);
  for (let i = 0; i < 5; i++) {
    const y = B.y0 + i * 10;
    c.fillStyle = 'rgba(8,6,4,.75)'; c.fillRect(B.x0, y + 9.2, B.x1 - B.x0, 0.9);
    c.fillStyle = rgba(BRONZE_HI, 0.16); c.fillRect(B.x0, y + 0.2, B.x1 - B.x0, 0.7);
    for (let j = 0; j < 9; j++) { c.fillStyle = 'rgba(20,12,6,.3)'; c.fillRect(B.x0 + hash(i * 9 + j) * 140, y + 2 + hash(i + j * 3) * 6, 5 + hash(j + i) * 12, 0.5); }
    c.beginPath(); c.ellipse(B.x0 + 14 + hash(i * 5.1) * 120, y + 5, 1.8, 1.1, 0, 0, TAU); c.fillStyle = 'rgba(20,12,6,.6)'; c.fill();
  }
  g = c.createLinearGradient(0, B.y0, 0, B.y0 + 18); g.addColorStop(0, 'rgba(0,0,0,.8)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.fillRect(B.x0, B.y0, B.x1 - B.x0, 18);
  /* where the light through the cut lands on the far wall */
  c.save(); c.beginPath(); c.rect(B.x0, B.y0, B.x1 - B.x0, B.y1 - B.y0); c.clip();
  g = c.createLinearGradient(0, B.y0, 0, B.y1); g.addColorStop(0, rgba(BRONZE_HI, 0)); g.addColorStop(1, rgba(BRONZE_HI, 0.34));
  poly(c, [300, B.y0, 340, B.y0, B.x1, 186, B.x1, B.y1, 322, B.y1]); c.fillStyle = g; c.fill();
  c.restore();
  /* the wall on the left, away from the light, takes only the sky's cold */
  poly(c, [F.x0, F.y0, B.x0, B.y0, B.x0, B.y1, F.x0, F.y1]);
  g = c.createLinearGradient(F.x0, 0, B.x0, 0); g.addColorStop(0, 'rgb(24,26,22)'); g.addColorStop(1, 'rgb(30,26,18)');
  c.fillStyle = g; c.fill();
  /* the wall on the right stands in the light */
  poly(c, [F.x1, F.y0, B.x1, B.y0, B.x1, B.y1, F.x1, F.y1]);
  g = c.createLinearGradient(F.x1, 0, B.x1, 0); g.addColorStop(0, 'rgb(160,116,60)'); g.addColorStop(1, 'rgb(84,60,32)');
  c.fillStyle = g; c.fill();
  c.beginPath();
  for (let i = 1; i < 6; i++) { const v = i / 6; c.moveTo(F.x0, lerp(F.y0, F.y1, v)); c.lineTo(B.x0, lerp(B.y0, B.y1, v)); c.moveTo(F.x1, lerp(F.y0, F.y1, v)); c.lineTo(B.x1, lerp(B.y0, B.y1, v)); }
  c.strokeStyle = 'rgba(8,6,4,.7)'; c.lineWidth = 0.8; c.stroke();
  c.beginPath();
  for (let i = 0; i < 6; i++) { const v = i / 6 + 0.02; c.moveTo(F.x1, lerp(F.y0, F.y1, v)); c.lineTo(B.x1, lerp(B.y0, B.y1, v)); }
  c.strokeStyle = rgba(BRONZE_HI, 0.3); c.lineWidth = 0.6; c.stroke();
  poly(c, [F.x0, F.y0, B.x0, B.y0, B.x0, B.y1, F.x0, F.y1]); c.fillStyle = rgba(VERD, 0.07); c.fill();
  /* the floor: trodden earth, a mat under her, the light lying across it */
  poly(c, [F.x0, F.y1, F.x1, F.y1, B.x1, B.y1, B.x0, B.y1]);
  g = c.createLinearGradient(0, B.y1, 0, F.y1); g.addColorStop(0, 'rgb(40,31,20)'); g.addColorStop(1, 'rgb(70,53,31)');
  c.fillStyle = g; c.fill();
  c.save(); c.clip();
  const m0 = floorAt(0.06, 0.08), m1 = floorAt(0.94, 0.08), m2 = floorAt(0.93, 0.78), m3 = floorAt(0.07, 0.78);
  poly(c, [m0[0], m0[1], m1[0], m1[1], m2[0], m2[1], m3[0], m3[1]]); c.fillStyle = 'rgba(150,122,74,.3)'; c.fill();
  c.beginPath();
  for (let i = 1; i < 30; i++) { const a = 0.06 + (0.88 * i) / 30, p = floorAt(a, 0.08), q = floorAt(a, 0.78); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); }
  for (let i = 1; i < 5; i++) { const d = 0.08 + (0.7 * i) / 5, p = floorAt(0.06, d), q = floorAt(0.94, d); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); }
  c.strokeStyle = 'rgba(30,20,10,.34)'; c.lineWidth = 0.5; c.stroke();
  halo(c, 330, 232, 96, BRONZE_HI, 0.3);
  g = c.createLinearGradient(F.x0, 0, F.x0 + 70, 0); g.addColorStop(0, 'rgba(0,0,0,.7)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.fillRect(F.x0, B.y1, 70, 40);
  c.restore();
  /* her shadow on the mat */
  c.beginPath(); c.ellipse(300, 237.6, 84, 3.6, 0, 0, TAU); c.fillStyle = 'rgba(0,0,0,.42)'; c.fill();
  c.beginPath(); c.ellipse(224, 236.6, 9, 3, 0, 0, TAU); c.fill();

  /* the mirror, leant on the far wall by her head: a bronze disc gone green at the rim */
  c.beginPath(); c.ellipse(239.6, 208.2, 7, 7, 0, 0, TAU); c.fillStyle = 'rgba(0,0,0,.5)'; c.fill();
  c.fillStyle = rgb(BRONZE); c.fillRect(234.9, 212.5, 2.4, 7.2); c.fillStyle = 'rgba(8,6,4,.5)'; c.fillRect(236.4, 212.5, 0.9, 7.2);
  g = c.createRadialGradient(233.6, 204.4, 0.5, 236, 206.6, 7.2); g.addColorStop(0, 'rgb(246,222,160)'); g.addColorStop(0.5, 'rgb(190,140,64)'); g.addColorStop(1, 'rgb(96,66,26)');
  c.beginPath(); c.arc(236, 206.6, 6.8, 0, TAU); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(8,6,4,.9)'; c.lineWidth = 0.7; c.stroke();
  c.beginPath(); c.arc(236, 206.6, 5.6, 0.3, 2.5); c.strokeStyle = rgba(VERD_HI, 0.75); c.lineWidth = 1.5; c.stroke();
  c.beginPath(); c.arc(236, 206.6, 5.6, 3.6, 4.3); c.strokeStyle = rgba(VERD, 0.7); c.lineWidth = 1.2; c.stroke();
  /* the bow, unstrung: horn and wood under the line, bound at the grip and the ears */
  const bow = (dy: number) => { c.beginPath(); c.moveTo(246, 221 + dy); c.bezierCurveTo(257, 213.5 + dy, 270, 215.5 + dy, 282, 221.5 + dy); c.bezierCurveTo(294, 215.5 + dy, 307, 213.5 + dy, 318, 221 + dy); };
  bow(2.6); c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 3.2; c.stroke();
  bow(0); c.strokeStyle = 'rgb(30,18,8)'; c.lineWidth = 4.6; c.stroke();
  bow(0); c.strokeStyle = 'rgb(112,76,36)'; c.lineWidth = 3; c.stroke();
  c.beginPath();
  for (const x of [278.5, 280.8, 283.1, 285.4, 248.5, 250.5, 313.5, 315.5]) { c.moveTo(x, 218.2 + (x > 270 && x < 290 ? 1.4 : -0.4)); c.lineTo(x + 0.6, 223.6 + (x > 270 && x < 290 ? 1 : -1.2)); }
  c.strokeStyle = rgba(BONE, 0.6); c.lineWidth = 0.7; c.stroke();
  /* the quiver: leather with a bronze plate, the shafts gone, the points where they lay */
  poly(c, [322, 223.6, 357, 218.2, 358.6, 225.4, 323.2, 228.6]); c.fillStyle = 'rgba(0,0,0,.45)'; c.fill();
  c.beginPath(); c.moveTo(323, 221.6); c.lineTo(357, 215.4); c.lineTo(358.8, 223.2); c.lineTo(324, 226.2); c.quadraticCurveTo(320.4, 224.2, 323, 221.6); c.closePath();
  g = c.createLinearGradient(0, 216, 0, 227); g.addColorStop(0, 'rgb(124,70,52)'); g.addColorStop(1, 'rgb(58,30,26)');
  c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(8,6,4,.9)'; c.lineWidth = 0.7; c.stroke();
  poly(c, [333, 218.8, 344, 217.5, 345.4, 224.4, 334.4, 225.7]); c.fillStyle = rgb(BRONZE); c.fill();
  poly(c, [333, 218.8, 344, 217.5, 344.3, 219.2, 333.3, 220.5]); c.fillStyle = rgb(BRONZE_HI); c.fill();
  c.beginPath(); c.moveTo(336, 221.4); c.lineTo(338, 223.6); c.lineTo(340, 221); c.lineTo(342, 223.2); c.strokeStyle = 'rgba(40,24,8,.9)'; c.lineWidth = 0.6; c.stroke();
  c.beginPath();
  for (const [y0, x1, y1] of [[217, 372, 213.6], [219.2, 376, 217.2], [221.4, 374, 221]] as [number, number, number][]) { c.moveTo(358, y0); c.lineTo(x1, y1); }
  c.strokeStyle = 'rgba(150,120,80,.5)'; c.lineWidth = 0.8; c.setLineDash([2.4, 1.6]); c.stroke(); c.setLineDash([]);
  point(c, 374.5, 213.3, -0.24, 1.9); point(c, 379.4, 217.2, -0.13, 1.9, 0.6); point(c, 376.4, 221.4, -0.03, 1.9, 0.25);
  /* points fallen loose on the floor */
  point(c, 392, 239, 2.6, 1.8, 0.7); point(c, 384, 243, 0.5, 1.8, 0.3); point(c, 204, 242, -0.8, 1.7, 0.5);
  /* and one in the bone */
  point(c, 325, 228.4, 2.2, 1.9, 0.2);
  /* her beads, slipped from the string across the neck and breast */
  const beads = [VERD_HI, TYR_HI, BONE, BRONZE_HI, VERD_HI, BONE, TYR_HI, VERD_HI, BRONZE_HI, TYR_HI, BONE];
  beads.forEach((col, i) => {
    const a = -1.9 + i * 0.36, bx = 232.5 + Math.cos(a) * 5.4 + (i > 8 ? 4 : 0), by = 234 + Math.sin(a) * 6.8 * 0.72 + (i > 8 ? 2.6 : 0);
    c.beginPath(); c.arc(bx, by, 1.55, 0, TAU); c.fillStyle = rgb(col); c.fill(); c.strokeStyle = 'rgba(8,6,4,.8)'; c.lineWidth = 0.4; c.stroke();
    c.beginPath(); c.arc(bx - 0.4, by - 0.4, 0.5, 0, TAU); c.fillStyle = 'rgba(255,255,255,.7)'; c.fill();
  });
  ([[291, 242.6, VERD_HI], [293.6, 243.4, BONE], [296.2, 242.8, TYR_HI]] as [number, number, string][]).forEach(([bx, by, col]) => { c.beginPath(); c.arc(bx, by, 1.1, 0, TAU); c.fillStyle = rgb(col); c.fill(); c.strokeStyle = 'rgba(8,6,4,.8)'; c.lineWidth = 0.4; c.stroke(); });

  /* the roof: logs laid across the pit on its shoulders, seen end on where the cut goes through them */
  for (let i = 0; i < 26; i++) {
    const x = 161.6 + i * 11.07, y = 155, r = 5.2, dim = 1 - 0.5 * (i / 25);
    g = c.createRadialGradient(x - 1.6, y - 1.8, 0.4, x, y, r);
    g.addColorStop(0, rgb(mix('8,6,4', '214,166,92', dim))); g.addColorStop(0.6, rgb(mix('8,6,4', '132,92,46', dim))); g.addColorStop(1, rgb(mix('8,6,4', '60,40,20', dim)));
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgb(10,8,5)'; c.lineWidth = 0.8; c.stroke();
    c.beginPath(); c.arc(x, y, r * 0.58, 0, TAU); c.moveTo(x + r * 0.26, y); c.arc(x, y, r * 0.26, 0, TAU); c.strokeStyle = 'rgba(30,18,8,.55)'; c.lineWidth = 0.5; c.stroke();
    if (i % 4 === 1) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + r * 0.8, y - r * 0.5); c.stroke(); }
  }
  g = c.createLinearGradient(0, 160, 0, 170); g.addColorStop(0, 'rgba(0,0,0,.7)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.fillRect(F.x0, 160, F.x1 - F.x0, 10);
}

/* ------------------------------------------------------------------ */
/* the plate                                                           */
/* ------------------------------------------------------------------ */

/* what catches the light as the cut passes: x, y, size, colour */
const GLINTS: [number, number, number, string][] = [
  [233.4, 204.2, 1.5, '255,240,200'], [231, 229.4, 0.9, VERD_HI], [282, 220.4, 1, BRONZE_HI], [338.5, 218.6, 1.1, '255,236,190'],
  [325, 228.6, 0.8, BRONZE_HI], [376, 213.2, 1, '255,236,190'], [378.8, 217, 0.9, VERD_HI], [392, 239, 0.8, BRONZE_HI],
];

const cv = document.getElementById('kurgan-art') as HTMLCanvasElement | null;
const svg = document.getElementById('kurgan'), range = document.getElementById('guess') as HTMLInputElement | null;
let o = 0;

function paint(c: CanvasRenderingContext2D, f: Frame) {
  const k = f.w / W, u = 1 / k, key = f.w + 'x' + f.h;
  c.save(); c.scale(k, k);
  c.lineJoin = 'round'; c.lineCap = 'round';
  const open = !!svg && svg.classList.contains('open');
  o = toward(o, open ? 1 : 0, f.dt, 0.6);
  const cutX = o <= 0 ? -200 : -30 + o * 760;
  const e = Math.max(move('mounds'), f.p);
  const guess = range ? Math.round((clamp01(+range.value / 100) || 0) * (FAR + 1)) : 0;

  cache(c, 'kurgan-back', key, [0, 0, W, H], back);
  for (const m of mounds) farMound(c, m, e, f.par, cutX, guess > m.rank, f.t, u);

  if (o < 1) cache(c, 'kurgan-closed', key, [0, 0, W, H], closedMound);
  if (o > 0) {
    c.save(); c.beginPath(); c.rect(0, 0, Math.min(W, cutX), H); c.clip();
    cache(c, 'kurgan-open', key, [0, 0, W, H], openMound);
    /* daylight let into the chamber, and the dust it shows */
    const day = smooth(seg(cutX, 300, 520));
    c.globalCompositeOperation = 'lighter';
    let g = c.createLinearGradient(200, 160, 330, 246); g.addColorStop(0, rgba(BRONZE_HI, 0.3 * day)); g.addColorStop(1, rgba(BRONZE_HI, 0.06 * day));
    poly(c, [176, 160, 252, 160, 398, 246, 286, 246]); c.fillStyle = g; c.fill();
    for (let i = 0; i < 12; i++) {
      const v = (hash(i * 2.1) + f.t * 0.03 * (0.5 + hash(i + 1))) % 1, a = 0.25 + hash(i * 1.3) * 0.5;
      spark(c, lerp(176, 286, v) + a * lerp(76, 112, v) + Math.sin(f.t * 0.7 + i) * 2, lerp(162, 244, v), 0.4, BRONZE_HI, 0.7 * day * Math.sin(Math.PI * v));
    }
    /* each thing catches the light as the cut reaches it, then keeps a little */
    GLINTS.forEach(([x, y, r, col], i) => {
      const since = (cutX - x) / 150, flare = since > 0 && since < 1 ? Math.sin(Math.PI * since) : 0;
      const rest = since >= 0.5 ? (reduce ? 0.5 : 0.36 + 0.22 * Math.sin(f.t * 1.1 + i * 1.9)) : 0, a = Math.max(flare, rest);
      if (a <= 0.01) return;
      halo(c, x, y, 5 + 9 * flare, col, 0.4 * a);
      c.beginPath(); c.arc(x, y, rpos(r * (0.7 + 0.7 * flare)), 0, TAU); c.fillStyle = rgba(col, a); c.fill();
      const ray = r * (1.6 + 4.6 * flare);
      c.beginPath(); c.moveTo(x - ray, y); c.lineTo(x + ray, y); c.moveTo(x, y - ray); c.lineTo(x, y + ray);
      c.strokeStyle = rgba(col, 0.7 * a); c.lineWidth = Math.max(0.4, 0.5 * u); c.stroke();
    });
    c.globalCompositeOperation = 'source-over';
    c.restore();
    /* the cut itself, travelling */
    if (o < 1) {
      const y0 = Math.min(G, mainTop(cutX)) - 3, a = Math.sin(Math.PI * clamp01(o * 1.15));
      c.globalCompositeOperation = 'lighter';
      halo(c, cutX, (y0 + H) / 2, 60, BRONZE_HI, 0.2 * a);
      c.beginPath(); c.moveTo(cutX, y0); c.lineTo(cutX, H); c.strokeStyle = rgba('255,232,176', 0.9 * a); c.lineWidth = Math.max(1, 1.2 * u); c.stroke();
      c.globalCompositeOperation = 'source-over';
    }
  }
  /* the reader's guess is staked on the near mound first */
  if (guess > 0) pennant(c, 300, 43, Math.max(9 * u, 15), u, f.t, 3);

  /* grass at the reader's feet slides the other way */
  c.fillStyle = 'rgb(7,9,7)';
  for (let i = 0; i < 64; i++) {
    const x = ((hash(i * 1.3 + 9) * 660 - 30 - f.par * 16) % 660 + 660) % 660 - 30, ht = 4 + hash(i + 3) * 9, lean = (hash(i + 5) - 0.5) * 6 + Math.sin(f.t * 1.1 + i) * 0.9;
    poly(c, [x - 1.3, H + 1, x + lean, H + 1 - ht, x + 1.3, H + 1]); c.fill();
  }
  const g = c.createRadialGradient(300, 140, 150, 300, 140, 380); g.addColorStop(0, 'rgba(11,12,10,0)'); g.addColorStop(1, 'rgba(11,12,10,.78)');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.restore();
}

if (cv && svg) live(cv, paint);
