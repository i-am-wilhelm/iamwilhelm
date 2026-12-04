/**
 * The heart, front view, as an anatomical plate: the right atrium and its
 * auricle, the vena cava, the aorta arching over with its three branches,
 * the pulmonary trunk crossing in front of it, the left auricle, and the
 * two ventricles with the coronary vessels in their grooves. Drawn in a
 * space 400 wide and 486 high; the caller places and scales it.
 */
import { C, ball, bbox, hatch, lw, mix, put, ramp, samp, spl, stipple, tube } from './pen';
import type { Ctx, Pt } from './pen';

export const HEART: [number, number] = [400, 486];
/** Where the plate's lead lines touch, in the heart's own space. */
export const PARTS: Record<string, Pt> = {
  aorta: [236, 62], cava: [74, 60], trunk: [250, 150], ratrium: [62, 170], rvent: [170, 330], lvent: [320, 330], lad: [280, 300], auricle: [330, 176], apex: [290, 462],
};

const V: Pt[] = [[88, 208], [62, 262], [70, 330], [124, 392], [204, 436], [278, 458], [318, 440], [340, 372], [348, 296], [336, 232], [306, 190], [250, 170], [190, 172], [136, 184]];
const RA: Pt[] = [[136, 186], [92, 214], [52, 208], [32, 168], [40, 124], [70, 104], [108, 104], [130, 122], [150, 150], [156, 176]];
const AUR: Pt[] = [[98, 122], [128, 112], [158, 122], [176, 146], [172, 172], [152, 184], [128, 178], [110, 160], [96, 142]];
const LAU: Pt[] = [[296, 150], [322, 138], [352, 150], [362, 172], [350, 192], [322, 196], [300, 186], [290, 168]];
const LAD: Pt[] = [[300, 190], [286, 250], [276, 320], [282, 390], [296, 448]];
const RCA: Pt[] = [[160, 184], [126, 198], [98, 226], [82, 268], [86, 318]];

function vessel(c: Ctx, pts: Pt[], w0: number, w1: number) { tube(c, pts, w0, w1, { fill: C('sheet'), wd: 1.3, rings: 0, per: 6 }); }

export function heart(c: Ctx) {
  c.save(); c.translate(0, 14);
  const sheet = C('sheet');
  /* the great vessels, back to front */
  tube(c, [[176, 176], [166, 118], [176, 70], [212, 44], [258, 48], [286, 80], [292, 132]], 56, 46, { fill: sheet, wd: 2.4, rings: 5.5 });
  tube(c, [[192, 54], [184, 22], [174, -8]], 24, 20, { fill: sheet, wd: 2.2, rings: 5 });
  tube(c, [[226, 40], [228, 12], [228, -8]], 17, 15, { fill: sheet, wd: 2.2, rings: 5 });
  tube(c, [[258, 46], [268, 18], [280, -8]], 19, 16, { fill: sheet, wd: 2.2, rings: 5 });
  /* the cut ends of the branches: an ellipse each */
  [[174, -8, 10, -0.25], [228, -8, 7.5, 0], [280, -8, 8, 0.3]].forEach((e) => { c.beginPath(); c.ellipse(e[0], e[1], e[2], e[2] * 0.36, e[3], 0, Math.PI * 2); c.fillStyle = mix('sheet', 'ink', 0.75); c.fill(); c.strokeStyle = C('ink'); c.lineWidth = lw(c, 1.6); c.stroke(); });
  tube(c, [[80, 126], [76, 70], [72, 6]], 46, 40, { fill: sheet, wd: 2.4, rings: 5.5 });
  c.beginPath(); c.ellipse(72, 6, 20, 7, -0.05, 0, Math.PI * 2); c.fillStyle = mix('sheet', 'ink', 0.75); c.fill(); c.strokeStyle = C('ink'); c.lineWidth = lw(c, 1.6); c.stroke();
  tube(c, [[350, 160], [392, 150]], 17, 14, { fill: sheet, wd: 2, rings: 5 });
  tube(c, [[352, 182], [394, 188]], 15, 12, { fill: sheet, wd: 2, rings: 5 });
  tube(c, [[262, 106], [300, 88], [346, 90], [384, 98]], 40, 26, { fill: sheet, wd: 2.4, rings: 5.5 });
  tube(c, [[236, 190], [244, 142], [264, 102]], 58, 50, { fill: sheet, wd: 2.4, rings: 5.5 });

  /* the left auricle, peeping round the trunk */
  const lau = spl(LAU);
  put(c, lau, sheet, C('ink'), 2.2);
  hatch(c, lau, bbox(LAU), { ang: 0.5, gap: 5, tone: ball(322, 166, 40, 0.15, 1), bow: 0.5 });

  /* the right atrium */
  const ra = spl(RA);
  put(c, ra, sheet, C('ink'), 2.4);
  hatch(c, ra, bbox(RA), { ang: -1.0, gap: 5.5, tone: ball(84, 150, 70, 0.05, 0.95), bow: -0.5 });

  /* the ventricles */
  const v = spl(V);
  put(c, v, sheet, null);
  const round = ball(190, 300, 175, -0.12, 1.02), left = ramp(280, 300, 350, 320, 0, 0.5);
  hatch(c, v, bbox(V), { ang: -0.38, gap: 6.2, w: 1.15, bow: 0.55, tone: (x, y) => Math.min(1, round(x, y) + left(x, y)) });
  hatch(c, v, bbox(V), { ang: 0.95, gap: 6.5, w: 1, bow: -0.3, a: 0.7, tone: (x, y) => (Math.min(1, round(x, y) + left(x, y)) - 0.62) * 2.2 });
  /* fat in the grooves: a pale stippled band */
  c.save(); c.clip(v);
  [samp(LAD, 6), samp(RCA, 6)].forEach((g, k) => {
    c.strokeStyle = sheet; c.lineWidth = k ? 20 : 22; c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); g.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke();
  });
  c.restore();
  const groove = samp(LAD, 3).concat(samp(RCA, 3));
  stipple(c, v, [60, 176, 348, 460], 900, { r: 0.9, a: 0.55, seed: 4, tone: (x, y) => { let m = 1e9; for (const p of groove) { const d = Math.hypot(x - p[0], y - p[1]); if (d < m) m = d; } return m < 11 ? 0.6 : 0; } });
  put(c, v, null, C('ink'), 2.8);

  /* coronary vessels: the anterior descending with its diagonals, the right coronary with its marginal */
  vessel(c, [[290, 236], [322, 290], [334, 344]], 5, 2);
  vessel(c, [[280, 300], [308, 356], [318, 400]], 4.5, 1.8);
  vessel(c, [[284, 270], [252, 300], [236, 336]], 4, 1.6);
  vessel(c, [[278, 340], [248, 372], [238, 404]], 3.6, 1.4);
  vessel(c, [[118, 206], [150, 250], [172, 304]], 4.5, 1.8);
  vessel(c, [[92, 250], [140, 302], [180, 358]], 4.5, 1.6);
  vessel(c, [[86, 318], [130, 372], [196, 418], [252, 444]], 5.5, 2);
  vessel(c, LAD, 9.5, 3);
  vessel(c, RCA, 9.5, 5.5);
  /* the great cardiac vein beside the descending artery, as a darker line */
  c.strokeStyle = C('ink', 0.75); c.lineWidth = lw(c, 2.2);
  c.stroke(spl([[310, 196], [296, 252], [287, 320], [292, 388]], false));

  /* the right auricle, a crenated flap over the root of the aorta */
  const aur = spl(AUR);
  put(c, aur, sheet, C('ink'), 2.4);
  hatch(c, aur, bbox(AUR), { ang: 0.2, gap: 4.6, tone: ball(134, 146, 44, 0.1, 1), bow: 0.6 });
  c.strokeStyle = C('ink', 0.8); c.lineWidth = lw(c, 1.2); c.beginPath();
  for (let i = 0; i < 6; i++) { const x = 112 + i * 9.5, y = 164 + Math.sin(i * 1.3) * 5 + i * 2.4; c.moveTo(x, y); c.quadraticCurveTo(x + 2, y - 12, x + 8, y - 20); }
  c.stroke();

  /* where the trunk leaves the right ventricle, and the pericardium's cut edge on the great vessels */
  c.strokeStyle = C('ink', 0.7); c.lineWidth = lw(c, 1.2);
  c.stroke(spl([[150, 92], [176, 82], [204, 66]], false)); c.stroke(spl([[56, 82], [76, 88], [98, 84]], false)); c.stroke(spl([[236, 122], [258, 128], [276, 120]], false));
  c.restore();
}
