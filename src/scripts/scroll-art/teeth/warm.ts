/**
 * Questions Wearing Teeth: the paintings that take longest (the mountain in
 * its four lights, the cutaway, the carved faces) are made one at a time in
 * idle moments after the page opens, so the reader never waits on one.
 */
import { env } from './env';
import { warmMassif } from './massif';
import { warmMasks } from './masks';
import { warmSection } from './section';

export function warm() {
  const jobs: (() => void)[] = [];
  for (let i = 0; i < 4; i++) jobs.push(() => warmMassif(i));
  jobs.push(warmSection);
  for (let i = 0; i < 30; i++) jobs.push(() => warmMasks(i));
  const idle = (window as unknown as { requestIdleCallback?: (f: () => void, o?: { timeout: number }) => void }).requestIdleCallback;
  const next = () => {
    const j = jobs.shift(); if (!j) return;
    try { if (env() && env().W > 1) j(); else jobs.unshift(j); } catch { /* a painting that fails here is made when it is first needed */ }
    if (idle) idle(next, { timeout: 600 }); else setTimeout(next, 60);
  };
  setTimeout(next, 300);
}
