/**
 * Chapter VII: who comes through. The chart keeps its four quarters and its
 * words; each quarter now holds its person with the mirror the copy gives
 * them. Off the chart, the one behind a wall.
 */
import { C, E, G, P, R, T, n, person, poly, svg } from './ink';
import type { Garb, Pose } from './ink';

const W = 760, H = 812, BW = 326, BH = 286;

/** A standing glass on its frame. */
function cheval(x: number, fy: number, h: number, id: string, inside = '', cracked = false) {
  const cy = fy - h * 0.56, ry = h * 0.4, rx = 21;
  let g = P(`M${x - rx - 5} ${cy}L${x - rx - 12} ${fy}M${x + rx + 5} ${cy}L${x + rx + 12} ${fy}M${x - rx - 18} ${fy}h12M${x + rx + 6} ${fy}h12`, 'ln w2');
  g += E(x, cy, rx + 4, ry + 4, 'i') + E(x, cy, rx, ry, 'sh') + `<clipPath id="${id}"><ellipse cx="${x}" cy="${n(cy)}" rx="${rx}" ry="${n(ry)}"/></clipPath>`;
  g += G(inside + P(`M${x - 30} ${n(cy - 8)}l40 -52M${x - 20} ${n(cy + 30)}l22 -28`, 'ln w1'), '', `clip-path="url(#${id})"`);
  if (cracked) g += P(`M${x - 4} ${n(cy - ry)}l7 ${n(ry * 0.5)}l-12 ${n(ry * 0.3)}l10 ${n(ry * 0.45)}l-6 ${n(ry * 0.75)}M${x + 3} ${n(cy - ry * 0.5)}l16 ${n(ry * 0.2)}M${x - 9} ${n(cy - ry * 0.2)}l-11 ${n(ry * 0.3)}M${x + 1} ${n(cy + ry * 0.25)}l17 ${n(ry * 0.3)}`, 'ln');
  return g;
}
const fig = (x: number, y: number, h: number, d: 1 | -1, p: Pose, gb: Garb) => person(x, y, h, d, p, gb);

export function quad() {
  let g = `<defs><marker id="ix-qa" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" style="fill:var(--ink-soft)"/></marker></defs>`;
  g += `<line class="ax-l" x1="44" y1="626" x2="44" y2="26" marker-end="url(#ix-qa)"/><line class="ax-l" x1="44" y1="626" x2="744" y2="626" marker-end="url(#ix-qa)"/>`;
  g += T(24, 326, 'Accountability to those you affected &#8594;', 'ax', 'text-anchor="middle" transform="rotate(-90 24 326)"') + T(402, 652, 'Self-acceptance &#8594;', 'ax', 'text-anchor="middle"');
  const box = (cls: string, x: number, y: number, name: string, lines: string[], verdict: string, art: string) =>
    G(R(x, y, BW, BH, 'qr', 'rx="6"') + G(T(x + 18, y + 44, name, 'qn') + lines.map((l, i) => T(x + 18, y + 78 + i * 23, l, 'ql')).join('') + T(x + 18, y + BH - 18, verdict, 'qv') + art, 'qt'), 'q ' + cls);

  /* the Penitent: on their knees, the glass behind them, unvisited */
  let x = 68, y = 32, fy = y + 250;
  const pen = fig(x + 252, fy, 150, 1, { lean: 0.34, nod: 0.5, l1: [0.02, 1.56], l2: [0.1, 1.56], a1: [0.5, 1.5], a2: [0.56, 1.42] }, { kind: 'tunic', top: 'g2', legs: 'i', hair: 'short' });
  g += box('q-pen', x, y, 'THE PENITENT', ['Made amends to everyone', 'but themselves.'], 'FORGIVE YOURSELF FIRST', cheval(x + 190, fy, 132, 'ix-m1', R(x + 150, fy - 140, 80, 150, 'h1 nl')) + pen.g);

  /* the Integrated: upright before the glass, a plaster on the brow, the whole of them in it */
  x = 410;
  const intg = fig(x + 214, fy, 160, 1, { lean: 0.02, a1: [0.2, 0.35], a2: [-0.12, 0.1] }, { kind: 'coat', top: 'i', legs: 'i', hair: 'bun' });
  const refl = fig(x + 284, fy + 6, 138, -1, { lean: 0.02, a1: [0.2, 0.35] }, { kind: 'coat', top: 'g2', legs: 'g2', hair: 'bun' });
  g += box('q-int', x, y, 'THE INTEGRATED', ['Told their people first.', 'The file confirms what', 'love already absorbed.'], 'BRUISED AND WHOLE',
    cheval(x + 278, fy, 168, 'ix-m2', refl.g) + intg.g + P(`M${n(intg.head[0] + 1)} ${n(intg.head[1] - 9)}l8 5M${n(intg.head[0] + 3)} ${n(intg.head[1] - 4)}l4 -6`, 'ln w2', 'style="stroke:var(--stamp)"'));

  /* the Divided: an arm across the eyes, the glass cracked in two */
  x = 68; y = 330; fy = y + 250;
  const div = fig(x + 232, fy, 156, 1, { lean: -0.1, nod: 0.35, a1: [1.5, 1.25], a2: [-0.5, 0.2], l1: [-0.2, 0.1], l2: [0.16, 0.1] }, { kind: 'jacket', top: 'g3', legs: 'i', hair: 'short' });
  g += box('q-div', x, y, 'THE DIVIDED', ['Avoided the mirror', 'and the apology.'], 'FIRST HIT, HARDEST HIT', cheval(x + 292, fy, 160, 'ix-m3', '', true) + div.g);

  /* the Shameless: chin up to a hand glass, a paper underfoot */
  x = 410;
  const sha = fig(x + 250, fy, 160, 1, { lean: -0.07, nod: -0.12, a1: [1.05, 1.0], a2: [-0.5, 1.5], l1: [0.14, 0.02], l2: [-0.12, 0.02] }, { kind: 'jacket', top: 'i', legs: 'g2', hair: 'curls' });
  const hm = sha.hand1;
  g += box('q-sha', x, y, 'THE SHAMELESS', ['At peace with themselves,', 'careless of the harm.'], 'BARELY DENTED',
    poly([[x + 226, fy], [x + 236, fy - 9], [x + 262, fy - 6], [x + 284, fy - 10], [x + 292, fy]], 'sh') + P(`M${x + 240} ${fy - 4}h30`, 'ln ty')
    + sha.g + P(`M${n(hm[0])} ${n(hm[1])}l3 -12`, 'ln w3') + E(hm[0] + 6, hm[1] - 28, 13, 17, 'i', `transform="rotate(12 ${n(hm[0] + 6)} ${n(hm[1] - 28)})"`) + E(hm[0] + 6, hm[1] - 28, 9.5, 13.5, 'sh nl', `transform="rotate(12 ${n(hm[0] + 6)} ${n(hm[1] - 28)})"`));

  /* off the chart: the wall, and the one whose hiding keeps them alive */
  const hy = 800;
  let wall = R(96, hy - 118, 40, 118, 'pp');
  for (let i = 0; i < 9; i++) wall += P(`M96 ${hy - 118 + i * 13.1}h40` + (i % 2 ? `M116 ${hy - 118 + i * 13.1}v13.1` : `M106 ${hy - 118 + i * 13.1}v13.1M126 ${hy - 118 + i * 13.1}v13.1`), 'ln w1');
  wall += R(96, hy - 118, 40, 118, 'h1 nl') + poly([[136, hy], [136, hy - 118], [196, hy]], 'h2 nl');
  const hun = fig(180, hy - 2, 150, 1, { lean: 0.22, nod: 0.6, l1: [1.2, 1.85], l2: [1.3, 1.95], a1: [0.7, 1.45], a2: [0.78, 1.35] }, { kind: 'jacket', top: 'i', legs: 'i', hair: 'long' });
  g += G(R(68, 676, 668, 126, 'hr-box', 'rx="6"') + wall + hun.g + P('M60 800H300', 'ln w2') + C(322, 742, 6, 'r') + T(340, 747, 'Off the chart: the Hunted, hiding to survive', 'ht'), 'q-hunt');
  return svg(W, H, g, 'ix-quad');
}
