/**
 * VII, charged first. The model's normal as a curve, and the people it is a
 * curve of standing under it on one floor. The middle is a crowd. The two
 * tails are drawn as who they are: someone on a drip, someone in mourning,
 * someone coming off the night shift, a runner.
 */
import { C, DISP, L, TAU, gs, hatch, layer, lw, put, tx } from './pen';
import type { Ctx, Pt, Scene } from './pen';
import { CAST, STAND, figure, walk } from './people';
import type { Pose } from './people';
import { parts } from './because';

const BASE = 560, FY = 850;
const bell = (v: number) => BASE - 320 * gs(v, 500, 190);

function plate(c: Ctx) {
  const INK = C('ink'), ACC = C('acc');
  /* the tails: under the curve, and the strip of floor below each */
  ([[60, 270], [730, 940]] as Pt[]).forEach((r) => {
    const p = new Path2D(); p.moveTo(r[0], BASE); for (let q = r[0]; q <= r[1]; q += 4) p.lineTo(q, bell(q)); p.lineTo(r[1], BASE); p.closePath();
    c.fillStyle = C('acc', 0.9); c.fill(p);
    const band = new Path2D(); band.rect(r[0], BASE, r[1] - r[0], FY - BASE);
    hatch(c, band, [r[0], BASE, r[1], FY], { ang: -0.8, gap: 9, w: 1.4, col: C('acc', 0.5), tone: () => 0.6 });
    c.strokeStyle = ACC; c.lineWidth = 2; c.setLineDash([8, 7]); const e = r[0] < 500 ? r[1] : r[0]; L(c, e, bell(e), e, FY); c.setLineDash([]);
  });
  /* the curve, hatched under its crown */
  const body = new Path2D(); body.moveTo(270, BASE); for (let q = 270; q <= 730; q += 4) body.lineTo(q, bell(q)); body.lineTo(730, BASE); body.closePath();
  hatch(c, body, [270, 240, 730, BASE], { ang: 1.57, gap: 7, a: 0.5, tone: (x, y) => 0.25 + 0.6 * ((BASE - y) / 320) });
  c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); for (let x = 60; x <= 940; x += 4) { if (x === 60) c.moveTo(x, bell(x)); else c.lineTo(x, bell(x)); } c.stroke();
  c.lineWidth = 2; L(c, 60, BASE, 940, BASE);
  /* the floor they all stand on */
  c.lineWidth = 2.5; L(c, 40, FY, 960, FY);
  c.lineWidth = lw(c, 1); c.beginPath(); for (let x = 46; x < 960; x += 14) { c.moveTo(x, FY); c.lineTo(x - 8, FY + 10); } c.stroke();
  /* the crowd in the middle, the far row first */
  for (let i = 0; i < 9; i++) figure(c, 306 + i * 49, FY - 6, 150 + ((i * 37) % 17), STAND, CAST[(i * 3 + 1) % 8], { flip: i % 3 === 1, a: 0.55, detail: false });
  for (let i = 0; i < 8; i++) figure(c, 322 + i * 51, FY, 172 + ((i * 53) % 22), { ...STAND, uaF: 0.02 + 0.05 * (i % 3), faF: 0.14 + 0.2 * (i % 2) }, CAST[(i * 5) % 8], { flip: i % 2 === 1, detail: true });

  /* the sick: a hospital gown, a drip on its stand */
  const sick: Pose = { lean: 0.1, nod: 0.12, thF: 0.06, shF: 0, thB: -0.08, shB: -0.06, uaF: 0.35, faF: 0.9, uaB: -0.05, faB: 0.1 };
  const js = figure(c, 104, FY, 178, sick, { hair: 'short', top: 'gown', tone: 0.1, legs: -1, hairTone: 0.4 }, { detail: true });
  c.strokeStyle = INK; c.lineWidth = 3; L(c, 150, FY, 150, FY - 214); c.lineWidth = 2.5; L(c, 136, FY, 164, FY); L(c, 138, FY - 214, 162, FY - 214);
  const bag = new Path2D(); bag.roundRect(153, FY - 210, 18, 30, 4); put(c, bag, C('sheet'), INK, 1.8); hatch(c, bag, [153, FY - 196, 171, FY - 180], { ang: 0, gap: 3, tone: () => 0.7 });
  c.lineWidth = lw(c, 1.4); c.beginPath(); c.moveTo(162, FY - 180); c.bezierCurveTo(162, FY - 120, js.haF[0] + 24, js.haF[1] + 30, js.haF[0], js.haF[1]); c.stroke();
  /* the grieving: in black, head down, flowers held */
  const grief: Pose = { lean: 0.08, nod: 0.42, thF: 0.03, shF: 0, thB: -0.04, shB: -0.03, uaF: 0.3, faF: 1.25, uaB: 0.2, faB: 1.1 };
  const jg = figure(c, 216, FY, 170, grief, { hair: 'veil', top: 'robe', tone: 0.92, legs: 0.9 }, { detail: true });
  c.strokeStyle = INK; c.lineWidth = lw(c, 1.4);
  for (let i = 0; i < 4; i++) { const a = -1.9 + i * 0.3, x = jg.haF[0] + 22 * Math.cos(a), y = jg.haF[1] + 22 * Math.sin(a); L(c, jg.haF[0], jg.haF[1] + 8, x, y); c.beginPath(); c.arc(x, y, 4.5, 0, TAU); c.fillStyle = C('sheet'); c.fill(); c.stroke(); }
  /* the night shift: cap, work jacket, lunch pail, a late moon */
  const jn = figure(c, 790, FY, 180, { ...walk(0.08, 0.6), uaF: 0.06, faF: 0.12 }, { hair: 'cap', top: 'jacket', tone: 0.6, legs: 0.75, belly: 0.02 }, { detail: true, flip: true });
  const pail = new Path2D(); pail.roundRect(jn.haF[0] - 13, jn.haF[1] + 8, 26, 18, 3); put(c, pail, C('sheet'), INK, 1.8); hatch(c, pail, [jn.haF[0] - 13, jn.haF[1] + 8, jn.haF[0] + 13, jn.haF[1] + 26], { ang: 0.8, gap: 3.5, tone: () => 0.6 });
  c.beginPath(); c.arc(jn.haF[0], jn.haF[1] + 9, 9, Math.PI, 0); c.lineWidth = lw(c, 1.5); c.stroke();
  const moon = new Path2D(); moon.arc(770, 628, 15, 0.5, 0.5 + Math.PI * 1.25); moon.arc(778, 622, 14, 0.5 + Math.PI * 1.1, 0.75, true); moon.closePath(); put(c, moon, C('sheet'), INK, 1.8);
  /* the unusual: a distance runner, whose resting heart is slow */
  figure(c, 892, FY, 176, { ...walk(0.06, 1.35), lean: 0.2 }, { hair: 'pony', top: 'tee', tone: 0.08, legs: -1, sleeve: 0 }, { detail: true });
}

parts.charged = (c: Ctx, s: Scene) => {
  const p5 = s.only(8);
  if (p5 <= 0.01) return;
  c.save(); c.globalAlpha = p5;
  layer(c, 'chg.plate', 'p', [30, 220, 940, 650], plate);
  tx(c, "THE MODEL'S NORMAL", 500, 430, 26, C('ink'), { a: 'center', w: 700 });
  tx(c, 'THE SICK', 60, 892, 22, C('acc'), { w: 700 }); tx(c, 'THE GRIEVING', 150, 924, 22, C('acc'), { w: 700 });
  tx(c, 'THE NIGHT SHIFT', 846, 924, 22, C('acc'), { w: 700, a: 'right' }); tx(c, 'THE UNUSUAL', 940, 892, 22, C('acc'), { w: 700, a: 'right' });
  tx(c, 'CHARGED FIRST', 500, 172, 96, C('ink'), { f: DISP, w: 800, a: 'center' });
  c.restore();
};
