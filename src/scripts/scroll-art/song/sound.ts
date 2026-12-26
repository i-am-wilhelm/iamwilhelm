/**
 * The Song That Cannot Close: sound by invitation. Nothing is made until the
 * reader presses "Sound on"; the picture runs on the same clicks either way.
 * Act I has clicks only. Levels are the build spec's: master 0.25 into a
 * compressor (threshold -6 dB, ratio 12, attack 3 ms, release 250 ms).
 */
import workletUrl from './worklet.js?url&no-inline';

export const db = (x: number) => 10 ** (x / 20);

let ctx: AudioContext | null = null;
let node: AudioWorkletNode | null = null;
let on = false;
const heard = new Set<(on: boolean) => void>();

export const soundOn = () => on;
export const onSound = (fn: (on: boolean) => void) => { heard.add(fn); };

export async function toggleSound(want = !on): Promise<void> {
  if (want === on) return;
  on = want;
  heard.forEach((fn) => fn(on));
  try {
    if (!ctx) {
      ctx = new AudioContext({ sampleRate: 48000 });
      /* Inside the press, before anything is awaited: Safari asks for it. */
      void ctx.resume();
      await ctx.audioWorklet.addModule(workletUrl);
      node = new AudioWorkletNode(ctx, 'song', { numberOfInputs: 0, outputChannelCount: [2] });
      const master = new GainNode(ctx, { gain: 0.25 });
      const comp = new DynamicsCompressorNode(ctx, { threshold: -6, ratio: 12, attack: 0.003, release: 0.25 });
      node.connect(master).connect(comp).connect(ctx.destination);
    }
    await (on ? ctx.resume() : ctx.suspend());
  } catch (err) {
    /* No audio here: the switch goes back, and the piece reads without it. */
    console.warn('song: sound is not available', err);
    ctx = null; node = null; on = false;
    heard.forEach((fn) => fn(false));
  }
}
document.addEventListener('visibilitychange', () => {
  if (ctx && on) void (document.hidden ? ctx.suspend() : ctx.resume());
});

const send = (m: object) => { if (on && ctx?.state === 'running') node?.port.postMessage(m); };

/** One click, `delay` seconds from now: one cycle at `hz` with a 2 ms decay. */
export function click(hz = 2000, gain = db(-14), delay = 0) {
  if (ctx) send({ type: 'click', at: ctx.currentTime + delay, hz, gain, l: 1, r: 1 });
}
/** The walker's pace, clicks a second; 0 stops him. */
let lastRate = 0;
export function train(rate: number) {
  if (rate === lastRate) return;
  lastRate = rate;
  send({ type: 'train', rate, gain: db(-14) });
}
/** Zero's voice: silence in 150 ms, held. */
export const hush = (hold = 1.2) => send({ type: 'duck', hold });
