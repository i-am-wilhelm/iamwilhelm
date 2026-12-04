/**
 * The Only Sighted One: what every part of the picture needs to know. The
 * page's own script still owns the clock (the scroll marks, the easing,
 * the frame loop, the rail); each frame it hands the parameters here and
 * the parts draw from one shared scene.
 */
import { clamp01, hash, lerp, memo } from '../kit';

export type P = {
  dawn: number; ember: number; eagle: number; bird: number; veil: number; still: number;
  /** The liver held up as a mirror (Timaeus). */
  mirror: number;
  /** The two portions at Mecone. */
  mecone: number;
  /** How far down the slope the fennel stalk has been carried. */
  fire: number;
  /** How many hearths are lit in the valley, and how blurred they are. */
  hearths: number; blur: number;
  /** The two endings. */
  end: number;
};

export type Scene = {
  c: CanvasRenderingContext2D; W: number; H: number; P: P;
  /** Seconds, held at one value when the section holds still or motion is reduced. */
  t: number;
  /** True when nothing may move. */
  held: boolean;
  /** Daylight 0..1, and its square (the hot band arrives late). */
  d: number; dc: number;
  /** The horizon line. */
  hor: number;
  /** Where he stands, and the unit his body is measured in. */
  fx: number; fy: number; u: number;
  /** Phones: the picture lies under the text, so no line is drawn above half strength. */
  cap: number; tight: boolean;
  /** The massif's skyline, left to right, in pixels. */
  cliff: [number, number][];
  /** The two pins the wrists are chained to. */
  pinL: [number, number]; pinR: [number, number];
};

export const rgba = (r: number, g: number, b: number, a: number) => `rgba(${r | 0},${g | 0},${b | 0},${clamp01(a).toFixed(3)})`;
export const mixc = (a: number[], b: number[], t: number) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

/** The distant ranges: layer 0 is the near one, drawn last. Same lines the page has always had. */
export function ridgeY(S: { W: number; H: number }, x: number, layer: number) {
  const base = S.H * (layer ? 0.862 : 0.808), amp = S.H * (layer ? 0.03 : 0.052), u = x / Math.max(S.W, 1);
  return base - Math.sin(u * 3.4 + (layer ? 1.7 : 0.4)) * amp - Math.sin(u * 7.9 + (layer ? 3.9 : 2.2)) * amp * 0.46 - Math.sin(u * 15.1 + 1.1) * amp * 0.2;
}

/**
 * The skyline of the massif. Near the figure it is built in his own unit,
 * so the ledge, the pinnacle to his left and the wall to his right fit him
 * on any screen; beyond the wall it climbs to the edge of the frame. Each
 * span is then broken twice, so no run of it is a straight step.
 */
function skyline(W: number, H: number, fx: number, fy: number, u: number): [number, number][] {
  const near: [number, number, number][] = [
    [fx - 2.3 * u, H + 4, 0], [fx - 2.16 * u, fy + 1.5 * u, 1], [fx - 2.06 * u, fy + 0.35 * u, 1], [fx - 1.98 * u, fy - 1.2 * u, 1],
    [fx - 1.8 * u, fy - 3.05 * u, 1], [fx - 1.5 * u, fy - 2.72 * u, 1], [fx - 1.38 * u, fy - 1.2 * u, 1], [fx - 1.26 * u, fy - 0.12 * u, 1],
    [fx - 1.05 * u, fy, 0], [fx + 0.8 * u, fy, 1], [fx + 0.92 * u, fy - 0.8 * u, 1], [fx + 1.04 * u, fy - 1.8 * u, 1],
    [fx + 1.18 * u, fy - 2.8 * u, 1], [fx + 1.42 * u, fy - 3.14 * u, 1], [fx + 1.7 * u, fy - 3.24 * u, 1], [fx + 1.98 * u, fy - 3.36 * u, 1],
  ];
  const x0 = near[near.length - 1][0], y0 = near[near.length - 1][1];
  const far: [number, number, number][] = [];
  if (x0 < W) {
    const top = Math.min(y0 - H * 0.04, H * 0.17);
    for (const [s, k] of [[0.16, 0.05], [0.3, -0.035], [0.44, 0.03], [0.58, -0.06], [0.72, 0.012], [0.86, -0.05], [1.02, 0.01]]) far.push([lerp(x0, W, s), lerp(y0, top, Math.min(1, s)) + k * H, 1]);
  }
  let pts = near.concat(far);
  for (let pass = 0; pass < 2; pass++) {
    const out: [number, number, number][] = [];
    pts.forEach((p, i) => {
      if (i && p[2]) {
        const q = pts[i - 1], len = Math.hypot(p[0] - q[0], p[1] - q[1]);
        const k = (hash(i * 7.3 + pass * 31.7) - 0.5) * len * (pass ? 0.1 : 0.16);
        out.push([(p[0] + q[0]) / 2 - ((p[1] - q[1]) / (len || 1)) * k, (p[1] + q[1]) / 2 + ((p[0] - q[0]) / (len || 1)) * k, 1]);
      }
      out.push(p);
    });
    pts = out;
  }
  return pts.map((p) => [p[0], p[1]] as [number, number]);
}

export function makeScene(c: CanvasRenderingContext2D, W: number, H: number, P: P, timeMs: number, reduce: boolean): Scene {
  const d = clamp01(P.dawn), tight = W < 700;
  const u = Math.max(50, Math.min(120, Math.min(W, H) * 0.13));
  /* on a phone he stands a little further right, which leaves the valley some room */
  const fx = W * (tight ? 0.7 : 0.63), fy = H * 0.598;
  const held = reduce || P.still > 0.5;
  const cliff = memo(`sighted-cliff-${W}x${H}`, () => skyline(W, H, fx, fy, u));
  return {
    c, W, H, P, t: held ? 0.9 : Math.max(0, timeMs / 1000), held, d, dc: d * d, hor: H * 0.808, fx, fy, u,
    cap: tight ? 0.5 : 1, tight, cliff,
    pinL: [fx - 1.44 * u, fy - 2.5 * u], pinR: [fx + 1.16 * u, fy - 2.58 * u],
  };
}

/**
 * A part of the picture that only changes when the reader scrolls is
 * painted once into its own canvas and laid down from there until its
 * key changes. If no second canvas can be had, it is painted directly.
 */
const layers = new Map<string, { cv: HTMLCanvasElement; key: string }>();
export function layer(S: Scene, name: string, key: string, paint: (s: Scene) => void, box?: [number, number, number, number]) {
  const dpr = S.c.getTransform().a || 1;
  /* a part that keeps to one corner of the picture gets a canvas only as large as its box */
  const bx = box ? Math.floor(box[0]) : 0, by = box ? Math.floor(box[1]) : 0, bw = box ? Math.ceil(box[2]) : S.W, bh = box ? Math.ceil(box[3]) : S.H;
  if (!(bw >= 1 && bh >= 1 && bw < 8192 && bh < 8192)) return;
  const w = Math.round(bw * dpr), h = Math.round(bh * dpr);
  let L = layers.get(name);
  if (!L) { L = { cv: document.createElement('canvas'), key: '' }; layers.set(name, L); }
  const full = `${w}x${h}@${bx},${by}:${key}`;
  if (L.key !== full) {
    L.cv.width = w; L.cv.height = h;
    const c2 = L.cv.getContext('2d');
    if (!c2) { paint(S); return; }
    c2.setTransform(dpr, 0, 0, dpr, -bx * dpr, -by * dpr);
    paint({ ...S, c: c2 });
    L.key = full;
  }
  S.c.drawImage(L.cv, bx, by, bw, bh);
}

/** The massif as a closed path, for filling and for clipping. */
export function cliffPath(S: Scene) {
  const { c, H, W } = S;
  c.beginPath(); c.moveTo(S.cliff[0][0], H + 4);
  for (const [x, y] of S.cliff) c.lineTo(x, y);
  c.lineTo(W + 4, S.cliff[S.cliff.length - 1][1]); c.lineTo(W + 4, H + 4); c.closePath();
}
