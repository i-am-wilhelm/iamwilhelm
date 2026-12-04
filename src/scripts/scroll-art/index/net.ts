/**
 * Chapter II: the Polyneural. The reader in the middle of the people they
 * talk to, each line as heavy as how often, a dial for the hour; then the
 * view pulls back and the nine become hundreds, three hops out to a
 * predator, a fraudster and a scandal.
 */
import { C, G, P, T, n, rng } from './ink';
import type { Pt } from './ink';

const W = 760, H = 800, CX = 380, CY = 420;
type Node = { p: Pt; a: number; up: number; w: number };

const bust = (x: number, y: number, s: number, cls = 'i') =>
  `<path class="${cls}" transform="translate(${n(x)} ${n(y)}) scale(${n(s)})" d="M0 -11a4.6 4.6 0 1 1 0 9.2a4.6 4.6 0 1 1 0 -9.2ZM-8.6 8.5Q-8.6 -0.6 0 -0.6Q8.6 -0.6 8.6 8.5Z"/>`;

/** One of the nine, as a small portrait: a face, its hair, its shoulders. */
function portrait(x: number, y: number, v: number, veil: boolean) {
  const hair = [
    P('M-4 -5.6Q-4.4 -11.2 0 -11.2Q4.4 -11.2 4 -5.6Q2.2 -8.6 -1 -8.2Q-3.2 -8 -4 -5.6Z', 'i'),
    P('M-5 2Q-6.2 -11.8 0 -11.6Q6.2 -11.8 5 2L3.3 1Q4.4 -7.8 0 -8.4Q-4.4 -7.8 -3.3 1Z', 'i'),
    C(0, -12, 2.1, 'i') + P('M-4 -5.6Q-4.4 -10.8 0 -10.8Q4.4 -10.8 4 -5.6Q0 -9.6 -4 -5.6Z', 'i'),
    P('M-4.2 -5Q-4.4 -10.4 0 -10.6Q4.4 -10.4 4.2 -5L3.6 -7.4L-3.6 -7.4Z', 'i') + P('M-3.7 -5Q-3.9 0.6 0 0.8Q3.9 0.6 3.7 -5Q2.6 -2.4 0 -2.6Q-2.6 -2.4 -3.7 -5Z', 'i'),
    P('M-4 -5.6Q-4.4 -11.2 0 -11.2Q4.4 -11.2 4 -5.6Q1 -6.6 -1.6 -9Q-2.6 -7 -4 -5.6Z', 'i'),
  ][v % 5];
  const back = v % 5 === 2 ? '' : v % 5 === 1 ? '' : '';
  const body = P('M-9.6 10Q-9.6 0.6 -2 0.4L0 2.4L2 0.4Q9.6 0.6 9.6 10Z', ['i', 'g2', 'i', 'g3', 'g2'][v % 5]);
  const face = `<ellipse class="sk" style="stroke-width:.5" cx="0" cy="-5.4" rx="3.7" ry="4.5"/><rect class="sk" style="stroke-width:.5" x="-1.5" y="-1.6" width="3" height="3"/>`;
  return G(C(0, 0, 13.5, 'sh') + G(back + body + `<rect class="sk" style="stroke:none" x="-1.5" y="-1.8" width="3" height="3.4"/>` + face + hair, '', 'clip-path="url(#ix-nc)" transform="translate(0 3.2)"') + C(0, 0, 13.5, 'ln') + (veil ? C(0, 0, 13.5, 'veil') : ''), veil ? 'cutn' : '', `transform="translate(${n(x)} ${n(y)})"`);
}

export function net() {
  const r = rng(29);
  const at = (rad: number, a: number): Pt => [CX + rad * Math.cos(a), CY + rad * Math.sin(a) * 1.04];
  const r1: Node[] = [], r2: Node[] = [], r3: Node[] = [];
  const N1 = 9, weights = [5.2, 1.6, 3.4, 2.2, 4.4, 1.2, 2.8, 3.8, 1.8];
  for (let i = 0; i < N1; i++) { const a = -Math.PI / 2 + (i / N1) * Math.PI * 2 + (r() - 0.5) * 0.2; r1.push({ p: at(118 + r() * 26, a), a, up: -1, w: weights[i] }); }
  r1.forEach((m, i) => { const k = 3 + Math.floor(r() * 3); for (let j = 0; j < k; j++) { const a = m.a + ((j + 0.5) / k - 0.5) * 0.62 + (r() - 0.5) * 0.05; r2.push({ p: at(196 + r() * 44, a), a, up: i, w: 0.7 + r() * 1.2 }); } });
  r2.forEach((m, i) => { const k = 4 + Math.floor(r() * 3); for (let j = 0; j < k; j++) { const a = m.a + ((j + 0.5) / k - 0.5) * 0.19 + (r() - 0.5) * 0.02; r3.push({ p: at(278 + r() * 68, a), a, up: i, w: 0.5 }); } });
  const L = (p: Pt, q: Pt, cls: string, w: number, extra = '') => `<path class="${cls}" d="M${n(p[0])} ${n(p[1])}L${n(q[0])} ${n(q[1])}" stroke-width="${n(w)}" ${extra}/>`;
  const C0: Pt = [CX, CY];

  /* the hundreds: the third ring, then the second, with a few lines across each cluster */
  let outer = '';
  r3.forEach((m) => { outer += L(r2[m.up].p, m.p, 'e e3', 0.6); });
  for (let i = 1; i < r3.length; i++) if (r3[i].up === r3[i - 1].up && r() < 0.5) outer += L(r3[i - 1].p, r3[i].p, 'e e3', 0.5);
  r2.forEach((m) => { outer += L(r1[m.up].p, m.p, 'e e2', m.w); });
  for (let i = 1; i < r2.length; i++) if (r2[i].up === r2[i - 1].up && r() < 0.6) outer += L(r2[i - 1].p, r2[i].p, 'e e2', 0.7);
  r3.forEach((m) => { outer += bust(m.p[0], m.p[1], 0.55, 'i b3'); });
  r2.forEach((m) => { outer += bust(m.p[0], m.p[1], 0.95, 'i'); });

  /* the nine: a portrait disc each, on a line as heavy as how often */
  const CUT = 4;
  let inner = '';
  r1.forEach((m, i) => { inner += L(C0, m.p, i === CUT ? 'e e1 cut' : 'e e1', m.w); });
  r1.forEach((m, i) => { inner += portrait(m.p[0], m.p[1], i, i === CUT); });

  /* three hops out, in red */
  const far = (deg: number) => { const a = (deg * Math.PI) / 180; let best = 0, d = 9; r3.forEach((m, i) => { const dd = Math.abs(Math.atan2(Math.sin(m.a - a), Math.cos(m.a - a))); if (dd < d) { d = dd; best = i; } }); return best; };
  let path = '';
  const ends: [number, string, number][] = [[-38, 'a scandal', 1], [118, 'a fraudster', -1], [196, 'a predator', -1]];
  ends.forEach(([deg, name, side], k) => {
    const c = r3[far(deg)], b = r2[c.up], a = r1[b.up];
    path += G(L(C0, a.p, 'pe', 3) + L(a.p, b.p, 'pe', 2.6) + L(b.p, c.p, 'pe', 2.2) + C(a.p[0], a.p[1], 5, 'r') + C(b.p[0], b.p[1], 4.4, 'r') + C(c.p[0], c.p[1], 9, 'r') + bust(c.p[0], c.p[1] + 1.6, 0.66, 'pb')
      + T(c.p[0] + side * 14, c.p[1] + (deg > 0 && deg < 180 ? 22 : -12), name, 't lab-sc', `text-anchor="${side > 0 ? 'start' : 'end'}"`), 'hop', `style="--k:${k}"`);
  });

  const core = C(CX, CY, 27, 'i') + C(CX, CY, 31.5, 'ln w1') + T(CX, CY + 5, 'YOU', 'core-t', 'text-anchor="middle"');
  const p3 = r1[CUT].p;
  const cutLab = T(p3[0] + 18, p3[1] + 5, 'stopped talking', 't lab-cut');

  /* the dial: every message by its hour, the small hours heaviest */
  const dx = 70, dy = 72, R0 = 24, hours = [9, 7, 6, 3, 1, 1, 1, 2, 4, 3, 2, 3, 4, 3, 2, 2, 3, 4, 5, 4, 5, 6, 8, 10];
  let dial = C(dx, dy, 62, 'sh') + C(dx, dy, R0, 'ln w1') + C(dx, dy, 2.2, 'i');
  hours.forEach((v, hr) => {
    const a = -Math.PI / 2 + (hr / 24) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    dial += `<path class="ln" stroke-width="${hr >= 22 || hr <= 2 ? 5 : 3.4}" style="stroke-linecap:butt" d="M${n(dx + c * (R0 + 2))} ${n(dy + s * (R0 + 2))}L${n(dx + c * (R0 + 2 + v * 2.2))} ${n(dy + s * (R0 + 2 + v * 2.2))}"/>`;
    if (hr % 6 === 0) dial += T(dx + c * 54, dy + s * 54 + 3.5, String(hr === 0 ? 24 : hr), 't sm', 'text-anchor="middle"');
  });
  dial += P(`M${dx} ${dy}L${dx + 4} ${dy - 18}M${dx} ${dy}L${dx - 12} ${dy + 5}`, 'ln w2');
  dial += T(dx, dy + 82, 'at what hour', 't', 'text-anchor="middle"');
  const key = P('M40 716h54', 'ln', 'stroke-width="1.2"') + P('M40 732h54', 'ln', 'stroke-width="3"') + P('M40 750h54', 'ln', 'stroke-width="5.6"') + T(106, 737, 'how often', 't');

  const defs = '<defs><clipPath id="ix-nc"><circle r="13" cy="-3.2"/></clipPath></defs>';
  return defs + G(G(outer, 'net-outer') + G(inner, 'net-inner') + G(path, 'net-path') + G(core, 'net-core') + cutLab, 'net-zoom', `style="transform-origin:${CX}px ${CY}px"`) + G(dial + key, 'net-key');
}
export const NET_BOX = `0 0 ${W} ${H}`;
