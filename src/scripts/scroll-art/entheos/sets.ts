// @ts-nocheck
/* ==========================================================================
   The sets. Each is painted once per size into a back layer (sky and
   place) and a front layer (what stands before the figures), with a
   per-frame layer for what moves (torches, leaves, cicadas, lamp flames,
   smoke). Each also says where the pair stand and how the place lights
   them.
     night  Thebes under the stars, torches on the walls      (Act I)
     tree   the plane tree on the Ilissus at noon               (Phaedrus)
     party  a lamplit room, couches, the wine bowl              (Symposium)
   ========================================================================== */
export const SETS = (() => {
  const TAU = Math.PI * 2;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const rgba = (c, a) => 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + clamp(a).toFixed(3) + ')';
  const mk = (W, H, dpr) => { const c = document.createElement('canvas'); c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); const x = c.getContext('2d'); x.scale(dpr, dpr); return [c, x]; };
  function noiseLayer(x, W, H, n, col, a, r0, r1, seed) { for (let i = 0; i < n; i++) { x.fillStyle = rgba(col, a * (0.3 + 0.7 * rnd(seed + i * 3))); x.beginPath(); x.arc(rnd(seed + i) * W, rnd(seed + i + 999) * H, r0 + (r1 - r0) * rnd(seed + i * 7), 0, TAU); x.fill(); } }

  /* ---------------------------------------------------------------- night */
  function night(W, H, dpr, A) {
    const [bg, b] = mk(W, H, dpr), [fg, f] = mk(W, H, dpr);
    const hz = H * 0.8;
    let g = b.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#07060d'); g.addColorStop(0.55, '#0f0c1a'); g.addColorStop(0.78, '#1b1424'); g.addColorStop(1, '#0a0810');
    b.fillStyle = g; b.fillRect(0, 0, W, H);
    /* the Milky Way: a soft band of haze and dense small stars */
    b.save(); b.translate(W * 0.5, H * 0.32); b.rotate(-0.42);
    for (let i = 0; i < 26; i++) { const x = (rnd(i) - 0.5) * W * 1.5, y = (rnd(i + 50) - 0.5) * H * 0.18, r = H * (0.08 + 0.12 * rnd(i + 90));
      const gg = b.createRadialGradient(x, y, 0, x, y, r); gg.addColorStop(0, 'rgba(150,140,190,.05)'); gg.addColorStop(1, 'rgba(150,140,190,0)'); b.fillStyle = gg; b.fillRect(x - r, y - r, r * 2, r * 2); }
    for (let i = 0; i < 900; i++) { const x = (rnd(i * 3) - 0.5) * W * 1.6, y = (rnd(i * 3 + 1) - 0.5 + (rnd(i * 3 + 2) - 0.5) * 0.6) * H * 0.2; b.fillStyle = rgba([226, 222, 240], 0.08 + 0.3 * rnd(i)); b.fillRect(x, y, 0.8, 0.8); }
    b.restore();
    for (let i = 0; i < 260; i++) { const x = rnd(i) * W, y = rnd(i + 500) * hz * 0.98, m = rnd(i + 900); b.fillStyle = rgba(m > 0.9 ? [255, 226, 190] : m > 0.8 ? [196, 212, 255] : [239, 232, 216], 0.12 + 0.5 * rnd(i * 3 + 1)); b.beginPath(); b.arc(x, y, 0.35 + m * 1.05, 0, TAU); b.fill(); }
    /* far ranges */
    const ridge = (y0, amp, freq, col, seed) => { b.fillStyle = col; b.beginPath(); b.moveTo(0, H); for (let x = 0; x <= W; x += 6) b.lineTo(x, y0 - amp * (0.5 + 0.5 * Math.sin(x * freq + seed) * Math.sin(x * freq * 0.37 + seed * 2)) - amp * 0.3 * rnd(Math.floor(x / 40) + seed)); b.lineTo(W, H); b.fill(); };
    ridge(hz - H * 0.02, H * 0.09, 0.006, '#17121f', 1.3);
    ridge(hz + H * 0.02, H * 0.05, 0.011, '#120e19', 4.1);
    /* Thebes: walls and towers on the rise, gates, a few windows lit */
    const cx = A.x + A.w * 0.5, cw = A.w * 0.9, wy = hz + H * 0.01;
    b.fillStyle = '#0d0a13';
    b.beginPath(); b.moveTo(cx - cw / 2, wy + H * 0.05);
    for (let i = 0; i <= 28; i++) { const x = cx - cw / 2 + (i / 28) * cw, tower = i % 4 === 0, top = wy - H * (0.018 + (tower ? 0.03 : 0)) - Math.sin(i / 28 * Math.PI) * H * 0.035; b.lineTo(x, top); b.lineTo(x + cw / 28 * (tower ? 0.6 : 1), top); }
    b.lineTo(cx + cw / 2, wy + H * 0.05); b.fill();
    /* the acropolis, the Cadmea, with a temple on it */
    b.beginPath(); b.moveTo(cx - cw * 0.18, wy); b.quadraticCurveTo(cx - cw * 0.05, wy - H * 0.1, cx + cw * 0.12, wy - H * 0.06); b.lineTo(cx + cw * 0.2, wy); b.fill();
    const tx = cx - cw * 0.02, ty = wy - H * 0.095, tw = cw * 0.08;
    b.fillRect(tx - tw / 2, ty, tw, H * 0.012); b.beginPath(); b.moveTo(tx - tw / 2 - 3, ty); b.lineTo(tx, ty - H * 0.014); b.lineTo(tx + tw / 2 + 3, ty); b.fill();
    for (let i = 0; i < 40; i++) { const x = cx - cw / 2 + rnd(i * 5) * cw, y = wy - H * 0.01 - rnd(i * 5 + 1) * H * 0.04; b.fillStyle = rgba([255, 190, 110], 0.25 + 0.5 * rnd(i)); b.fillRect(x, y, 1.4, 1.6); }
    /* seven gates: little arches of torchlight along the wall */
    const gates = []; for (let i = 0; i < 7; i++) gates.push([cx - cw * 0.44 + (i / 6) * cw * 0.88, wy + H * 0.004]);
    /* ground haze */
    g = b.createLinearGradient(0, hz - H * 0.05, 0, hz + H * 0.12); g.addColorStop(0, 'rgba(60,40,70,0)'); g.addColorStop(0.5, 'rgba(70,45,70,.18)'); g.addColorStop(1, 'rgba(10,8,14,0)'); b.fillStyle = g; b.fillRect(0, hz - H * 0.05, W, H * 0.17);
    /* front: a dark vignette at the foot */
    g = f.createLinearGradient(0, H * 0.82, 0, H); g.addColorStop(0, 'rgba(8,7,12,0)'); g.addColorStop(1, 'rgba(8,7,12,.85)'); f.fillStyle = g; f.fillRect(0, H * 0.82, W, H * 0.18);
    return {
      bg, fg, hz,
      tint: { base: [196, 204, 236], baseA: 0.42, key: { x: W * 0.9, y: H * 0.1, col: [150, 170, 230], a: 0.18 } },
      draw(x, t, al) {
        if (al < 0.01) return;
        x.save(); x.globalCompositeOperation = 'lighter';
        gates.forEach(([gx, gy], i) => { const fl = 0.75 + 0.25 * Math.sin(t * 9 + i * 2.1) * Math.sin(t * 5.3 + i); const r = H * 0.012 * fl;
          const gg = x.createRadialGradient(gx, gy, 0, gx, gy, r); gg.addColorStop(0, rgba([255, 200, 120], 0.45 * al * fl)); gg.addColorStop(1, rgba([255, 120, 40], 0)); x.fillStyle = gg; x.fillRect(gx - r, gy - r, r * 2, r * 2);
          x.fillStyle = rgba([255, 230, 170], 0.9 * al); x.fillRect(gx - 0.8, gy - 2, 1.6, 2.4); });
        /* a few stars breathe */
        for (let i = 0; i < 24; i++) { const sx = rnd(i * 13) * W, sy = rnd(i * 13 + 4) * hz * 0.7, tw = Math.max(0, Math.sin(t * (0.6 + rnd(i) * 1.4) + i * 3)); x.fillStyle = rgba([255, 250, 235], 0.55 * tw * al); x.beginPath(); x.arc(sx, sy, 1.1, 0, TAU); x.fill(); }
        x.restore();
      },
    };
  }

  /* ------------------------------------------------------------ the tree */
  function tree(W, H, dpr, A, mode = 'noon') {
    const [bg, b] = mk(W, H, dpr), [fg, f] = mk(W, H, dpr), dusk = mode === 'dusk';
    const gy = H * 0.86, hz = H * 0.6, sun = dusk ? { x: A.x + A.w * 0.92, y: hz - H * 0.01 } : { x: A.x + A.w * 0.8, y: H * 0.12 };
    const venus = { x: A.x + A.w * 0.74, y: H * 0.36 };
    /* beyond the shade: the sunlit meadow and the river, hazy and gold */
    let g = b.createLinearGradient(0, 0, 0, H);
    if (dusk) { g.addColorStop(0, '#0d0c1e'); g.addColorStop(0.3, '#2a2240'); g.addColorStop(0.5, '#6a3e58'); g.addColorStop(0.6, '#e2936a'); g.addColorStop(0.66, '#7a4e4a'); g.addColorStop(0.8, '#1e1a1a'); g.addColorStop(1, '#09080a'); }
    else { g.addColorStop(0, '#2a2a18'); g.addColorStop(0.45, '#8a7a45'); g.addColorStop(0.6, '#e8d49a'); g.addColorStop(0.66, '#b9a96c'); g.addColorStop(0.8, '#3a3a20'); g.addColorStop(1, '#141509'); }
    b.fillStyle = g; b.fillRect(0, 0, W, H);
    g = b.createRadialGradient(sun.x, sun.y, 0, sun.x, sun.y, H * 0.9);
    if (dusk) { g.addColorStop(0, 'rgba(255,214,160,.9)'); g.addColorStop(0.12, 'rgba(240,140,90,.5)'); g.addColorStop(0.4, 'rgba(160,80,90,.2)'); g.addColorStop(1, 'rgba(120,60,90,0)'); }
    else { g.addColorStop(0, 'rgba(255,248,222,1)'); g.addColorStop(0.1, 'rgba(255,232,170,.8)'); g.addColorStop(0.4, 'rgba(220,180,100,.25)'); g.addColorStop(1, 'rgba(200,160,90,0)'); }
    b.fillStyle = g; b.fillRect(0, 0, W, H);
    if (dusk) { for (let i = 0; i < 160; i++) { const sx = rnd(i * 5) * W, sy = rnd(i * 5 + 1) * hz * 0.55; b.fillStyle = rgba([240, 236, 255], (0.08 + 0.4 * rnd(i)) * (1 - sy / (hz * 0.6))); b.beginPath(); b.arc(sx, sy, 0.4 + rnd(i + 3) * 0.8, 0, TAU); b.fill(); } }
    /* the far bank: soft blue-green trees, poplars */
    for (let i = 0; i < 46; i++) { const x = rnd(i * 3) * W, r = H * (0.025 + 0.04 * rnd(i + 1)), y = hz - r * (0.4 + rnd(i + 2) * 0.8); b.fillStyle = dusk ? rgba([60 + 20 * rnd(i), 44, 60], 0.75) : rgba([96 + 30 * rnd(i), 118 + 20 * rnd(i + 5), 92], 0.55); b.beginPath(); b.ellipse(x, y, r * (rnd(i + 7) < 0.25 ? 0.4 : 1), r * (rnd(i + 7) < 0.25 ? 2.2 : 1), 0, 0, TAU); b.fill(); }
    b.fillStyle = 'rgba(110,124,86,.7)'; b.fillRect(0, hz - 2, W, H * 0.012);
    /* the Ilissus: a bright, shallow ribbon */
    g = b.createLinearGradient(0, hz + H * 0.01, 0, hz + H * 0.05); g.addColorStop(0, dusk ? '#f0b08a' : '#fff3cf'); g.addColorStop(1, dusk ? '#5a3a48' : '#a9a27a'); b.fillStyle = g;
    b.beginPath(); b.moveTo(0, hz + H * 0.012); for (let x = 0; x <= W; x += 10) b.lineTo(x, hz + H * 0.012 + Math.sin(x * 0.004) * H * 0.004); b.lineTo(W, hz + H * 0.045); for (let x = W; x >= 0; x -= 10) b.lineTo(x, hz + H * 0.045 + Math.sin(x * 0.006 + 1) * H * 0.005); b.fill();
    const glints = []; for (let i = 0; i < 80; i++) glints.push([rnd(i * 7) * W, hz + H * 0.016 + rnd(i * 7 + 1) * H * 0.03, 3 + rnd(i) * 14]);
    /* the near bank going into the shade */
    g = b.createLinearGradient(0, hz + H * 0.04, 0, H); g.addColorStop(0, dusk ? '#4a3434' : '#6f6a34'); g.addColorStop(0.18, dusk ? '#261c22' : '#3b3a1d'); g.addColorStop(0.5, dusk ? '#141016' : '#1d1e10'); g.addColorStop(1, dusk ? '#08070a' : '#0d0e08'); b.fillStyle = g;
    b.beginPath(); b.moveTo(0, hz + H * 0.05); for (let x = 0; x <= W; x += 12) b.lineTo(x, hz + H * 0.046 + Math.sin(x * 0.01) * H * 0.006); b.lineTo(W, H); b.lineTo(0, H); b.fill();
    /* the shade itself: a pool of dark under the canopy, where they sit */
    g = b.createRadialGradient(A.x + A.w * 0.45, gy - H * 0.1, 0, A.x + A.w * 0.45, gy - H * 0.1, A.w * 0.75); g.addColorStop(0, 'rgba(10,12,6,.72)'); g.addColorStop(0.6, 'rgba(10,12,6,.45)'); g.addColorStop(1, 'rgba(10,12,6,0)');
    b.fillStyle = g; b.fillRect(0, H * 0.2, W, H * 0.8);
    /* the canopy: great masses of plane leaves, dark in the shade, gold where the sun is behind them */
    const leaf = (x, y, r, rot, fill, edge) => { b.save(); b.translate(x, y); b.rotate(rot); b.beginPath();
      for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + (k - 2) * 0.66, a2 = a + 0.33; b.lineTo(Math.cos(a) * r, Math.sin(a) * r); b.lineTo(Math.cos(a2) * r * 0.5, Math.sin(a2) * r * 0.5); }
      b.lineTo(0, r * 0.32); b.closePath(); b.fillStyle = fill; b.fill(); if (edge) { b.strokeStyle = edge; b.lineWidth = 1; b.stroke(); } b.restore(); };
    const clusters = [];
    const cw = A.w + (W - A.x - A.w) * 0.6;
    for (let i = 0; i < 46; i++) { const u = rnd(i * 11), cx = A.x - A.w * 0.08 + u * cw, cy = -H * 0.06 + Math.pow(rnd(i * 11 + 1), 1.4) * H * (0.46 - 0.22 * u * u); clusters.push([cx, cy, H * (0.07 + 0.08 * rnd(i * 11 + 2))]); }
    clusters.sort((p, q) => p[1] - q[1]);
    const hot = [];
    for (const [cx, cy, cr] of clusters) {
      const dsun = Math.hypot(cx - sun.x, cy - sun.y) / H;
      for (let k = 0; k < 70; k++) {
        const a = rnd(cx + k * 3.7) * TAU, rr = Math.sqrt(rnd(cy + k * 5.3)) * cr, x = cx + Math.cos(a) * rr * 1.3, y = cy + Math.sin(a) * rr * 0.75;
        const d = Math.hypot(x - sun.x, y - sun.y) / H;
        if (d < 0.09 && rnd(k + cx) < 0.9) continue;
        const back = dusk ? clamp(1 - d * 1.4) * 0.35 : clamp(1 - d * 2.2), depth = rnd(k * 9 + cy);
        const base = dusk ? [lerp(12, 30, depth), lerp(10, 24, depth), lerp(16, 30, depth)] : [lerp(18, 54, depth), lerp(24, 62, depth), lerp(12, 26, depth)];
        const lit = dusk ? [lerp(base[0], 200, back), lerp(base[1], 110, back), lerp(base[2], 100, back)] : [lerp(base[0], 214, back * 0.85), lerp(base[1], 196, back * 0.8), lerp(base[2], 86, back * 0.6)];
        leaf(x, y, H * (0.016 + 0.018 * rnd(k + cx * 2)), rnd(k * 13 + cx) * TAU, rgba(lit, 0.95), back > 0.35 ? rgba([255, 236, 160], 0.35 * back) : null);
        if (back > 0.5 && rnd(k * 17 + cy) < 0.05) hot.push([x, y, H * 0.006]);
      }
    }
    /* light breaking through: a few god-rays, warm and faint */
    b.save(); b.globalCompositeOperation = 'lighter';
    for (let i = 0; i < (dusk ? 0 : 7); i++) { const ang = 2.05 + (rnd(i * 5) - 0.5) * 0.7, len = H * 1.1, w0 = H * (0.01 + 0.02 * rnd(i)), w1 = w0 * 7, ex = sun.x + Math.cos(ang) * len, ey = sun.y + Math.sin(ang) * len, nx = -Math.sin(ang), ny = Math.cos(ang);
      g = b.createLinearGradient(sun.x, sun.y, ex, ey); g.addColorStop(0, 'rgba(255,236,180,.05)'); g.addColorStop(0.5, 'rgba(255,236,180,.018)'); g.addColorStop(1, 'rgba(255,236,180,0)');
      b.fillStyle = g; b.beginPath(); b.moveTo(sun.x + nx * w0, sun.y + ny * w0); b.lineTo(ex + nx * w1, ey + ny * w1); b.lineTo(ex - nx * w1, ey - ny * w1); b.lineTo(sun.x - nx * w0, sun.y - ny * w0); b.fill(); }
    b.restore();
    /* the plane tree's trunk at the left, the bark peeling in patches; lit down its right side */
    const tx = A.x + A.w * (A.w > 600 ? 0.06 : 0.03), tw = A.w * 0.085;
    const trunk = new Path2D();
    trunk.moveTo(tx - tw * 1.3, gy + H * 0.015); trunk.bezierCurveTo(tx - tw * 0.9, gy - H * 0.03, tx - tw * 0.8, gy - H * 0.3, tx - tw * 0.75, H * 0.2);
    trunk.bezierCurveTo(tx - tw * 0.8, H * 0.08, tx - tw * 1.4, 0, tx - tw * 1.8, -H * 0.02); trunk.lineTo(tx + tw * 0.15, -H * 0.02);
    trunk.bezierCurveTo(tx + tw * 0.3, H * 0.05, tx + tw * 1.4, H * 0.06, tx + tw * 3.2, H * 0.04); trunk.lineTo(tx + tw * 3.3, H * 0.09);
    trunk.bezierCurveTo(tx + tw * 1.6, H * 0.13, tx + tw * 0.75, H * 0.2, tx + tw * 0.7, gy - H * 0.3); trunk.bezierCurveTo(tx + tw * 0.7, gy - H * 0.08, tx + tw * 0.9, gy - H * 0.01, tx + tw * 1.4, gy + H * 0.015); trunk.closePath();
    b.save(); b.clip(trunk);
    g = b.createLinearGradient(tx - tw, 0, tx + tw, 0); g.addColorStop(0, '#15160e'); g.addColorStop(0.6, dusk ? '#2a2226' : '#3d3c28'); g.addColorStop(0.92, dusk ? '#6a4a48' : '#8f8760'); g.addColorStop(1, dusk ? '#2e2228' : '#4a4632'); b.fillStyle = g; b.fillRect(tx - tw * 2.5, -H * 0.1, tw * 6, H * 1.2);
    for (let i = 0; i < 220; i++) { const x = tx - tw * 1.2 + rnd(i * 3) * tw * 2.6, y = -H * 0.02 + rnd(i * 3 + 1) * (gy + H * 0.04), w = tw * (0.12 + 0.28 * rnd(i)), h = H * (0.012 + 0.04 * rnd(i + 5)), m = rnd(i + 9), side = clamp((x - (tx - tw)) / (tw * 2));
      b.fillStyle = m < 0.35 ? rgba([200, 196, 160], 0.18 + 0.3 * side) : m < 0.7 ? rgba([110, 118, 70], 0.2 + 0.2 * side) : 'rgba(18,18,12,.35)';
      b.beginPath(); b.moveTo(x, y); for (let q = 1; q < 7; q++) { const a = q / 7 * TAU; b.lineTo(x + Math.cos(a) * w * (0.7 + 0.5 * rnd(i + q)), y + Math.sin(a) * h * (0.7 + 0.5 * rnd(i * q))); } b.fill(); }
    b.restore();
    b.fillStyle = '#16170e'; for (const [dx2, sx] of [[-1, 1.3], [1, 1.9]]) { b.beginPath(); b.moveTo(tx + dx2 * tw * 0.4, gy - H * 0.06); b.quadraticCurveTo(tx + dx2 * tw * sx, gy - H * 0.01, tx + dx2 * tw * (sx + 1.2), gy + H * 0.04); b.lineTo(tx + dx2 * tw * 0.2, gy + H * 0.04); b.fill(); }
    /* the chaste tree in flower, at the right edge of the shade (Phaedrus 230b) */
    const ax = A.x + A.w * 0.94, ay = gy - H * 0.01, bush = [];
    for (let i = 0; i < 26; i++) { const a = -Math.PI / 2 + (rnd(i) - 0.5) * 1.5, L = H * (0.1 + 0.14 * rnd(i + 1)); bush.push([a, L]);
      b.strokeStyle = 'rgba(38,46,24,.95)'; b.lineWidth = 1.4; b.beginPath(); b.moveTo(ax, ay); b.quadraticCurveTo(ax + Math.cos(a) * L * 0.5, ay + Math.sin(a) * L * 0.55, ax + Math.cos(a) * L, ay + Math.sin(a) * L); b.stroke();
      for (let k = 0; k < 3; k++) { const u = 0.35 + k * 0.2, px = ax + Math.cos(a) * L * u, py = ay + Math.sin(a) * L * u; for (let l = 0; l < 5; l++) { const la = a + (l - 2) * 0.45 + 1.2 * (k % 2 ? 1 : -1); b.strokeStyle = 'rgba(46,58,28,.9)'; b.lineWidth = 2.2; b.beginPath(); b.moveTo(px, py); b.lineTo(px + Math.cos(la) * H * 0.022, py + Math.sin(la) * H * 0.022); b.stroke(); } }
      const fx = ax + Math.cos(a) * L, fy = ay + Math.sin(a) * L; for (let k = 0; k < 9; k++) { b.fillStyle = rgba([156 + 30 * rnd(i + k), 120 + 20 * rnd(k), 206], 0.85); b.beginPath(); b.arc(fx + Math.cos(a) * k * 2.4, fy + Math.sin(a) * k * 2.4, 2.3 - k * 0.18, 0, TAU); b.fill(); } }
    /* front: grass in the shade, sun dapples on it */
    for (let i = 0; i < 700; i++) { const x = rnd(i * 2) * W, y = gy - H * 0.02 + rnd(i * 2 + 1) * (H - gy + H * 0.02), h = H * (0.01 + 0.03 * rnd(i + 3)) * (0.5 + (y - gy) / (H - gy)), lean = (rnd(i + 7) - 0.5) * h * 0.9;
      f.strokeStyle = rgba([lerp(28, 92, rnd(i + 9)), lerp(36, 98, rnd(i + 9)), 20], 0.8); f.lineWidth = 1; f.beginPath(); f.moveTo(x, y); f.quadraticCurveTo(x + lean * 0.3, y - h * 0.6, x + lean, y - h); f.stroke(); }
    g = f.createLinearGradient(0, H * 0.9, 0, H); g.addColorStop(0, 'rgba(8,9,5,0)'); g.addColorStop(1, 'rgba(8,9,5,.75)'); f.fillStyle = g; f.fillRect(0, H * 0.9, W, H * 0.1);
    const cic = [[tx + tw * 0.62, gy - H * 0.42, 1.3], [tx + tw * 0.68, gy - H * 0.62, 1.6], [tx + tw * 2.2, H * 0.07, 0.2], [A.x + A.w * 0.42, H * 0.12, -0.3], [A.x + A.w * 0.6, H * 0.2, 0.5], [A.x + A.w * 0.28, H * 0.18, 0.3]];
    return {
      bg, fg, gy, sun, venus, dusk,
      tint: {},
      back(x, t, al) {
        if (al < 0.01) return;
        x.save(); x.globalCompositeOperation = 'lighter';
        for (const [gx, gyy, gl] of glints) { const k = Math.max(0, Math.sin(t * 2.4 + gx * 0.05)); if (k < 0.6) continue; x.fillStyle = rgba([255, 252, 230], (k - 0.6) * 2.2 * al); x.fillRect(gx, gyy, gl, 1); }
        x.restore();
      },
      draw(x, t, al, cicK = 1) {
        if (al < 0.01) return;
        x.save(); x.globalCompositeOperation = 'lighter';
        /* dapples: coins of sun on the grass, slowly moving as the leaves move */
        for (let i = 0; i < (dusk ? 0 : 30); i++) { const dx = A.x + rnd(i * 9) * A.w + Math.sin(t * 0.35 + i) * 10, dy = gy - H * 0.02 + rnd(i * 9 + 2) * H * 0.14 + Math.cos(t * 0.3 + i * 2) * 3, r = H * (0.01 + 0.02 * rnd(i));
          const gg = x.createRadialGradient(dx, dy, 0, dx, dy, r); gg.addColorStop(0, rgba([255, 226, 150], 0.22 * al)); gg.addColorStop(1, rgba([255, 226, 150], 0)); x.fillStyle = gg; x.save(); x.translate(dx, dy); x.scale(1, 0.4); x.translate(-dx, -dy); x.fillRect(dx - r, dy - r, r * 2, r * 2); x.restore(); }
        for (const [lx, ly, lr] of hot) { const k = Math.max(0, Math.sin(t * 1.3 + lx * 0.04 + ly * 0.03)); x.fillStyle = rgba([255, 244, 190], 0.32 * k * al); x.beginPath(); x.arc(lx, ly, lr, 0, TAU); x.fill(); }
        /* the evening star, Aphrodite's, low over the river */
        if (dusk) { const pulse = 0.85 + 0.15 * Math.sin(t * 1.1); let gg = x.createRadialGradient(venus.x, venus.y, 0, venus.x, venus.y, H * 0.09 * pulse); gg.addColorStop(0, rgba([255, 250, 236], 0.95 * al)); gg.addColorStop(0.06, rgba([255, 236, 210], 0.6 * al)); gg.addColorStop(0.3, rgba([240, 160, 190], 0.14 * al)); gg.addColorStop(1, rgba([240, 160, 190], 0));
          x.fillStyle = gg; x.fillRect(venus.x - H * 0.1, venus.y - H * 0.1, H * 0.2, H * 0.2);
          x.strokeStyle = rgba([255, 246, 230], 0.5 * al); x.lineWidth = 1; x.beginPath(); x.moveTo(venus.x - H * 0.03 * pulse, venus.y); x.lineTo(venus.x + H * 0.03 * pulse, venus.y); x.moveTo(venus.x, venus.y - H * 0.03 * pulse); x.lineTo(venus.x, venus.y + H * 0.03 * pulse); x.stroke();
          x.fillStyle = rgba([255, 255, 250], al); x.beginPath(); x.arc(venus.x, venus.y, 2.2, 0, TAU); x.fill(); }
        /* motes in the shafts */
        for (let i = 0; i < (dusk ? 0 : 40); i++) { const u = (t * 0.02 + rnd(i)) % 1, mx = sun.x - u * A.w * 0.7 + Math.sin(t * 0.5 + i) * 12, my = sun.y + u * H * 0.8 + Math.cos(t * 0.4 + i) * 10; x.fillStyle = rgba([255, 240, 200], 0.5 * Math.sin(u * Math.PI) * al); x.fillRect(mx, my, 1.4, 1.4); }
        x.restore();
        cic.forEach(([cx, cy, rot], i) => {
          const sing = Math.max(0, Math.sin(t * 7 + i * 2.3)) * cicK, s2 = H * 0.012;
          x.save(); x.translate(cx, cy); x.rotate(rot); x.globalAlpha = al;
          x.fillStyle = '#1e1b10'; x.beginPath(); x.ellipse(0, 0, s2 * 1.4, s2 * 0.55, 0, 0, TAU); x.fill();
          x.fillStyle = 'rgba(230,240,230,.38)'; for (const sg of [-1, 1]) { x.beginPath(); x.ellipse(-s2 * 0.5, sg * s2 * 0.32, s2 * 1.7, s2 * 0.36, sg * 0.22, 0, TAU); x.fill(); }
          x.strokeStyle = 'rgba(40,36,24,.9)'; x.lineWidth = 0.6; for (const sg of [-1, 1]) { x.beginPath(); x.moveTo(s2, sg * s2 * 0.1); x.lineTo(-s2 * 1.8, sg * s2 * 0.5); x.stroke(); }
          x.fillStyle = '#2a2618'; x.beginPath(); x.arc(s2 * 1.2, 0, s2 * 0.45, 0, TAU); x.fill();
          if (sing > 0.2) { x.globalCompositeOperation = 'lighter'; x.strokeStyle = rgba([255, 230, 150], 0.45 * sing * al); x.lineWidth = 1; for (let k = 1; k <= 3; k++) { x.beginPath(); x.arc(0, 0, s2 * (1.8 + k * 1.3 * sing), -0.6, 0.6); x.stroke(); x.beginPath(); x.arc(0, 0, s2 * (1.8 + k * 1.3 * sing), Math.PI - 0.6, Math.PI + 0.6); x.stroke(); } }
          x.restore();
        });
      },
    };
  }

  /* ------------------------------------------------------------ the party */
  function party(W, H, dpr, A) {
    const [bg, b] = mk(W, H, dpr), [fg, f] = mk(W, H, dpr);
    const fy = H * 0.86, dadoY = H * 0.6, cx = A.x + A.w * 0.5;
    /* the wall: dark red plaster above, black below, a painted band between */
    let g = b.createLinearGradient(0, 0, 0, dadoY); g.addColorStop(0, '#120708'); g.addColorStop(1, '#3f1713'); b.fillStyle = g; b.fillRect(0, 0, W, dadoY);
    noiseLayer(b, W, dadoY, 700, [120, 60, 40], 0.045, 4, 34, 17);
    g = b.createLinearGradient(0, dadoY, 0, fy); g.addColorStop(0, '#0e0a0a'); g.addColorStop(1, '#060405'); b.fillStyle = g; b.fillRect(0, dadoY, W, fy - dadoY);
    const by = dadoY - H * 0.034, bh = H * 0.03;
    b.fillStyle = '#22100d'; b.fillRect(0, by, W, bh);
    b.strokeStyle = 'rgba(206,156,86,.6)'; b.lineWidth = Math.max(1.2, bh * 0.1);
    const u = bh * 0.8;
    for (let x = -u; x < W + u; x += u * 1.25) { b.beginPath(); const y0 = by + bh * 0.85, y1 = by + bh * 0.15;
      b.moveTo(x, y0); b.lineTo(x, y1); b.lineTo(x + u, y1); b.lineTo(x + u, y0 - bh * 0.25); b.lineTo(x + u * 0.35, y0 - bh * 0.25); b.lineTo(x + u * 0.35, y1 + bh * 0.3); b.lineTo(x + u * 0.65, y1 + bh * 0.3); b.stroke(); }
    b.fillStyle = 'rgba(206,156,86,.5)'; b.fillRect(0, by - 2, W, 1.5); b.fillRect(0, by + bh + 0.5, W, 1.5);
    /* a second, higher band of palmettes */
    const py = H * 0.1; b.fillStyle = 'rgba(206,156,86,.35)'; b.fillRect(0, py, W, 1.2); b.fillRect(0, py + H * 0.03, W, 1.2);
    for (let x = 10; x < W; x += H * 0.04) { b.strokeStyle = 'rgba(206,156,86,.4)'; b.lineWidth = 1; for (let k = -2; k <= 2; k++) { b.beginPath(); b.moveTo(x, py + H * 0.027); b.quadraticCurveTo(x + k * 3, py + H * 0.016, x + k * 4.5, py + H * 0.006); b.stroke(); } }
    /* on pegs: a lyre, a garland, two cups — the things a party hangs up */
    const peg = (x, y) => { b.fillStyle = '#5a3a1c'; b.beginPath(); b.arc(x, y, H * 0.004, 0, TAU); b.fill(); };
    const lyre = (x, y, s2) => { peg(x, y); b.strokeStyle = 'rgba(190,140,80,.75)'; b.lineWidth = s2 * 0.06; b.beginPath(); b.moveTo(x - s2 * 0.35, y + s2 * 1.1); b.bezierCurveTo(x - s2 * 0.7, y + s2 * 0.6, x - s2 * 0.6, y + s2 * 0.1, x - s2 * 0.35, y + s2 * 0.05); b.moveTo(x + s2 * 0.35, y + s2 * 1.1); b.bezierCurveTo(x + s2 * 0.7, y + s2 * 0.6, x + s2 * 0.6, y + s2 * 0.1, x + s2 * 0.35, y + s2 * 0.05); b.moveTo(x - s2 * 0.45, y + s2 * 0.2); b.lineTo(x + s2 * 0.45, y + s2 * 0.2); b.stroke();
      b.fillStyle = 'rgba(120,80,40,.85)'; b.beginPath(); b.ellipse(x, y + s2 * 1.2, s2 * 0.42, s2 * 0.24, 0, 0, TAU); b.fill(); b.lineWidth = 0.7; b.strokeStyle = 'rgba(230,210,170,.5)'; for (let k = -2; k <= 2; k++) { b.beginPath(); b.moveTo(x + k * s2 * 0.07, y + s2 * 0.2); b.lineTo(x + k * s2 * 0.05, y + s2 * 1.15); b.stroke(); } };
    const cup = (x, y, s2) => { peg(x, y); b.fillStyle = '#0d0908'; b.beginPath(); b.ellipse(x, y + s2 * 0.5, s2 * 0.9, s2 * 0.3, 0, 0, Math.PI); b.fill(); b.fillRect(x - s2 * 0.08, y + s2 * 0.5, s2 * 0.16, s2 * 0.4); b.beginPath(); b.ellipse(x, y + s2 * 0.92, s2 * 0.32, s2 * 0.08, 0, 0, TAU); b.fill();
      b.strokeStyle = '#0d0908'; b.lineWidth = s2 * 0.08; for (const sg of [-1, 1]) { b.beginPath(); b.arc(x + sg * s2, y + s2 * 0.5, s2 * 0.16, 0, TAU); b.stroke(); } b.fillStyle = 'rgba(200,110,60,.8)'; b.beginPath(); b.arc(x, y + s2 * 0.62, s2 * 0.14, 0, TAU); b.fill(); };
    const garland = (x0, x1, y) => { peg(x0, y); peg(x1, y); for (let k = 0; k <= 30; k++) { const t = k / 30, x = lerp(x0, x1, t), yy = y + Math.sin(t * Math.PI) * H * 0.05; for (const sg of [-1, 1]) { b.fillStyle = rgba([60 + 30 * rnd(k), 90 + 30 * rnd(k + 3), 40], 0.8); b.beginPath(); b.ellipse(x, yy + sg * 3, 5, 2.2, sg * 0.6 + t, 0, TAU); b.fill(); } if (k % 5 === 2) { b.fillStyle = 'rgba(220,180,90,.7)'; b.beginPath(); b.arc(x, yy, 2.4, 0, TAU); b.fill(); } } };
    lyre(cx - A.w * 0.46, H * 0.16, H * 0.08); cup(cx + A.w * 0.44, H * 0.17, H * 0.034); cup(cx + A.w * 0.36, H * 0.21, H * 0.03); garland(cx - A.w * 0.12, cx + A.w * 0.12, H * 0.2);
    /* the floor: pebble mosaic under lamplight */
    g = b.createLinearGradient(0, fy, 0, H); g.addColorStop(0, '#2a1c14'); g.addColorStop(1, '#0c0806'); b.fillStyle = g; b.fillRect(0, fy, W, H - fy);
    for (let i = 0; i < 1600; i++) { const x = rnd(i * 4) * W, y = fy + rnd(i * 4 + 1) * (H - fy); b.fillStyle = rgba(rnd(i) > 0.7 ? [186, 156, 112] : [92, 72, 56], 0.35); b.beginPath(); b.ellipse(x, y, 1.4 + rnd(i + 3) * 1.8, 0.9 + rnd(i + 5), 0, 0, TAU); b.fill(); }
    /* the wine bowl, a bell krater, on the floor between the couches */
    const kr = Math.min(A.w * 0.085, H * 0.085), kx = cx, ky = fy;
    const krater = { x: kx, y: ky, r: kr };
    const bowl = new Path2D(); bowl.moveTo(kx - kr * 1.1, ky - kr * 2.0); bowl.lineTo(kx + kr * 1.1, ky - kr * 2.0); bowl.bezierCurveTo(kx + kr * 0.98, ky - kr * 1.3, kx + kr * 0.88, ky - kr * 0.82, kx + kr * 0.42, ky - kr * 0.66); bowl.lineTo(kx - kr * 0.42, ky - kr * 0.66); bowl.bezierCurveTo(kx - kr * 0.88, ky - kr * 0.82, kx - kr * 0.98, ky - kr * 1.3, kx - kr * 1.1, ky - kr * 2.0); bowl.closePath();
    b.fillStyle = '#0b0807'; b.beginPath(); b.moveTo(kx - kr * 0.2, ky - kr * 0.7); b.lineTo(kx + kr * 0.2, ky - kr * 0.7); b.lineTo(kx + kr * 0.16, ky - kr * 0.18); b.lineTo(kx + kr * 0.5, ky - kr * 0.06); b.lineTo(kx + kr * 0.5, ky); b.lineTo(kx - kr * 0.5, ky); b.lineTo(kx - kr * 0.5, ky - kr * 0.06); b.lineTo(kx - kr * 0.16, ky - kr * 0.18); b.fill();
    b.fill(bowl);
    b.save(); b.clip(bowl);
    const bandY = ky - kr * 1.72, bandH = kr * 0.88;
    b.fillStyle = 'rgba(200,104,58,.9)'; b.fillRect(kx - kr * 1.2, ky - kr * 1.98, kr * 2.4, kr * 0.06); b.fillRect(kx - kr * 1.2, bandY + bandH + kr * 0.02, kr * 2.4, kr * 0.05);
    for (let x = kx - kr * 1.1; x < kx + kr * 1.1; x += kr * 0.12) { b.fillStyle = 'rgba(200,104,58,.85)'; b.beginPath(); b.moveTo(x, ky - kr * 1.9); b.quadraticCurveTo(x + kr * 0.06, ky - kr * 1.8, x + kr * 0.1, ky - kr * 1.9); b.fill(); }
    /* the band's scene: a reveller with a lyre, another with a cup */
    const fig = (x, y, s2, flip) => { b.save(); b.translate(x, y); b.scale(flip ? -1 : 1, 1); b.fillStyle = 'rgba(204,110,62,.95)'; b.beginPath(); b.arc(0, -s2 * 0.82, s2 * 0.1, 0, TAU); b.fill(); b.beginPath(); b.moveTo(-s2 * 0.1, -s2 * 0.7); b.lineTo(s2 * 0.12, -s2 * 0.7); b.lineTo(s2 * 0.2, 0); b.lineTo(-s2 * 0.22, 0); b.closePath(); b.fill(); b.strokeStyle = 'rgba(204,110,62,.95)'; b.lineWidth = s2 * 0.06; b.lineCap = 'round'; b.beginPath(); b.moveTo(s2 * 0.08, -s2 * 0.62); b.lineTo(s2 * 0.32, -s2 * 0.75); b.stroke(); b.strokeStyle = 'rgba(20,12,8,.8)'; b.lineWidth = 0.8; for (let k = 0; k < 4; k++) { b.beginPath(); b.moveTo(-s2 * 0.06 + k * s2 * 0.05, -s2 * 0.5); b.lineTo(-s2 * 0.14 + k * s2 * 0.1, -s2 * 0.02); b.stroke(); } b.restore(); };
    fig(kx - kr * 0.42, bandY + bandH, bandH * 0.95, false); fig(kx + kr * 0.42, bandY + bandH, bandH * 0.95, true);
    g = b.createLinearGradient(kx - kr, 0, kx + kr, 0); g.addColorStop(0, 'rgba(255,200,140,0)'); g.addColorStop(0.28, 'rgba(255,200,140,.2)'); g.addColorStop(0.42, 'rgba(255,200,140,0)'); b.fillStyle = g; b.fillRect(kx - kr * 1.2, ky - kr * 2.1, kr * 2.4, kr * 1.5);
    b.restore();
    b.strokeStyle = '#0b0807'; b.lineWidth = kr * 0.08; for (const sg of [-1, 1]) { b.beginPath(); b.arc(kx + sg * kr * 0.98, ky - kr * 1.2, kr * 0.14, -Math.PI / 2, Math.PI / 2, sg < 0); b.stroke(); }
    b.fillStyle = 'rgba(80,20,30,.9)'; b.beginPath(); b.ellipse(kx, ky - kr * 2.0, kr * 1.08, kr * 0.12, 0, 0, TAU); b.fill();
    /* the lamps: two stands at the room's edges, one bronze lamp hung over the bowl */
    const lamps = [[A.x + A.w * 0.035, H * 0.44], [A.x + A.w * 0.965, H * 0.44], [cx, H * 0.36]];
    for (const [lx, ly] of lamps.slice(0, 2)) {
      b.strokeStyle = '#3d2a17'; b.lineWidth = Math.max(2, H * 0.005); b.beginPath(); b.moveTo(lx, ly + H * 0.02); b.lineTo(lx, fy - H * 0.005); b.stroke();
      b.fillStyle = '#3d2a17'; for (const sg of [-1, 0, 1]) { b.beginPath(); b.moveTo(lx, fy - H * 0.03); b.lineTo(lx + sg * H * 0.03, fy); b.lineTo(lx + sg * H * 0.03 + 3, fy); b.lineTo(lx + 2, fy - H * 0.03); b.fill(); }
      b.beginPath(); b.ellipse(lx, ly + H * 0.02, H * 0.025, H * 0.006, 0, 0, TAU); b.fill();
      b.fillStyle = '#5a3c1e'; b.beginPath(); b.ellipse(lx, ly + H * 0.008, H * 0.02, H * 0.009, 0, 0, TAU); b.fill();
    }
    { const [lx, ly] = lamps[2]; b.strokeStyle = 'rgba(90,64,34,.9)'; b.lineWidth = 1.2; for (const sg of [-1, 0, 1]) { b.beginPath(); b.moveTo(lx, 0); b.lineTo(lx + sg * H * 0.025, ly); b.stroke(); }
      b.fillStyle = '#5a3c1e'; b.beginPath(); b.ellipse(lx, ly + H * 0.006, H * 0.04, H * 0.01, 0, 0, TAU); b.fill(); for (const sg of [-1, 1]) { b.beginPath(); b.ellipse(lx + sg * H * 0.045, ly + H * 0.004, H * 0.01, H * 0.005, 0, 0, TAU); b.fill(); } }
    b.save(); b.globalCompositeOperation = 'lighter';
    for (const [lx, ly] of lamps) { g = b.createRadialGradient(lx, ly, 0, lx, ly, H * 0.55); g.addColorStop(0, 'rgba(255,150,70,.26)'); g.addColorStop(0.4, 'rgba(200,90,40,.08)'); g.addColorStop(1, 'rgba(200,90,40,0)'); b.fillStyle = g; b.fillRect(0, 0, W, H); }
    b.restore();
    g = f.createLinearGradient(0, H * 0.9, 0, H); g.addColorStop(0, 'rgba(6,4,4,0)'); g.addColorStop(1, 'rgba(6,4,4,.8)'); f.fillStyle = g; f.fillRect(0, H * 0.9, W, H * 0.1);
    const flames = [[lamps[0][0] + H * 0.012, lamps[0][1]], [lamps[1][0] + H * 0.012, lamps[1][1]], [lamps[2][0] - H * 0.045, lamps[2][1]], [lamps[2][0] + H * 0.045, lamps[2][1]]];
    return {
      bg, fg, fy, lamps, krater,
      tint: {},
      /* a couch: turned legs, a raised headrest at the head end, a thick
         mattress under a striped cover with a fringe, a low table before it */
      couch(x, hx, top, w, facing, al) {
        if (al < 0.01) return;
        x.save(); x.globalAlpha = al;
        const x0 = facing > 0 ? hx - w * 0.92 : hx - w * 0.08, x1 = x0 + w, h = H * 0.055, head = facing > 0 ? x1 : x0;
        /* frame and legs */
        x.fillStyle = '#24160c'; x.fillRect(x0, top + h, w, h * 0.4);
        x.strokeStyle = 'rgba(180,120,60,.45)'; x.lineWidth = 1; x.beginPath(); x.moveTo(x0, top + h * 1.2); x.lineTo(x1, top + h * 1.2); x.stroke();
        for (const lx of [x0 + w * 0.03, x1 - w * 0.03]) { const lw = Math.max(5, w * 0.018); x.fillStyle = '#1c1109'; x.fillRect(lx - lw / 2, top + h * 1.4, lw, fy - top - h * 1.4);
          for (const k of [0.15, 0.4, 0.7, 0.92]) { x.fillStyle = k === 0.4 ? '#6a4520' : '#2c1b0d'; x.beginPath(); x.ellipse(lx, top + h * 1.4 + (fy - top - h * 1.4) * k, lw * 1.1, h * 0.12, 0, 0, TAU); x.fill(); } }
        /* the headrest, rising at the head end with a bronze boss */
        x.fillStyle = '#2e1c0e'; x.beginPath(); x.moveTo(head, top + h); x.quadraticCurveTo(head - facing * w * 0.02, top - h * 1.1, head - facing * w * 0.1, top - h * 0.9); x.lineTo(head - facing * w * 0.12, top + h * 0.2); x.closePath(); x.fill();
        x.fillStyle = '#a07436'; x.beginPath(); x.arc(head - facing * w * 0.04, top - h * 0.3, h * 0.16, 0, TAU); x.fill();
        /* mattress and cover */
        let gg = x.createLinearGradient(0, top, 0, top + h); gg.addColorStop(0, '#7a3a26'); gg.addColorStop(1, '#3a1810'); x.fillStyle = gg;
        x.beginPath(); x.moveTo(x0, top + h); x.quadraticCurveTo(x0 + w * 0.01, top, x0 + w * 0.05, top); x.lineTo(x1 - w * 0.05, top); x.quadraticCurveTo(x1 - w * 0.01, top, x1, top + h); x.fill();
        x.strokeStyle = 'rgba(230,180,110,.5)'; x.lineWidth = 1.4; for (const k of [0.3, 0.55]) { x.beginPath(); x.moveTo(x0 + 3, top + h * k); x.lineTo(x1 - 3, top + h * k); x.stroke(); }
        x.strokeStyle = 'rgba(30,14,8,.6)'; x.lineWidth = 2; x.beginPath(); x.moveTo(x0 + 3, top + h * 0.75); x.lineTo(x1 - 3, top + h * 0.75); x.stroke();
        x.strokeStyle = 'rgba(200,150,90,.55)'; x.lineWidth = 1; for (let k = x0 + 4; k < x1 - 4; k += 4) { x.beginPath(); x.moveTo(k, top + h); x.lineTo(k + 1, top + h * 1.22); x.stroke(); }
        /* the low table toward the bowl, a cup and fruit on it */
        const tx2 = head + facing * w * 0.06, tw2 = w * 0.16, ty2 = top + h * 2.4;
        x.fillStyle = '#2a1a0e'; x.fillRect(tx2 - tw2 / 2, ty2, tw2, h * 0.18); for (const sg of [-1, 1]) x.fillRect(tx2 + sg * tw2 * 0.4 - 2, ty2, 4, fy - ty2);
        x.fillStyle = '#0d0908'; x.beginPath(); x.ellipse(tx2 - tw2 * 0.18, ty2 - h * 0.12, tw2 * 0.22, h * 0.1, 0, 0, Math.PI); x.fill();
        x.fillStyle = 'rgba(170,60,50,.9)'; x.beginPath(); x.arc(tx2 + tw2 * 0.22, ty2 - h * 0.12, h * 0.11, 0, TAU); x.fill(); x.fillStyle = 'rgba(120,140,60,.9)'; x.beginPath(); x.arc(tx2 + tw2 * 0.34, ty2 - h * 0.1, h * 0.09, 0, TAU); x.fill();
        x.restore();
      },
      draw(x, t, al) {
        if (al < 0.01) return;
        flames.forEach(([lx, ly], i) => {
          const fl = 0.8 + 0.2 * Math.sin(t * 11 + i * 3) * Math.sin(t * 6.1 + i);
          x.save(); x.globalCompositeOperation = 'lighter';
          let gg = x.createRadialGradient(lx, ly - H * 0.01, 0, lx, ly - H * 0.01, H * 0.08 * fl); gg.addColorStop(0, rgba([255, 210, 140], 0.6 * al)); gg.addColorStop(1, rgba([255, 120, 40], 0)); x.fillStyle = gg; x.fillRect(lx - H * 0.1, ly - H * 0.11, H * 0.2, H * 0.2);
          x.fillStyle = rgba([255, 238, 196], 0.95 * al); x.beginPath(); x.moveTo(lx - H * 0.004, ly + H * 0.002); x.quadraticCurveTo(lx - H * 0.006, ly - H * 0.012 * fl, lx + Math.sin(t * 9 + i) * 1.5, ly - H * 0.03 * fl); x.quadraticCurveTo(lx + H * 0.006, ly - H * 0.01, lx + H * 0.004, ly + H * 0.002); x.fill();
          x.restore();
          x.save();
          for (let k = 0; k < 14; k++) { const u2 = ((t * 0.08 + k / 14 + i * 0.3) % 1), sx = lx + Math.sin(u2 * 7 + t * 0.6 + k) * H * 0.02 * u2, sy = ly - H * 0.03 - u2 * H * 0.3, r = H * (0.006 + 0.028 * u2);
            const gg2 = x.createRadialGradient(sx, sy, 0, sx, sy, r); gg2.addColorStop(0, rgba(k % 3 ? [150, 140, 130] : [230, 190, 120], 0.1 * (1 - u2) * al)); gg2.addColorStop(1, rgba([150, 140, 130], 0)); x.fillStyle = gg2; x.fillRect(sx - r, sy - r, r * 2, r * 2); }
          x.restore();
        });
        x.save(); x.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 18; i++) { const u2 = (t * 0.05 + rnd(i)) % 1, L = flames[i % flames.length], ex = L[0] + (rnd(i + 3) - 0.5) * H * 0.2 + Math.sin(t + i) * 8, ey = L[1] - u2 * H * 0.35; x.fillStyle = rgba([255, 180, 90], 0.7 * (1 - u2) * al); x.fillRect(ex, ey, 1.6, 1.6); }
        x.restore();
      },
    };
  }

  /* ------------------------------------------------------------ heaven */
  function heaven(W, H, dpr, A) {
    const [bg, b] = mk(W, H, dpr), [fg, f] = mk(W, H, dpr);
    const cx = A.x + A.w * 0.5, rimY = (u) => H * 0.5 - Math.sin(u * Math.PI) * H * 0.2, rimX = (u) => A.x + u * A.w * 1.02 - A.w * 0.01;
    /* below the rim, the heavens; beyond it, the place beyond heaven, all light */
    let g = b.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#fff8e6'); g.addColorStop(0.3, '#f2dfb2'); g.addColorStop(0.42, '#c6a86e'); g.addColorStop(0.5, '#1a1630'); g.addColorStop(1, '#070611');
    b.fillStyle = g; b.fillRect(0, 0, W, H);
    b.save(); b.beginPath(); b.moveTo(0, 0); b.lineTo(W, 0); b.lineTo(W, rimY(1)); for (let i = 60; i >= 0; i--) b.lineTo(rimX(i / 60), rimY(i / 60)); b.lineTo(0, rimY(0)); b.closePath(); b.clip();
    g = b.createRadialGradient(cx, H * 0.06, 0, cx, H * 0.06, H * 0.7); g.addColorStop(0, 'rgba(255,255,250,1)'); g.addColorStop(0.5, 'rgba(255,240,200,.6)'); g.addColorStop(1, 'rgba(230,200,140,.2)'); b.fillStyle = g; b.fillRect(0, 0, W, H);
    b.restore();
    b.save(); b.beginPath(); for (let i = 0; i <= 60; i++) b.lineTo(rimX(i / 60), rimY(i / 60)); b.lineTo(W, H); b.lineTo(0, H); b.closePath(); b.clip();
    g = b.createLinearGradient(0, H * 0.3, 0, H); g.addColorStop(0, '#2a2348'); g.addColorStop(0.4, '#120f24'); g.addColorStop(1, '#06050c'); b.fillStyle = g; b.fillRect(0, 0, W, H);
    for (let i = 0; i < 420; i++) { b.fillStyle = rgba([239, 232, 216], 0.1 + 0.5 * rnd(i)); b.beginPath(); b.arc(rnd(i * 3) * W, H * 0.3 + rnd(i * 3 + 1) * H * 0.7, 0.4 + rnd(i + 7) * 1, 0, TAU); b.fill(); }
    b.restore();
    /* a little shade at the top, where the caption sits */
    g = b.createLinearGradient(0, 0, 0, H * 0.16); g.addColorStop(0, 'rgba(40,28,14,.7)'); g.addColorStop(1, 'rgba(40,28,14,0)'); b.fillStyle = g; b.fillRect(0, 0, W, H * 0.16);
    /* the rim itself, a band of gold */
    b.save(); b.globalCompositeOperation = 'lighter';
    for (const [w, a] of [[18, 0.08], [6, 0.25], [1.6, 0.9]]) { b.strokeStyle = rgba([255, 226, 160], a); b.lineWidth = w; b.beginPath(); for (let i = 0; i <= 80; i++) b.lineTo(rimX(i / 80), rimY(i / 80)); b.stroke(); }
    b.restore();
    /* the hearth far below, where Hestia stays */
    const hx = cx, hy = H * 0.86;
    g = b.createRadialGradient(hx, hy, 0, hx, hy, H * 0.16); g.addColorStop(0, 'rgba(255,170,90,.5)'); g.addColorStop(1, 'rgba(255,120,60,0)'); b.fillStyle = g; b.fillRect(hx - H * 0.2, hy - H * 0.2, H * 0.4, H * 0.4);
    b.fillStyle = '#2a1a12'; b.fillRect(hx - H * 0.05, hy + H * 0.012, H * 0.1, H * 0.014);
    const GODS = [[150, 186, 255, 'Zeus'], [88, 206, 182, 'Hera'], [255, 214, 110, 'Apollo'], [240, 128, 150, 'Aphrodite'], [236, 86, 62, 'Ares'], [204, 216, 236, 'Artemis'], [176, 116, 226, 'Dionysus'], [242, 197, 107, 'Athena'], [216, 222, 255, 'Hermes'], [120, 170, 220, 'Poseidon'], [255, 150, 80, 'Hephaestus']];
    return {
      bg, fg, rimX, rimY,
      tint: {},
      draw(x, t, al) {
        if (al < 0.01) return;
        x.save(); x.globalCompositeOperation = 'lighter';
        /* the eleven companies along the rim, Zeus first in his winged car, souls behind each */
        for (let i = 0; i < GODS.length; i++) {
          const u = ((t * 0.018 + (GODS.length - 1 - i) * 0.08) % 1.1) - 0.05; if (u < 0 || u > 1) continue;
          const px = rimX(u), py = rimY(u) + H * 0.045, c = GODS[i], r = H * (i ? 0.016 : 0.026), w = Math.max(0.25, Math.sin(clamp(u) * Math.PI));
          let gg = x.createRadialGradient(px, py, 0, px, py, r * 5); gg.addColorStop(0, rgba(c, 0.9 * al * w)); gg.addColorStop(0.3, rgba(c, 0.3 * al * w)); gg.addColorStop(1, rgba(c, 0)); x.fillStyle = gg; x.fillRect(px - r * 5, py - r * 5, r * 10, r * 10);
          x.fillStyle = rgba([255, 255, 255], al * w); x.beginPath(); x.arc(px, py, r * 0.6, 0, TAU); x.fill();
          if (!i) { x.strokeStyle = rgba(c, 0.8 * al * w); x.lineWidth = 1.2; for (const sg of [-1, 1]) for (let k = 0; k < 5; k++) { x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px - H * 0.02, py + sg * H * (0.01 + k * 0.006), px - H * (0.05 + k * 0.008), py + sg * H * (0.02 + k * 0.01)); x.stroke(); } }
          for (let k = 1; k <= 4; k++) { const uu = u - k * 0.012; if (uu < 0) break; x.fillStyle = rgba([255, 244, 220], 0.6 * al * w * (1 - k / 5)); x.beginPath(); x.arc(rimX(uu), rimY(uu) + H * 0.05 + Math.sin(t * 3 + k + i) * 2, 1.8, 0, TAU); x.fill(); }
          if (!i || i === 3) { x.save(); x.globalCompositeOperation = 'source-over'; x.font = "500 11px 'Entheos Mono',ui-monospace,monospace"; x.textAlign = 'center'; x.fillStyle = rgba([239, 232, 216], 0.8 * al * w); x.fillText(c[3], px, py + r * 4 + 12); x.restore(); }
        }
        const fl = 0.8 + 0.2 * Math.sin(t * 7); let gg = x.createRadialGradient(hx, hy, 0, hx, hy, H * 0.05 * fl); gg.addColorStop(0, rgba([255, 220, 150], 0.8 * al)); gg.addColorStop(1, rgba([255, 140, 60], 0)); x.fillStyle = gg; x.fillRect(hx - H * 0.06, hy - H * 0.06, H * 0.12, H * 0.12);
        x.restore();
        x.save(); x.globalAlpha = al; x.font = "500 11px 'Entheos Mono',ui-monospace,monospace"; x.textAlign = 'center';
        x.fillStyle = 'rgba(239,232,216,.75)'; x.fillText('Hestia stays home', hx, hy + H * 0.05);
        x.fillStyle = 'rgba(60,44,24,.75)'; x.fillText('ὑπερουράνιος τόπος · the place beyond heaven', cx, H * 0.24);
        x.restore();
      },
    };
  }

  /* ------------------------------------------------------------ now */
  function now(W, H, dpr, A) {
    const [bg, b] = mk(W, H, dpr), [fg, f] = mk(W, H, dpr);
    let g = b.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#05060c'); g.addColorStop(0.7, '#0d1020'); g.addColorStop(1, '#070810'); b.fillStyle = g; b.fillRect(0, 0, W, H);
    /* a city at night through a window: towers, lit windows, the glow over it */
    const base = H * 0.88;
    g = b.createLinearGradient(0, H * 0.5, 0, base); g.addColorStop(0, 'rgba(60,70,120,0)'); g.addColorStop(1, 'rgba(70,80,140,.25)'); b.fillStyle = g; b.fillRect(0, H * 0.5, W, base - H * 0.5);
    let x0 = 0, i = 0;
    while (x0 < W) { const w = H * (0.03 + 0.05 * rnd(i)), h = H * (0.08 + 0.3 * rnd(i + 9)) * (0.6 + 0.4 * Math.sin(x0 / W * Math.PI)); b.fillStyle = '#0a0b14'; b.fillRect(x0, base - h, w, h);
      for (let yy = base - h + 6; yy < base - 4; yy += 7) for (let xx = x0 + 3; xx < x0 + w - 3; xx += 6) if (rnd(xx * 3 + yy) < 0.28) { b.fillStyle = rgba(rnd(xx + yy) < 0.7 ? [255, 214, 150] : [180, 200, 255], 0.35 + 0.4 * rnd(xx)); b.fillRect(xx, yy, 2.4, 3); }
      x0 += w + H * 0.004; i++; }
    b.fillStyle = '#05060a'; b.fillRect(0, base, W, H - base);
    /* the window frame */
    b.strokeStyle = 'rgba(120,120,150,.18)'; b.lineWidth = Math.max(2, H * 0.006); b.strokeRect(A.x + A.w * 0.04, H * 0.06, A.w * 0.92, base - H * 0.06); b.beginPath(); b.moveTo(A.x + A.w * 0.5, H * 0.06); b.lineTo(A.x + A.w * 0.5, base); b.stroke();
    return { bg, fg, tint: {}, draw() {} };
  }

  const dusk = (W, H, dpr, A) => tree(W, H, dpr, A, 'dusk');
  return { night, tree, party, heaven, now, dusk };
})();
