/**
 * Chapter VIII: John 8. Seven robed men, eldest to youngest, each with a
 * stone, and behind them the one they brought, standing. As the reader
 * scrolls, each man in turn lets his stone fall, turns and walks off, the
 * eldest first. In the foreground a hand comes out of the wide sleeve of a
 * robe and writes in the dust. At the end the stones lie where they fell,
 * the prints lead off, and she is still standing there.
 */
import { C, E, G, P, R, T, curve, n, person, rng, svg } from './ink';
import type { Garb, Pose, Pt } from './ink';

const W = 760;
type Man = { x: number; gy: number; drop: number };
const MEN: Man[] = [];

const stoneD = (seed: number, s: number) => {
  const r = rng(seed); const pts: Pt[] = [];
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, rad = s * (0.8 + r() * 0.36); pts.push([Math.cos(a) * rad * 1.2, Math.sin(a) * rad * 0.86]); }
  return 'M' + pts.map((p) => n(p[0]) + ' ' + n(p[1])).join('L') + 'Z';
};

/**
 * The writing hand, drawn pointing along +x with its back to the reader:
 * the forefinger out to its tip at (150, -14), three fingers curled under,
 * the thumb laid along the side, and behind the wrist the bell of a sleeve.
 */
function writer() {
  let s = '';
  /* the sleeve: a wide bell in the cloth of the robes, its mouth dark, folds running back up the arm */
  s += P('M-4 -46C-90 -66 -220 -84 -420 -90L-420 138C-270 124 -110 88 -4 46Z', 'g2');
  s += P('M-60 -30C-160 -44 -280 -52 -416 -54M-50 26C-150 56 -270 84 -416 96M-70 -4C-170 -2 -290 6 -416 18', 'ln w1') + P('M-22 -49C-8 -30 -8 30 -22 49M-34 -52C-20 -30 -20 30 -34 53', 'ln w2');
  s += E(-4, 0, 13, 46, 'i') + P('M-4 -46A13 46 0 0 1 -4 46', 'fold-p');
  /* the wrist coming out of it */
  s += P('M-6 -24C6 -27 16 -27 26 -27L26 27C16 28 6 27 -6 24Z', 'sk');
  /* thumb, laid along the forefinger side */
  s += P('M22 -26C30 -44 54 -52 80 -44C90 -40 88 -29 78 -29C64 -30 50 -28 40 -24Z', 'sk') + P('M72 -42q8 3 8 10', 'ln w1');
  /* the three curled fingers, little finger first, each folded back at the knuckle */
  s += P('M50 14C60 12 76 13 82 18C87 23 85 30 78 31L52 31Z', 'sk');
  s += P('M56 0C68 -2 86 0 92 5C97 10 95 18 88 19L56 19Z', 'sk');
  s += P('M60 -12C74 -14 92 -12 99 -6C104 0 101 7 94 8L60 8Z', 'sk');
  /* the back of the hand, with the tendons and the row of knuckles */
  s += P('M22 -27C36 -31 52 -32 66 -30C74 -24 76 -8 72 4C68 16 62 26 52 30C40 31 30 29 22 27Z', 'sk');
  s += P('M34 -14C46 -15 56 -15 64 -13M34 0C46 0 56 0 66 2M34 13C44 14 52 15 60 17', 'ln w1') + P('M66 -24q4 4 1 9M69 -8q4 4 1 9M66 8q3 4 0 8', 'ln w1');
  /* the forefinger: two knuckles, the pad, the nail */
  s += P('M62 -31C76 -33 92 -31 102 -29C112 -29 122 -26 130 -24C140 -23 150 -20 151 -14C151 -8 144 -6 136 -7C126 -8 114 -8 102 -8C90 -8 76 -8 64 -9Z', 'sk');
  s += P('M101 -28q3 5 0 9M128 -23q3 4 0 8', 'ln w1') + P('M139 -21C146 -20 150 -17 150 -13', 'ln w1');
  return s;
}

export function stones(phone = false) {
  const H = phone ? 596 : 830, GY = phone ? 410 : 596;
  type Age = { h: number; pose: Pose; garb: Garb; staff?: boolean };
  const robe = (g: Garb): Garb => ({ kind: 'robe', bare: true, face: true, ...g });
  /* eldest to youngest: the back straightens, the beard shortens and darkens, the stone is held higher */
  const ages: Age[] = [
    { h: 236, staff: true, pose: { lean: 0.3, nod: 0.3, a1: [0.12, 0.45], a2: [0.5, 0.8], l1: [0.12, 0.1], l2: [-0.1, 0.05] }, garb: robe({ top: 'g2', mantle: 'i', hair: 'cloth', hairCls: 'sk', beard: 1.2, beardCls: 'sk', old: true, girth: 0.95 }) },
    { h: 250, pose: { lean: 0.2, nod: 0.2, a1: [0.35, 1.5], a2: [0.5, 1.3], l1: [0.06, 0.03], l2: [-0.08, 0.03] }, garb: robe({ top: 'i', mantle: 'g3', hair: 'short', hairCls: 'sk', beard: 0.95, beardCls: 'sk', old: true, girth: 1.3 }) },
    { h: 268, pose: { lean: 0.1, nod: 0.14, a1: [0.08, 0.25], a2: [0.6, 1.9], l1: [0.04, 0.02], l2: [-0.05, 0.02] }, garb: robe({ top: 'g1', mantle: 'g2', hair: 'cloth', hairCls: 'i', beard: 0.75, beardCls: 'g2', old: true, girth: 0.88 }) },
    { h: 256, pose: { lean: 0.12, nod: 0.1, a1: [0.3, 1.9], a2: [-0.15, 0.3], l1: [0.2, 0.03], l2: [-0.2, 0.03] }, garb: robe({ top: 'g3', mantle: 'i', hair: 'short', beard: 0.6, girth: 1.16 }) },
    { h: 272, pose: { lean: 0.05, nod: 0.08, a1: [0.6, 2.1], a2: [0.2, 0.6], l1: [0.08, 0.03], l2: [-0.1, 0.03] }, garb: robe({ top: 'i', mantle: 'g1', hair: 'cloth', hairCls: 'g2', beard: 0.42 }) },
    { h: 264, pose: { lean: 0, nod: 0.04, a1: [1.3, 1.6], a2: [0.9, 0.3], l1: [0.25, 0.05], l2: [-0.25, 0.1] }, garb: robe({ top: 'g2', mantle: 'g3', hair: 'curls', beard: 0.24, girth: 1.05 }) },
    { h: 268, pose: { lean: -0.04, nod: 0, a1: [2.5, 0.7], a2: [0.6, 0.4], l1: [0.28, 0.06], l2: [-0.24, 0.08] }, garb: robe({ top: 'g1', mantle: 'i', hair: 'short' }) },
  ];
  MEN.length = 0;
  let men = '', rocks = '', tracks = '', shades = '';
  const order = [2, 4, 6, 1, 3, 5, 0]; /* the back row first, so the front row overlaps it */
  const built: string[] = [];
  ages.forEach((a, i) => {
    const x = i ? 58 + i * 84 : 40, gy = GY + (i % 2 ? 14 : -8);
    const hold = person(x, gy, a.h, 1, a.pose, a.garb);
    /* going: the back turned, the head down, the weight on the front foot and the back heel lifting */
    const away = person(x, gy, a.h, -1, { lean: (a.pose.lean ?? 0) * 0.6 + 0.1, nod: 0.45, a1: [0.1, 0.12], a2: a.staff ? [0.7, 0.9] : [-0.08, 0.15], l1: [0.17, 0.05], l2: [-0.13, 0.36] }, a.garb);
    const stick = (p: Pt, d: number) => P(`M${n(p[0] + d * 3)} ${n(p[1] - 62)}L${n(p[0] + d * 9)} ${n(gy + 3)}`, 'ln staff') + C(p[0] + d * 3, p[1] - 64, 4, 'i');
    built[i] = G(E(x + 8, gy + 3, a.h * 0.2, 6, 'h3 nl') + G(hold.g + (a.staff ? stick(hold.hand2, 1) : ''), 'hold') + G(away.g + (a.staff ? stick(away.hand2, -1) : ''), 'away'), 'man', `data-i="${i}"`);
    const [sx, sy] = hold.hand1;
    const drop = gy + 2 - (sy - 2) + (i % 3) * 4;
    rocks += G(G(P(stoneD(i * 7 + 3, 15), 'g3') + P('M-6 -3l5 -3l6 2', 'ln w1'), 'stone', `data-i="${i}"`), '', `transform="translate(${n(sx + 4)} ${n(sy - 2)})"`);
    shades += E(sx + 22, sy - 2 + drop + 9, 22, 4.5, 'h3 nl shade', `data-i="${i}"`);
    MEN[i] = { x, gy, drop };
    /* the prints he leaves, going off the way he came */
    let tr = '';
    for (let k = 0; k < 5; k++) tr += E(x - 26 - k * 30, gy + 9 + (k % 2) * 8 + (i % 2) * 3, 7.5, 2.6, 'i', `opacity="${n(0.34 - k * 0.055)}" transform="rotate(-8 ${n(x - 26 - k * 30)} ${gy + 9})"`);
    tracks += G(tr, 'trk', `data-i="${i}"`);
  });
  order.forEach((i) => { men += built[i]; });

  /* the one who stays: further back, small, her head bowed, her hands together */
  const wx = 344, wy = GY - 40;
  const she = person(wx, wy, 176, 1, { lean: 0.04, nod: 0.3, a1: [0.05, 0.9], a2: [0.12, 0.85], l1: [0.03, 0.02], l2: [-0.04, 0.02] }, { kind: 'robe', top: 'sh', mantle: 'g1', hair: 'cloth', hairCls: 'g2', bare: true, face: true, girth: 0.9 });
  const woman = G(E(wx + 6, wy + 2, 40, 5, 'h3 nl') + she.g, 'she');

  /* the ground they stand on */
  let ground = P(`M20 ${GY + 16}H740`, 'ln', 'opacity=".5"') + R(20, GY + 16, 720, 26, 'h1 nl', 'opacity=".7"') + tracks;
  ground += G(T(70, GY - 300, 'eldest', 'age', 'text-anchor="middle"') + P(`M70 ${GY - 292}v16`, 'ln w1') + T(58 + 6 * 84, GY - 346, 'youngest', 'age', 'text-anchor="middle"'), 'ages');

  /* what the hand writes: scratches in the dust, and the dust itself */
  const fx = phone ? 330 : 436, fy = phone ? GY + 136 : 766;
  const r = rng(12);
  let dust = E(fx - 150, fy + 6, 250, 30, 'd1 nl');
  let scr = '';
  for (let i = 0; i < 15; i++) { const x = fx - 330 + i * 22, y = fy + 2 + (r() - 0.5) * 6; scr += `M${n(x)} ${n(y)}q${n(4 + r() * 6)} ${n(-8 - r() * 10)} ${n(9 + r() * 4)} ${n(-1 + r() * 3)}t${n(7 + r() * 4)} ${n(-2 + r() * 5)}`; }
  dust += P(scr, 'ln w2') + P(`M${fx - 20} ${fy + 3}q10 -4 20 -2`, 'ln w2') + T(fx - 170, fy + (phone ? 40 : 52), 'written in the dirt', 'dirt-t', 'text-anchor="middle"');
  for (let i = 0; i < 9; i++) dust += C(fx - 380 + r() * 420, fy + 14 + r() * 22, 1 + r() * 2, 'i');
  /* the hand is set down so the tip of the forefinger is in the last scratch */
  const hand = G(writer(), '', `transform="translate(${fx + 4} ${fy - 2}) rotate(152) scale(${phone ? 0.8 : 0.84} ${phone ? -0.8 : -0.84}) translate(-150 14)"`);

  const ty = phone ? 70 : 138;
  const acc = G(T(380, ty, 'THE ACCUSER', 'acc-t', `text-anchor="middle" transform="rotate(-4 380 ${ty - 18})"`) + T(380, ty + (phone ? 30 : 40), 'Revelation 12:10', 'acc-s', 'text-anchor="middle"'), 'acc');
  const known = G(T(380, phone ? 76 : 124, 'GET KNOWN BEFORE', '', 'text-anchor="middle"') + T(380, phone ? 128 : 198, 'YOU GET SEARCHED.', '', 'text-anchor="middle"'), 'known');
  return svg(W, H, acc + known + ground + woman + men + shades + rocks + G(dust + hand, 'writer'), 'ix-stones' + (phone ? ' ph' : ''));
}

const c01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
/** Set the scene for a progress `p` through the bumper: 0 all seven holding, 1 all gone and seven stones on the ground. */
export function dropStones(root: Element | null, p: number) {
  if (!root) return;
  root.querySelectorAll<SVGGElement>('.man').forEach((m) => {
    const i = +(m.getAttribute('data-i') || 0), M = MEN[i];
    if (!M) return;
    const q = c01((p * 8.4 - i) / 2.4);
    const turn = c01((q - 0.2) / 0.16), w = c01((q - 0.34) / 0.66);
    const hold = m.querySelector<SVGGElement>('.hold'), away = m.querySelector<SVGGElement>('.away');
    if (hold) hold.style.opacity = String(1 - turn);
    if (away) { away.style.opacity = String(turn * (1 - c01((w - 0.5) / 0.5))); away.style.transform = `translate(${(-w * (M.x + 120)).toFixed(1)}px,${(-Math.abs(Math.sin(w * 16)) * 2).toFixed(1)}px)`; }
    (m.firstElementChild as SVGElement).style.opacity = String(1 - w);
    const t = root.querySelector<SVGGElement>(`.trk[data-i="${i}"]`); if (t) t.style.opacity = String(w);
  });
  const ag = root.querySelector<SVGGElement>('.ages'); if (ag) ag.style.opacity = String(1 - c01((p - 0.72) / 0.2));
  root.querySelectorAll<SVGGElement>('.stone').forEach((s) => {
    const i = +(s.getAttribute('data-i') || 0), M = MEN[i];
    if (!M) return;
    const f = c01(((p * 8.4 - i) / 2.4) / 0.22);
    s.style.transform = `translate(${(f * 10).toFixed(1)}px,${(f * f * M.drop).toFixed(1)}px) rotate(${(f * 80).toFixed(0)}deg)`;
    const sh = root.querySelector<SVGElement>(`.shade[data-i="${i}"]`); if (sh) sh.style.opacity = String(f * f);
  });
}
