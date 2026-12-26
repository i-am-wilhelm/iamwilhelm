// The page's own sound engine, played offline. The worklet the page ships (src/scripts/scroll-art/song/worklet.js,
// read from the build) is run block by block, and each message the page sent reaches it in the block it was sent in,
// so the sound is the page's and sits on the same clock as the frames. (A click lasts half a millisecond: one that
// reached the engine a block late would be over before it began.)
import vm from 'node:vm';
const RATE = 48000, BLOCK = 128;

/** Plays messages [[seconds, message]...] from `from` to `to`; returns the stretch from 0 on, before the page's master gain. */
export function play(source, log, from, to) {
  let Song, seed = 220; const world = { sampleRate: RATE, currentFrame: 0, AudioWorkletProcessor: class { constructor() { this.port = {}; } }, registerProcessor: (_n, C) => { Song = C; } };
  vm.createContext(world); vm.runInContext(source, world);
  world.Math_ = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; vm.runInContext('Math.random = Math_', world);
  /* The engine counts frames from zero, so its clock starts where the run-up does. */
  const song = new Song(), blocks = Math.ceil(((to - from) * RATE) / BLOCK), L = new Float32Array(blocks * BLOCK), R = new Float32Array(blocks * BLOCK);
  const queue = log.map(([t, m]) => [t - from, m.at === undefined ? m : { ...m, at: m.at - from }]).sort((a, b) => a[0] - b[0]);
  for (let b = 0, i = 0; b < blocks; b++) {
    world.currentFrame = b * BLOCK;
    while (i < queue.length && queue[i][0] < ((b + 1) * BLOCK) / RATE) song.port.onmessage({ data: queue[i++][1] });
    song.process([], [[L.subarray(b * BLOCK, (b + 1) * BLOCK), R.subarray(b * BLOCK, (b + 1) * BLOCK)]]);
  }
  const skip = Math.round(-from * RATE);
  return [L.subarray(skip), R.subarray(skip)];
}
export { RATE };
