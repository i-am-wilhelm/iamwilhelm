/**
 * The Song That Cannot Close: the chord the whole piece turns into, and the
 * reader's own. How long the reader rests with each god is counted here, in
 * the page's memory and the tab's own storage, and goes nowhere else: no
 * request in this piece carries it.
 */
import { COMMA, GODS, TAU, clamp, type God, type GodId, type Pt } from './math.ts';

/** The twenty-one, in order of entrance; a second plate shares its god's seat. */
export const SEATS = GODS.filter((g) => !g.second);
/** Roll call: the same order, but the Comma lights last. */
export const ROLL = [...SEATS.filter((g) => g.id !== 'comma'), SEATS.find((g) => g.id === 'comma')!];

export type Weights = Partial<Record<GodId, number>>;
export interface Part { id: string; god: GodId; f: number; a: number }
/** The tones a seat adds. The hollow, the turn and the Wardens in units have none: they are rests, lag and beats. */
export function partsOf(god: God, a = 1): Part[] {
  const one = (f: number, w = 1, id: string = god.id): Part => ({ id, god: god.id, f, a: a * w });
  if (god.id === 'infinity') return [one(110, 0.25)];
  if (god.id === 'comma') return [one(220 * 2 ** (COMMA / 1200))];
  /* The Returner has two names and two pitches; the zeros sing inside the Unbroken. */
  const more = god.id === 'returner' ? 'circle' : god.id === 'unbroken' ? 'choir' : null;
  const second = more ? GODS.find((x) => x.id === more)!.tones!.map(([f, w], i) => one(f, more === 'choir' ? 0.5 : w * 0.7, `${more}${i}`)) : [];
  if (god.tones) return [...god.tones.map(([f, w], i) => one(f, w, `${god.id}${i}`)), ...second];
  return god.cents === undefined || god.beats ? [] : [one(220 * 2 ** (god.cents / 1200)), ...second];
}
export const chordOf = (w: Weights): Part[] => SEATS.flatMap((g) => (w[g.id] ? partsOf(g, w[g.id]) : []));
/** z at tau seconds: the left channel and the right, `lag` degrees behind it. Scaled to stay within about 1. */
export function z(parts: Part[], tau: number, lag = 90): Pt {
  const c = Math.cos((lag * Math.PI) / 180), s = Math.sin((lag * Math.PI) / 180); let l = 0, r = 0, p = 0;
  for (const { f, a } of parts) { const q = TAU * f * tau, k = Math.cos(q); l += a * k; r += a * (c * k + s * Math.sin(q)); p += a * a; }
  const k = 1 / (2.6 * Math.sqrt(p || 1));
  return [l * k, r * k];
}
/** One frame of the scope: the last twelve periods of the root, 512 samples. */
export const FRAME = 12 / 220;
export const scope = (parts: Part[], tau: number, lag = 90, n = 512, long = FRAME): Pt[] => Array.from({ length: n }, (_, i) => z(parts, tau - long + (long * i) / (n - 1), lag));
/** The same chord as a wave across the stage, slowed 110 times. */
export function sweep(parts: Part[], x: number): number { let y = 0, p = 0; for (const { f, a } of parts) { y += a * Math.sin((TAU * f * x) / 110); p += a * a; } return y / (2.6 * Math.sqrt(p || 1)); }
/** A figure scaled to fill the sigil's box. */
export function boxed(pts: Pt[]): Pt[] { let m = 1e-6, x = 0, y = 0; for (const p of pts) { x += p[0] / pts.length; y += p[1] / pts.length; } for (const p of pts) m = Math.max(m, Math.abs(p[0] - x), Math.abs(p[1] - y)); return pts.map((p) => [(p[0] - x) / m, (p[1] - y) / m]); }

/* ---- The reader's stay ----------------------------------------------------- */

const KEY = 'iw:song-stay', CAP = 90;
/** Whose home range a card stands in: from a god's entrance to the card before the next one's. The finale is nobody's. */
export function homes(ids: string[]): (GodId | null)[] {
  const at = SEATS.map((g) => ids.indexOf(g.card)), end = ids.indexOf('M7.24');
  return ids.map((_, i) => { let who: GodId | null = null; if (i <= end) at.forEach((a, k) => { if (a >= 0 && a <= i) who = SEATS[k].id; }); return who; });
}
export const stay: { gods: Weights; read: number; began: number } = { gods: {}, read: 0, began: 0 };
export function recall() {
  try { const s = JSON.parse(sessionStorage.getItem(KEY) ?? 'null'); if (s && typeof s.read === 'number') Object.assign(stay, s); } catch { /* no storage: the page's own memory does */ }
}
let kept = 0;
export function linger(id: GodId | null, dt: number, now: number) {
  stay.read += dt;
  if (id) stay.gods[id] = Math.min(CAP, (stay.gods[id] ?? 0) + dt);
  if (now - kept < 2) return;
  kept = now;
  try { sessionStorage.setItem(KEY, JSON.stringify(stay)); } catch { /* as above */ }
}
/** Weights from the times: 0.15 for a god passed by, 1 for the one stayed with longest. */
export function weigh(t: Weights): Weights {
  const most = Math.max(0, ...Object.values(t));
  return Object.fromEntries(SEATS.map((g) => [g.id, most > 0 ? 0.15 + (0.85 * (t[g.id] ?? 0)) / most : 1]));
}
/** The Turner's weight opens the lag from 45 degrees to 90. */
export const lagOf = (w: Weights) => 45 + 45 * clamp(((w.turner ?? 1) - 0.15) / 0.85);
export const longest = (t: Weights, n = 3): God[] => SEATS.filter((g) => (t[g.id] ?? 0) > 0).sort((a, b) => t[b.id]! - t[a.id]!).slice(0, n);
export const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
export const nameOf = (g: God) => { const n = g.plate[2] ?? g.plate[1] ?? g.plate[0]; return g.id === 'gamma' || g.id === 'infinity' || g.id === 'zero' || g.id === 'one' ? g.plate[1]! : n; };
