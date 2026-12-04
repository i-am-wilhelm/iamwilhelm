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

const W = 620, H = 760, GY = 716;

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
  const cols = w > 70 ? 2 : 1, rows = Math.max(1, Math.floor((h - 50) / 40));
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const wx = x + (w / (cols + 1)) * (c + 1) - 9, wy = y + 12 + r * 40;
    const lit = (seed + r * 3 + c * 5) % 4 !== 0;
    s += R(wx, wy, 18, 22, lit ? 'win lit' : 'win') + (lit && (seed + r + c) % 2 ? G(C(wx + 9, wy + 12, 4.2, 'i') + P(`M${wx + 2} ${wy + 22}q7 -9 14 0Z`, 'i'), 'nb') : '') + P(`M${wx + 9} ${wy}v22M${wx} ${wy + 11}h18`, 'ln w1');
  }
  /* the door, standing open once the street wakes */
  const dx = x + w / 2 - 8;
  s += R(dx, GY - 32, 16, 32, 'win lit door') + P(`M${dx - 3} ${GY}h22`, 'ln w2');
  /* light from above, for when the street is under water */
  s += G(P(`M${x - 5} ${y}L${x + w / 2} ${n(y - w * 0.36)}L${x + w + 5} ${y}`, 'uw-l'), 'uw');
  return s;
}

export function vessel() {
  /* Aquarius, east to the left as it stands in the sky */
  const fig = SKY.aquarius;
  let aq = '';
  let pts: Pt[] = [];
  if (fig) {
    const k = Math.cos((9 * Math.PI) / 180);
    const X = (ra: number) => 44 + (23.42 - ra) * 15 * k * 13.9, Y = (dec: number) => 139 + (1.6 - dec) * 13.9;
    pts = fig.stars.map((s) => [X(s[0]), Y(s[1])] as Pt);
    let ln = '';
    fig.lines.forEach(([a, b]) => { ln += `M${n(pts[a][0])} ${n(pts[a][1])}L${n(pts[b][0])} ${n(pts[b][1])}`; });
    aq += P(ln, 'ln w1 aq-l', 'stroke-dasharray="1 4"');
    fig.stars.forEach((s, i) => {
      const [x, y] = pts[i], r = 6.2 - s[2] * 1.0;
      aq += C(x, y, r + 3, 'pp nl halo') + C(x, y, r, 'i star');
      if (s[2] < 3.5) aq += P(`M${n(x - r - 6)} ${n(y)}h${n(2 * r + 12)}M${n(x)} ${n(y - r - 6)}v${n(2 * r + 12)}`, 'ln w1');
    });
    const lab = (i: number, s: string, dx: number, dy: number, anchor = 'start') => T(pts[i][0] + dx, pts[i][1] + dy, s, 'star-t', `text-anchor="${anchor}"`);
    aq += lab(1, 'Sadalsuud', 10, -9) + lab(2, 'Sadalmelik', 12, -12) + lab(10, 'Skat', 10, 4) + lab(0, 'Albali', -4, -12, 'end') + lab(6, 'the Water Jar', -4, -52, 'middle');
  }

  /* the bearer is the figure of the sky: the jar stands where the Water Jar is, the head under Sadalmelik, the hand out to Albali.
     He is set by his head, and fades out above the roofs. */
  const BH = 600, u = BH / 7.6, js = BH / 440;
  const garb = { kind: 'robe' as const, top: 'g1', mantle: 'i', hair: 'curls' as const, bare: true, face: true };
  const legs = { l1: [0.1, 0.03] as [number, number], l2: [-0.1, 0.06] as [number, number] };
  const probe = person(0, 0, BH, 1, { lean: 0, ...legs }, garb);
  const bx = 312 - probe.head[0], by = 256 - probe.head[1];
  const neck: Pt = [bx + probe.neck[0], by + probe.neck[1]];
  /* an arm that reaches a point: the angles of the pose, from the shoulder and where the hand should be */
  const UA = 1.32 * u, FA = 1.44 * u;
  const reachTo = (far: boolean, t: Pt, flip = false): [number, number] => {
    const sx = neck[0] + (far ? 0.18 : -0.08) * u, sy = neck[1] + 0.27 * u;
    const dx = t[0] - sx, dy = t[1] - sy, d = Math.min(Math.hypot(dx, dy), UA + FA - 2);
    const phi = Math.atan2(dx, dy), al = Math.acos((UA * UA + d * d - FA * FA) / (2 * UA * d));
    const a = phi + (flip ? al : -al);
    const ex = sx + Math.sin(a) * UA, ey = sy + Math.cos(a) * UA;
    return [a, Math.atan2(t[0] - ex, t[1] - ey) - a];
  };
  const jc: Pt = [neck[0] - 58 * js, neck[1] + 2 * js - 78 * js]; /* the middle of the jar's belly, carried and tipped */
  const carry = person(bx, by, BH, 1, { lean: 0, a1: [3.3, 0.75], a2: pts[0] ? reachTo(true, [pts[0][0] - 60, pts[0][1] + 6], true) : [1.7, 0], ...legs }, garb);
  const carryG = G(G(hydria(), '', `transform="translate(${n(jc[0])} ${n(jc[1])}) rotate(-6) scale(${n(js)}) translate(0 78)"`) + carry.g, 'carry');
  /* tipped back off the shoulder: one hand on the upright handle, the other under the foot */
  const ang = -118, ar = (ang * Math.PI) / 180;
  const at = (lx: number, ly: number): Pt => { const x = lx * js, y = (ly + 78) * js; return [jc[0] + x * Math.cos(ar) - y * Math.sin(ar), jc[1] + x * Math.sin(ar) + y * Math.cos(ar)]; };
  const foot = at(0, 4), grip = at(-54, -124), mouth = at(0, -158);
  const pour = person(bx, by, BH, 1, { lean: 0, nod: -0.12, a1: reachTo(false, grip), a2: reachTo(true, [foot[0] + 4, foot[1] + 10], true), ...legs }, garb);
  /* the water leaves the jar and goes down the sky by the stars of the stream, and comes to ground beyond the houses */
  const st = (o: number) => `M${n(mouth[0] + 4)} ${n(mouth[1] - 6 + o)}C${n(mouth[0] - 40)} ${n(mouth[1] + 16)} 74 ${n(mouth[1] + 60)} ${66 + o} 430S${84 + o} 620 ${78 + o} ${GY + 4}`;
  const stream = P(st(0), 'stream', 'pathLength="1"') + P(st(5), 'stream-l', 'pathLength="1"');
  let spill = '';
  ([[84, 330, -20], [62, 420, 14], [74, 500, -32], [86, 580, 22], [70, 650, -8]] as [number, number, number][]).forEach(([x, y, r]) => { spill += G(R(-11, -7, 22, 14, 'sh') + P('M-7 -2h14M-7 2h9', 'ln w1'), '', `transform="translate(${x} ${y}) rotate(${r})"`); });
  const pourG = G(G(hydria(), '', `transform="translate(${n(jc[0])} ${n(jc[1])}) rotate(${ang}) scale(${n(js)}) translate(0 78)"`) + pour.g, 'pour');
  /* light on him from above, for under the water */
  const lite = G(P(`M${n(neck[0] - 0.5 * u)} ${n(neck[1] + 0.3 * u)}Q${n(neck[0])} ${n(neck[1] - 0.1 * u)} ${n(neck[0] + 0.5 * u)} ${n(neck[1] + 0.34 * u)}`, 'uw-l'), 'uw');
  const mask = `<defs><linearGradient id="ix-vg" gradientUnits="userSpaceOnUse" x1="0" y1="520" x2="0" y2="668"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="ix-vm" maskUnits="userSpaceOnUse" x="-100" y="-100" width="${W + 200}" height="${H + 200}"><rect x="-100" y="-100" width="${W + 200}" height="${H + 200}" fill="url(#ix-vg)"/></mask></defs>`;
  const bearer = G(carryG + pourG + lite, 'bearer', 'mask="url(#ix-vm)"');

  /* the street in front and below: dark until the third card, then its windows lit and its people out */
  let street = '';
  const hs: [number, number, number, string][] = [[2, 50, 92, 'g2'], [102, 70, 106, 'g1'], [178, 58, 84, 'g2'], [242, 78, 128, 'g1'], [326, 58, 90, 'g2'], [390, 84, 116, 'g1'], [480, 60, 86, 'g2'], [546, 70, 132, 'g1']];
  hs.forEach(([x, w, h, tone], i) => { street += house(x, w, h, tone, i + 2); });
  const n1 = person(338, GY + 12, 64, 1, { a1: [1.15, 0.25], a2: [0.1, 0.2], l1: [0.1, 0.03], l2: [-0.1, 0.03] }, { kind: 'dress', top: 'i', hair: 'bun' });
  const n2 = person(378, GY + 12, 68, -1, { a1: [1.1, 0.3], a2: [0.1, 0.2], l1: [0.1, 0.03], l2: [-0.1, 0.03] }, { kind: 'coat', top: 'g3', legs: 'i', hair: 'short' });
  const folk = G(n1.g + n2.g + personFront(150, GY + 10, 56, { top: 'i', legs: 'i', hair: 'long', kind: 'dress' }) + personFront(206, GY + 11, 52, { top: 'g3', legs: 'i', hair: 'cap' }) + personFront(520, GY + 10, 56, { top: 'i', legs: 'i', hair: 'short' }), 'nb');
  const ground = P(`M0 ${GY}H${W}`, 'ln', 'opacity=".55"') + R(0, GY, W, 22, 'h1 nl', 'opacity=".6"');
  /* shafts of light through the water, over everything */
  let shafts = '';
  [[90, 60], [250, 90], [430, 50], [560, 70]].forEach(([x, w]) => { shafts += poly([[x, -40], [x + w, -40], [x + w - 170, H], [x - 190, H]], 'uw-s'); });
  const cap = T(W / 2, H - 14, 'AQUARIUS &#183; THE WATER-BEARER', 'vcap', 'text-anchor="middle"');
  return svg(W, H, mask + bearer + G(aq, 'aq') + stream + G(spill, 'spill') + G(street, 'street') + ground + folk + G(shafts, 'uw') + cap, 'ix-vessel');
}
