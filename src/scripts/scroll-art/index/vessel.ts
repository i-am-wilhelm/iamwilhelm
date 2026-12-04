/**
 * Chapter IX: the water-bearer. A robed figure carries a hydria on the
 * shoulder (three handles, a meander round the shoulder of the jar). At the
 * second card Aquarius comes out above in ink, from its real stars, the Water
 * Jar of the sky standing over the jar on the shoulder. At the third the
 * street behind lights its windows and the neighbours come to their doors.
 * At the fourth the jar is tipped and the water comes out: the one place on
 * the page with colour in it.
 */
import { SKY } from '../constellation';
import { C, G, P, R, T, curve, n, person, personFront, poly, svg } from './ink';
import type { Pt } from './ink';

const W = 620, H = 760, GY = 694;

/** A hydria, upright, its foot at (0, 0): about 100 wide and 156 tall. */
function hydria() {
  const half: Pt[] = [[22, -156], [25, -150], [15, -142], [13, -128], [20, -112], [42, -100], [50, -84], [47, -62], [36, -38], [20, -16], [15, -8], [24, -3], [24, 0]];
  const pts: Pt[] = [...half.map((p) => [-p[0], p[1]] as Pt), ...half.slice().reverse()];
  const body = curve(pts, true, 0.5);
  let s = '';
  /* the two side handles, seen end on, and the upright one at the back, lip to shoulder */
  s += P('M44 -92C68 -100 70 -76 49 -74', 'ln hdl') + P('M-44 -92C-68 -100 -70 -76 -49 -74', 'ln hdl');
  s += P('M-21 -152C-58 -150 -62 -112 -40 -100', 'ln hdl');
  s += P(body, 'i');
  /* the reserved band on the shoulder, and the meander in it */
  let key = '';
  for (let x = -41; x < 34; x += 12) key += `M${x} -78V-92H${x + 10}V-82H${x + 4}V-87H${x + 7}`;
  s += P('M-44 -96H44Q49 -86 49 -73H-49Q-49 -86 -44 -96Z', 'sh nl') + P(key, 'ln w1') + P('M-12 -128H12M-13 -134H13', 'fold-p') + P('M-30 -42q30 10 60 0M-21 -22q21 8 42 0', 'fold-p');
  /* tongues under the lip, and the light down one side */
  s += P('M30 -58Q41 -74 38 -66', 'fold-p') + P('M-25 -153H25', 'ln w2');
  return s;
}

function house(x: number, w: number, h: number, tone: string, seed: number) {
  const y = GY - h;
  let s = R(x, y, w, h, tone) + poly([[x - 5, y], [x + w / 2, y - w * 0.36], [x + w + 5, y]], 'i');
  s += R(x + w * 0.7, y - w * 0.36, 9, w * 0.2, 'i');
  const cols = w > 70 ? 2 : 1, rows = Math.max(1, Math.floor((h - 62) / 46));
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const wx = x + (w / (cols + 1)) * (c + 1) - 9, wy = y + 16 + r * 46;
    const lit = (seed + r * 3 + c * 5) % 4 !== 0;
    s += R(wx, wy, 18, 24, lit ? 'win lit' : 'win') + (lit && (seed + r + c) % 2 ? G(C(wx + 9, wy + 13, 4.4, 'i') + P(`M${wx + 2} ${wy + 24}q7 -9 14 0Z`, 'i'), 'nb') : '') + P(`M${wx + 9} ${wy}v24M${wx} ${wy + 12}h18`, 'ln w1');
  }
  /* the door, standing open once the street wakes */
  const dx = x + w / 2 - 9;
  s += R(dx, GY - 38, 18, 38, 'win lit door') + P(`M${dx - 3} ${GY}h24`, 'ln w2');
  return s;
}

export function vessel() {
  /* Aquarius, east to the left as it stands in the sky */
  const fig = SKY.aquarius;
  let aq = '';
  if (fig) {
    const k = Math.cos((9 * Math.PI) / 180);
    const X = (ra: number) => 44 + (23.42 - ra) * 15 * k * 13.9, Y = (dec: number) => 44 + (1.6 - dec) * 13.9;
    const pts = fig.stars.map((s) => [X(s[0]), Y(s[1])] as Pt);
    let ln = '';
    fig.lines.forEach(([a, b]) => { ln += `M${n(pts[a][0])} ${n(pts[a][1])}L${n(pts[b][0])} ${n(pts[b][1])}`; });
    aq += P(ln, 'ln w1', 'stroke-dasharray="1 4"');
    fig.stars.forEach((s, i) => {
      const [x, y] = pts[i], r = 6.2 - s[2] * 1.0;
      aq += C(x, y, r + 3, 'pp nl') + C(x, y, r, 'i');
      if (s[2] < 3.5) aq += P(`M${n(x - r - 6)} ${n(y)}h${n(2 * r + 12)}M${n(x)} ${n(y - r - 6)}v${n(2 * r + 12)}`, 'ln w1');
    });
    const lab = (i: number, s: string, dx: number, dy: number, anchor = 'start') => T(pts[i][0] + dx, pts[i][1] + dy, s, 'star-t', `text-anchor="${anchor}"`);
    aq += lab(1, 'Sadalsuud', 10, -8) + lab(2, 'Sadalmelik', 10, -9) + lab(10, 'Skat', 10, 4) + lab(0, 'Albali', -10, -8, 'end') + lab(5, 'the Water Jar', -12, -12, 'end');
  }

  /* the street behind, dark until the third card */
  let street = '';
  const hs: [number, number, number, string][] = [[14, 62, 150, 'g1'], [80, 84, 196, 'g2'], [168, 58, 132, 'g1'], [404, 66, 176, 'g2'], [474, 86, 142, 'g1'], [564, 50, 204, 'g2']];
  hs.forEach(([x, w, h, tone], i) => { street += house(x, w, h, tone, i + 2); });
  /* two neighbours meeting in the road, and one at a door */
  const n1 = person(452, GY + 4, 92, 1, { a1: [1.15, 0.25], a2: [0.1, 0.2], l1: [0.1, 0.03], l2: [-0.1, 0.03] }, { kind: 'dress', top: 'i', hair: 'bun', bare: false });
  const n2 = person(506, GY + 4, 98, -1, { a1: [1.1, 0.3], a2: [0.1, 0.2], l1: [0.1, 0.03], l2: [-0.1, 0.03] }, { kind: 'coat', top: 'g3', legs: 'i', hair: 'short' });
  const folk = G(n1.g + n2.g + personFront(122, GY + 2, 78, { top: 'i', legs: 'i', hair: 'long', kind: 'dress' }) + personFront(48, GY + 2, 70, { top: 'g3', legs: 'i', hair: 'cap' }), 'nb');

  /* the bearer, carrying, and then pouring */
  const garb = { kind: 'robe' as const, top: 'g1', mantle: 'i', hair: 'curls' as const, bare: true };
  const carry = person(292, GY, 440, 1, { lean: 0.02, a1: [3.3, 0.75], a2: [0.12, 0.25], l1: [0.16, 0.04], l2: [-0.16, 0.12] }, garb);
  const jx = carry.neck[0] - 58, jy = carry.neck[1] + 2;
  const carryG = G(G(hydria(), '', `transform="translate(${n(jx)} ${n(jy)}) rotate(-6)"`) + carry.g, 'carry');
  const pour = person(292, GY, 440, 1, { lean: 0.13, nod: 0.25, a1: [0.95, 0.85], a2: [1.15, 0.8], l1: [0.26, 0.1], l2: [-0.2, 0.06] }, garb);
  /* the tipped jar, held by its belly; and its mouth, where the water leaves it */
  const ang = 112, ar = (ang * Math.PI) / 180;
  const px = (pour.hand1[0] + pour.hand2[0]) / 2 - 70 * Math.sin(ar) + 4, py = (pour.hand1[1] + pour.hand2[1]) / 2 + 70 * Math.cos(ar) + 4;
  const mx = px + 156 * Math.sin(ar), my = py - 156 * Math.cos(ar);
  const stream = P(`M${n(mx - 6)} ${n(my - 8)}C${n(mx + 52)} ${n(my + 20)} ${n(mx + 70)} ${n(my + 180)} ${n(mx + 62)} ${H + 20}`, 'stream', 'pathLength="1"') + P(`M${n(mx + 4)} ${n(my)}C${n(mx + 46)} ${n(my + 30)} ${n(mx + 60)} ${n(my + 180)} ${n(mx + 55)} ${H + 20}`, 'stream-l', 'pathLength="1"');
  /* what it held, coming out with the water */
  let spill = '';
  ([[30, 60, -20], [58, 150, 14], [50, 250, -32], [70, 330, 22]] as [number, number, number][]).forEach(([dx, dy, r]) => { spill += G(R(-11, -7, 22, 14, 'sh') + P('M-7 -2h14M-7 2h9', 'ln w1'), '', `transform="translate(${n(mx + dx)} ${n(my + dy)}) rotate(${r})"`); });
  const pourG = G(pour.g + G(hydria(), '', `transform="translate(${n(px)} ${n(py)}) rotate(${ang})"`) + stream + G(spill, 'spill'), 'pour');

  const ground = P(`M0 ${GY + 4}H${W}`, 'ln', 'opacity=".55"') + R(0, GY + 4, W, 20, 'h1 nl', 'opacity=".6"');
  const shadow = `<ellipse class="h3 nl" cx="300" cy="${GY + 6}" rx="92" ry="9"/>`;
  const cap = T(W / 2, H - 18, 'AQUARIUS &#183; THE WATER-BEARER', 'vcap', 'text-anchor="middle"');
  return svg(W, H, G(aq, 'aq') + G(street + folk, 'street') + ground + shadow + carryG + pourG + cap, 'ix-vessel');
}
