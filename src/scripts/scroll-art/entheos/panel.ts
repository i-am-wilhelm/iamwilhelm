// @ts-nocheck
/* ==========================================================================
   Red-figure panels. Each myth is painted the way an Attic workshop would
   have painted it: figures reserved in the clay on a black-glazed ground,
   black relief lines for contours and folds, dilute glaze for the finer
   anatomy, added white for old men's hair, names painted beside the
   figures. The possessed figure is lit gold from inside: the god's light
   crossing into the pot.
   A panel is drawn once into its own canvas (1000 x 560 units) and the
   stage shows it on the curve of a turning pot.
   ========================================================================== */
import { FIG } from './fig';
export const PANELS = (() => {
  const TAU = Math.PI * 2;
  const CLAY = '#c8683a', CLAY_HI = '#e39561', GLAZE = '#0d0908', LINE = '#140b08', DIL = 'rgba(96,42,18,.65)', RED = '#a23a22', WHITE = 'rgba(244,234,214,.92)';
  const PW = 1000, PH = 560;

  function spl(P, closed = true, n = 10) { return FIG.spline(P, n, closed); }
  function pathOf(x, P, closed = true) { x.beginPath(); P.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); if (closed) x.closePath(); }
  const fillS = (x, P, col) => { pathOf(x, spl(P)); x.fillStyle = col; x.fill(); };
  const lineS = (x, P, w = 1.6, col = LINE, closed = true) => { pathOf(x, spl(P, closed), closed); x.strokeStyle = col; x.lineWidth = w; x.lineJoin = 'round'; x.lineCap = 'round'; x.stroke(); };
  const lines = (x, L, w = 1, col = LINE) => { for (const P of L) lineS(x, P, w, col, false); };

  /* the clay, lit from the upper left, darker toward the edges of a form */
  function clay(x, P, glow, straight) {
    const Q = straight ? P : spl(P); pathOf(x, Q);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [a, b] of Q) { if (a < x0) x0 = a; if (a > x1) x1 = a; if (b < y0) y0 = b; if (b > y1) y1 = b; }
    const g = x.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, CLAY_HI); g.addColorStop(0.55, CLAY); g.addColorStop(1, '#a9542d');
    x.fillStyle = g; x.fill();
    if (glow) { x.save(); x.clip(); x.globalCompositeOperation = 'lighter'; const r = Math.max(x1 - x0, y1 - y0) * 0.75, gg = x.createRadialGradient(glow[0], glow[1], 0, glow[0], glow[1], r); gg.addColorStop(0, 'rgba(255,236,150,.95)'); gg.addColorStop(0.35, 'rgba(255,196,90,.45)'); gg.addColorStop(1, 'rgba(255,170,60,0)'); x.fillStyle = gg; x.fillRect(x0 - 10, y0 - 10, x1 - x0 + 20, y1 - y0 + 20); x.restore(); }
    if (straight) { pathOf(x, P); x.strokeStyle = LINE; x.lineWidth = 1.7; x.lineJoin = 'miter'; x.stroke(); } else lineS(x, P, 1.7);
  }
  function letters(x, word, pts, size, col = RED) {
    x.save(); x.fillStyle = col; x.font = '600 ' + size + "px 'Literata',Georgia,serif"; x.textAlign = 'center'; x.textBaseline = 'middle';
    [...word].forEach((ch, i) => { const [a, b, r = 0] = pts(i); x.save(); x.translate(a, b); x.rotate(r); x.fillText(ch, 0, 0); x.restore(); });
    x.restore();
  }

  /* ---------- borders ---------- */
  function frame(x) {
    x.fillStyle = GLAZE; x.fillRect(0, 0, PW, PH);
    /* the lustre of good glaze */
    const g = x.createLinearGradient(0, 0, PW, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.42, 'rgba(255,240,220,.05)'); g.addColorStop(0.5, 'rgba(255,240,220,.1)'); g.addColorStop(0.58, 'rgba(255,240,220,.05)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, PW, PH);
    /* tongues above */
    x.fillStyle = CLAY; x.fillRect(20, 14, PW - 40, 34);
    for (let i = 0; i < 40; i++) { const cx = 32 + i * 24.2; x.fillStyle = i % 2 ? GLAZE : RED; x.beginPath(); x.moveTo(cx - 9, 16); x.lineTo(cx + 9, 16); x.lineTo(cx + 9, 32); x.quadraticCurveTo(cx, 47, cx - 9, 32); x.closePath(); x.fill(); }
    x.fillStyle = GLAZE; x.fillRect(20, 46, PW - 40, 3);
    /* meander and saltire squares below */
    const y0 = 504, h = 40;
    x.fillStyle = CLAY; x.fillRect(20, y0, PW - 40, h);
    x.strokeStyle = GLAZE; x.lineWidth = 4.2; x.lineCap = 'square';
    let cx = 30;
    for (let i = 0; cx < PW - 60; i++) {
      if (i % 4 === 3) { x.strokeRect(cx, y0 + 6, 28, 28); x.beginPath(); x.moveTo(cx, y0 + 6); x.lineTo(cx + 28, y0 + 34); x.moveTo(cx + 28, y0 + 6); x.lineTo(cx, y0 + 34); x.stroke(); cx += 38; continue; }
      x.beginPath(); x.moveTo(cx, y0 + 34); x.lineTo(cx, y0 + 6); x.lineTo(cx + 28, y0 + 6); x.lineTo(cx + 28, y0 + 28); x.lineTo(cx + 9, y0 + 28); x.lineTo(cx + 9, y0 + 14); x.lineTo(cx + 19, y0 + 14); x.lineTo(cx + 19, y0 + 21); x.stroke();
      x.beginPath(); x.moveTo(cx + 28, y0 + 34); x.lineTo(cx + 38, y0 + 34); x.stroke(); cx += 38;
    }
    x.fillStyle = GLAZE; x.fillRect(20, y0 - 3, PW - 40, 3);
  }

  /* ---------- Cassandra ---------- */
  function cassandra(x) {
    frame(x);
    /* the porch of the house of Atreus: two Doric columns, the beam, the door */
    clay(x, [[56, 96], [250, 96], [250, 132], [56, 132]], null, true);
    for (let i = 0; i < 8; i++) { x.fillStyle = LINE; x.fillRect(66 + i * 23, 112, 10, 16); x.fillStyle = CLAY; x.fillRect(68 + i * 23, 114, 2, 12); x.fillRect(72 + i * 23, 114, 2, 12); }
    clay(x, [[50, 96], [153, 60], [256, 96]], null, true);
    x.fillStyle = RED; x.beginPath(); x.arc(153, 82, 6, 0, TAU); x.fill();
    for (const cx of [74, 232]) {
      clay(x, [[cx - 11, 148], [cx + 11, 148], [cx + 13, 502], [cx - 13, 502]], null, true);
      clay(x, [[cx - 21, 132], [cx + 21, 132], [cx + 13, 148], [cx - 13, 148]], null, true);
      for (const f of [-6, 0, 6]) lines(x, [[[cx + f, 152], [cx + f * 1.15, 498]]], 0.8, DIL);
    }
    clay(x, [[100, 196], [206, 196], [206, 502], [100, 502]], null, true);
    x.fillStyle = '#2a1610'; x.fillRect(108, 204, 44, 298); x.fillRect(154, 204, 44, 298);
    for (let r = 0; r < 7; r++) for (const c of [130, 176]) { x.fillStyle = CLAY; x.beginPath(); x.arc(c, 228 + r * 40, 2.6, 0, TAU); x.fill(); }
    x.strokeStyle = CLAY; x.lineWidth = 1.6; for (const c of [146, 160]) { x.beginPath(); x.arc(c, 350, 6, 0, TAU); x.stroke(); }

    /* the two elders of the chorus, facing her, old men in mantles on staffs */
    elder(x, 742, false);
    elder(x, 880, true);

    /* Cassandra: rushing forward, arms flung up, hair loose; the god is in her */
    const glow = [455, 255];
    /* the laurel she has torn from her brow, thrown up behind */
    x.save(); x.strokeStyle = LINE; x.lineWidth = 1.6; x.beginPath(); x.moveTo(372, 114); x.quadraticCurveTo(338, 80, 300, 70); x.stroke();
    for (let i = 0; i < 9; i++) { const t = i / 8, px = 372 - t * 72, py = 114 - t * 40 - Math.sin(t * 3) * 4; for (const s of [-1, 1]) { x.save(); x.translate(px, py); x.rotate(-2.4 + s * 0.7); x.fillStyle = CLAY; x.beginPath(); x.ellipse(9, 0, 10, 3.6, 0, 0, TAU); x.fill(); x.strokeStyle = LINE; x.lineWidth = 1; x.stroke(); x.restore(); } }
    x.restore();
    /* hair streaming behind: black mass with a reserved edge, wavy strands */
    const hair = [[434, 120], [418, 121], [404, 130], [392, 148], [380, 174], [366, 204], [352, 234], [344, 254], [358, 246], [364, 258], [376, 240], [384, 252], [394, 230], [404, 212], [416, 190], [425, 166], [429, 146]];
    fillS(x, hair, CLAY); x.save(); x.translate(1.6, 0.8); fillS(x, hair.map(([a, b]) => [a + (a - 400) * -0.02, b + (b - 170) * -0.02]), GLAZE); x.restore();
    lines(x, [[[426, 126], [404, 140], [384, 178], [360, 236]], [[428, 140], [410, 160], [392, 200], [372, 244]], [[428, 156], [414, 184], [398, 226], [384, 248]]], 0.9, '#3a2017');
    /* the far arm, flung up behind, holding her staff */
    clay(x, [[422, 200], [404, 174], [392, 140], [384, 112], [377, 100], [372, 92], [379, 90], [388, 102], [396, 112], [404, 140], [416, 168], [434, 196]], glow);
    x.strokeStyle = LINE; x.lineWidth = 3; x.beginPath(); x.moveTo(380, 70); x.lineTo(366, 210); x.stroke();
    /* the chiton: long, belted, an overfold to the hip, the hem flying behind */
    const dress = [[422, 192], [470, 190], [484, 214], [486, 246], [476, 270], [486, 300], [502, 352], [516, 404], [530, 456], [540, 494], [508, 494], [498, 480], [470, 492], [440, 482], [412, 494], [386, 486], [364, 470], [356, 440], [352, 400], [370, 350], [392, 300], [404, 268], [408, 236]];
    clay(x, dress, glow);
    /* overfold hem, zigzag */
    const ap = []; for (let i = 0; i <= 10; i++) ap.push([398 + i * 9.4, 318 + (i % 2 ? 9 : 0) - i * 1.2]);
    lines(x, [ap], 1.4);
    lines(x, [[[408, 268], [480, 272]], [[408, 274], [478, 278]]], 1.6);
    /* folds: long relief lines, the skirt swept by the run */
    const folds = [];
    for (let i = 0; i < 13; i++) { const t = i / 12, xa = 372 + t * 130, xb = 364 + t * 168; folds.push([[xa + 18, 330 - t * 8], [lerp(xa, xb, 0.5) + 6, 410], [xb, 488 - Math.sin(t * 9) * 6]]); }
    lines(x, folds, 0.9);
    const ufolds = []; for (let i = 0; i < 6; i++) ufolds.push([[430 + i * 8, 196], [425 + i * 10, 230], [420 + i * 11, 262]]);
    lines(x, ufolds, 0.8, DIL);
    /* swallow-tail hem fluttering at the back */
    lines(x, [[[364, 470], [348, 486], [362, 482], [356, 498], [374, 486]]], 1.2);
    /* neck and head, in profile, mouth open: she is crying it out */
    clay(x, [[440, 176], [454, 176], [458, 194], [438, 196]], glow);
    const head = [[432, 124], [446, 118], [458, 124], [464, 136], [466, 146], [474, 157], [468, 160], [466, 165], [470, 170], [463, 172], [462, 178], [455, 184], [444, 184], [434, 176], [428, 160], [428, 140]];
    clay(x, head, [452, 150]);
    /* hair over the crown, a fillet */
    fillS(x, [[430, 124], [444, 116], [460, 122], [462, 132], [448, 132], [436, 140], [430, 152], [426, 140]], GLAZE);
    lines(x, [[[431, 128], [446, 122], [460, 128]]], 1.8, RED);
    /* eye (frontal, as the painters drew it in a profile), brow, ear */
    x.strokeStyle = LINE; x.lineWidth = 1.2; x.beginPath(); x.moveTo(453, 145); x.quadraticCurveTo(458, 141, 463, 145); x.quadraticCurveTo(458, 148, 453, 145); x.stroke(); x.fillStyle = LINE; x.beginPath(); x.arc(459, 145, 1.6, 0, TAU); x.fill();
    lines(x, [[[449, 139], [458, 136], [465, 139]]], 1.1);
    lines(x, [[[442, 150], [446, 156], [442, 162]]], 1, DIL);
    /* the near arm, up and forward, the hand open toward the old men */
    clay(x, [[464, 198], [486, 180], [500, 156], [512, 130], [520, 112], [526, 100], [534, 96], [540, 98], [536, 106], [546, 104], [544, 110], [534, 116], [524, 128], [514, 156], [500, 186], [480, 212]], glow);
    lines(x, [[[534, 101], [526, 112]], [[539, 104], [530, 114]]], 0.8);
    /* feet: one planted, one on its toes behind */
    clay(x, [[506, 486], [532, 488], [548, 494], [544, 500], [508, 500]], glow);
    clay(x, [[392, 488], [410, 482], [426, 494], [420, 500], [398, 500]], glow);
    /* her name, painted in a column before her face */
    letters(x, 'ΚΑΣΑΝΔΡΑ', (i) => [586, 116 + i * 26, 0], 22);
    /* the old men named too, small and retrograde as some painters did */
    letters(x, 'ΓΕΡΟΝΤΕΣ', (i) => [690 + i * 20, 84, 0], 17);
  }

  function elder(x, cx, bowed) {
    const s = bowed ? 1 : 0;
    /* the mantle wraps all of him; one shoulder up, the staff under the arm */
    x.strokeStyle = LINE; x.lineWidth = 3.2; x.beginPath(); x.moveTo(cx - 52 + s * 8, 498); x.lineTo(cx - 34 + s * 6, 214 + s * 10); x.stroke();
    const head = [[cx - 2, 150 + s * 16], [cx - 18, 146 + s * 16], [cx - 28, 156 + s * 16], [cx - 31, 166 + s * 16], [cx - 38, 178 + s * 16], [cx - 31, 181 + s * 16], [cx - 30, 192 + s * 16], [cx - 18, 196 + s * 16], [cx - 4, 192 + s * 16], [cx + 6, 176 + s * 16], [cx + 6, 160 + s * 16]];
    const body = [[cx - 30, 200 + s * 14], [cx + 14, 194 + s * 12], [cx + 34, 226], [cx + 40, 300], [cx + 34, 400], [cx + 40, 492], [cx - 26, 494], [cx - 24, 420], [cx - 40, 340], [cx - 44, 260]];
    clay(x, body);
    /* the mantle's folds: diagonals across the chest, verticals below */
    const f = []; for (let i = 0; i < 7; i++) f.push([[cx - 40 + i * 4, 236 + i * 6], [cx + 30, 210 + i * 14]]);
    for (let i = 0; i < 8; i++) f.push([[cx - 30 + i * 9, 320], [cx - 24 + i * 8.4, 420], [cx - 20 + i * 8, 490]]);
    lines(x, f, 0.9);
    lines(x, [[[cx - 44, 300], [cx + 38, 330]]], 1.5);
    clay(x, head);
    /* white hair and beard, added over the glaze */
    fillS(x, [[cx - 6, 148 + s * 16], [cx - 20, 144 + s * 16], [cx - 26, 152 + s * 16], [cx - 14, 158 + s * 16], [cx + 2, 162 + s * 16], [cx + 10, 176 + s * 16], [cx + 8, 158 + s * 16]], WHITE);
    fillS(x, [[cx - 30, 184 + s * 16], [cx - 16, 186 + s * 16], [cx - 6, 196 + s * 16], [cx - 14, 214 + s * 16], [cx - 26, 208 + s * 16], [cx - 32, 196 + s * 16]], WHITE);
    x.strokeStyle = LINE; x.lineWidth = 1.1; x.beginPath(); x.moveTo(cx - 28, 168 + s * 16); x.quadraticCurveTo(cx - 23, 164 + s * 16, cx - 18, 168 + s * 16); x.quadraticCurveTo(cx - 23, 171 + s * 16, cx - 28, 168 + s * 16); x.stroke();
    x.fillStyle = LINE; x.beginPath(); x.arc(cx - 23, 168 + s * 16, 1.4, 0, TAU); x.fill();
    lines(x, [[[cx - 32, 162 + s * 16], [cx - 23, 159 + s * 16], [cx - 16, 162 + s * 16]]], 1);
    /* a hand raised against what she is saying, or both on the staff */
    if (!bowed) { clay(x, [[cx - 30, 246], [cx - 54, 226], [cx - 66, 206], [cx - 74, 196], [cx - 68, 190], [cx - 60, 200], [cx - 46, 214], [cx - 24, 236]]); lines(x, [[[cx - 70, 196], [cx - 62, 206]]], 0.8); }
    else clay(x, [[cx - 40, 262], [cx - 30, 252], [cx - 22, 262], [cx - 30, 272]]);
  }
  const lerp = (a, b, t) => a + (b - a) * t;

  const PAINT = { cassandra };
  const cache = new Map();
  function get(name, scale = 1) {
    const k = name + scale.toFixed(2);
    if (cache.has(k)) return cache.get(k);
    const c = document.createElement('canvas'); c.width = Math.round(PW * scale); c.height = Math.round(PH * scale);
    const x = c.getContext('2d'); x.scale(scale, scale); PAINT[name](x);
    cache.set(k, c); return c;
  }

  /* show a panel on the curve of a pot: vertical strips foreshortened toward
     the edges, the glaze shading round, a highlight that moves as it turns */
  function show(ctx, name, cx, cy, w, al, turn, t, vessel = 'amphora') {
    if (al < 0.01) return;
    const h = w * PH / PW, src = get(name, Math.min(2, Math.max(0.6, (w / PW) * (window.devicePixelRatio || 1) * 1.15)));
    const N = 56, sw = src.width / N, R = w * 0.7, bw = w * 0.68;
    ctx.save(); ctx.globalAlpha = al;
    /* a neck-amphora: lip, neck, shoulder, the belly that carries the panel, the foot */
    const top = cy - h * 0.78, bot = cy + h * 0.7, pot = new Path2D();
    if (vessel === 'krater') {
      /* a calyx krater: the flaring wall that carries the picture, the bowl, the stem, the foot */
      pot.moveTo(cx - w * 0.64, cy - h * 0.72); pot.lineTo(cx + w * 0.64, cy - h * 0.72); pot.lineTo(cx + w * 0.6, cy - h * 0.64);
      pot.bezierCurveTo(cx + w * 0.56, cy - h * 0.2, cx + w * 0.58, cy + h * 0.42, cx + w * 0.44, cy + h * 0.6);
      pot.bezierCurveTo(cx + w * 0.3, cy + h * 0.74, cx + w * 0.12, cy + h * 0.76, cx + w * 0.1, cy + h * 0.82);
      pot.lineTo(cx + w * 0.1, cy + h * 0.94); pot.lineTo(cx + w * 0.26, cy + h * 1.02); pot.lineTo(cx - w * 0.26, cy + h * 1.02); pot.lineTo(cx - w * 0.1, cy + h * 0.94); pot.lineTo(cx - w * 0.1, cy + h * 0.82);
      pot.bezierCurveTo(cx - w * 0.12, cy + h * 0.76, cx - w * 0.3, cy + h * 0.74, cx - w * 0.44, cy + h * 0.6);
      pot.bezierCurveTo(cx - w * 0.58, cy + h * 0.42, cx - w * 0.56, cy - h * 0.2, cx - w * 0.6, cy - h * 0.64); pot.closePath();
    } else {
    pot.moveTo(cx - w * 0.3, cy - h * 1.2); pot.lineTo(cx + w * 0.3, cy - h * 1.2); pot.lineTo(cx + w * 0.27, cy - h * 1.12);
    pot.bezierCurveTo(cx + w * 0.2, cy - h * 1.08, cx + w * 0.19, cy - h * 0.98, cx + w * 0.22, cy - h * 0.94);
    pot.bezierCurveTo(cx + w * 0.5, cy - h * 0.9, bw + cx, top, cx + bw, cy - h * 0.1);
    pot.bezierCurveTo(cx + bw, cy + h * 0.4, cx + w * 0.3, bot, cx + w * 0.13, cy + h * 0.86);
    pot.lineTo(cx + w * 0.22, cy + h * 0.96); pot.lineTo(cx + w * 0.22, cy + h * 1.02); pot.lineTo(cx - w * 0.22, cy + h * 1.02); pot.lineTo(cx - w * 0.22, cy + h * 0.96); pot.lineTo(cx - w * 0.13, cy + h * 0.86);
    pot.bezierCurveTo(cx - w * 0.3, bot, cx - bw, cy + h * 0.4, cx - bw, cy - h * 0.1);
    pot.bezierCurveTo(cx - bw, top, cx - w * 0.5, cy - h * 0.9, cx - w * 0.22, cy - h * 0.94);
    pot.bezierCurveTo(cx - w * 0.19, cy - h * 0.98, cx - w * 0.2, cy - h * 1.08, cx - w * 0.27, cy - h * 1.12); pot.closePath();
    }
    /* a soft pool of light on it from above, as in a vitrine */
    const halo = ctx.createRadialGradient(cx, cy - h * 0.6, 0, cx, cy, w * 1.1); halo.addColorStop(0, 'rgba(255,220,170,.10)'); halo.addColorStop(1, 'rgba(255,220,170,0)');
    ctx.fillStyle = halo; ctx.fillRect(cx - w * 1.2, cy - h * 1.6, w * 2.4, h * 3);
    /* handles from shoulder to neck */
    ctx.strokeStyle = '#0b0807'; ctx.lineWidth = w * 0.035; ctx.lineCap = 'round';
    if (vessel === 'krater') for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + sg * w * 0.5, cy + h * 0.52); ctx.bezierCurveTo(cx + sg * w * 0.7, cy + h * 0.5, cx + sg * w * 0.72, cy + h * 0.2, cx + sg * w * 0.56, cy + h * 0.2); ctx.stroke(); }
    else for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + sg * w * 0.42, cy - h * 0.86); ctx.bezierCurveTo(cx + sg * w * 0.56, cy - h * 0.95, cx + sg * w * 0.5, cy - h * 1.14, cx + sg * w * 0.24, cy - h * 1.06); ctx.stroke(); }
    let g = ctx.createLinearGradient(cx - bw, 0, cx + bw, 0);
    g.addColorStop(0, '#050404'); g.addColorStop(0.3, '#1b1411'); g.addColorStop(0.45, '#2a201b'); g.addColorStop(0.7, '#0e0a09'); g.addColorStop(1, '#030202');
    ctx.fillStyle = g; ctx.fill(pot);
    ctx.save(); ctx.clip(pot);
    /* a reserved band round the shoulder, rays above the foot */
    ctx.fillStyle = 'rgba(200,104,58,.8)'; ctx.fillRect(cx - bw, vessel === 'krater' ? cy - h * 0.66 : cy - h * 0.86, bw * 2, h * 0.025); ctx.fillRect(cx - bw, cy + h * 0.56, bw * 2, h * 0.02);
    if (vessel !== 'krater') for (let i = -9; i <= 9; i++) { const x = cx + i * w * 0.05 * Math.cos(i * 0.08); ctx.fillStyle = 'rgba(200,104,58,.75)'; ctx.beginPath(); ctx.moveTo(x - w * 0.018, cy + h * 0.58); ctx.lineTo(x + w * 0.018, cy + h * 0.58); ctx.lineTo(x, cy + h * 0.8); ctx.fill(); }
    ctx.fillStyle = 'rgba(200,104,58,.8)'; if (vessel === 'krater') ctx.fillRect(cx - w * 0.64, cy - h * 0.72, w * 1.28, h * 0.03); else ctx.fillRect(cx - w * 0.3, cy - h * 1.2, w * 0.6, h * 0.03);
    /* the panel on the curve, its edges foreshortened as the pot turns */
    for (let i = 0; i < N; i++) {
      const u0 = i / N - 0.5 + turn, u1 = (i + 1) / N - 0.5 + turn;
      const a0 = (u0 * w) / R, a1 = (u1 * w) / R;
      if (Math.abs(a0) > 1.45 || Math.abs(a1) > 1.45) continue;
      const x0 = cx + Math.sin(a0) * R, x1 = cx + Math.sin(a1) * R, sh = Math.cos((a0 + a1) / 2);
      ctx.globalAlpha = al * Math.min(1, sh * 1.5);
      ctx.drawImage(src, i * sw, 0, sw + 0.5, src.height, x0, cy - h / 2, x1 - x0 + 0.6, h);
    }
    ctx.globalAlpha = al;
    /* roundness: dark at the sides, and the long highlight that slides as it turns */
    g = ctx.createLinearGradient(cx - bw, 0, cx + bw, 0);
    g.addColorStop(0, 'rgba(0,0,0,.9)'); g.addColorStop(0.22, 'rgba(0,0,0,.35)'); g.addColorStop(0.5, 'rgba(0,0,0,0)'); g.addColorStop(0.78, 'rgba(0,0,0,.35)'); g.addColorStop(1, 'rgba(0,0,0,.9)');
    ctx.fillStyle = g; ctx.fillRect(cx - bw, cy - h * 1.3, bw * 2, h * 2.4);
    ctx.globalCompositeOperation = 'lighter';
    const hx = cx - bw * 0.42 - turn * bw * 0.5 + Math.sin(t * 0.25) * bw * 0.03, gh = ctx.createLinearGradient(hx - w * 0.05, 0, hx + w * 0.05, 0);
    gh.addColorStop(0, 'rgba(255,236,214,0)'); gh.addColorStop(0.5, 'rgba(255,236,214,.16)'); gh.addColorStop(1, 'rgba(255,236,214,0)');
    ctx.fillStyle = gh; ctx.fillRect(hx - w * 0.05, cy - h * 1.3, w * 0.1, h * 2.4);
    ctx.restore();
    ctx.restore();
  }
  const add = (name, fn) => { PAINT[name] = fn; };
  return { get, show, add, PW, PH };
})();
