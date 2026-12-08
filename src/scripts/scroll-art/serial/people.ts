/**
 * People, in one engraved manner for the whole page: seen from the side,
 * with posture, clothes, hair and shoes. A figure is a pose (the angle of
 * each limb from the hanging vertical, forward positive) and a look (what
 * they wear and how they are built). `F` is the limb nearer the viewer,
 * `B` the far one.
 */
import { C, TAU, bbox, gs, hatch, lw, mix, put, ramp, spl, tf, tube } from './pen';
import type { Ctx, Pt } from './pen';

export type Pose = { lean?: number; nod?: number; thF: number; shF: number; thB: number; shB: number; uaF: number; faF: number; uaB: number; faB: number; hipH?: number; ftF?: number; ftB?: number };
export type Look = {
  hair?: 'short' | 'bun' | 'long' | 'bald' | 'cap' | 'hat' | 'curly' | 'veil' | 'pony' | 'none';
  hairTone?: number; top?: 'jacket' | 'coat' | 'dress' | 'gown' | 'robe' | 'tee'; tone?: number; legs?: number; belly?: number; kid?: boolean; beard?: boolean; shoe?: number; sleeve?: number;
};
export type Joints = { hip: Pt; sh: Pt; head: Pt; hh: number; knF: Pt; anF: Pt; knB: Pt; anB: Pt; elF: Pt; haF: Pt; elB: Pt; haB: Pt; chest: Pt };
/** `mono` draws the whole figure in one colour: a silhouette, a radar return. */
export type FigOpt = { flip?: boolean; a?: number; detail?: boolean; dots?: boolean; mono?: string };

export const HEADP: Pt[] = [[0, -0.5], [0.2, -0.46], [0.34, -0.32], [0.4, -0.14], [0.385, -0.04], [0.44, 0.04], [0.52, 0.13], [0.5, 0.17], [0.41, 0.19], [0.43, 0.25], [0.39, 0.285], [0.42, 0.33], [0.37, 0.385], [0.38, 0.45], [0.3, 0.52], [0.14, 0.5], [0, 0.38], [-0.08, 0.2], [-0.34, 0.12], [-0.44, -0.1], [-0.4, -0.3], [-0.24, -0.45]];
const HAIR: Record<string, Pt[]> = {
  short: [[0.3, -0.36], [0.2, -0.5], [0, -0.56], [-0.26, -0.51], [-0.45, -0.32], [-0.49, -0.08], [-0.41, 0.14], [-0.3, 0.18], [-0.2, 0.02], [-0.12, -0.12], [0, -0.22], [0.18, -0.3]],
  long: [[0.3, -0.36], [0.2, -0.5], [0, -0.57], [-0.28, -0.51], [-0.48, -0.3], [-0.55, 0], [-0.57, 0.4], [-0.5, 0.78], [-0.3, 0.82], [-0.22, 0.5], [-0.2, 0.2], [-0.12, -0.1], [0.02, -0.22], [0.2, -0.3]],
  bald: [[-0.2, -0.2], [-0.44, -0.14], [-0.43, 0.1], [-0.3, 0.17], [-0.18, 0.04]],
  curly: [[0.34, -0.3], [0.3, -0.52], [0.06, -0.66], [-0.3, -0.6], [-0.54, -0.36], [-0.58, -0.04], [-0.46, 0.2], [-0.3, 0.22], [-0.2, 0.04], [-0.12, -0.12], [0, -0.2], [0.2, -0.26]],
  veil: [[0.32, -0.3], [0.22, -0.52], [0, -0.6], [-0.3, -0.54], [-0.5, -0.3], [-0.58, 0.1], [-0.66, 0.7], [-0.72, 1.3], [-0.1, 1.2], [0.1, 0.62], [-0.06, 0.3], [-0.1, -0.06], [0.06, -0.2], [0.24, -0.24]],
};

/** One stride of an ordinary walk. `ph` runs 0 to 1 from the near heel striking. */
export function walk(ph: number, amp = 1): Pose {
  const leg = (p: number) => {
    p -= Math.floor(p);
    const th = (0.04 + 0.38 * Math.cos(TAU * p)) * amp;
    const kn = 0.06 + 0.3 * gs(p, 0.13, 0.09) + 1.08 * (gs(p, 0.72, 0.11) + gs(p, -0.28, 0.11)) * amp;
    return [th, th - kn];
  };
  const a = leg(ph), b = leg(ph + 0.5), sw = Math.cos(TAU * ph) * amp;
  return { lean: 0.05 * amp, thF: a[0], shF: a[1], thB: b[0], shB: b[1], uaF: -0.38 * sw, faF: -0.38 * sw + 0.3 + 0.12 * sw, uaB: 0.38 * sw, faB: 0.38 * sw + 0.3 - 0.12 * sw };
}
export const STAND: Pose = { lean: 0, thF: 0.03, shF: 0, thB: -0.04, shB: -0.03, uaF: 0.02, faF: 0.14, uaB: -0.05, faB: 0.08 };
export const SIT: Pose = { lean: -0.1, thF: 1.5, shF: 0.04, thB: 1.44, shB: 0.1, uaF: 0.2, faF: 1.15, uaB: 0.12, faB: 1.05, hipH: 0.3 };

function end(p: Pt, a: number, len: number): Pt { return [p[0] + Math.sin(a) * len, p[1] + Math.cos(a) * len]; }

/** Where the joints fall, in the figure's own space: the ground under the hip is the origin, facing right. */
function skeleton(h: number, P: Pose, kid: boolean) {
  const TH = h * (kid ? 0.215 : 0.245), SH = TH, AN = h * 0.04, T = h * (kid ? 0.3 : 0.29), UA = h * 0.165, FA = h * 0.145;
  const reach = (th: number, sh: number) => Math.cos(th) * TH + Math.cos(sh) * SH + AN;
  const hipH = P.hipH != null ? P.hipH * h : Math.max(reach(P.thF, P.shF), reach(P.thB, P.shB));
  const hip: Pt = [0, -hipH], lean = P.lean || 0, U: Pt = [Math.sin(lean), -Math.cos(lean)], F: Pt = [Math.cos(lean), Math.sin(lean)];
  const at = (f: number, u: number): Pt => [hip[0] + F[0] * f * h + U[0] * u * h, hip[1] + F[1] * f * h + U[1] * u * h];
  const sh = at(0, T / h), hh = h * (kid ? 0.175 : 0.135);
  const head = at(0.022, T / h + 0.036 + (hh / h) * 0.5);
  const knF = end(hip, P.thF, TH), anF = end(knF, P.shF, SH), knB = end(hip, P.thB, TH), anB = end(knB, P.shB, SH);
  const elF = end(sh, P.uaF, UA), haF = end(elF, P.faF, FA), elB = end(sh, P.uaB, UA), haB = end(elB, P.faB, FA);
  return { hip, sh, head, hh, knF, anF, knB, anB, elF, haF, elB, haB, chest: at(0.03, 0.2), at, lean };
}

/** The joints of a figure in the picture's own space, for a drawing that needs to touch them. */
export function joints(x: number, y: number, h: number, P: Pose, look: Look = {}, flip = false): Joints {
  const s = skeleton(h, P, !!look.kid), f = flip ? -1 : 1, m = (p: Pt): Pt => [x + p[0] * f, y + p[1]];
  return { hip: m(s.hip), sh: m(s.sh), head: m(s.head), hh: s.hh, knF: m(s.knF), anF: m(s.anF), knB: m(s.knB), anB: m(s.anB), elF: m(s.elF), haF: m(s.haF), elB: m(s.elB), haB: m(s.haB), chest: m(s.chest) };
}

function shoe(c: Ctx, an: Pt, h: number, ang: number, fill: string, wd: number, INK: string) {
  const pts: Pt[] = [[-0.026, -0.028], [-0.032, 0.012], [-0.03, 0.04], [0.088, 0.04], [0.097, 0.022], [0.07, 0.004], [0.032, -0.012], [0.02, -0.03]];
  put(c, spl(tf(pts, an[0], an[1], h, ang), true, 0.7), fill, INK, wd);
}

/** Draw a person standing on the ground at (x, y), `h` tall. Returns the joints in the picture's space. */
export function figure(c: Ctx, x: number, y: number, h: number, P: Pose, look: Look = {}, o: FigOpt = {}): Joints {
  const s = skeleton(h, P, !!look.kid), wd = Math.max(1.3, h * 0.0085), detail = o.detail ?? h >= 120;
  const tone = look.tone ?? 0.55, legs = look.legs ?? 0.8, top = look.top || 'jacket', hair = look.hair || 'short';
  const INK = o.mono || C('ink'), M = o.mono;
  const skin = M || C('sheet'), cloth = M || mix('sheet', 'ink', tone), far = M || mix('sheet', 'ink', Math.min(1, tone + 0.12)), dark = M || mix('sheet', 'ink', 0.88);
  const legFill = M || (legs < 0 ? skin : mix('sheet', 'ink', legs)), sleeve = M || (look.sleeve != null ? mix('sheet', 'ink', look.sleeve) : cloth);
  c.save(); c.translate(x, y); if (o.flip) c.scale(-1, 1);
  if (o.a != null) c.globalAlpha *= o.a;
  const rings = detail ? 4.5 : 0;
  const ftAng = (th: number, shn: number, own?: number) => own ?? Math.max(-0.5, Math.min(0.6, -shn * 0.8 - (th < -0.2 ? 0.25 : 0)));

  /* far arm, far leg */
  tube(c, [s.sh, s.elB, s.haB], h * 0.05, h * 0.03, { fill: look.sleeve != null ? sleeve : far, wd, rings: 0, per: 5, col: INK });
  c.beginPath(); c.ellipse(s.haB[0], s.haB[1], h * 0.02, h * 0.028, -P.faB, 0, TAU); c.fillStyle = skin; c.fill(); c.strokeStyle = INK; c.lineWidth = lw(c, wd); c.stroke();
  tube(c, [s.hip, s.knB, s.anB], h * 0.085, h * 0.04, { fill: M || (legs < 0 ? skin : mix('sheet', 'ink', Math.min(1, legs + 0.1))), wd, rings: 0, per: 5, col: INK });
  shoe(c, s.anB, h, ftAng(P.thB, P.shB, P.ftB), dark, wd, INK);
  /* near leg */
  tube(c, [[s.hip[0] + h * 0.005, s.hip[1]], s.knF, s.anF], h * 0.092, h * 0.042, { fill: legFill, wd, rings: legs > 0.6 || legs < 0 ? 0 : rings, a: 0.5, per: 5, col: INK });
  shoe(c, s.anF, h, ftAng(P.thF, P.shF, P.ftF), dark, wd, INK);

  /* neck */
  const hc = s.head, hr = s.lean * 0.5 + (P.nod || 0), hpt = (p: Pt) => tf([p], hc[0], hc[1], s.hh, hr)[0];
  put(c, spl([hpt([-0.2, 0.18]), hpt([0.14, 0.44]), s.at(0.04, 0.3), s.at(-0.04, 0.31)], true, 0.5), skin, INK, wd);

  /* the garment over the trunk */
  const b = look.belly || 0, kid = look.kid ? 0.9 : 1;
  let body: Pt[] = [[0.036, 0.305], [0.078 * kid, 0.215], [0.07 * kid + b, 0.09]];
  if (top === 'coat') body = body.concat([[0.076 + b * 0.6, -0.05], [0.09, -0.25], [-0.1, -0.25], [-0.092, -0.05]]);
  else if (top === 'dress') body = body.concat([[0.08 + b * 0.5, -0.05], [0.125, -0.33], [-0.125, -0.33], [-0.098, -0.05]]);
  else if (top === 'gown') body = body.concat([[0.08 + b * 0.5, -0.05], [0.1, -0.24], [-0.1, -0.24], [-0.09, -0.05]]);
  else if (top === 'robe') body = body.concat([[0.085 + b * 0.5, -0.05], [0.12, -0.47], [-0.13, -0.47], [-0.1, -0.05]]);
  else body = body.concat([[0.07 + b * 0.7, -0.04], [-0.074, -0.04]]);
  body = body.concat([[-0.09 * kid, 0.03], [-0.058 * kid, 0.13], [-0.084 * kid, 0.245], [-0.042, 0.315]]);
  const bp = body.map((p) => s.at(p[0], p[1])), bpath = spl(bp, true, 0.72);
  put(c, bpath, cloth, INK, wd);
  if (detail) {
    const bb = bbox(bp), f0 = s.at(-0.09, 0.1), f1 = s.at(0.09, 0.05);
    if (tone < 0.6) hatch(c, bpath, bb, { ang: 1.15 + s.lean, gap: Math.max(3, h * 0.022), w: 0.9, tone: ramp(f0[0], f0[1], f1[0], f1[1], 0.05, 1), a: 0.7 });
    else { c.save(); c.clip(bpath); c.strokeStyle = mix('sheet', 'ink', Math.max(0, tone - 0.5), 0.8); c.lineWidth = lw(c, h * 0.012); const a0 = s.at(-0.062, 0.26), a1 = s.at(-0.04, 0.12), a2 = s.at(-0.072, 0); c.stroke(spl([a0, a1, a2], false)); c.restore(); }
    /* the lapel and the front edge */
    c.strokeStyle = C('ink', 0.7); c.lineWidth = lw(c, wd * 0.7);
    if (top === 'coat' || top === 'jacket') c.stroke(spl([s.at(0.03, 0.3), s.at(0.05, 0.2), s.at(0.055, 0.06), s.at(top === 'coat' ? 0.07 : 0.055, top === 'coat' ? -0.24 : -0.03)], false));
    if (top === 'dress' || top === 'gown') c.stroke(spl([s.at(-0.06, 0.12), s.at(0.07, 0.1)], false));
  }

  /* the head: skull and face in profile, then the hair */
  const hp = tf(HEADP, hc[0], hc[1], s.hh, hr);
  put(c, spl(hp, true, 0.8), skin, INK, wd);
  if (s.hh > 15) {
    c.strokeStyle = INK; c.lineWidth = lw(c, Math.max(1, wd * 0.7)); c.beginPath();
    let a = hpt([0.2, -0.07]), d = hpt([0.31, -0.075]); c.moveTo(a[0], a[1]); c.lineTo(d[0], d[1]);
    a = hpt([0.17, -0.15]); d = hpt([0.33, -0.17]); c.moveTo(a[0], a[1]); c.lineTo(d[0], d[1]);
    a = hpt([0.39, 0.285]); d = hpt([0.27, 0.3]); c.moveTo(a[0], a[1]); c.lineTo(d[0], d[1]);
    a = hpt([-0.02, 0.06]); c.moveTo(a[0] + s.hh * 0.06, a[1] - s.hh * 0.03); c.arc(a[0], a[1], s.hh * 0.07, -0.5, 4.2);
    c.stroke();
    if (detail) hatch(c, spl(hp, true, 0.8), bbox(hp), { ang: 1.2, gap: Math.max(2.5, s.hh * 0.09), w: 0.8, a: 0.6, tone: (px, py) => { const q = hpt([0.2, 0.42]); return 0.9 - Math.hypot(px - q[0], py - q[1]) / (s.hh * 0.34); } });
  }
  const ht = look.hairTone ?? 0.9, hfill = M || mix('sheet', 'ink', ht);
  if (look.beard) put(c, spl(tf([[0.42, 0.2], [0.44, 0.34], [0.4, 0.5], [0.24, 0.6], [0.06, 0.5], [-0.04, 0.3], [0.1, 0.3], [0.26, 0.26]], hc[0], hc[1], s.hh, hr), true, 0.8), hfill, INK, wd * 0.7);
  if (hair === 'cap' || hair === 'hat') {
    const crown = hair === 'cap' ? [[0.34, -0.3], [0.26, -0.5], [0, -0.58], [-0.3, -0.52], [-0.47, -0.3], [-0.42, -0.2], [0, -0.26]] : [[0.36, -0.3], [0.3, -0.62], [-0.34, -0.68], [-0.46, -0.3]];
    put(c, spl(tf(HAIR.bald, hc[0], hc[1], s.hh, hr), true, 0.8), hfill, null);
    put(c, spl(tf(crown, hc[0], hc[1], s.hh, hr), true, 0.6), dark, INK, wd);
    const br = hair === 'cap' ? [[0.3, -0.31], [0.66, -0.24], [0.66, -0.19], [0.3, -0.22]] : [[0.66, -0.26], [0.66, -0.2], [-0.7, -0.22], [-0.7, -0.28]];
    put(c, spl(tf(br, hc[0], hc[1], s.hh, hr), true, 0.4), dark, INK, wd);
  } else if (hair !== 'none') {
    const key = hair === 'bun' || hair === 'pony' ? 'short' : hair;
    put(c, spl(tf(HAIR[key], hc[0], hc[1], s.hh, hr), true, hair === 'curly' ? 1.2 : 0.85), hair === 'veil' ? dark : hfill, INK, wd * 0.8);
    if (hair === 'bun') { const q = hpt([-0.52, -0.2]); c.beginPath(); c.arc(q[0], q[1], s.hh * 0.17, 0, TAU); c.fillStyle = hfill; c.fill(); c.strokeStyle = INK; c.lineWidth = lw(c, wd * 0.8); c.stroke(); }
    if (hair === 'pony') tube(c, [hpt([-0.44, -0.16]), hpt([-0.66, 0.1]), hpt([-0.6, 0.52])], s.hh * 0.2, s.hh * 0.06, { fill: hfill, wd: wd * 0.8, rings: 0 });
  }

  /* near arm over everything */
  tube(c, [s.sh, s.elF, s.haF], h * 0.056, h * 0.034, { fill: sleeve, wd, rings: tone < 0.6 && look.sleeve == null ? rings : 0, a: 0.5, per: 5, col: INK });
  c.beginPath(); c.ellipse(s.haF[0], s.haF[1], h * 0.021, h * 0.03, -P.faF, 0, TAU); c.fillStyle = skin; c.fill(); c.strokeStyle = INK; c.lineWidth = lw(c, wd); c.stroke();

  /* Marey's marks: a point on each joint */
  if (o.dots) {
    c.fillStyle = C('acc');
    [s.sh, s.elF, s.haF, s.hip, s.knF, s.anF].forEach((p) => { c.beginPath(); c.arc(p[0], p[1], Math.max(2.2, h * 0.016), 0, TAU); c.fill(); });
  }
  c.restore();
  return joints(x, y, h, P, look, !!o.flip);
}

/** A cast of ordinary people, so a street or a queue is not one person repeated. */
export const CAST: Look[] = [
  { hair: 'short', top: 'jacket', tone: 0.75, legs: 0.85 },
  { hair: 'bun', top: 'coat', tone: 0.25, legs: -1 },
  { hair: 'cap', top: 'jacket', tone: 0.35, legs: 0.7, belly: 0.03 },
  { hair: 'long', top: 'dress', tone: 0.6, legs: -1 },
  { hair: 'bald', top: 'coat', tone: 0.85, legs: 0.9, belly: 0.02, hairTone: 0.3 },
  { hair: 'curly', top: 'tee', tone: 0.12, legs: 0.6 },
  { hair: 'pony', top: 'jacket', tone: 0.5, legs: 0.3 },
  { hair: 'hat', top: 'coat', tone: 0.7, legs: 0.85, beard: true },
];
