/**
 * The page's side of maps.worker.ts: ask, and draw the last answer until the
 * next one lands. Where a browser has no worker, the sum is done here.
 */
import { diveAt, rings, type Dive, type Rings } from './maps';

type Ask = { kind: 'rings'; K: number; orbits: number; steps: number } | { kind: 'dive'; s: number; cols: number; each: number; warm: number };
let worker: Worker | null | undefined;
let busy = false, waiting: Ask | null = null;
/** The latest answers, and a count that rises with each. */
export const answer: { rings: Rings | null; dive: Dive | null; n: number } = { rings: null, dive: null, n: 0 };
const take = (out: Rings | Dive) => { if (out.kind === 'rings') answer.rings = out; else answer.dive = out; answer.n++; };
const here = (m: Ask) => take(m.kind === 'rings' ? rings(m.K, m.orbits, m.steps) : diveAt(m.s, m.cols, m.each, m.warm));

function start() {
  try {
    worker = new Worker(new URL('./maps.worker.ts', import.meta.url), { type: 'module' });
    worker.onmessage = (e) => { busy = false; take(e.data); if (waiting) { const m = waiting; waiting = null; ask(m); } };
    worker.onerror = () => { worker = null; busy = false; if (waiting) { const m = waiting; waiting = null; here(m); } };
  } catch { worker = null; }
}
/** Only the newest question matters: one that comes while the worker is busy replaces the one in line. */
export function ask(m: Ask) {
  if (worker === undefined) start();
  if (!worker) { here(m); return; }
  if (busy) { waiting = m; return; }
  busy = true; worker.postMessage(m);
}
