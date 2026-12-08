/**
 * Everyone, Searchable: the pen for this page.
 *
 * The page is printed matter: ink on its own paper, black with the one red,
 * tone made with hatching and halftone, paper drawn as objects with edges.
 * So the drawings are SVG, built here as strings and set into the exhibits.
 * The classes they use (`i` ink fill, `l` ink line, `sh` sheet, `h1`..`h3`
 * hatch, `d1` `d2` halftone, `r` red) are styled in the page under `.ix`.
 */

export const n = (v: number) => String(Math.round(v * 10) / 10);
export type Pt = [number, number];

/** A seeded random stream, so every drawing comes out the same each time. */
export function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export const el = (tag: string, attrs: string, inner = '') => `<${tag} ${attrs}${inner ? `>${inner}</${tag}>` : '/>'}`;
export const P = (d: string, cls = 'ln', extra = '') => `<path class="${cls}" d="${d}" ${extra}/>`;
export const R = (x: number, y: number, w: number, h: number, cls = 'ln', extra = '') => `<rect class="${cls}" x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" ${extra}/>`;
export const C = (x: number, y: number, r: number, cls = 'i', extra = '') => `<circle class="${cls}" cx="${n(x)}" cy="${n(y)}" r="${n(r)}" ${extra}/>`;
export const E = (x: number, y: number, rx: number, ry: number, cls = 'i', extra = '') => `<ellipse class="${cls}" cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" ${extra}/>`;
export const G = (inner: string, cls = '', extra = '') => `<g${cls ? ` class="${cls}"` : ''} ${extra}>${inner}</g>`;
export const T = (x: number, y: number, s: string, cls = 't', extra = '') => `<text class="${cls}" x="${n(x)}" y="${n(y)}" ${extra}>${s}</text>`;
export const poly = (pts: Pt[], cls = 'ln', extra = '') => P('M' + pts.map((p) => n(p[0]) + ' ' + n(p[1])).join('L') + 'Z', cls, extra);
export const open = (pts: Pt[], cls = 'ln', extra = '') => P('M' + pts.map((p) => n(p[0]) + ' ' + n(p[1])).join('L'), cls, extra);

/** A smooth path through points (Catmull-Rom laid as cubics). */
export function curve(pts: Pt[], closed = false, k = 0.5) {
  const m = pts.length;
  if (m < 2) return '';
  const at = (i: number) => (closed ? pts[(i + m) % m] : pts[Math.max(0, Math.min(m - 1, i))]);
  let d = 'M' + n(pts[0][0]) + ' ' + n(pts[0][1]);
  const last = closed ? m : m - 1;
  for (let i = 0; i < last; i++) {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
    d += 'C' + n(p1[0] + ((p2[0] - p0[0]) * k) / 3) + ' ' + n(p1[1] + ((p2[1] - p0[1]) * k) / 3) + ' '
      + n(p2[0] - ((p3[0] - p1[0]) * k) / 3) + ' ' + n(p2[1] - ((p3[1] - p1[1]) * k) / 3) + ' ' + n(p2[0]) + ' ' + n(p2[1]);
  }
  return d + (closed ? 'Z' : '');
}

/** A limb: the hull of two discs, thick end to thin end. */
export function limb(x1: number, y1: number, r1: number, x2: number, y2: number, r2: number) {
  const dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
  return `M${n(x1 + nx * r1)} ${n(y1 + ny * r1)}L${n(x2 + nx * r2)} ${n(y2 + ny * r2)}A${n(r2)} ${n(r2)} 0 0 1 ${n(x2 - nx * r2)} ${n(y2 - ny * r2)}L${n(x1 - nx * r1)} ${n(y1 - ny * r1)}A${n(r1)} ${n(r1)} 0 0 1 ${n(x1 + nx * r1)} ${n(y1 + ny * r1)}Z`;
}

/**
 * A jointed limb as two round strokes, thick then thin, so the joint shows no
 * seam: first its outline, then its own ink or hatch laid inside it.
 */
export function joint(a: Pt, b: Pt, c: Pt, w1: number, w2: number, cls: string) {
  const d1 = `M${n(a[0])} ${n(a[1])}L${n(b[0])} ${n(b[1])}`, d2 = `M${n(b[0])} ${n(b[1])}L${n(c[0])} ${n(c[1])}`;
  const edge = cls === 'i' ? 'lm e-p' : 'lm e-i', gap = cls === 'i' ? 1.6 : 2.4;
  const st = (d: string, w: number, k: string) => `<path class="${k}" d="${d}" style="stroke-width:${n(w)}"/>`;
  return st(d1, w1 + gap, edge) + st(d2, w2 + gap, edge) + st(d1, w1, 'lm s-' + cls) + st(d2, w2, 'lm s-' + cls);
}

/** An svg root in this page's ink. */
export function svg(w: number, h: number, inner: string, cls = '', extra = '') {
  return `<svg class="ix ${cls}" viewBox="0 0 ${w} ${h}" aria-hidden="true" ${extra}>${inner}</svg>`;
}

/** The tone patterns every drawing shares: hatch, cross-hatch, halftone. Set once into the page. */
export function mountDefs() {
  if (document.getElementById('ix-defs')) return;
  const hatch = (id: string, s: number, w: number, col: string, cross = false, bg = '') =>
    `<pattern id="${id}" width="${s}" height="${s}" patternUnits="userSpaceOnUse">${bg ? `<rect width="${s}" height="${s}" fill="${bg}"/>` : ''}<path d="M-1 1l2 -2M0 ${s}l${s} -${s}M${s - 1} ${s + 1}l2 -2${cross ? `M-1 ${s - 1}l2 2M0 0l${s} ${s}M${s - 1} -1l2 2` : ''}" stroke="${col}" stroke-width="${w}" fill="none"/></pattern>`;
  const dots = (id: string, s: number, r: number, col: string) =>
    `<pattern id="${id}" width="${s}" height="${s}" patternUnits="userSpaceOnUse"><circle cx="${s / 4}" cy="${s / 4}" r="${r}" fill="${col}"/><circle cx="${(s * 3) / 4}" cy="${(s * 3) / 4}" r="${r}" fill="${col}"/></pattern>`;
  const ink = 'var(--ink)', red = 'var(--stamp)', paper = 'var(--paper)';
  const d = document.createElement('div');
  d.innerHTML = `<svg id="ix-defs" width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>`
    + hatch('ix-h1', 7, 0.8, ink) + hatch('ix-h2', 4.5, 0.9, ink) + hatch('ix-h3', 4.5, 0.9, ink, true) + hatch('ix-h4', 3, 1.1, ink, true)
    + hatch('ix-hr', 5, 1, red) + hatch('ix-hp', 5, 1, paper)
    + hatch('ix-g1', 7, 0.8, ink, false, 'var(--sheet)') + hatch('ix-g2', 4.5, 0.9, ink, false, 'var(--paper)') + hatch('ix-g3', 4.5, 0.9, ink, true, 'var(--paper)')
    + hatch('ix-gf', 6, 0.8, ink, false, 'var(--folder)') + hatch('ix-gi', 5, 0.9, paper, false, ink) + hatch('ix-gr', 5, 0.9, paper, false, red)
    + `<pattern id="ix-hv" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M2 0v4" stroke="${ink}" stroke-width=".8"/></pattern>`
    + `<pattern id="ix-hh" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 2h4" stroke="${ink}" stroke-width=".8"/></pattern>`
    + dots('ix-d1', 6, 0.8, ink) + dots('ix-d2', 5, 1.25, ink) + dots('ix-d3', 4, 1.35, ink) + dots('ix-dp', 5, 1.1, paper)
    + `</defs></svg>`;
  document.body.appendChild(d.firstChild as Node);
}

/* ------------------------------------------------------------------ */
/* people                                                              */
/* ------------------------------------------------------------------ */

export type Pose = {
  /** forward lean of the trunk, radians */
  lean?: number;
  /** head tilt forward, radians */
  nod?: number;
  /** near arm: shoulder angle (0 hangs, + swings forward and up), elbow bend */
  a1?: [number, number];
  /** far arm */
  a2?: [number, number];
  /** near leg: thigh angle (+ forward), knee bend (+ folds the shin back) */
  l1?: [number, number];
  l2?: [number, number];
  /** hips lowered, in heads (a crouch or a kneel) */
  drop?: number;
};
export type Garb = {
  /** coat, jacket, dress, robe, tunic */
  kind?: 'coat' | 'jacket' | 'dress' | 'robe' | 'tunic';
  top?: string;
  legs?: string;
  hair?: 'short' | 'long' | 'bun' | 'bald' | 'cloth' | 'cap' | 'curls';
  beard?: number;
  beardCls?: string;
  hairCls?: string;
  bare?: boolean;
  skin?: string;
  /** a mantle over the shoulders and down the back, in this ink */
  mantle?: string;
  /** a face in profile: brow, eye, the wing of the nose, the mouth; `old` adds the lines of age */
  face?: boolean;
  old?: boolean;
  /** how broad the trunk is, 1 by default */
  girth?: number;
};
export type Person = { g: string; hand1: Pt; hand2: Pt; head: Pt; neck: Pt; hip: Pt; u: number; foot1: Pt; foot2: Pt };

/**
 * A person in side view, drawn from a pose: profile head, trunk and garment,
 * limbs with hands and feet. `x, y` is the ground under them, `h` their
 * standing height, `dir` the way they face (1 right, -1 left).
 */
export function person(x: number, y: number, h: number, dir: 1 | -1, pose: Pose = {}, garb: Garb = {}): Person {
  const u = h / 7.6;
  const lean = pose.lean ?? 0.03, nod = pose.nod ?? 0;
  const top = garb.top ?? 'i', legs = garb.legs ?? 'i', skin = garb.skin ?? 'sk';
  const kind = garb.kind ?? 'coat';
  const TH = 1.95, SH = 1.9, UA = 1.32, FA = 1.18;
  const rot = (px: number, py: number, a: number): Pt => [px * Math.cos(a) + py * Math.sin(a), -px * Math.sin(a) + py * Math.cos(a)];
  /* a leg from the hip, in heads, y up */
  const leg = (t: number, k: number) => {
    const kn: Pt = [Math.sin(t) * TH, -Math.cos(t) * TH];
    const an: Pt = [kn[0] + Math.sin(t - k) * SH, kn[1] - Math.cos(t - k) * SH];
    return { kn, an, sa: t - k };
  };
  const L1 = leg(...(pose.l1 ?? [0.06, 0.04])), L2 = leg(...(pose.l2 ?? [-0.08, 0.02]));
  const low = Math.min(L1.an[1], L2.an[1]);
  const hipY = -low + 0.12 - (pose.drop ?? 0);
  /* to page units */
  const S = (p: Pt): Pt => [x + dir * p[0] * u, y - p[1] * u];
  const hip: Pt = [0, hipY];
  const up = (d: number, f: number): Pt => { const r = rot(f, d, lean); return [hip[0] + r[0], hip[1] + r[1]]; };
  const neck = up(2.55, 0.02);
  const hc = (() => { const r = rot(0.1, 0.68, lean + nod); return [neck[0] + r[0], neck[1] + r[1]] as Pt; })();
  const arm = (sh: Pt, a: number, b: number) => {
    const ea = a, elx = sh[0] + Math.sin(ea) * UA, ely = sh[1] - Math.cos(ea) * UA;
    const fa = ea + b, hx = elx + Math.sin(fa) * FA, hy = ely - Math.cos(fa) * FA;
    return { sh, el: [elx, ely] as Pt, ha: [hx, hy] as Pt, fa };
  };
  const A1 = arm(up(2.28, -0.06), ...(pose.a1 ?? [0.12, 0.12]));
  const A2 = arm(up(2.28, 0.2), ...(pose.a2 ?? [-0.2, 0.1]));

  const limbS = (a: Pt, ra: number, b: Pt, rb: number) => { const p = S(a), q = S(b); return limb(p[0], p[1], ra * u, q[0], q[1], rb * u); };
  const drawLeg = (L: { kn: Pt; an: Pt; sa: number }, cls: string) => {
    const kn: Pt = [hip[0] + L.kn[0], hip[1] + L.kn[1]], an: Pt = [hip[0] + L.an[0], hip[1] + L.an[1]];
    const fo = rot(0.72, -0.04, L.sa * 0.3), hl = rot(-0.2, -0.02, L.sa * 0.3);
    const a = S(an), t = S([an[0] + fo[0], an[1] - 0.12]), hh = S([an[0] + hl[0], an[1] - 0.12]);
    const shoe = garb.bare
      ? P(curve([[a[0] - dir * 0.16 * u, a[1] - 0.05 * u], [t[0], t[1] - 0.12 * u], [t[0] + dir * 0.05 * u, t[1] + 0.07 * u], [hh[0], hh[1] + 0.07 * u], [hh[0] - dir * 0.02 * u, a[1]]], true, 0.7), skin)
      : P(`M${n(a[0] - dir * 0.2 * u)} ${n(a[1] - 0.12 * u)}L${n(a[0] + dir * 0.22 * u)} ${n(a[1] - 0.1 * u)}Q${n(t[0])} ${n(t[1] - 0.2 * u)} ${n(t[0] + dir * 0.06 * u)} ${n(t[1] + 0.08 * u)}L${n(hh[0])} ${n(hh[1] + 0.08 * u)}Z`, 'i');
    return joint(S(hip), S(kn), S([an[0], an[1] + 0.06]), 0.74 * u, 0.46 * u, cls) + shoe;
  };
  const drawArm = (A: { sh: Pt; el: Pt; ha: Pt; fa: number }, cls: string, sleeve = true) => {
    const hd: Pt = [A.ha[0] + Math.sin(A.fa) * 0.2, A.ha[1] - Math.cos(A.fa) * 0.2];
    const p = S(hd);
    const deg = (Math.atan2(-Math.cos(A.fa), dir * Math.sin(A.fa)) * 180) / Math.PI;
    const hand = G(E(0.04 * u, 0, 0.2 * u, 0.13 * u, skin) + E(-0.02 * u, -0.1 * u * dir, 0.1 * u, 0.05 * u, skin), '', `transform="translate(${n(p[0])} ${n(p[1])}) rotate(${n(deg)})"`);
    void sleeve;
    return hand + joint(S(A.sh), S(A.el), S(A.ha), 0.54 * u, 0.4 * u, cls.split(' ')[0]);
  };

  /* the trunk and the garment as one closed shape, back side then front side */
  const gw = garb.girth ?? 1;
  const back: Pt[] = [up(2.52, -0.2), up(2.3, -0.5 * gw), up(1.6, -0.52 * gw), up(0.9, -0.42 * gw), up(0.1, -0.5 * gw)];
  const front: Pt[] = [up(0.1, 0.44 * gw), up(0.9, 0.38 * gw * gw), up(1.7, 0.52 * gw), up(2.3, 0.42), up(2.52, 0.22)];
  let hem: Pt[] = [];
  if (kind === 'coat') hem = [[hip[0] - 0.62, hip[1] - 1.5], [hip[0] + 0.6, hip[1] - 1.55]];
  else if (kind === 'dress') hem = [[hip[0] - 0.95, hip[1] - 2.35], [hip[0] + 0.9, hip[1] - 2.4]];
  else if (kind === 'robe') hem = [[hip[0] - 0.86, 0.36], [hip[0] - 0.2, 0.28], [hip[0] + 0.82, 0.34]];
  else if (kind === 'tunic') hem = [[hip[0] - 0.66, hip[1] - 1.2], [hip[0] + 0.66, hip[1] - 1.25]];
  let trunk = P(curve([...back, ...hem, ...front].map(S), true, 0.75), top);
  if (kind === 'robe') {
    /* the fall of the cloth: a girdle, and three folds from it to the hem */
    const fc = top === 'i' ? 'fold-p' : 'ln w1';
    const ln2 = (a: Pt, b: Pt, c2: Pt) => { const p = S(a), q = S(b), k = S(c2); return `M${n(p[0])} ${n(p[1])}Q${n(k[0])} ${n(k[1])} ${n(q[0])} ${n(q[1])}`; };
    trunk += P(ln2(up(0.95, -0.44), up(0.95, 0.4), up(0.82, 0)) + ln2(up(0.8, 0.14), [hip[0] + 0.42, 0.5], [hip[0] + 0.36, hip[1] - 1.4]) + ln2(up(0.8, -0.1), [hip[0] - 0.1, 0.44], [hip[0] - 0.02, hip[1] - 1.6]) + ln2(up(0.7, -0.32), [hip[0] - 0.52, 0.5], [hip[0] - 0.5, hip[1] - 1.5]), fc);
  }
  if (garb.mantle) {
    /* a mantle over the far shoulder: down the back to the hip, and across the chest to the girdle */
    trunk += P(curve([up(2.54, -0.2), up(2.4, -0.52), up(1.5, -0.62), up(0.5, -0.6), up(0.1, -0.44), up(0.2, -0.2), up(0.9, 0.1), up(1.7, 0.3), up(2.36, 0.36), up(2.54, 0.2)].map(S), true, 0.6), garb.mantle);
  }

  /* the head in profile */
  const hr = (px: number, py: number): Pt => { const r = rot(px, -py, lean + nod); return S([hc[0] + r[0], hc[1] + r[1]]); };
  const headPts: Pt[] = [[0, -0.54], [0.3, -0.36], [0.4, -0.12], [0.53, 0.07], [0.4, 0.15], [0.43, 0.27], [0.31, 0.47], [0.02, 0.5], [-0.32, 0.3], [-0.44, -0.1], [-0.3, -0.42]];
  const head = P(curve(headPts.map((p) => hr(p[0], p[1])), true, 0.8), skin);
  const nk = P('M' + [hr(-0.26, 0.2), hr(0.12, 0.42), S(up(2.5, 0.2)), S(up(2.5, -0.22))].map((p) => n(p[0]) + ' ' + n(p[1])).join('L') + 'Z', skin);
  let face = '';
  if (garb.face) {
    const m = (a: Pt, b: Pt) => { const p = hr(a[0], a[1]), q = hr(b[0], b[1]); return `M${n(p[0])} ${n(p[1])}L${n(q[0])} ${n(q[1])}`; };
    const eye = hr(0.29, -0.05);
    face = P(m([0.16, -0.17], [0.41, -0.13]), 'ln w2') + C(eye[0], eye[1], 0.035 * u, 'i') + P(m([0.36, 0.12], [0.43, 0.15]) + m([0.29, 0.3], [0.42, 0.28]) + m([-0.04, -0.06], [-0.1, 0.08]), 'ln w1');
    if (garb.old) face += P(m([0.2, 0.03], [0.33, 0.06]) + m([0.14, -0.3], [0.32, -0.27]) + m([0.18, 0.14], [0.26, 0.24]), 'ln w1');
  }
  const hcls = garb.hairCls ?? 'i';
  let hair = '';
  const hk = garb.hair ?? 'short';
  if (hk === 'short') hair = P(curve([[0.3, -0.38], [0.02, -0.6], [-0.36, -0.46], [-0.5, -0.08], [-0.36, 0.3], [-0.2, 0.06], [-0.1, -0.24], [0.14, -0.32]].map((p) => hr(p[0], p[1])), true, 0.8), hcls);
  else if (hk === 'long') hair = P(curve([[0.32, -0.36], [0.02, -0.62], [-0.4, -0.48], [-0.56, 0], [-0.58, 0.7], [-0.2, 0.86], [-0.16, 0.2], [-0.06, -0.22], [0.16, -0.3]].map((p) => hr(p[0], p[1])), true, 0.8), hcls);
  else if (hk === 'bun') hair = P(curve([[0.3, -0.38], [0.02, -0.6], [-0.36, -0.46], [-0.5, -0.08], [-0.36, 0.3], [-0.2, 0.06], [-0.1, -0.24], [0.14, -0.32]].map((p) => hr(p[0], p[1])), true, 0.8), hcls) + C(hr(-0.5, -0.4)[0], hr(-0.5, -0.4)[1], 0.2 * u, hcls);
  else if (hk === 'curls') hair = [[0.22, -0.46], [0, -0.58], [-0.24, -0.52], [-0.42, -0.34], [-0.5, -0.1], [-0.44, 0.14], [-0.3, 0.3]].map((p) => C(hr(p[0], p[1])[0], hr(p[0], p[1])[1], 0.17 * u, hcls)).join('');
  else if (hk === 'cap') hair = P(curve([[0.34, -0.3], [0.04, -0.62], [-0.4, -0.46], [-0.46, -0.2], [0.1, -0.24]].map((p) => hr(p[0], p[1])), true, 0.8), hcls) + P('M' + n(hr(0.3, -0.26)[0]) + ' ' + n(hr(0.3, -0.26)[1]) + 'L' + n(hr(0.72, -0.2)[0]) + ' ' + n(hr(0.72, -0.2)[1]), 'ln w2');
  else if (hk === 'cloth') hair = P(curve([[0.36, -0.3], [0.06, -0.64], [-0.4, -0.52], [-0.6, -0.04], [-0.66, 0.8], [-0.3, 1.0], [-0.2, 0.3], [-0.1, -0.2], [0.2, -0.3]].map((p) => hr(p[0], p[1])), true, 0.8), hcls) + P('M' + n(hr(0.37, -0.3)[0]) + ' ' + n(hr(0.37, -0.3)[1]) + 'L' + n(hr(-0.5, -0.2)[0]) + ' ' + n(hr(-0.5, -0.2)[1]), 'ln');
  let beard = '';
  if (garb.beard) {
    const b = garb.beard;
    beard = P(curve([[0.38, 0.17], [0.46, 0.3], [0.36, 0.5 + b * 0.5], [0.16, 0.6 + b], [-0.06, 0.52 + b * 0.5], [-0.3, 0.3], [-0.3, 0.02], [-0.06, 0.26], [0.2, 0.22]].map((p) => hr(p[0], p[1])), true, 0.8), garb.beardCls ?? 'i');
  }

  const g = drawArm(A2, top) + drawLeg(L2, legs) + drawLeg(L1, legs) + trunk + nk + head + face + hair + beard + drawArm(A1, top);
  const tip = (A: { ha: Pt; fa: number }): Pt => S([A.ha[0] + Math.sin(A.fa) * 0.3, A.ha[1] - Math.cos(A.fa) * 0.3]);
  return { g, hand1: tip(A1), hand2: tip(A2), head: S(hc), neck: S(neck), hip: S(hip), u, foot1: S([hip[0] + L1.an[0], 0]), foot2: S([hip[0] + L2.an[0], 0]) };
}

/** A person seen from the front, walking toward the reader. `sway` shifts the stride. */
export function personFront(x: number, y: number, h: number, o: { top?: string; legs?: string; hair?: 'short' | 'long' | 'bun' | 'bald' | 'cap'; sway?: number; kind?: 'coat' | 'jacket' | 'dress'; bag?: boolean } = {}) {
  const u = h / 7.6, s = o.sway ?? 0, top = o.top ?? 'i', legs = o.legs ?? 'i';
  const X = (v: number) => x + v * u, Y = (v: number) => y - v * u;
  const hipY = 3.85, shY = 6.25;
  const legL = joint([X(-0.3), Y(hipY)], [X(-0.3 - s * 0.1), Y(2.0 + s * 0.12)], [X(-0.28), Y(0.36 + Math.max(0, s) * 0.3)], 0.7 * u, 0.46 * u, legs)
    + E(X(-0.3), Y(0.12 + Math.max(0, s) * 0.3), 0.26 * u, 0.16 * u, 'i');
  const legR = joint([X(0.3), Y(hipY)], [X(0.3 + s * 0.1), Y(2.0 - s * 0.12)], [X(0.28), Y(0.36 + Math.max(0, -s) * 0.3)], 0.7 * u, 0.46 * u, legs)
    + E(X(0.3), Y(0.12 + Math.max(0, -s) * 0.3), 0.26 * u, 0.16 * u, 'i');
  const hemY = o.kind === 'dress' ? 1.7 : o.kind === 'jacket' ? 3.5 : 2.5, hemW = o.kind === 'dress' ? 1.0 : 0.72;
  const trunk = P(curve([[X(-0.2), Y(6.5)], [X(-0.86), Y(shY)], [X(-0.74), Y(5.0)], [X(-0.6), Y(4.2)], [X(-hemW), Y(hemY)], [X(hemW), Y(hemY)], [X(0.6), Y(4.2)], [X(0.74), Y(5.0)], [X(0.86), Y(shY)], [X(0.2), Y(6.5)]], true, 0.7), top);
  const armL = joint([X(-0.84), Y(shY - 0.16)], [X(-1.0 - s * 0.08), Y(4.95)], [X(-0.98 + s * 0.12), Y(3.9)], 0.5 * u, 0.38 * u, top) + E(X(-0.98 + s * 0.12), Y(3.62), 0.16 * u, 0.2 * u, 'sk');
  const armR = joint([X(0.84), Y(shY - 0.16)], [X(1.0 - s * 0.08), Y(4.95)], [X(0.98 + s * 0.12), Y(3.9)], 0.5 * u, 0.38 * u, top) + E(X(0.98 + s * 0.12), Y(3.62), 0.16 * u, 0.2 * u, 'sk');
  const bag = o.bag ? R(X(0.86), Y(3.6), 0.7 * u, 0.9 * u, 'sh', 'rx="2"') + P(`M${n(X(0.95))} ${n(Y(3.6))}Q${n(X(1.2))} ${n(Y(4.1))} ${n(X(1.45))} ${n(Y(3.6))}`, 'ln') : '';
  const neck = R(X(-0.17), Y(6.75), 0.34 * u, 0.4 * u, 'sk');
  const head = E(X(0), Y(7.08), 0.4 * u, 0.5 * u, 'sk');
  const hk = o.hair ?? 'short';
  let hair = '';
  if (hk === 'short') hair = P(`M${n(X(-0.42))} ${n(Y(7.1))}Q${n(X(-0.46))} ${n(Y(7.66))} ${n(X(0))} ${n(Y(7.64))}Q${n(X(0.46))} ${n(Y(7.66))} ${n(X(0.42))} ${n(Y(7.1))}Q${n(X(0.2))} ${n(Y(7.42))} ${n(X(-0.1))} ${n(Y(7.36))}Q${n(X(-0.34))} ${n(Y(7.34))} ${n(X(-0.42))} ${n(Y(7.1))}Z`, 'i');
  else if (hk === 'long') hair = P(`M${n(X(-0.5))} ${n(Y(6.4))}Q${n(X(-0.6))} ${n(Y(7.7))} ${n(X(0))} ${n(Y(7.66))}Q${n(X(0.6))} ${n(Y(7.7))} ${n(X(0.5))} ${n(Y(6.4))}L${n(X(0.36))} ${n(Y(6.5))}Q${n(X(0.42))} ${n(Y(7.3))} ${n(X(0))} ${n(Y(7.36))}Q${n(X(-0.42))} ${n(Y(7.3))} ${n(X(-0.36))} ${n(Y(6.5))}Z`, 'i');
  else if (hk === 'bun') hair = C(X(0), Y(7.72), 0.2 * u, 'i') + P(`M${n(X(-0.42))} ${n(Y(7.1))}Q${n(X(-0.46))} ${n(Y(7.62))} ${n(X(0))} ${n(Y(7.62))}Q${n(X(0.46))} ${n(Y(7.62))} ${n(X(0.42))} ${n(Y(7.1))}Q${n(X(0))} ${n(Y(7.5))} ${n(X(-0.42))} ${n(Y(7.1))}Z`, 'i');
  else if (hk === 'cap') hair = P(`M${n(X(-0.44))} ${n(Y(7.22))}Q${n(X(-0.44))} ${n(Y(7.68))} ${n(X(0))} ${n(Y(7.66))}Q${n(X(0.44))} ${n(Y(7.68))} ${n(X(0.44))} ${n(Y(7.22))}Z`, 'i') + P(`M${n(X(-0.5))} ${n(Y(7.22))}H${n(X(0.5))}`, 'ln w2');
  return { g: legL + legR + trunk + bag + armL + armR + neck + head + hair, head: [X(0), Y(7.08)] as Pt, u };
}

/** A paper sheet with typed lines on it, as an object: its hatched shadow, its edge, its text. */
export function sheet(x: number, y: number, w: number, h: number, o: { rot?: number; lines?: number; seed?: number; bars?: number; cls?: string; shadow?: number } = {}) {
  const r = rng(o.seed ?? 7), sh = o.shadow ?? 5;
  let inner = sh ? R(x + sh, y + sh, w, h, 'h2 nl') : '';
  inner += R(x, y, w, h, o.cls ?? 'sh');
  const rows = o.lines ?? Math.floor((h - 16) / 9);
  let bars = o.bars ?? 0;
  for (let i = 0; i < rows; i++) {
    const ly = y + 12 + i * ((h - 20) / Math.max(1, rows));
    const lw = (w - 18) * (0.55 + r() * 0.45);
    if (bars > 0 && r() < 0.4) { inner += R(x + 9, ly - 2.6, lw * 0.7, 5.2, 'i bar'); bars--; } else inner += P(`M${n(x + 9)} ${n(ly)}h${n(lw)}`, 'ln ty');
  }
  return G(inner, 'paper', o.rot ? `transform="rotate(${o.rot} ${n(x + w / 2)} ${n(y + h / 2)})"` : '');
}
