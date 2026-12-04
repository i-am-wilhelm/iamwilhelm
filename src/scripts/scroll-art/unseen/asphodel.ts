/**
 * The Unseen One: asphodel. Near the door a plant is a plant: a tall bare
 * spike out of a tuft of narrow leaves, its upper half set with six-rayed
 * star flowers, buds at the tip. Far down the hall it is a pale dot.
 */
const PALE = '185,180,166', STALK = '120,118,105';

/** One spike standing on (x, y); `s` is the size of a far dot at this depth, so the plant is about 14 s tall. */
export function asphodel(c: CanvasRenderingContext2D, x: number, y: number, s: number, a: number, seed: number) {
  if (s <= 0.2 || a <= 0.003) return;
  const rnd = (k: number) => { const v = Math.sin((seed + k) * 127.1) * 43758.5453; return v - Math.floor(v); };
  const H = s * (11 + rnd(1) * 5), lean = (rnd(2) - 0.5) * s * 3.2;
  const at = (k: number): [number, number] => [x + lean * k * k, y - H * k];
  c.lineCap = 'round';
  /* the tuft */
  c.beginPath();
  for (let i = 0; i < 4; i++) {
    const d = (i - 1.5) / 1.5, lh = H * (0.2 + rnd(3 + i) * 0.14);
    c.moveTo(x, y); c.quadraticCurveTo(x + d * s * 1.2, y - lh * 0.7, x + d * s * 3.4, y - lh);
  }
  c.strokeStyle = 'rgba(' + STALK + ',' + (a * 0.55).toFixed(3) + ')'; c.lineWidth = Math.max(0.7, s * 0.32); c.stroke();
  /* the stalk */
  const [tx, ty] = at(1);
  c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x, y - H * 0.5, tx, ty);
  c.strokeStyle = 'rgba(' + STALK + ',' + (a * 0.8).toFixed(3) + ')'; c.lineWidth = Math.max(0.7, s * 0.34); c.stroke();
  /* the stars, opening from the bottom of the raceme up; the tip is still in bud */
  const n = 6 + Math.floor(rnd(9) * 3);
  c.beginPath();
  for (let i = 0; i < n; i++) {
    const k = 0.48 + (i / n) * 0.5, [px, py] = at(k);
    const side = i % 2 ? 1 : -1, r = s * (1.25 - (i / n) * 0.75);
    const fx = px + side * s * (1.5 - (i / n) * 0.8), fy = py - s * 0.3;
    c.moveTo(px, py); c.lineTo(fx, fy);
    if (i > n - 3) { c.moveTo(fx + r * 0.4, fy); c.arc(fx, fy, Math.max(0.3, r * 0.4), 0, 6.283); continue; }
    for (let q = 0; q < 3; q++) {
      const th = rnd(20 + i) * 3.14 + (q * Math.PI) / 3;
      c.moveTo(fx - Math.cos(th) * r, fy - Math.sin(th) * r * 0.8); c.lineTo(fx + Math.cos(th) * r, fy + Math.sin(th) * r * 0.8);
    }
  }
  c.strokeStyle = 'rgba(' + PALE + ',' + a.toFixed(3) + ')'; c.lineWidth = Math.max(0.6, s * 0.26); c.stroke();
}
