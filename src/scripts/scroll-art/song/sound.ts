/**
 * The Song That Cannot Close: sound by invitation. Nothing is made until the
 * reader presses "Sound on"; the picture runs on the same clicks either way.
 * Act I has clicks only; from the quarter turn (M3.20) the line is the stereo
 * signal, and the voices a scene draws are the voices sent here. Levels are the build spec's: master 0.25 into a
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
  sent = ''; sentTo = {};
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

const send = (m: object) => { if (!on || !node || ctx?.state !== 'running') return false; node.port.postMessage(m); return true; };

/** One click, `delay` seconds from now: one cycle at `hz` with a 2 ms decay. */
export function click(hz = 2000, gain = db(-14), delay = 0, l = 1, r = 1) {
  if (ctx) send({ type: 'click', at: ctx.currentTime + delay, hz, gain, l, r });
}

/** A voice on stage: what is heard, and what the line draws (its hue is `cents`). */
export interface Voice {
  id: string;
  f: number;
  /** Gain, on a scale where one voice alone stands at 1 (-18 dB). */
  g: number;
  /** 0, clicks at f a second; 1, the pure tone. */
  mix?: number;
  /** Which way it turns on the scope. */
  dir?: 1 | -1;
  /** Partials, at gains 1/k. */
  n?: number;
  /** Seconds to fade in. */
  tc?: number;
  /** 0 the pure tone, 1 a band of noise at its pitch. */
  noise?: number;
}
let sent = '', sentTo: Record<string, string> = {};
/** The whole list, whenever it changes. */
export function voices(list: Voice[]) {
  const m = list.map((v) => ({ id: v.id, f: +v.f.toFixed(4), g: +(v.g * db(-18)).toFixed(5), mix: +(v.mix ?? 1).toFixed(3), dir: v.dir ?? 1, n: v.n ?? 1, tc: v.tc ?? 0.04, noise: v.noise ?? 0 }));
  const key = JSON.stringify(m);
  if (key !== sent && send({ type: 'voices', list: m })) sent = key;
}
/** A god's voice, once. */
export function strike(tones: [number, number][]) {
  const k = db(-18) / Math.sqrt(tones.length);
  if (ctx) send({ type: 'strike', at: ctx.currentTime + 0.01, tones: tones.map(([f, g]) => [f, g * (tones.length > 1 ? 2 * k : k)]) });
}
/** A string let go: its first partials, as heights of the whole pull. */
export const pluck = (f: number, parts: number[]) => send({ type: 'pluck', f, parts: parts.map((a) => a * db(-12)) });
/** The walker's pace, clicks a second; 0 stops him. */
let lastRate = 0;
export function train(rate: number) {
  if (rate === lastRate) return;
  lastRate = rate;
  send({ type: 'train', rate, gain: db(-14) });
}
/** Zero's voice: silence in 150 ms, held. */
export const hush = (hold = 1.2) => send({ type: 'duck', hold });

/** A setting that is only told when it changes. */
function tell(m: { type: string }) { const key = JSON.stringify(m); if (key !== sentTo[m.type] && send(m)) sentTo[m.type] = key; }
/** How far the right channel trails the left, degrees: the Turner's quarter turn, or less of it. */
export const lag = (deg: number) => tell({ type: 'lag', deg: Math.round(deg) } as { type: string });
/** May's rule as a tone; no dial, no sound. */
export const population = (r: number | null) => tell({ type: 'map', r: +(r ?? 2.9).toFixed(4), gain: r === null ? 0 : db(-14) } as { type: string });
/** The bounded sound, J tones either side; null is silence. */
export const packetTone = (J: number | null) => tell({ type: 'packet', J: +(J ?? 0).toFixed(2), gain: J === null ? 0 : db(-15) } as { type: string });
/** A sine under a Gaussian, `s` seconds wide. */
export const burstOf = (f: number, s: number, g = 1, delay = 0) => { if (ctx) send({ type: 'burst', at: ctx.currentTime + 0.01 + delay, f, s, gain: g * db(-16) }); };
/** The Wardens who wear units keep time: a click and its echo, a grain, a thump, a swell; Omega plays her digits. */
export const beats = {
  ferryman() { click(2000, db(-14)); click(2000, db(-20), 0.499); },
  grain: (delay = 0) => burstOf(1760, 0.0015, 1, delay),
  faint(delay = 0) { if (ctx) send({ type: 'thump', at: ctx.currentTime + 0.01 + delay, f: 55, gain: db(-30) }); },
  exile() { if (ctx) send({ type: 'swell', at: ctx.currentTime + 0.01, gain: db(-24) }); },
  omega(bits: number[]) { bits.forEach((b, i) => { if (b) beats.grain(i / 16); }); },
};
