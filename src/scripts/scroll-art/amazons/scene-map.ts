/**
 * True Amazons, the depth pass: the chart of the drift (step II).
 *
 * A canvas under the map's line drawing and a second over it, painted in
 * the svg's own units (600 wide, from 30 above its old top edge to 30 below
 * its old bottom). Under the coast line: land, water, river, marsh, names.
 * Over it: the ships and the nearest reeds, so a hull passing the strait
 * is in front of the shore it passes.
 *
 *   land    in relief, lit from the north-west: the Pontic hills behind the
 *           Thermodon and the Caucasus at the east as hatched mounds with a
 *           lit flank, a shadow flank and a cast shadow; the steppe north
 *           of the sea as grass; a beach, a lit rim and a shadowed rim
 *           where land meets water.
 *   water   the sea in soundings, paler band by band toward the shore, the
 *           shore line itself, the land's shadow on it, and a slow swell
 *           crossing the open water.
 *   river   the Thermodon with two banks and a tributary, widening to its
 *           mouth, silt fanning into the sea.
 *   marsh   the head of the Maeotis: standing water, mud bars, reeds far,
 *           middle and near, the near ones moving.
 *   ships   three, under sail, with wakes and reflections. They ride the
 *           line of the drift as the scroll brings the plate through the
 *           screen: at the Thermodon as it comes up from below, in the
 *           marsh as it leaves at the top, and back again.
 *   names   the places the lede gives, lettered by hand: Black Sea,
 *           Thermodon, Maeotis, Scythians.
 *
 * Under reduced motion nothing loops; the ships still follow the scroll,
 * because that is position, not time.
 */
import { TAU, cache, clamp01, hash, lerp, line, noise, reduce, seg, smooth } from '../kit';
import { BONE, BRONZE, BRONZE_HI, VERD, VERD_HI, live, mix, rgba, type Frame } from './paint';

const wrap = document.querySelector<HTMLElement>('.amazons .mapwrap');
const cv = document.querySelector<HTMLCanvasElement>('#map-art');
const cvOver = document.querySelector<HTMLCanvasElement>('#map-over');
const coastEl = wrap?.querySelector<SVGPathElement>('.coast') ?? null;

if (wrap && cv && coastEl && typeof Path2D === 'function') {
  const sea = new Path2D(coastEl.getAttribute('d') || '');
  const Y0 = -30, VH = 330;
  /* the drift, the river and its tributary, as pen lines that can be asked for a point and a heading */
  const drift = line().M(386, 200).C(380, 184, 402, 170, 396, 152).C(392, 136, 420, 128, 416, 112).C(414, 100, 432, 96, 430, 84).C(430, 72, 448, 66, 458, 58);
  const river = line().M(352, 304).C(346, 288, 374, 282, 368, 266).C(376, 252, 362, 244, 372, 232).C(380, 224, 376, 216, 384, 208);
  const trib = line().M(326, 300).C(340, 284, 346, 274, 352, 262).C(356, 250, 366, 248, 372, 232);
  /* a point is tested against the coast on a plain context, where the path's units are the context's own */
  const probe = document.createElement('canvas').getContext('2d');
  const inSea = (x: number, y: number) => !!probe && probe.isPointInPath(sea, x, y);
  const FACE = '"Bodoni Moda","Didot",Georgia,serif';
  let fonts = 0;

  const soft = (c: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, a: number, rot = 0, rgb = '0,0,0') => {
    if (a <= 0.004 || !(rx > 0) || !(ry > 0)) return;
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(rx, ry);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, rgba(rgb, a)); g.addColorStop(0.6, rgba(rgb, a * 0.75)); g.addColorStop(1, rgba(rgb, 0));
    c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore();
  };

  /* ---- a hill as the old charts draw one: a mound, lit on the west flank, hatched on the east, its shadow on the ground ---- */
  function hill(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, seed: number) {
    const px = x - w * (0.12 + 0.2 * hash(seed)), py = y - h;
    soft(c, x + w * 0.62, y + 0.4, w * 0.95, h * 0.26, 0.42, 0.05);
    const shape = () => { c.beginPath(); c.moveTo(x - w, y); c.bezierCurveTo(x - w * 0.62, y - h * 0.2, px - w * 0.4, py + h * 0.02, px, py); c.bezierCurveTo(px + w * 0.42, py + h * 0.02, x + w * 0.6, y - h * 0.26, x + w, y); c.closePath(); };
    const g = c.createLinearGradient(x - w, 0, x + w, 0);
    g.addColorStop(0, 'rgb(142,110,60)'); g.addColorStop(0.34, 'rgb(190,152,86)'); g.addColorStop(0.46, 'rgb(104,82,48)'); g.addColorStop(0.56, 'rgb(62,50,31)'); g.addColorStop(1, 'rgb(40,33,22)');
    shape(); c.fillStyle = g; c.fill();
    const g2 = c.createLinearGradient(0, py, 0, y); g2.addColorStop(0, 'rgba(255,236,190,.16)'); g2.addColorStop(0.5, 'rgba(0,0,0,0)'); g2.addColorStop(1, 'rgba(10,8,5,.4)');
    c.fillStyle = g2; c.fill();
    /* the ridge coming down toward the reader, then the hatching of the shadow flank */
    c.beginPath(); c.moveTo(px, py); c.quadraticCurveTo(px + w * 0.16, py + h * 0.5, px + w * 0.06, y);
    c.strokeStyle = 'rgba(10,8,5,.7)'; c.lineWidth = 0.7; c.stroke();
    c.beginPath();
    const nh = Math.max(3, Math.round(w / 2.6));
    for (let i = 1; i <= nh; i++) {
      const u = i / (nh + 0.6), tx = px + (x + w - px) * u * 0.96, ty = py + (y - py) * Math.pow(u, 1.5) + h * 0.06;
      c.moveTo(tx, ty); c.quadraticCurveTo(tx + w * 0.05, (ty + y) / 2, tx - w * 0.04 + w * 0.1 * u, y - 0.4);
    }
    c.strokeStyle = 'rgba(8,6,4,.8)'; c.lineWidth = 0.6; c.stroke();
    c.beginPath();
    for (let i = 1; i <= 2; i++) { const u = i / 3, tx = px - (px - (x - w)) * u, ty = py + (y - py) * Math.pow(u, 1.3) + h * 0.1; c.moveTo(tx, ty); c.lineTo(tx - w * 0.07, ty + (y - ty) * 0.55); }
    c.strokeStyle = 'rgba(255,232,180,.4)'; c.lineWidth = 0.5; c.stroke();
    shape(); c.strokeStyle = 'rgba(10,8,5,.8)'; c.lineWidth = 0.75; c.stroke();
  }

  /* ---- a river: a tapered band of water between two banks ---- */
  function stream(c: CanvasRenderingContext2D, ln: ReturnType<typeof line>, w0: number, w1: number, n: number) {
    const L: number[][] = [], R: number[][] = [];
    for (let i = 0; i <= n; i++) {
      const f = i / n, p = ln.at(f), w = lerp(w0, w1, Math.pow(f, 1.6)) / 2, nx = -Math.sin(p[2]), ny = Math.cos(p[2]);
      L.push([p[0] + nx * w, p[1] + ny * w, nx, ny]); R.push([p[0] - nx * w, p[1] - ny * w, -nx, -ny]);
    }
    /* the valley it has cut */
    c.beginPath(); for (let i = 0; i <= n; i++) { const p = ln.at(i / n); if (i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }
    c.strokeStyle = 'rgba(10,8,5,.3)'; c.lineWidth = w1 + 5; c.stroke();
    c.strokeStyle = 'rgba(10,8,5,.28)'; c.lineWidth = w1 + 2.4; c.stroke();
    const body = () => { c.beginPath(); L.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); for (let i = n; i >= 0; i--) c.lineTo(R[i][0], R[i][1]); c.closePath(); };
    body(); c.strokeStyle = 'rgba(214,184,120,.55)'; c.lineWidth = 2.6; c.stroke();
    c.fillStyle = 'rgb(70,148,128)'; c.fill();
    c.strokeStyle = 'rgba(8,10,8,.9)'; c.lineWidth = 0.8; c.stroke();
    /* light down the middle of the water */
    c.beginPath(); for (let i = 2; i <= n; i++) { const p = ln.at(i / n); if (i > 2) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }
    c.strokeStyle = rgba(mix(VERD_HI, BONE, 0.5), 0.75); c.lineWidth = Math.max(0.5, w1 * 0.22); c.stroke();
    /* the banks, ticked as an engraver ticks them */
    c.beginPath();
    for (let i = 1; i < n; i++) for (const S of [L, R]) { const p = S[i], len = 1.6 + hash(i * 3.3 + p[0]) * 1.8; c.moveTo(p[0] + p[2] * 0.5, p[1] + p[3] * 0.5); c.lineTo(p[0] + p[2] * (0.5 + len), p[1] + p[3] * (0.5 + len) + 0.6); }
    c.strokeStyle = 'rgba(10,8,5,.55)'; c.lineWidth = 0.5; c.stroke();
  }

  /* ---- a name, lettered by hand: each letter set on its own, a little off true, inked dark behind ---- */
  function name(c: CanvasRenderingContext2D, text: string, cx: number, cy: number, size: number, maxW: number, o: { track?: number; arc?: number; rgb?: string; a?: number; caps?: boolean; seed?: number } = {}) {
    c.save();
    c.font = 'italic 700 ' + size.toFixed(2) + 'px ' + FACE;
    c.textBaseline = 'alphabetic'; c.textAlign = 'center'; c.lineJoin = 'round';
    const chars = Array.from(text), ws = chars.map((ch) => c.measureText(ch).width), nat = ws.reduce((a, b) => a + b, 0);
    const track = Math.max(size * 0.02, Math.min(size * (o.track ?? 0.08), (maxW - nat) / Math.max(1, chars.length - 1)));
    const total = nat + track * (chars.length - 1), seed = o.seed ?? 1, rgb = o.rgb ?? BONE, a = o.a ?? 0.95;
    let x = cx - total / 2;
    for (let pass = 0; pass < 2; pass++) {
      x = cx - total / 2;
      chars.forEach((ch, i) => {
        const u = total > 0 ? (x + ws[i] / 2 - (cx - total / 2)) / total : 0.5;
        const y = cy - (o.arc ?? 0) * Math.sin(Math.PI * u) + (hash(i * 7.3 + seed) - 0.5) * size * 0.07;
        const rot = -(o.arc ?? 0) * Math.PI * Math.cos(Math.PI * u) / Math.max(1, total) + (hash(i * 3.9 + seed * 2) - 0.5) * 0.07;
        c.save(); c.translate(x + ws[i] / 2, y); c.rotate(rot);
        if (ch !== ' ') {
          if (pass === 0) { c.strokeStyle = 'rgba(9,10,8,.82)'; c.lineWidth = size * 0.3; c.strokeText(ch, 0, 0); }
          else { c.fillStyle = rgba(rgb, a); c.fillText(ch, 0, 0); c.strokeStyle = rgba(rgb, a * 0.9); c.lineWidth = size * 0.045; c.strokeText(ch, 0, 0); }
        }
        c.restore();
        x += ws[i] + track;
      });
    }
    c.restore();
  }

  /* ---- reeds: a clump of stems, some with a head ---- */
  function reeds(c: CanvasRenderingContext2D, x: number, y: number, h: number, n: number, sway: number, stem: string, head: string, lw: number, seed: number) {
    c.beginPath();
    const tips: number[][] = [];
    for (let j = 0; j < n; j++) {
      const u = n > 1 ? j / (n - 1) - 0.5 : 0, hh = h * (0.62 + 0.38 * hash(seed + j * 2.3)), bx = x + u * h * 0.42, tx = bx + u * h * 0.5 + sway * (0.6 + 0.4 * hash(seed + j)), ty = y - hh;
      c.moveTo(bx, y); c.quadraticCurveTo(bx + u * h * 0.1, y - hh * 0.6, tx, ty);
      if (hash(seed * 1.7 + j * 5.1) > 0.45) tips.push([tx, ty, bx + u * h * 0.1, y - hh * 0.6, hh]);
    }
    c.strokeStyle = stem; c.lineWidth = lw; c.stroke();
    c.beginPath();
    for (const t of tips) { const dx = t[0] - t[2], dy = t[1] - t[3], l = Math.hypot(dx, dy) || 1; c.moveTo(t[0] - (dx / l) * t[4] * 0.3, t[1] - (dy / l) * t[4] * 0.3); c.lineTo(t[0] - (dx / l) * t[4] * 0.06, t[1] - (dy / l) * t[4] * 0.06); }
    c.strokeStyle = head; c.lineWidth = lw * 2.3; c.stroke();
  }
  /* where the marsh's reeds stand: far along the north shore, middle in the water, near along the south shore and the head */
  const FAR = [[452, 44, 7], [466, 37, 7], [481, 31, 7.5], [497, 27, 7], [512, 26, 7], [527, 28, 6.5], [540, 20, 6.5], [551, 30, 6], [536, 40, 6.5], [439, 54, 6.5], [560, 14, 6], [520, 14, 6]];
  const MID = [[470, 50, 10], [487, 42, 10.5], [502, 37, 10], [516, 36, 9.5], [455, 60, 9.5], [531, 33, 9]];
  const NEAR = [[447, 77, 14], [463, 70, 15.5], [479, 62, 16], [495, 55, 15], [509, 49, 14.5], [522, 44, 13.5], [536, 46, 12.5], [548, 40, 11.5]];
  /* standing water: pools beyond the head of the lake, and flats inside it */
  const POOLS = [[536, 27, 9, 3.2], [553, 36, 8, 2.8], [524, 17, 7, 2.4], [559, 22, 6.5, 2.2], [545, 12, 6, 2]];
  const FLATS = [[476, 46, 13, 3.6], [498, 40, 12, 3.4], [461, 60, 11, 3.2], [512, 33, 9, 2.8], [486, 56, 9, 2.6]];

  /* ---- everything that holds still ---- */
  function chart(c: CanvasRenderingContext2D, px: number) {
    c.lineJoin = 'round'; c.lineCap = 'round';
    /* the land, lit from the north-west */
    let g = c.createLinearGradient(0, Y0, 600, Y0 + VH);
    g.addColorStop(0, 'rgb(96,76,42)'); g.addColorStop(0.45, 'rgb(66,54,32)'); g.addColorStop(1, 'rgb(38,32,21)');
    c.fillStyle = g; c.fillRect(0, Y0, 600, VH);
    for (let i = 0; i < 120; i++) soft(c, hash(i * 1.7) * 600, Y0 + hash(i * 2.9 + 1) * VH, 12 + hash(i + 3) * 30, 8 + hash(i * 3.1) * 16, 0.09, hash(i) * 3, i % 2 ? '150,118,64' : '12,10,6');
    c.fillStyle = 'rgba(10,8,5,.35)';
    for (let i = 0; i < 520; i++) c.fillRect(hash(i * 1.31) * 600, Y0 + hash(i * 2.77 + 4) * VH, 0.7, 0.7);
    /* the steppe north of the sea: grass in rows, as flat as the south is steep */
    c.beginPath();
    for (let i = 0; i < 300; i++) {
      const x = hash(i * 1.9 + 2) * 600, y = Y0 + 4 + hash(i * 3.7 + 5) * 150;
      if (y > 120 - x * 0.04 || inSea(x, y) || inSea(x, y + 5)) continue;
      const l = 1.6 + hash(i) * 2.2;
      c.moveTo(x - 1.4, y); c.lineTo(x - 2, y - l); c.moveTo(x, y); c.lineTo(x + 0.2, y - l * 1.3); c.moveTo(x + 1.4, y); c.lineTo(x + 2.2, y - l);
    }
    c.strokeStyle = 'rgba(16,13,8,.6)'; c.lineWidth = 0.5; c.stroke();
    c.beginPath();
    for (let i = 0; i < 40; i++) { const x = hash(i * 5.9 + 1) * 600, y = Y0 + 6 + hash(i * 2.3 + 9) * 110; if (y > 100 - x * 0.04 || inSea(x, y + 3)) continue; c.moveTo(x - 5 - hash(i) * 8, y + 2); c.lineTo(x + 5 + hash(i + 1) * 8, y + 2); }
    c.strokeStyle = 'rgba(226,196,130,.16)'; c.lineWidth = 0.5; c.stroke();

    /* hills: the Pontic range behind the Thermodon, the Caucasus at the east, the Crimea's own, Thrace at the west */
    const hills: number[][] = [];
    const put = (x: number, y: number, w: number, h: number) => { if (!inSea(x, y - h - 2) && !inSea(x - w, y - 1) && !inSea(x + w, y - 1) && !inSea(x, y - 2)) hills.push([x, y, w, h, hills.length + 1]); };
    for (let r = 0; r < 4; r++) {
      const y = 240 + r * 19;
      for (let x = 52 + (r % 2) * 13; x < 600; x += 19 + hash(x + r) * 19) {
        const rv = river.at(clamp01((y - 304) / (208 - 304)))[0], tv = trib.at(clamp01((y - 300) / (232 - 300)))[0];
        if (Math.abs(x - rv) < 13 || (y > 236 && Math.abs(x - tv) < 11)) continue;
        if (x > 402 && x < 538 && y < 256) continue; /* the river's name goes here */
        const big = (0.6 + 0.75 * noise(x * 0.021 + r * 1.7)) * (x < 180 ? 0.8 : 1);
        put(x, y + (hash(x * 1.3 + r) - 0.5) * 10, (10 + hash(x + r * 3) * 6) * big, (7 + hash(x * 2.1 + r) * 9) * big);
      }
    }
    for (let i = 0; i < 12; i++) put(556 + hash(i * 2.1) * 40, 118 + i * 9.5 + hash(i) * 5, 9 + hash(i + 2) * 6, 9 + hash(i * 3.3) * 9);
    for (let i = 0; i < 7; i++) put(18 + hash(i * 2.7) * 36, 96 + i * 17 + hash(i) * 6, 8 + hash(i + 4) * 5, 6 + hash(i * 1.9) * 6);
    put(338, 112, 6.5, 6); put(352, 121, 8, 7.5); put(368, 114, 7, 6); put(386, 104, 6, 5);
    hills.sort((a, b) => a[1] - b[1]).forEach((h) => hill(c, h[0], h[1], h[2], h[3], h[4]));

    /* the two streams of the Thermodon */
    stream(c, trib, 1, 2.8, 22);
    stream(c, river, 1.4, 6.4, 30);

    /* where land meets water: a beach, and the rim of the land lit or in shadow by which way it faces */
    const land = new Path2D(); land.rect(-10, Y0 - 10, 620, VH + 20); land.addPath(sea);
    c.save(); c.clip(land, 'evenodd');
    c.strokeStyle = 'rgba(200,164,98,.2)'; c.lineWidth = 9; c.stroke(sea);
    c.strokeStyle = 'rgba(226,196,130,.3)'; c.lineWidth = 3.6; c.stroke(sea);
    c.save(); c.translate(1.7, 1.9); c.strokeStyle = 'rgba(255,230,170,.42)'; c.lineWidth = 1.7; c.stroke(sea); c.restore();
    c.save(); c.translate(-1.9, -2.1); c.strokeStyle = 'rgba(10,8,5,.5)'; c.lineWidth = 2.6; c.stroke(sea); c.restore();
    c.restore();

    /* the sea: deep in the middle, sounded paler band by band to the shore, each band ruled off */
    c.save(); c.clip(sea);
    const deep = '9,31,34', shal = '74,150,128';
    g = c.createLinearGradient(60, 40, 540, 230); g.addColorStop(0, 'rgb(14,44,44)'); g.addColorStop(1, 'rgb(' + deep + ')');
    c.fillStyle = g; c.fillRect(0, Y0, 600, VH);
    const offs = [44, 32, 22, 14, 8, 3.6];
    offs.forEach((o, i) => {
      const u = (i + 1) / offs.length;
      c.lineWidth = o * 2; c.strokeStyle = 'rgb(' + mix(mix(deep, shal, Math.pow(u, 1.5)), BONE, 0.1 + 0.2 * u) + ')'; c.stroke(sea);
      c.lineWidth = o * 2 - 1; c.strokeStyle = 'rgb(' + mix(deep, shal, Math.pow(u, 1.7)) + ')'; c.stroke(sea);
    });
    /* the land's shadow on the water under the north and west shores, and the wet edge of the beach */
    c.save(); c.translate(2.6, 3); c.strokeStyle = 'rgba(4,10,10,.5)'; c.lineWidth = 4.4; c.stroke(sea); c.restore();
    c.strokeStyle = rgba(mix(BONE, VERD_HI, 0.3), 0.55); c.lineWidth = 1.5; c.stroke(sea);
    /* silt off the river's mouth */
    soft(c, 386, 200, 15, 8.5, 0.5, -0.2, '150,190,150'); soft(c, 388, 203, 8, 4.5, 0.45, -0.2, '206,200,150');
    /* the marsh inside the lake: flats of standing water between bars of mud */
    FLATS.forEach((p, i) => {
      c.save(); c.translate(p[0], p[1]); c.rotate(-0.5);
      c.beginPath(); c.ellipse(1.2, 1.4, p[2] * 1.12, p[3] * 1.25, 0, 0, TAU); c.fillStyle = 'rgba(58,46,24,.85)'; c.fill();
      c.beginPath(); c.ellipse(0, 0, p[2], p[3], 0, 0, TAU); c.fillStyle = 'rgb(128,186,160)'; c.fill(); c.strokeStyle = 'rgba(8,10,8,.7)'; c.lineWidth = 0.5; c.stroke();
      c.beginPath(); for (let j = 0; j < 3; j++) { const xx = (hash(i * 3 + j) - 0.5) * p[2] * 1.2, yy = (j - 1) * p[3] * 0.45; c.moveTo(xx - p[2] * 0.25, yy); c.lineTo(xx + p[2] * 0.25, yy); }
      c.strokeStyle = 'rgba(236,240,220,.7)'; c.lineWidth = 0.5; c.stroke();
      c.restore();
    });
    c.restore();
    /* and beyond its head, on the land: pools, each with its dark bank and its light */
    POOLS.forEach((p, i) => {
      c.beginPath(); c.ellipse(p[0] - 0.8, p[1] - 0.9, p[2] * 1.14, p[3] * 1.3, -0.12, 0, TAU); c.fillStyle = 'rgba(12,10,6,.6)'; c.fill();
      c.beginPath(); c.ellipse(p[0], p[1], p[2], p[3], -0.12, 0, TAU); c.fillStyle = 'rgb(84,156,134)'; c.fill();
      c.beginPath(); c.ellipse(p[0] + p[2] * 0.2, p[1] + p[3] * 0.3, p[2] * 0.62, p[3] * 0.4, -0.12, 0, TAU); c.fillStyle = 'rgba(190,224,200,.5)'; c.fill();
      c.beginPath(); c.moveTo(p[0] - p[2] * 0.5, p[1] - p[3] * 0.2); c.lineTo(p[0] + p[2] * 0.1 + hash(i) * 2, p[1] - p[3] * 0.2);
      c.strokeStyle = 'rgba(240,244,226,.75)'; c.lineWidth = 0.5; c.stroke();
    });
    /* the far reeds: small, dull, already half lost in the haze */
    FAR.forEach((p, i) => reeds(c, p[0], p[1], p[2], 5, 0.4, 'rgba(34,62,44,.95)', 'rgba(70,52,26,.9)', 0.6, i * 3.1 + 1));

    /* the names */
    const size = Math.max(14, 11.6 / px);
    name(c, 'BLACK SEA', 198, 158, size * 1.06, 210, { track: 0.34, arc: 5, rgb: mix(VERD_HI, BONE, 0.55), a: 0.9, seed: 3 });
    name(c, 'Thermodon', 470, 243, size, 132, { track: 0.07, arc: 2.5, seed: 5 });
    name(c, 'Maeotis', 532, 100, size, 92, { track: 0.06, arc: 2, seed: 7 });
    name(c, 'Scythians', 214, 34, size, 150, { track: 0.12, arc: -2.5, seed: 9 });

    /* the chart gives out into the page's dark at its edges */
    c.globalCompositeOperation = 'destination-in';
    g = c.createLinearGradient(0, 0, 600, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.045, 'rgba(0,0,0,1)'); g.addColorStop(0.955, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g; c.fillRect(-2, Y0 - 2, 604, VH + 4);
    g = c.createLinearGradient(0, Y0, 0, Y0 + VH); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.07, 'rgba(0,0,0,1)'); g.addColorStop(0.93, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g; c.fillRect(-2, Y0 - 2, 604, VH + 4);
    c.globalCompositeOperation = 'source-over';
  }

  /* ---- a ship under sail, seen from the side as charts show them ---- */
  function ship(c: CanvasRenderingContext2D, x: number, y: number, s: number, rock: number, t: number, i: number) {
    c.save(); c.translate(x, y); c.rotate(rock); c.scale(s, s);
    c.lineJoin = 'round'; c.lineCap = 'round';
    /* the steering oar, loose: no hand is on it */
    const sw = Math.sin(t * 0.9 + i * 2.1) * 2;
    c.beginPath(); c.moveTo(-13.5, -3.4); c.lineTo(-19 + sw, 4.2); c.strokeStyle = 'rgba(196,170,120,.95)'; c.lineWidth = 1; c.stroke();
    c.beginPath(); c.ellipse(-19.4 + sw, 4.8, 1.1, 2.1, 0.5, 0, TAU); c.fillStyle = 'rgba(196,170,120,.95)'; c.fill();
    /* stays, mast and yard */
    c.beginPath(); c.moveTo(0.4, -21.5); c.lineTo(-15.5, -8); c.moveTo(0.4, -21.5); c.lineTo(16.5, -5);
    c.strokeStyle = 'rgba(12,10,6,.7)'; c.lineWidth = 0.5; c.stroke();
    c.beginPath(); c.moveTo(0.4, -3); c.lineTo(0.4, -22); c.strokeStyle = 'rgb(58,40,20)'; c.lineWidth = 1.3; c.stroke();
    /* the sail, bellied forward, lit on its weather side */
    const belly = 3 + Math.sin(t * 1.3 + i) * 0.8;
    c.beginPath(); c.moveTo(-9, -19.7); c.lineTo(9.4, -20.5); c.quadraticCurveTo(9.6 + belly, -14, 9, -7.9); c.quadraticCurveTo(0.5, -6 + belly * 0.2, -8, -7.3); c.quadraticCurveTo(-8.4 + belly * 0.8, -13.6, -9, -19.7); c.closePath();
    const g = c.createLinearGradient(-9, 0, 12, 0); g.addColorStop(0, 'rgb(244,236,212)'); g.addColorStop(0.55, 'rgb(214,204,176)'); g.addColorStop(1, 'rgb(140,130,104)');
    c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(12,10,6,.85)'; c.lineWidth = 0.7; c.stroke();
    c.beginPath(); for (const u of [-0.45, 0.05, 0.5]) { c.moveTo(u * 9, -19.9); c.quadraticCurveTo(u * 9 + belly * 0.9, -13.5, u * 8.6, -7.2); }
    c.strokeStyle = 'rgba(70,58,36,.5)'; c.lineWidth = 0.45; c.stroke();
    c.beginPath(); c.moveTo(-10, -19.6); c.lineTo(10.4, -20.6); c.strokeStyle = 'rgb(58,40,20)'; c.lineWidth = 1.2; c.stroke();
    /* the hull: a curled stern, a ram, an eye at the prow */
    c.beginPath(); c.moveTo(-13, -3.2); c.lineTo(12, -3.2); c.lineTo(17.6, -6.2); c.lineTo(16.4, -1.9); c.lineTo(20.4, 0.7); c.lineTo(13, 1.7);
    c.quadraticCurveTo(0, 4.3, -13, 1.9); c.quadraticCurveTo(-18.2, 0.5, -19, -6); c.quadraticCurveTo(-19.8, -10.8, -16.4, -12); c.quadraticCurveTo(-17.6, -6.2, -13, -3.2); c.closePath();
    const hg = c.createLinearGradient(0, -6, 0, 4); hg.addColorStop(0, 'rgb(176,128,66)'); hg.addColorStop(0.5, 'rgb(112,76,36)'); hg.addColorStop(1, 'rgb(40,27,14)');
    c.fillStyle = hg; c.fill(); c.strokeStyle = 'rgba(10,8,5,.95)'; c.lineWidth = 0.8; c.stroke();
    c.beginPath(); c.moveTo(-13, -3.2); c.lineTo(12.4, -3.2); c.strokeStyle = rgba(BRONZE_HI, 0.95); c.lineWidth = 0.7; c.stroke();
    c.beginPath(); c.moveTo(-14, -0.8); c.quadraticCurveTo(0, 1, 14, -0.9); c.strokeStyle = 'rgba(10,8,5,.5)'; c.lineWidth = 0.5; c.stroke();
    c.beginPath(); c.arc(14.6, -2.2, 0.9, 0, TAU); c.fillStyle = rgba(BONE, 1); c.fill(); c.beginPath(); c.arc(14.8, -2.2, 0.4, 0, TAU); c.fillStyle = 'rgb(10,8,5)'; c.fill();
    c.restore();
  }

  /* how far the scroll has carried the three along the drift: position on the screen, nothing else */
  function ships(par: number, t: number) {
    const q = clamp01(seg(0.42 - par, 0, 0.8));
    return [0.4, 0.2, 0].map((lead, i) => {
      const fr = clamp01(q * 0.6 + lead), p = drift.at(fr);
      return { i, fr, x: p[0] + [0, -3, 2][i], y: p[1] + Math.sin(t * 1.1 + i * 1.9) * 0.5, s: 1.04 - i * 0.04, rock: [-0.07, 0.05, -0.03][i] + Math.sin(t * 1.25 + i * 2.3) * 0.055 };
    });
  }
  /* the two canvases keep one clock, so the ships and their wakes move as one */
  const T0 = performance.now(), clock = () => (reduce ? 0 : (performance.now() - T0) / 1000);

  const api = live(cv, (c: CanvasRenderingContext2D, f: Frame) => {
    const k = f.w / 600, t = clock(), up = reduce ? 1 : 0.2 + 0.8 * smooth(f.p);
    c.save(); c.scale(k, k); c.translate(0, -Y0);
    c.globalAlpha = up;
    cache(c, 'map-chart', f.w + 'x' + f.h + ':' + fonts, [0, Y0, 600, VH], (c2) => chart(c2, k));

    const fleet = ships(f.par, t);

    c.save(); c.clip(sea);
    c.lineCap = 'round'; c.lineJoin = 'round';
    /* the swell: long low waves crossing the open water, their crests catching light in broken lengths */
    for (let pass = 0; pass < 2; pass++) {
      c.beginPath();
      for (let r = 0; r < 14; r++) {
        const y0 = 62 + r * 12.5, ph = r * 1.37 - t * 0.42 + f.par * 2.2;
        for (let x = 56; x <= 552; x += 7) {
          const y = y0 + Math.sin(x * 0.045 + ph) * 1.9 + Math.sin(x * 0.11 - ph * 0.7 + r) * 0.7 + (pass ? 1.1 : 0);
          if (x === 56) c.moveTo(x, y); else c.lineTo(x, y);
        }
      }
      c.setLineDash(pass ? [10, 34, 18, 46] : [26, 15, 12, 24, 40, 19]);
      c.lineDashOffset = (pass ? 23 : 0) + t * (pass ? 5.5 : 3.6) + f.par * 40;
      c.strokeStyle = pass ? rgba(mix(BONE, VERD_HI, 0.3), 0.3) : rgba('4,14,16', 0.5); c.lineWidth = pass ? 0.75 : 0.9; c.stroke();
    }
    c.setLineDash([]);
    /* a slow light going over it */
    const bx = ((t * 9 + f.par * 120) % 760 + 760) % 760 - 130;
    const sg = c.createLinearGradient(bx - 90, 0, bx + 90, 60); sg.addColorStop(0, rgba(VERD_HI, 0)); sg.addColorStop(0.5, rgba(VERD_HI, 0.1)); sg.addColorStop(1, rgba(VERD_HI, 0));
    c.fillStyle = sg; c.fillRect(0, Y0, 600, VH);
    /* each ship's wake, opening behind it along the way it has come, and its reflection */
    for (const sh of fleet) {
      const N = 15, L: number[][] = [], R: number[][] = [];
      for (let j = 0; j <= N; j++) {
        const fj = sh.fr - j * 0.0085;
        if (fj < 0) break;
        const p = drift.at(fj), nx = -Math.sin(p[2]), ny = Math.cos(p[2]), w = 0.8 + j * 0.5 + Math.sin(j * 1.3 + t * 2 + sh.i) * 0.25;
        L.push([p[0] + nx * w, p[1] + ny * w + 1.5]); R.push([p[0] - nx * w, p[1] - ny * w + 1.5]);
      }
      if (L.length > 2) {
        const e = L[L.length - 1], wg = c.createLinearGradient(sh.x, sh.y, e[0], e[1]);
        wg.addColorStop(0, rgba(BONE, 0.75)); wg.addColorStop(1, rgba(BONE, 0));
        c.beginPath();
        for (const S of [L, R]) S.forEach((p, j) => (j ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
        c.strokeStyle = wg; c.lineWidth = 0.9; c.stroke();
        c.beginPath();
        for (let j = 1; j < L.length; j += 2) { const m = (hash(j * 3.1 + sh.i) - 0.5) * 0.8; c.moveTo(lerp(L[j][0], R[j][0], 0.3 + m), lerp(L[j][1], R[j][1], 0.3 + m)); c.lineTo(lerp(L[j][0], R[j][0], 0.7 + m), lerp(L[j][1], R[j][1], 0.7 + m)); }
        c.strokeStyle = wg; c.lineWidth = 0.6; c.stroke();
      }
      soft(c, sh.x + 1, sh.y + 3.4 * sh.s, 19 * sh.s, 3 * sh.s, 0.6, 0, '3,10,11');
      c.beginPath();
      for (let j = 0; j < 4; j++) { const yy = sh.y + (4.5 + j * 1.9) * sh.s, hw = (7 - j * 1.3) * sh.s, ox = Math.sin(t * 1.7 + j * 1.4 + sh.i) * 1.2; c.moveTo(sh.x - hw + ox, yy); c.lineTo(sh.x + hw + ox, yy); }
      c.strokeStyle = rgba(BONE, 0.3); c.lineWidth = 0.7; c.stroke();
    }
    c.restore();

    /* the marsh in depth: middle reeds here, the ships and the near reeds on the canvas above */
    MID.forEach((p, i) => reeds(c, p[0], p[1], p[2], 5, Math.sin(t * 1.1 + i * 1.7) * 0.9, 'rgba(70,128,98,.98)', 'rgba(128,90,40,.98)', 0.7, i * 4.3 + 20));
    /* light flickering on the standing water */
    c.beginPath();
    FLATS.concat(POOLS).forEach((p, i) => { const a = 0.5 + 0.5 * Math.sin(t * 1.6 + i * 2.2), xx = p[0] + Math.sin(i * 2.1) * p[2] * 0.3 + a * 1.5; c.moveTo(xx - 2.2, p[1] + 0.6); c.lineTo(xx + 2.2 * a + 0.6, p[1] + 0.6); });
    c.strokeStyle = 'rgba(244,246,230,.7)'; c.lineWidth = 0.6; c.stroke();
    c.restore();
  }, { margin: '20% 0px 20% 0px' });

  const apiOver = live(cvOver, (c: CanvasRenderingContext2D, f: Frame) => {
    const k = f.w / 600, t = clock(), up = reduce ? 1 : smooth(f.p);
    c.save(); c.scale(k, k); c.translate(0, -Y0);
    c.globalAlpha = up; c.lineCap = 'round'; c.lineJoin = 'round';
    ships(f.par, t).sort((a, b) => a.y - b.y).forEach((sh) => {
      ship(c, sh.x, sh.y, sh.s, sh.rock, t, sh.i);
      /* the water breaking at the prow */
      c.beginPath(); c.moveTo(sh.x + 13 * sh.s, sh.y + 2 * sh.s); c.quadraticCurveTo(sh.x + 18 * sh.s, sh.y + 3.4 * sh.s, sh.x + 22 * sh.s, sh.y + 1.4 * sh.s);
      c.strokeStyle = rgba(BONE, 0.75); c.lineWidth = 0.8; c.stroke();
    });
    NEAR.forEach((p, i) => {
      const sway = Math.sin(t * 1.25 + i * 1.3) * 1.6 + Math.sin(t * 2.7 + i) * 0.5;
      soft(c, p[0] + 1.5, p[1] + 0.8, p[2] * 0.5, 1.6, 0.5);
      reeds(c, p[0], p[1], p[2], 6, sway, 'rgba(10,14,10,.9)', 'rgba(10,8,5,.9)', 1.5, i * 5.7 + 40);
      reeds(c, p[0], p[1], p[2], 6, sway, rgba(mix(VERD_HI, VERD, 0.35), 1), rgba(mix(BRONZE_HI, BRONZE, 0.4), 1), 0.85, i * 5.7 + 40);
    });
    c.restore();
  }, { margin: '20% 0px 20% 0px' });

  wrap.classList.add('painted');
  /* the names are set in the page's display face: paint them again once it has come */
  const ready = () => { fonts++; api?.redraw(); apiOver?.redraw(); };
  if (document.fonts?.load) document.fonts.load('italic 700 20px "Bodoni Moda"', 'Thermodon').then(ready, ready);
  document.fonts?.ready?.then(ready);
}
export {};
