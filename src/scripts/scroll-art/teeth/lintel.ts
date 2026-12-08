/**
 * Questions Wearing Teeth: the lintel. A doorway of dressed stone: two
 * jambs laid in courses, one great block across them, and the words cut
 * into it letter by letter as the reader comes to their line. The lamp is
 * below, so the light rakes upward: every cut has a bright wall and a dark
 * one, and the block's underside is the brightest thing on it.
 */
import { env } from './env';
import { phrase, reach } from '../kit';
import { bump } from './bump';
import { clamp, hash, rgb, ss } from './pen';

const WORDS = 'VOCATVS ATQVE NON VOCATVS DEVS ADERIT';
let rL: Range | null | undefined, rC: Range | null | undefined;
function geom() {
  const e = env(), { W, H } = e, cx = e.stageX, fy = e.floorAt(cx, e.S.s, 1), w = e.wide ? W * 0.32 : W * 0.86, top = H * 0.3;
  const lh = Math.max(H * 0.07, w * 0.115), pw = w * 0.12;
  return { cx, fy, w, top, lh, pw };
}
function when(s: number) {
  if (rL === undefined) rL = phrase(document.querySelector('#ceiling'), 'The lamp works three ways');
  return reach(rL ?? null, 1.0, 0.7) * (1 - ss(3.94, 4.06, s));
}
export function lintel(s: number, front: boolean) {
  if (s < 3.3 || s > 4.1) return;
  const a = when(s); if (a < 0.01) return;
  const e = env(), c = e.ctx, g = geom(), { cx, fy, w, top, lh, pw } = g, L = e.lampPos(), lr = e.lampR(s);
  const x0 = cx - w / 2, x1 = cx + w / 2, lt = top - lh;
  c.save(); c.globalAlpha = a;
  /* in the bumper after it the reader walks at the doorway: it comes on until its dark is all there is */
  const zp = bump['the-lintel'] || 0; if (zp > 0) { const z = 1 + 2.6 * zp * zp, py = (top + fy) / 2 + (fy - top) * 0.2; c.translate(cx, py); c.scale(z, z); c.translate(-cx, -py); }
  if (!front) {
    /* the way through: darker than the dark */
    const dg = c.createLinearGradient(0, top, 0, fy); dg.addColorStop(0, 'rgb(2,1,3)'); dg.addColorStop(1, 'rgb(12,8,10)');
    c.fillStyle = dg; c.fillRect(x0 + pw, top, w - pw * 2, fy - top + 2);
    /* jambs, course by course, each stone its own grey */
    for (const side of [0, 1]) {
      const jx = side ? x1 - pw : x0; let y = fy, i = 0;
      while (y > top + 1) {
        const hgt = Math.min(y - top, (fy - top) * (0.13 + 0.06 * hash(i * 3.1 + side * 7))), v = hash(i * 5.3 + side * 11);
        c.fillStyle = rgb([70 + v * 22, 56 + v * 16, 50 + v * 14]); c.fillRect(jx - (i % 2 ? pw * 0.03 : 0), y - hgt, pw * (i % 2 ? 1.06 : 1), hgt);
        /* the inner face catches the lamp */
        const ig = c.createLinearGradient(side ? jx : jx + pw, 0, side ? jx + pw * 0.5 : jx + pw * 0.5, 0); ig.addColorStop(0, 'rgba(255,196,130,.5)'); ig.addColorStop(1, 'rgba(255,196,130,0)');
        c.fillStyle = ig; c.fillRect(jx, y - hgt, pw, hgt);
        c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(jx - pw * 0.04, y - hgt, pw * 1.08, 1.4);
        /* chisel marks */
        c.strokeStyle = 'rgba(0,0,0,.2)'; c.lineWidth = 1; c.beginPath();
        for (let k = 0; k < 7; k++) { const mx = jx + pw * (0.12 + 0.76 * hash(i * 9 + k + side)), my = y - hgt * (0.2 + 0.6 * hash(i * 4 + k * 3 + side)); c.moveTo(mx, my); c.lineTo(mx + pw * 0.08, my - pw * 0.06); }
        c.stroke();
        y -= hgt; i++;
      }
    }
    /* the block across them, wider than the opening, with a fillet along its foot */
    c.fillStyle = 'rgb(74,58,52)'; c.beginPath(); c.moveTo(x0 - pw * 0.34, top); c.lineTo(x0 - pw * 0.22, lt); c.lineTo(x1 + pw * 0.22, lt); c.lineTo(x1 + pw * 0.34, top); c.closePath(); c.fill();
    c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(x0 - pw * 0.3, top - lh * 0.12, w + pw * 0.6, 1.5);
    c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(x0 + pw, top, w - pw * 2, lh * 0.1);
  } else {
    /* seen from under: the underside lit, the face falling away into the dark above */
    const d = Math.hypot(cx - L.x, top - L.y), near = clamp(1.5 - d / (lr * 2.4), 0.35, 1);
    const fg = c.createLinearGradient(0, top, 0, lt); fg.addColorStop(0, rgb([150, 108, 78], 0.62 * near)); fg.addColorStop(0.5, rgb([92, 66, 54], 0.42 * near)); fg.addColorStop(1, rgb([52, 38, 36], 0.22 * near));
    c.fillStyle = fg; c.beginPath(); c.moveTo(x0 - pw * 0.34, top); c.lineTo(x0 - pw * 0.22, lt); c.lineTo(x1 + pw * 0.22, lt); c.lineTo(x1 + pw * 0.34, top); c.closePath(); c.fill();
    c.fillStyle = rgb([255, 206, 150], 0.7 * near); c.fillRect(x0 - pw * 0.34, top - 1.2, w + pw * 0.68, 1.6);
    c.fillStyle = rgb([0, 0, 0], 0.35); c.fillRect(x0 - pw * 0.3, top - lh * 0.12, w + pw * 0.6, 1.2);
    /* a crack, because it has been there a long time */
    c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x0 + w * 0.81, lt); c.lineTo(x0 + w * 0.8, lt + lh * 0.3); c.lineTo(x0 + w * 0.825, lt + lh * 0.52); c.lineTo(x0 + w * 0.815, top - lh * 0.12); c.stroke();
    /* the letters: each one cut, each cut with a dark wall toward the lamp and a lit one away from it */
    if (rC === undefined) rC = phrase(document.querySelector('#ceiling'), 'Cut over the doorway ahead');
    const p = reach(rC ?? null, 1.02, 0.55);
    const fs = Math.min(w / 30, lh * 0.38), ty = lt + lh * 0.46;
    c.font = '600 ' + fs.toFixed(1) + 'px ' + e.SERIF; c.textAlign = 'left'; c.textBaseline = 'middle';
    const sp = fs * 0.14, ws = Array.from(WORDS).map((ch) => c.measureText(ch).width + sp), total = ws.reduce((m, v) => m + v, 0) - sp;
    let dx = L.x - cx, dy = L.y - ty; const dl = Math.hypot(dx, dy) || 1; dx /= dl; dy /= dl;
    const cut = Math.max(0.8, fs * 0.07), n = WORDS.length, shown = (e.reduce ? (p > 0.5 ? 1 : 0) : p) * (n + 1);
    let x = cx - total / 2;
    for (let i = 0; i < n; i++) {
      const la = clamp(shown - i); if (la > 0.01 && WORDS[i] !== ' ') {
        c.fillStyle = rgb([255, 226, 176], la * Math.max(0.75, near)); c.fillText(WORDS[i], x - dx * cut, ty - dy * cut);
        c.fillStyle = rgb([0, 0, 0], 0.95 * la); c.fillText(WORDS[i], x + dx * cut, ty + dy * cut);
        c.fillStyle = rgb([34, 24, 22], la); c.fillText(WORDS[i], x, ty);
        /* dust still falling from the letter just cut */
        if (la < 1 && !e.reduce) { c.fillStyle = rgb([255, 214, 160], 0.7 * (1 - la)); for (let k = 0; k < 4; k++) c.fillRect(x + ws[i] * hash(i * 7 + k), ty + fs * 0.4 + la * lh * (0.4 + hash(k + i)), 1.2, 1.2); }
      }
      x += ws[i];
    }
  }
  c.restore();
}
