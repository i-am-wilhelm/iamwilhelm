/**
 * Chapter IV: the searcher. The house cut in section: a hall at the top, a
 * stair going down through the floor, one motive to a tread, and a figure
 * going down it by the light of a phone. At the bottom, in the mire, the
 * puppet. Under the stair, the drawer every search is filed in.
 */
import { C, G, P, R, T, n, person, poly, svg } from './ink';
import type { Pt } from './ink';

export const STAIR = { W: 760, H: 830, x0: 110, y0: 150, run: 84, rise: 84 };
const { W, H, x0, y0, run, rise } = STAIR;
const NAMES: [string, string][] = [['1 &#183; SAFETY', 'the babysitter, the date'], ['2 &#183; CURIOSITY', 'an ex, an old friend'], ['3 &#183; SUSPICION', "your partner's coworker"], ['4 &#183; JEALOUSY', 'who they text now'], ['5 &#183; LEVERAGE', 'if it ever came to that'], ['6 &#183; FANTASY', 'the puppet version']];

/** The searcher on a tread, in one of two strides, the phone up and its light around the face. */
function walker(stride: 0 | 1) {
  const fx = x0 + run / 2, fy = y0 + rise;
  const p = person(fx, fy, 160, 1, stride
    ? { lean: 0.13, nod: 0.3, l1: [-0.14, 0.1], l2: [0.4, 0.5], a1: [0.72, 1.15], a2: [0.25, 0.3] }
    : { lean: 0.13, nod: 0.3, l1: [0.4, 0.5], l2: [-0.14, 0.1], a1: [0.72, 1.15], a2: [-0.1, 0.3] }, { kind: 'coat', top: 'i', legs: 'i', hair: 'short' });
  const [hx, hy] = p.hand1;
  let rays = '';
  for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2 + 0.2; rays += `M${n(hx + Math.cos(a) * 62)} ${n(hy + Math.sin(a) * 62)}L${n(hx + Math.cos(a) * (70 + (i % 2) * 8))} ${n(hy + Math.sin(a) * (70 + (i % 2) * 8))}`; }
  const light = C(hx - 4, hy, 58, 'glow') + P(rays, 'ln w1');
  const phone = G(R(-4.5, -9, 9, 18, 'i', 'rx="1.6"') + R(-4.5, -9, 2.4, 18, 'sh nl'), '', `transform="translate(${n(hx)} ${n(hy - 2)}) rotate(14)"`);
  return G(light + p.g + phone, 'stride s' + stride);
}

export function stair() {
  const tread = (i: number): Pt => [x0 + run * (i - 1), y0 + rise * i];
  const endX = x0 + run * 6, floorY = y0 + rise * 7;

  /* the ground floor: a hall with its door, a lamp, a chair, a picture, as light as line */
  let hall = P(`M0 22H${W}`, 'ln') + R(10, 44, 42, 106, 'pp') + R(15, 50, 32, 44, 'h1 o') + C(44, 100, 2.2, 'i');
  hall += P('M418 150V62M402 150h32', 'ln w2') + poly([[398, 62], [438, 62], [446, 92], [390, 92]], 'g1');
  hall += P('M470 150v-34q0-10 10-10h64q10 0 10 10v34M462 150v-52q0-8 8-8M562 150v-52q0-8-8-8M470 122h84', 'ln w2') + R(476, 112, 72, 12, 'h2 nl');
  hall += R(604, 52, 58, 44, 'sh') + R(610, 58, 46, 32, 'd1 o') + P('M610 90l14-16 10 8 10-12 12 20Z', 'i');
  hall += R(694, 44, 46, 106, 'pp') + P('M717 44V150M694 97H740', 'ln');

  /* the cut: floor slab, the stair in section, the cellar floor */
  let prof = `M0 ${y0}H${x0}`;
  for (let i = 1; i <= 6; i++) prof += `V${y0 + rise * i}H${x0 + run * i}`;
  prof += `V${floorY}H${W}`;
  const cut = P(prof + `V${H}H0Z`, 'poche') + P(prof, 'ln w3');
  const SX = x0 + run * 3 + 12;
  const slab = R(SX, y0, W - SX, 20, 'i');

  /* the stairwell darkens as it goes down */
  let air = `M${x0 + run * 3 + 12} ${y0 + 20}H${W}V${floorY}H${endX}`;
  for (let i = 6; i >= 3; i--) air += `V${y0 + rise * i}H${x0 + run * (i - 1)}`;
  air += `V${y0 + rise * 2}Z`;
  const dark = `<defs><clipPath id="ix-well"><path d="${air}"/></clipPath></defs>` + G(R(0, 240, W, 160, 'h1 nl') + R(0, 400, W, 150, 'h2 nl') + R(0, 550, W, 200, 'h3 nl'), 'well', 'clip-path="url(#ix-well)"');

  /* the rail, a baluster to each tread */
  const RH = 72;
  let rail = P(`M${x0 - 40} ${y0 - RH}H${x0 - 6}L${x0 + 34} ${y0 + rise - RH}L${x0 + run * 5 + 34} ${y0 + rise * 6 - RH}`, 'ln w3') + P(`M${x0 - 40} ${y0}V${y0 - RH}M${x0 + run * 5 + 34} ${y0 + rise * 6}V${y0 + rise * 6 - RH - 6}`, 'ln w3');
  for (let i = 1; i <= 5; i++) { const t = tread(i); rail += P(`M${t[0] + 34} ${t[1]}V${t[1] - RH}`, 'ln'); }

  /* one motive to a tread, its name set into the cut under it */
  let plates = '';
  NAMES.forEach(([nm, sb], k) => {
    const i = k + 1, t = tread(i), px = Math.max(8, t[0] + run - 184), py = t[1] + 12;
    plates += G(R(px, py, 178, 54, 'plate') + T(px + 12, py + 23, nm, 'nm') + T(px + 12, py + 43, sb, 'sb') + P(`M${px + 20} ${py + 54}V${H - 118}`, 'drop'), 'st st' + i, `style="--i:${k}"`);
  });

  /* the bottom: the mire, and the puppet hung over it */
  const mx = endX, my = floorY - 26;
  const mire = P(`M${mx} ${my}q14 -9 28 0t28 0t28 0t28 0t28 0H${W + 2}V${H}H${mx}Z`, 'i') + P(`M${mx + 14} ${my + 16}q10 -5 20 0t20 0M${mx + 80} ${my + 30}q10 -5 20 0t20 0`, 'cl') + T((mx + W) / 2, my + 62, 'THE MIRE', 'mire-t', 'text-anchor="middle"');
  const pp = person(690, floorY - 6, 168, -1, { lean: -0.04, nod: 0.5, a1: [0.5, 0.9], a2: [0.9, 0.5], l1: [0.12, 0.2], l2: [-0.1, 0.16] }, { kind: 'dress', top: 'gr', legs: 'sk', hair: 'long', hairCls: 'r' });
  const bar: Pt = [690, 470];
  const strings = [pp.hand1, pp.hand2, [pp.head[0], pp.head[1] - 14] as Pt, [pp.foot1[0], floorY - 70] as Pt].map((q, k) => `M${n(bar[0] + [-34, 34, 0, -18][k])} ${bar[1]}L${n(q[0])} ${n(q[1])}`).join('');
  const puppet = G(P(`M${bar[0]} ${y0 + 20}V${bar[1] - 8}`, 'ln') + P(strings, 'ln w1') + R(bar[0] - 40, bar[1] - 4, 80, 7, 'i', 'rx="2"') + R(bar[0] - 4, bar[1] - 22, 7, 44, 'i', 'rx="2"') + pp.g, 'puppet');

  /* the drawer under the stair: every search, filed under your own name */
  const fy = H - 118;
  let file = R(26, fy + 6, 448, 100, 'h4 nl') + R(18, fy, 448, 100, 'sh') + R(18, fy, 448, 22, 'gf');
  for (let i = 0; i < 6; i++) file += R(34 + i * 72, fy - 9, 44, 12, 'sh', 'rx="2"');
  file += T(38, fy + 54, 'YOUR SEARCHES', 'mf1') + T(38, fy + 80, 'filed under your own name', 'mf2') + T(446, fy + 70, 'ON FILE', 'mf3', `text-anchor="end" transform="rotate(-8 446 ${fy + 70})"`) + R(318, fy + 38, 136, 44, 'rl', `transform="rotate(-8 446 ${fy + 70})"`);
  const myfile = G(file, 'myfile');

  const walk = G(walker(0) + walker(1), 'walker');
  return svg(W, H, hall + dark + rail + walk + cut + slab + plates + mire + puppet + myfile, 'ix-stair');
}
