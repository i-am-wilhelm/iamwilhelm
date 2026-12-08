/**
 * Chapter VI: reveal day. The file as an object: a board folder with its
 * string tie, typed sheets, a clip, a photograph, the stamp. Behind it the
 * archive, two racks of files running to a far wall.
 */
import { C, E, G, P, R, T, n, poly, rng, svg } from './ink';
import type { Pt } from './ink';

/** The shelves: one-point perspective down the aisle, a spine for every file, one of them yours. */
export function archive() {
  const W = 760, H = 830, VX = 380, VY = 330, r = rng(19);
  const pt = (side: number, Y: number, z: number): Pt => [VX + (side * 400) / z, VY + Y / z];
  const zs = [1, 1.28, 1.66, 2.16, 2.86, 3.8, 5.1], per = [9, 8, 7, 6, 5, 4], LV = 7, TOP = -300, BOT = 480, sh = (BOT - TOP) / LV;
  let g = '';
  /* the floor and the far wall */
  g += poly([pt(-1, BOT, 1), pt(1, BOT, 1), pt(1, BOT, 5.1), pt(-1, BOT, 5.1)], 'h1 nl');
  for (let i = -3; i <= 3; i++) g += P(`M${n(VX + i * 130)} ${H}L${n(VX + (i * 130) / 5.1)} ${n(VY + BOT / 5.1)}`, 'ln w1');
  const a = pt(-1, TOP, 5.1), b = pt(1, BOT, 5.1);
  g += R(a[0], a[1], b[0] - a[0], b[1] - a[1], 'g3') + R(a[0] + 22, a[1] + 26, b[0] - a[0] - 44, b[1] - a[1] - 26, 'i') + R(a[0] + 30, a[1] + 34, b[0] - a[0] - 60, b[1] - a[1] - 34, 'h4 nl', 'style="fill:var(--paper)"') + R(a[0] + 30, a[1] + 34, b[0] - a[0] - 60, b[1] - a[1] - 34, 'h4 nl');
  let you = '';
  for (const side of [-1, 1]) {
    for (let bay = zs.length - 2; bay >= 0; bay--) {
      const z0 = zs[bay], z1 = zs[bay + 1];
      /* the back of the bay in shade, then its files shelf by shelf */
      g += poly([pt(side, TOP, z0), pt(side, TOP, z1), pt(side, BOT, z1), pt(side, BOT, z0)], bay > 3 ? 'g3' : 'g2');
      for (let lv = 0; lv < LV; lv++) {
        const yb = TOP + (lv + 1) * sh - 6, k = per[bay];
        for (let s = 0; s < k; s++) {
          if (r() < 0.07) continue;
          const za = z0 + ((z1 - z0) * (s + 0.06)) / k, zb = z0 + ((z1 - z0) * (s + 0.94)) / k, hh = sh * (0.66 + r() * 0.2);
          const mine = side === 1 && bay === 0 && lv === 4 && s === 5;
          const q = [pt(side, yb - hh, za), pt(side, yb - hh, zb), pt(side, yb, zb), pt(side, yb, za)];
          const cls = mine ? 'spine-you' : ['fd', 'fd', 'sh', 'gf', 'fd', 'g1'][Math.floor(r() * 6)];
          g += poly(q, cls);
          if (bay < 4 && !mine) { const l0 = pt(side, yb - hh * 0.72, (za + zb) / 2), l1 = pt(side, yb - hh * 0.5, (za + zb) / 2); g += P(`M${n(l0[0])} ${n(l0[1])}L${n(l1[0])} ${n(l1[1])}`, 'ln w2'); }
          if (mine) { const c = pt(side, yb - hh * 0.5, za); you = G(P(`M${n(c[0])} ${n(c[1])}h-40`, 'ln w2') + R(c[0] - 124, c[1] - 20, 84, 40, 'h4 nl', 'transform="translate(5 5)"') + R(c[0] - 124, c[1] - 20, 84, 40, 'sh') + T(c[0] - 82, c[1] + 7, 'YOU', 't', 'text-anchor="middle" style="font-weight:700;font-size:20px;letter-spacing:.14em"'), 'you-tag'); }
        }
        const s0 = pt(side, TOP + (lv + 1) * sh, z0), s1 = pt(side, TOP + (lv + 1) * sh, z1);
        g += `<path class="ln" style="stroke-width:${n(5 / z0 + 1)}" d="M${n(s0[0])} ${n(s0[1])}L${n(s1[0])} ${n(s1[1])}"/>`;
      }
      const u0 = pt(side, TOP, z0), u1 = pt(side, BOT, z0);
      g += `<path class="ln" style="stroke-width:${n(9 / z0 + 1)}" d="M${n(u0[0])} ${n(u0[1])}L${n(u1[0])} ${n(u1[1])}"/>`;
    }
    const t0 = pt(side, TOP, 1), t1 = pt(side, TOP, 5.1);
    g += P(`M${n(t0[0])} ${n(t0[1])}L${n(t1[0])} ${n(t1[1])}`, 'ln w3');
  }
  /* a line of lamps down the aisle */
  for (const z of [1.3, 1.9, 2.9, 4.4]) { const c = pt(0, TOP + 40, z); g += P(`M${n(c[0])} ${n(pt(0, TOP - 40, z)[1])}V${n(c[1])}`, 'ln w1') + poly([[c[0] - 30 / z, c[1]], [c[0] + 30 / z, c[1]], [c[0] + 46 / z, c[1] + 22 / z], [c[0] - 46 / z, c[1] + 22 / z]], 'i'); }
  return svg(W, H, g + you, 'ix-archive', 'preserveAspectRatio="xMidYMid slice"');
}

/** The board folder and the sheets under the top one. */
export function fileUnder() {
  let g = R(16, 18, 688, 750, 'h3 nl') + R(4, 8, 692, 748, 'fd', 'rx="5"') + P('M22 8V756', 'ln w1');
  g += R(34, 30, 640, 700, 'sh', 'transform="rotate(1.7 350 380)"') + R(32, 34, 640, 696, 'sh', 'transform="rotate(-1.1 350 380)"');
  return svg(700, 764, g, 'ix-file-under', 'preserveAspectRatio="none"');
}

/** What is clipped to the top sheet: the photograph with a bar across the eyes, the typed report, the punch holes. */
export function fileOver() {
  const r = rng(8);
  let g = C(16, 150, 7, 'pp') + C(16, 520, 7, 'pp');
  /* the report, typed, some of it struck */
  for (let i = 0; i < 13; i++) {
    const y = 356 + i * 17.5, w = 250 + r() * 110;
    g += r() < 0.24 ? R(250, y - 5, w * 0.6, 10, 'i') + P(`M${n(256 + w * 0.6)} ${y}h${n(w * 0.34)}`, 'ln ty') : P(`M250 ${y}h${n(w)}`, 'ln ty');
  }
  g += P('M250 610c16 -22 24 14 40 -6s22 10 36 -4 26 8 44 -2', 'ln');
  /* the photograph */
  let ph = R(7, 8, 176, 222, 'h3 nl') + R(0, 0, 176, 222, 'sh') + R(12, 12, 152, 170, 'd2 o', 'style="fill:var(--paper)"') + R(12, 12, 152, 170, 'd2 nl');
  ph += `<clipPath id="ix-ph"><rect x="12" y="12" width="152" height="170"/></clipPath>`;
  ph += G(P('M10 190Q14 132 62 126L88 150L114 126Q162 132 166 190Z', 'i') + P('M74 128L88 150L102 128L88 120Z', 'sh') + P('M84 130h8l3 34l-7 10l-7 -10Z', 'i cut')
    + P('M76 106h24v24h-24Z', 'sk') + E(88, 78, 31, 38, 'sk') + P('M56 74Q52 34 88 34Q124 34 120 74Q110 50 86 54Q64 52 56 74Z', 'i') + P('M78 101h20', 'ln w1') + P('M87 78l-3 13h6', 'ln w1') + P('M68 68q8 -4 15 0M94 68q8 -4 15 0', 'ln') + C(76, 75, 2.4, 'i') + C(101, 75, 2.4, 'i'), '', 'clip-path="url(#ix-ph)"');
  ph += R(46, 62, 84, 20, 'i eyes') + P('M14 200h80M14 210h50', 'ln ty');
  /* the clip that holds it */
  ph += P('M150 -18v44a9 9 0 0 1 -18 0v-36a5.5 5.5 0 0 1 11 0v30', 'ln w2', 'style="stroke:var(--ink-soft)"');
  g += G(ph, 'photo', 'transform="translate(44 330) rotate(-3.5)"');
  return svg(640, 694, g, 'ix-file-over');
}

/** The cover: board, a label, the string tie wound between two buttons. */
export function fileCover() {
  let g = R(120, 70, 400, 130, 'sh') + P('M140 104h200M140 128h280M140 152h240M140 176h120', 'ln ty') + R(352, 96, 150, 12, 'i') + P('M0 28H640', 'ln w1');
  g += P('M320 468C292 500 348 520 320 552C292 520 348 500 320 468M320 552q-10 50 14 110', 'ln w2') + C(320, 468, 15, 'sh') + C(320, 468, 4, 'i') + C(320, 552, 15, 'sh') + C(320, 552, 4, 'i');
  g += P('M24 660h80M24 672h50', 'ln ty');
  return svg(640, 694, g, 'ix-file-cover', 'preserveAspectRatio="none"');
}
