/**
 * Chapter III: the curtain and what stands behind it. The curtain is cloth
 * on a rod, black until the scroll shows it was sheer; behind it the
 * machinery already built, one machine to each line of the timeline. At
 * 2024 the stage becomes the street seen through a pair of camera glasses.
 */
import { C, E, G, P, R, T, n, person, personFront, poly, rng, sheet, svg } from './ink';
import type { Pt } from './ink';

const W = 760, H = 440, FLOOR = 396;

function machinery() {
  const r = rng(5);
  let g = P(`M0 ${FLOOR}H${W}`, 'ln w2');
  const tag = (x: number, s: string, red = false) => T(x, FLOOR + 30, s, red ? 't tr yr' : 't yr', 'text-anchor="middle"');
  const lamp = (x: number, y: number) => C(x, y, 4, 'lamp');

  /* 2015: the server rack, its door swung open, one unit out and the records on the floor */
  let m1 = R(22, FLOOR - 2, 190, 9, 'h3 nl') + R(26, 66, 124, 330, 'pp') + R(22, 58, 132, 10, 'i');
  for (let i = 0; i < 9; i++) {
    const y = 76 + i * 35, out = i === 4;
    const ox = out ? 20 : 0;
    if (out) m1 += R(34, y, 108, 29, 'i');
    m1 += R(34 + ox, y + (out ? 4 : 0), 108, 29, 'sh') + R(40 + ox, y + 6 + (out ? 4 : 0), 52, 17, 'hh o') + C(108 + ox, y + 14 + (out ? 4 : 0), 2.4, 'i') + C(118 + ox, y + 14 + (out ? 4 : 0), 2.4, 'i') + C(128 + ox, y + 14 + (out ? 4 : 0), 2.4, i % 3 ? 'i' : 'sh');
  }
  m1 += poly([[150, 66], [196, 84], [196, 404], [150, 396]], 'gf') + poly([[156, 80], [190, 93], [190, 392], [156, 386]], 'h2 nl') + P('M186 236v24', 'ln w3');
  m1 += sheet(160, 352, 46, 34, { rot: -24, seed: 3, shadow: 3, bars: 1 }) + sheet(196, 366, 46, 32, { rot: 12, seed: 4, shadow: 3, bars: 2 }) + sheet(150, 300, 40, 30, { rot: 38, seed: 5, shadow: 3 });
  m1 += lamp(88, 63) + tag(88, '2015');
  g += G(m1, 'mach m-1');

  /* 2020: the patent pinned up, and the console it describes, a face on the screen that answers */
  let m2 = sheet(262, 76, 74, 96, { seed: 9, shadow: 4, lines: 4 }) + C(299, 140, 13, 'ln') + P('M290 147q9-12 18 0', 'ln') + C(299, 136, 4, 'ln') + C(299, 80, 3.4, 'r');
  m2 += R(236, FLOOR - 2, 136, 9, 'h3 nl') + R(232, 318, 136, 9, 'i') + P(`M242 327V${FLOOR}M358 327V${FLOOR}`, 'ln w3');
  m2 += R(246, 208, 108, 86, 'i', 'rx="5"') + R(252, 214, 96, 68, 'sh') + R(252, 214, 96, 68, 'd1 nl');
  m2 += P('M263 282q0-22 16-23q16 1 16 23Z', 'i') + C(279, 244, 9.5, 'i') + P('M304 226h36a4 4 0 0 1 4 4v18a4 4 0 0 1-4 4h-24l-9 7v-7h-3a4 4 0 0 1-4-4v-18a4 4 0 0 1 4-4Z', 'pp') + P('M308 235h28M308 242h20', 'ln w1');
  m2 += R(292, 294, 16, 16, 'i') + R(272, 310, 56, 8, 'i', 'rx="2"') + R(256, 302, 0, 0, 'i');
  m2 += lamp(346, 288) + tag(300, '2020');
  g += G(G(m2, '', `transform="translate(-10 0) translate(300 ${FLOOR}) scale(1.24) translate(-300 ${-FLOOR})"`), 'mach m-2');

  /* 2024: the camera glasses, on a shop-window head */
  let m3 = R(398, FLOOR - 2, 96, 9, 'h3 nl') + R(404, 322, 72, 74, 'pp') + R(404, 322, 72, 74, 'h1 nl') + R(398, 314, 84, 10, 'i');
  m3 += P('M424 314c2-16-2-24-6-34h44c-4 10-8 18-6 34Z', 'sh') + E(440, 236, 37, 48, 'sh') + P('M440 188a37 48 0 0 1 0 96a20 48 0 0 0 0-96Z', 'h1 nl');
  m3 += R(404, 220, 33, 25, 'ln w3', 'rx="8" style="fill:color-mix(in srgb,var(--ink) 16%,var(--sheet))"') + R(445, 220, 33, 25, 'ln w3', 'rx="8" style="fill:color-mix(in srgb,var(--ink) 16%,var(--sheet))"') + P('M437 229q4-5 8 0M404 228l-6 3M478 228l6 3', 'ln w3');
  m3 += lamp(409, 222) + tag(440, '2024');
  g += G(G(m3, '', `transform="translate(440 ${FLOOR}) scale(1.3) translate(-440 ${-FLOOR})"`), 'mach m-3');

  /* 2025: the television that reports what it shows */
  let m4 = R(512, FLOOR - 2, 150, 9, 'h3 nl') + R(516, 344, 140, 8, 'i') + P(`M528 352V${FLOOR}M644 352V${FLOOR}M528 372H644`, 'ln w2');
  m4 += R(508, 214, 156, 100, 'i', 'rx="5"') + R(514, 220, 144, 84, 'sh') + R(514, 220, 144, 84, 'd2 nl');
  m4 += P('M544 262q42-34 84 0q-42 34-84 0Z', 'sh') + C(586, 262, 15, 'i') + C(581, 257, 4.5, 'sh nl') + P('M572 314h28l6 30h-40Z', 'i');
  m4 += lamp(654, 309) + tag(586, '2025');
  g += G(G(m4, '', `transform="translate(8 0) translate(586 ${FLOOR}) scale(1.08) translate(-586 ${-FLOOR})"`), 'mach m-4');

  /* 2026: the camera on its bracket, and the name tag */
  let m5 = P('M760 44H716V70', 'ln w3') + R(752, 30, 8, 30, 'i');
  m5 += G(R(672, 66, 78, 34, 'pp', 'rx="4"') + R(672, 66, 78, 34, 'h1 nl') + R(656, 72, 18, 22, 'i', 'rx="2"') + R(734, 60, 16, 8, 'i') + C(700, 83, 9, 'i') + C(700, 83, 4, 'sh nl') + C(740, 92, 3.4, 'lamp'), '', 'transform="rotate(-20 716 84)"');
  m5 += P('M656 104L470 300M662 116L560 396', 'ln w1', 'stroke-dasharray="5 6"');
  m5 += P('M724 122l-14 40M724 122l12 40', 'ln w1') + R(688, 160, 66, 42, 'sh', 'rx="3"') + R(716, 156, 12, 8, 'i', 'rx="2"') + T(721, 178, 'NAME TAG', 't', 'text-anchor="middle" style="font-size:9.5px;font-weight:700;letter-spacing:.08em"') + R(698, 186, 46, 6, 'i');
  m5 += T(716, 226, '2026', 't yr', 'text-anchor="middle"');
  g += G(m5, 'mach m-5');

  /* next: the index, a cabinet of drawers, one already out */
  let m6 = R(686, 268, 78, 128, 'ixc');
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) {
    const x = 692 + j * 35, y = 274 + i * 30, out = i === 1 && j === 0;
    m6 += R(x - (out ? 9 : 0), y + (out ? 5 : 0), 31, 25, 'ixd') + R(x + 8 - (out ? 9 : 0), y + 5 + (out ? 5 : 0), 15, 6, 'ixl') + P(`M${x + 11 - (out ? 9 : 0)} ${y + 17 + (out ? 5 : 0)}h9`, 'rl');
  }
  m6 += tag(725, 'NEXT', true);
  g += G(m6, 'mach m-6');
  void r;
  return G(g, 'machinery');
}

/** A red bracket on a face and the tag it files: a name and an address, each still under its bar. */
function boxed(h: Pt, s: number, tx: number, ty: number) {
  const [x, y] = h, k = s * 0.36;
  const br = `M${n(x - s)} ${n(y - s + k)}V${n(y - s)}H${n(x - s + k)}M${n(x + s - k)} ${n(y - s)}H${n(x + s)}V${n(y - s + k)}M${n(x + s)} ${n(y + s - k)}V${n(y + s)}H${n(x + s - k)}M${n(x - s + k)} ${n(y + s)}H${n(x - s)}V${n(y + s - k)}`;
  const lead = `M${n(x + (tx > x ? s : -s))} ${n(y - s)}L${n(tx + (tx > x ? 0 : 88))} ${n(ty + 32)}`;
  return P(br, 'rl') + P(lead, 'rl', 'style="stroke-width:1"')
    + R(tx, ty, 88, 32, 'sh', 'style="stroke:var(--stamp)"') + T(tx + 5, ty + 12, 'NAME', 't tg') + R(tx + 34, ty + 5, 46, 8, 'i') + T(tx + 5, ty + 26, 'ADDR', 't tg') + R(tx + 34, ty + 19, 38, 8, 'i');
}

function street() {
  let g = '';
  /* the far side of the street: four fronts, their windows, a shop */
  const fronts: [number, number, number, number, number][] = [[-10, 64, 190, 4, 3], [180, 108, 152, 3, 3], [332, 44, 196, 5, 4], [528, 92, 242, 4, 4]];
  fronts.forEach(([x, top, w, rows, cols], k) => {
    g += R(x, top, w, 300 - top, 'pp') + R(x - 3, top - 7, w + 6, 8, 'i');
    const ww = (w - 30) / cols, rh = (250 - top - 16) / rows;
    for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) {
      const wx = x + 15 + j * ww + ww * 0.18, wy = top + 14 + i * rh;
      g += R(wx, wy, ww * 0.64, rh * 0.66, (i + j + k) % 4 === 0 ? 'i' : 'g2') + P(`M${n(wx - 2)} ${n(wy + rh * 0.66 + 2)}h${n(ww * 0.64 + 4)}`, 'ln');
    }
    g += R(x + 14, 252, w - 28, 48, k % 2 ? 'g3' : 'gf') + R(x + w / 2 - 12, 262, 24, 38, 'i');
    if (k === 1) g += poly([[x + 8, 250], [x + w - 8, 250], [x + w + 4, 268], [x - 4, 268]], 'gi');
  });
  /* the pavement */
  g += R(-10, 300, 780, 12, 'h3 nl') + P('M-10 300H770M-10 336H770', 'ln w2') + R(-10, 336, 780, 110, 'h1 nl');
  for (let i = 0; i < 9; i++) g += P(`M${i * 95 + 20} 300L${i * 95 - 6} 336`, 'ln w1');
  /* a lamp post */
  g += P('M214 336V120M214 126q0-14 22-14', 'ln w3') + P('M228 112h18l-3 16h-12Z', 'sh');

  const walkA = { lean: 0.07, l1: [0.42, 0.1] as [number, number], l2: [-0.36, 0.28] as [number, number], a1: [-0.36, 0.28] as [number, number], a2: [0.42, 0.4] as [number, number] };
  const walkB = { lean: 0.06, l1: [-0.32, 0.22] as [number, number], l2: [0.42, 0.08] as [number, number], a1: [0.36, 0.34] as [number, number], a2: [-0.3, 0.22] as [number, number] };
  const far1 = personFront(332, 372, 150, { top: 'g2', legs: 'i', hair: 'short', sway: 0.6, kind: 'jacket' });
  const far2 = personFront(684, 380, 168, { top: 'i', legs: 'g3', hair: 'long', sway: -0.7, kind: 'dress' });
  const b = person(246, 396, 218, -1, walkB, { kind: 'jacket', top: 'g3', legs: 'i', hair: 'cap' });
  const d = person(470, 392, 206, 1, walkA, { kind: 'dress', top: 'i', legs: 'sk', hair: 'bun' });
  const a = person(126, 428, 292, 1, walkA, { kind: 'coat', top: 'i', legs: 'g2', hair: 'long' });
  const e = person(606, 432, 300, -1, walkB, { kind: 'coat', top: 'g2', legs: 'i', hair: 'short', beard: 0.25 });
  g += far1.g + far2.g + b.g + d.g + a.g + e.g;
  /* what the glasses add */
  let hud = boxed(far1.head, 15, 262, 232) + boxed(far2.head, 16, 606, 96) + boxed(b.head, 21, 196, 100) + boxed(d.head, 20, 404, 170) + boxed(a.head, 28, 72, 82) + boxed(e.head, 29, 470, 84);
  const lens = (x: number, y: number, w: number, h: number) => `M${x + 44} ${y}H${x + w - 44}Q${x + w} ${y} ${x + w} ${y + 40}V${y + h - 90}Q${x + w} ${y + h} ${x + w - 90} ${y + h}H${x + 90}Q${x} ${y + h} ${x} ${y + h - 90}V${y + 40}Q${x} ${y} ${x + 44} ${y}Z`;
  const L1 = lens(50, 62, 316, 366), L2 = lens(394, 62, 316, 366);
  hud = G(hud, 'hud');
  const veil = P(`M-20 -20H780V460H-20Z${L1}${L2}`, 'gveil', 'fill-rule="evenodd"');
  const frame = P(L1 + L2, 'gframe') + P('M366 150q14-22 28 0', 'gframe', 'style="stroke-width:11"') + P('M50 112L-14 96M710 112L774 96', 'gframe') + C(76, 84, 5, 'r') + C(76, 84, 9, 'rl', 'style="stroke-width:1"');
  return G(G(g, 'gstreet') + hud + veil + frame, 'glasses');
}

export function stage() { return svg(W, H, machinery() + street(), 'ix-stage-svg', 'preserveAspectRatio="xMidYMid meet"'); }

/** The curtain: a rod, rings, and thirteen folds of cloth with a scalloped hem. */
export function curtain() {
  const CW = 760, CH = 844, N = 13, fw = CW / N, top = 30, bot = CH - 16;
  const r = rng(77);
  let rod = R(-6, 8, CW + 12, 9, 'i', 'rx="4.5"') + C(-2, 12.5, 9, 'i') + C(CW + 2, 12.5, 9, 'i');
  let body = `M0 ${top}H${CW}V${bot - 6}`;
  let lite = '', dark = '';
  for (let i = N - 1; i >= 0; i--) body += `Q${n(i * fw + fw / 2)} ${bot + 16} ${n(i * fw)} ${bot - 6}`;
  body += 'Z';
  /* each fold is gathered at its ring and falls open below it: a shaded side that widens, a crease beside it */
  for (let i = 0; i < N; i++) {
    const x = i * fw, px = x + fw / 2, py = top + 24, s1 = (r() - 0.5) * 16, s2 = (r() - 0.5) * 14;
    const b0 = x + fw * (0.5 + r() * 0.1), b1 = x + fw * (0.9 + r() * 0.08), c0 = x + fw * (0.14 + r() * 0.16);
    rod += C(px, 20, 6, 'ln w2');
    const band = `M${n(px + 2)} ${py}C${n(px + 8 + s1)} ${n(CH * 0.3)} ${n(b0 - s1)} ${n(CH * 0.66)} ${n(b0 + s2 * 0.3)} ${bot + 3}L${n(b1)} ${bot - 4}C${n(b1 - s2)} ${n(CH * 0.66)} ${n(px + 16 + s2)} ${n(CH * 0.3)} ${n(px + 6)} ${py}Z`;
    const crest = `M${n(px - 4)} ${py}C${n(px - 12 + s2)} ${n(CH * 0.3)} ${n(c0 + s1)} ${n(CH * 0.62)} ${n(c0)} ${bot + 2}`;
    const tuck = `M${n(px - 12)} ${top}L${n(px)} ${py}L${n(px + 12)} ${top}M${n(x)} ${top}Q${n(x + 3)} ${top + 60} ${n(x - 2 + s1 * 0.3)} ${top + 150}`;
    lite += P(band, 'hp nl') + P(crest, 'cl') + P(tuck, 'cl');
    dark += P(band, 'h1 nl') + P(crest, 'ln w1') + P(tuck, 'ln w1');
  }
  const hem = `M0 ${bot - 26}` + Array.from({ length: N }, (_, i) => `Q${n(i * fw + fw / 2)} ${bot - 6} ${n((i + 1) * fw)} ${bot - 26}`).join('');
  lite += P(hem, 'cl'); dark += P(hem, 'ln w1');
  return svg(CW, CH, P(body, 'cb') + G(lite, 'lite') + G(dark, 'dark') + rod, 'ix-curtain', 'preserveAspectRatio="none"');
}
