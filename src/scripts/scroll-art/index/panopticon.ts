/**
 * The moves: Bentham's Panopticon in plan. A ring of cells, each with a
 * window in the outer wall and a grille on the inside, a person in every
 * cell, and the inspection lodge in the middle. First the sightlines run one
 * way, out of a shuttered lodge. At the sixth move the shutters come off, the
 * inspector can be seen, and every line carries an arrow back.
 */
import { C, G, P, T, n, svg } from './ink';

const W = 440, H = 470, CX = 220, CY = 222;
const pt = (a: number, r: number): [number, number] => [CX + Math.cos(a) * r, CY + Math.sin(a) * r];
const ring = (r0: number, r1: number, a0: number, a1: number) => {
  const p = pt(a0, r1), q = pt(a1, r1), s = pt(a1, r0), t = pt(a0, r0);
  return `M${n(p[0])} ${n(p[1])}A${r1} ${r1} 0 0 1 ${n(q[0])} ${n(q[1])}L${n(s[0])} ${n(s[1])}A${r0} ${r0} 0 0 0 ${n(t[0])} ${n(t[1])}Z`;
};

export function panopticon() {
  const N = 24, RO = 204, RW = 194, RI = 132, RG = 122, RT = 44;
  const da = (Math.PI * 2) / N;
  let cells = '', walls = '', folk = '', out = '', back = '';
  for (let i = 0; i < N; i++) {
    const a = i * da - Math.PI / 2, m = a + da / 2;
    /* the floor of the cell in tone, and the light from its window laid across it */
    cells += P(ring(RI, RW, a, a + da), 'h2 nl');
    cells += P(ring(RI, RW, m - da * 0.2, m + da * 0.2), 'pp nl');
    /* outer wall with the window left open, the party wall, and the grille on the inside */
    walls += P(ring(RW, RO, a - 0.002, m - da * 0.2), 'i') + P(ring(RW, RO, m + da * 0.2, a + da + 0.002), 'i');
    const w0 = pt(a, RI), w1 = pt(a, RO);
    walls += P(`M${n(w0[0])} ${n(w0[1])}L${n(w1[0])} ${n(w1[1])}`, 'ln w3');
    const g0 = pt(a + 0.02, RI), g1 = pt(a + da - 0.02, RI);
    walls += P(`M${n(g0[0])} ${n(g0[1])}A${RI} ${RI} 0 0 1 ${n(g1[0])} ${n(g1[1])}`, 'ln grille');
    /* the person in it, seen from above: shoulders and a head, dark against the window */
    const c = pt(m, 164), deg = (m * 180) / Math.PI + 90;
    folk += G(`<ellipse class="i" cx="0" cy="0" rx="9.5" ry="4.6"/>` + C(0, -0.6, 4.3, i % 3 ? 'sk' : 'i') + (i % 3 ? P('M-4.2 -1.2A4.3 4.3 0 0 1 4.2 -1.2Z', 'i') : ''), '', `transform="translate(${n(c[0])} ${n(c[1])}) rotate(${n(deg)}) scale(1.25)"`);
    /* the line of sight: out from the lodge, and then back */
    const s0 = pt(m, RT + 5), s1 = pt(m, 151), d = (m * 180) / Math.PI;
    out += P(`M${n(s0[0])} ${n(s0[1])}L${n(s1[0])} ${n(s1[1])}`, 'rl sight') + G(P('M0 0L-8 -3.4L-8 3.4Z', 'r'), '', `transform="translate(${n(s1[0])} ${n(s1[1])}) rotate(${n(d)})"`);
    const b0 = pt(m, RT + 8);
    back += G(P('M0 0L9 -3.8L9 3.8Z', 'i'), '', `transform="translate(${n(b0[0])} ${n(b0[1])}) rotate(${n(d)})"`);
  }
  const gallery = C(CX, CY, RG, 'ln w1', 'stroke-dasharray="2 5"');
  /* the lodge: shuttered and black, then open with the inspector in it */
  const shut = G(C(CX, CY, RT, 'i') + C(CX, CY, RT - 9, 'ln', 'style="stroke:var(--paper)" stroke-dasharray="3 4"') + C(CX, CY, 9, 'r'), 'shut');
  let open = C(CX, CY, RT, 'sh') + C(CX, CY, RT, 'ln w3') + C(CX, CY, RT - 9, 'ln w1');
  for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2, p = pt(a, RT - 9), q = pt(a, RT); open += P(`M${n(p[0])} ${n(p[1])}L${n(q[0])} ${n(q[1])}`, 'ln w1'); }
  open += `<ellipse class="i" cx="${CX}" cy="${CY + 1}" rx="14" ry="6.6"/>` + C(CX, CY, 6.2, 'sk') + P(`M${CX - 6} ${CY - 1}A6.2 6.2 0 0 1 ${CX + 6} ${CY - 1}Z`, 'i');
  const cap = T(CX, H - 14, 'PANOPTICON · PLAN · 1791', 'pan-t', 'text-anchor="middle"');
  return svg(W, H, cells + gallery + walls + folk + G(out, 'out') + G(back, 'back') + G(open, 'open') + shut + cap, 'ix-pan-svg');
}
