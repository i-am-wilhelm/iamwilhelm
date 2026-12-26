/* The Song That Cannot Close: the sound engine's one AudioWorklet. Shipped
   as it stands (sound.ts asks for its address), so it is plain script.

   Messages in:
     { type: 'click', at, hz, gain, l, r }   one cycle at hz with a 2 ms decay, at context time `at`
     { type: 'train', rate, gain }           the running count: single clicks under 20 a second, a
                                             5% pulse train above (band-limited at its edges)
     { type: 'duck', hold }                  every sound to silence in 150 ms, held, and back */
const DUTY = 0.05;
/* The step's rounding, over one sample either side of an edge (PolyBLEP). */
function blep(p, d) {
  if (p < d) { const x = p / d; return x + x - x * x - 1; }
  if (p > 1 - d) { const x = (p - 1) / d; return x * x + x + x + 1; }
  return 0;
}
class Song extends AudioWorkletProcessor {
  constructor() {
    super();
    this.clicks = [];
    this.rate = 0; this.want = 0; this.phase = 0; this.gain = 0.2;
    this.level = 1; this.duckTo = 0;
    this.port.onmessage = (e) => {
      const m = e.data;
      if (m.type === 'click') this.clicks.push({ n0: Math.round(m.at * sampleRate), hz: m.hz, gain: m.gain, l: m.l, r: m.r });
      else if (m.type === 'train') { this.want = m.rate; this.gain = m.gain; }
      else if (m.type === 'duck') this.duckTo = currentFrame + Math.round((0.15 + m.hold) * sampleRate);
    };
  }
  process(_in, out) {
    const L = out[0][0], R = out[0][1] || L, n = L.length;
    const glide = 1 - Math.exp(-1 / (0.05 * sampleRate)), duck = 1 / (0.15 * sampleRate);
    for (let i = 0; i < n; i++) {
      const f = currentFrame + i;
      let l = 0, r = 0;
      this.rate += (this.want - this.rate) * glide;
      if (this.want === 0 && this.rate < 0.5) this.rate = 0;
      const d = this.rate / sampleRate;
      this.phase += d;
      if (this.phase >= 1) {
        this.phase -= 1;
        if (this.rate < 22) this.clicks.push({ n0: f, hz: 2000, gain: this.gain * Math.min(1, (22 - this.rate) / 4), l: 1, r: 1 });
      }
      if (this.rate > 18) {
        let v = (this.phase < DUTY ? 1 : 0) - DUTY;
        v += 0.5 * blep(this.phase, d);
        v -= 0.5 * blep((this.phase + 1 - DUTY) % 1, d);
        v *= this.gain * Math.min(1, (this.rate - 18) / 4);
        l += v; r += v;
      }
      for (let k = this.clicks.length - 1; k >= 0; k--) {
        const c = this.clicks[k], t = (f - c.n0) / sampleRate;
        if (t < 0) continue;
        if (t > 1 / c.hz) { this.clicks.splice(k, 1); continue; }
        const v = c.gain * Math.sin(2 * Math.PI * c.hz * t) * Math.exp(-t / 0.002);
        l += v * c.l; r += v * c.r;
      }
      this.level = f < this.duckTo ? Math.max(0, this.level - duck) : Math.min(1, this.level + duck);
      L[i] = l * this.level; R[i] = r * this.level;
    }
    return true;
  }
}
registerProcessor('song', Song);
