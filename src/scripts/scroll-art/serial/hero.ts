/**
 * The hero: the heart the trace comes from. An anatomical plate stands in
 * the column the title leaves empty (above the strip on a phone), three
 * electrodes on it, their lead running down into the strip, where it writes
 * the trace that becomes the barcode. The heart beats when the trace does.
 */
import { C, TAU, clamp01, ecg, gs, hash, host, layer, lead, lerp, spl, still, tx } from './pen';
import type { Ctx } from './pen';
import { HEART, heart } from './heart';

const LABELS: [string, number, number, number, number][] = [
  /* name, the part (heart space), the label (heart space, x outside 0..400) */
  ['SUP. VENA CAVA', 66, 60, -26, 36],
  ['R. ATRIUM', 52, 176, -26, 150],
  ['R. CORONARY A.', 88, 276, -26, 262],
  ['R. VENTRICLE', 150, 356, -26, 372],
  ['AORTA', 236, 60, 426, 30],
  ['PULM. TRUNK', 300, 104, 426, 104],
  ['L. AURICLE', 350, 180, 426, 178],
  ['ANT. DESC. A.', 290, 300, 426, 262],
  ['L. VENTRICLE', 332, 370, 426, 346],
  ['APEX', 296, 468, 426, 438],
];

export function mountHero() {
  const hp = document.getElementById('heartplate') as HTMLCanvasElement | null;
  const strip = document.getElementById('pulse') as HTMLCanvasElement | null;
  const hc = hp ? hp.getContext('2d') : null;
  if (!hp || !hc || !strip) return;
  const wide = window.matchMedia('(min-width: 900px)');
  let W = 0, H = 0, dpr = 1, off = 0;
  const place = () => {
    hp.style.height = wide.matches ? Math.max(220, strip.offsetTop - hp.offsetTop + 1) + 'px' : '';
    const r = hp.getBoundingClientRect(), pr = strip.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
    hp.width = Math.round(W * dpr); hp.height = Math.round(H * dpr);
    off = r.left - pr.left;
  };
  place();
  if ('ResizeObserver' in window) new ResizeObserver(() => { place(); if (still) host.redraw(); }).observe(strip);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { place(); if (still) host.redraw(); });

  function plate(c: Ctx, beat: number) {
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
    c.lineJoin = 'round'; c.lineCap = 'round';
    const side = W > 400 ? 112 : 84, fs = W > 400 ? 11.5 : 9.5;
    const s = Math.min((W - side * 2) / HEART[0], (H - 96) / HEART[1]);
    const hx = (W - HEART[0] * s) / 2, hy = Math.max(26, (H - HEART[1] * s) / 2 - 18);
    const cx = wide.matches ? W * 0.5 : 7, by = hy + HEART[1] * s;
    /* the leads: right arm, left arm, left leg, as three electrodes on the heart itself */
    const el = [[62, 210], [338, 196], [286, 470]].map((p) => [hx + p[0] * s, hy + p[1] * s]);
    c.save();
    c.translate(hx + 200 * s, hy + 243 * s); c.scale(s * (1 + 0.028 * beat), s * (1 + 0.028 * beat)); c.translate(-200, -243);
    layer(c, 'hero.heart', 'h', [0, 0, HEART[0], HEART[1]], heart, 1.06);
    c.restore();
    c.font = '400 ' + fs + 'px "Courier Prime",monospace';
    LABELS.forEach((l) => lead(c, hx + l[1] * s, hy + (l[2] + 14) * s, l[3] < 0 ? hx - 8 : hx + 400 * s + 8, hy + (l[4] + 14) * s, l[0], fs, { col: C('soft') }));
    tx(c, 'FIG. 1', 0, 13, fs + 1, C('ink'), { w: 700 });
    tx(c, 'THE HEART, FROM THE FRONT', 0, 13 + fs + 4, fs, C('soft'));
    /* the lead wires, in the one red, gathered into a cable that leaves by the bottom edge */
    const jy = Math.min(H - 16, by + 34);
    c.strokeStyle = C('acc'); c.lineWidth = 1.5;
    /* each wire goes round the heart, never across it */
    const P = (x: number, y: number) => [hx + x * s, hy + y * s];
    const routes = [
      [el[0], P(-14, 330), [lerp(hx + 110 * s, cx, 0.7), by + 8], [cx, jy]],
      [el[1], P(420, 300), P(372, 452), [lerp(hx + 330 * s, cx, 0.5), by + 22], [cx, jy]],
      [el[2], [lerp(el[2][0], cx, 0.5), by + 14], [cx, jy]],
    ];
    routes.forEach((r) => c.stroke(spl(r, false)));
    c.beginPath(); c.moveTo(cx, jy); c.lineTo(cx, H + 2); c.stroke();
    el.forEach((e) => { c.fillStyle = C('sheet'); c.beginPath(); c.arc(e[0], e[1], 4.6, 0, TAU); c.fill(); c.strokeStyle = C('acc'); c.lineWidth = 1.6; c.stroke(); c.fillStyle = C('acc'); c.beginPath(); c.arc(e[0], e[1], 1.7, 0, TAU); c.fill(); });
    c.fillStyle = C('acc'); c.fillRect(cx - 3.5, jy - 3.5, 7, 7);
    tx(c, 'LEAD II', cx + 14, jy + 5, fs, C('acc'), { w: 700 });
  }

  host.hero = (c, w, h, t) => {
    const x0 = 22, split = w * 0.6, beats = Math.max(2, Math.round((split - x0) / 200));
    const head = still ? 1.2 : (t * 0.11 + 1) % 1.25, end = Math.min(split, x0 + (w - x0) * head), base = h * 0.72, amp = h * 0.56, bw = 7;
    const yAt = (x: number) => base - amp * ecg(((x - x0) / (split - x0)) * beats);
    c.lineJoin = 'round'; c.lineCap = 'round'; c.lineWidth = 2.5; c.strokeStyle = C('ink', 0.2); c.beginPath();
    for (let x = x0; x <= split; x += 2) { if (x === x0) c.moveTo(x, yAt(x)); else c.lineTo(x, yAt(x)); }
    c.stroke();
    c.strokeStyle = C('ink'); c.beginPath();
    for (let x = x0; x <= end; x += 2) { if (x === x0) c.moveTo(x, yAt(x)); else c.lineTo(x, yAt(x)); }
    c.stroke();
    const n = Math.floor((w - split) / bw);
    for (let i = 0; i < n; i++) {
      const bx = split + i * bw, v = Math.abs(ecg((i / n) * beats + 0.12)) + 0.5 * hash(i + 2);
      c.fillStyle = C('ink', bx > x0 + (w - x0) * head ? 0.2 : 1);
      c.fillRect(bx, h * 0.16, Math.min(bw - 1.5, 1.5 + 4.5 * clamp01(v)), h * 0.68);
    }
    /* the lead comes in from the plate, runs under the rule to the pen at the left, and the pen writes */
    const cin = wide.matches ? off + W * 0.5 : off + 7;
    c.strokeStyle = C('acc'); c.lineWidth = 1.5; c.beginPath();
    c.moveTo(cin, -2); c.lineTo(cin, 5); c.lineTo(8, 5); c.lineTo(8, base); c.stroke();
    c.fillStyle = C('ink');
    for (let x = 70; x < cin - 20; x += 90) c.fillRect(x, 2.5, 1.5, 5);
    c.fillStyle = C('sheet'); c.beginPath(); c.arc(8, base, 6.5, 0, TAU); c.fill(); c.strokeStyle = C('ink'); c.lineWidth = 1.6; c.stroke();
    c.strokeStyle = C('ink'); c.lineWidth = 2; c.beginPath(); c.moveTo(8, base); c.lineTo(x0, base); c.stroke();
    c.fillStyle = C('acc'); c.beginPath(); c.arc(8, base, 2.4, 0, TAU); c.fill();
    const hx = x0 + (w - x0) * head;
    if (!still && head < 1) { c.fillStyle = C('acc'); c.beginPath(); c.arc(hx, hx < split ? yAt(hx) : h * 0.5, 4.5, 0, TAU); c.fill(); }
    /* the heart contracts as the pen passes each R wave, and keeps time while the bars print */
    const u = ((hx - x0) / (split - x0)) * beats;
    plate(hc, still ? 0 : gs(u - Math.floor(u), 0.44, 0.07));
  };
}
