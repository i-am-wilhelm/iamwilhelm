/**
 * Chapter V: the genie. A hundred adults as a crowd of heads, the ones at
 * the lowest literacy levels inked in; a lamp beside them; and at the third
 * card the small questions that go into the lamp come out of its spout the
 * size of the page.
 */
import { C, E, G, P, R, T, n, rng, svg } from './ink';

const W = 760, H = 830;

/** One head in the crowd, seen from the front. `kind`: a counted in 2017, b counted by 2023, o not counted. */
function head(x: number, y: number, s: number, v: number, kind: 'a' | 'b' | 'o', i: number) {
  const hairs = [
    'M-11 -3Q-12.5 -17 0 -17Q12.5 -17 11 -3Q6 -10 -3 -9.4Q-9 -9 -11 -3Z',
    'M-13 16Q-16 -17.6 0 -17.4Q16 -17.6 13 16L9 14Q11.6 -8 0 -9.6Q-11.6 -8 -9 14Z',
    'M-11 -3Q-12.5 -16.4 0 -16.4Q12.5 -16.4 11 -3Q0 -11.6 -11 -3ZM0 -24a5 5 0 1 0 .1 0Z',
    'M-11.4 -2Q-12 -16.6 0 -16.8Q12 -16.6 11.4 -2L9.6 -8L-9.6 -8Z',
    'M-11 -3Q-12.5 -17 0 -17Q12.5 -17 11 -3Q3 -5 -4 -11Q-7 -6 -11 -3Z',
    'M-12.5 0a13 13 0 0 1 25 0a8 8 0 0 0 -4 -8a12 12 0 0 0 -17 0a8 8 0 0 0 -4 8Z',
  ];
  const body = 'M-25 34Q-25 15 -6 13.6L0 17.4L6 13.6Q25 15 25 34Z';
  const face = 'M0 -15.6a10.4 13 0 1 1 0 26a10.4 13 0 1 1 0 -26Z';
  const neck = 'M-4.2 8h8.4v8h-8.4Z';
  const sil = body + neck + face + hairs[v];
  const line = P(body, ['sh', 'g2', 'g1', 'g3'][(v + i) % 4]) + P(neck, 'sk') + P(face, 'sk') + P(hairs[v], 'i') + (v === 3 ? P('M-9.6 -1Q-10 12.6 0 13Q10 12.6 9.6 -1Q7 6 0 5.4Q-7 6 -9.6 -1Z', 'i') : '');
  const inner = kind === 'a' ? P(sil, 'i cut') : kind === 'b' ? line + P(sil, 'rb') : line;
  return G(inner, 'hd ' + kind, `transform="translate(${n(x)} ${n(y)}) scale(${n(s)})" style="--i:${i}"`);
}

/** A small, mean question: a spiked balloon with its tail and its mark. */
function burst(cx: number, cy: number, s: number, cls: string, seed: number, mark = true) {
  const r = rng(seed);
  let d = '';
  const N = 14;
  for (let i = 0; i < N * 2; i++) {
    const a = (i / (N * 2)) * Math.PI * 2 - 0.3, rad = (i % 2 ? 0.66 + r() * 0.1 : 1 + r() * 0.22) * 17 * s;
    d += (i ? 'L' : 'M') + n(cx + Math.cos(a) * rad * 1.25) + ' ' + n(cy + Math.sin(a) * rad * 0.9);
  }
  d += 'Z';
  const q = mark ? T(cx, cy + 7.5 * s, '?', 'qm', `text-anchor="middle" style="font-size:${n(22 * s)}px"`) : '';
  return P(d, cls) + q;
}

export function genie() {
  const r = rng(41);
  let out = T(40, 40, 'U.S. adults at the lowest literacy levels', 'dt') + T(40, 62, 'Each dot is one adult in a hundred &#183; PIAAC', 'ds');

  /* the crowd: ten rows of ten, the back rows smaller, counted from the front */
  const rows: string[] = [];
  for (let row = 0; row < 10; row++) {
    let g = '';
    const s = 0.84 + row * 0.04, y = 118 + row * 39.5 + row * row * 0.35, pitch = 60 + row * 1.6, x0 = (W - pitch * 9) / 2 + (row % 2 ? 10 : -10);
    for (let c = 0; c < 10; c++) {
      const i = (9 - row) * 10 + c;
      g += head(x0 + c * pitch + (r() - 0.5) * 6, y + (r() - 0.5) * 5, s, Math.floor(r() * 6), i < 19 ? 'a' : i < 28 ? 'b' : 'o', i);
    }
    rows.push(g);
  }
  const crowd = G(rows.join(''), 'crowd');

  /* the lamp, low and long, its spout to the left */
  const lx = 448, ly = 628;
  let lamp = E(lx + 172, ly + 158, 70, 9, 'h3 nl') + P(`M${lx + 250} ${ly + 76}c62 -30 70 62 6 44`, 'lm e-i', 'style="stroke-width:13"') + P(`M${lx + 250} ${ly + 76}c62 -30 70 62 6 44`, 'lm s-sh', 'style="stroke-width:8"');
  lamp += P(`M${lx + 158} ${ly + 128}h34l10 22h-54Z`, 'sh') + E(lx + 175, ly + 152, 50, 8, 'sh');
  const body = `M${lx + 18} ${ly + 52}C${lx + 48} ${ly + 56} ${lx + 78} ${ly + 74} ${lx + 104} ${ly + 76}C${lx + 120} ${ly + 58} ${lx + 150} ${ly + 52} ${lx + 178} ${ly + 52}C${lx + 232} ${ly + 52} ${lx + 264} ${ly + 76} ${lx + 264} ${ly + 98}C${lx + 264} ${ly + 124} ${lx + 226} ${ly + 138} ${lx + 176} ${ly + 138}C${lx + 122} ${ly + 138} ${lx + 96} ${ly + 122} ${lx + 70} ${ly + 104}C${lx + 50} ${ly + 90} ${lx + 34} ${ly + 76} ${lx + 12} ${ly + 64}Z`;
  lamp += P(body, 'sh') + `<clipPath id="ix-lamp"><path d="${body}"/></clipPath>` + G(R(lx, ly + 100, 280, 50, 'h3 nl') + R(lx, ly + 84, 280, 18, 'h1 nl') + P(`M${lx + 90} ${ly + 96}q88 26 176 0`, 'ln w2') + P(`M${lx + 96} ${ly + 90}q84 22 168 0`, 'ln w1'), '', 'clip-path="url(#ix-lamp)"') + P(body, 'ln w2');
  lamp += P(`M${lx + 134} ${ly + 54}q44 -44 88 0Z`, 'sh') + P(`M${lx + 150} ${ly + 46}q28 -22 56 0`, 'ln w1') + C(lx + 178, ly + 26, 7, 'i') + P(`M${lx + 174} ${ly + 30}h8v6h-8Z`, 'i');
  /* the first wisp at the spout */
  const LT = 'translate(-183 -192) scale(1.25)';
  const tip: [number, number] = [(lx + 14) * 1.25 - 183, (ly + 56) * 1.25 - 192];
  const wisp = P(`M${tip[0]} ${tip[1]}c-30 -22 6 -44 -20 -66c-20 -18 4 -34 -8 -52c26 12 28 34 22 52c-6 22 22 30 6 66Z`, 'h2 o wisp', `transform="${LT}"`);
  lamp = G(lamp, '', `transform="${LT}"`);

  /* what goes in, and what comes out */
  let ask = '';
  ask += P(`M752 486q-28 86 -146 132`, 'rl', 'stroke-dasharray="4 5" style="stroke-width:1.4"');
  [[728, 516, 1.2, 3], [684, 560, 1.0, 5], [640, 594, 0.82, 8]].forEach(([x, y, s, sd]) => { ask += burst(x, y, s, 'ask', sd); });
  let big = P(`M${tip[0]} ${tip[1]}C${tip[0] - 70} ${tip[1] - 50} ${tip[0] + 20} ${tip[1] - 130} ${tip[0] - 60} ${tip[1] - 210}L${tip[0] - 170} ${tip[1] - 200}C${tip[0] - 90} ${tip[1] - 120} ${tip[0] - 110} ${tip[1] - 40} ${tip[0]} ${tip[1]}Z`, 'big')
    + burst(292, 330, 12.6, 'big', 3) + burst(580, 196, 7, 'big', 5) + burst(112, 196, 4.4, 'big', 8);
  big = G(big, 'genie-out', `style="transform-origin:${tip[0]}px ${tip[1]}px"`);

  const y17 = G(T(40, 776, '19', 'big-n') + T(40, 802, 'in 100 &#183; 2017', 'sm'), 'y17');
  const y23 = G(T(162, 760, '&#8594;', 'arr') + T(214, 776, '28', 'big-n b') + T(214, 802, 'in 100 &#183; 2023 &#183; up 9 points', 'sm'), 'y23');
  out += big + crowd + G(ask, 'genie-in') + wisp + lamp + y17 + y23;
  return svg(W, H, out, 'ix-genie');
}
