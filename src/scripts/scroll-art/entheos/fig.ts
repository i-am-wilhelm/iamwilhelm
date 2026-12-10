// @ts-nocheck
/* ==========================================================================
   Letter figures. A figure is a stack of parts (head, neck, torso, arm,
   cloak, hair…), each a signed distance shape in the figure's own units.
   Each part is engraved with lines of Greek: round the head they follow its
   contours, across the body they wrap it like an engraver's cross-contours,
   in the cloak they hang in folds, in the hair they curl and sweep. Letters
   are larger and brighter where the light falls on the inflated form.
   Parts are laid back to front and each clears its own footprint, so every
   overlap is a clean edge. Features (eye, brow, lips, ear, fingers,
   collarbone) are fine strokes on top.

   layout() does the geometry once per pose and size; paint() writes any
   text into it, so a card can rewrite the body in its own Greek cheaply.
   The sheet is white on transparent; the stage tints it with light.
   ========================================================================== */
export const FIG = (() => {
  const TAU = Math.PI * 2;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

  /* ---------- distance primitives (figure units) ---------- */
  function sdPoly(px, py, P) {
    let d = Infinity, s = 1;
    for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
      const ax = P[j][0], ay = P[j][1], ex = P[i][0] - ax, ey = P[i][1] - ay, wx = px - ax, wy = py - ay;
      const t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1));
      const qx = wx - ex * t, qy = wy - ey * t, dd = qx * qx + qy * qy;
      if (dd < d) d = dd;
      const c1 = py >= ay, c2 = py < P[i][1], c3 = ex * wy > ey * wx;
      if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
    }
    return s * Math.sqrt(d);
  }
  const sdCircle = (px, py, cx, cy, r) => Math.hypot(px - cx, py - cy) - r;
  function sdEllipse(px, py, cx, cy, rx, ry, rot = 0) {
    const c = Math.cos(-rot), s = Math.sin(-rot), x = (px - cx) * c - (py - cy) * s, y = (px - cx) * s + (py - cy) * c;
    return (Math.hypot(x / rx, y / ry) - 1) * Math.min(rx, ry);
  }
  function sdCapsule(px, py, ax, ay, bx, by, ra, rb = ra) {
    const ex = bx - ax, ey = by - ay, wx = px - ax, wy = py - ay;
    const t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1));
    return Math.hypot(wx - ex * t, wy - ey * t) - (ra + (rb - ra) * t);
  }
  const smin = (a, b, k) => { const h = clamp(0.5 + 0.5 * (b - a) / k); return b + (a - b) * h - k * h * (1 - h); };

  function spline(P, n = 8, closed = true) {
    const out = [], L = P.length, g = (i) => P[closed ? (i + L) % L : Math.max(0, Math.min(L - 1, i))];
    for (let i = 0; i < (closed ? L : L - 1); i++) {
      const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
      for (let k = 0; k < n; k++) {
        const t = k / n, t2 = t * t, t3 = t2 * t, f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
        out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
      }
    }
    if (!closed) out.push(P[L - 1]);
    return out;
  }

  /* ---------- marching squares ---------- */
  function iso(F, w, h, level) {
    const segs = [], v = (i, j) => F[j * w + i] - level, e = (a, b) => a / (a - b);
    for (let j = 0; j < h - 1; j++) for (let i = 0; i < w - 1; i++) {
      const a = v(i, j), b = v(i + 1, j), c = v(i + 1, j + 1), d = v(i, j + 1);
      const k = (a < 0 ? 8 : 0) | (b < 0 ? 4 : 0) | (c < 0 ? 2 : 0) | (d < 0 ? 1 : 0);
      if (k === 0 || k === 15) continue;
      const T = [i + e(a, b), j], R = [i + 1, j + e(b, c)], B = [i + e(d, c), j + 1], Lf = [i, j + e(a, d)], add = (p, q) => segs.push([p, q]);
      switch (k) { case 1: case 14: add(Lf, B); break; case 2: case 13: add(B, R); break; case 3: case 12: add(Lf, R); break; case 4: case 11: add(T, R); break;
        case 6: case 9: add(T, B); break; case 7: case 8: add(Lf, T); break; case 5: add(Lf, T); add(B, R); break; case 10: add(T, R); add(Lf, B); break; }
    }
    const key = (p) => Math.round(p[0] * 64) + ',' + Math.round(p[1] * 64), ends = new Map();
    segs.forEach((s, idx) => { for (const q of s) { const kk = key(q); (ends.get(kk) || ends.set(kk, []).get(kk)).push(idx); } });
    const used = new Uint8Array(segs.length), lines = [];
    for (let s0 = 0; s0 < segs.length; s0++) {
      if (used[s0]) continue; used[s0] = 1;
      const line = [segs[s0][0], segs[s0][1]];
      for (const dir of [1, 0]) for (;;) {
        const tip = dir ? line[line.length - 1] : line[0], cand = (ends.get(key(tip)) || []).find((q) => !used[q]);
        if (cand == null) break; used[cand] = 1;
        const s = segs[cand], nxt = key(s[0]) === key(tip) ? s[1] : s[0]; dir ? line.push(nxt) : line.unshift(nxt);
      }
      if (line.length > 3) lines.push(line);
    }
    return lines;
  }

  /* ======================================================================
     Anatomy, profile facing right. Units: crown y=0, chin y≈0.62 (one
     head); the frame is cut at the waist, about three heads down.
     ====================================================================== */
  const LOVER = 'lover', BELOVED = 'beloved';

  function head(kind) {
    const b = kind === BELOVED, o = b ? -0.012 : 0;
    const face = [[0.58, 0.04], [0.665, 0.1], [0.71 + o, 0.18], [0.728 + o, 0.252], [0.724 + o, 0.284], [0.787 + o, 0.398], [0.784 + o, 0.424], [0.754 + o, 0.436], [0.758 + o, 0.458], [0.746 + o, 0.474], [0.755 + o, 0.494], [0.731 + o, 0.522], [0.742 + o, 0.556], [0.722 + o, 0.598], [0.66, 0.622], [0.57, 0.624], [0.49, 0.585], [0.41, 0.48], [0.41, 0.2]];
    const F = spline(face, 4);
    return [
      { id: 'head', z: 6, R: 0.22, hatch: 'contour', sd: (x, y) => smin(sdEllipse(x, y, 0.46, 0.29, 0.265, 0.29, -0.18), sdPoly(x, y, F), 0.04) },
      { id: 'ear', z: 7, R: 0.035, hatch: 'contour', sd: (x, y) => sdEllipse(x, y, 0.468, 0.372, 0.046, 0.074, 0.22) },
    ];
  }

  function hair(kind) {
    if (kind === BELOVED) {
      /* drawn up from the brow and the nape into a knot at the back */
      const cap = spline([[0.67, 0.1], [0.58, 0.01], [0.44, -0.015], [0.31, 0.02], [0.22, 0.12], [0.185, 0.26], [0.22, 0.41], [0.31, 0.5], [0.4, 0.52], [0.44, 0.46], [0.45, 0.38], [0.5, 0.29], [0.58, 0.225], [0.66, 0.19], [0.715, 0.175]], 4);
      const knot = [0.19, 0.2, 0.115];
      const line = [[0.715, 0.175], [0.66, 0.19], [0.58, 0.225], [0.5, 0.29], [0.45, 0.38], [0.44, 0.46], [0.4, 0.52], [0.31, 0.5]];
      return [{ id: 'hair', z: 8, R: 0.12, hatch: 'waves', knotOnly: 1, knot, hairline: line, ribbon: 'ΚΑΛΟΣ',
        sd: (x, y) => smin(sdPoly(x, y, cap), sdCircle(x, y, knot[0], knot[1], knot[2]), 0.05) }];
    }
    const cap = spline([[0.7, 0.13], [0.62, 0.02], [0.47, -0.025], [0.33, 0.01], [0.23, 0.1], [0.18, 0.25], [0.2, 0.41], [0.28, 0.51], [0.38, 0.545], [0.44, 0.49], [0.45, 0.4], [0.49, 0.31], [0.56, 0.24], [0.64, 0.2], [0.72, 0.175]], 4);
    const snails = [];
    for (let i = 0; i < 8; i++) { const t = i / 7; snails.push([0.715 - t * 0.2 - t * t * 0.02, 0.165 + t * 0.09 + t * t * 0.07, 0.028 - t * 0.004]); }
    return [{ id: 'hair', z: 8, R: 0.11, hatch: 'waves', snails, fillet: 'ΕΝΘΕΟΣ',
      sd: (x, y) => { let d = sdPoly(x, y, cap); for (const c of snails) d = smin(d, sdCircle(x, y, c[0], c[1], c[2]), 0.012); return d; } }];
  }

  /* elbow, wrist, fingertips for each gesture (standing frame) */
  const GEST = {
    down: [[0.405, 1.45], [0.47, 1.86], [0.5, 1.98]],
    heart: [[0.405, 1.45], [0.6, 1.19], [0.735, 1.08]],
    reach: [[0.57, 1.32], [0.88, 1.16], [0.99, 1.12]],
    knee: [[0.43, 1.42], [0.76, 1.5], [0.88, 1.6]],
    cup: [[0.47, 1.4], [0.74, 1.3], [0.85, 1.26]],
  };
  /* gesture: down | heart | reach | knee | cup */
  function body(kind, gesture = 'down') {
    const b = kind === BELOVED;
    /* neck and trunk are one form: the long S of the back, the chest, the waist */
    const trunk = spline(b
      ? [[0.4, 0.44], [0.6, 0.57], [0.622, 0.69], [0.64, 0.79], [0.71, 0.86], [0.75, 0.95], [0.758, 1.05], [0.73, 1.16], [0.695, 1.3], [0.682, 1.45], [0.698, 1.62], [0.71, 1.98], [0.21, 1.98], [0.2, 1.72], [0.205, 1.48], [0.175, 1.24], [0.17, 1.02], [0.21, 0.85], [0.27, 0.73], [0.34, 0.61]]
      : [[0.4, 0.44], [0.6, 0.57], [0.622, 0.69], [0.64, 0.79], [0.715, 0.862], [0.76, 0.955], [0.768, 1.05], [0.745, 1.13], [0.712, 1.22], [0.695, 1.34], [0.688, 1.47], [0.703, 1.63], [0.718, 1.98], [0.21, 1.98], [0.198, 1.72], [0.207, 1.48], [0.172, 1.24], [0.166, 1.02], [0.205, 0.85], [0.265, 0.73], [0.335, 0.61]], 5);
    const sh = [0.425, 0.86], [el, wr, tip] = GEST[gesture] || GEST.down;
    const parts = [
      { id: 'trunk', z: 1, R: 0.3, hatch: b ? 'pleats' : 'cross', axis: b ? Math.PI / 2 + 0.03 : Math.PI / 2 - 0.05,
        bumps: b ? [[0.66, 1.02, 0.09, 0.35], [0.36, 0.7, 0.09, 0.5]] : [[0.66, 1.0, 0.1, 0.4], [0.62, 1.36, 0.06, 0.18], [0.62, 1.52, 0.06, 0.15], [0.36, 0.7, 0.1, 0.6], [0.52, 0.64, 0.06, 0.3]],
        sd: (x, y) => sdPoly(x, y, trunk) },
      { id: 'arm', z: 10, R: 0.1, hatch: b ? 'pleats' : 'cross', axis: Math.atan2(el[1] - sh[1], el[0] - sh[0]) + (b ? 0 : 0),
        bumps: [[sh[0] + 0.01, sh[1] + 0.07, 0.07, 0.45], [sh[0] + 0.02, sh[1] + 0.3, 0.06, 0.3]],
        sd: (x, y) => smin(smin(sdCapsule(x, y, sh[0], sh[1] + 0.07, sh[0] + (el[0] - sh[0]) * 0.55, sh[1] + 0.07 + (el[1] - sh[1] - 0.07) * 0.55, 0.098, 0.072), sdCapsule(x, y, sh[0] + (el[0] - sh[0]) * 0.5, sh[1] + 0.07 + (el[1] - sh[1] - 0.07) * 0.5, el[0], el[1], 0.074, 0.052), 0.04), sdEllipse(x, y, sh[0] - 0.005, sh[1] + 0.05, 0.11, 0.095, 0.5), 0.07) },
      { id: 'farm', z: 11, R: 0.06, hatch: 'cross', axis: Math.atan2(wr[1] - el[1], wr[0] - el[0]),
        bumps: [[el[0] + (wr[0] - el[0]) * 0.3, el[1] + (wr[1] - el[1]) * 0.3, 0.05, 0.4]],
        sd: (x, y) => smin(sdCapsule(x, y, el[0], el[1], el[0] + (wr[0] - el[0]) * 0.45, el[1] + (wr[1] - el[1]) * 0.45, 0.056, 0.05), sdCapsule(x, y, el[0] + (wr[0] - el[0]) * 0.4, el[1] + (wr[1] - el[1]) * 0.4, wr[0], wr[1], 0.048, 0.034), 0.03) },
      { id: 'hand', z: 12, R: 0.035, hatch: 'cross', axis: Math.atan2(tip[1] - wr[1], tip[0] - wr[0]), wr, tip, sd: (x, y) => handSD(x, y, wr, tip) },
    ];
    if (b) parts.push({ id: 'cloak', z: 3, R: 0.15, hatch: 'folds', ridge: [0.07, 0.5], sd: (x, y) => sdPoly(x, y, spline([[0.33, 0.72], [0.22, 0.76], [0.12, 0.92], [0.08, 1.25], [0.085, 1.98], [0.8, 1.98], [0.79, 1.7], [0.62, 1.58], [0.42, 1.47], [0.27, 1.3], [0.21, 1.02], [0.25, 0.83]], 4)),
      guides: [{ pts: [[0.3, 0.74], [0.17, 0.98], [0.1, 1.4], [0.09, 1.99]] }, { pts: [[0.13, 1.3], [0.34, 1.5], [0.58, 1.64], [0.84, 1.76]] }] });
    else parts.push(
      { id: 'cloak', z: 3, R: 0.15, hatch: 'folds', ridge: [0.075, 0.5], sd: (x, y) => sdPoly(x, y, spline([[0.3, 0.75], [0.2, 0.8], [0.11, 0.97], [0.075, 1.3], [0.08, 1.98], [0.8, 1.98], [0.79, 1.76], [0.6, 1.7], [0.4, 1.65], [0.25, 1.5], [0.185, 1.18], [0.22, 0.9]], 4)),
        guides: [{ pts: [[0.29, 0.77], [0.16, 1.0], [0.09, 1.4], [0.085, 1.99]] }, { pts: [[0.15, 1.72], [0.4, 1.8], [0.6, 1.85], [0.84, 1.9]] }] },
      { id: 'roll', z: 4, R: 0.05, hatch: 'cross', axis: -0.25 + Math.PI / 2, sd: (x, y) => sdCapsule(x, y, 0.2, 1.6, 0.79, 1.72, 0.045, 0.04) });
    if (b) parts.push({ id: 'pin', z: 13, R: 0.02, hatch: 'contour', sd: (x, y) => sdCircle(x, y, 0.5, 0.83, 0.022) });
    return parts;
  }
  function handSD(x, y, wr, tip) {
    /* a hand laid flat: palm, the four fingers together, the thumb along */
    const dx = tip[0] - wr[0], dy = tip[1] - wr[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
    const palm = sdCapsule(x, y, wr[0] + ux * 0.02, wr[1] + uy * 0.02, wr[0] + ux * L * 0.55, wr[1] + uy * L * 0.55, 0.042, 0.046);
    const fing = sdCapsule(x, y, wr[0] + ux * L * 0.55, wr[1] + uy * L * 0.55, tip[0] - ux * 0.012, tip[1] - uy * 0.012, 0.04, 0.022);
    const thumb = sdCapsule(x, y, wr[0] + ux * L * 0.15 + nx * 0.035, wr[1] + uy * L * 0.15 + ny * 0.035, wr[0] + ux * L * 0.62 + nx * 0.05, wr[1] + uy * L * 0.62 + ny * 0.05, 0.017, 0.012);
    return smin(smin(palm, fing, 0.02), thumb, 0.012);
  }
  function handLines(wr, tip) {
    const dx = tip[0] - wr[0], dy = tip[1] - wr[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux, out = [];
    for (const off of [-0.012, 0.008, 0.026]) out.push([[wr[0] + ux * L * 0.62 + nx * off * 1.5, wr[1] + uy * L * 0.62 + ny * off * 1.5], [tip[0] - ux * 0.02 + nx * off * 0.6, tip[1] - uy * 0.02 + ny * off * 0.6]]);
    out.push([[wr[0] + ux * L * 0.5 + nx * 0.035, wr[1] + uy * L * 0.5 + ny * 0.035], [wr[0] + ux * L * 0.62 - nx * 0.02, wr[1] + uy * L * 0.62 - ny * 0.02]]);
    return out;
  }

  /* ---------- poses: the upper body turns about the hip as one piece ---------- */
  const POSES = {
    stand: { th: 0, to: [0.45, 1.8], U: { x0: 0.04, y0: -0.07, x1: 1.08, y1: 1.86 }, fade: true },
    seat: { th: -0.07, to: [0.4, 1.98], U: { x0: 0.02, y0: 0.02, x1: 1.34, y1: 2.32 }, ground: 2.27 },
    recline: { th: -0.24, to: [0.3, 1.86], U: { x0: -0.8, y0: -0.04, x1: 1.12, y1: 2.16 }, ground: 2.1, fadeL: 0.5 },
  };
  function xform(pose) {
    const P = POSES[pose] || POSES.stand, c = Math.cos(P.th), s2 = Math.sin(P.th), pv = [0.45, 1.8];
    const f = ([u, v]) => { const x = u - pv[0], y = v - pv[1]; return [P.to[0] + x * c - y * s2, P.to[1] + x * s2 + y * c]; };
    const inv = (u, v) => { const x = u - P.to[0], y = v - P.to[1]; return [pv[0] + x * c + y * s2, pv[1] - x * s2 + y * c]; };
    return { f, inv, th: P.th, P };
  }
  function moved(part, X) {
    if (!X.th && X.P.to[0] === 0.45 && X.P.to[1] === 1.8) return part;
    const sd0 = part.sd, q = { ...part, sd: (x, y) => { const [u, v] = X.inv(x, y); return sd0(u, v); } };
    if (part.axis != null) q.axis = part.axis + X.th;
    if (part.bumps) q.bumps = part.bumps.map(([u, v, r, a]) => [...X.f([u, v]), r, a]);
    if (part.guides) q.guides = part.guides.map((gd) => ({ ...gd, pts: gd.pts.map(X.f) }));
    if (part.knot) q.knot = [...X.f(part.knot), part.knot[2]];
    if (part.snails) q.snails = part.snails.map((c) => [...X.f(c), c[2]]);
    q.X = X;
    return q;
  }
  /* what the legs wear: the himation pulled over them */
  function lower(kind, pose) {
    if (pose === 'seat') {
      const drape = spline([[0.24, 1.82], [0.16, 2.0], [0.14, 2.2], [0.26, 2.27], [0.7, 2.27], [1.18, 2.27], [1.2, 2.12], [1.1, 1.96], [1.04, 1.74], [0.98, 1.6], [0.86, 1.6], [0.7, 1.7], [0.55, 1.76]], 5);
      return [
        { id: 'legs', z: 5, R: 0.2, hatch: 'folds', ridge: [0.07, 0.5], sd: (x, y) => sdPoly(x, y, drape),
          guides: [{ pts: [[0.3, 1.76], [0.62, 1.68], [0.95, 1.62], [1.08, 1.9], [1.16, 2.25]] }, { pts: [[0.16, 2.24], [0.6, 2.25], [1.18, 2.26]] }] },
      ];
    }
    if (pose === 'recline') {
      const drape = spline([[0.52, 1.66], [0.7, 1.84], [0.74, 2.1], [0.2, 2.1], [-0.4, 2.1], [-1.05, 2.1], [-1.2, 2.03], [-1.12, 1.96], [-0.8, 1.94], [-0.42, 1.9], [-0.1, 1.84], [0.22, 1.72]], 5);
      return [
        { id: 'cushion', z: 0, R: 0.12, hatch: 'contour', sd: (x, y) => sdEllipse(x, y, 0.02, 1.62, 0.26, 0.17, -0.35) },
        { id: 'legs', z: 5, R: 0.18, hatch: 'folds', ridge: [0.08, 0.5], sd: (x, y) => sdPoly(x, y, drape),
          guides: [{ pts: [[0.62, 1.76], [0.2, 1.8], [-0.4, 1.9], [-1.1, 1.99]] }, { pts: [[0.62, 2.02], [0.0, 2.05], [-1.1, 2.07]] }] },
      ];
    }
    return [];
  }

  function features(kind, gesture) {
    const bel = kind === BELOVED, o = bel ? -0.012 : 0, f = [];
    const S = (P, w, a, n = 5) => f.push({ w, a, pts: spline(P, n, false) });
    S([[0.646 + o, 0.31], [0.673 + o, 0.295], [0.712 + o, 0.307]], 1.7, 1);              // upper lid
    S([[0.65 + o, 0.314], [0.678 + o, 0.326], [0.708 + o, 0.312]], 1, 0.75);              // lower lid
    S([[0.644 + o, 0.289], [0.675 + o, 0.279], [0.708 + o, 0.289]], 0.9, 0.5);            // crease
    f.push({ dot: [0.697 + o, 0.31, 0.0125], a: 1 });                                      // iris
    f.push({ dot: [0.7 + o, 0.306, 0.0038], a: 1, cut: true });                            // catchlight
    S([[0.6 + o, 0.26], [0.656 + o, 0.244], [0.722 + o, 0.258]], 1.9, 0.85);              // brow
    S([[0.758 + o, 0.42], [0.74 + o, 0.414], [0.736 + o, 0.429], [0.752 + o, 0.437]], 1.1, 0.75, 4); // nostril
    S([[0.756 + o, 0.47], [0.742 + o, 0.479], [0.73 + o, 0.476], [0.716 + o, 0.481]], 1.25, 0.9, 4); // lips meet
    S([[0.74 + o, 0.492], [0.728 + o, 0.5]], 0.9, 0.5, 3);                                 // under the lower lip
    S([[0.735 + o, 0.441], [0.727 + o, 0.459]], 0.8, 0.45, 3);                             // philtrum
    S([[0.69 + o, 0.35], [0.665 + o, 0.42], [0.672 + o, 0.5]], 0.9, 0.35);                // cheek
    S([[0.52, 0.585], [0.62, 0.614], [0.71 + o, 0.6]], 0.9, 0.45);                         // jaw
    S([[0.47, 0.305], [0.503, 0.325], [0.512, 0.382], [0.494, 0.432], [0.466, 0.442]], 1.2, 0.7); // helix
    S([[0.49, 0.355], [0.476, 0.382], [0.489, 0.404]], 0.9, 0.55, 4);                      // inner ear
    S([[0.46, 0.46], [0.55, 0.62], [0.62, 0.8]], 1, 0.45, 6);                               // the long neck muscle
    S([[0.5, 0.835], [0.58, 0.845], [0.67, 0.83], [0.75, 0.87]], 1.1, 0.55, 6);           // collarbone
    if (!bel) S([[0.6, 1.08], [0.68, 1.11], [0.75, 1.1]], 0.9, 0.3, 6);                     // under the chest
    if (!bel) S([[0.7, 1.3], [0.7, 1.5]], 0.8, 0.25, 4);                                    // the midline
    const [, wr, tip] = GEST[gesture] || GEST.down;
    for (const l of handLines(wr, tip)) S(l, 0.8, 0.55, 2);
    return f;
  }

  /* ---------- the geometry of one pose at one size ----------
     Every part gets a field and a lit, inflated surface. They are
     composited front to back into one light map: each cell knows its
     frontmost part and its light, darkened in the narrow shadow a front
     part throws on what is behind it. Hatch lines are built per part and
     keep only the stretches where that part is in front. */
  const cache = new Map();
  function layout({ kind = LOVER, pose = 'stand', gesture = 'down', scale = 300, g, light }) {
    const key = [kind, pose, gesture, scale.toFixed(1), g, light].join('|');
    if (cache.has(key)) return cache.get(key);
    g = g || Math.max(6.2, scale / 42);
    const Lv = light || [0.55, -0.55, 0.62], Ln = Math.hypot(...Lv), lx = Lv[0] / Ln, ly = Lv[1] / Ln, lz = Lv[2] / Ln;
    const X = xform(pose);
    const parts = [...body(kind, gesture), ...head(kind), ...hair(kind)].map((q) => moved(q, X)).concat(lower(kind, pose)).sort((a, b) => a.z - b.z);
    const U = X.P.U;
    const W = Math.ceil((U.x1 - U.x0) * scale), H = Math.ceil((U.y1 - U.y0) * scale);
    const toU = (px, py) => [U.x0 + px / scale, U.y0 + py / scale], toP0 = (ux, uy) => [(ux - U.x0) * scale, (uy - U.y0) * scale];
    const toP = toP0, toPm = (ux, uy) => toP0(...X.f([ux, uy]));
    const cell = Math.max(1.5, g / 3.2), gw = Math.ceil(W / cell) + 1, gh = Math.ceil(H / cell) + 1, N = gw * gh;
    const fade = X.P.fade ? (px, py) => clamp((H - py) / (scale * 0.42)) : X.P.fadeL ? (px) => clamp(px / (scale * X.P.fadeL)) : () => 1;
    const idx = (x, y) => clamp(Math.round(y / cell), 0, gh - 1) * gw + clamp(Math.round(x / cell), 0, gw - 1);
    const toPx = (l) => l.map(([i, j]) => [i * cell, j * cell]);

    /* fields and surfaces */
    const P = parts.map((part) => {
      let bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9;
      for (let v = U.y0; v <= U.y1; v += 0.02) for (let u = U.x0; u <= U.x1; u += 0.02) if (part.sd(u, v) < 0.04) { if (u < bx0) bx0 = u; if (u > bx1) bx1 = u; if (v < by0) by0 = v; if (v > by1) by1 = v; }
      const [pi0, pj0] = toP(bx0 - 0.06, by0 - 0.06), [pi1, pj1] = toP(bx1 + 0.06, by1 + 0.06);
      const i0 = clamp(Math.floor(pi0 / cell), 0, gw - 1), i1 = clamp(Math.ceil(pi1 / cell), 0, gw - 1), j0 = clamp(Math.floor(pj0 / cell), 0, gh - 1), j1 = clamp(Math.ceil(pj1 / cell), 0, gh - 1);
      const F = new Float32Array(N).fill(scale);
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const [ux, uy] = toU(i * cell, j * cell); F[j * gw + i] = part.sd(ux, uy) * scale; }
      const R = part.R * scale, BP = (part.bumps || []).map(([u, v, r, a]) => [...toP(u, v), r * scale, a * R]);
      const RG = part.ridge ? [part.ridge[0] * scale, part.ridge[1] * R] : null;
      const hgt = (k, x, y) => { const d = F[k]; if (d >= 0) return 0; let h = R * Math.sqrt(clamp(-d / R)); for (const [bx, by, br, ba] of BP) { const q = ((x - bx) ** 2 + (y - by) ** 2) / (br * br); if (q < 4) h += ba * Math.exp(-q * 1.4); }
        if (RG) { const u = x + Math.sin(y / (RG[0] * 2.3)) * RG[0] * 0.35 + (y > scale * 1.6 ? (y - scale * 1.6) * 0.9 : 0); h += RG[1] * (0.5 + 0.5 * Math.cos((u / RG[0]) * TAU)) * clamp(-d / (RG[0] * 0.6)); }
        return h; };
      return { part, F, R, hgt };
    });

    /* composite light map */
    const front = new Int16Array(N).fill(-1), lum = new Float32Array(N), H0 = new Float32Array(N);
    for (let j = 1; j < gh - 1; j++) for (let i = 1; i < gw - 1; i++) {
      const k = j * gw + i, x = i * cell, y = j * cell;
      let f = -1;
      for (let p = P.length - 1; p >= 0; p--) if (P[p].F[k] < 0) { f = p; break; }
      if (f < 0) continue;
      front[k] = f;
      const Q = P[f], hc = Q.hgt(k, x, y);
      const hx = (Q.hgt(k + 1, x + cell, y) - Q.hgt(k - 1, x - cell, y)) / (2 * cell), hy = (Q.hgt(k + gw, x, y + cell) - Q.hgt(k - gw, x, y - cell)) / (2 * cell);
      const n = Math.hypot(hx, hy, 1), nx = -hx / n, ny = -hy / n, nz = 1 / n;
      const diff = Math.max(0, nx * lx + ny * ly + nz * lz), rim = Math.pow(1 - nz, 2.2) * 0.32;
      let v = 0.06 + 0.94 * diff * diff + rim;
      /* the shadow a front part throws just past its edge, and the seam */
      for (let p = f + 1; p < P.length; p++) {
        const d = P[p].F[k];
        if (d < g * 2.4) { const t = clamp(d / (g * 2.4)); v *= 0.12 + 0.88 * t * t; if (d < g * 0.45) v *= 0.15; }
      }
      /* the part's own rim turns dark right at its edge: the line of the form */
      const e = -Q.F[k]; if (e < g * 0.5) v *= 0.35 + 0.65 * e / (g * 0.5);
      lum[k] = clamp(v * fade(x, y)); H0[k] = hc;
    }

    const out = { W, H, scale, g, toP, cell, gw, gh, lum, front, layers: [], feats: [], fade };
    const lightAt = (x, y) => lum[idx(x, y)];
    out.lightAt = lightAt;

    /* hatch lines per part, kept where the part is in front */
    P.forEach((Q, pi) => {
      const { part, F, R } = Q;
      const at = (x, y) => F[idx(x, y)];
      const mine = (x, y) => front[idx(x, y)] === pi && at(x, y) < -g * 0.3;
      const runs = (pts) => { const rs = [], run = []; for (const p of pts) { if (mine(p[0], p[1])) run.push(p); else { if (run.length > 2) rs.push(run.slice()); run.length = 0; } } if (run.length > 2) rs.push(run); return rs; };
      const L = { id: part.id, lines: [] };
      const hAt = (x, y) => { const k = idx(x, y); return Q.hgt(k, x, y); };
      let cx = 0, cy = 0, n = 0; for (let k = 0; k < N; k++) if (front[k] === pi) { cx += (k % gw) * cell; cy += Math.floor(k / gw) * cell; n++; }
      if (!n) { out.layers.push(L); return; }
      cx /= n; cy /= n;
      const span = Math.max(W, H);
      if (part.hatch === 'contour') {
        for (let k = 0; k < 90; k++) { const ls = iso(F, gw, gh, -g * (0.55 + k * 0.94)); if (!ls.length) break; for (const l of ls) for (const r of runs(toPx(l))) L.lines.push({ pts: r, size: 0.98 }); }
      }
      if (part.hatch === 'cross') {
        const ax = Math.cos(part.axis), ay = Math.sin(part.axis), px_ = -ay, py_ = ax;
        for (let k = -Math.ceil(span / g); k <= Math.ceil(span / g); k++) {
          const pts = [];
          for (let s2 = -span; s2 <= span; s2 += cell * 1.5) { let x = cx + ax * k * g * 0.96 + px_ * s2, y = cy + ay * k * g * 0.96 + py_ * s2; const hh = hAt(x, y) / (R || 1); x += ax * hh * g * 2.6; y += ay * hh * g * 2.6; pts.push([x, y]); }
          for (const r of runs(pts)) L.lines.push({ pts: r, size: 0.96 });
        }
      }
      if (part.hatch === 'pleats') {
        const ax = Math.cos(part.axis), ay = Math.sin(part.axis), px_ = -ay, py_ = ax;
        let off = -span;
        for (let k = 0; off < span; k++) {
          off += g * (0.78 + 0.5 * rnd(k * 3.1 + part.z));
          const pts = [];
          for (let s2 = -span; s2 <= span; s2 += cell * 1.5) { let x = cx + px_ * off + ax * s2, y = cy + py_ * off + ay * s2; const hh = hAt(x, y) / (R || 1), wv = Math.sin(s2 / (g * 9) + k * 0.7) * g * 0.35; x += px_ * (hh * g * 1.4 + wv); y += py_ * (hh * g * 1.4 + wv); pts.push([x, y]); }
          for (const r of runs(pts)) L.lines.push({ pts: r, size: 0.86, ridge: 0.55 + 0.45 * Math.cos(k * 0.9) });
        }
      }
      if (part.hatch === 'folds') {
        for (const gd of part.guides) {
          const G = spline(gd.pts.map(([u, v]) => toP(u, v)), 10, false);
          for (let k = -70; k <= 70; k++) {
            const pts = [], off = k * g * 0.95;
            for (let i = 0; i < G.length; i++) {
              const a = G[Math.max(0, i - 1)], c = G[Math.min(G.length - 1, i + 1)], tx = c[0] - a[0], ty = c[1] - a[1], l = Math.hypot(tx, ty) || 1;
              const t = i / (G.length - 1), bunch = Math.sin(k * 0.55 + t * 3.1) * g * 0.45 * Math.sin(t * Math.PI);
              pts.push([G[i][0] - (ty / l) * (off + bunch), G[i][1] + (tx / l) * (off + bunch)]);
            }
            for (const r of runs(pts)) L.lines.push({ pts: r, size: 0.9, ridge: 0.5 + 0.5 * Math.cos(k * 0.62 + Math.sin(k * 0.21) * 2) });
          }
        }
      }
      if (part.hatch === 'waves') {
        for (let k = 0; k < 40; k++) {
          const ls = iso(F, gw, gh, -g * (0.7 + k * 1.02)); if (!ls.length) break;
          for (const l of ls) { const pts = toPx(l).map(([x, y], i) => { const w = Math.sin(i * 0.55 + k * 1.3) * g * 0.32; return [x + w * 0.6, y + w]; }); for (const r of runs(pts)) L.lines.push({ pts: r, size: 0.82 }); }
        }
      }
      if (part.knot) {
        const [kx, ky] = toP(part.knot[0], part.knot[1]), pts = [];
        for (let t = 0; t <= 1; t += 0.006) { const a = t * TAU * 3.2, r = part.knot[2] * scale * (1 - 0.85 * t); pts.push([kx + Math.cos(a) * r, ky + Math.sin(a) * r * 0.92]); }
        L.lines.push({ pts, size: 0.8, top: 1 }); L.knot = [kx, ky, part.knot[2] * scale]; L.ribbon = part.ribbon;
      }
      if (part.snails) for (const c of part.snails) {
        const [x, y] = toP(c[0], c[1]), r0 = c[2] * scale, pts = [];
        for (let t = 0; t <= 1; t += 0.02) { const a = -1.2 + t * TAU * 1.7, r = r0 * (1 - 0.8 * t); pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
        L.lines.push({ pts, size: 0.68, top: 1 });
        L.snailRims = (L.snailRims || []).concat([[x, y, r0]]);
      }
      if (part.fillet) {
        L.fillet = spline([[0.715, 0.135], [0.63, 0.075], [0.5, 0.065], [0.37, 0.11], [0.27, 0.2], [0.215, 0.31]], 10, false).map(([u, v]) => toPm(u, v));
        L.filletText = part.fillet;
        L.tails = [spline([[0.215, 0.31], [0.18, 0.37], [0.17, 0.43]], 8, false).map(([u, v]) => toPm(u, v)), spline([[0.215, 0.31], [0.205, 0.38], [0.215, 0.45]], 8, false).map(([u, v]) => toPm(u, v))];
      }
      out.layers.push(L);
    });

    /* the outer silhouette, once */
    const U2 = new Float32Array(N); for (let k = 0; k < N; k++) { let d = scale; for (const Q of P) if (Q.F[k] < d) d = Q.F[k]; U2[k] = d; }
    out.silhouette = iso(U2, gw, gh, 0).map(toPx);
    /* the light map as a soft image, laid under the letters */
    const lc = document.createElement('canvas'); lc.width = gw; lc.height = gh; const lx2 = lc.getContext('2d'), im = lx2.createImageData(gw, gh);
    for (let k = 0; k < N; k++) { const v = lum[k]; im.data[k * 4] = im.data[k * 4 + 1] = im.data[k * 4 + 2] = 255; im.data[k * 4 + 3] = front[k] >= 0 ? Math.round(255 * v) : 0; }
    lx2.putImageData(im, 0, 0); out.lumImg = lc;
    const mc = document.createElement('canvas'); mc.width = gw; mc.height = gh; const mx = mc.getContext('2d'), mm = mx.createImageData(gw, gh);
    for (let k = 0; k < N; k++) { const i = k % gw, x = i * cell, y = Math.floor(k / gw) * cell; mm.data[k * 4 + 3] = front[k] >= 0 ? Math.round(255 * clamp(-U2[k] / (g * 0.6)) * fade(x, y)) : 0; }
    mx.putImageData(mm, 0, 0); out.maskImg = mc;

    for (const f of features(kind, gesture)) out.feats.push(f.dot ? { ...f, dot: [...toPm(f.dot[0], f.dot[1]), f.dot[2] * scale] } : { ...f, pts: f.pts.map(([u, v]) => toPm(u, v)) });
    out.toPm = toPm; out.pose = pose; out.gesture = gesture; out.ground = X.P.ground != null ? toP(0, X.P.ground)[1] : null;
    cache.set(key, out);
    return out;
  }

  /* ---------- writing the text into the geometry ---------- */
  const widths = new Map();
  const font = (px) => '600 ' + px.toFixed(1) + "px 'Literata',Georgia,serif";
  function along(ctx, line, txt, ti, base, shade, alphaK, fade, dpr = 1) {
    const P = line, cum = [0];
    for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const total = cum[cum.length - 1];
    let s = base * 0.35, seg = 0;
    while (s < total - base * 0.35) {
      while (seg < P.length - 2 && cum[seg + 1] < s) seg++;
      const p = P[seg], q = P[seg + 1], t = (s - cum[seg]) / (cum[seg + 1] - cum[seg] || 1);
      const x = p[0] + (q[0] - p[0]) * t, y = p[1] + (q[1] - p[1]) * t, b = shade(x, y);
      const px = Math.round(base * (0.55 + 0.65 * b) * 2) / 2, ch = txt[ti++ % txt.length];
      ctx.font = font(px);
      const k = ch + px; let w = widths.get(k); if (w == null) { w = ctx.measureText(ch).width; widths.set(k, w); }
      const a = alphaK * (b < 0.12 ? b * 1.6 : 0.2 + 0.8 * b) * (fade ? fade(x, y) : 1);
      if (a > 0.035) {
        let ang = Math.atan2(q[1] - p[1], q[0] - p[0]);
        if (ang > Math.PI / 2) ang -= Math.PI; else if (ang < -Math.PI / 2) ang += Math.PI;
        const c = Math.cos(ang), sn = Math.sin(ang);
        ctx.setTransform(c * dpr, sn * dpr, -sn * dpr, c * dpr, x * dpr, y * dpr); ctx.globalAlpha = a > 1 ? 1 : a; ctx.fillText(ch, 0, 0);
      }
      s += w * 1.02 + base * 0.05;
    }
    return ti;
  }

  /*
   * paint(lay, text, {dpr, flip, seed, base}) -> sheet canvas
   */
  function paint(lay, text, { dpr = 1, flip = false, seed = 0, under = 0.3 } = {}) {
    const cv = document.createElement('canvas'); cv.width = Math.round(lay.W * dpr); cv.height = Math.round(lay.H * dpr);
    const ctx = cv.getContext('2d'), D = dpr, base = () => ctx.setTransform(D, 0, 0, D, 0, 0);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff'; ctx.strokeStyle = '#fff';
    const txt = [...text.replace(/[\s·,.;:᾽’'“”()\-–—→+]/g, '')];
    let ti = Math.floor(rnd(seed + 1) * txt.length);
    const g = lay.g, light = lay.lightAt;
    const path = (l, close) => { ctx.beginPath(); l.forEach(([x, y], k) => (k ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); if (close) ctx.closePath(); };
    /* the soft body of light under the letters */
    base(); ctx.imageSmoothingEnabled = true; ctx.globalAlpha = under; ctx.drawImage(lay.lumImg, 0, 0, lay.gw * lay.cell, lay.gh * lay.cell); ctx.globalAlpha = 1;
    for (const L of lay.layers) {
      for (const ln of L.lines) if (!ln.top) ti = along(ctx, ln.pts, txt, ti, g * ln.size, ln.ridge == null ? light : (x, y) => light(x, y) * (0.3 + 0.9 * ln.ridge), 1, null, D);
      base();
      if (L.snailRims || L.knot) {
        ctx.save(); ctx.globalCompositeOperation = 'destination-out';
        for (const [x, y, r] of L.snailRims || []) { ctx.beginPath(); ctx.arc(x, y, r * 1.12, 0, TAU); ctx.fill(); }
        if (L.knot) { ctx.beginPath(); ctx.ellipse(L.knot[0], L.knot[1], L.knot[2] * 1.04, L.knot[2] * 0.97, 0, 0, TAU); ctx.fill(); }
        ctx.restore();
        ctx.globalAlpha = under * 0.8;
        for (const [x, y, r] of L.snailRims || []) { const gr = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 0, x, y, r * 1.1); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,.1)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, r * 1.05, 0, TAU); ctx.fill(); }
        ctx.globalAlpha = 1; ctx.fillStyle = '#fff';
      }
      for (const ln of L.lines) if (ln.top) ti = along(ctx, ln.pts, txt, ti, g * ln.size, (x, y) => 0.35 + 0.65 * light(x, y), 1, null, D);
      base();
      const band = (P, word, wpx) => {
        ctx.save(); ctx.lineCap = 'round'; ctx.globalCompositeOperation = 'destination-out'; ctx.lineWidth = wpx * 1.55; path(P); ctx.stroke(); ctx.restore();
        ctx.globalAlpha = 0.95; ctx.lineWidth = 0.9;
        for (const sgn of [-1, 1]) { path(P.map((p, i, A) => { const a = A[Math.max(0, i - 1)], c = A[Math.min(A.length - 1, i + 1)], dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy) || 1; return [p[0] - dy / l * sgn * wpx * 0.6, p[1] + dx / l * sgn * wpx * 0.6]; })); ctx.stroke(); }
        const Q = P[0][0] > P[P.length - 1][0] ? P.slice().reverse() : P;
        along(ctx, Q, [...(word + ' · ')], 0, wpx * 0.86, () => 1, 1, null, D);
        base();
      };
      if (L.fillet) {
        band(L.fillet, L.filletText, g * 1.05);
      }
      if (L.ribbon && L.knot) {
        const [kx, ky, r] = L.knot, P = [];
        for (let a = -0.2; a <= Math.PI + 0.2; a += 0.05) { const c = Math.cos(-1.15), sn = Math.sin(-1.15), ex = Math.cos(a) * r * 1.05, ey = Math.sin(a) * r * 0.38; P.push([kx + r * 0.1 + ex * c - ey * sn, ky + r * 0.1 + ex * sn + ey * c]); }
        band(P, L.ribbon, g * 0.95);
        ctx.globalAlpha = 0.8; ctx.lineWidth = g * 0.42; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(kx + r * 0.25, ky + r * 0.95); ctx.bezierCurveTo(kx + r * 0.1, ky + r * 1.6, kx - r * 0.5, ky + r * 1.7, kx - r * 0.25, ky + r * 2.3); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    /* the outer silhouette, faint */
    base(); ctx.lineWidth = 0.8; ctx.lineJoin = 'round';
    for (const l of lay.silhouette) { const m = l[Math.floor(l.length / 2)]; ctx.globalAlpha = 0.35 * lay.fade(m[0], m[1]); path(l, true); ctx.stroke(); }
    /* features */
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const fs = lay.scale / 300;
    for (const f of lay.feats) {
      if (f.dot) { ctx.globalAlpha = f.a; ctx.globalCompositeOperation = f.cut ? 'destination-out' : 'source-over'; ctx.beginPath(); ctx.arc(f.dot[0], f.dot[1], f.dot[2], 0, TAU); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; continue; }
      ctx.globalAlpha = f.a; ctx.lineWidth = f.w * fs * 1.15; path(f.pts); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    if (!flip) return cv;
    const c2 = document.createElement('canvas'); c2.width = cv.width; c2.height = cv.height;
    const x2 = c2.getContext('2d'); x2.translate(c2.width, 0); x2.scale(-1, 1); x2.drawImage(cv, 0, 0); return c2;
  }

  /* anchors in sheet px (flip aware) */
  function anchors(lay, flip) {
    const A = (u, v) => { let [x, y] = lay.toPm(u, v); if (flip) x = lay.W - x; return { x, y }; };
    const G = GEST[lay.gesture] || GEST.down;
    return { chest: A(0.55, 1.2), heart: A(0.62, 1.16), eye: A(0.697, 0.31), shoulder: A(0.3, 1.0), crown: A(0.45, 0.02), mouth: A(0.73, 0.49), back: A(0.2, 1.2), hand: A(...G[2]), wrist: A(...G[1]), ground: lay.ground };
  }

  return { layout, paint, anchors, spline, LOVER, BELOVED };
})();
