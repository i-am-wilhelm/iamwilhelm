/**
 * Chapter VIII: John 8. Seven robed men, eldest to youngest, each with a
 * stone. As the reader scrolls, each in turn lets his stone fall, turns and
 * walks off, the eldest first. In the foreground a hand writes in the dust.
 * The stones stay where they fell.
 */
import { C, E, G, P, R, T, curve, joint, n, person, poly, rng, svg } from './ink';
import type { Garb, Pose, Pt } from './ink';

const W = 760, H = 830, GY = 596;
type Man = { x: number; gy: number; drop: number };
const MEN: Man[] = [];

const stoneD = (seed: number, s: number) => {
  const r = rng(seed); const pts: Pt[] = [];
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, rad = s * (0.8 + r() * 0.36); pts.push([Math.cos(a) * rad * 1.2, Math.sin(a) * rad * 0.86]); }
  return 'M' + pts.map((p) => n(p[0]) + ' ' + n(p[1])).join('L') + 'Z';
};

export function stones() {
  /* eldest to youngest: the back bends less, the beard shortens and darkens, the stone is held higher */
  const ages: { h: number; lean: number; nod: number; arm: [number, number]; garb: Garb; staff?: boolean }[] = [
    { h: 246, lean: 0.27, nod: 0.2, arm: [0.2, 0.95], staff: true, garb: { kind: 'robe', top: 'g2', mantle: 'i', hair: 'cloth', hairCls: 'g1', beard: 1.15, beardCls: 'sk', bare: true } },
    { h: 254, lean: 0.2, nod: 0.16, arm: [0.2, 1.35], garb: { kind: 'robe', top: 'i', mantle: 'g3', hair: 'short', hairCls: 'sk', beard: 0.95, beardCls: 'sk', bare: true } },
    { h: 262, lean: 0.14, nod: 0.12, arm: [0.22, 1.6], garb: { kind: 'robe', top: 'g1', mantle: 'g2', hair: 'cloth', hairCls: 'i', beard: 0.75, beardCls: 'g2', bare: true } },
    { h: 268, lean: 0.1, nod: 0.1, arm: [0.3, 1.85], garb: { kind: 'robe', top: 'g3', mantle: 'i', hair: 'short', beard: 0.6, bare: true } },
    { h: 270, lean: 0.07, nod: 0.08, arm: [0.5, 2.0], garb: { kind: 'robe', top: 'i', mantle: 'g1', hair: 'cloth', hairCls: 'g2', beard: 0.42, bare: true } },
    { h: 272, lean: 0.05, nod: 0.05, arm: [1.2, 1.7], garb: { kind: 'robe', top: 'g2', mantle: 'g3', hair: 'curls', beard: 0.24, bare: true } },
    { h: 268, lean: 0.03, nod: 0.02, arm: [2.3, 0.9], garb: { kind: 'robe', top: 'g1', mantle: 'i', hair: 'short', bare: true } },
  ];
  MEN.length = 0;
  let men = '', rocks = '', shade = '';
  const order = [0, 2, 4, 6, 1, 3, 5]; /* the back row first, so the front row overlaps it */
  const built: string[] = [], rk: string[] = [];
  ages.forEach((a, i) => {
    const x = 58 + i * 84, gy = GY + (i % 2 ? 14 : -8);
    const hold = person(x, gy, a.h, 1, { lean: a.lean, nod: a.nod + 0.12, a1: a.arm, a2: a.staff ? [0.5, 0.7] : [-0.1, 0.2], l1: [0.05, 0.03], l2: [-0.07, 0.03] } as Pose, a.garb);
    const away = person(x, gy, a.h, -1, { lean: a.lean + 0.05, nod: a.nod + 0.3, a1: [0.22, 0.15], a2: [-0.25, 0.2], l1: [0.3, 0.08], l2: [-0.28, 0.24] } as Pose, a.garb);
    const staff = a.staff ? P(`M${n(hold.hand2[0] + 2)} ${n(hold.hand2[1] - 40)}L${n(hold.hand2[0] + 6)} ${n(gy + 2)}`, 'ln w3') : '';
    const staff2 = a.staff ? P(`M${n(away.hand2[0] - 2)} ${n(away.hand2[1] - 46)}L${n(away.hand2[0] - 8)} ${n(gy + 2)}`, 'ln w3') : '';
    built[i] = G(E(x + 8, gy + 3, a.h * 0.2, 6, 'h3 nl') + G(staff + hold.g, 'hold') + G(staff2 + away.g, 'away'), 'man', `data-i="${i}"`);
    const [sx, sy] = hold.hand1;
    rk[i] = G(G(P(stoneD(i * 7 + 3, 15), 'g3') + P('M-6 -3l5 -3l6 2', 'ln w1'), 'stone', `data-i="${i}"`), '', `transform="translate(${n(sx + 4)} ${n(sy - 2)})"`);
    MEN[i] = { x, gy, drop: gy + 2 - (sy - 2) + (i % 3) * 4 };
    /* the prints he leaves, going off the way he came */
    let tr = '';
    for (let k = 0; k < 5; k++) tr += E(x - 26 - k * 30, gy + 9 + (k % 2) * 8 + (i % 2) * 3, 7.5, 2.6, 'i', `opacity="${n(0.34 - k * 0.055)}" transform="rotate(-8 ${n(x - 26 - k * 30)} ${gy + 9})"`);
    shade += G(tr, 'trk', `data-i="${i}"`);
  });
  order.forEach((i) => { men += built[i]; });
  rk.forEach((s) => { rocks += s; });

  /* the ground they stand on */
  let ground = P(`M20 ${GY + 16}H740`, 'ln', 'opacity=".5"') + R(20, GY + 16, 720, 26, 'h1 nl', 'opacity=".7"');
  ground += shade; const ages2 = T(70, GY - 300, 'eldest', 'age', 'text-anchor="middle"') + P(`M70 ${GY - 292}v16`, 'ln w1') + T(58 + 6 * 84, GY - 346, 'youngest', 'age', 'text-anchor="middle"');
  ground += G(ages2, 'ages');

  /* the hand that writes: a wide sleeve from the right, the forefinger down in the dust */
  const fx = 436, fy = 766;
  const sk = (d: string) => P(d, 'sk');
  let hand = poly([[fx + 150, fy - 138], [fx + 206, fy - 60], [fx + 350, fy - 84], [fx + 350, fy - 236]], 'i') + P(`M${fx + 172} ${fy - 122}L${fx + 344} ${fy - 198}M${fx + 190} ${fy - 96}L${fx + 344} ${fy - 142}`, 'fold-p');
  hand += poly([[fx + 140, fy - 128], [fx + 152, fy - 142], [fx + 212, fy - 62], [fx + 196, fy - 52]], 'g2');
  hand += sk(curve([[fx + 62, fy - 66], [fx + 102, fy - 100], [fx + 150, fy - 122], [fx + 190, fy - 70], [fx + 152, fy - 34], [fx + 112, fy - 22], [fx + 80, fy - 34]], true, 0.8));
  for (let j = 2; j >= 0; j--) hand += joint([fx + 84 + j * 15, fy - 48 + j * 7], [fx + 86 + j * 14, fy - 20 + j * 6], [fx + 70 + j * 13, fy - 12 + j * 6], 16, 13, 'sk');
  hand += joint([fx + 136, fy - 44], [fx + 108, fy - 16], [fx + 86, fy - 6], 17, 13, 'sk');
  hand += joint([fx + 70, fy - 56], [fx + 34, fy - 28], [fx + 5, fy - 4], 17, 13, 'sk');
  hand += P(`M${fx + 1} ${fy - 9}q5 -5 10 -1`, 'ln w1') + P(`M${fx + 96} ${fy - 86}q10 8 12 20M${fx + 116} ${fy - 96}q10 8 12 20`, 'ln w1');
  /* what it writes: scratches in the dust, and the dust itself */
  const r = rng(12);
  let dust = E(fx - 150, fy + 6, 250, 30, 'd1 nl');
  let scr = '';
  for (let i = 0; i < 15; i++) { const x = fx - 330 + i * 22, y = fy + 2 + (r() - 0.5) * 6; scr += `M${n(x)} ${n(y)}q${n(4 + r() * 6)} ${n(-8 - r() * 10)} ${n(9 + r() * 4)} ${n(-1 + r() * 3)}t${n(7 + r() * 4)} ${n(-2 + r() * 5)}`; }
  dust += P(scr, 'ln w2') + P(`M${fx - 20} ${fy + 3}q10 -4 20 -2`, 'ln w2') + T(fx - 170, fy + 52, 'written in the dirt', 'dirt-t', 'text-anchor="middle"');
  for (let i = 0; i < 9; i++) dust += C(fx - 380 + r() * 420, fy + 14 + r() * 22, 1 + r() * 2, 'i');

  const acc = G(T(380, 138, 'THE ACCUSER', 'acc-t', 'text-anchor="middle" transform="rotate(-4 380 120)"') + T(380, 178, 'Revelation 12:10', 'acc-s', 'text-anchor="middle"'), 'acc');
  const known = G(T(380, 124, 'GET KNOWN BEFORE', '', 'text-anchor="middle"') + T(380, 198, 'YOU GET SEARCHED.', '', 'text-anchor="middle"'), 'known');
  return svg(W, H, acc + known + ground + men + rocks + G(dust + hand, 'writer'), 'ix-stones');
}

const c01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
/** Set the scene for a progress `p` through the bumper: 0 all seven holding, 1 all gone and seven stones on the ground. */
export function dropStones(root: Element | null, p: number) {
  if (!root) return;
  const men = root.querySelectorAll<SVGGElement>('.man'), rocks = root.querySelectorAll<SVGGElement>('.stone');
  men.forEach((m) => {
    const i = +(m.getAttribute('data-i') || 0), M = MEN[i];
    if (!M) return;
    const q = c01((p * 8.4 - i) / 2.4);
    const turn = c01((q - 0.2) / 0.16), w = c01((q - 0.34) / 0.66);
    const hold = m.querySelector<SVGGElement>('.hold'), away = m.querySelector<SVGGElement>('.away');
    if (hold) hold.style.opacity = String(1 - turn);
    if (away) { away.style.opacity = String(turn * (1 - c01((w - 0.5) / 0.5))); away.style.transform = `translate(${(-w * (M.x + 120)).toFixed(1)}px,${(-Math.abs(Math.sin(w * 16)) * 3).toFixed(1)}px)`; }
    (m.firstElementChild as SVGElement).style.opacity = String(1 - w);
    const t = root.querySelector<SVGGElement>(`.trk[data-i="${i}"]`); if (t) t.style.opacity = String(w);
  });
  const ag = root.querySelector<SVGGElement>('.ages'); if (ag) ag.style.opacity = String(1 - c01((p - 0.72) / 0.2));
  rocks.forEach((s) => {
    const i = +(s.getAttribute('data-i') || 0), M = MEN[i];
    if (!M) return;
    const f = c01(((p * 8.4 - i) / 2.4) / 0.22);
    s.style.transform = `translate(${(f * 10).toFixed(1)}px,${(f * f * M.drop).toFixed(1)}px) rotate(${(f * 80).toFixed(0)}deg)`;
  });
}
