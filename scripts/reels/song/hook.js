// Runs in the page before any of its own code, after scripts/trailer/clock.js. It makes three things repeatable
// and changes nothing the page draws or plays:
//   chance    Math.random is seeded, so every run of a shot is the same shot
//   workers   the page's one worker (the forks' sums) is counted, so a frame can wait for its answer
//   sound     the audio context is a recorder: every message the page sends its worklet is kept with the page
//             clock's time, and engine.mjs plays them through the same worklet offline
(() => {
  let s = 137;
  Math.random = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  /* The act plates cover the stage for a beat; a visitor sees each once, and the reels have cards of their own. */
  for (const n of [1, 2, 3]) sessionStorage.setItem(`iw:song-act-${n}`, '1');
  sessionStorage.removeItem('iw:song-stay');

  const Real = window.Worker; window.__asked = 0;
  window.Worker = class extends Real {
    constructor(...a) { super(...a); this.addEventListener('message', () => { window.__asked--; }); }
    postMessage(...a) { window.__asked++; super.postMessage(...a); }
  };

  const log = (window.__log = []);
  class Node_ { constructor(ctx, o) { this.o = o; } connect(to) { return to; } }
  window.GainNode = class extends Node_ { constructor(c, o) { super(c, o); window.__master = o; } };
  window.DynamicsCompressorNode = class extends Node_ { constructor(c, o) { super(c, o); window.__comp = o; } };
  window.AudioWorkletNode = class extends Node_ { constructor(c, o) { super(c, o); this.port = { postMessage: (m) => log.push([performance.now() / 1000, JSON.parse(JSON.stringify(m))]) }; } };
  window.AudioContext = class {
    constructor() { this.state = 'running'; this.destination = {}; this.audioWorklet = { addModule: async (url) => { window.__worklet = String(url); } }; }
    get currentTime() { return performance.now() / 1000; }
    async resume() { this.state = 'running'; }
    async suspend() { this.state = 'suspended'; }
  };
})();
