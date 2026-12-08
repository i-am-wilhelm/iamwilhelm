/**
 * True Amazons: the shape of a Scythian bow at a given draw, 0 (strung, at
 * rest) to 1 (full draw). The archer is to the left; the arrow points
 * right. Two curves either side of a grip set back toward the string, the
 * tips turned away. As it is drawn the tips come back and in, and the
 * curves close. Below 0 the bow is slack: unstrung, or its string gone,
 * the limbs sprung forward.
 *
 * All of the bow's geometry is here, so string, limbs and arrow stay
 * registered wherever they are drawn: `bowShape` gives the path strings
 * the component and bowplay.ts set on the svg, `bowGeom` and `limbPoints`
 * give the same shape as numbers for the painted bow (scene-bow.ts).
 */
export type BowGeom = {
  /** The upper nock; the lower is its mirror in y = 95. */
  tx: number; ty: number;
  /** The grip, and how far forward the limb swells. */
  gx: number; bx: number;
  /** Where the fingers hold the string, on y = 95. */
  nx: number;
};

export function bowGeom(draw: number): BowGeom {
  const p = isFinite(draw) ? Math.max(-0.6, Math.min(1, draw)) : 0;
  return { tx: 214 - 30 * p, ty: 20 + 16 * p, gx: 228 + 3 * p, bx: 252 - 8 * p, nx: 214 - 64 * Math.max(0, p) };
}

/** The upper limb's middle line from its tip to the grip, as points. Mirror in y = 95 for the lower limb. */
export function limbPoints(g: BowGeom, n = 30): [number, number][] {
  const { tx, ty, gx, bx } = g, out: [number, number][] = [];
  const q = (a: number, b: number, c: number, t: number) => (1 - t) * (1 - t) * a + 2 * (1 - t) * t * b + t * t * c;
  const cu = (a: number, b: number, c: number, d: number, t: number) => { const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d; };
  const n1 = Math.max(3, Math.round(n * 0.18)), n2 = Math.max(4, Math.round(n * 0.4)), n3 = Math.max(4, n - n1 - n2);
  for (let i = 0; i < n1; i++) { const t = i / n1; out.push([q(tx + 11, tx - 2, tx, t), q(ty - 9, ty - 7, ty + 2, t)]); }
  for (let i = 0; i < n2; i++) { const t = i / n2; out.push([cu(tx, tx + 10, bx + 6, bx, t), cu(ty + 2, ty + 18, ty + 22, ty + 42, t)]); }
  for (let i = 0; i <= n3; i++) { const t = i / n3; out.push([cu(bx, bx - 4, gx + 3, gx, t), cu(ty + 42, 80, 84, 89, t)]); }
  return out;
}

export function bowShape(draw: number) {
  const p = draw > 0 && isFinite(draw) ? Math.min(1, draw) : 0;
  const f = (n: number) => n.toFixed(1);
  const { tx, ty, gx, bx, nx } = bowGeom(p);
  const limb = (s: number) => {
    const y = (v: number) => f(95 + s * (v - 95));
    return `M${f(tx + 11)} ${y(ty - 9)} Q${f(tx - 2)} ${y(ty - 7)} ${f(tx)} ${y(ty + 2)} C${f(tx + 10)} ${y(ty + 18)} ${f(bx + 6)} ${y(ty + 22)} ${f(bx)} ${y(ty + 42)} C${f(bx - 4)} ${y(80)} ${f(gx + 3)} ${y(84)} ${f(gx)} ${y(89)}`;
  };
  return {
    limbs: limb(1) + ' ' + limb(-1),
    grip: `M${f(gx)} 88 L${f(gx)} 102`,
    cord: `M${f(tx)} ${f(ty + 2)} L${f(nx)} 95 L${f(tx)} ${f(190 - ty - 2)}`,
    /* the arrow rides the string: how far left of rest its nock sits */
    dx: nx - 150,
  };
}
