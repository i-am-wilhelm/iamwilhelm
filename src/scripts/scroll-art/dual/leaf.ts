/**
 * The Dual Thing: the gold leaf. Two plates in the column. Where the
 * tablets give the soul its sentence, the tablet itself: a small sheet of
 * hammered foil, creased where it was folded, the sentence scratched
 * into it a letter at a time. And at Pelinna, the same foil cut as an
 * ivy leaf, with the line Pelinna's tablet says. The Greek is read from
 * the page beside each plate; nothing is lettered that the page does not
 * already say.
 */
import { clamp01, fillOf, hash, line, mountPlate, seg, stroke, trace } from '../kit';
import type { Line } from '../kit';

const GOLD = '227,184,90';

/** The sheet's surface inside its outline: a slant of light, the marks of the hammer, the creases. */
function foil(c: CanvasRenderingContext2D, edge: Line, w: number, h: number, a: number, creases: number[][], seed: number) {
  c.save();
  c.beginPath(); trace(c, edge, 1); c.clip();
  const g = c.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, `rgba(${GOLD},${(0.26 * a).toFixed(3)})`); g.addColorStop(0.45, `rgba(${GOLD},${(0.09 * a).toFixed(3)})`); g.addColorStop(1, `rgba(${GOLD},${(0.2 * a).toFixed(3)})`);
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  /* hammer marks: small dints, lit on one side */
  const n = Math.round((w * h) / 520);
  for (let i = 0; i < n; i++) {
    const x = hash(seed + i * 1.37) * w, y = hash(seed + i * 2.91) * h, r = 2.5 + 4 * hash(seed + i * 5.3);
    c.strokeStyle = `rgba(255,236,180,${(0.16 * a).toFixed(3)})`; c.lineWidth = 0.8;
    c.beginPath(); c.arc(x, y, r, Math.PI * 0.9, Math.PI * 1.7); c.stroke();
    c.strokeStyle = `rgba(40,26,6,${(0.3 * a).toFixed(3)})`;
    c.beginPath(); c.arc(x, y, r, -0.1 * Math.PI, 0.7 * Math.PI); c.stroke();
  }
  /* creases: a dark line and a light one beside it */
  for (const k of creases) {
    c.strokeStyle = `rgba(30,20,4,${(0.45 * a).toFixed(3)})`; c.lineWidth = 1;
    c.beginPath(); c.moveTo(k[0], k[1]); c.lineTo(k[2], k[3]); c.stroke();
    c.strokeStyle = `rgba(255,240,196,${(0.3 * a).toFixed(3)})`;
    c.beginPath(); c.moveTo(k[0] + 1.2, k[1] + 0.6); c.lineTo(k[2] + 1.2, k[3] + 0.6); c.stroke();
  }
  c.restore();
}

/** Break the words over lines of the widths given, top to bottom. */
function wrap(c: CanvasRenderingContext2D, words: string[], widths: number[]) {
  const rows: string[] = [];
  let row = '', i = 0;
  for (const w of words) {
    const tryRow = row ? row + ' ' + w : w;
    if (row && c.measureText(tryRow).width > widths[Math.min(i, widths.length - 1)]) { rows.push(row); row = w; i++; } else row = tryRow;
  }
  if (row) rows.push(row);
  return rows;
}

/** The letters, cut with a point: each a little off the line, a dark stroke under a bright one. `p` is how many are cut so far. */
function scratch(c: CanvasRenderingContext2D, rows: string[], cx: number, y0: number, lead: number, size: number, p: number, a: number) {
  const total = rows.reduce((s, r) => s + r.replace(/ /g, '').length, 0), upto = p * total;
  let k = 0;
  c.textBaseline = 'alphabetic'; c.textAlign = 'left';
  rows.forEach((r, j) => {
    let x = cx - c.measureText(r).width / 2;
    const y = y0 + j * lead;
    for (const ch of Array.from(r)) {
      const adv = c.measureText(ch).width;
      if (ch !== ' ') {
        const on = clamp01(upto - k);
        if (on > 0) {
          c.save();
          c.translate(x + adv / 2, y + (hash(k * 3.1) - 0.5) * size * 0.14);
          c.rotate((hash(k * 7.7) - 0.5) * 0.14);
          c.fillStyle = `rgba(30,18,2,${(0.7 * a * on).toFixed(3)})`; c.fillText(ch, -adv / 2 + 0.8, 0.9);
          c.fillStyle = `rgba(255,238,188,${(0.96 * a * on).toFixed(3)})`; c.fillText(ch, -adv / 2, 0);
          c.restore();
        }
        k++;
      }
      x += adv;
    }
  });
}

function greekOf(cv: HTMLCanvasElement) {
  const el = cv.nextElementSibling?.querySelector('.gk') || null;
  const text = (el?.textContent || '').replace(/\s+/g, ' ').trim();
  return { words: text ? text.split(' ') : [], family: el ? getComputedStyle(el).fontFamily : 'serif' };
}

export function mountLeaves() {
  document.querySelectorAll<HTMLCanvasElement>('canvas[data-leaf]').forEach((cv) => {
    const ivy = cv.dataset.leaf === 'ivy', src = greekOf(cv);
    const plate = mountPlate(cv, (c, w, h, p) => {
      const pe = seg(p, 0, 0.3), pf = seg(p, 0.12, 0.45), pt = seg(p, 0.3, 1);
      if (!ivy) {
        /* the tablet: a sheet no wider than a hand, its edge uneven */
        const m = 6, x0 = m, x1 = w - m, y0 = m, y1 = h - m, edge = line();
        const jag = (i: number) => (hash(i * 2.3) - 0.5) * 3.2;
        edge.M(x0 + 3, y0 + jag(0));
        for (let i = 1; i <= 8; i++) edge.L(x0 + ((x1 - x0) * i) / 8, y0 + jag(i));
        for (let i = 1; i <= 4; i++) edge.L(x1 + jag(10 + i), y0 + ((y1 - y0) * i) / 4);
        for (let i = 1; i <= 8; i++) edge.L(x1 - ((x1 - x0) * i) / 8, y1 + jag(20 + i));
        for (let i = 1; i <= 3; i++) edge.L(x0 + jag(30 + i), y1 - ((y1 - y0) * i) / 4);
        edge.Z();
        const creases = [1, 2, 3].map((i) => [x0 + ((x1 - x0) * i) / 4 + jag(40 + i), y0, x0 + ((x1 - x0) * i) / 4 - jag(44 + i), y1]).concat([[x0, (y0 + y1) / 2 + 2, x1, (y0 + y1) / 2 - 2]]);
        foil(c, edge, w, h, pf, creases, 3);
        stroke(c, edge, pe, { rgb: GOLD, w: 1.1, a: 0.9, glow: 0.8 });
        const size = Math.max(15, Math.min(24, w / 16.5));
        c.font = `${size}px ${src.family}`;
        const rows = wrap(c, src.words, [w - 44]);
        const lead = Math.min(size * 1.55, (h - 30) / Math.max(1, rows.length));
        scratch(c, rows, w / 2, h / 2 - ((rows.length - 1) * lead) / 2 + size * 0.34, lead, size, pt, 1);
      } else {
        /* the ivy leaf: two lobes, a point, a stem */
        const s = Math.min(w, h * 1.02), cx = w / 2, T = h * 0.2, B = h * 0.97, edge = line();
        edge.M(cx, T).C(cx - s * 0.06, h * 0.07, cx - s * 0.45, h * 0.01, cx - s * 0.5, h * 0.29).C(cx - s * 0.53, h * 0.51, cx - s * 0.2, h * 0.6, cx - s * 0.07, h * 0.82).Q(cx - s * 0.03, h * 0.9, cx, B)
          .Q(cx + s * 0.03, h * 0.9, cx + s * 0.07, h * 0.82).C(cx + s * 0.2, h * 0.6, cx + s * 0.53, h * 0.51, cx + s * 0.5, h * 0.29).C(cx + s * 0.45, h * 0.01, cx + s * 0.06, h * 0.07, cx, T);
        const veins = [[cx, T, cx, B], [cx, T + 4, cx - s * 0.36, h * 0.26], [cx, T + 4, cx + s * 0.36, h * 0.26], [cx, h * 0.42, cx - s * 0.34, h * 0.5], [cx, h * 0.42, cx + s * 0.34, h * 0.5]];
        foil(c, edge, w, h, pf, veins, 11);
        stroke(c, edge, pe, { rgb: GOLD, w: 1.1, a: 0.9, glow: 0.8 });
        const stem = line().M(cx, T).Q(cx + s * 0.02, h * 0.08, cx + s * 0.13, h * 0.02);
        stroke(c, stem, pe, { rgb: GOLD, w: 1.4, a: 0.9, glow: 0.6 });
        fillOf(c, edge, GOLD, 0.03 * pf);
        const size = Math.max(15, Math.min(21, s / 10));
        c.font = `${size}px ${src.family}`;
        const rows = wrap(c, src.words, [s * 0.74, s * 0.6, s * 0.36, s * 0.3]);
        scratch(c, rows, cx, h * 0.24 + size, size * 1.5, size, pt, 1);
      }
    }, { from: 0.95, to: 0.62, still: true });
    /* the page's Greek face may arrive after the first paint */
    document.fonts?.ready.then(() => plate?.redraw());
  });
}
