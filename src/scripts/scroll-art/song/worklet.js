/* The Song That Cannot Close: the sound engine's one AudioWorklet. Shipped
   as it stands (sound.ts asks for its address), so it is plain script.

   Messages in:
     { type: 'click', at, hz, gain, l, r }   one cycle at hz with a 2 ms decay, at context time `at`
     { type: 'train', rate, gain }           the running count: single clicks under 20 a second, a
                                             5% pulse train above (band-limited at its edges)
     { type: 'duck', hold }                  every sound to silence in 150 ms, held, and back
     { type: 'voices', list: [{ id, f, g, mix, dir, n, tc }] }
                                             the voices on stage, whole list each time. L = g cos, R = dir g sin, so one
                                             voice is a circle on a scope. mix 0 is the voice as clicks at f a second,
                                             1 the pure tone; n partials at 1/k; tc seconds to fade in. One left out fades.
     { type: 'strike', at, tones: [[f, g]] }  a god's voice, once: 40 ms up, 0.6 s held, 1.2 s away
     { type: 'pluck', f, parts: [a1..] }      a string: partial k rings away as exp(-t k / 2.4) */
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
    this.voices = new Map(); this.rings = [];
    this.port.onmessage = (e) => {
      const m = e.data;
      if (m.type === 'click') this.clicks.push({ n0: Math.round(m.at * sampleRate), hz: m.hz, gain: m.gain, l: m.l, r: m.r });
      else if (m.type === 'train') { this.want = m.rate; this.gain = m.gain; }
      else if (m.type === 'voices') {
        for (const v of this.voices.values()) v.want = 0;
        for (const x of m.list) {
          let v = this.voices.get(x.id);
          if (!v) { v = { f: x.f, ph: 0, g: 0, m: x.mix }; this.voices.set(x.id, v); }
          v.to = x.f; v.want = x.g; v.mix = x.mix; v.dir = x.dir; v.n = x.n; v.tc = x.tc;
        }
      } else if (m.type === 'strike') for (const [f, g] of m.tones) this.rings.push({ n0: Math.round(m.at * sampleRate), f, g });
      else if (m.type === 'pluck') {
        /* A new pluck stops the string first: the old one is damped in 20 ms. */
        for (const r of this.rings) if (r.parts && !r.damp) r.damp = currentFrame;
        this.rings.push({ n0: currentFrame, f: m.f, parts: m.parts });
      }
      else if (m.type === 'duck') this.duckTo = currentFrame + Math.round((0.15 + m.hold) * sampleRate);
    };
  }
  process(_in, out) {
    const L = out[0][0], R = out[0][1] || L, n = L.length;
    const turn = 2 * Math.PI, slide = 1 - Math.exp(-1 / (0.015 * sampleRate));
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
      for (const v of this.voices.values()) {
        v.f += (v.to - v.f) * slide;
        v.m += (v.mix - v.m) * slide;
        v.g += (v.want - v.g) * (1 - Math.exp(-1 / ((v.want > v.g ? v.tc : 0.12) * sampleRate)));
        const d2 = v.f / sampleRate;
        v.ph += d2;
        if (v.ph >= 1) {
          v.ph -= 1;
          if (v.f < 22 && v.m < 1) this.clicks.push({ n0: f, hz: 1000 * Math.min(4, Math.max(1, v.f)), gain: 0.2 * (1 - v.m) * Math.min(1, v.g / 0.05) * Math.min(1, (22 - v.f) / 4), l: 1, r: 1 });
        }
        if (v.g < 1e-5) continue;
        if (v.m < 0.999 && v.f > 18) {
          let q = (v.ph < DUTY ? 1 : 0) - DUTY + 0.5 * blep(v.ph, d2) - 0.5 * blep((v.ph + 1 - DUTY) % 1, d2);
          q *= 0.2 * (1 - v.m) * Math.min(1, v.g / 0.05) * Math.min(1, (v.f - 18) / 4);
          l += q; r += q;
        }
        if (v.m > 0.001) for (let k = 1; k <= v.n; k++) { const a = turn * k * v.ph, w = (v.g * v.m) / k; l += w * Math.cos(a); r += w * v.dir * Math.sin(a); }
      }
      for (let k = this.rings.length - 1; k >= 0; k--) {
        const c = this.rings[k], t = (f - c.n0) / sampleRate;
        if (t < 0) continue;
        if (c.parts) {
          const cut = c.damp ? 1 - (f - c.damp) / (0.02 * sampleRate) : 1;
          if (t > 7 || cut <= 0) { this.rings.splice(k, 1); continue; }
          const up = Math.min(1, t / 0.002) * cut;
          for (let j = 1; j <= c.parts.length; j++) { const w = up * c.parts[j - 1] * Math.exp((-t * j) / 2.4), a = turn * j * c.f * t; l += w * Math.cos(a); r += w * Math.sin(a); }
          continue;
        }
        if (t > 7) { this.rings.splice(k, 1); continue; }
        const w = c.g * (t < 0.04 ? t / 0.04 : t < 0.64 ? 1 : Math.exp(-(t - 0.64) / 1.2)), a = turn * c.f * t;
        l += w * Math.cos(a); r += w * Math.sin(a);
      }
      this.level = f < this.duckTo ? Math.max(0, this.level - duck) : Math.min(1, this.level + duck);
      L[i] = l * this.level; R[i] = r * this.level;
    }
    for (const [id, v] of this.voices) if (v.want === 0 && v.g < 1e-5) this.voices.delete(id);
    return true;
  }
}
registerProcessor('song', Song);
