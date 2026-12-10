/* ---------- site: the drawing pass (src/seen-art/how-to-throw-a-flame-twenty-miles/draw.js) ----------
   Set into the page's own script by src/lib/seen.ts (FIXES), just before
   its loop, so the real objects are drawn with the page's own tools (the
   graph paper, the zone each scene keeps clear of its labels and cards, the
   lamp gold and the glass blue) and from inside each scene's render, under
   or beside the diagram it belongs to. The source file ships as delivered.

   Every object is drawn from what it really looks like; the references are
   listed in docs/seen-art-ledger.md. A drawing comes in with the line of the
   copy it belongs to (reach(), below) and stays. Nothing here keeps a loop
   of its own: the scenes are drawn by the page's frame, the bumpers when
   their scroll moves, the plates once. Under reduced motion nothing turns
   or flickers. */
const ART = (() => {
const rgb = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${clamp(a, 0, 1).toFixed(3)})`;
const BRASS = [204, 156, 92], BRASS_HI = [255, 226, 168], BRASS_LO = [96, 66, 34], LINE = [214, 226, 240], GL = [159, 216, 232], LAMPC = [255, 214, 130], FLASHC = [255, 244, 214], REDC = [226, 88, 74];
const ROCK = [22, 31, 46], ROCK_HI = [52, 68, 92], PINE = [12, 30, 40], WHITEW = [226, 230, 236], BLACKL = [16, 21, 30], STONE = [188, 180, 166], IRONW = [214, 220, 228], SEA = [24, 70, 104];
const KT = 0.2; // a level circle seen from a little above is drawn this flat
const wrapA = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const colOf = (c) => (Array.isArray(c) ? c : c === REDL || /226,\s*88/.test(String(c)) ? REDC : FLASHC);
/* a soft round light: one small picture per colour, painted once and drawn
   to size, so a frame full of lit lamps and flashing panels makes no
   gradients of its own */
const glows = new Map();
function glow(ctx, x, y, r, c, a) {
  if (!(a > 0) || !(r > 0)) return;
  const id = c.join(',');
  let g = glows.get(id);
  if (!g) {
    g = document.createElement('canvas'); g.width = g.height = 128;
    const c2 = g.getContext('2d'), gr = c2 && c2.createRadialGradient(64, 64, 0, 64, 64, 64);
    if (gr) { gr.addColorStop(0, rgb(c, 1)); gr.addColorStop(.3, rgb(c, .42)); gr.addColorStop(1, rgb(c, 0)); c2.fillStyle = gr; c2.fillRect(0, 0, 128, 128); }
    glows.set(id, g);
  }
  const ga = ctx.globalAlpha; ctx.globalAlpha = ga * Math.min(1, a); ctx.drawImage(g, x - r, y - r, r * 2, r * 2); ctx.globalAlpha = ga;
}
function brassH(ctx, x0, x1, a = .95) { // brass lit from the front: dark at the edges, a highlight left of centre
  const g = ctx.createLinearGradient(x0, 0, x1, 0);
  g.addColorStop(0, rgb(BRASS_LO, a)); g.addColorStop(.35, rgb(BRASS, a)); g.addColorStop(.5, rgb(BRASS_HI, a)); g.addColorStop(.72, rgb(BRASS, a)); g.addColorStop(1, rgb(BRASS_LO, a));
  return g;
}
function roundH(ctx, x0, x1, c, a, dark = .5) { // a round body (a tower, a column) lit from the left
  const g = ctx.createLinearGradient(x0, 0, x1, 0), d = c.map((v) => Math.round(v * dark));
  g.addColorStop(0, rgb(d, a)); g.addColorStop(.3, rgb(c, a)); g.addColorStop(.62, rgb(c.map((v) => Math.round(v * .86)), a)); g.addColorStop(1, rgb(d, a));
  return g;
}

/* ---------- the line a drawing belongs to ----------
   How far the scroll has brought a phrase of the copy to where its card
   stops: 0 while the line is still below the screen, 1 once its card is
   parked (on a wide screen the card sits mid-screen, on a phone at the
   foot, so the stop is read from the card's own step). */
const spots = new Map();
function spot(scene, words) {
  const key = scene + '|' + words;
  if (!spots.has(key)) {
    let r = null, step = null;
    const root = document.getElementById(scene);
    if (root) {
      const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let n;
      while ((n = tw.nextNode())) {
        const at = n.nodeValue.indexOf(words);
        if (at >= 0) { r = document.createRange(); r.setStart(n, at); r.setEnd(n, at + words.length); step = n.parentElement && n.parentElement.closest('.step'); break; }
      }
    }
    spots.set(key, r ? { r, step } : null);
  }
  return spots.get(key);
}
const reached = new Map(); let reachedAt = '', reachedN = 0;
function reach(scene, words) {
  const s = spot(scene, words);
  if (!s) return 0;
  const at = `${Math.round(scrollY)}|${innerWidth}x${innerHeight}`;
  if (at !== reachedAt || ++reachedN > 240) { reachedAt = at; reachedN = 0; reached.clear(); } // the page's own layout moves only with the scroll and the window
  const id = scene + '|' + words;
  if (reached.has(id)) return reached.get(id);
  const v = reachNow(s); reached.set(id, v); return v;
}
function reachNow(s) {
  const b = s.r.getBoundingClientRect(), vh = innerHeight || 1;
  if (!b.width && !b.height) return 0;
  const parked = s.step ? b.top - s.step.getBoundingClientRect().top : vh * .5;
  return sstep(clamp((vh * .98 - b.top) / Math.max(40, vh * .98 - parked), 0, 1));
}

/* ---------- small caches: a drawing that only changes with its size is painted once ----------
   A layer holds only the box (x, y, w, h) its drawing fills, at the
   canvas's own resolution, and is painted again only when its key or its
   size changes. */
const scaleOf = (ctx) => { const m = ctx.getTransform(); return Math.hypot(m.a, m.b) || 1; }; // device pixels to the unit, whatever the rotation
const layers = new Map();
function layer(ctx, name, key, x, y, w, h, paint) {
  const dpr = scaleOf(ctx), x0 = Math.floor(x), y0 = Math.floor(y), w0 = Math.ceil(x + w) - x0, h0 = Math.ceil(y + h) - y0;
  const W = Math.max(1, Math.round(w0 * dpr)), Hh = Math.max(1, Math.round(h0 * dpr));
  let L = layers.get(name);
  if (!L) { L = { cv: document.createElement('canvas'), key: '' }; layers.set(name, L); }
  const full = `${W}x${Hh}@${x0},${y0}:${key}`;
  if (L.key !== full) {
    if (L.cv.width !== W || L.cv.height !== Hh) { L.cv.width = W; L.cv.height = Hh; }
    const c2 = L.cv.getContext('2d');
    if (!c2) { paint(ctx); return; }
    c2.setTransform(1, 0, 0, 1, 0, 0); c2.clearRect(0, 0, W, Hh); c2.setTransform(dpr, 0, 0, dpr, -x0 * dpr, -y0 * dpr);
    paint(c2); L.key = full;
  }
  ctx.drawImage(L.cv, x0, y0, w0, h0);
}
/* A flat face drawn once and set in place each frame by an affine
   transform: a lens panel is a flat square, so this is exact, and it spares
   a phone the rings' thousands of points a frame. The face is drawn in its
   own units (unit pixels across) by paint, over [u0, u0 + uw] x [v0, v0 + vh]. */
const faces = new Map();
function face(ctx, id, key, unit, u0, v0, uw, vh, paint) {
  const dpr = scaleOf(ctx), sc = unit * dpr, pad = 2;
  const W = Math.max(1, Math.ceil(uw * sc) + pad * 2), Hh = Math.max(1, Math.ceil(vh * sc) + pad * 2), full = `${W}x${Hh}:${key}`;
  let F = faces.get(id);
  if (!F) { F = { cv: document.createElement('canvas'), key: '' }; faces.set(id, F); }
  if (F.key !== full) {
    F.cv.width = W; F.cv.height = Hh;
    const c2 = F.cv.getContext('2d');
    if (!c2) return null;
    c2.setTransform(sc, 0, 0, sc, pad - u0 * sc, pad - v0 * sc); paint(c2, 1 / sc);
    F.key = full; F.x = u0 - pad / sc; F.y = v0 - pad / sc; F.w = W / sc; F.h = Hh / sc;
  }
  return F;
}

/* ================= the lamp ================= */
/* An Argand oil lamp, the lamp of the mirror lighthouses before 1823: a
   brass foot and font, the burner's gallery and wick wheel, a glass
   chimney with its shoulder at the flame, the hollow flame of a round
   wick. Its flame is at x, y; s is the flame's height. */
function lamp(ctx, x, y, s, t, a = 1) {
  ctx.save(); ctx.globalAlpha *= a; ctx.lineJoin = 'round';
  const fl = reduce ? 0 : .06 * Math.sin(t * .013) + .04 * Math.sin(t * .031 + 1.3), lw = Math.max(.8, s * .075);
  glow(ctx, x, y - s * .2, s * 6.5, LAMPC, .4);
  ctx.fillStyle = brassH(ctx, x - s * .64, x + s * .64); ctx.strokeStyle = rgb(BRASS_HI, .5); ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(x - s * .64, y + s * 3.3); ctx.lineTo(x + s * .64, y + s * 3.3);
  ctx.quadraticCurveTo(x + s * .62, y + s * 3.0, x + s * .2, y + s * 2.9);
  ctx.lineTo(x + s * .14, y + s * 2.58);
  ctx.bezierCurveTo(x + s * .66, y + s * 2.52, x + s * .66, y + s * 1.62, x + s * .17, y + s * 1.44);
  ctx.lineTo(x + s * .09, y + s * .98); ctx.lineTo(x + s * .27, y + s * .84); ctx.lineTo(x + s * .27, y + s * .5);
  ctx.lineTo(x - s * .27, y + s * .5); ctx.lineTo(x - s * .27, y + s * .84); ctx.lineTo(x - s * .09, y + s * .98); ctx.lineTo(x - s * .17, y + s * 1.44);
  ctx.bezierCurveTo(x - s * .66, y + s * 1.62, x - s * .66, y + s * 2.52, x - s * .14, y + s * 2.58);
  ctx.lineTo(x - s * .2, y + s * 2.9); ctx.quadraticCurveTo(x - s * .62, y + s * 3.0, x - s * .64, y + s * 3.3);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = rgb(BRASS_LO, .9); ctx.lineWidth = lw * .9; ctx.beginPath();
  ctx.moveTo(x - s * .5, y + s * 1.86); ctx.quadraticCurveTo(x, y + s * 1.98, x + s * .5, y + s * 1.86);
  ctx.moveTo(x - s * .44, y + s * 2.3); ctx.quadraticCurveTo(x, y + s * 2.4, x + s * .44, y + s * 2.3);
  ctx.moveTo(x - s * .27, y + s * .62); ctx.lineTo(x + s * .27, y + s * .62); ctx.stroke();
  ctx.fillStyle = rgb(BRASS, .95); ctx.beginPath(); ctx.arc(x + s * .42, y + s * .7, s * .1, 0, TAU); ctx.fill(); // the wick wheel
  ctx.strokeStyle = rgb(BRASS, .95); ctx.beginPath(); ctx.moveTo(x + s * .27, y + s * .7); ctx.lineTo(x + s * .34, y + s * .7); ctx.stroke();
  // the flame of a round wick: hollow, so brightest at its two edges
  const fh = s * (1.25 + fl), fy = y + s * .42;
  ctx.fillStyle = 'rgba(255,186,96,.9)'; ctx.beginPath(); ctx.moveTo(x, fy - fh * 1.0); ctx.bezierCurveTo(x + s * .2, fy - fh * .55, x + s * .2, fy - fh * .1, x + s * .13, fy); ctx.lineTo(x - s * .13, fy); ctx.bezierCurveTo(x - s * .2, fy - fh * .1, x - s * .2, fy - fh * .55, x, fy - fh * 1.0); ctx.fill();
  ctx.fillStyle = 'rgba(255,246,214,.95)'; ctx.beginPath(); ctx.moveTo(x, fy - fh * .82); ctx.bezierCurveTo(x + s * .11, fy - fh * .45, x + s * .11, fy - fh * .12, x + s * .07, fy - s * .04); ctx.lineTo(x - s * .07, fy - s * .04); ctx.bezierCurveTo(x - s * .11, fy - fh * .12, x - s * .11, fy - fh * .45, x, fy - fh * .82); ctx.fill();
  // the chimney
  ctx.beginPath();
  ctx.moveTo(x - s * .21, y + s * .5); ctx.lineTo(x - s * .21, y + s * .1); ctx.quadraticCurveTo(x - s * .36, y - s * .35, x - s * .18, y - s * 1.0); ctx.lineTo(x - s * .16, y - s * 2.45);
  ctx.lineTo(x + s * .16, y - s * 2.45); ctx.lineTo(x + s * .18, y - s * 1.0); ctx.quadraticCurveTo(x + s * .36, y - s * .35, x + s * .21, y + s * .1); ctx.lineTo(x + s * .21, y + s * .5);
  ctx.fillStyle = rgb(GL, .08); ctx.fill(); ctx.strokeStyle = rgb(GL, .72); ctx.lineWidth = lw * .8; ctx.stroke();
  ctx.strokeStyle = rgb(LINE, .38); ctx.beginPath(); ctx.moveTo(x - s * .1, y - s * .95); ctx.lineTo(x - s * .09, y - s * 2.3); ctx.stroke();
  ctx.restore();
}

/* ================= the ship ================= */
/* A two-masted schooner, as on the Columbia bar in the lighthouses' first
   decades: a hull with its sheer and copper at the waterline, a deckhouse
   with two lit windows, gaff sails and a jib, the port light. Bow to the
   right. x: its middle, y: the waterline, s: half its length. lit: how much
   of the lighthouse's light reaches it (the page's own reading). */
function ship(ctx, x, y, s, lit = 0, col = WHITE, noGlow = false) {
  const L = clamp(lit, 0, 1.3), C = colOf(col), small = s < 11, lw = Math.max(.7, s * .045);
  if (L > 0 && !noGlow) glow(ctx, x - s * .2, y - s * .6, s * 2.6, C, .5 * Math.min(1, L));
  ctx.save(); ctx.translate(x, y); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const S = (v) => v * s;
  if (!small) { // the sea under her and her reflection
    ctx.strokeStyle = rgb(GL, .28); ctx.lineWidth = lw; ctx.beginPath();
    for (let i = 0; i < 3; i++) { const yy = S(.08 + i * .1), x0 = S(-1.5 + i * .25), x1 = S(1.7 - i * .3); ctx.moveTo(x0, yy); for (let xx = x0; xx <= x1; xx += S(.25)) ctx.quadraticCurveTo(xx + S(.06), yy - S(.035), xx + S(.125), yy); }
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,214,130,.38)'; ctx.fillRect(S(-.5), S(.07), S(.07), S(.2)); ctx.fillRect(S(-.32), S(.1), S(.06), S(.14));
  }
  // sails first: the hull and the masts stand in front of them
  const sail = (pts, curve) => {
    ctx.beginPath(); ctx.moveTo(S(pts[0][0]), S(pts[0][1]));
    for (let i = 1; i < pts.length; i++) ctx.lineTo(S(pts[i][0]), S(pts[i][1]));
    if (curve) ctx.quadraticCurveTo(S(curve[0]), S(curve[1]), S(pts[0][0]), S(pts[0][1])); else ctx.closePath();
    ctx.fillStyle = rgb(LINE, .2 + .32 * Math.min(1, L)); ctx.fill(); ctx.strokeStyle = rgb(LINE, .6); ctx.lineWidth = lw * .8; ctx.stroke();
  };
  sail([[-.3, -.46], [-.3, -1.46], [-.96, -1.68], [-1.04, -.44]], [-.66, -.36]); // mainsail
  sail([[.3, -.46], [.3, -1.3], [-.16, -1.5], [-.2, -.48]], [.05, -.4]); // foresail
  sail([[1.44, -.48], [.36, -1.36], [.56, -.44]]); // jib
  if (!small) { // seams
    ctx.strokeStyle = rgb(LINE, .22); ctx.lineWidth = lw * .6; ctx.beginPath();
    for (const f of [.3, .55, .8]) { ctx.moveTo(S(-.3), S(-.46 - f)); ctx.lineTo(S(-.3 - .7 * f), S(-.46 - f * 1.18)); ctx.moveTo(S(.3), S(-.46 - f * .82)); ctx.lineTo(S(.3 - .48 * f), S(-.46 - f)); }
    ctx.stroke();
  }
  // the hull
  ctx.beginPath(); ctx.moveTo(S(-1.0), S(-.3)); ctx.quadraticCurveTo(S(.1), S(-.2), S(1.04), S(-.37)); ctx.quadraticCurveTo(S(.98), S(-.1), S(.8), 0); ctx.lineTo(S(-.8), 0); ctx.closePath();
  const hg = ctx.createLinearGradient(0, S(-.36), 0, 0); hg.addColorStop(0, '#2c3d57'); hg.addColorStop(1, '#0e1828');
  ctx.fillStyle = hg; ctx.fill(); ctx.strokeStyle = rgb(LINE, .75); ctx.lineWidth = lw; ctx.stroke();
  if (L > 0) { ctx.save(); ctx.clip(); const lg = ctx.createLinearGradient(S(-1), 0, S(.4), 0); lg.addColorStop(0, rgb(C, .4 * Math.min(1, L))); lg.addColorStop(1, rgb(C, 0)); ctx.fillStyle = lg; ctx.fillRect(S(-1.1), S(-.5), S(2.2), S(.6)); ctx.restore(); }
  ctx.strokeStyle = 'rgba(196,122,66,.7)'; ctx.lineWidth = lw * .9; ctx.beginPath(); ctx.moveTo(S(-.84), S(-.05)); ctx.lineTo(S(.86), S(-.05)); ctx.stroke(); // copper at the waterline
  if (!small) { ctx.strokeStyle = rgb(LINE, .35); ctx.lineWidth = lw * .7; ctx.beginPath(); ctx.moveTo(S(-.96), S(-.2)); ctx.quadraticCurveTo(S(.1), S(-.11), S(.97), S(-.26)); ctx.stroke(); }
  // the deckhouse and its windows
  ctx.fillStyle = '#1b293f'; ctx.strokeStyle = rgb(LINE, .65); ctx.lineWidth = lw * .8; ctx.beginPath(); ctx.rect(S(-.58), S(-.42), S(.44), S(.16)); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffd47e'; ctx.fillRect(S(-.5), S(-.375), S(.075), S(.065)); ctx.fillRect(S(-.32), S(-.375), S(.075), S(.065));
  if (!small) { glow(ctx, S(-.46), S(-.34), S(.18), LAMPC, .55); glow(ctx, S(-.28), S(-.34), S(.18), LAMPC, .55); }
  // masts, bowsprit, stays
  ctx.strokeStyle = rgb(LINE, .85); ctx.lineWidth = lw * 1.1; ctx.beginPath();
  ctx.moveTo(S(-.3), S(-.24)); ctx.lineTo(S(-.3), S(-1.78)); ctx.moveTo(S(.3), S(-.26)); ctx.lineTo(S(.3), S(-1.62)); ctx.moveTo(S(.98), S(-.36)); ctx.lineTo(S(1.5), S(-.5));
  ctx.stroke();
  if (!small) { ctx.strokeStyle = rgb(LINE, .3); ctx.lineWidth = lw * .55; ctx.beginPath(); ctx.moveTo(S(-.3), S(-1.78)); ctx.lineTo(S(-1.0), S(-.3)); ctx.moveTo(S(.3), S(-1.62)); ctx.lineTo(S(1.5), S(-.5)); ctx.moveTo(S(-.3), S(-1.7)); ctx.lineTo(S(.3), S(-1.56)); ctx.stroke(); }
  ctx.fillStyle = '#e2584a'; ctx.beginPath(); ctx.arc(S(.56), S(-.4), Math.max(1, S(.035)), 0, TAU); ctx.fill(); // the port light
  ctx.restore();
}
/* The ship as the page draws her every frame, in the light that changes
   with each flash: her unlit picture is kept, and only the light is laid on
   it, her glow behind, her sails brightened and her side lit. */
function shipLit(ctx, x, y, s, lit = 0, col = WHITE) {
  const L = Math.min(1, clamp(lit, 0, 1.3)), C = colOf(col), S = (v) => v * s;
  if (L > 0) glow(ctx, x - s * .2, y - s * .6, s * 2.6, C, .5 * L);
  layer(ctx, `ship-${s.toFixed(1)}`, `${x.toFixed(1)},${y.toFixed(1)}`, x - s * 1.62 - 2, y - s * 1.86 - 2, s * 3.4 + 4, s * 2.3 + 4, (c) => ship(c, x, y, s, 0, col, true));
  if (!(L > 0)) return;
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = rgb(LINE, .32 * L); ctx.beginPath();
  for (const [pts, cv] of [[[[-.3, -.46], [-.3, -1.46], [-.96, -1.68], [-1.04, -.44]], [-.66, -.36]], [[[.3, -.46], [.3, -1.3], [-.16, -1.5], [-.2, -.48]], [.05, -.4]], [[[1.44, -.48], [.36, -1.36], [.56, -.44]], null]]) {
    ctx.moveTo(S(pts[0][0]), S(pts[0][1])); for (let i = 1; i < pts.length; i++) ctx.lineTo(S(pts[i][0]), S(pts[i][1]));
    if (cv) ctx.quadraticCurveTo(S(cv[0]), S(cv[1]), S(pts[0][0]), S(pts[0][1])); ctx.closePath();
  }
  ctx.fill();
  ctx.beginPath(); ctx.moveTo(S(-1.0), S(-.3)); ctx.quadraticCurveTo(S(.1), S(-.2), S(1.04), S(-.37)); ctx.quadraticCurveTo(S(.98), S(-.1), S(.8), 0); ctx.lineTo(S(-.8), 0); ctx.closePath(); ctx.clip();
  const lg = ctx.createLinearGradient(S(-1), 0, S(.4), 0); lg.addColorStop(0, rgb(C, .4 * L)); lg.addColorStop(1, rgb(C, 0)); ctx.fillStyle = lg; ctx.fillRect(S(-1.1), S(-.5), S(2.2), S(.6));
  ctx.restore();
}

/* ================= the Cape Mendocino lens ================= */
/* A first-order lens of sixteen panels, as built by L. Sautter in Paris in
   1867: on the drum, sixteen narrow bull's-eye panels, each a centre lens
   with its rings round it; above, the rings of prisms that fold the upper
   light back level; below, the lower prisms; the brass astragals between
   the panels and the brass rings that bind it; the lamp at the focus; the
   whole on its pedestal, turning. cx, cy: the lamp (the drum's middle).
   H: the optic's height, its top 0.62 H above the lamp and its foot 0.38 H
   below; the pedestal adds 0.34 H. rot: the drum's turn. */
const R0 = .36, D0 = -.19, D1 = .19, U1 = -.6, B1 = .38, PANEL = TAU / 16, RV = R0 / Math.cos(PANEL / 2);
const rUp = (y) => R0 * (1 - .4 * Math.pow(clamp((D0 - y) / (D0 - U1), 0, 1), 1.5));
const rLo = (y) => R0 * (1 - .3 * Math.pow(clamp((y - D1) / (B1 - D1), 0, 1), 1.3));
const UPS = Array.from({ length: 13 }, (_, i) => D0 + (U1 - D0) * (i + 1) / 13.6);
const LOS = Array.from({ length: 6 }, (_, i) => D1 + (B1 - D1) * (i + 1) / 6.6);
function arcOf(ctx, cx, cy, H, y, r, a0, a1, steps = 30) {
  for (let i = 0; i <= steps; i++) {
    const ph = a0 + (a1 - a0) * i / steps, X = cx + H * r * Math.sin(ph), Y = cy + H * (y + r * Math.cos(ph) * KT);
    i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y);
  }
}
function pedestal(ctx, cx, cy, H) {
  const top = cy + H * (B1 + .015), mid = cy + H * .55, bot = cy + H * .72;
  ctx.fillStyle = brassH(ctx, cx - H * .3, cx + H * .3, .9); ctx.strokeStyle = rgb(BRASS_HI, .35); ctx.lineWidth = Math.max(1, H * .004);
  ctx.beginPath(); ctx.ellipse(cx, top + H * .02, H * .27, H * .27 * KT, 0, 0, TAU); ctx.fill(); ctx.stroke(); // the chariot's table
  ctx.fillStyle = rgb(BRASS_LO, .95); for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.arc(cx + i * H * .07, top + H * .05, H * .012, 0, TAU); ctx.fill(); } // its rollers
  ctx.fillStyle = roundH(ctx, cx - H * .2, cx + H * .2, [40, 52, 72], .97, .45); ctx.strokeStyle = rgb(LINE, .3);
  ctx.beginPath(); ctx.moveTo(cx - H * .16, top + H * .07); ctx.lineTo(cx + H * .16, top + H * .07); ctx.quadraticCurveTo(cx + H * .1, mid, cx + H * .12, mid + H * .05); ctx.lineTo(cx + H * .25, bot - H * .02); ctx.lineTo(cx + H * .27, bot); ctx.lineTo(cx - H * .27, bot); ctx.lineTo(cx - H * .25, bot - H * .02); ctx.lineTo(cx - H * .12, mid + H * .05); ctx.quadraticCurveTo(cx - H * .1, mid, cx - H * .16, top + H * .07); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = rgb(LINE, .14); ctx.beginPath(); for (let i = -2; i <= 2; i++) { ctx.moveTo(cx + i * H * .025, top + H * .1); ctx.lineTo(cx + i * H * .045, bot - H * .04); } ctx.stroke(); // its fluting
  ctx.strokeStyle = rgb(BRASS, .55); ctx.strokeRect(cx - H * .09, mid + H * .02, H * .18, H * .08); // the clockwork's door
}
function lensBack(ctx, cx, cy, H, ped) {
  if (ped) pedestal(ctx, cx, cy, H);
  ctx.lineWidth = Math.max(.6, H * .0018); ctx.strokeStyle = rgb(GL, .16); ctx.beginPath();
  for (const y of UPS) arcOf(ctx, cx, cy, H, y, rUp(y), Math.PI / 2, Math.PI * 1.5, 22);
  for (const y of LOS) arcOf(ctx, cx, cy, H, y, rLo(y), Math.PI / 2, Math.PI * 1.5, 22);
  ctx.stroke();
  // the glass's body: the barrel's silhouette, faintly filled
  ctx.beginPath(); ctx.moveTo(cx - H * rUp(U1), cy + H * U1);
  for (let y = U1; y <= D0; y += .02) ctx.lineTo(cx - H * rUp(y), cy + H * y);
  ctx.lineTo(cx - H * RV, cy + H * D0); ctx.lineTo(cx - H * RV, cy + H * D1);
  for (let y = D1; y <= B1; y += .02) ctx.lineTo(cx - H * rLo(y), cy + H * y);
  arcOf(ctx, cx, cy, H, B1, rLo(B1), -Math.PI / 2, Math.PI / 2, 24);
  for (let y = B1; y >= D1; y -= .02) ctx.lineTo(cx + H * rLo(y), cy + H * y);
  ctx.lineTo(cx + H * RV, cy + H * D1); ctx.lineTo(cx + H * RV, cy + H * D0);
  for (let y = D0; y >= U1; y -= .02) ctx.lineTo(cx + H * rUp(y), cy + H * y);
  ctx.closePath();
  const g = ctx.createLinearGradient(cx - H * R0, 0, cx + H * R0, 0); g.addColorStop(0, rgb(GL, .1)); g.addColorStop(.4, rgb(GL, .05)); g.addColorStop(1, rgb(GL, .12));
  ctx.fillStyle = g; ctx.fill();
}
function lensFront(ctx, cx, cy, H) {
  const lw = Math.max(.7, H * .0022);
  // the prism rings, upper and lower: glass edges, each with the lamp's gold along its lit face
  ctx.lineWidth = lw; ctx.strokeStyle = rgb(GL, .55); ctx.beginPath();
  for (const y of UPS) arcOf(ctx, cx, cy, H, y, rUp(y), -Math.PI / 2, Math.PI / 2);
  for (const y of LOS) arcOf(ctx, cx, cy, H, y, rLo(y), -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
  ctx.strokeStyle = rgb(LAMPC, .2); ctx.beginPath();
  for (const y of UPS) arcOf(ctx, cx, cy, H, y + .012, rUp(y + .012), -Math.PI / 2.4, Math.PI / 2.4);
  for (const y of LOS) arcOf(ctx, cx, cy, H, y - .012, rLo(y - .012), -Math.PI / 2.4, Math.PI / 2.4);
  ctx.stroke();
  // the brass that binds it: the drum's top and foot, the crown, the base ring
  const band = (y, r, wdt) => { ctx.lineWidth = Math.max(1.2, H * wdt); ctx.strokeStyle = rgb(BRASS_LO, .95); ctx.beginPath(); arcOf(ctx, cx, cy, H, y, r, -Math.PI / 2, Math.PI / 2); ctx.stroke(); ctx.lineWidth = Math.max(.6, H * wdt * .45); ctx.strokeStyle = rgb(BRASS_HI, .75); ctx.beginPath(); arcOf(ctx, cx, cy, H, y - wdt * .2, r, -Math.PI / 2.6, Math.PI / 2.6); ctx.stroke(); };
  band(D0, RV, .011); band(D1, RV, .011); band(U1, rUp(U1), .013); band(B1, rLo(B1), .016);
  // the crown: a low brass cap with its vent
  const cr = rUp(U1);
  ctx.fillStyle = brassH(ctx, cx - H * cr, cx + H * cr, .92); ctx.strokeStyle = rgb(BRASS_HI, .4); ctx.lineWidth = lw;
  ctx.beginPath(); arcOf(ctx, cx, cy, H, U1, cr, -Math.PI / 2, Math.PI / 2, 20); ctx.quadraticCurveTo(cx + H * cr * .9, cy + H * (U1 - .05), cx, cy + H * (U1 - .055)); ctx.quadraticCurveTo(cx - H * cr * .9, cy + H * (U1 - .05), cx - H * cr, cy + H * U1); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = rgb(BRASS, .95); ctx.beginPath(); ctx.ellipse(cx, cy + H * (U1 - .06), H * .035, H * .012, 0, 0, TAU); ctx.fill(); ctx.fillRect(cx - H * .008, cy + H * (U1 - .09), H * .016, H * .03);
  // the barrel's outline
  ctx.strokeStyle = rgb(BRASS, .5); ctx.lineWidth = lw; ctx.beginPath();
  for (const sg of [-1, 1]) { ctx.moveTo(cx + sg * H * rUp(U1), cy + H * U1); for (let y = U1; y <= D0; y += .02) ctx.lineTo(cx + sg * H * rUp(y), cy + H * y); ctx.moveTo(cx + sg * H * rLo(D1), cy + H * D1); for (let y = D1; y <= B1; y += .02) ctx.lineTo(cx + sg * H * rLo(y), cy + H * y); }
  ctx.stroke();
}
/* the burner: Fresnel's lamp of several round wicks, one inside another, its flame at the focus */
function burner(ctx, cx, cy, H, lit) {
  const tw = Math.max(1, H * .014);
  ctx.fillStyle = brassH(ctx, cx - tw, cx + tw, .6); ctx.fillRect(cx - tw, cy + H * .04, tw * 2, H * (B1 - .04)); // the oil tube
  ctx.fillStyle = brassH(ctx, cx - H * .045, cx + H * .045, .8); ctx.fillRect(cx - H * .045, cy + H * .026, H * .09, H * .016); // the wick collar
  if (lit > 0) {
    glow(ctx, cx, cy, H * .42, LAMPC, .5 * lit);
    const flame = (k, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(cx - H * .04 * k, cy + H * .027); ctx.bezierCurveTo(cx - H * .046 * k, cy - H * .018 * k, cx - H * .02 * k, cy - H * .045 * k, cx, cy - H * .068 * k); ctx.bezierCurveTo(cx + H * .02 * k, cy - H * .045 * k, cx + H * .046 * k, cy - H * .018 * k, cx + H * .04 * k, cy + H * .027); ctx.closePath(); ctx.fill(); };
    flame(1, `rgba(255,196,110,${(.85 * lit).toFixed(3)})`); flame(.62, `rgba(255,246,222,${(.95 * lit).toFixed(3)})`); // the broad flame of Fresnel's nested wicks
  }
}
function ribs(ctx, cx, cy, H, rot, front) {
  ctx.beginPath();
  for (let k = 0; k < 16; k++) {
    const ph = rot + (k + .5) * PANEL, c = Math.cos(ph);
    if (front ? c < -.02 : c >= -.02) continue;
    const sp = Math.sin(ph);
    let first = true;
    for (let y = U1; y <= D0 + 1e-6; y += .04) { const r = rUp(y), X = cx + H * r * sp, Y = cy + H * (y + r * c * KT); first ? ctx.moveTo(X, Y) : ctx.lineTo(X, Y); first = false; }
    ctx.moveTo(cx + H * RV * sp, cy + H * (D0 + RV * c * KT)); ctx.lineTo(cx + H * RV * sp, cy + H * (D1 + RV * c * KT));
    first = true;
    for (let y = D1; y <= B1 + 1e-6; y += .038) { const r = rLo(y), X = cx + H * r * sp, Y = cy + H * (y + r * c * KT); first ? ctx.moveTo(X, Y) : ctx.lineTo(X, Y); first = false; }
  }
}
const RINGS = Array.from({ length: 8 }, (_, j) => .026 + .0235 * j);
/* a panel's face: its glass and the rings round its bull's-eye, cut off by
   its edges, in the lens's units with the bull's-eye at 0, 0; in the
   panel's own glass blue, or in the lamp's gold that lies over it when lit */
const PHW = R0 * Math.tan(PANEL / 2);
function panelFace(ctx, name, H, gold) {
  return face(ctx, name + (gold ? '-gold' : '-glass'), `${H.toFixed(1)}`, H, -PHW, D0, 2 * PHW, D1 - D0, (c, px1) => {
    const col = gold ? LAMPC : GL;
    c.fillStyle = rgb(col, gold ? .1 : .15); c.fillRect(-PHW, D0, 2 * PHW, D1 - D0);
    c.beginPath(); c.rect(-PHW, D0, 2 * PHW, D1 - D0); c.clip();
    c.beginPath(); for (const rho of RINGS) { c.moveTo(rho, 0); c.arc(0, 0, rho, 0, TAU); }
    c.lineWidth = Math.max(.6, H * .0017) / H; c.strokeStyle = rgb(col, gold ? .32 : .67); c.stroke();
  });
}
function panels(ctx, cx, cy, H, rot, lit, name = 'lens') {
  const order = [];
  for (let i = 0; i < 16; i++) { const ph = rot + i * PANEL; if (Math.cos(ph) > -.05) order.push(ph); }
  order.sort((a, b) => Math.cos(a) - Math.cos(b));
  const Fg = panelFace(ctx, name, H, false), Fl = lit > 0 ? panelFace(ctx, name, H, true) : null, ga = ctx.globalAlpha;
  for (const ph of order) {
    const c = Math.cos(ph), s = Math.sin(ph), f = Math.max(0, c);
    const px = (u, v) => cx + H * (R0 * s + u * c), py = (u, v) => cy + H * (v + (R0 * c - u * s) * KT);
    // the panel's glass and rings, set on the drum: (u, v) -> (px, py) is affine
    ctx.save(); ctx.imageSmoothingQuality = 'high';
    ctx.transform(H * c, -H * s * KT, 0, H, cx + H * R0 * s, cy + H * R0 * c * KT);
    if (Fg) { ctx.globalAlpha = ga * (.33 + .67 * f); ctx.drawImage(Fg.cv, Fg.x, Fg.y, Fg.w, Fg.h); }
    if (Fl && lit * f > .005) { ctx.globalAlpha = ga * lit * f; ctx.drawImage(Fl.cv, Fl.x, Fl.y, Fl.w, Fl.h); }
    ctx.restore();
    ctx.fillStyle = rgb(lit > 0 ? LAMPC : GL, (lit > 0 ? .35 + .55 * lit : .3) * (.35 + .65 * f)); ctx.beginPath(); ctx.ellipse(px(0, 0), py(0, 0), Math.max(.8, H * .013 * Math.max(.15, Math.abs(c))), H * .013, 0, 0, TAU); ctx.fill();
  }
}
/* Each panel's beam: a narrow cone out of its bull's-eye, level, turning
   with the drum. Seen from a little above, the beams that run away from us
   rise on the page and pass behind the lens; those that run towards us
   fall and pass in front. */
function beams(ctx, cx, cy, H, rot, len, a, which, col = FLASHC, n = 16) {
  if (!(a > 0)) return;
  const spread = 2.4 * D2R;
  for (let i = 0; i < n; i++) {
    const ph = rot + i * TAU / n, c = Math.cos(ph), s = Math.sin(ph);
    if (which === 'back' ? c >= 0 : c < 0) continue;
    const ox = cx + H * R0 * s, oy = cy + H * R0 * c * KT, fx2 = ox + len * s, fy2 = oy + len * c * KT;
    const dx = fx2 - ox, dy = fy2 - oy, dl = Math.hypot(dx, dy) || 1, nx = -dy / dl, ny = dx / dl;
    const wF = len * Math.tan(spread) * Math.max(Math.abs(c * nx - s * KT * ny), Math.abs(ny)) + 1, w0 = H * .03;
    const g = ctx.createLinearGradient(ox, oy, fx2, fy2);
    const k = a * (which === 'back' ? .55 : .9) * (.55 + .45 * Math.abs(s));
    g.addColorStop(0, rgb(col, .5 * k)); g.addColorStop(.25, rgb(col, .26 * k)); g.addColorStop(1, rgb(col, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(ox + nx * w0, oy + ny * w0); ctx.lineTo(fx2 + nx * wF, fy2 + ny * wF); ctx.lineTo(fx2 - nx * wF, fy2 - ny * wF); ctx.lineTo(ox - nx * w0, oy - ny * w0); ctx.closePath(); ctx.fill();
  }
}
/* The whole lens, in its layers: what is behind the drum, the lamp, the
   drum's panels, the frame in front, each panel's flash as it faces us. */
function lens16(ctx, w, h, cx, cy, H, rot, o = {}) {
  const lit = o.lit ?? 1, a = o.a ?? 1, name = o.name || 'lens', key = `${cx.toFixed(1)},${cy.toFixed(1)},${H.toFixed(1)},${o.ped ? 1 : 0}`;
  const box = [cx - H * (RV + .03) - 2, cy + H * (U1 - .1) - 2, H * (RV + .03) * 2 + 4, H * ((o.ped ? .74 : B1 + .04) - U1 + .1) + 4]; // the lens's box
  ctx.save(); ctx.globalAlpha *= a;
  if (o.beams) beams(ctx, cx, cy, H, rot, o.beams, o.beamA ?? 1, 'back');
  if (o.step) turning(ctx, name, `${key},${lit.toFixed(2)}`, box, rot, o.step, (c, r) => lensBody(c, cx, cy, H, r, lit, name, o.ped, key, box));
  else lensBody(ctx, cx, cy, H, rot, lit, name, o.ped, key, box);
  if (o.beams) beams(ctx, cx, cy, H, rot, o.beams, o.beamA ?? 1, 'front');
  for (const [gx, gy, g] of glaresOf(cx, cy, H, rot, lit, o.glareW || 5.5 * D2R)) { glow(ctx, gx, gy, H * .36 * (.5 + g), FLASHC, .8 * g); glow(ctx, gx, gy, H * .07, [255, 255, 255], .9 * g); }
  ctx.restore();
}
/* The lens without its flashes: what is behind the drum, the lamp, the
   panels, the frame in front. Given a key, the parts that never move come
   from layers; without one, all is drawn straight. */
function lensBody(ctx, cx, cy, H, rot, lit, name, ped, key, box) {
  if (key) layer(ctx, name + '-back', key, ...box, (c) => lensBack(c, cx, cy, H, ped)); else lensBack(ctx, cx, cy, H, ped);
  ctx.lineWidth = Math.max(.6, H * .002); ctx.strokeStyle = rgb(BRASS, .22); ribs(ctx, cx, cy, H, rot, false); ctx.stroke();
  if (key) layer(ctx, name + '-lamp', `${key},${lit.toFixed(2)}`, cx - H * .43, cy - H * .43, H * .86, Math.max(H * .86, H * (B1 + .45)), (c) => burner(c, cx, cy, H, lit)); else burner(ctx, cx, cy, H, lit);
  panels(ctx, cx, cy, H, rot, lit, name);
  if (key) layer(ctx, name + '-front', key, ...box, (c) => lensFront(c, cx, cy, H)); else lensFront(ctx, cx, cy, H);
  ctx.lineWidth = Math.max(.8, H * .0042); ctx.strokeStyle = brassH(ctx, cx - H * R0, cx + H * R0, .9); ribs(ctx, cx, cy, H, rot, true); ctx.stroke();
}
/* each panel's flash as it comes round to face you: where its bull's-eye is, and how bright */
function glaresOf(cx, cy, H, rot, lit, glareW) {
  const out = [];
  if (!(lit > 0)) return out;
  for (let i = 0; i < 16; i++) {
    const ph = rot + i * PANEL, c = Math.cos(ph);
    if (c <= -.05) continue;
    const g = Math.exp(-((wrapA(ph) / glareW) ** 2)) * lit;
    if (g > .01) out.push([cx + H * R0 * Math.sin(ph), cy + H * R0 * c * KT, g]);
  }
  return out;
}
/* A lens that turns slowly (the hero's, once in half a minute; the close's,
   once in eight) is painted whole at small steps of its turn, the next step
   ahead of time while the page is idle, so a frame sets down one picture
   and lights the panel that faces you. A step is a fraction of a degree:
   the drum's edge moves a pixel or two between them. */
const idle = window.requestIdleCallback ? (f) => requestIdleCallback(f, { timeout: 150 }) : (f) => setTimeout(f, 30);
const turns = new Map();
function turning(ctx, name, key, box, rot, step, paint) {
  const dpr = scaleOf(ctx), k = Math.round(rot / step), want = (kk) => `${key}@${dpr}|${kk}`;
  const x0 = Math.floor(box[0]), y0 = Math.floor(box[1]), w0 = Math.ceil(box[0] + box[2]) - x0, h0 = Math.ceil(box[1] + box[3]) - y0;
  let T = turns.get(name);
  if (!T) { T = { now: { cv: document.createElement('canvas'), key: '' }, next: { cv: document.createElement('canvas'), key: '' }, ask: false, k, dir: 1 }; turns.set(name, T); }
  const into = (L, kk) => {
    const W = Math.max(1, Math.round(w0 * dpr)), Hh = Math.max(1, Math.round(h0 * dpr));
    if (L.cv.width !== W || L.cv.height !== Hh) { L.cv.width = W; L.cv.height = Hh; }
    const c2 = L.cv.getContext('2d'); if (!c2) return false;
    c2.setTransform(1, 0, 0, 1, 0, 0); c2.clearRect(0, 0, W, Hh); c2.setTransform(dpr, 0, 0, dpr, -x0 * dpr, -y0 * dpr);
    paint(c2, kk * step); L.key = want(kk); return true;
  };
  if (k !== T.k) { T.dir = k > T.k ? 1 : -1; T.k = k; }
  if (T.now.key !== want(k)) {
    if (T.next.key === want(k)) { const sw = T.now; T.now = T.next; T.next = sw; }
    else if (!into(T.now, k)) { paint(ctx, rot); return; }
  }
  ctx.drawImage(T.now.cv, x0, y0, w0, h0);
  if (!reduce && !T.ask && T.next.key !== want(k + T.dir)) {
    T.ask = true;
    idle(() => { T.ask = false; const kk = T.k + T.dir; if (T.next.key !== want(kk) && T.now.key !== want(kk)) into(T.next, kk); });
  }
}

/* ================= Fresnel's lens at Cordouan, 1823 ================= */
/* An octagonal drum of eight square panels of stepped rings round the lamp;
   above them, eight small lenses leaning in, each throwing the upper light
   onto a mirror above it that turns it to the horizon; below, four rings of
   small mirrors set like the slats of a blind; an iron frame; the whole on
   a turning table. cx, cy: the lamp. r: the drum's apothem. n: the rings on
   each panel. */
function cordouanLens(ctx, cx, cy, r, n, rot, lit) {
  const hw = r * Math.tan(Math.PI / 8), top = cy - hw, bot = cy + hw, lw = Math.max(.7, r * .008), PV = r / Math.cos(Math.PI / 8);
  const P = (ph, y, rr) => [cx + rr * Math.sin(ph), y + rr * Math.cos(ph) * KT];
  const ring = (y, rr, a0, a1) => { for (let i = 0; i <= 26; i++) { const q = P(a0 + (a1 - a0) * i / 26, y, rr); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); } };
  // the turning table and its column
  ctx.fillStyle = roundH(ctx, cx - r * .5, cx + r * .5, [40, 52, 72], .97, .45); ctx.strokeStyle = rgb(LINE, .3); ctx.lineWidth = lw;
  ctx.beginPath(); ctx.moveTo(cx - r * .22, bot + r * .62); ctx.lineTo(cx + r * .22, bot + r * .62); ctx.lineTo(cx + r * .4, bot + r * 1.1); ctx.lineTo(cx - r * .4, bot + r * 1.1); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = rgb([54, 66, 86], .97); ctx.beginPath(); ctx.ellipse(cx, bot + r * .62, r * .62, r * .62 * KT, 0, 0, TAU); ctx.fill(); ctx.stroke();
  // what is behind: the far posts and rings
  ctx.strokeStyle = rgb(LINE, .14); ctx.beginPath();
  for (let k = 0; k < 8; k++) { const ph = rot + (k + .5) * TAU / 8; if (Math.cos(ph) >= 0) continue; const a = P(ph, top - r * .86, r * .95), b = P(ph, bot + r * .56, PV * .9); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); }
  ring(top, PV, Math.PI / 2, Math.PI * 1.5); ring(bot, PV, Math.PI / 2, Math.PI * 1.5); ctx.stroke();
  // the lamp: Fresnel's own, of four round wicks
  ctx.fillStyle = rgb(BRASS, .5); ctx.fillRect(cx - r * .025, cy + r * .1, r * .05, bot + r * .6 - cy - r * .1);
  ctx.fillStyle = rgb(BRASS, .7); ctx.fillRect(cx - r * .09, cy + r * .08, r * .18, r * .04);
  if (lit > 0) { glow(ctx, cx, cy, r * .9, LAMPC, .5 * lit); ctx.fillStyle = `rgba(255,200,120,${(.8 * lit).toFixed(3)})`; ctx.beginPath(); ctx.ellipse(cx, cy - r * .01, r * .085, r * .1, 0, 0, TAU); ctx.fill(); ctx.fillStyle = `rgba(255,246,222,${(.95 * lit).toFixed(3)})`; ctx.beginPath(); ctx.ellipse(cx, cy, r * .05, r * .065, 0, 0, TAU); ctx.fill(); }
  // the lower mirrors: four rings of slats
  for (let m = 0; m < 4; m++) {
    const y0 = bot + r * (.07 + m * .12), rr = PV * (.96 - m * .06);
    ctx.strokeStyle = rgb(LINE, .3); ctx.lineWidth = lw; ctx.beginPath(); ring(y0, rr, -Math.PI / 2, Math.PI / 2); ring(y0 + r * .09, rr * .97, -Math.PI / 2, Math.PI / 2); ctx.stroke();
    ctx.strokeStyle = rgb([200, 214, 230], .55); ctx.beginPath();
    for (let k = 0; k < 24; k++) { const ph = rot * .0 + (k + (m % 2) * .5) * TAU / 24 + rot; if (Math.cos(ph) < .05) continue; const a = P(ph, y0 + r * .015, rr), b = P(ph + .05, y0 + r * .08, rr * .97); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); }
    ctx.stroke();
  }
  // the drum's eight panels, back to front
  const order = [];
  for (let k = 0; k < 8; k++) { const ph = rot + k * TAU / 8; if (Math.cos(ph) > -.05) order.push(ph); }
  order.sort((a, b) => Math.cos(a) - Math.cos(b));
  let glint = [];
  const cface = (gold) => face(ctx, 'cord-' + (gold ? 'gold' : 'glass'), `${r.toFixed(1)},${n}`, 1, -hw, -hw, 2 * hw, 2 * hw, (c) => {
    const col = gold ? LAMPC : GL;
    c.fillStyle = rgb(col, gold ? .1 : .15); c.fillRect(-hw, -hw, 2 * hw, 2 * hw);
    c.beginPath(); c.rect(-hw, -hw, 2 * hw, 2 * hw); c.clip(); c.beginPath();
    for (let j = 1; j <= n; j++) { const rho = hw * 1.4 * (j - .3) / n; c.moveTo(rho, 0); c.arc(0, 0, rho, 0, TAU); }
    c.lineWidth = lw * .9; c.strokeStyle = rgb(col, gold ? .35 : .75); c.stroke();
  });
  const Fg = cface(false), Fl = lit > 0 ? cface(true) : null, ga = ctx.globalAlpha;
  for (const ph of order) {
    const c = Math.cos(ph), s = Math.sin(ph), f = Math.max(0, c);
    const px = (u) => cx + r * s + u * c, py = (u, v) => cy + v + (r * c - u * s) * KT;
    ctx.save(); ctx.imageSmoothingQuality = 'high'; ctx.transform(c, -s * KT, 0, 1, cx + r * s, cy + r * c * KT);
    if (Fg) { ctx.globalAlpha = ga * (.33 + .67 * f); ctx.drawImage(Fg.cv, Fg.x, Fg.y, Fg.w, Fg.h); }
    if (Fl && lit * f > .005) { ctx.globalAlpha = ga * lit * f; ctx.drawImage(Fl.cv, Fl.x, Fl.y, Fl.w, Fl.h); }
    ctx.restore();
    const gl = Math.exp(-((wrapA(ph) / (16 * D2R)) ** 2)) * lit;
    if (gl > .02) glint.push([px(0), py(0, 0), gl]);
  }
  // the upper lenses, leaning in, and the mirrors over them
  for (let k = 0; k < 8; k++) {
    const ph = rot + k * TAU / 8, c = Math.cos(ph); if (c < -.05) continue;
    const f = Math.max(0, c), half = TAU / 16 * .62;
    const l = [P(ph - half, top - r * .08, r * .8), P(ph + half, top - r * .08, r * .8), P(ph + half * .8, top - r * .44, r * .62), P(ph - half * .8, top - r * .44, r * .62)];
    ctx.beginPath(); ctx.moveTo(...l[0]); for (const q of l.slice(1)) ctx.lineTo(...q); ctx.closePath(); ctx.fillStyle = rgb(GL, .06 + .1 * f); ctx.fill(); ctx.strokeStyle = rgb(GL, .3 + .4 * f); ctx.lineWidth = lw * .9; ctx.stroke();
    const m = P(ph, top - r * .26, r * .72); ctx.beginPath(); ctx.ellipse(m[0], m[1], r * .07 * Math.max(.2, f), r * .07, 0, 0, TAU); ctx.stroke(); if (lit > 0) { ctx.fillStyle = rgb(LAMPC, .3 * lit * f); ctx.fill(); }
    const mh = TAU / 16 * .9, mm = [P(ph - mh, top - r * .52, r * .58), P(ph + mh, top - r * .52, r * .58), P(ph + mh, top - r * .86, r * .95), P(ph - mh, top - r * .86, r * .95)];
    const mg = ctx.createLinearGradient(mm[0][0], mm[0][1], mm[2][0], mm[2][1]); mg.addColorStop(0, `rgba(150,168,190,${(.25 + .35 * f).toFixed(3)})`); mg.addColorStop(1, `rgba(220,230,240,${(.2 + .45 * f).toFixed(3)})`);
    ctx.beginPath(); ctx.moveTo(...mm[0]); for (const q of mm.slice(1)) ctx.lineTo(...q); ctx.closePath(); ctx.fillStyle = mg; ctx.fill(); ctx.strokeStyle = rgb(LINE, .45); ctx.stroke();
  }
  // the iron frame: eight posts at the drum's corners, the rings that tie them
  ctx.strokeStyle = rgb([150, 164, 184], .85); ctx.lineWidth = lw * 1.6; ctx.beginPath();
  for (let k = 0; k < 8; k++) { const ph = rot + (k + .5) * TAU / 8; if (Math.cos(ph) < -.02) continue; const a = P(ph, top, PV), b = P(ph, bot, PV); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); const c1 = P(ph, top - r * .5, r * .64), c2 = P(ph, top - r * .88, r * .97); ctx.moveTo(a[0], a[1]); ctx.lineTo(c1[0], c1[1]); ctx.lineTo(c2[0], c2[1]); const d1 = P(ph, bot + r * .55, PV * .9); ctx.moveTo(b[0], b[1]); ctx.lineTo(d1[0], d1[1]); }
  ring(top, PV, -Math.PI / 2, Math.PI / 2); ring(bot, PV, -Math.PI / 2, Math.PI / 2); ring(top - r * .5, r * .6, -Math.PI / 2, Math.PI / 2); ring(top - r * .88, r * .97, -Math.PI / 2, Math.PI / 2); ring(bot + r * .55, PV * .9, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
  for (const [gx, gy, g] of glint) { glow(ctx, gx, gy, r * .6, FLASHC, .65 * g); glow(ctx, gx, gy, r * .1, [255, 255, 255], .85 * g); }
}

/* ================= the towers ================= */
/* x: the tower's axis; yb: its foot; yl: its lamp. on: how lit the lantern
   is; col: its light. Each is drawn from its own photographs and plans. */
function lantern(ctx, x, yg, yl, hw, Ht, on, col, roof = BLACKL) {
  const lw = Math.max(.6, Ht * .008);
  ctx.fillStyle = rgb(BLACKL, .95); ctx.fillRect(x - hw * 1.9, yg - Math.max(1, Ht * .012), hw * 3.8, Math.max(1.2, Ht * .016)); // the gallery
  ctx.strokeStyle = rgb(LINE, .5); ctx.lineWidth = lw * .8; ctx.beginPath(); ctx.moveTo(x - hw * 1.85, yg - Ht * .055); ctx.lineTo(x + hw * 1.85, yg - Ht * .055);
  if (Ht > 40) for (let i = -4; i <= 4; i++) { ctx.moveTo(x + i * hw * .46, yg - Ht * .055); ctx.lineTo(x + i * hw * .46, yg - Ht * .01); }
  ctx.stroke();
  ctx.fillStyle = rgb(roof, .95); ctx.fillRect(x - hw * 1.1, yl + Ht * .085, hw * 2.2, yg - yl - Ht * .085); // the watch room's parapet
  const gy0 = yl - Ht * .095, gy1 = yl + Ht * .085;
  const gg = ctx.createLinearGradient(0, gy0, 0, gy1); gg.addColorStop(0, rgb(col, .25 + .7 * on)); gg.addColorStop(.5, rgb([255, 252, 236], .3 + .7 * on)); gg.addColorStop(1, rgb(col, .25 + .6 * on));
  ctx.fillStyle = on > .02 ? gg : 'rgba(40,58,82,.9)'; ctx.fillRect(x - hw, gy0, hw * 2, gy1 - gy0); // the glazing
  ctx.strokeStyle = rgb(BLACKL, .9); ctx.lineWidth = Math.max(.6, hw * .14); ctx.beginPath(); ctx.moveTo(x - hw * .33, gy0); ctx.lineTo(x - hw * .33, gy1); ctx.moveTo(x + hw * .33, gy0); ctx.lineTo(x + hw * .33, gy1); if (Ht > 30) { ctx.moveTo(x - hw, (gy0 + gy1) / 2); ctx.lineTo(x + hw, (gy0 + gy1) / 2); } ctx.stroke();
  ctx.fillStyle = rgb(roof, .97); ctx.beginPath(); ctx.moveTo(x - hw * 1.2, gy0); ctx.quadraticCurveTo(x - hw * .9, yl - Ht * .2, x, yl - Ht * .2); ctx.quadraticCurveTo(x + hw * .9, yl - Ht * .2, x + hw * 1.2, gy0); ctx.closePath(); ctx.fill(); // the roof
  ctx.beginPath(); ctx.arc(x, yl - Ht * .225, Math.max(.8, Ht * .028), 0, TAU); ctx.fill(); // the ventilator ball
  ctx.strokeStyle = rgb(roof, .97); ctx.lineWidth = Math.max(.5, Ht * .006); ctx.beginPath(); ctx.moveTo(x, yl - Ht * .25); ctx.lineTo(x, yl - Ht * .3); ctx.stroke();
  if (on > .02) glow(ctx, x, yl, Ht * (.5 + .9 * on), col, .55 * on);
}
function cone(ctx, x, yb, yt, hb, ht, c, a = .97) { // a tapering round tower, lit from the left
  ctx.fillStyle = roundH(ctx, x - hb, x + hb, c, a, .52); ctx.beginPath(); ctx.moveTo(x - hb, yb); ctx.lineTo(x - ht, yt); ctx.lineTo(x + ht, yt); ctx.lineTo(x + hb, yb); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = rgb(LINE, .4); ctx.lineWidth = Math.max(.5, (yb - yt) * .007); ctx.stroke();
}
function slice(ctx, x, yb, yt, hb, ht, f0, f1, c) { // a band round a cone, between two fractions of its height
  const y0 = yb - (yb - yt) * f0, y1 = yb - (yb - yt) * f1, w0 = hb + (ht - hb) * f0, w1 = hb + (ht - hb) * f1;
  ctx.fillStyle = roundH(ctx, x - w0, x + w0, c, .97, .7); ctx.beginPath(); ctx.moveTo(x - w0, y0); ctx.lineTo(x - w1, y1); ctx.lineTo(x + w1, y1); ctx.lineTo(x + w0, y0); ctx.closePath(); ctx.fill();
}
function windows(ctx, x, yb, yt, hb, ht, fr, s) { // small windows up the tower's face
  ctx.fillStyle = 'rgba(18,26,38,.85)';
  for (const f of fr) { const y = yb - (yb - yt) * f, ww = Math.max(1, s * .1); ctx.fillRect(x - ww * .5, y - ww * 1.4, ww, ww * 2.2); }
}
/* Cape Disappointment, 1856: a conical brick tower 16 m high, white, the
   black band of 1930 that tells it from North Head by day, a black lantern. */
function towerCD(ctx, x, yb, yl, on, col = FLASHC) {
  const Ht = yb - yl; if (Ht < 4) return;
  const yg = yl + .17 * Ht, hb = .14 * Ht, ht = .105 * Ht;
  cone(ctx, x, yb, yg, hb, ht, WHITEW);
  slice(ctx, x, yb, yg, hb, ht, .44, .62, BLACKL);
  if (Ht > 24) { windows(ctx, x, yb, yg, hb, ht, [.26, .78], Ht * .5); ctx.fillStyle = 'rgba(18,26,38,.9)'; ctx.fillRect(x - Ht * .03, yb - Ht * .085, Ht * .06, Ht * .085); }
  lantern(ctx, x, yg, yl, .085 * Ht, Ht, on, col);
}
/* North Head, 1898: a white conical tower 20 m high on a sandstone base,
   on the head three kilometres north. */
function towerNH(ctx, x, yb, yl, on, col = FLASHC) {
  const Ht = yb - yl; if (Ht < 4) return;
  const yg = yl + .15 * Ht, hb = .13 * Ht, ht = .09 * Ht;
  cone(ctx, x, yb, yg, hb, ht, WHITEW);
  slice(ctx, x, yb, yg, hb, ht, 0, .07, [176, 150, 112]);
  if (Ht > 24) { windows(ctx, x, yb, yg, hb, ht, [.3, .6, .86], Ht * .45); ctx.fillStyle = 'rgba(18,26,38,.9)'; ctx.fillRect(x - Ht * .028, yb - Ht * .1, Ht * .056, Ht * .09); }
  lantern(ctx, x, yg, yl, .078 * Ht, Ht, on, col);
}
/* Cordouan: the stone tower on its reef in the Gironde estuary, the round
   platform, the king's apartment and the chapel in tiers with their
   cornices, and Teulère's tall cone of 1788 above them. */
function towerCord(ctx, x, yb, yl, on, col = FLASHC) {
  const Ht = (yb - yl) / .93; if (Ht < 8) return;
  const y = (f) => yb - Ht * f, lw = Math.max(.6, Ht * .005);
  ctx.fillStyle = roundH(ctx, x - Ht * .5, x + Ht * .5, STONE, .95, .5); ctx.strokeStyle = rgb(LINE, .35); ctx.lineWidth = lw;
  ctx.beginPath(); ctx.moveTo(x - Ht * .46, yb); ctx.lineTo(x - Ht * .44, y(.05)); ctx.lineTo(x + Ht * .44, y(.05)); ctx.lineTo(x + Ht * .46, yb); ctx.closePath(); ctx.fill(); ctx.stroke(); // the platform's wall
  ctx.fillStyle = rgb(STONE, .9); ctx.beginPath(); ctx.ellipse(x, y(.05), Ht * .44, Ht * .44 * KT * .5, 0, Math.PI, TAU); ctx.fill();
  const tier = (f0, f1, w, ww) => { ctx.fillStyle = roundH(ctx, x - w, x + w, STONE, .97, .5); ctx.beginPath(); ctx.moveTo(x - w, y(f0)); ctx.lineTo(x - ww, y(f1)); ctx.lineTo(x + ww, y(f1)); ctx.lineTo(x + w, y(f0)); ctx.closePath(); ctx.fill(); ctx.stroke(); };
  const cornice = (f, w) => { ctx.fillStyle = rgb(STONE.map((v) => v * .8), .97); ctx.fillRect(x - w, y(f) - Ht * .012, w * 2, Ht * .018); if (Ht > 60) { ctx.strokeStyle = rgb(LINE, .3); ctx.beginPath(); for (let k = -6; k <= 6; k++) { ctx.moveTo(x + k * w / 6.5, y(f) - Ht * .012); ctx.lineTo(x + k * w / 6.5, y(f) - Ht * .03); } ctx.stroke(); } };
  tier(.05, .31, Ht * .19, Ht * .18); cornice(.31, Ht * .21);
  tier(.31, .47, Ht * .15, Ht * .14); cornice(.47, Ht * .165);
  ctx.fillStyle = roundH(ctx, x - Ht * .14, x + Ht * .14, STONE, .97, .5); ctx.beginPath(); ctx.moveTo(x - Ht * .14, y(.47)); ctx.quadraticCurveTo(x - Ht * .13, y(.52), x - Ht * .095, y(.53)); ctx.lineTo(x + Ht * .095, y(.53)); ctx.quadraticCurveTo(x + Ht * .13, y(.52), x + Ht * .14, y(.47)); ctx.fill(); // the chapel's dome
  tier(.53, .86, Ht * .09, Ht * .058); // Teulère's cone
  if (Ht > 40) {
    ctx.strokeStyle = rgb(LINE, .28); ctx.beginPath(); for (const k of [-1, -.33, .33, 1]) { ctx.moveTo(x + k * Ht * .15, y(.07)); ctx.lineTo(x + k * Ht * .145, y(.29)); } ctx.stroke(); // pilasters
    ctx.fillStyle = 'rgba(18,26,38,.85)';
    for (const [f, k] of [[.18, -.08], [.18, .08], [.39, 0], [.6, 0], [.7, 0], [.79, 0]]) { const ww = Ht * .022; ctx.beginPath(); ctx.moveTo(x + k * Ht - ww, y(f)); ctx.lineTo(x + k * Ht - ww, y(f) - ww * 2); ctx.arc(x + k * Ht, y(f) - ww * 2, ww, Math.PI, 0); ctx.lineTo(x + k * Ht + ww, y(f)); ctx.fill(); }
    ctx.beginPath(); ctx.moveTo(x - Ht * .035, y(.05)); ctx.lineTo(x - Ht * .035, y(.12)); ctx.arc(x, y(.12), Ht * .035, Math.PI, 0); ctx.lineTo(x + Ht * .035, y(.05)); ctx.fill();
  }
  lantern(ctx, x, y(.86), yl, Ht * .05, Ht * .55, on, col, [40, 46, 56]);
}
/* Cape Mendocino, 1868: a sixteen-sided pyramidal tower of cast-iron
   plates, 13 m high, on a bluff that puts its lamp 129 m above the sea. */
function towerMend(ctx, x, yb, yl, on, col = FLASHC) {
  const Ht = yb - yl; if (Ht < 4) return;
  const yg = yl + .19 * Ht, hb = .21 * Ht, ht = .13 * Ht;
  cone(ctx, x, yb, yg, hb, ht, IRONW);
  if (Ht > 20) {
    ctx.strokeStyle = rgb([90, 104, 124], .7); ctx.lineWidth = Math.max(.5, Ht * .006); ctx.beginPath();
    for (let k = -3; k <= 3; k++) { const s = Math.sin(k * TAU / 16); ctx.moveTo(x + hb * s, yb); ctx.lineTo(x + ht * s, yg); }
    for (const f of [.33, .66]) { const yy = yb - (yb - yg) * f, ww = hb + (ht - hb) * f; ctx.moveTo(x - ww, yy); ctx.lineTo(x + ww, yy); }
    ctx.stroke(); ctx.fillStyle = 'rgba(18,26,38,.9)'; ctx.fillRect(x - Ht * .035, yb - Ht * .12, Ht * .07, Ht * .12);
  }
  lantern(ctx, x, yg, yl, .1 * Ht, Ht, on, col);
}

/* ================= the land, the trees, the surf ================= */
/* A Sitka spruce: a straight trunk and its tiers of drooping branches. */
function spruce(ctx, x, yb, h, a = 1) {
  ctx.beginPath(); ctx.moveTo(x, yb - h);
  for (let i = 0; i < 6; i++) { const y0 = yb - h * (1 - (i + 1) / 6.4), w = h * (.06 + .055 * i); ctx.lineTo(x + w, y0); ctx.lineTo(x + w * .42, y0 - h * .035); }
  ctx.lineTo(x + h * .05, yb); ctx.lineTo(x - h * .05, yb);
  for (let i = 5; i >= 0; i--) { const y0 = yb - h * (1 - (i + 1) / 6.4), w = h * (.06 + .055 * i); ctx.lineTo(x - w * .42, y0 - h * .035); ctx.lineTo(x - w, y0); }
  ctx.closePath(); ctx.fillStyle = rgb(PINE, .96 * a); ctx.fill(); ctx.strokeStyle = rgb([120, 160, 150], .22 * a); ctx.lineWidth = .8; ctx.stroke();
}
/* breakers: rows of short white crests with their spray along a stretch of
   the sea line, the nearer rows lower and larger */
function surf(ctx, x0, x1, seaY, s, t, a = 1, rows = 2) {
  if (x1 <= x0 || !(a > 0)) return;
  const ph = reduce ? 0 : t * .00035;
  for (let r = rows - 1; r >= 0; r--) {
    const sz = s * (1 - r * .3), step = sz * 2.6, off = r * sz * .9, sh = frac(ph * (1 + r * .3)) * step;
    ctx.strokeStyle = rgb([236, 244, 250], (.75 - r * .2) * a); ctx.lineWidth = Math.max(.9, sz * .16); ctx.beginPath();
    for (let x = x0 + sh + (r % 2) * step * .5; x < x1; x += step) {
      const y = seaY(x) + off * .45 + (r ? 0 : 1), k = .65 + .35 * Math.sin(x * .29 + r * 2.1), len = sz * 1.1 * k;
      ctx.moveTo(x - len, y); ctx.quadraticCurveTo(x - len * .15, y - sz * .7 * k, x + len * .35, y - sz * .45 * k); ctx.quadraticCurveTo(x + len * .55, y - sz * .2 * k, x + len * .9, y);
    }
    ctx.stroke();
    ctx.fillStyle = rgb([236, 244, 250], (.5 - r * .15) * a);
    for (let x = x0 + sh + step * .3; x < x1; x += step * .55) { const y = seaY(x) + off * .45; for (let j = 0; j < 2; j++) ctx.fillRect(x + (frac(x * .37 + j * .5) - .5) * sz, y - sz * (.5 + .6 * frac(x * .71 + j * .3 + ph * 2)), Math.max(1, sz * .12), Math.max(1, sz * .12)); }
  }
}
/* A headland in elevation, its sea on the right: a long slope rising from
   the sea at xw to a domed top from xl to xe, a steep seaward face of
   basalt with its ledges and columns, its foot in the sea. The top and the
   slope are under Sitka spruce, a clearing left where a tower stands.
   far: farther off, so paler and without the face's detail. */
function headland(ctx, o) {
  const { xw, xl, xe, top, seaY, far, tree = 0, clear = null } = o, foot = seaY(xe), hgt = Math.max(1, foot - top), xs = xe + hgt * .3;
  const topY = (x) => x >= xl ? top - hgt * .04 * (1 - ((2 * x - xl - xe) / Math.max(1, xe - xl)) ** 2) : lerp(seaY(xw), top, sstep(clamp((x - xw) / Math.max(1, xl - xw), 0, 1)));
  ctx.beginPath(); ctx.moveTo(xw, seaY(xw) + 1);
  for (let x = xw; x <= xe; x += 3) ctx.lineTo(x, topY(x));
  ctx.lineTo(xe, top); ctx.lineTo(xe + hgt * .06, top + hgt * .2); ctx.lineTo(xe + hgt * .11, top + hgt * .26); ctx.lineTo(xe + hgt * .15, top + hgt * .52); ctx.lineTo(xe + hgt * .23, top + hgt * .62); ctx.lineTo(xs, seaY(xs) + 1);
  for (let x = xs; x > xw; x -= 4) ctx.lineTo(x, seaY(x) + 1);
  ctx.closePath();
  const g = ctx.createLinearGradient(0, top, 0, foot); g.addColorStop(0, rgb(far ? [50, 66, 90] : ROCK_HI, .98)); g.addColorStop(1, rgb(far ? [34, 47, 66] : ROCK, .98));
  ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = rgb(LINE, far ? .26 : .45); ctx.lineWidth = 1; ctx.stroke();
  if (!far && hgt > 12) { // the basalt's columns on the face
    ctx.save(); ctx.clip();
    if (hgt > 140) { // near enough to see them as columns: strips of light and shade, with the joints across them
      const cw2 = Math.max(7, hgt * .032), r = rng(31);
      for (let x = xe - hgt * .02, i = 0; x < xs; x += cw2, i++) { ctx.fillStyle = i % 2 ? 'rgba(0,0,0,.1)' : 'rgba(190,210,235,.035)'; ctx.fillRect(x, top, cw2, foot - top + 4); }
      ctx.strokeStyle = rgb(LINE, .12); ctx.lineWidth = 1; ctx.beginPath();
      for (let x = xe - hgt * .02; x < xs; x += cw2) for (let y = top + r() * hgt * .08; y < foot; y += hgt * (.05 + .06 * r())) { ctx.moveTo(x, y); ctx.lineTo(x + cw2, y + (r() - .5) * cw2 * .5); }
      ctx.stroke();
    }
    ctx.strokeStyle = rgb(LINE, .2); ctx.lineWidth = .8; ctx.beginPath();
    for (let x = xe - 1; x < xs; x += Math.max(2.2, hgt * .03)) { ctx.moveTo(x, top + hgt * .04); ctx.lineTo(x + hgt * .02, foot + 2); }
    ctx.stroke(); ctx.strokeStyle = rgb(LINE, .1); ctx.beginPath();
    for (let x = xw + 8; x < xe - 4; x += Math.max(5, hgt * .09)) { const y = topY(x); ctx.moveTo(x, y + hgt * .12); ctx.lineTo(x + hgt * .06, y + hgt * .32); }
    ctx.stroke(); ctx.restore();
  }
  // the spruce: a dark canopy of spires along the top and down the slope
  if (tree > 2) {
    const r = rng(Math.round(xw * 7 + top * 3));
    for (let x = xw + tree * .6; x < xe - tree * .2; x += tree * (.3 + .22 * r())) {
      if (clear && x > clear[0] && x < clear[1]) continue;
      const y = topY(x);
      if (y > seaY(x) - 2) continue;
      spruce(ctx, x, y + tree * .12, tree * (.7 + .55 * r()), far ? .62 : 1);
    }
  }
}

/* the same, kept in a layer: sk names the sea line it stands on */
function headlandL(ctx, name, sk, o) {
  const { xw, xe, top, seaY, tree = 0 } = o, hgt = Math.max(1, seaY(xe) - top), xs = xe + hgt * .3, cw = ctx.canvas.clientWidth || 4000;
  const x0 = Math.max(-4, xw - tree * .5 - 4), x1 = Math.min(cw + 4, xs + 4), y0 = top - hgt * .05 - tree * 1.45 - 4, y1 = Math.max(seaY(xw), seaY(xe), seaY(xs)) + 4;
  if (x1 <= x0) return;
  const key = [sk, o.xw, o.xl, o.xe, o.top, tree, o.clear ? o.clear.join(',') : '', o.far ? 1 : 0].map((v) => (typeof v === 'number' ? v.toFixed(1) : v)).join('|');
  layer(ctx, name, key, x0, y0, x1 - x0, y1 - y0, (c) => headland(c, o));
}

/* ================= the scenes ================= */
/* The hero: the lens itself, lit and turning, its lamp where the page's
   own beam has always started (the middle of the screen), so that beam,
   at its own pace, now comes out of the lens. The drum turns with it, and
   each panel flares as it comes round to face you. */
const heroEl = document.getElementById('hero');
function hero(ctx, w, h, a, fade, t) {
  const H = Math.min(h * .62, w * .76 / (2 * RV)), cx = w * .5, cy = h * .5;
  lens16(ctx, w, h, cx, cy, H, a, { ped: true, lit: 1, a: (w < 600 ? .7 : .82) + .18 * fade, name: 'hero', step: D2R });
  // a veil under the title's lines, so the type keeps its contrast over the glass
  const vk = `${w}x${h}@${Math.round(scrollY)}`;
  if (vk !== veilAt.k || ++veilAt.n > 30) {
    const hr = heroC.getBoundingClientRect();
    veilAt.k = vk; veilAt.n = 0; veilAt.boxes = [];
    for (const el of heroEl.querySelectorAll('.eyebrow, h1, .sub')) { const r = el.getBoundingClientRect(); if (r.width) veilAt.boxes.push([r.left - hr.left, r.top - hr.top, r.width, r.height]); }
  }
  layer(ctx, 'hero-veil', veilAt.boxes.map((b) => b.map((v) => v.toFixed(0)).join(',')).join(';'), 0, 0, w, h, (c) => {
    for (const [l, tp, bw, bh] of veilAt.boxes) {
      const rx = bw * .62 + 40, ry = bh * .62 + 24;
      c.save(); c.translate(l + bw / 2, tp + bh / 2); c.scale(rx / ry, 1);
      const g = c.createRadialGradient(0, 0, 0, 0, 0, ry); g.addColorStop(0, 'rgba(10,18,32,.8)'); g.addColorStop(.62, 'rgba(10,18,32,.66)'); g.addColorStop(1, 'rgba(10,18,32,0)');
      c.fillStyle = g; c.beginPath(); c.arc(0, 0, ry, 0, TAU); c.fill(); c.restore();
    }
  });
}
const veilAt = { k: '', n: 0, boxes: [] };

/* I. The bare lamp as a lamp, at the point the rays leave from, and the
   ship as a ship, moved by the ship slider; the light reaching her is the
   page's own 1 ÷ distance². */
function s1(ctx, o) {
  const { Z, fs, lx, cy, xs, b, t } = o, s = clamp(Z.zw * .045, 14, 38);
  lamp(ctx, lx, cy, clamp(fs * .95, 7.5, 17), t);
  const sx = xs + fs * .4 + s, sy = cy + s * .3, sl = Math.round(b * 1.2 * 200) / 200;
  layer(ctx, 's1-ship', `${sx.toFixed(1)},${sy.toFixed(1)},${s.toFixed(1)},${sl}`, sx - s * 2.9, sy - s * 3.3, s * 5.6, s * 5.5, (c) => ship(c, sx, sy, s, sl));
}

/* II. Under the diagram, the solid lens as an object, cut in half on the
   diagram's own plane: its section is the diagram's lens, and the half
   behind it is a disc of glass in its iron ring on a cast stand. At "a
   boulder of glass" the bulk darkens with the light it swallows, and a
   keeper stands beside it for scale (the first order's focus, 92 cm, is
   the diagram's f). */
function s2(ctx, o) { // still but for the scroll: kept as one picture
  const { Z, D, fs, xl, cy, f, H } = o, k = reach('s2', 'a boulder of glass');
  const key = [Z.x0, Z.y0, Z.zw, Z.zh, D.y0, D.y1, fs, xl, cy, f, H].map((v) => v.toFixed(1)).join(',') + '|' + k.toFixed(3);
  layer(ctx, 's2', key, Z.x0 - 8, Z.y0 - 10, Z.zw + 16, Z.zh + 20, (c) => { c.beginPath(); c.rect(Z.x0 - 8, Z.y0 - 10, Z.zw + 16, Z.zh + 20); c.clip(); s2Paint(c, o, k); });
}
function s2Paint(ctx, o, k) {
  const { Z, D, fs, xl, cy, f, H } = o;
  const dx = .34, dy = -.28, bulge = Z.zw * .055, xb = xl - 7;
  const front = (rho) => xl + bulge * (1 - (rho / H) ** 2); // the convex face, at a distance rho from the axis
  const Pq = (x, yy, z) => [x + z * dx, cy + yy + z * dy];
  // the iron ring: the half behind the cut
  const ring = (rr, x) => { ctx.beginPath(); for (let i = 0; i <= 36; i++) { const a = i / 36 * Math.PI, q = Pq(x, -rr * Math.cos(a), rr * Math.sin(a)); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); } };
  ctx.save(); ctx.lineJoin = 'round';
  // the stand, from the ring's foot to the floor
  const floor = D.y1, rimB = cy + H * 1.07;
  if (floor > rimB + 6) {
    ctx.fillStyle = roundH(ctx, xb - H * .2, xb + H * .2, [36, 48, 66], .96, .5); ctx.strokeStyle = rgb(LINE, .35); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(xb - H * .05, rimB); ctx.lineTo(xb + H * .05, rimB); ctx.lineTo(xb + H * .07, floor - H * .04); ctx.lineTo(xb + H * .2, floor - H * .02); ctx.lineTo(xb + H * .2, floor); ctx.lineTo(xb - H * .2, floor); ctx.lineTo(xb - H * .2, floor - H * .02); ctx.lineTo(xb - H * .07, floor - H * .04); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = rgb(LINE, .14); ctx.beginPath(); for (let x = xb - H * .19; x < xb + H * .2; x += 5) { ctx.moveTo(x, floor); ctx.lineTo(x + 4, floor - H * .02); } ctx.stroke();
  }
  // the glass behind the cut: meridians of the dome drawn back into depth
  const hull = [];
  for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI; for (let j = 0; j <= 10; j++) { const rho = H * j / 10; hull.push(Pq(front(rho), -rho * Math.cos(a), rho * Math.sin(a)), Pq(xb, -rho * Math.cos(a), rho * Math.sin(a))); } }
  const hp = convexHull(hull);
  ctx.beginPath(); hp.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.closePath();
  const mass = ctx.createRadialGradient(xl + bulge * .4, cy, 0, xl + bulge * .4, cy, H * 1.2);
  mass.addColorStop(0, `rgba(70,120,120,${(.3 + .32 * k).toFixed(3)})`); mass.addColorStop(.6, `rgba(90,150,160,${(.2 + .18 * k).toFixed(3)})`); mass.addColorStop(1, 'rgba(159,216,232,.1)');
  ctx.fillStyle = mass; ctx.fill(); ctx.strokeStyle = rgb(GL, .55); ctx.lineWidth = 1.2; ctx.stroke();
  ctx.strokeStyle = rgb(GL, .2); ctx.lineWidth = 1; ctx.beginPath();
  for (const a of [.25, .5, .75].map((v) => v * Math.PI)) { for (let j = 0; j <= 16; j++) { const rho = H * j / 16, q = Pq(front(rho), -rho * Math.cos(a), rho * Math.sin(a)); j ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); } }
  for (const fr of [.4, .7]) { const rho = H * fr; for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI, q = Pq(front(rho), -rho * Math.cos(a), rho * Math.sin(a)); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); } }
  ctx.stroke();
  // the ring, and its section on the cut (hatched, as a cut is drawn)
  ctx.strokeStyle = rgb([120, 136, 160], .9); ctx.lineWidth = Math.max(2, H * .045); ring(H * 1.035, xb + 2); ctx.stroke();
  ctx.strokeStyle = rgb(LINE, .35); ctx.lineWidth = 1; ring(H * 1.07, xb + 2); ctx.stroke();
  for (const sg of [-1, 1]) {
    const y0 = cy + sg * H, y1 = cy + sg * H * 1.075;
    ctx.fillStyle = 'rgba(70,84,104,.95)'; ctx.fillRect(xb - 4, Math.min(y0, y1), xl - xb + bulge * .15 + 8, Math.abs(y1 - y0));
    ctx.save(); ctx.beginPath(); ctx.rect(xb - 4, Math.min(y0, y1), xl - xb + bulge * .15 + 8, Math.abs(y1 - y0)); ctx.clip(); ctx.strokeStyle = rgb(LINE, .4); ctx.beginPath(); for (let x = xb - 12; x < xl + 20; x += 4) { ctx.moveTo(x, y1 + 6); ctx.lineTo(x + 8, y0 - 6); } ctx.stroke(); ctx.restore();
  }
  // the half that was cut away, as a phantom line
  ctx.setLineDash([3, 4]); ctx.strokeStyle = rgb(GL, .22); ctx.beginPath(); for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI, q = Pq(xb, -H * Math.cos(a), -H * Math.sin(a)); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); } ctx.stroke(); ctx.setLineDash([]);
  // at "a boulder of glass": a keeper beside it, for scale
  if (k > .01) keeper(ctx, Math.max(Z.x0 + Z.zw * .06, xl - f * 2.05), floor, Math.min(f * 1.9, (floor - D.y0) * .92), k);
  ctx.restore();
}
function convexHull(pts) {
  const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}
/* A keeper of the Lighthouse Service: peaked cap, double-breasted coat,
   standing at ease. x: his middle; yb: his heels; h: his height. */
function keeper(ctx, x, yb, h, a) {
  ctx.save(); ctx.globalAlpha *= a; ctx.lineJoin = 'round';
  const u = h / 8, lw = Math.max(.8, u * .045); // a head
  // drawn as the page draws: a dark figure in a fine line, turned three-quarters toward the lens
  ctx.fillStyle = '#131c2b'; ctx.strokeStyle = rgb(LINE, .6); ctx.lineWidth = lw;
  ctx.beginPath(); // the legs
  ctx.moveTo(x - u * .52, yb); ctx.lineTo(x - u * .5, yb - u * 3.4); ctx.lineTo(x + u * .5, yb - u * 3.4); ctx.lineTo(x + u * .48, yb); ctx.lineTo(x + u * .08, yb); ctx.lineTo(x + u * .02, yb - u * 2.9); ctx.lineTo(x - u * .06, yb); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#0e1522'; ctx.beginPath(); ctx.ellipse(x - u * .3, yb, u * .34, u * .1, 0, Math.PI, TAU); ctx.ellipse(x + u * .36, yb, u * .34, u * .1, 0, Math.PI, TAU); ctx.fill(); // boots
  ctx.fillStyle = '#18233a'; ctx.beginPath(); // the coat, to the knee, double-breasted
  ctx.moveTo(x - u * .78, yb - u * 2.75); ctx.lineTo(x - u * .98, yb - u * 5.85); ctx.quadraticCurveTo(x - u * .92, yb - u * 6.55, x - u * .36, yb - u * 6.68); ctx.lineTo(x + u * .36, yb - u * 6.68); ctx.quadraticCurveTo(x + u * .92, yb - u * 6.55, x + u * .98, yb - u * 5.85); ctx.lineTo(x + u * .8, yb - u * 2.75); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = rgb(LINE, .3); ctx.beginPath(); ctx.moveTo(x + u * .1, yb - u * 6.6); ctx.lineTo(x + u * .14, yb - u * 2.8); ctx.moveTo(x - u * .35, yb - u * 6.68); ctx.lineTo(x - u * .05, yb - u * 5.9); ctx.lineTo(x + u * .35, yb - u * 6.68); ctx.stroke(); // its opening and lapels
  for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.moveTo(x - u * .9 + i * u * .05, yb - u * (5.6 - i * .4)); ctx.lineTo(x - u * .72 + i * u * .02, yb - u * (5.2 - i * .4)); ctx.stroke(); } // shade on its far side
  ctx.fillStyle = 'rgba(214,176,112,.85)'; for (const yy of [3.6, 4.3, 5.0, 5.7]) for (const sx of [-.24, .44]) { ctx.beginPath(); ctx.arc(x + sx * u, yb - yy * u, Math.max(.6, u * .05), 0, TAU); ctx.fill(); } // brass buttons
  ctx.fillStyle = '#18233a'; ctx.strokeStyle = rgb(LINE, .6); ctx.beginPath(); ctx.moveTo(x + u * .9, yb - u * 6.1); ctx.quadraticCurveTo(x + u * 1.18, yb - u * 4.9, x + u * 1.02, yb - u * 3.7); ctx.lineTo(x + u * .8, yb - u * 3.75); ctx.quadraticCurveTo(x + u * .92, yb - u * 4.9, x + u * .72, yb - u * 5.8); ctx.fill(); ctx.stroke(); // the near arm
  ctx.fillStyle = '#a58c74'; ctx.beginPath(); ctx.ellipse(x + u * .92, yb - u * 3.58, u * .14, u * .18, 0, 0, TAU); ctx.fill(); // the hand
  ctx.fillStyle = '#a58c74'; ctx.beginPath(); ctx.moveTo(x - u * .22, yb - u * 6.7); ctx.lineTo(x + u * .22, yb - u * 6.7); ctx.lineTo(x + u * .2, yb - u * 6.95); ctx.lineTo(x - u * .2, yb - u * 6.95); ctx.fill(); // the neck
  ctx.beginPath(); ctx.ellipse(x + u * .06, yb - u * 7.28, u * .38, u * .48, 0, 0, TAU); ctx.fill(); // the head
  ctx.fillStyle = 'rgba(19,28,43,.55)'; ctx.beginPath(); ctx.ellipse(x - u * .12, yb - u * 7.22, u * .2, u * .42, 0, 0, TAU); ctx.fill(); // its shadowed side
  ctx.fillStyle = '#0e1522'; ctx.beginPath(); ctx.moveTo(x - u * .38, yb - u * 7.5); ctx.lineTo(x - u * .34, yb - u * 7.98); ctx.lineTo(x + u * .44, yb - u * 7.98); ctx.lineTo(x + u * .46, yb - u * 7.5); ctx.closePath(); ctx.fill(); // the cap
  ctx.beginPath(); ctx.moveTo(x + u * .1, yb - u * 7.5); ctx.lineTo(x + u * .78, yb - u * 7.44); ctx.lineTo(x + u * .46, yb - u * 7.58); ctx.closePath(); ctx.fill(); // its peak
  ctx.strokeStyle = rgb(LINE, .55); ctx.beginPath(); ctx.moveTo(x - u * .38, yb - u * 7.5); ctx.lineTo(x - u * .34, yb - u * 7.98); ctx.lineTo(x + u * .44, yb - u * 7.98); ctx.lineTo(x + u * .46, yb - u * 7.5); ctx.stroke();
  ctx.fillStyle = 'rgba(214,176,112,.9)'; ctx.fillRect(x + u * .12, yb - u * 7.84, u * .2, u * .12); // its badge
  ctx.restore();
}

/* III. At "at Cordouan in France", Fresnel's first lighthouse lens comes in
   beside the ring diagram, where the solid lens stood: the solid lens's
   work is done, and it steps back behind a veil. The front panel carries as
   many rings as the slider sets. */
let cordT0 = -1;
function s3(ctx, o) {
  const { Z, D, fs, n, t } = o, k = reach('s3', 'at Cordouan in France');
  if (k <= .005) return;
  const half = Z.zw * .5, x0 = Z.x0 - 8;
  // the solid lens steps back: the graph paper is laid over its half again
  const pr = [x0, Z.y0 - 10, half + 10, D.y1 - Z.y0 + fs * 5], cvw = ctx.canvas.clientWidth, cvh = ctx.canvas.clientHeight;
  ctx.save(); ctx.globalAlpha = k; layer(ctx, 's3-paper', `${cvw}x${cvh}`, ...pr, (c) => { c.beginPath(); c.rect(...pr); c.clip(); paper(c, cvw, cvh); }); ctx.restore();
  const r = Math.min(half * .9 / 2.2, (D.h + fs * 2) * .96 / 2.8), cx = Z.x0 + half * .5, cy = D.cy - r * .12 + fs * .6;
  if (cordT0 < 0) cordT0 = t;
  const rot = reduce ? -.3 : -.3 + (t - cordT0) / 1000 * TAU / 60;
  ctx.save(); ctx.globalAlpha *= k;
  turning(ctx, 'cord', `${cx.toFixed(1)},${cy.toFixed(1)},${r.toFixed(1)},${n}`, [cx - r * 1.25, cy - r * 1.62, r * 2.5, r * 3.24], rot, D2R, (c, rr) => cordouanLens(c, cx, cy, r, n, rr, 1));
  mono(ctx, 'Cordouan, 1823', cx, D.a, BONE, 'center', fs); mono(ctx, 'eight panels round one lamp', cx, D.b, MUTE, 'center', fs);
  ctx.restore();
}

/* IV. The mouth of the Columbia under the horizon diagram. Cape
   Disappointment's headland and tower, raised by the lamp-height slider
   with the diagram's lamp (the cliff is the slider's height less the
   tower's 16 m); North Head beyond it to the north, lamp 59 m up; the bar
   breaking between and offshore. North Head's light is out until the
   headland's line. */
function s4(ctx, o) {
  const { Z, fs, ex, by, ey, Rs, hs, cl, tw, k, t } = o, on = reach('s4', 'Height cannot see around a headland');
  const seaY = (x) => { const s = clamp((x - ex) / Rs, -1, 1); return ey - Rs * Math.cos(Math.asin(s)); };
  const m = k; // pixels to the metre, at the diagram's own scale
  // the sea's texture: long swells under the diagram's water line
  const sk = `${ex.toFixed(1)},${ey.toFixed(1)},${Rs.toFixed(1)}`, sy0 = Math.min(seaY(0), seaY(Z.x1), ey - Rs);
  layer(ctx, 's4-swell', `${sk},${Z.x1.toFixed(0)}`, 0, sy0, Z.x1 + 20, Math.max(seaY(0), seaY(Z.x1)) - sy0 + 64, (c) => {
    c.strokeStyle = rgb(GL, .12); c.lineWidth = 1; c.beginPath();
    for (let j = 1; j <= 5; j++) { const d = j * j * 2.2 + 3; c.moveTo(0, seaY(0) + d); for (let x = 0; x < Z.x1; x += 18) { c.lineTo(x, seaY(x) + d); c.lineTo(x + 9, seaY(x + 9) + d - 1.6); } }
    c.stroke();
  });
  // Cape Disappointment's headland, raised with the lamp: the slider's height less the tower's 16 m
  const edge = ex + Math.max(tw * .3, cl * .1), xl = ex - tw * .5 - cl * .3, xw = xl - Math.max(cl * 1.05, tw * .8) - 6;
  // North Head, three kilometres north and farther off, so smaller and paler, standing up behind the cape's landward slope
  const f = .72, ne = Math.max(xw + 16 * m, 14), nTop = seaY(ne) - 42 * m * f;
  headlandL(ctx, 's4-north', sk, { xw: ne - 120 * m * f - 40, xl: ne - 34 * m * f, xe: ne, top: nTop, seaY, far: true, tree: 24 * m * f, clear: [ne - 20 * m * f, ne] });
  towerNH(ctx, ne - 11 * m * f, nTop + .5, nTop - 17 * m * f, on, FLASHC);
  if (cl > 1) headlandL(ctx, 's4-cape', sk, { xw, xl, xe: edge, top: by - cl, seaY, tree: Math.min(28 * m, cl * .6), clear: [ex - tw * .45, ex + tw * .4] });
  else { ctx.fillStyle = rgb(ROCK_HI, .95); ctx.beginPath(); ctx.ellipse(ex, by + 1, tw * .34, tw * .1, 0, Math.PI, TAU); ctx.fill(); }
  towerCD(ctx, ex, by - cl + .5, by - hs, 1, FLASHC);
  // the bar breaking: under the cape and out over the bar
  const foot = edge + Math.max(1, cl) * .3;
  surf(ctx, foot - 2, foot + Z.zw * .28, seaY, clamp(fs * .55, 3.5, 7), t, .95);
}
/* the lamp's glow at the head of the sight line: the lantern is lit */
function beacon(ctx, x, y, fs) { glow(ctx, x, y, fs * 2.4, LAMPC, .6); glow(ctx, x, y, fs * .5, [255, 250, 230], .9); }

/* IV, at "Height cannot see around a headland": a chart of the river mouth,
   north up. From Cape Disappointment the light reaches the sea to the west
   and south; north of North Head it is cut off by the head, and a ship
   coming down the coast from the north sails in that shadow without it.
   Then North Head's light comes on and finds her. */
function s4chart(ctx, o) {
  const { Z, D, fs, L, E, p, t } = o, on = reach('s4', 'Height cannot see around a headland');
  if (on <= .005) return;
  const slope = (E[1] - L[1]) / Math.max(1, E[0] - L[0]), lineAt = (x) => L[1] + (x - L[0]) * slope;
  let cw = Math.min(Z.zw * (F4(Z) ? .48 : .62), 380), x = Z.x1 - cw - 2, y = Z.y0 + 2, ch = cw * .82;
  while (cw > 120 && y + ch > lineAt(x) - 14) { cw *= .92; ch = cw * .82; x = Z.x1 - cw - 2; }
  // still unless the scroll or the slider moves it: kept as one picture
  const key = [x, y, cw, ch, L[0], L[1], E[0], E[1], fs].map((v) => v.toFixed(1)).join(',') + `|${on.toFixed(3)}|${document.fonts ? document.fonts.status : ''}`;
  ctx.save(); ctx.globalAlpha *= ease(on, 0, .35);
  layer(ctx, 's4-chart', key, x - 1, y - 1, cw + 2, ch + 2, (ctx) => { ctx.save();
  ctx.fillStyle = 'rgba(9,16,29,.94)'; ctx.fillRect(x, y, cw, ch); ctx.strokeStyle = rgb(LINE, .38); ctx.lineWidth = 1; ctx.strokeRect(x + .5, y + .5, cw - 1, ch - 1); ctx.strokeStyle = rgb(LINE, .16); ctx.strokeRect(x + 4.5, y + 4.5, cw - 9, ch - 9);
  ctx.beginPath(); ctx.rect(x + 5, y + 5, cw - 10, ch - 10); ctx.clip();
  const U = (u, v) => [x + 5 + u * (cw - 10), y + 5 + v * (ch - 10)];
  const NH = [.415, .34], CD = [.5, .6];
  const north = [[.64, -.05], [.62, .15], [.57, .27], [.47, .3], NH, [.47, .385], [.56, .44], [.58, .5], [.55, .56], CD, [.54, .64], [.64, .66], [.8, .63], [1.05, .6], [1.05, -.05]];
  const south = [[1.05, .75], [.82, .78], [.63, .76], [.6, .79], [.66, .84], [.64, 1.05], [1.05, 1.05]];
  const cd = U(...CD), nh = U(...NH), far = Math.hypot(cw, ch) * 1.4, ang = Math.atan2(nh[1] - cd[1], nh[0] - cd[0]);
  const fan = (o2, a0, a1, c, al) => { const g = ctx.createRadialGradient(o2[0], o2[1], 0, o2[0], o2[1], far * .8); g.addColorStop(0, rgb(c, al)); g.addColorStop(1, rgb(c, 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(o2[0], o2[1]); ctx.arc(o2[0], o2[1], far, a0, a1); ctx.closePath(); ctx.fill(); };
  // the sea Cape Disappointment's light reaches: south, west, and north as far as North Head lets it
  fan(cd, Math.PI * .5, ang + TAU, LAMPC, .3);
  // north of the line past North Head the head stands in the way: shadow, hatched
  const sx = nh[0] + Math.cos(ang) * far, sy = nh[1] + Math.sin(ang) * far;
  ctx.save(); ctx.beginPath(); ctx.moveTo(nh[0], nh[1]); ctx.lineTo(sx, sy); ctx.lineTo(...U(-.5, -1)); ctx.lineTo(...U(1.2, -1)); ctx.lineTo(...U(1.2, NH[1])); ctx.closePath(); ctx.clip();
  ctx.fillStyle = 'rgba(4,8,16,.45)'; ctx.fillRect(x, y, cw, ch);
  ctx.strokeStyle = rgb(LINE, .14); ctx.lineWidth = .8; ctx.beginPath(); for (let i = -20; i < 60; i++) { ctx.moveTo(x + i * 6, y); ctx.lineTo(x + i * 6 - ch, y + ch); } ctx.stroke(); ctx.restore();
  // the ship, coming down the coast from the north, in the shadow
  const q = ease(on, .3, .8), sp = [lerp(.47, .42, q), lerp(-.04, .24, q)], sv = U(sp[0], sp[1]), hd = Math.atan2(.28 * (ch - 10), -.05 * (cw - 10));
  const nOn = ease(on, .84, 1); // her light comes on as the card arrives
  if (nOn > 0) fan(nh, Math.PI * .8, Math.PI * 1.62, LAMPC, .4 * nOn);
  // the land over the light, with its hachures; the jetties and the bar
  const shore = (land) => { ctx.beginPath(); land.forEach((q2, i) => { const P2 = U(q2[0], q2[1]); i ? ctx.lineTo(P2[0], P2[1]) : ctx.moveTo(P2[0], P2[1]); }); ctx.closePath(); };
  for (const land of [north, south]) {
    shore(land); ctx.fillStyle = rgb([42, 54, 74], 1); ctx.fill();
    ctx.save(); ctx.clip(); ctx.strokeStyle = rgb(LINE, .1); ctx.lineWidth = .8; ctx.beginPath(); for (let i = 0; i < 40; i++) { const a = U(.4 + i * .018, -.05), b = U(.38 + i * .018, 1.05); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); } ctx.stroke(); ctx.restore();
    shore(land); ctx.strokeStyle = rgb(LINE, .62); ctx.lineWidth = 1.1; ctx.stroke();
  }
  ctx.fillStyle = rgb(LINE, .22); for (let i = 0; i < 40; i++) { const q2 = U(frac(i * .618) * .36 + .02, frac(i * .382 + .1) * .9 + .05); ctx.fillRect(q2[0], q2[1], 1, 1); } // soundings
  ctx.strokeStyle = rgb(LINE, .55); ctx.beginPath(); let a = U(.52, .63), b = U(.42, .69); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); a = U(.62, .765); b = U(.47, .76); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
  ctx.strokeStyle = rgb([236, 244, 250], .6); ctx.beginPath(); for (let i = 0; i < 7; i++) { const q2 = U(.34 + i * .02, .7 + (i % 2) * .028); ctx.moveTo(q2[0] - 3, q2[1]); ctx.quadraticCurveTo(q2[0], q2[1] - 3, q2[0] + 3, q2[1]); } ctx.stroke(); // the bar
  // her line of sight to Cape Disappointment: across the low ground, then into North Head's flank
  const tHit = (CD[1] - .36) / (CD[1] - sp[1]), hit = lerp(cd[0], sv[0], tHit), hitY = lerp(cd[1], sv[1], tHit);
  ctx.strokeStyle = rgb(LAMPC, .75); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(cd[0], cd[1]); ctx.lineTo(hit, hitY); ctx.stroke();
  ctx.strokeStyle = rgb(LAMPC, .9); ctx.beginPath(); ctx.moveTo(hit - 3, hitY - 3); ctx.lineTo(hit + 3, hitY + 3); ctx.moveTo(hit + 3, hitY - 3); ctx.lineTo(hit - 3, hitY + 3); ctx.stroke(); // stopped
  ctx.setLineDash([2, 3]); ctx.strokeStyle = rgb(LINE, .4); ctx.beginPath(); ctx.moveTo(hit, hitY); ctx.lineTo(sv[0], sv[1]); ctx.stroke(); ctx.setLineDash([]);
  if (nOn > 0) { ctx.strokeStyle = rgb(LAMPC, .85 * nOn); ctx.beginPath(); ctx.moveTo(nh[0], nh[1]); ctx.lineTo(sv[0], sv[1]); ctx.stroke(); glow(ctx, sv[0], sv[1], 14, LAMPC, .6 * nOn); }
  ctx.save(); ctx.translate(sv[0], sv[1]); ctx.rotate(hd); const s = Math.max(5, cw * .03);
  ctx.strokeStyle = rgb(LINE, .35); ctx.beginPath(); ctx.moveTo(-s * 1.2, 0); ctx.lineTo(-s * 4, 0); ctx.stroke(); // her wake
  ctx.fillStyle = rgb(LINE, .9); ctx.beginPath(); ctx.moveTo(s * 1.1, 0); ctx.quadraticCurveTo(s * .4, -s * .42, -s, -s * .3); ctx.lineTo(-s, s * .3); ctx.quadraticCurveTo(s * .4, s * .42, s * 1.1, 0); ctx.fill(); ctx.restore();
  // the two lights, and their names
  for (const [P2, lit] of [[cd, 1], [nh, nOn]]) { if (lit > 0) glow(ctx, P2[0], P2[1], 10, LAMPC, .8 * lit); ctx.fillStyle = lit > .05 ? '#fff4d6' : rgb(LINE, .45); star(ctx, P2[0], P2[1], 4.2); }
  const fz = Math.max(8.5, Math.min(fs - 1, cw / 26));
  mono(ctx, 'North Head', nh[0] + 8, nh[1] - 2, rgb(LINE, .85), 'left', fz);
  mono(ctx, cw > 230 ? 'Cape Disappointment' : 'Cape D', cd[0] + 8, cd[1] + 1, rgb(LINE, .85), 'left', fz);
  mono(ctx, 'Columbia River', U(.8, .695)[0], U(.8, .695)[1], rgb(GL, .7), 'center', fz - .5);
  const nn = U(.92, .12); ctx.strokeStyle = rgb(LINE, .6); ctx.beginPath(); ctx.moveTo(nn[0], nn[1] + 9); ctx.lineTo(nn[0], nn[1] - 7); ctx.moveTo(nn[0] - 3, nn[1] - 3); ctx.lineTo(nn[0], nn[1] - 7); ctx.lineTo(nn[0] + 3, nn[1] - 3); ctx.stroke(); mono(ctx, 'N', nn[0], nn[1] - 13, rgb(LINE, .8), 'center', fz);
  ctx.restore(); });
  ctx.restore();
}
const F4 = (Z) => Z.zw > 520;
function star(ctx, x, y, r) { ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU - Math.PI / 2, rr = i % 2 ? r * .38 : r; ctx.lineTo(x + rr * Math.cos(a), y + rr * Math.sin(a)); } ctx.closePath(); ctx.fill(); }

/* V. At night, each light flashes from its own tower, standing at the
   centre of the beam diagram with its lantern where the beams start. The
   flash is the page's own: the lantern blazes as a beam crosses the boat. */
const TOWER = { capeD: [towerCD, .42], north: [towerNH, .46], cord: [towerCord, .74], mend: [towerMend, .36] };
function s5(ctx, o) {
  const { ox, oy, R, lit, litCol, light: which } = o, [fn, k] = TOWER[which] || TOWER.capeD, Ht = R * k, C = colOf(litCol);
  const yb = oy + Ht;
  ctx.save();
  // the ground it stands on: a cliff top, a head, a reef, a bluff
  ctx.fillStyle = rgb(which === 'cord' ? [34, 46, 62] : ROCK_HI, .96); ctx.strokeStyle = rgb(LINE, .3); ctx.lineWidth = 1;
  ctx.beginPath(); ctx.ellipse(ox, yb + 1, Ht * (which === 'cord' ? .62 : .5), Ht * .1, 0, 0, TAU); ctx.fill(); ctx.stroke();
  if (which === 'cord') surf(ctx, ox - Ht * .66, ox + Ht * .66, () => yb + Ht * .02, Math.max(2.5, Ht * .035), o.t, .7);
  fn(ctx, ox, yb, oy, .22 + .78 * clamp(lit, 0, 1), C);
  if (lit > .4) glow(ctx, ox, oy, R * .55 * lit, C, .45 * lit);
  ctx.restore();
}

/* The close. At "It stands in Astoria now" the Cape Mendocino lens comes
   back, large and lit, over the diagram, turning at its own pace: once in
   eight minutes, a flash each thirty seconds. Its first flash comes a
   second and a half after the line arrives. */
let closeT0 = -1;
function close(ctx, o) {
  const { Z, D, fs, sy, t } = o, k = reach('s5', 'It stands in Astoria now');
  if (k <= .005) { closeT0 = -1; return; }
  if (closeT0 < 0 && k > .6) closeT0 = t;
  const y0 = Z.y0 - 4, y1 = sy - fs * 3.1, H =Math.min((y1 - y0) / 1.36, Z.zw * .9 / (2 * RV)), cx = Z.cx, cy = y0 + H * .64 + ((y1 - y0) - H * 1.36) / 2;
  const vg = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(Z.zw, y1 - y0) * .7); vg.addColorStop(0, `rgba(10,18,32,${(.9 * k).toFixed(3)})`); vg.addColorStop(.7, `rgba(10,18,32,${(.84 * k).toFixed(3)})`); vg.addColorStop(1, 'rgba(10,18,32,0)');
  ctx.fillStyle = vg; ctx.fillRect(Z.x0 - 8, Z.y0 - 10, Z.zw + 16, y1 - Z.y0 + 14);
  const turn = TAU / 480, rot = reduce || closeT0 < 0 ? -1.6 * D2R : -1.5 * turn + (t - closeT0) / 1000 * turn;
  ctx.save(); ctx.beginPath(); ctx.rect(Z.x0 - 8, Z.y0 - 10, Z.zw + 16, y1 - Z.y0 + 14); ctx.clip();
  lens16(ctx, ctx.canvas.clientWidth, ctx.canvas.clientHeight, cx, cy, H, rot, { ped: true, lit: 1, a: k, beams: Z.zw * .46, beamA: .6, glareW: 1.4 * D2R, name: 'close', step: .25 * D2R });
  ctx.restore();
}

/* ================= the bumpers ================= */
/* Each drawn from its bumper's p alone (0 to 1, from the scroll kit's
   iw:bumper), so it reads the same forwards and backwards and at any
   speed. A big one is finished by p = 0.62 and holds to its rest point
   (66%), where its picture fills the screen. */
function paperOn(ctx, w, h) { paper(ctx, w, h); }
const BUMP = {
  /* into the lens: the lamp is lit, and the drum of a first-order lens
     closes round it and turns */
  'into-the-lens'(ctx, w, h, p) {
    paperOn(ctx, w, h);
    const lit = ease(p, .04, .24), come = ease(p, .18, .5), H = Math.min(h * .62, w * .86 / (2 * RV)), cx = w / 2, cy = h * .47, rot = -1.2 + p * 2.2;
    if (come < 1) { ctx.save(); ctx.globalAlpha = 1 - come * .9; lamp(ctx, cx, cy, H * .07, 0); ctx.restore(); }
    if (come > 0) {
      ctx.save(); ctx.globalAlpha = come; ctx.translate(cx, cy); ctx.scale(.7 + .3 * come, .7 + .3 * come); ctx.translate(-cx, -cy);
      lens16(ctx, w, h, cx, cy, H, rot, { ped: true, lit, beams: Math.max(w, h) * .8, beamA: ease(p, .42, .62), name: 'bump-lens' });
      ctx.restore();
    } else glow(ctx, cx, cy, H * .5, LAMPC, .4 * lit);
  },
  /* from the solid lens to the rings: its bulk drops away, ring by ring,
     and only the slopes are left */
  'solid-to-rings'(ctx, w, h, p) {
    paperOn(ctx, w, h);
    const H = Math.min(h * .36, 120), T0 = H * .5, x = w / 2 - H * .15, cy = h / 2, n = 1 + ease(p, .1, .9) * 11, base = Math.max(2, T0 * .07);
    const prof = (hh) => T0 * (1 - (hh / H) ** 2), th = (hh) => base + (n < 1.02 ? prof(hh) : (prof(hh) - 1e-4) % (T0 / n));
    ctx.strokeStyle = 'rgba(255,214,130,.55)'; ctx.lineWidth = 1.2; ctx.beginPath(); for (let i = -3; i <= 3; i++) { const hh = i / 3 * H * .9; ctx.moveTo(x - H * 1.1, cy); ctx.lineTo(x, cy - hh); ctx.lineTo(x + H * 1.6, cy - hh); } ctx.stroke();
    ctx.fillStyle = 'rgba(159,216,232,.32)'; ctx.strokeStyle = GLASS; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(x, cy - H); for (let hh = -H; hh <= H; hh += 1) ctx.lineTo(x + th(hh), cy + hh); ctx.lineTo(x, cy + H); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.setLineDash([3, 4]); ctx.strokeStyle = rgb(GL, .28 * (1 - ease(p, .6, 1))); ctx.beginPath(); ctx.moveTo(x, cy - H); for (let hh = -H; hh <= H; hh += 2) ctx.lineTo(x + base + prof(hh), cy + hh); ctx.stroke(); ctx.setLineDash([]);
    lamp(ctx, x - H * 1.1, cy, Math.max(5, H * .07), 0, .9);
  },
  /* up the tower: the eye climbs from the surf at the cliff's foot to the
     lamp, 67 m up, and the sea opens out below a horizon that stays at eye
     level (the curve of the earth is too slight to draw at this scale) */
  'up-the-tower'(ctx, w, h, p) {
    paperOn(ctx, w, h);
    const e = lerp(1.6, 67, ease(p, .05, .62)), cyH = h * .5, D = 34, f = h * 1.05, s = f / D; // px per metre at the cliff
    const xT = w * (w > h ? .3 : .34), Y = (m) => cyH - (m - e) * s;
    // the sea, in perspective, opening out as the eye rises
    const sg = ctx.createLinearGradient(0, cyH, 0, h); sg.addColorStop(0, rgb(SEA, .35)); sg.addColorStop(1, rgb(SEA, .75)); ctx.fillStyle = sg; ctx.fillRect(0, cyH, w, h - cyH);
    ctx.strokeStyle = rgb(GL, .7); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(0, cyH); ctx.lineTo(w, cyH); ctx.stroke();
    ctx.strokeStyle = rgb(GL, .2); ctx.lineWidth = 1; ctx.beginPath();
    for (let dd = 6; dd < 20000; dd *= 1.42) { const y = cyH + f * e / dd; if (y > h + 4) continue; if (y - cyH < 1.2) break; ctx.moveTo(0, y); ctx.lineTo(w, y); }
    ctx.stroke();
    // the light's reach: from the lamp, level, to the horizon
    const reachA = ease(p, .48, .62); if (reachA > 0) { ctx.strokeStyle = `rgba(255,214,130,${(.75 * reachA).toFixed(3)})`; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(xT, Y(67)); ctx.lineTo(w, cyH); ctx.stroke(); }
    // the cliff, the trees, the tower, at the scale of the near cliff
    const seaY = () => Y(0);
    headland(ctx, { xw: xT - 51 * s * 2.2, xl: xT - 51 * s * .5, xe: xT + 3.2 * s, top: Y(51), seaY, tree: 24 * s, clear: [xT - 6 * s, xT + 4 * s] });
    surf(ctx, xT + 3.2 * s + 51 * s * .3, w, () => Y(0), Math.max(5, s * 1.2), 0, 1);
    towerCD(ctx, xT, Y(51) + 1, Y(67), ease(p, .5, .62), FLASHC);
    // through the lantern's glass, at the top: the lens
    if (s > 6) { const H2 = s * 2.6; lens16(ctx, w, h, xT, Y(67), H2, .4, { lit: ease(p, .5, .62), a: .9, name: 'tower-lens' }); }
  },
  /* nightfall: over the river mouth the last light goes off the sea, the
     stars come out, and the Cape Disappointment light comes on: white,
     then red, the lens turning with the scroll */
  'nightfall'(ctx, w, h, p) {
    paperOn(ctx, w, h);
    const dusk = 1 - ease(p, .05, .45), stars = ease(p, .25, .55), on = ease(p, .4, .52), hz = h * .66;
    const sky = ctx.createLinearGradient(0, hz - h * .5, 0, hz); sky.addColorStop(0, 'rgba(10,18,32,0)'); sky.addColorStop(1, `rgba(214,128,70,${(.42 * dusk).toFixed(3)})`); ctx.fillStyle = sky; ctx.fillRect(0, hz - h * .5, w, h * .5);
    if (dusk > 0) glow(ctx, w * .78, hz, h * .2, [255, 170, 96], .6 * dusk);
    if (stars > 0) { for (let i = 0; i < 140; i++) { const sx = frac(Math.sin(i * 12.9898) * 43758.5453) * w, sy = frac(Math.sin(i * 78.233) * 12543.21) * (hz - 8), m = frac(i * .37); ctx.fillStyle = `rgba(230,236,255,${(stars * (.25 + .6 * m)).toFixed(3)})`; ctx.fillRect(sx, sy, m > .8 ? 2 : 1.2, m > .8 ? 2 : 1.2); } }
    const sea = ctx.createLinearGradient(0, hz, 0, h); sea.addColorStop(0, rgb(SEA, .55)); sea.addColorStop(1, rgb(SEA, .85)); ctx.fillStyle = sea; ctx.fillRect(0, hz, w, h - hz);
    ctx.strokeStyle = rgb(GL, .65); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(0, hz); ctx.lineTo(w, hz); ctx.stroke();
    ctx.strokeStyle = rgb(GL, .1); ctx.lineWidth = 1; ctx.beginPath(); for (let j = 1; j <= 16; j++) { const y = hz + (h - hz) * (j / 16) ** 2.1; for (let x = (j * 37) % 60 - 60; x < w; x += 60 + j * 6) { ctx.moveTo(x, y); ctx.lineTo(x + 24 + j * 3, y); } } ctx.stroke(); // the swell, closer and larger toward us
    const s = Math.min(h * .0042, w * .0064), xT = w * (w > h ? .24 : .44), seaY = () => hz, f = .72;
    const xl = xT - s * 16, xw = xl - s * 44, ne = xw + s * 18;
    headland(ctx, { xw: ne - s * 130 * f, xl: ne - s * 40 * f, xe: ne, top: hz - s * 42 * f, seaY, far: true, tree: s * 26 * f, clear: [ne - s * 18 * f, ne] });
    towerNH(ctx, ne - s * 11 * f, hz - s * 42 * f + .5, hz - s * 59 * f, .45 * on); // North Head, farther off, lit with the cape
    headland(ctx, { xw, xl, xe: xT + s * 6, top: hz - s * 51, seaY, tree: s * 26, clear: [xT - s * 6, xT + s * 6] });
    surf(ctx, xT + s * 6 + s * 51 * .3 - 4, xT + s * 6 + s * 51 * .3 + w * .22, seaY, Math.max(3.5, s * 2.4), 0, 1 - .4 * stars, 3); // the surf at the cliff's foot
    // the light: Cape Disappointment's white and red beams, a half turn apart
    const rot = p * TAU * 1.25 - .8, ly = hz - s * 67, len = w * 1.1;
    if (on > 0) for (const [deg, col] of [[0, FLASHC], [180, REDC]]) {
      const a = rot + deg * D2R, c = Math.cos(a), sn = Math.sin(a), fx3 = xT + len * sn, fy3 = ly + len * c * KT * .5, wd = len * .045;
      const g = ctx.createLinearGradient(xT, ly, fx3, fy3); g.addColorStop(0, rgb(col, .5 * on)); g.addColorStop(1, rgb(col, 0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(xT, ly - 2); ctx.lineTo(fx3, fy3 - wd); ctx.lineTo(fx3, fy3 + wd); ctx.lineTo(xT, ly + 2); ctx.closePath(); ctx.fill();
      const face = Math.exp(-((wrapA(a) / (9 * D2R)) ** 2)) * on; if (face > .02) glow(ctx, xT, ly, h * .35 * face, col, .7 * face);
    }
    towerCD(ctx, xT, hz - s * 51 + 1, ly, on, FLASHC);
    // the lantern on the water: a broken column of light below it, brightest while a beam faces us
    if (on > 0) { const r = rng(7), white = Math.exp(-((wrapA(rot) / (14 * D2R)) ** 2)), red = Math.exp(-((wrapA(rot + Math.PI) / (14 * D2R)) ** 2));
      for (let i = 0; i < 46; i++) { const d = (i + r()) / 46, y = hz + 3 + (h - hz) * d ** 1.6, wid = (8 + 90 * d) * (.4 + r()), x = xT + (r() - .5) * (14 + 150 * d) - wid / 2, col = red > white ? REDC : FLASHC;
        ctx.fillStyle = rgb(col, on * (.18 + .55 * Math.max(white, red)) * (1 - d * .6)); ctx.fillRect(x, y, wid, Math.max(1, 1 + 2.5 * d)); } }
  },
};
const bumps = [];
for (const el of document.querySelectorAll('.hlb[data-bumper-name]')) {
  const cv = el.querySelector('canvas'), draw = BUMP[el.getAttribute('data-bumper-name')];
  if (cv && draw) bumps.push({ el, cv, draw, p: parseFloat(el.style.getPropertyValue('--p')) || 0, due: false });
}
function paintBump(b) {
  b.due = false;
  const r = b.cv.getBoundingClientRect(); if (!r.width || !r.height) return;
  const { ctx, w, h } = prep(b.cv);
  try { b.draw(ctx, w, h, b.p); } catch (e) { /* one bad frame must not end the picture */ }
}
const askBump = (b) => { if (!b.due) { b.due = true; requestAnimationFrame(() => paintBump(b)); } };
document.addEventListener('iw:bumper', (e) => { for (const b of bumps) if (b.el === e.target) { b.p = e.detail.p; askBump(b); } });
addEventListener('resize', () => bumps.forEach(askBump));
if ('ResizeObserver' in window) for (const b of bumps) new ResizeObserver(() => askBump(b)).observe(b.cv);
bumps.forEach(askBump);

/* ================= the plates in "See the real thing" ================= */
/* A small engraved plate beside each object the reader can go and see,
   drawn once at its size. */
const PLATE = {
  mend(ctx, w, h) { const H = Math.min(h * .68, w * .9 / (2 * RV)); lens16(ctx, w, h, w / 2, h * .44, H, .1, { ped: true, lit: 1, name: 'plate-mend', glareW: 4 * D2R }); },
  /* the first-order lens of Cape Disappointment and North Head, drawn as a
     fixed lens: a belt of level rings round the lamp in place of
     bull's-eyes (see the ledger: its pattern is not in the sources) */
  fixed(ctx, w, h) {
    const H = Math.min(h * .68, w * .9 / (2 * RV)), cx = w / 2, cy = h * .44;
    lensBack(ctx, cx, cy, H, true); burner(ctx, cx, cy, H, 1);
    ctx.strokeStyle = rgb(GL, .55); ctx.lineWidth = 1; ctx.beginPath(); for (let j = -6; j <= 6; j++) arcOf(ctx, cx, cy, H, j * .028, RV, -Math.PI / 2, Math.PI / 2, 20); ctx.stroke();
    ctx.strokeStyle = rgb(LAMPC, .35); ctx.beginPath(); for (let j = -2; j <= 2; j++) arcOf(ctx, cx, cy, H, j * .028 + .01, RV, -Math.PI / 2.4, Math.PI / 2.4, 20); ctx.stroke();
    lensFront(ctx, cx, cy, H); ctx.strokeStyle = brassH(ctx, cx - H * R0, cx + H * R0, .9); ctx.lineWidth = 1.2; ribs(ctx, cx, cy, H, .1, true); ctx.stroke();
  },
  lights(ctx, w, h) {
    const hz = h * .78, s = h / 118, seaY = () => hz;
    ctx.fillStyle = rgb(SEA, .6); ctx.fillRect(0, hz, w, h - hz); ctx.strokeStyle = rgb(GL, .6); ctx.beginPath(); ctx.moveTo(0, hz); ctx.lineTo(w, hz); ctx.stroke();
    headland(ctx, { xw: -w * .3, xl: w * .08, xe: w * .34, top: hz - s * 42, seaY, far: true, tree: s * 14, clear: [w * .2, w * .32] });
    towerNH(ctx, w * .26, hz - s * 42 + .5, hz - s * 59, .8);
    headland(ctx, { xw: w * .3, xl: w * .5, xe: w * .76, top: hz - s * 51, seaY, tree: s * 15, clear: [w * .64, w * .74] });
    towerCD(ctx, w * .69, hz - s * 51 + .5, hz - s * 67, .8);
    surf(ctx, w * .9, w, seaY, 2.5, 0, .8);
  },
  /* Lightship Columbia (WLV-604): her red hull with the station's name in
     white, buff superstructure and masts, the lantern at the foremast's head */
  lightship(ctx, w, h) {
    const wl = h * .7, L = w * .94, x0 = (w - L) / 2, u = L / 112;
    ctx.fillStyle = rgb(SEA, .6); ctx.fillRect(0, wl, w, h - wl); ctx.strokeStyle = rgb(GL, .6); ctx.beginPath(); ctx.moveTo(0, wl); ctx.lineTo(w, wl); ctx.stroke();
    ctx.fillStyle = '#b8352c'; ctx.strokeStyle = rgb(LINE, .6); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x0, wl - u * 14); ctx.quadraticCurveTo(x0 + L * .5, wl - u * 11, x0 + L, wl - u * 17); ctx.lineTo(x0 + L * .93, wl + u * 3); ctx.lineTo(x0 + u * 8, wl + u * 3); ctx.quadraticCurveTo(x0 + u * 2, wl, x0, wl - u * 14); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = `700 ${Math.max(5, u * 5.5)}px ${MONO}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('COLUMBIA', x0 + L * .5, wl - u * 6.5);
    ctx.fillStyle = '#d8c79c'; ctx.fillRect(x0 + L * .34, wl - u * 22, L * .3, u * 9); ctx.fillRect(x0 + L * .42, wl - u * 28, L * .14, u * 6); // the deckhouse and the bridge
    ctx.fillStyle = '#2a2a2a'; ctx.fillRect(x0 + L * .6, wl - u * 30, u * 4, u * 10); // the stack
    ctx.strokeStyle = '#d8c79c'; ctx.lineWidth = Math.max(1.2, u * 1.4); ctx.beginPath(); ctx.moveTo(x0 + L * .3, wl - u * 14); ctx.lineTo(x0 + L * .3, wl - u * 58); ctx.moveTo(x0 + L * .8, wl - u * 16); ctx.lineTo(x0 + L * .8, wl - u * 40); ctx.stroke();
    ctx.fillStyle = '#20262e'; ctx.fillRect(x0 + L * .3 - u * 4, wl - u * 60, u * 8, u * 2); ctx.fillStyle = '#ffe9b0'; ctx.fillRect(x0 + L * .3 - u * 2.4, wl - u * 66, u * 4.8, u * 6); glow(ctx, x0 + L * .3, wl - u * 63, u * 14, LAMPC, .6); // the lantern
  },
};
function plate(cv) {
  const { ctx, w, h } = prep(cv), draw = PLATE[cv.getAttribute('data-plate')];
  ctx.fillStyle = '#0b1424'; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(150,180,220,.07)'; ctx.lineWidth = 1; ctx.beginPath(); for (let x = .5; x < w; x += 8) { ctx.moveTo(x, 0); ctx.lineTo(x, h); } for (let y = .5; y < h; y += 8) { ctx.moveTo(0, y); ctx.lineTo(w, y); } ctx.stroke();
  try { if (draw) draw(ctx, w, h); } catch (e) { /* a plate that fails stays blank */ }
  ctx.strokeStyle = 'rgba(242,196,109,.45)'; ctx.strokeRect(.5, .5, w - 1, h - 1); ctx.strokeStyle = 'rgba(242,196,109,.2)'; ctx.strokeRect(3.5, 3.5, w - 7, h - 7);
}
for (const cv of document.querySelectorAll('canvas.hl-plate')) { if ('ResizeObserver' in window) new ResizeObserver(() => plate(cv)).observe(cv); else plate(cv); }
document.fonts && document.fonts.ready.then(() => document.querySelectorAll('canvas.hl-plate').forEach(plate));

return { hero, lamp, ship: shipLit, s1, s2, s3, s4, beacon, s4chart, s5, close };
})();
