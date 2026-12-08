/**
 * True Amazons, step V: the shapes of Echidna's human half, in the plate's
 * own units (viewBox 0 0 600 230). One list for two users: the component
 * sets them as the line drawing, the scene fills and lights the same
 * shapes on the canvas underneath, so the two register.
 *
 * She is drawn in the vase painter's manner: the head in profile toward
 * the mouth of the cave, the chest square to the viewer, one hand lifted
 * to whoever has come in, the other at her hip where the snake begins.
 * No DOM here: the component reads this file when the page is built.
 */
const f = (v: number) => (Math.round(v * 10) / 10).toString();

/** A finger or a thumb: a tapered capsule between two points. */
export function limb(ax: number, ay: number, ra: number, bx: number, by: number, rb: number) {
  const a = Math.atan2(by - ay, bx - ax), nx = -Math.sin(a), ny = Math.cos(a);
  return `M${f(ax + nx * ra)} ${f(ay + ny * ra)} L${f(bx + nx * rb)} ${f(by + ny * rb)} A${f(rb)} ${f(rb)} 0 0 0 ${f(bx - nx * rb)} ${f(by - ny * rb)} L${f(ax - nx * ra)} ${f(ay - ny * ra)} A${f(ra)} ${f(ra)} 0 0 0 ${f(ax + nx * ra)} ${f(ay + ny * ra)} Z`;
}

/** The filled shapes, back to front. */
export const FIG = {
  neck: 'M199.6 76 C200 80 199.6 84 199 87 C203 90.4 208 90.4 212 87 C211 82 210.6 77 211 71 L206 73.6 C204 76.2 202 77.4 199.6 78 Z',
  /* the dress: pinned at the shoulders, bloused over the girdle, its overfold to the hip */
  torso: 'M199 86.5 C195.5 88.2 191 89.4 187.4 91.4 C185.6 92.6 184.8 94.6 185.2 96.6 C186.2 100.6 187.6 103.4 188.4 106.4 C188.2 110 189.8 114.6 191.6 118.6 C192.8 121.2 193.4 123.2 193 125.2 C192.6 131 191.4 138 190.5 146 L220.5 146 C219.8 138 218.6 131 218.4 125.2 C218 123 219.2 120.6 220.6 118 C222.8 113.6 224.2 109.6 224 106 C224.8 103 226 100.4 226.6 96.6 C226.8 94.4 225.6 92.4 223.8 91.4 C220 89.4 215.6 88.2 212 86.5 C208 90 203 90 199 86.5 Z',
  /* the arm on the dark side, hanging, the hand at the hip */
  armFar: 'M224.6 91.2 C228 92 229.8 95.6 230.4 99.4 C231.6 105.6 232.8 111.4 233.6 116.4 C234 118.6 233.6 120.4 233 122 C231 127.6 228.4 133 225.8 138 L220.4 136.2 C222.4 130.6 224.6 124.6 225.8 119.4 C224.2 112 222.4 104.6 221 98 C220.6 95 222 92.2 224.6 91.2 Z',
  handFar: 'M220.2 135.8 L226 137.8 C225.4 140.8 223.6 143.8 221.4 146 L217 144.4 C218 141.4 219.2 138.4 220.2 135.8 Z ' + limb(217.8, 144.6, 1.05, 214.6, 150, 0.85) + ' ' + limb(219.5, 145.4, 1.05, 217.2, 151.2, 0.85) + ' ' + limb(221.1, 145.6, 1.05, 219.8, 151.4, 0.85),
  /* the arm toward the light, lifted, the palm open */
  armNear: 'M185.4 91.4 C182.6 93.4 180.4 96.2 178.4 98.8 C176.4 101.2 174.4 103.6 172.3 106 C169.6 101.6 166.8 97 164.4 92.8 L159 95.2 C160.4 103 164.4 110.6 168.8 114 C170.4 117.2 173.6 118.6 175.8 116.4 C180.6 110.6 186 104.4 190.6 99.6 C191.4 96.4 189.4 92.4 185.4 91.4 Z',
  handNear: 'M158.8 95.4 L164.6 92.8 C164.8 90.4 164.2 87.6 163 85.4 L155.4 87 C155.6 90.2 156.8 93.2 158.8 95.4 Z ' + limb(156.3, 87.2, 1.1, 152.8, 80, 0.85) + ' ' + limb(158.3, 86.4, 1.1, 155.8, 77.8, 0.85) + ' ' + limb(160.3, 86, 1.1, 159, 77.4, 0.85) + ' ' + limb(162.1, 86.2, 1.05, 162, 79, 0.85) + ' ' + limb(163.6, 90.4, 1.35, 167.6, 86, 0.95),
  face: 'M196.2 54.6 C194.6 56.6 193.5 59.4 193.3 61.4 L189.5 68 C189.5 69.2 190.6 69.7 192 69.5 L191.5 70.9 L192.6 71.7 L191.8 73.1 C192 73.9 192.6 74.3 193.2 74.5 C192.6 76.4 193.6 78.2 196 78.4 C199.6 78.6 203.4 77 206 73.6 C207.6 71.4 208.6 68.6 209 66 C211 60 208 53.6 201.6 52.8 C199.4 52.6 197.4 53.4 196.2 54.6 Z',
  hair: 'M195.8 55.2 C196.6 50.4 202.6 47.6 208.6 49 C213.6 50.2 216.8 54 217 58.6 C221 56.4 226 59 226 64 C226 69 221.2 71.6 217 69.4 C216 72.4 213.6 75 210.6 76.4 C210.8 72 209.4 68.4 207.2 66 C206 62.4 203.6 59.6 200.6 57.6 C199 56.4 197.4 55.4 195.8 55.2 Z',
};

export const EYE = 'M194.2 63.6 Q196.6 61.7 199.4 63.5 Q196.8 65 194.2 63.6 Z';
export const GIRDLE = 'M193 124.6 Q205.6 127.4 218.4 124.6 L218.6 129.4 Q205.6 132.2 192.8 129.4 Z';
export const HEM = 'M190.9 141.5 L220.1 141.5 L220.5 146 L190.5 146 Z';
export const FILLET = 'M198.4 52.9 C203.4 54.2 210.6 57.6 215 62.4';

/** The cloth hanging between the shoulder pins, in loops: [x left, y, x right, how far it dips]. */
export const DRAPE: [number, number, number, number][] = [[193, 91.6, 218.4, 6.4], [189.8, 96.4, 222.2, 14.6], [190.6, 108.6, 222.6, 12.4]];
/** The overfold below the girdle, in pleats: [x at the top, x at the hem]. */
export const PLEATS: [number, number][] = [[196.6, 195], [200.6, 199.6], [204.6, 204.4], [208.4, 209], [212.2, 213.6], [215.6, 217.6]];
const drape = ([x0, y, x1, dip]: [number, number, number, number]) => `M${f(x0)} ${f(y)} Q${f((x0 + x1) / 2 - 1)} ${f(y + dip)} ${f(x1)} ${f(y)}`;

/** Incised lines: dark, on the lit shapes. */
export const DARK: string[] = [
  EYE,
  'M193.6 60.9 Q196.8 59.1 200.6 60.5',
  'M191 68.2 Q192.2 68 192.6 69 M192.5 71.8 L195 71.2',
  'M206.6 64.2 C208.4 64.4 208.6 67.2 207 68.4',
  'M199.8 78.2 C202.6 77.4 204.8 75.6 206.2 73.4',
  'M193 124.6 Q205.6 127.4 218.4 124.6 M192.8 129.4 Q205.6 132.2 218.6 129.4',
  PLEATS.map(([a, b]) => `M${f(a)} 131.4 L${f(b)} 141.5`).join(' '),
  'M190.9 141.5 L220.1 141.5 M190.5 146 l3 2.2 l3 -2.2 l3 2.2 l3 -2.2 l3 2.2 l3 -2.2 l3 2.2 l3 -2.2 l3 2.2 l3 -2.2',
];
/** The loops of the cloth across her chest: finer than the rest. */
export const SOFT: string[] = DRAPE.map(drape);
/** Lines of light: the hair's strands, the knot, the lock in front of the ear. */
export const LIGHT: string[] = [
  'M197.6 54.4 C202 51 209 50.6 214 55',
  'M200.6 57.2 C205 55.8 211 57.2 214.6 60.8',
  'M218 60.4 C221 59 224.4 61.4 224.2 64.6 M218.4 67.6 C220.6 68.6 223 67.6 224 65.8',
  'M209 67 C210.4 69.6 210.8 72.6 210.4 75.4',
];
