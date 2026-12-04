/**
 * Questions Wearing Teeth: the bumpers. Four stretches of scroll with no
 * text in them (the fall, the lintel, the dog, the lift). The scroll kit
 * reports how far the reader is through each; the drawings read it here.
 */
import { env } from './env';

export const bump: Record<string, number> = {};
document.addEventListener('iw:bumper', (ev) => {
  const d = (ev as CustomEvent).detail as { name?: string; p?: number; state?: string } | undefined;
  if (!d || !d.name) return;
  const p = d.state === 'before' ? 0 : d.state === 'after' ? 1 : Math.min(1, Math.max(0, d.p ?? 0));
  if (bump[d.name] === p) return;
  bump[d.name] = p;
  const e = env(); if (e && e.repaint) e.repaint();
});
