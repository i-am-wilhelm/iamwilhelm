/**
 * The Unseen One: the throne. A mass, not a diagram: a tall back, two arms,
 * a seat, a stepped dais, all one black body with the light behind it, so
 * only its edge is lit. `u` is the half-width of the back; (x, y) is the
 * front of the seat, where the mirror is set.
 */
const BONE = '217,210,199';

/** The outer contour, as [x, y] in units of u, left side; the right is its mirror. */
const SIDE: [number, number][] = [
  [-1.55, 1.25], [-1.55, 1.09], [-1.3, 1.09], [-1.3, 0.93], [-1.05, 0.93], [-1.05, 0.77],
  [-0.95, 0.77], [-0.95, -0.1], [-0.88, -0.2], [-0.62, -0.2], [-0.5, -0.2], [-0.44, -2.3],
];

export function thronePath(c: CanvasRenderingContext2D, x: number, y: number, u: number) {
  c.beginPath();
  SIDE.forEach(([px, py], i) => { if (i) c.lineTo(x + px * u, y + py * u); else c.moveTo(x + px * u, y + py * u); });
  for (let i = SIDE.length - 1; i >= 0; i--) c.lineTo(x - SIDE[i][0] * u, y + SIDE[i][1] * u);
  c.closePath();
}

/** What a chisel leaves inside the outline: the seat's front edge, the arms' inner faces, the steps. */
function inner(c: CanvasRenderingContext2D, x: number, y: number, u: number) {
  c.beginPath();
  c.moveTo(x - 0.62 * u, y + 0.2 * u); c.lineTo(x + 0.62 * u, y + 0.2 * u);
  for (const s of [-1, 1]) { c.moveTo(x + s * 0.62 * u, y - 0.2 * u); c.lineTo(x + s * 0.62 * u, y + 0.77 * u); }
  c.moveTo(x - 1.05 * u, y + 0.93 * u); c.lineTo(x + 1.05 * u, y + 0.93 * u);
  c.moveTo(x - 1.3 * u, y + 1.09 * u); c.lineTo(x + 1.3 * u, y + 1.09 * u);
}

/** The bloom of sourceless light, drawn before whatever stands in front of it. */
export function throneLight(c: CanvasRenderingContext2D, x: number, y: number, u: number, a = 1) {
  const r = Math.max(1, u * 6.2), cy = y - u * 1.3;
  const g = c.createRadialGradient(x, cy, 0, x, cy, r);
  g.addColorStop(0, 'rgba(' + BONE + ',' + (0.3 * a).toFixed(3) + ')');
  g.addColorStop(0.22, 'rgba(' + BONE + ',' + (0.13 * a).toFixed(3) + ')');
  g.addColorStop(0.55, 'rgba(' + BONE + ',' + (0.04 * a).toFixed(3) + ')');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.fillRect(x - r, cy - r, r * 2, r * 2);
}

/** The throne itself. `p` 0..1 draws the outline in (for the page that grows one); `mass` fills it black. */
export function throne(c: CanvasRenderingContext2D, x: number, y: number, u: number, o: { a?: number; mass?: boolean; mirror?: boolean; p?: number } = {}) {
  if (u <= 0.5) return;
  const a = o.a ?? 1, p = o.p ?? 1;
  if (a <= 0.003 || p <= 0) return;
  c.save();
  c.lineJoin = 'round'; c.lineCap = 'round';
  thronePath(c, x, y, u);
  if (o.mass !== false) { c.fillStyle = '#000'; c.fill(); }
  if (p < 1) { const len = u * 22; c.setLineDash([len * p, len]); }
  c.strokeStyle = 'rgba(' + BONE + ',' + (0.12 * a).toFixed(3) + ')'; c.lineWidth = 4.5; c.stroke();
  c.strokeStyle = 'rgba(' + BONE + ',' + (0.62 * a).toFixed(3) + ')'; c.lineWidth = 1.2; c.stroke();
  c.setLineDash([]);
  if (p >= 0.7) {
    inner(c, x, y, u);
    c.strokeStyle = 'rgba(' + BONE + ',' + (0.22 * a * ((p - 0.7) / 0.3)).toFixed(3) + ')'; c.lineWidth = 1; c.stroke();
  }
  if (o.mirror !== false && p >= 1) {
    /* the mirror in the seat: a slit of pure black with one edge of light */
    c.fillStyle = '#000'; c.fillRect(x - 0.5 * u, y + 0.27 * u, u, 0.36 * u);
    c.beginPath(); c.moveTo(x - 0.5 * u, y + 0.27 * u); c.lineTo(x + 0.5 * u, y + 0.27 * u);
    c.strokeStyle = 'rgba(' + BONE + ',' + (0.9 * a).toFixed(3) + ')'; c.lineWidth = 1.1; c.stroke();
  }
  c.restore();
}
