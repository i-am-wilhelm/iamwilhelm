/**
 * The Reading Room: the lexicon on the desk.
 *
 * A papyrus roll lies open beside the list of readings, and a reed pen is
 * writing four headwords into it as the room comes into view: the words
 * the essays here turn on, each with the two things it means. A lamp burns
 * at its corner. The Greek is set in the site's own EB Garamond (the Greek
 * files in public/fonts, loaded here on demand).
 *
 * The words and their glosses are in ENTRIES; change them there.
 */
import { TAU, clamp01, hash, reach, reduce } from '../scroll-art/kit';
import { flame } from '../scroll-art/flame';
import { mountStage, rgba } from './stage';

const ENTRIES = [
  { n: 'α', word: 'φάρμακον', gloss: 'poison · cure' },
  { n: 'β', word: 'χάος', gloss: 'the gape' },
  { n: 'γ', word: 'σῶμα · σῆμα', gloss: 'body · tomb' },
  { n: 'δ', word: 'σύμπτωμα', gloss: 'coincidence · symptom' },
];
const INK = '29,27,24', RUBRIC = '138,47,34', SHADE = '70,52,24', GILT = '176,138,67';
const GREEK = "'IW Greek', 'EB Garamond', 'Garamond Fallback', Georgia, serif";

let fonts: Promise<unknown> | null = null;
function greek() {
  if (fonts || typeof FontFace !== 'function') return fonts;
  const faces = [
    new FontFace('IW Greek', "url('/fonts/eb-garamond-greek-wght-normal.woff2') format('woff2')", { weight: '400 800', unicodeRange: 'U+0370-03FF' }),
    new FontFace('IW Greek', "url('/fonts/eb-garamond-greek-ext-wght-normal.woff2') format('woff2')", { weight: '400 800', unicodeRange: 'U+1F00-1FFF' }),
  ];
  fonts = Promise.all(faces.map((f) => f.load().then((ok) => document.fonts.add(ok)))).catch(() => null);
  return fonts;
}

function roller(c: CanvasRenderingContext2D, x: number, y: number, w: number, r: number) {
  c.fillStyle = rgba(SHADE, 0.25); c.fillRect(x + 4, y + r * 0.7, w, r * 0.9);
  const g = c.createLinearGradient(0, y - r, 0, y + r);
  g.addColorStop(0, '#d9c79c'); g.addColorStop(0.3, '#f4e8c8'); g.addColorStop(0.7, '#cdb98a'); g.addColorStop(1, '#9d8858');
  c.fillStyle = g; c.fillRect(x, y - r, w, r * 2);
  c.strokeStyle = rgba(SHADE, 0.35); c.lineWidth = 0.8; c.strokeRect(x + 0.4, y - r + 0.4, w - 0.8, r * 2 - 0.8);
  for (const s of [-1, 1]) {
    const kx = s < 0 ? x - r * 0.9 : x + w + r * 0.9;
    const kg = c.createRadialGradient(kx - r * 0.3, y - r * 0.3, 0, kx, y, r * 0.95);
    kg.addColorStop(0, '#fbeec4'); kg.addColorStop(0.6, 'rgb(' + GILT + ')'); kg.addColorStop(1, '#5d4416');
    c.fillStyle = '#8a6a2c'; c.fillRect(Math.min(kx, s < 0 ? x : x + w), y - r * 0.45, r * 0.9, r * 0.9);
    c.beginPath(); c.arc(kx, y, r * 0.9, 0, TAU); c.fillStyle = kg; c.fill();
  }
}

export function mountDesk(cv: HTMLCanvasElement | null) {
  if (!cv) return;
  let p = reduce ? 1 : 0, last = 0;
  const stage = mountStage(cv, (c, w, h, t) => {
    const dt = Math.max(0, Math.min(0.1, t - last)); last = t;
    if (!reduce) { const goal = reach(cv, 0.9, 0.35); if (goal > p) p = Math.min(goal, p + dt * 0.3); }
    const pad = w * 0.14, sx = pad, sw = w - pad * 2, r = Math.max(9, w * 0.03), sy = r * 2.4, shh = h - sy * 2;
    /* lamplight on the desk */
    const lampX = sx + sw - w * 0.02, lampY = sy + shh * 0.9;
    const lg = c.createRadialGradient(lampX, lampY - h * 0.08, 0, lampX, lampY - h * 0.08, w * 0.9);
    lg.addColorStop(0, 'rgba(255,208,130,0.34)'); lg.addColorStop(1, 'rgba(255,208,130,0)');
    c.fillStyle = lg; c.fillRect(0, 0, w, h);
    /* the sheet and its shadow */
    c.save(); c.shadowColor = rgba(SHADE, 0.4); c.shadowBlur = 26; c.shadowOffsetY = 12; c.fillStyle = '#efe2c2'; c.fillRect(sx, sy, sw, shh); c.restore();
    const pg = c.createLinearGradient(sx, 0, sx + sw, 0);
    pg.addColorStop(0, '#e3d3ad'); pg.addColorStop(0.12, '#f3e8cc'); pg.addColorStop(0.8, '#efe2c2'); pg.addColorStop(1, '#dccba3');
    c.fillStyle = pg; c.fillRect(sx, sy, sw, shh);
    /* papyrus: strips laid across, strips laid down */
    for (let i = 0; i < 70; i++) { const y = sy + hash(i * 3.1) * shh; c.fillStyle = rgba(SHADE, 0.03 + hash(i + 9) * 0.05); c.fillRect(sx, y, sw, 0.8 + hash(i + 4) * 1.4); }
    for (let i = 0; i < 46; i++) { const x = sx + hash(i * 5.3 + 2) * sw; c.fillStyle = rgba(SHADE, 0.02 + hash(i + 19) * 0.04); c.fillRect(x, sy, 0.8 + hash(i + 14) * 1.2, shh); }
    const curl = (y0: number, y1: number) => { const cg = c.createLinearGradient(0, y0, 0, y1); cg.addColorStop(0, rgba(SHADE, 0.3)); cg.addColorStop(1, rgba(SHADE, 0)); c.fillStyle = cg; c.fillRect(sx, Math.min(y0, y1), sw, Math.abs(y1 - y0)); };
    curl(sy, sy + r * 2.2); curl(sy + shh, sy + shh - r * 2.2);
    /* the column of writing */
    const mx = sx + sw * 0.2, cw = sw * 0.68, rowH = (shh - r * 5) / ENTRIES.length, fs = Math.min(rowH * 0.36, cw * 0.15);
    c.fillStyle = rgba(RUBRIC, 0.55); c.fillRect(sx + sw * 0.145, sy + r * 2, 1, shh - r * 4);
    let penX = 0, penY = 0, writing = false;
    ENTRIES.forEach((e, i) => {
      const y = sy + r * 2.6 + i * rowH, q = clamp01(p * ENTRIES.length * 1.08 - i);
      c.textBaseline = 'alphabetic'; c.textAlign = 'left';
      c.font = '500 ' + (fs * 0.5).toFixed(1) + 'px ' + GREEK; c.fillStyle = rgba(RUBRIC, 0.9 * clamp01(q * 6));
      c.fillText(e.n, sx + sw * 0.07, y + fs * 0.92);
      if (q <= 0) return;
      c.font = '600 ' + fs.toFixed(1) + 'px ' + GREEK;
      const tw = Math.min(cw, c.measureText(e.word).width), q1 = clamp01(q / 0.65), q2 = clamp01((q - 0.6) / 0.4);
      c.save(); c.beginPath(); c.rect(mx - 2, y - fs * 0.3, (tw + 4) * q1, fs * 1.75); c.clip();
      c.fillStyle = rgba(INK, 0.94); c.fillText(e.word, mx, y + fs, cw); c.restore();
      c.font = 'italic 500 ' + (fs * 0.46).toFixed(1) + "px 'EB Garamond', Georgia, serif";
      const gw = c.measureText(e.gloss).width;
      c.save(); c.beginPath(); c.rect(mx - 2, y + fs * 1.15, (gw + 4) * q2, fs * 0.9); c.clip();
      c.fillStyle = 'rgba(96,70,22,0.95)'; c.fillText(e.gloss, mx, y + fs * 1.72); c.restore();
      if (i < ENTRIES.length - 1) { c.fillStyle = rgba(GILT, 0.6 * q2); c.fillRect(mx, y + rowH - fs * 0.34, cw * q2, 1); }
      if (q < 1) { writing = true; penX = q1 < 1 ? mx + tw * q1 : mx + gw * q2; penY = q1 < 1 ? y + fs * 0.95 : y + fs * 1.72; }
    });
    roller(c, sx - r * 0.5, sy, sw + r, r); roller(c, sx - r * 0.5, sy + shh, sw + r, r);
    /* the lamp: a clay saucer with a spout, and its flame */
    const ls = w * 0.085;
    c.beginPath(); c.ellipse(lampX + 3, lampY + ls * 0.5, ls * 1.25, ls * 0.26, 0, 0, TAU); c.fillStyle = rgba(SHADE, 0.3); c.fill();
    c.beginPath(); c.moveTo(lampX - ls * 1.5, lampY - ls * 0.12); c.quadraticCurveTo(lampX - ls * 0.9, lampY - ls * 0.3, lampX - ls * 0.6, lampY - ls * 0.28);
    c.quadraticCurveTo(lampX, lampY - ls * 0.62, lampX + ls * 0.7, lampY - ls * 0.3); c.quadraticCurveTo(lampX + ls * 1.2, lampY, lampX + ls * 0.7, lampY + ls * 0.36);
    c.quadraticCurveTo(lampX, lampY + ls * 0.6, lampX - ls * 0.7, lampY + ls * 0.34); c.quadraticCurveTo(lampX - ls * 1.3, lampY + ls * 0.2, lampX - ls * 1.5, lampY - ls * 0.12); c.closePath();
    const tg = c.createLinearGradient(lampX - ls, lampY - ls * 0.5, lampX + ls, lampY + ls * 0.5);
    tg.addColorStop(0, '#d89464'); tg.addColorStop(0.5, '#b56a40'); tg.addColorStop(1, '#7c4124');
    c.fillStyle = tg; c.fill(); c.strokeStyle = 'rgba(70,30,12,0.6)'; c.lineWidth = 1; c.stroke();
    c.beginPath(); c.ellipse(lampX + ls * 0.1, lampY - ls * 0.12, ls * 0.32, ls * 0.1, 0, 0, TAU); c.fillStyle = 'rgba(40,18,8,0.75)'; c.fill();
    c.beginPath(); c.arc(lampX + ls * 1.02, lampY + ls * 0.02, ls * 0.3, -1.2, 1.4); c.strokeStyle = '#8a4a2a'; c.lineWidth = ls * 0.12; c.stroke();
    flame(c, lampX - ls * 1.42, lampY - ls * 0.16, ls * 1.25, t, { rgb: '226,120,40', core: '255,214,130', wick: '60,30,14', seed: 4, halo: 0, w: 1.6 });
    c.globalCompositeOperation = 'lighter';
    const fg = c.createRadialGradient(lampX - ls * 1.42, lampY - ls * 0.8, 0, lampX - ls * 1.42, lampY - ls * 0.8, ls * 2.4);
    fg.addColorStop(0, 'rgba(255,190,90,0.5)'); fg.addColorStop(1, 'rgba(255,190,90,0)');
    c.fillStyle = fg; c.fillRect(lampX - ls * 4, lampY - ls * 3.4, ls * 5.2, ls * 5.2);
    c.globalCompositeOperation = 'source-over';
    /* the reed pen: at the letter while it writes, laid across the foot of the sheet after */
    const rest = !writing, px = rest ? sx + sw * 0.3 : penX, py = rest ? sy + shh * 0.93 : penY, ang = rest ? -0.16 : -1.02 + Math.sin(t * 9) * 0.03, len = w * 0.42;
    c.save(); c.translate(px, py); c.rotate(ang);
    c.fillStyle = rgba(SHADE, 0.22); c.fillRect(6, 5, len, 4);
    const rg = c.createLinearGradient(0, -3.5, 0, 3.5); rg.addColorStop(0, '#e8cf8e'); rg.addColorStop(0.5, '#c59f52'); rg.addColorStop(1, '#8a6a2c');
    c.beginPath(); c.moveTo(0, 0); c.lineTo(14, -3.5); c.lineTo(len, -3); c.lineTo(len, 3); c.lineTo(14, 3.5); c.closePath(); c.fillStyle = rg; c.fill();
    c.strokeStyle = 'rgba(70,50,16,0.6)'; c.lineWidth = 0.8; c.stroke();
    c.beginPath(); c.moveTo(0, 0); c.lineTo(9, -2.2); c.lineTo(9, 2.2); c.closePath(); c.fillStyle = rgba(INK, 0.9); c.fill();
    for (const k of [0.34, 0.62]) { c.fillStyle = 'rgba(70,50,16,0.5)'; c.fillRect(len * k, -3.3, 1.5, 6.6); }
    c.restore();
  }, { fps: 30 });
  greek()?.then(() => stage?.redraw());
  cv.closest('.wr__desk')?.classList.add('is-art');
}
