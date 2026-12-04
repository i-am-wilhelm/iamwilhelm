/**
 * Equal Volume: the coat. When the reader hands a coat back, it is set
 * down at the foot of that mirror, on its sill: a small coat, folded once, collar up,
 * one sleeve lying out. It stays there until the mirror becomes a window.
 *
 * The page says nothing new to this module: it watches each mirror go
 * from holding a figure to empty, which is what handing the coat back is.
 */
import { clamp01, reduce, smooth } from '../kit';

interface Rect { x: number; y: number; w: number; h: number }
interface Panel { state: string; sky: number }

const was: string[] = [], given: boolean[] = [], down: number[] = [];
let seen = 0;

export function drawCoats(c: CanvasRenderingContext2D, panels: Panel[], rects: Rect[]) {
  const now = typeof performance !== 'undefined' ? performance.now() : 0;
  const dt = Math.min(0.05, Math.max(0, (now - seen) / 1000)); seen = now;
  for (let i = 0; i < panels.length; i++) {
    const p = panels[i], r = rects[i];
    if (!p || !r) continue;
    if (was[i] === 'figure' && p.state === 'empty') given[i] = true;
    if (p.state === 'glass' || p.state === 'figure') given[i] = false;
    was[i] = p.state;
    const want = given[i] ? 1 : 0, at = down[i] || 0;
    down[i] = reduce ? want : at + (want - at) * (1 - Math.pow(0.02, dt));
    const a = clamp01(down[i]) * clamp01(1 - (p.sky || 0) * 1.6);
    if (a <= 0.01) continue;
    const cw = Math.max(26, Math.min(74, r.w * 0.94)), ch = cw * 0.56;
    /* it comes down the last little way and settles */
    const drop = (1 - smooth(clamp01(down[i]))) * 16;
    const X = (u: number) => r.x + r.w / 2 + u * cw, Y = (v: number) => r.y + r.h - 3 - drop + v * ch;
    c.save();
    c.globalAlpha = a;
    c.lineJoin = 'round'; c.lineCap = 'round';
    /* the sleeve lying out to one side */
    c.beginPath();
    c.moveTo(X(0.2), Y(-0.5)); c.quadraticCurveTo(X(0.5), Y(-0.52), X(0.66), Y(-0.1)); c.lineTo(X(0.6), Y(0)); c.lineTo(X(0.46), Y(0)); c.quadraticCurveTo(X(0.4), Y(-0.22), X(0.2), Y(-0.2)); c.closePath();
    c.fillStyle = 'rgba(40,37,48,.94)'; c.fill();
    c.strokeStyle = 'rgba(204,194,176,.42)'; c.lineWidth = 1; c.stroke();
    /* the body of it, folded over on itself */
    c.beginPath();
    c.moveTo(X(-0.5), Y(0));
    c.quadraticCurveTo(X(-0.5), Y(-0.6), X(-0.22), Y(-0.72));
    c.lineTo(X(-0.1), Y(-1)); c.lineTo(X(0.02), Y(-0.74)); c.lineTo(X(0.14), Y(-0.96)); c.lineTo(X(0.2), Y(-0.68));
    c.quadraticCurveTo(X(0.44), Y(-0.56), X(0.42), Y(0));
    c.closePath();
    c.fillStyle = 'rgba(52,48,60,.96)'; c.fill();
    c.strokeStyle = 'rgba(214,204,186,.5)'; c.lineWidth = 1.1; c.stroke();
    /* the fold, the front edge, two buttons */
    c.strokeStyle = 'rgba(214,204,186,.34)'; c.lineWidth = 1;
    c.beginPath();
    c.moveTo(X(-0.44), Y(-0.34)); c.quadraticCurveTo(X(-0.05), Y(-0.2), X(0.4), Y(-0.36));
    c.moveTo(X(0.02), Y(-0.74)); c.lineTo(X(0), Y(-0.3));
    c.stroke();
    c.fillStyle = 'rgba(214,204,186,.5)';
    c.fillRect(X(0.07) - 1, Y(-0.56) - 1, 2, 2); c.fillRect(X(0.07) - 1, Y(-0.4) - 1, 2, 2);
    c.restore();
  }
}
