/**
 * True Amazons: the shape of a Scythian bow at a given draw, 0 (strung, at
 * rest) to 1 (full draw). The archer is to the left; the arrow points
 * right. Two curves either side of a grip set back toward the string, the
 * tips turned away. As it is drawn the tips come back and in, and the
 * curves close. Shared by the component, which draws it at rest, and the
 * script, which redraws it as the page's meter fills.
 */
export function bowShape(draw: number) {
  const p = draw > 0 && isFinite(draw) ? Math.min(1, draw) : 0;
  const f = (n: number) => n.toFixed(1);
  const tx = 214 - 30 * p, ty = 20 + 16 * p;   /* the upper nock */
  const gx = 228 + 3 * p;                      /* the grip */
  const bx = 252 - 8 * p;                      /* how far forward the limb swells */
  const limb = (s: number) => {
    const y = (v: number) => f(95 + s * (v - 95));
    return `M${f(tx + 11)} ${y(ty - 9)} Q${f(tx - 2)} ${y(ty - 7)} ${f(tx)} ${y(ty + 2)} C${f(tx + 10)} ${y(ty + 18)} ${f(bx + 6)} ${y(ty + 22)} ${f(bx)} ${y(ty + 42)} C${f(bx - 4)} ${y(80)} ${f(gx + 3)} ${y(84)} ${f(gx)} ${y(89)}`;
  };
  const nx = 214 - 64 * p;                     /* where the fingers hold the string */
  return {
    limbs: limb(1) + ' ' + limb(-1),
    grip: `M${f(gx)} 88 L${f(gx)} 102`,
    cord: `M${f(tx)} ${f(ty + 2)} L${f(nx)} 95 L${f(tx)} ${f(190 - ty - 2)}`,
    /* the arrow rides the string: how far left of rest its nock sits */
    dx: nx - 150,
  };
}
