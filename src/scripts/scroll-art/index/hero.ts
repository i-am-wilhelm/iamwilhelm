/**
 * The hero: the index itself. A wall of card-catalogue drawers runs off in
 * perspective behind the title; one drawer is pulled, and one card stands up
 * in it with the reader's name typed on it.
 */
import { C, G, P, R, T, n, poly, rng, svg } from './ink';
import type { Pt } from './ink';

const W = 1000, H = 900, CX = 460, CY = 250, F = 900, TH = (32 * Math.PI) / 180;
const UX = -Math.cos(TH), UZ = Math.sin(TH), NX = -Math.sin(TH), NZ = -Math.cos(TH);
/** A point of the wall (u along it, y down it, o out of it toward the reader) on the page. */
function pr(u: number, y: number, o = 0): Pt {
  const X = 1.9 + u * UX + o * NX, Z = 3 + u * UZ + o * NZ;
  return [CX + (F * X) / Z, CY + (F * y) / Z];
}
/** The matrix that lays a flat w by h drawing onto a rectangle of the wall, read from the reader's left. */
function onWall(u0: number, y0: number, u1: number, y1: number, o: number, w: number, h: number) {
  const tl = pr(u1, y0, o), tr = pr(u0, y0, o), bl = pr(u1, y1, o);
  return `matrix(${n4((tr[0] - tl[0]) / w)} ${n4((tr[1] - tl[1]) / w)} ${n4((bl[0] - tl[0]) / h)} ${n4((bl[1] - tl[1]) / h)} ${n(tl[0])} ${n(tl[1])})`;
}
const AZ = 'ABCDEFGHIJKLMNOPRSTUVW';
const quad = (u0: number, y0: number, u1: number, y1: number, cls: string, o = 0) => poly([pr(u0, y0, o), pr(u1, y0, o), pr(u1, y1, o), pr(u0, y1, o)], cls);

export function hero() {
  const DU = 0.52, DY = 0.39, Y0 = -1.25, ROWS = 8, COLS = 20, U0 = -0.52;
  const r = rng(11);
  let wall = quad(U0 - 0.1, Y0 - 0.5, U0 + COLS * DU + 0.1, Y0 + ROWS * DY + 0.06, 'i');
  /* the plinth and the floor it stands on */
  wall += quad(U0 - 0.1, Y0 + ROWS * DY + 0.06, U0 + COLS * DU + 0.1, Y0 + ROWS * DY + 0.3, 'g3 o');
  const PC = 3, PR = 5, OUT = 1.3;
  for (let c = COLS - 1; c >= 0; c--) {
    for (let j = 0; j < ROWS; j++) {
      const u = U0 + c * DU, y = Y0 + j * DY, m = 0.022;
      if (c === PC && j === PR) { wall += quad(u + m, y + m, u + DU - m, y + DY - m, 'i'); continue; }
      wall += quad(u + m, y + m, u + DU - m, y + DY - m, 'fd');
      /* the lower edge of each front in shade */
      wall += quad(u + m, y + DY - 0.075, u + DU - m, y + DY - m, 'h2 nl');
      const cu = u + DU / 2;
      if (c < 13) {
        wall += quad(cu - 0.14, y + 0.07, cu + 0.14, y + 0.17, 'sh');
        /* the near labels can be read: each drawer holds a run of the alphabet */
        if (c < 7) {
          const k = (c * ROWS + j) % AZ.length, a = AZ[k], pair = ['ae', 'ei', 'io', 'ou', 'ai', 'eo', 'au'][(c * 3 + j * 5) % 7], lo = pair[0], hi = pair[1];
          wall += G(T(50, 25, `${a}${lo}&#8211;${a}${hi}`, 't', 'text-anchor="middle" style="font-size:19px;letter-spacing:.06em"'), '', `transform="${onWall(cu - 0.14, y + 0.07, cu + 0.14, y + 0.17, 0, 100, 36)}"`);
        } else if (c < 11) { const a = pr(cu + 0.1, y + 0.12), b = pr(cu - 0.1 + r() * 0.1, y + 0.12); wall += P(`M${n(a[0])} ${n(a[1])}L${n(b[0])} ${n(b[1])}`, 'ln ty'); }
      }
      /* the cup pull: a dark half-round with a lit lip */
      const p0 = pr(cu + 0.075, y + 0.225), p1 = pr(cu - 0.075, y + 0.225), pm = pr(cu, y + 0.31);
      wall += P(`M${n(p0[0])} ${n(p0[1])}L${n(p1[0])} ${n(p1[1])}Q${n(pm[0])} ${n(pm[1] + (pm[1] - p0[1]) * 0.5)} ${n(p0[0])} ${n(p0[1])}Z`, 'i');
    }
  }
  /* the shadow the pulled drawer throws down the wall */
  const pu = U0 + PC * DU, py = Y0 + PR * DY;
  const shadow = poly([pr(pu, py + DY), pr(pu + DU, py + DY), pr(pu + DU + 0.9, py + DY + 1.1), pr(pu + 0.75, py + DY + 1.1)], 'h4 nl', 'opacity=".7"');

  /* the drawer: its right side running back to the wall, its open top with the cards on edge, its front */
  const m = 0.03, u0 = pu + m, u1 = pu + DU - m, y0 = py + m, y1 = py + DY - m;
  let dr = poly([pr(u0, y0, 0), pr(u0, y0, OUT), pr(u0, y1, OUT), pr(u0, y1, 0)], 'gf o');
  dr += poly([pr(u0, y0, 0), pr(u1, y0, 0), pr(u1, y0, OUT), pr(u0, y0, OUT)], 'sh');
  const cardAt = 0.74;
  let far = '', near = '';
  for (let o = 0.06; o < OUT - 0.05; o += 0.034) {
    const tab = r() < 0.12, yy = y0 + 0.035 - (tab ? 0.03 : 0);
    const a = pr(u0 + 0.04, yy, o), b = pr(u1 - 0.04, yy, o);
    const ln = P(`M${n(a[0])} ${n(a[1])}L${n(b[0])} ${n(b[1])}`, tab ? 'ln w2' : 'ln w1');
    if (o < cardAt) far += ln; else near += ln;
  }
  /* the card that stands up: laid out flat, then set onto its plane */
  const cw = 150, ch = 90;
  const mat = onWall(u0 + 0.035, y0 - 0.3, u1 - 0.035, y0 + 0.02, cardAt, cw, ch);
  let card = R(4, 5, cw, ch, 'h3 nl') + R(0, 0, cw, ch, 'sh') + P(`M0 20H${cw}`, 'rl') + T(10, 15, 'your name', 't', 'style="font-size:11.5px;font-weight:700"');
  for (let i = 0; i < 5; i++) card += P(`M10 ${32 + i * 9}h${n(60 + r() * 70)}`, 'ln ty');
  card += R(10, 30, 46, 5.4, 'i nl') + R(74, 48, 38, 5.4, 'i nl') + C(cw / 2, ch - 8, 3.2, 'pp');
  const up = G(G(card, '', `transform="${mat}"`), 'hero-card');
  /* the front: frame, label holder, pull */
  let front = poly([pr(u0, y0, OUT), pr(u1, y0, OUT), pr(u1, y1, OUT), pr(u0, y1, OUT)], 'fd w2');
  front += quad(u0 + 0.02, y1 - 0.07, u1 - 0.02, y1 - 0.01, 'h2 nl', OUT);
  const cu = (u0 + u1) / 2;
  front += quad(cu - 0.15, y0 + 0.06, cu + 0.15, y0 + 0.165, 'sh', OUT);
  front += G(T(50, 26, 'YOU', 't tr', 'text-anchor="middle" style="font-size:22px;font-weight:700;letter-spacing:.16em"'), '', `transform="${onWall(cu - 0.15, y0 + 0.06, cu + 0.15, y0 + 0.165, OUT, 100, 35)}"`);
  const p0 = pr(cu + 0.085, y0 + 0.215, OUT), p1 = pr(cu - 0.085, y0 + 0.215, OUT), pm = pr(cu, y0 + 0.3, OUT);
  front += P(`M${n(p0[0])} ${n(p0[1])}L${n(p1[0])} ${n(p1[1])}Q${n(pm[0])} ${n(pm[1] + (pm[1] - p0[1]) * 0.55)} ${n(p0[0])} ${n(p0[1])}Z`, 'i');
  /* the floor: a line and its shade under the plinth */
  const f0 = pr(U0 - 0.1, Y0 + ROWS * DY + 0.3), f1 = pr(U0 + COLS * DU + 0.1, Y0 + ROWS * DY + 0.3);
  const floor = poly([f0, f1, [f1[0], f1[1] + 26], [f0[0], f0[1] + 70]], 'h1 nl');
  /* the wall thins out toward the title; the pulled drawer keeps its full ink */
  const fade = `<defs><linearGradient id="ix-hero-g" gradientUnits="userSpaceOnUse" x1="0" x2="1000" y1="0" y2="0"><stop offset=".02" stop-color="#000"/><stop offset=".36" stop-color="#262626"/><stop offset=".62" stop-color="#fff"/></linearGradient><mask id="ix-hero-m" maskUnits="userSpaceOnUse" x="-300" y="-300" width="1600" height="1600"><rect x="-300" y="-300" width="1600" height="1600" fill="url(#ix-hero-g)"/></mask></defs>`;
  return svg(W, H, fade + G(floor + wall + shadow, 'hero-wall') + G(dr + far + up + near + front, 'hero-drawer'), 'ix-hero', 'preserveAspectRatio="xMaxYMin slice"');
}
const n4 = (v: number) => String(Math.round(v * 10000) / 10000);
