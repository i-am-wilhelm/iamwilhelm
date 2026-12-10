// @ts-nocheck
/* ==========================================================================
   A red-figure workshop: the pieces every panel is painted from. A figure
   is authored once, facing right, in its own units (feet at 0, the head's
   crown about 352 up), and set on the panel at a place, a facing and a
   size. Garments: the long chiton, the wrapped mantle, the short tunic
   with legs (armour optional). Heads take hair, beards, helmets, wreaths,
   white hair for the old. Arms are given by elbow and hand. Wings, horses
   and the props the myths need (shield, spear, staff, lyre, thyrsus,
   torch, tripod, altar, column, couch, tree, bolt) are here too.
   ========================================================================== */
import { FIG } from './fig';
export const RF = (() => {
  const TAU = Math.PI * 2;
  const CLAY = '#c8683a', CLAY_HI = '#e39561', GLAZE = '#0d0908', LINE = '#140b08', DIL = 'rgba(96,42,18,.65)', RED = '#a23a22', WHITE = 'rgba(244,234,214,.94)', GOLDW = 'rgba(236,196,110,.95)';
  const spl = (P, closed = true, n = 8) => FIG.spline(P, n, closed);
  const path = (x, P, closed = true) => { x.beginPath(); P.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); if (closed) x.closePath(); };
  const lerp = (a, b, t) => a + (b - a) * t;
  const TONE = { v: null };

  /* a place on the panel: feet at (x0, y0), facing f, size s */
  const at = (x0, y0, f = 1, s = 1) => { const T = (u, v) => [x0 + f * u * s, y0 - v * s]; T.f = f; T.s = s; T.P = (pts) => pts.map(([u, v]) => T(u, v)); return T; };

  /* clay: a reserved shape, lit from the upper left; a god's light inside if glow */
  function clay(x, P, glow, opt = {}) {
    const Q = opt.straight ? P : spl(P); path(x, Q);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [a, b] of Q) { if (a < x0) x0 = a; if (a > x1) x1 = a; if (b < y0) y0 = b; if (b > y1) y1 = b; }
    const tone = opt.fill ? null : TONE.v;
    if (opt.fill) x.fillStyle = opt.fill; else { const g = x.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, tone ? tone[0] : CLAY_HI); g.addColorStop(0.55, tone ? tone[1] : CLAY); g.addColorStop(1, tone ? tone[2] : '#a9542d'); x.fillStyle = g; }
    x.fill();
    if (glow) { x.save(); x.clip(); x.globalCompositeOperation = 'screen'; const r = Math.max(x1 - x0, y1 - y0) * 0.8, gg = x.createRadialGradient(glow.x, glow.y, 0, glow.x, glow.y, r);
      gg.addColorStop(0, glow.c0 || 'rgba(255,236,150,.95)'); gg.addColorStop(0.35, glow.c1 || 'rgba(255,196,90,.45)'); gg.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gg; x.fillRect(x0 - 10, y0 - 10, x1 - x0 + 20, y1 - y0 + 20); x.restore(); }
    if (opt.noLine) return;
    path(x, Q); x.strokeStyle = opt.line || LINE; x.lineWidth = opt.lw || 1.6; x.lineJoin = 'round'; x.stroke();
  }
  const fillS = (x, P, col, straight) => { path(x, straight ? P : spl(P)); x.fillStyle = col; x.fill(); };
  const line = (x, P, w = 1, col = LINE, smooth = true) => { path(x, smooth ? spl(P, false) : P, false); x.strokeStyle = col; x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round'; x.stroke(); };
  const lines = (x, L, w, col) => { for (const P of L) line(x, P, w, col); };
  function letters(x, word, pos, size = 20, col = RED) {
    x.save(); x.fillStyle = col; x.font = '600 ' + size + "px 'Literata',Georgia,serif"; x.textAlign = 'center'; x.textBaseline = 'middle';
    [...word].forEach((ch, i) => { const [a, b, r = 0] = pos(i); x.save(); x.translate(a, b); x.rotate(r); x.fillText(ch, 0, 0); x.restore(); });
    x.restore();
  }
  const column = (x, word, cx, y0, size = 20, col) => letters(x, word, (i) => [cx, y0 + i * size * 1.15], size, col);
  const row = (x, word, x0, y, size = 18, col) => letters(x, word, (i) => [x0 + i * size * 0.95, y], size, col);

  /* ---------- the panel's frame ---------- */
  function frame(x, W = 1000, H = 560, opt = {}) {
    x.fillStyle = GLAZE; x.fillRect(0, 0, W, H);
    const g = x.createLinearGradient(0, 0, W, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.42, 'rgba(255,240,220,.05)'); g.addColorStop(0.5, 'rgba(255,240,220,.1)'); g.addColorStop(0.58, 'rgba(255,240,220,.05)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    if (opt.top !== 'none') {
      x.fillStyle = CLAY; x.fillRect(20, 14, W - 40, 34);
      if (opt.top === 'ivy') { x.strokeStyle = GLAZE; x.lineWidth = 2.4; x.beginPath(); for (let t = 0; t <= 1; t += 0.005) { const px = 24 + t * (W - 48), py = 31 + Math.sin(t * 60) * 8; t ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); for (let i = 0; i < 30; i++) { const px = 40 + i * (W - 80) / 30, py = 31 + (i % 2 ? -10 : 10); x.fillStyle = GLAZE; x.beginPath(); x.moveTo(px, py - 6); x.quadraticCurveTo(px + 8, py, px, py + 6); x.quadraticCurveTo(px - 8, py, px, py - 6); x.fill(); } }
      else for (let i = 0; i < 40; i++) { const cx = 32 + i * ((W - 64) / 39); x.fillStyle = i % 2 ? GLAZE : RED; x.beginPath(); x.moveTo(cx - 9, 16); x.lineTo(cx + 9, 16); x.lineTo(cx + 9, 32); x.quadraticCurveTo(cx, 47, cx - 9, 32); x.closePath(); x.fill(); }
      x.fillStyle = GLAZE; x.fillRect(20, 46, W - 40, 3);
    }
    const y0 = H - 56, h = 40;
    x.fillStyle = CLAY; x.fillRect(20, y0, W - 40, h);
    x.strokeStyle = GLAZE; x.lineWidth = 4.2; x.lineCap = 'square';
    let cx = 30;
    for (let i = 0; cx < W - 60; i++) {
      if (i % 4 === 3) { x.strokeRect(cx, y0 + 6, 28, 28); x.beginPath(); x.moveTo(cx, y0 + 6); x.lineTo(cx + 28, y0 + 34); x.moveTo(cx + 28, y0 + 6); x.lineTo(cx, y0 + 34); x.stroke(); cx += 38; continue; }
      x.beginPath(); x.moveTo(cx, y0 + 34); x.lineTo(cx, y0 + 6); x.lineTo(cx + 28, y0 + 6); x.lineTo(cx + 28, y0 + 28); x.lineTo(cx + 9, y0 + 28); x.lineTo(cx + 9, y0 + 14); x.lineTo(cx + 19, y0 + 14); x.lineTo(cx + 19, y0 + 21); x.stroke();
      x.beginPath(); x.moveTo(cx + 28, y0 + 34); x.lineTo(cx + 38, y0 + 34); x.stroke(); cx += 38;
    }
    x.fillStyle = GLAZE; x.fillRect(20, y0 - 3, W - 40, 3);
  }

  /* ---------- heads ---------- */
  /* the profile, relative to the head's centre, facing right, y up */
  const FACE = [[-15, 26], [-1, 32], [11, 26], [17, 14], [19, 4], [27, -7], [21, -10], [19, -15], [23, -20], [16, -22], [15, -28], [8, -34], [-3, -34], [-13, -26], [-19, -10], [-19, 10]];
  function head(x, T, hu, hv, o = {}, glow) {
    const H = (pts) => pts.map(([a, b]) => T(hu + a, hv + b));
    /* long hair falls behind first */
    if (o.hair === 'long') fillS(x, H([[-6, 30], [-20, 24], [-26, 4], [-30, -30], [-36, -62], [-30, -70], [-18, -52], [-12, -30], [-8, -10]]), GLAZE);
    if (o.hair === 'flying') { fillS(x, H([[-4, 30], [-20, 30], [-40, 20], [-66, 6], [-84, -10], [-70, -4], [-80, -20], [-58, -14], [-60, -28], [-38, -16], [-16, -10]]), GLAZE); lines(x, [H([[-14, 26], [-40, 16], [-70, 2]]), H([[-14, 16], [-44, 4], [-66, -10]])], 0.9, '#3a2017'); }
    clay(x, H(FACE), glow);
    /* hair on the head */
    const cap = o.hair === 'bun' ? [[-17, 22], [-4, 32], [10, 28], [14, 20], [4, 20], [-6, 14], [-12, 2], [-18, -4]]
      : [[-17, 22], [-4, 32], [10, 28], [14, 18], [2, 18], [-8, 10], [-12, -2], [-16, -14], [-20, -8]];
    if (o.helmet) {
      /* a Corinthian helmet with a crest */
      clay(x, H([[-20, 22], [-6, 34], [12, 30], [20, 16], [22, 2], [14, 0], [14, -12], [20, -22], [6, -30], [-6, -30], [-18, -20], [-22, 0]]), null, { fill: GLAZE, line: CLAY });
      fillS(x, H([[12, 4], [16, -2], [14, -12], [9, -8], [9, 2]]), CLAY);
      line(x, H([[-6, 34], [-30, 54], [-60, 52], [-74, 34]]), 2, CLAY);
      fillS(x, H([[-6, 34], [-24, 52], [-48, 56], [-70, 46], [-78, 30], [-60, 40], [-30, 42]]), GLAZE);
      lines(x, [H([[-10, 40], [-40, 52]]), H([[-20, 38], [-56, 48]])], 0.8, CLAY);
    } else {
      fillS(x, H(cap), o.white ? WHITE : GLAZE);
      if (!o.white) line(x, H([[-16, 22], [-3, 30], [9, 26]]), 0.8, CLAY);
      if (o.hair === 'bun') { fillS(x, H([[-12, 24], [-26, 26], [-30, 16], [-24, 8], [-14, 12]]), GLAZE); line(x, H([[-14, 20], [-26, 18]]), 1.6, RED); }
    }
    if (o.wreath) for (let i = 0; i < 7; i++) { const [a, b] = H([[-14 + i * 4, 28 - Math.abs(i - 3) * 1.2]])[0]; x.fillStyle = o.wreath === 'gold' ? GOLDW : 'rgba(120,150,70,.9)'; x.beginPath(); x.ellipse(a, b, 4, 1.8, -0.6 * T.f, 0, TAU); x.fill(); }
    if (o.fillet) line(x, H([[-16, 18], [-3, 26], [11, 22]]), 1.8, RED);
    if (o.petasos) { fillS(x, H([[-28, 22], [26, 22], [20, 28], [8, 34], [-8, 34], [-22, 28]]), GLAZE); line(x, H([[-28, 22], [26, 22]]), 1, CLAY); }
    if (o.beard) fillS(x, H([[-12, -14], [0, -18], [10, -18], [16, -24], [12, -38], [0, -42], [-10, -30]]), o.white ? WHITE : GLAZE);
    /* the eye, drawn frontal as the painters did, the brow, the ear */
    const [ex, ey] = T(hu + 10, hv + 4), s = T.s;
    if (!o.helmet) {
      x.strokeStyle = LINE; x.lineWidth = 1.2; x.beginPath(); x.moveTo(ex - 5 * s * T.f, ey); x.quadraticCurveTo(ex, ey - 4 * s, ex + 5 * s * T.f, ey); x.quadraticCurveTo(ex, ey + 3 * s, ex - 5 * s * T.f, ey); x.stroke();
      x.fillStyle = LINE; x.beginPath(); x.arc(ex + 1.5 * s * T.f, ey, 1.6 * s, 0, TAU); x.fill();
      line(x, H([[4, 10], [12, 13], [19, 10]]), 1.1);
      if (o.hair !== 'long' && o.hair !== 'flying') line(x, H([[-6, 4], [-2, -2], [-6, -8]]), 1, DIL);
    }
    if (o.open) { x.fillStyle = LINE; const [mx, my] = T(hu + 20, hv - 16); x.beginPath(); x.arc(mx, my, 1.8 * s, 0, TAU); x.fill(); }
  }

  /* ---------- arms ---------- */
  function arm(x, T, sh, el, hand, glow, o = {}) {
    const w0 = o.w0 || 11, w1 = o.w1 || 8, w2 = o.w2 || 6;
    const nrm = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L, dx / L]; };
    const n1 = nrm(sh, el), n2 = nrm(el, hand);
    const P = [[sh[0] + n1[0] * w0, sh[1] + n1[1] * w0], [el[0] + (n1[0] + n2[0]) * w1 * 0.5, el[1] + (n1[1] + n2[1]) * w1 * 0.5], [hand[0] + n2[0] * w2, hand[1] + n2[1] * w2],
      [hand[0] + (hand[0] - el[0]) * 0.16, hand[1] + (hand[1] - el[1]) * 0.16],
      [hand[0] - n2[0] * w2, hand[1] - n2[1] * w2], [el[0] - (n1[0] + n2[0]) * w1 * 0.5, el[1] - (n1[1] + n2[1]) * w1 * 0.5], [sh[0] - n1[0] * w0, sh[1] - n1[1] * w0]];
    clay(x, T.P(P), glow, { fill: o.fill, line: o.line });
    if (o.sleeve) { const s1 = [sh[0] + (el[0] - sh[0]) * 0.45, sh[1] + (el[1] - sh[1]) * 0.45]; lines(x, [T.P([[sh[0] + n1[0] * w0, sh[1] + n1[1] * w0], [s1[0] + n1[0] * w0, s1[1] + n1[1] * w0]]), T.P([s1, [s1[0] + n1[0] * w0 * 1.1, s1[1] + n1[1] * w0 * 1.1]]), T.P([[s1[0] - n1[0] * w0, s1[1] - n1[1] * w0], [s1[0] + n1[0] * w0, s1[1] + n1[1] * w0]])], 1); }
    /* fingers as two strokes */
    const d = [hand[0] - el[0], hand[1] - el[1]], L = Math.hypot(...d) || 1;
    lines(x, [T.P([[hand[0] + n2[0] * 2, hand[1] + n2[1] * 2], [hand[0] + d[0] / L * 8 + n2[0] * 2, hand[1] + d[1] / L * 8 + n2[1] * 2]])], 0.7);
  }

  /* ---------- garments and bodies ---------- */
  /* opts: dress 'chiton' | 'mantle' | 'short' | 'armour'; stride (forward step), sway (hem behind), lean;
     armN [elbow, hand], armF [elbow, hand]; head {}; glow (colour stops) */
  function figure(x, T, o = {}) {
    const st = o.stride || 0, sw = o.sway || 0, ln = o.lean || 0;
    const G = o.glow ? { x: T(8 + ln, 240)[0], y: T(8 + ln, 240)[1], c0: o.glow[0], c1: o.glow[1] } : null;
    const shN = [14 + ln, 284], shF = [-10 + ln, 288];
    const aF = o.armF || [[-26 + ln, 220], [-24 + ln, 160]], aN = o.armN || [[26 + ln, 220], [30 + ln, 160]];
    /* the far arm, behind */
    if (!o.noFar) arm(x, T, shF, aF[0], aF[1], G, { sleeve: o.dress === 'chiton' });
    if (o.behind) o.behind(G);
    if (o.dress === 'short' || o.dress === 'armour') {
      /* legs under a tunic to the knee */
      const kn = [18 + st * 0.5, 100], an = [26 + st, 12], kb = [-14 - st * 0.3, 100], ab = [-28 - st * 0.6, 14];
      for (const [k, a, s2] of [[kb, ab, -1], [kn, an, 1]]) {
        clay(x, T.P([[s2 > 0 ? 0 : -16, 175], [k[0] + 12, k[1] + 6], [a[0] + 7, a[1] + 6], [a[0] + 22, 4], [a[0] + 20, -1], [a[0] - 6, -1], [a[0] - 7, a[1] + 6], [k[0] - 10, k[1] - 2], [s2 > 0 ? -18 : -34, 170]]), G);
        if (o.dress === 'armour') { clay(x, T.P([[k[0] - 9, k[1] - 4], [k[0] + 11, k[1] + 2], [a[0] + 8, a[1] + 16], [a[0] - 7, a[1] + 14]]), null, { fill: GOLDW }); }
      }
      clay(x, T.P([[-22 + ln, 292], [22 + ln, 292], [30 + ln, 250], [26 + ln, 205], [34 + st * 0.3, 104], [-34 - sw * 0.3, 100], [-26 + ln * 0.5, 205], [-26 + ln, 260]]), G);
      if (o.dress === 'armour') { clay(x, T.P([[-24 + ln, 288], [24 + ln, 288], [30 + ln, 250], [24 + ln, 196], [-24 + ln * 0.6, 196], [-28 + ln, 250]]), G, { fill: '#b85d31' }); lines(x, [T.P([[-22 + ln, 196], [24 + ln, 196]]), T.P([[-4 + ln, 270], [8 + ln, 240], [6 + ln, 200]])], 1.1);
        for (let i = 0; i < 6; i++) lines(x, [T.P([[-24 + i * 9 + ln * 0.6, 194], [-26 + i * 10, 150]])], 1.2); }
      else { const F = []; for (let i = 0; i < 7; i++) F.push(T.P([[-22 + i * 8 + ln * 0.6, 200], [-28 + i * 9.5, 108]])); lines(x, F, 0.8); line(x, T.P([[-24 + ln * 0.6, 206], [26 + ln * 0.6, 206]]), 1.5); }
    } else if (o.dress === 'mantle') {
      clay(x, T.P([[-22 + ln, 292], [20 + ln, 294], [32 + ln, 262], [36 + ln * 0.5, 190], [30, 100], [34 + st * 0.3, 6], [-26 - sw * 0.3, 6], [-24, 90], [-36 + sw * 0.2, 190], [-32 + ln, 252]]), G);
      const F = []; for (let i = 0; i < 7; i++) F.push(T.P([[-34 + i * 4 + ln, 262 - i * 6], [32 + ln * 0.6, 280 - i * 13]]));
      for (let i = 0; i < 8; i++) F.push(T.P([[-24 + i * 7.5, 170], [-24 + i * 7.6, 90], [-22 + i * 7.4, 8]]));
      lines(x, F, 0.9); line(x, T.P([[-36 + ln * 0.4, 196], [36 + ln * 0.4, 176]]), 1.5);
      clay(x, T.P([[30 + st * 0.3, 10], [48 + st * 0.3, 6], [50 + st * 0.3, 0], [26 + st * 0.3, 0]]), G);
    } else {
      /* the long chiton, belted, an overfold, the hem moving */
      clay(x, T.P([[-22 + ln, 294], [22 + ln, 296], [30 + ln, 262], [26 + ln, 206], [32 + st * 0.4, 110], [38 + st * 0.55, 4], [-30 - sw, 4], [-34 - sw * 0.7, 40], [-28 - sw * 0.3, 120], [-24 + ln * 0.5, 206], [-26 + ln, 266]]), G);
      const ap = []; for (let i = 0; i <= 8; i++) ap.push([-26 + ln * 0.5 + i * 7, 176 + (i % 2 ? -6 : 0)]); line(x, T.P(ap), 1.3, LINE, false);
      line(x, T.P([[-24 + ln * 0.6, 208], [26 + ln * 0.6, 208]]), 1.5);
      const F = []; for (let i = 0; i < 10; i++) { const t = i / 9; F.push(T.P([[-22 + t * 46, 170], [lerp(-26 - sw * 0.4, 30 + st * 0.4, t), 90], [lerp(-28 - sw, 36 + st * 0.5, t), 8]])); } lines(x, F, 0.85);
      const U = []; for (let i = 0; i < 5; i++) U.push(T.P([[-14 + i * 7 + ln, 290], [-16 + i * 8 + ln * 0.7, 230]])); lines(x, U, 0.75, DIL);
      clay(x, T.P([[34 + st * 0.55, 8], [54 + st * 0.55, 4], [56 + st * 0.55, -1], [30 + st * 0.55, -1]]), G);
      if (o.backFoot) clay(x, T.P([[-30 - sw, 10], [-14 - sw, 6], [-10 - sw, 0], [-32 - sw, 0]]), G);
    }
    /* neck, head, near arm */
    clay(x, T.P([[-6 + ln, 290], [10 + ln, 290], [12 + ln, 306], [-4 + ln, 306]]), G);
    head(x, T, 4 + ln + (o.headU || 0), 330 + (o.headV || 0), o.head || {}, G ? { x: T(12 + ln, 328)[0], y: T(12 + ln, 328)[1], c0: o.glow[0], c1: o.glow[1] } : null);
    if (o.front) o.front(G);
    if (!o.noNear) arm(x, T, shN, aN[0], aN[1], G, { sleeve: o.dress === 'chiton' });
    return G;
  }

  /* ---------- wings ---------- */
  function wing(x, T, root, len, ang, o = {}) {
    /* in the wing's own frame: w toward the tip, n to its leading side */
    const [ru, rv] = root, cw = Math.cos(ang), sw = Math.sin(ang), W = (w, n) => [ru + (cw * w - sw * n) * len, rv + (sw * w + cw * n) * len];
    const lead = [[0, 0], [0.18, 0.14], [0.42, 0.22], [0.7, 0.2], [0.9, 0.12], [1, 0.04]];
    const trail = [[0.94, -0.03], [0.96, -0.1], [0.8, -0.08], [0.82, -0.17], [0.64, -0.13], [0.66, -0.23], [0.48, -0.17], [0.48, -0.26], [0.32, -0.19], [0.3, -0.26], [0.16, -0.17], [0.06, -0.1]];
    const P = lead.concat(trail).map(([w, n]) => W(w, n));
    clay(x, T.P(P), o.glow, { fill: o.fill, straight: true });
    /* the coverts, a row of scales, then the long feathers */
    line(x, T.P([W(0.08, 0.02), W(0.3, 0.06), W(0.55, 0.06), W(0.72, 0.03)]), 1, LINE);
    for (let i = 0; i < 9; i++) { const t = 0.1 + i * 0.07; const [a1, b1] = W(t, 0.12 - t * 0.08), [a2, b2] = W(t + 0.04, 0.04); x.strokeStyle = LINE; x.lineWidth = 0.7; const [p1, p2] = T.P([[a1, b1], [a2, b2]]); x.beginPath(); x.moveTo(...p1); x.quadraticCurveTo(p2[0] + 3, p2[1], p2[0], p2[1]); x.stroke(); }
    for (let i = 0; i < 6; i++) { const t = 0.3 + i * 0.12; line(x, T.P([W(t * 0.7, 0.02), W(t, -0.2 + i * 0.015)]), 0.8, LINE, false); }
  }

  /* ---------- a horse (side view, facing right; hooves at 0) ----------
     Both horses come out of Phaedrus 253d–e. The good one (o.white) is upright and
     clean-limbed, high in the neck, hook-nosed, black-eyed, ears up, mouth quiet.
     The bad one (o.dark) is heavy and crooked, short and thick in the neck,
     snub-faced, grey-eyed and bloodshot, shaggy about the ears, ears pinned,
     mouth open on the bit. Returns the bit ring and the yoke on the panel. */
  function horse(x, T, o = {}) {
    const dark = !!o.dark, fill = dark ? '#43241a' : o.white ? WHITE : null, ln = dark ? CLAY : LINE, hairC = dark ? '#160c09' : GLAZE;
    const farFill = dark ? '#2c1710' : o.white ? 'rgba(214,202,180,.96)' : '#a9542d';
    const tack = dark ? 'rgba(226,128,74,.95)' : RED;
    const r = o.rear || 0, ra = r * 0.45, PV = [-20, 110];
    /* rearing lifts the forehand about the hip; blended so the back bends, not kinks */
    const wAt = (u) => (r ? Math.max(0, Math.min(1, (u + 70) / 60)) : 0);
    const R = (u, v) => { const a = ra * wAt(u); if (!a) return [u, v]; const du = u - PV[0], dv = v - PV[1]; return [PV[0] + du * Math.cos(a) - dv * Math.sin(a), PV[1] + du * Math.sin(a) + dv * Math.cos(a)]; };
    const P = (pts) => T.P(pts.map(([u, v]) => R(u, v)));
    const add = (p, v, k) => [p[0] + v[0] * k, p[1] + v[1] * k];
    const dir = (a) => [Math.sin(a), -Math.cos(a)], fwd = (a) => [Math.cos(a), Math.sin(a)];

    /* the build of each horse */
    const K = dark ? {
      W: [36, 186], poll: [100, 250], phi: 0.38,
      back: [[10, 182], [-22, 178], [-54, 184], [-82, 192], [-106, 182], [-120, 162], [-124, 140], [-116, 120], [-100, 106], [-76, 98], [-44, 92], [-6, 90], [30, 94], [54, 100], [70, 112], [86, 128], [92, 146]],
      throat: [[94, 162], [104, 182], [111, 197]],
      crest: [[88, 258], [70, 246], [52, 224], [40, 202]],
      /* jaw, chin, the open mouth, the blunt upturned nose, the dished face, the bulging brow */
      face: [[32, -39], [44, -33], [54, -31], [60, -30], [64, -28], [62, -25], [54, -23], [62, -20], [68, -18], [71, -13], [70, -6], [65, -1], [58, -1], [50, -2], [40, 0], [30, 4], [20, 7], [10, 7], [4, 4], [0, 0]],
      cheek: [[8, -12], [2, -26], [6, -36], [18, -41], [31, -38]], cheekF: [[33, -37], [35, -24], [30, -13]],
      eye: [22, -3], nos: [64, -9], bit: [55, -23], nose: [42, 0, -33],
      ears: [[[4, 4], [-27, 13]], [[-2, 3], [-31, 8]]],
      legW: [26, 15, 14, 11],
      tail: [[-102, 182], [-118, 192], [-140, 192], [-162, 178], [-178, 154], [-171, 150], [-156, 167], [-136, 178], [-116, 176], [-106, 172]],
      jug: [[76, 166], [94, 192], [103, 206]],
    } : {
      W: [40, 186], poll: [112, 282], phi: 1.0,
      back: [[12, 178], [-20, 175], [-50, 179], [-78, 186], [-100, 180], [-114, 164], [-118, 146], [-112, 128], [-100, 114], [-80, 108], [-50, 104], [-10, 100], [30, 102], [52, 106], [66, 114], [82, 128], [88, 146]],
      throat: [[88, 166], [93, 198], [96, 226]],
      crest: [[100, 282], [84, 268], [68, 246], [54, 218], [44, 196]],
      /* jaw, chin, lips, the rounded muzzle, the arched (hooked) nose, the flat brow */
      face: [[28, -34], [40, -28], [52, -25], [64, -25], [72, -27], [77, -25], [79, -22], [82, -20], [85, -15], [84, -9], [80, -5], [72, -1], [60, 2], [46, 4], [30, 4], [16, 5], [6, 4], [0, 0]],
      cheek: [[8, -10], [4, -22], [8, -30], [18, -34], [27, -32]], cheekF: [[30, -31], [32, -20], [28, -12]],
      eye: [24, -4], nos: [76, -11], bit: [67, -21], nose: [49, 4, -26],
      ears: [[[4, 3], [-3, 31]], [[-3, 2], [-13, 28]]],
      legW: [22, 13, 13, 10],
      tail: [[-98, 178], [-112, 183], [-126, 172], [-136, 150], [-140, 120], [-136, 88], [-128, 62], [-121, 68], [-125, 94], [-124, 124], [-116, 150], [-104, 166]],
      jug: [[74, 172], [86, 206], [93, 226]],
    };
    const cp = Math.cos(K.phi), sp = Math.sin(K.phi);
    const Hw = (s, t) => [K.poll[0] + s * cp + t * sp, K.poll[1] - s * sp + t * cp];
    const HP = (pts) => P(pts.map(([s, t]) => Hw(s, t)));

    /* ---- legs: forearm or gaskin, cannon, pastern, hoof ---- */
    function leg(top0, A, L, Wd, hind, plant, shade) {
      const rot = ra * wAt(top0[0]), top = R(...top0);
      const [a1, a2, a3] = A.map((a, i) => a + (i < 3 ? rot : 0)), [l1, l3] = [L[0], L[2]];
      let l2 = L[1];
      const chain = () => { const p1 = add(top, dir(a1), l1), p2 = add(p1, dir(a2), l2), p3 = add(p2, dir(a3), l3); return [p1, p2, p3]; };
      let [p1, p2, p3] = chain();
      if (plant) { l2 = Math.max(12, l2 + (p3[1] - 9) / Math.cos(a2)); [p1, p2, p3] = chain(); }
      const f3 = fwd(a3), c1 = add(p3, f3, -Wd[3] * 0.55), c2 = add(p3, f3, Wd[3] * 0.55);
      const toe = plant ? [c2[0] + 9, 0] : add(add(c2, dir(a3 + 0.12), 11), f3, 4), heel = plant ? [c1[0] + 2, 0] : add(c1, dir(a3 + 0.12), 7);
      const avg = (a, b) => { const p = fwd(a), q = fwd(b), n = Math.hypot(p[0] + q[0], p[1] + q[1]) || 1; return [(p[0] + q[0]) / n, (p[1] + q[1]) / n]; };
      const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      const k = avg(a1, a2), fl = avg(a2, a3);
      const front = [add(top, fwd(a1), Wd[0] / 2), add(mid(top, p1), fwd(a1), Wd[0] * (hind ? 0.38 : 0.44)), add(p1, k, Wd[1] / 2 + (hind ? 0 : 1.6)), add(mid(p1, p2), fwd(a2), Wd[2] * 0.36), add(p2, fl, Wd[2] / 2 + 0.5), c2, toe];
      const back = [heel, c1, add(p2, fl, -Wd[2] / 2 - 1.5), add(mid(p1, p2), fwd(a2), -Wd[2] * 0.42), add(p1, k, -Wd[1] / 2)];
      if (hind) back.push(add(add(p1, dir(a1), -7), fwd(a1), -Wd[1] / 2 - 7), add(add(p1, dir(a1), -16), fwd(a1), -Wd[1] / 2 - 2));
      back.push(add(mid(top, p1), fwd(a1), -Wd[0] * 0.42), add(top, fwd(a1), -Wd[0] / 2));
      clay(x, T.P(front.concat(back)), null, { fill: shade ? farFill : fill, line: ln, lw: dark ? 1.8 : 1.4 });
      /* the knee or hock, the fetlock, the line of the hoof */
      line(x, T.P([add(p1, k, Wd[1] * 0.1), add(p1, k, Wd[1] * 0.42)]), 0.8, ln, false);
      line(x, T.P([add(c2, fwd(a3 + Math.PI / 2), 0), add(c1, fwd(a3 + Math.PI / 2), 0)]), 1.1, ln, false);
      if (hind) line(x, T.P([add(mid(top, p1), fwd(a1), -Wd[0] * 0.1), add(p1, k, -Wd[1] * 0.2)]), 0.7, ln);
    }
    const LW = K.legW, LF = [54, 34, 13], LH = [54, 38, 13];
    if (dark) {
      leg([54, 112], [1.4, 0.3, -0.35], LF, LW, false, false, true);
      leg([-90, 112], [-0.02, 0.44, 0.78], LH, LW.map((w, i) => w + (i ? 0 : 4)), true, true, true);
      leg([-76, 108], [0.14, 0.52, 0.82], LH, LW.map((w, i) => w + (i ? 0 : 4)), true, true, false);
      leg([66, 112], [0.95, -0.25, -0.75], LF, LW, false, false, false);
    } else {
      leg([56, 112], [0.06, -0.02, 0.62], LF, LW, false, true, true);
      leg([-90, 114], [-0.36, 0.1, 0.6], LH, LW.map((w, i) => w + (i ? 0 : 4)), true, true, true);
      leg([-76, 110], [-0.16, 0.16, 0.62], LH, LW.map((w, i) => w + (i ? 0 : 4)), true, true, false);
      leg([66, 112], [1.05, 0.02, -0.55], LF, LW, false, false, false);
    }

    /* ---- the far ear, the tail, the wing, all behind the body ---- */
    function ear(base, tip, near) {
      const b = Hw(...base), t = Hw(...tip), d = [t[0] - b[0], t[1] - b[1]], Ld = Math.hypot(...d), u = [d[0] / Ld, d[1] / Ld], n = [-u[1], u[0]], w = dark ? 10 : 9;
      const E = [add(b, n, -w / 2), add(add(b, u, Ld * 0.45), n, -w * 0.62), t, add(add(b, u, Ld * 0.5), n, w * 0.55), add(b, n, w / 2)];
      clay(x, P(E), null, { fill: near ? fill : farFill, line: ln, lw: 1.3 });
      line(x, P([add(add(b, u, Ld * 0.2), n, w * 0.05), add(add(b, u, Ld * 0.62), n, w * 0.08)]), 0.8, ln);
      if (dark) for (let i = 0; i < 7; i++) { const q = add(add(b, u, Ld * (0.05 + i * 0.09)), n, (i % 2 ? -1 : 1) * w * 0.5); const q2 = add(add(q, n, (i % 2 ? -1 : 1) * 6), u, -4 + (i % 3)); line(x, P([q, add(q, n, (i % 2 ? -1 : 1) * 3), q2]), 1, 'rgba(226,150,100,.9)'); }
    }
    ear(K.ears[1][0], K.ears[1][1], false);
    fillS(x, P(K.tail), hairC);
    for (let i = 0; i < 4; i++) { const tt = K.tail, a = tt[1 + i], b = tt[tt.length - 2 - i]; line(x, P([tt[0], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], [(tt[4][0] + tt[5][0]) / 2 + i * 3, (tt[4][1] + tt[5][1]) / 2 - i * 4]]), 0.7, dark ? 'rgba(200,104,58,.45)' : 'rgba(200,104,58,.35)'); }
    if (o.wing) wing(x, T, R(4, 172), 150, Math.PI * 0.6, { fill: fill || null, glow: o.glow });

    /* ---- body, neck and head: one silhouette ---- */
    const body = [K.W, ...K.back, ...K.throat].map(([u, v]) => R(u, v)).concat(K.face.map(([s, t]) => R(...Hw(s, t))), K.crest.map(([u, v]) => R(u, v)));
    clay(x, T.P(body), o.glow, { fill, line: ln, lw: dark ? 2.2 : 1.6 });

    /* ---- the mane ---- */
    const crest = [Hw(-2, 1), ...K.crest, K.W];
    const seg = []; let tot = 0; for (let i = 1; i < crest.length; i++) { const l = Math.hypot(crest[i][0] - crest[i - 1][0], crest[i][1] - crest[i - 1][1]); seg.push(l); tot += l; }
    const at = (t) => { let d = t * tot; for (let i = 0; i < seg.length; i++) { if (d <= seg[i] || i === seg.length - 1) { const f = Math.min(1, d / seg[i]), a = crest[i], b = crest[i + 1], du = b[0] - a[0], dv = b[1] - a[1], L = Math.hypot(du, dv) || 1; return { p: [a[0] + du * f, a[1] + dv * f], n: [dv / L, -du / L], d: [du / L, dv / L] }; } d -= seg[i]; } };
    const N = 26, inner = [], outer = [];
    for (let i = 0; i <= N; i++) {
      const t = 0.02 + i / N * 0.9, { p, n, d } = at(t);
      inner.push(add(p, n, -3));
      if (dark) { const len = 14 + ((i * 7) % 5) * 3 + Math.sin(i * 1.7) * 3; outer.push(add(add(p, n, len), d, len * 0.7)); }
      else outer.push(add(p, n, i % 2 ? 6.5 : 11));
    }
    fillS(x, P(inner.concat(outer.reverse())), hairC, !dark);
    if (dark) for (let i = 1; i < N; i += 2) { const { p, n, d } = at(0.04 + i / N * 0.86); line(x, P([add(p, n, 2), add(add(p, n, 10), d, 5), add(add(p, n, 18), d, 14)]), 0.8, 'rgba(226,128,74,.55)'); }
    else for (let i = 1; i < N; i += 2) { const { p, n } = at(0.02 + i / N * 0.9); line(x, P([add(p, n, -1), add(p, n, 5)]), 0.6, 'rgba(200,104,58,.5)', false); }

    /* ---- the body's inner lines: throat groove, shoulder, elbow, stifle ---- */
    lines(x, [P(K.jug), P([[40, 154], [57, 134], [52, 114]]), P([[-58, 152], [-74, 128], [-68, 110]]), P([[60, 118], [70, 110]]), P([[-92, 172], [-102, 158]])], 0.9, ln);

    /* ---- the head ---- */
    lines(x, [HP(K.cheek), HP(K.cheekF)], 1.1, ln);
    /* the eye, set on the line of the head */
    const e0 = T(...R(...Hw(K.eye[0] - 4, K.eye[1]))), e1 = T(...R(...Hw(K.eye[0] + 4, K.eye[1]))), th = Math.atan2(e1[1] - e0[1], e1[0] - e0[0]);
    const local = (pt, fn) => { const q = T(...R(...Hw(...pt))); x.save(); x.translate(q[0], q[1]); x.rotate(th); x.scale(T.s, T.f * T.s); fn(); x.restore(); };
    local(K.eye, () => {
      x.lineJoin = 'round'; x.lineCap = 'round';
      if (dark) {
        /* grey, rolled, ringed with blood */
        x.beginPath(); x.moveTo(-7, 0); x.quadraticCurveTo(0, -6.4, 7, -0.5); x.quadraticCurveTo(0, 5, -7, 0); x.closePath();
        x.fillStyle = 'rgba(184,204,208,.96)'; x.fill(); x.strokeStyle = RED; x.lineWidth = 2; x.stroke();
        x.fillStyle = '#0d0908'; x.beginPath(); x.arc(3.6, -1.4, 1.7, 0, TAU); x.fill();
        x.strokeStyle = 'rgba(200,40,30,.9)'; x.lineWidth = 0.6; x.beginPath(); x.moveTo(-6, 0.4); x.lineTo(-2.4, -0.6); x.moveTo(-5.6, 1.6); x.lineTo(-2, 1.2); x.stroke();
        /* the heavy brow */
        x.strokeStyle = CLAY; x.lineWidth = 1.8; x.beginPath(); x.moveTo(-9, -6); x.quadraticCurveTo(0, -11, 9, -5); x.stroke();
      } else {
        /* large and dark */
        x.beginPath(); x.moveTo(-6.5, 0); x.quadraticCurveTo(0, -5, 6.5, -0.3); x.quadraticCurveTo(0, 3.8, -6.5, 0); x.closePath();
        x.fillStyle = 'rgba(250,244,230,1)'; x.fill();
        x.fillStyle = '#140b08'; x.beginPath(); x.arc(0.8, -0.4, 2.9, 0, TAU); x.fill();
        x.fillStyle = 'rgba(244,234,214,.95)'; x.beginPath(); x.arc(1.8, -1.5, 0.75, 0, TAU); x.fill();
        x.strokeStyle = LINE; x.lineWidth = 1.2; x.beginPath(); x.moveTo(-6.5, 0); x.quadraticCurveTo(0, -5, 6.5, -0.3); x.quadraticCurveTo(0, 3.8, -6.5, 0); x.stroke();
        x.lineWidth = 1.4; x.beginPath(); x.moveTo(-9, -0.6); x.quadraticCurveTo(0, -5.6, 7.5, -1); x.stroke();
        x.lineWidth = 0.9; x.beginPath(); x.moveTo(-9, -7); x.quadraticCurveTo(0, -10.5, 9, -6.5); x.stroke();
      }
    });
    /* the nostril */
    local(K.nos, () => {
      x.lineCap = 'round';
      if (dark) { x.beginPath(); x.ellipse(0, 0, 4.6, 3.2, -0.5, 0, TAU); x.fillStyle = '#160c09'; x.fill(); x.strokeStyle = CLAY; x.lineWidth = 1.3; x.stroke(); x.beginPath(); x.moveTo(-5, -4.5); x.quadraticCurveTo(-1, -7.5, 4, -5); x.stroke(); }
      else { x.strokeStyle = LINE; x.lineWidth = 1.3; x.beginPath(); x.moveTo(-1, -3.6); x.quadraticCurveTo(4, -3.6, 3.6, 0.4); x.quadraticCurveTo(3, 3.2, -1.6, 2.6); x.stroke(); }
    });
    if (dark) {
      /* the mouth open on the bit: tongue, teeth, a fleck of foam */
      fillS(x, HP([[55, -23], [62, -22.4], [69, -24.6], [67, -27.4], [61, -26]]), 'rgba(196,58,40,.95)');
      for (const s of [58, 61.5, 65]) line(x, HP([[s, -20.4], [s, -22.2]]), 1.6, WHITE, false);
      for (const [s, t, rr] of [[60, -34, 1.6], [64, -36, 1.1], [52, -30, 1.2], [68, -31, 0.9]]) { const q = T(...R(...Hw(s, t))); x.fillStyle = WHITE; x.beginPath(); x.arc(q[0], q[1], rr * T.s, 0, TAU); x.fill(); }
      lines(x, [HP([[46, -4], [50, -8]]), HP([[52, -5], [55, -8.5]])], 0.9, ln);
    } else {
      lines(x, [HP([[81.5, -21], [72, -21.4], [67, -19.8]]), HP([[73, -26.6], [70, -24.6], [66, -25.4]]), HP([[30, -12], [44, -14.5], [56, -16]])], 1.1, ln);
    }
    /* the bridle: cheekpiece to the bit, noseband, a ring at the bit */
    lines(x, [HP([[5, 2], [20, -14], K.bit]), HP([[K.nose[0], K.nose[1]], [K.nose[0] + 2, K.nose[2]]]), HP([[9, 5], [12, -5]])], dark ? 2 : 1.8, tack);
    const bit = T(...R(...Hw(...K.bit)));
    x.strokeStyle = GOLDW; x.lineWidth = 1.6; x.beginPath(); x.arc(bit[0], bit[1], 3.4 * T.s, 0, TAU); x.stroke();
    /* the forelock, then the near ear over it */
    if (dark) for (let i = 0; i < 6; i++) line(x, HP([[-1 + i, 4], [6 + i * 2.4, 10 - i * 0.4], [14 + i * 2.6, 6 - i * 0.6]]), 1.3, i % 2 ? 'rgba(226,128,74,.85)' : '#2a1610');
    else fillS(x, HP([[-2, 4], [6, 9], [15, 8], [22, 3.4], [14, 3], [6, 1.5]]), hairC);
    ear(K.ears[0][0], K.ears[0][1], true);
    /* the yoke-saddle on the withers and the breast-band */
    if (o.yoke) {
      line(x, P([[46, 206], [74, 172], [90, 148]]), 2, tack);
      line(x, P([[34, 190], [42, 200], [52, 206]]), 3.2, GLAZE);
    }
    return { bit, yoke: T(...R(44, 228)) };
  }

  /* ---------- props ---------- */
  function spear(x, T, a, b) { line(x, T.P([a, b]), 2.6, LINE, false); const d = [b[0] - a[0], b[1] - a[1]], L = Math.hypot(...d), u = [d[0] / L, d[1] / L], n = [-u[1], u[0]]; fillS(x, T.P([[b[0] + u[0] * 22, b[1] + u[1] * 22], [b[0] + n[0] * 5, b[1] + n[1] * 5], [b[0] - u[0] * 4, b[1] - u[1] * 4], [b[0] - n[0] * 5, b[1] - n[1] * 5]]), GLAZE, true); }
  function staff(x, T, a, b) { line(x, T.P([a, b]), 2.6, LINE, false); }
  function shield(x, T, c, r, device) {
    const [cx, cy] = T(...c), R = r * T.s;
    x.fillStyle = CLAY; x.beginPath(); x.ellipse(cx, cy, R * 0.92, R, 0, 0, TAU); x.fill(); x.strokeStyle = LINE; x.lineWidth = 1.8; x.stroke();
    x.beginPath(); x.ellipse(cx, cy, R * 0.8, R * 0.87, 0, 0, TAU); x.lineWidth = 1; x.stroke();
    if (device === 'serpent') { x.fillStyle = GLAZE; x.beginPath(); for (let t = 0; t <= 1; t += 0.01) { const a = t * TAU * 2.2, rr = R * 0.65 * (1 - t * 0.8); const px = cx + Math.cos(a) * rr, py = cy + Math.sin(a) * rr; t ? x.lineTo(px, py) : x.moveTo(px, py); } x.lineWidth = R * 0.09; x.strokeStyle = GLAZE; x.stroke(); x.beginPath(); x.arc(cx + R * 0.65, cy, R * 0.09, 0, TAU); x.fill();
      x.fillStyle = 'rgba(230,120,60,.9)'; x.beginPath(); x.moveTo(cx + R * 0.72, cy); x.lineTo(cx + R * 0.95, cy - R * 0.12); x.lineTo(cx + R * 0.88, cy); x.lineTo(cx + R * 0.96, cy + R * 0.1); x.fill(); }
  }
  function lyre(x, T, c, h, glow) {
    const [cx, cy] = T(...c), s = T.s * h / 100, f = T.f;
    x.save(); x.translate(cx, cy); x.scale(f * s, s);
    x.strokeStyle = LINE; x.lineWidth = 3.4; x.lineCap = 'round';
    x.beginPath(); x.moveTo(-16, 40); x.bezierCurveTo(-30, 10, -26, -30, -18, -60); x.moveTo(16, 40); x.bezierCurveTo(30, 10, 26, -30, 18, -60); x.stroke();
    x.lineWidth = 2.6; x.beginPath(); x.moveTo(-22, -52); x.lineTo(22, -52); x.stroke();
    x.fillStyle = CLAY; x.beginPath(); x.ellipse(0, 46, 22, 14, 0, 0, TAU); x.fill(); x.lineWidth = 1.4; x.stroke();
    x.lineWidth = 0.7; for (let k = -2; k <= 2; k++) { x.beginPath(); x.moveTo(k * 5, -52); x.lineTo(k * 4, 40); x.stroke(); }
    x.restore();
  }
  function thyrsus(x, T, a, b) { line(x, T.P([a, b]), 2.4, LINE, false); const [px, py] = T(...b); x.fillStyle = 'rgba(120,150,70,.95)'; for (let k = 0; k < 9; k++) { x.beginPath(); x.ellipse(px + Math.cos(k) * 7, py + Math.sin(k * 1.7) * 9, 5, 3, k, 0, TAU); x.fill(); } x.fillStyle = CLAY; x.beginPath(); x.ellipse(px, py - 6, 6, 10, 0, 0, TAU); x.fill(); x.strokeStyle = LINE; x.lineWidth = 1; x.stroke(); }
  function torch(x, T, a, b) { line(x, T.P([a, b]), 3, LINE, false); const [px, py] = T(...b); const g = x.createRadialGradient(px, py - 10, 0, px, py - 10, 26); g.addColorStop(0, 'rgba(255,220,140,.95)'); g.addColorStop(0.4, 'rgba(255,140,60,.6)'); g.addColorStop(1, 'rgba(255,100,40,0)'); x.fillStyle = g; x.fillRect(px - 30, py - 40, 60, 60); fillS(x, [[px - 6, py], [px, py - 26], [px + 6, py]], RED); }
  function pillar(x, X, top, bot, w = 24) { clay(x, [[X - w / 2, top + 14], [X + w / 2, top + 14], [X + w / 2 + 2, bot], [X - w / 2 - 2, bot]], null, { straight: true }); clay(x, [[X - w, top], [X + w, top], [X + w / 2 + 2, top + 14], [X - w / 2 - 2, top + 14]], null, { straight: true }); for (const k of [-0.25, 0, 0.25]) line(x, [[X + k * w, top + 18], [X + k * w * 1.1, bot - 4]], 0.8, DIL, false); }
  function altar(x, X, Y, w, h, flame) { clay(x, [[X - w / 2, Y - h], [X + w / 2, Y - h], [X + w / 2, Y], [X - w / 2, Y]], null, { straight: true }); clay(x, [[X - w / 2 - 8, Y - h - 10], [X + w / 2 + 8, Y - h - 10], [X + w / 2 + 8, Y - h], [X - w / 2 - 8, Y - h]], null, { straight: true }); x.strokeStyle = LINE; x.lineWidth = 1; for (const k of [0.3, 0.6]) { x.beginPath(); x.moveTo(X - w / 2, Y - h * k); x.lineTo(X + w / 2, Y - h * k); x.stroke(); }
    if (flame) { const g = x.createRadialGradient(X, Y - h - 30, 0, X, Y - h - 30, 46); g.addColorStop(0, 'rgba(255,230,150,.95)'); g.addColorStop(0.5, 'rgba(255,140,60,.55)'); g.addColorStop(1, 'rgba(255,100,40,0)'); x.fillStyle = g; x.fillRect(X - 50, Y - h - 80, 100, 80); fillS(x, [[X - 16, Y - h - 10], [X - 8, Y - h - 40], [X, Y - h - 22], [X + 6, Y - h - 56], [X + 16, Y - h - 10]], RED); } }
  function tree(x, X, Y, h, kind = 'pine') {
    if (kind === 'palm') {
      line(x, [[X, Y], [X - 8, Y - h * 0.5], [X + 4, Y - h]], 7, LINE);
      for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + (i - 3.5) * 0.42, L = 80; const tip = [X + 4 + Math.cos(a) * L, Y - h + Math.sin(a) * L * 0.6 + 20];
        clay(x, [[X + 4, Y - h], [(X + 4 + tip[0]) / 2 + Math.sin(a) * 10, (Y - h + tip[1]) / 2 - 14], tip, [(X + 4 + tip[0]) / 2 - Math.sin(a) * 6, (Y - h + tip[1]) / 2 - 2]]); }
      return;
    }
    line(x, [[X, Y], [X - 4, Y - h * 0.5], [X + 2, Y - h]], 7, LINE);
    if (kind === 'garden') { for (let i = 0; i < 26; i++) { const px = X + (Math.sin(i * 2.3) * 70), py = Y - h + 30 + (i % 7) * 26 + Math.cos(i) * 10; clay(x, [[px - 22, py], [px - 10, py - 16], [px + 12, py - 14], [px + 22, py + 2], [px + 4, py + 14], [px - 16, py + 10]]); } return; }
    for (let i = 0; i < 9; i++) { const v = Y - h * (0.35 + i * 0.075), w = 70 * (1 - i * 0.08); for (const s of [-1, 1]) { line(x, [[X, v], [X + s * w * 0.6, v - 8], [X + s * w, v + 4]], 2.2, LINE); for (let k = 0; k < 6; k++) { const px = X + s * w * (0.25 + k * 0.14), py = v - 4 + k; x.fillStyle = CLAY; x.beginPath(); x.ellipse(px, py, 6, 1.8, s * 0.5, 0, TAU); x.fill(); } } }
  }
  function bolt(x, a, b, w = 10) {
    const P = [a, [lerp(a[0], b[0], 0.35) + w, lerp(a[1], b[1], 0.35)], [lerp(a[0], b[0], 0.4) - w, lerp(a[1], b[1], 0.45)], [lerp(a[0], b[0], 0.7) + w, lerp(a[1], b[1], 0.65)], [lerp(a[0], b[0], 0.72) - w * 0.6, lerp(a[1], b[1], 0.75)], b];
    x.save(); x.globalCompositeOperation = 'lighter'; x.strokeStyle = 'rgba(255,240,200,.5)'; x.lineWidth = 16; path(x, P, false); x.stroke(); x.restore();
    path(x, P, false); x.strokeStyle = GOLDW; x.lineWidth = 5; x.lineJoin = 'miter'; x.stroke(); x.strokeStyle = 'rgba(255,255,240,1)'; x.lineWidth = 1.6; x.stroke();
  }
  function couch(x, x0, x1, y, h = 40) {
    clay(x, [[x0, y - h], [x1, y - h], [x1, y - h + 14], [x0, y - h + 14]], null, { straight: true });
    for (const lx of [x0 + 10, x1 - 16]) clay(x, [[lx, y - h + 14], [lx + 8, y - h + 14], [lx + 7, y], [lx + 1, y]], null, { straight: true });
    clay(x, [[x1 - 6, y - h], [x1 + 4, y - h - 30], [x1 - 6, y - h - 34], [x1 - 22, y - h]]);
  }
  function rock(x, pts) { clay(x, pts, null, { fill: '#b5592f', straight: true }); for (let i = 1; i < pts.length - 2; i += 2) line(x, [pts[i], [lerp(pts[i][0], pts[i + 1][0], 0.5) + 10, lerp(pts[i][1], pts[i + 1][1], 0.5) + 14]], 0.8, DIL, false); }
  function sun(x, cx, cy, r) { const g = x.createRadialGradient(cx, cy, 0, cx, cy, r * 2.4); g.addColorStop(0, 'rgba(255,230,150,.6)'); g.addColorStop(1, 'rgba(255,180,80,0)'); x.fillStyle = g; x.fillRect(cx - r * 2.4, cy - r * 2.4, r * 4.8, r * 4.8); x.fillStyle = CLAY; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill(); x.strokeStyle = LINE; x.lineWidth = 1.4; x.stroke(); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; line(x, [[cx + Math.cos(a) * r * 1.15, cy + Math.sin(a) * r * 1.15], [cx + Math.cos(a) * r * 1.6, cy + Math.sin(a) * r * 1.6]], 2, RED, false); } }

  return { TONE, CLAY, CLAY_HI, GLAZE, LINE, DIL, RED, WHITE, GOLDW, at, clay, fillS, line, lines, letters, column, row, frame, head, arm, figure, wing, horse, spear, staff, shield, lyre, thyrsus, torch, columnShape: pillar, altar, tree, bolt, couch, rock, sun, path, spl };
})();
