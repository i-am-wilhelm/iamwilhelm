/**
 * The Unseen One: the hall of asphodel, drawn at the size it is shown.
 *
 * The hall runs the full width of the window and most of its height. A
 * floor in perspective to a vanishing point where the throne stands; a
 * river across the entrance with a hairline of light; the meadow, denser
 * and smaller toward the far end with the aisle kept clearer; two walls of
 * darkness; the throne with a light behind it that comes from nothing.
 *
 * Everything that holds still is painted once into a buffer. Each frame is
 * that buffer plus what moves: the light breathing, the near flowers
 * breathing, the dead walking.
 */
import { guardLoop } from '../kit';

/** mulberry32: a tiny seeded PRNG, so the hall is the same hall every visit. */
function mulberry(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Head { x: number; y: number; s: number; a: number; ph: number }

export interface Hall {
  canvas: HTMLCanvasElement;
  /** Draw the hall and start the breathing. Safe to call once. */
  start(): void;
  stop(): void;
}

export function mountHall(host: HTMLElement, reduced: boolean): Hall | null {
  const canvas = document.createElement('canvas');
  canvas.className = 'hall';
  const label = host.getAttribute('aria-label');
  if (label) {
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', label);
    host.removeAttribute('aria-label');
  }
  const ctx = canvas.getContext('2d');
  const still = document.createElement('canvas');
  const sc = still.getContext('2d');
  if (!ctx || !sc) return null;
  host.appendChild(canvas);

  let w = 0, h = 0, dpr = 1, vx = 0, vy = 0, ry = 0, unit = 1;
  let breathers: Head[] = [];
  let started = false, visible = true, odd = false;

  const yAt = (t: number) => ry - h * 0.03 - t * (ry - h * 0.03 - vy - h * 0.006);

  /* full-bleed: the hall leaves the column and takes the window's width */
  function bleed() {
    const par = host.parentElement;
    if (!par) return;
    host.style.setProperty('--hall-x', '0px');
    const vw = document.documentElement.clientWidth;
    const left = host.getBoundingClientRect().left;
    host.style.setProperty('--hall-w', vw + 'px');
    host.style.setProperty('--hall-x', -left + 'px');
  }

  function fit() {
    bleed();
    const r = host.getBoundingClientRect();
    const nw = Math.max(1, Math.round(r.width)), nh = Math.max(1, Math.round(r.height));
    if (nw === w && nh === h) return false;
    w = nw; h = nh;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    while (dpr > 1 && w * h * dpr * dpr > 2.6e6) dpr -= 0.25;
    canvas.width = still.width = Math.round(w * dpr);
    canvas.height = still.height = Math.round(h * dpr);
    vx = w / 2; vy = h * 0.42; ry = h * 0.86;
    unit = Math.max(0.75, Math.min(w, h) / 800);
    return true;
  }

  function build() {
    const c = sc!;
    const rnd = mulberry(23);
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.fillStyle = '#000'; c.fillRect(0, 0, w, h);

    /* floor plane: faint perspective lines */
    c.strokeStyle = 'rgba(185,180,166,.05)'; c.lineWidth = 1;
    const fan = Math.max(w * 0.19, h * 0.15);
    for (let i = -8; i <= 8; i++) { c.beginPath(); c.moveTo(vx + i * fan, h); c.lineTo(vx, vy); c.stroke(); }

    /* the river at the entrance: a dark band with a hairline of light */
    const band = h * 0.05;
    const grad = c.createLinearGradient(0, ry - band * 0.8, 0, ry + band * 1.2);
    grad.addColorStop(0, 'rgba(0,0,0,0)'); grad.addColorStop(0.5, 'rgba(20,22,30,.9)'); grad.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = grad; c.fillRect(0, ry - band * 0.8, w, band * 2);
    c.strokeStyle = 'rgba(185,180,166,.14)'; c.beginPath(); c.moveTo(0, ry + 2); c.lineTo(w, ry + 2); c.stroke();

    /* a pressed flower set down at the bank, unable to float */
    c.fillStyle = 'rgba(232,220,156,.35)';
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3;
      c.beginPath(); c.ellipse(w * 0.3 + Math.cos(a) * 5 * unit, ry + h * 0.018 + Math.sin(a) * 3 * unit, 4 * unit, 1.6 * unit, a, 0, Math.PI * 2); c.fill();
    }


    /* asphodel: pale heads, denser and smaller toward the throne */
    breathers = [];
    const near: Head[] = [];
    const count = Math.round(Math.max(420, Math.min(1500, (w * h) / 700)));
    for (let n = 0; n < count; n++) {
      const t = Math.pow(rnd(), 0.6); /* depth: 0 near, 1 far */
      const yy = yAt(t);
      const spread = (1 - t) * w * 0.62 + w * 0.018;
      const xx = vx + (rnd() - 0.5) * spread * 2 * (0.55 + 0.45 * rnd());
      const keep = rnd(), ja = rnd(), ph = rnd() * 6.28;
      /* keep the aisle clearer */
      if (Math.abs(xx - vx) < (1 - t) * w * 0.09 + 6 && t > 0.08 && keep > 0.35) continue;
      const hd = { x: xx, y: yy, s: ((1 - t) * 2.4 + 0.4) * unit, a: 0.12 + (1 - t) * 0.5 + ja * 0.15, ph };
      c.beginPath(); c.arc(hd.x, hd.y, hd.s, 0, Math.PI * 2);
      c.fillStyle = 'rgba(185,180,166,' + hd.a.toFixed(3) + ')'; c.fill();
      if (hd.s > 1.6 * unit) {
        c.beginPath(); c.moveTo(hd.x, hd.y + hd.s); c.lineTo(hd.x, hd.y + hd.s * 4);
        c.strokeStyle = 'rgba(120,118,105,' + (hd.a * 0.5).toFixed(3) + ')'; c.lineWidth = 0.8; c.stroke();
        breathers.push(hd);
      }
    }

    /* walls: two dim columns of darkness converging */
    const wall = c.createLinearGradient(0, 0, w, 0);
    wall.addColorStop(0, 'rgba(0,0,0,.85)'); wall.addColorStop(0.18, 'rgba(0,0,0,0)');
    wall.addColorStop(0.82, 'rgba(0,0,0,0)'); wall.addColorStop(1, 'rgba(0,0,0,.85)');
    c.fillStyle = wall; c.fillRect(0, 0, w, h);

    oldThrone(c);
  }


  function oldThrone(c: CanvasRenderingContext2D) {
    const k = unit;
    const g = c.createRadialGradient(vx, vy - 10 * k, 0, vx, vy - 10 * k, 170 * k);
    g.addColorStop(0, 'rgba(217,210,199,.16)'); g.addColorStop(0.35, 'rgba(217,210,199,.05)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g; c.fillRect(vx - 200 * k, vy - 200 * k, 400 * k, 400 * k);
    c.fillStyle = '#000'; c.strokeStyle = 'rgba(217,210,199,.55)'; c.lineWidth = 1.2;
    const bw = 34 * k, bh = 74 * k, sw = 46 * k, sh = 14 * k;
    c.beginPath(); c.rect(vx - bw / 2, vy - bh, bw, bh + 6 * k); c.fill(); c.stroke();
    c.beginPath(); c.rect(vx - sw / 2, vy + 6 * k, sw, sh); c.fill(); c.stroke();
    c.beginPath();
    c.moveTo(vx - sw / 2, vy + 20 * k); c.lineTo(vx - sw / 2, vy + 42 * k);
    c.moveTo(vx + sw / 2, vy + 20 * k); c.lineTo(vx + sw / 2, vy + 42 * k); c.stroke();
    c.fillStyle = '#000'; c.fillRect(vx - sw / 2 + 6 * k, vy + 9 * k, sw - 12 * k, sh - 6 * k);
    c.strokeStyle = 'rgba(217,210,199,.9)';
    c.beginPath(); c.moveTo(vx - sw / 2 + 6 * k, vy + 9 * k); c.lineTo(vx + sw / 2 - 6 * k, vy + 9 * k); c.stroke();
  }

  function paint(t: number) {
    const c = ctx!;
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    c.drawImage(still, 0, 0);
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    /* the nearer heads breathe */
    for (const p of breathers) {
      const fl = 0.5 + 0.5 * Math.sin(t * 0.9 + p.ph);
      c.beginPath(); c.arc(p.x, p.y, Math.max(0.5, p.s * 1.3), 0, Math.PI * 2);
      c.fillStyle = 'rgba(185,180,166,' + (0.16 * fl).toFixed(3) + ')'; c.fill();
    }
  }

  const loop = guardLoop((t) => {
    if (!visible || !w) return;
    odd = !odd;
    if (odd) return; /* thirty frames a second is plenty for a hall of the dead */
    paint(t);
  });
  const redraw = () => { if (!started) return; build(); paint(0); };

  if ('ResizeObserver' in window) new ResizeObserver(() => { if (fit()) redraw(); }).observe(host);
  window.addEventListener('resize', () => { if (fit()) redraw(); });
  window.addEventListener('iw:layout', () => { if (!host.offsetParent) return; if (fit()) redraw(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => { visible = entries.some((e) => e.isIntersecting); }).observe(canvas);
  }

  return {
    canvas,
    start() {
      if (started) return;
      started = true;
      fit(); build(); paint(0);
      if (!reduced) loop.start();
    },
    stop() { loop.stop(); },
  };
}
