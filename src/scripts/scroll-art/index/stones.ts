/**
 * Chapter VIII: the amnesty. Seven robed citizens of Athens, eldest to
 * youngest, each with a voting pebble, under the name of the Furies. As the
 * reader scrolls, each man in turn lets his pebble fall, turns and walks
 * off, the eldest first. In the foreground stands the block the oath is cut
 * into: I will not recall wrongs. At the end the pebbles lie where they
 * fell, the prints lead off, and the oath is still standing there.
 */
import { C, E, G, P, R, T, n, person, rng, svg } from './ink';
import type { Garb, Pose, Pt } from './ink';

const W = 760;
type Man = { x: number; gy: number; drop: number };
const MEN: Man[] = [];

const stoneD = (seed: number, s: number) => {
  const r = rng(seed); const pts: Pt[] = [];
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, rad = s * (0.8 + r() * 0.36); pts.push([Math.cos(a) * rad * 1.2, Math.sin(a) * rad * 0.86]); }
  return 'M' + pts.map((p) => n(p[0]) + ' ' + n(p[1])).join('L') + 'Z';
};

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

  /* the ground they stand on */
  let ground = P(`M20 ${GY + 16}H740`, 'ln', 'opacity=".5"') + R(20, GY + 16, 720, 26, 'h1 nl', 'opacity=".7"') + tracks;
  ground += G(T(70, GY - 300, 'Athens', 'age', 'text-anchor="middle"') + T(58 + 6 * 84, GY - 346, '403 BC', 'age', 'text-anchor="middle"'), 'ages');

  /* the oath, cut into a block that stands in front of them */
  const oy = phone ? GY + 78 : 690;
  const oath = G(
    P(`M150 ${oy}L176 ${oy - 16}H636L610 ${oy}Z`, 'g1') + P(`M610 ${oy}L636 ${oy - 16}V${oy + 88}L610 ${oy + 104}Z`, 'g2') + R(150, oy, 460, 104, 'sh')
    + E(380, oy + 110, 250, 7, 'h3 nl')
    + T(380, oy + 48, '&#924;&#919; &#924;&#925;&#919;&#931;&#921;&#922;&#913;&#922;&#917;&#921;&#925;', 'oath-g', 'text-anchor="middle"')
    + T(380, oy + 82, 'm&#275; mn&#275;sikakein &#183; I will not recall wrongs', 'oath-t', 'text-anchor="middle"'), 'oath');

  const ty = phone ? 70 : 138;
  const acc = G(T(380, ty, 'THE FURIES', 'acc-t', `text-anchor="middle" transform="rotate(-4 380 ${ty - 18})"`) + T(380, ty + (phone ? 30 : 40), 'Erinyes &#183; they forget nothing', 'acc-s', 'text-anchor="middle"'), 'acc');
  const known = G(T(380, phone ? 76 : 124, 'GET KNOWN BEFORE', '', 'text-anchor="middle"') + T(380, phone ? 128 : 198, 'YOU GET SEARCHED.', '', 'text-anchor="middle"'), 'known');
  return svg(W, H, acc + known + ground + men + shades + rocks + oath, 'ix-stones' + (phone ? ' ph' : ''));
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
