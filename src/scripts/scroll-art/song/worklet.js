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
     { type: 'pluck', f, parts: [a1..] }      a string: partial k rings away as exp(-t k / 2.4)
     { type: 'lag', deg }                     how far R trails L: 90 a circle, 0 a diagonal
     { type: 'burst', at, f, s, gain }        a sine under a Gaussian s seconds wide
     { type: 'thump', at, f, gain }           20 ms up, 600 ms away
     { type: 'swell', at, gain }              3 s of pink noise opening from the middle to both sides
     { type: 'map', r, gain }                 May's rule stepped 1,760 times a second, each value heard; gain 0 stops it
     { type: 'packet', J, gain }              65 tones round 220 Hz, a quarter hertz apart, J a side: one packet every 4 s
   A voice may carry `noise`, 0 the pure tone, 1 a band of noise at its pitch. */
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
    this.voices = new Map(); this.rings = []; this.shots = [];
    this.cos = 0; this.sin = 1; this.lag = [0, 1];
    this.map = { r: 2.9, to: 2.9, x: 0.4, mean: 0.6, ph: 0, v: 0, g: 0, want: 0 };
    this.pk = { J: 0, to: 0, g: 0, want: 0, ph: 0 };
    this.pink = [0, 0, 0, 0, 0, 0];
    this.port.onmessage = (e) => {
      const m = e.data;
      if (m.type === 'click') this.clicks.push({ n0: Math.round(m.at * sampleRate), hz: m.hz, gain: m.gain, l: m.l, r: m.r });
      else if (m.type === 'train') { this.want = m.rate; this.gain = m.gain; }
      else if (m.type === 'voices') {
        for (const v of this.voices.values()) v.want = 0;
        for (const x of m.list) {
          let v = this.voices.get(x.id);
          if (!v) { v = { f: x.f, ph: 0, g: 0, m: x.mix }; this.voices.set(x.id, v); }
          v.to = x.f; v.want = x.g; v.mix = x.mix; v.dir = x.dir; v.n = x.n; v.tc = x.tc; v.noise = x.noise || 0;
        }
      } else if (m.type === 'strike') for (const [f, g] of m.tones) this.rings.push({ n0: Math.round(m.at * sampleRate), f, g });
      else if (m.type === 'pluck') {
        /* A new pluck stops the string first: the old one is damped in 20 ms. */
        for (const r of this.rings) if (r.parts && !r.damp) r.damp = currentFrame;
        this.rings.push({ n0: currentFrame, f: m.f, parts: m.parts });
      }
      else if (m.type === 'lag') this.lag = [Math.cos((m.deg * Math.PI) / 180), Math.sin((m.deg * Math.PI) / 180)];
      else if (m.type === 'burst' || m.type === 'thump' || m.type === 'swell') this.shots.push({ ...m, n0: Math.round(m.at * sampleRate) });
      else if (m.type === 'map') { this.map.to = m.r; this.map.want = m.gain; }
      else if (m.type === 'packet') { this.pk.to = m.J; this.pk.want = m.gain; }
      else if (m.type === 'duck') this.duckTo = currentFrame + Math.round((0.15 + m.hold) * sampleRate);
    };
  }
  process(_in, out) {
    const L = out[0][0], R = out[0][1] || L, n = L.length;
    const turn = 2 * Math.PI, slide = 1 - Math.exp(-1 / (0.015 * sampleRate));
    const glide = 1 - Math.exp(-1 / (0.05 * sampleRate)), duck = 1 / (0.15 * sampleRate), ease = 1 - Math.exp(-1 / (0.08 * sampleRate));
    /* What holds for the whole block is worked out once. */
    for (const v of this.voices.values()) { v.k = 1 - Math.exp(-1 / ((v.want > v.g ? v.tc : 0.12) * sampleRate)); if (v.nx === undefined) v.nx = v.ny = 0; }
    const mp = this.map, pk = this.pk, band = 1 - Math.exp((-turn * 9) / sampleRate), loud = 1.6 / Math.sqrt(band / 6);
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
        v.g += (v.want - v.g) * v.k;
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
        if (v.noise > 0) {
          /* A band of noise: the tone, its size and side wandering at random a few times a second. */
          v.nx += (Math.random() * 2 - 1 - v.nx) * band; v.ny += (Math.random() * 2 - 1 - v.ny) * band;
          const a = turn * v.ph, c = Math.cos(a), s = Math.sin(a), x = 1 - v.noise + v.noise * loud * v.nx, y = v.noise * loud * v.ny;
          l += v.g * (x * c - y * s); r += v.g * (x * s + y * c);
        } else if (v.m > 0.001) for (let k = 1; k <= v.n; k++) { const a = turn * k * v.ph, w = (v.g * v.m) / k, c = Math.cos(a); l += w * c; r += w * (this.cos * c + this.sin * v.dir * Math.sin(a)); }
      }
      for (let k = this.shots.length - 1; k >= 0; k--) {
        const c = this.shots[k], t = (f - c.n0) / sampleRate;
        if (c.type === 'burst') {
          const u = t - 3 * c.s;
          if (t > 6 * c.s) { this.shots.splice(k, 1); continue; }
          if (t < 0) continue;
          const v = c.gain * Math.exp((-u * u) / (4 * c.s * c.s)); l += v * Math.cos(turn * c.f * u); r += v * Math.sin(turn * c.f * u);
        } else if (c.type === 'thump') {
          if (t > 4) { this.shots.splice(k, 1); continue; }
          if (t < 0) continue;
          const v = c.gain * Math.min(1, t / 0.02) * Math.exp(-t / 0.6) * Math.sin(turn * c.f * t); l += v; r += v;
        } else {
          if (t > 3.4) { this.shots.splice(k, 1); continue; }
          if (t < 0) continue;
          const p = this.pink, pink = (o) => { const w = Math.random() * 2 - 1; p[o] = 0.997 * p[o] + 0.0299591 * w; p[o + 1] = 0.985 * p[o + 1] + 0.032506 * w; p[o + 2] = 0.95 * p[o + 2] + 0.0848278 * w; return p[o] + p[o + 1] + p[o + 2] + 0.05 * w; };
          const a = pink(0), b = pink(3), q = Math.min(1, t / 3), v = 2.2 * c.gain * q * q * (t > 3 ? 1 - (t - 3) / 0.4 : 1);
          l += v * (a + q * b); r += v * (a - q * b);
        }
      }
      if (mp.want > 0 || mp.g > 1e-5) {
        mp.g += (mp.want - mp.g) * ease; mp.r += (mp.to - mp.r) * ease; mp.ph += 1760 / sampleRate;
        if (mp.ph >= 1) { mp.ph -= 1; mp.x = mp.r * mp.x * (1 - mp.x); if (!(mp.x > 0 && mp.x < 1)) mp.x = 0.4; mp.mean += (mp.x - mp.mean) * 0.01; }
        mp.v += (mp.x - mp.mean - mp.v) * 0.35;
        l += mp.g * mp.v; r += mp.g * mp.v;
      }
      if (pk.want > 0 || pk.g > 1e-5) {
        pk.g += (pk.want - pk.g) * ease; pk.J += (pk.to - pk.J) * ease; pk.ph += 1 / sampleRate; if (pk.ph >= 4) pk.ph -= 4;
        /* Packets fall two seconds into each four; the sum is taken once every 32 samples, since it moves slowly. */
        if (f % 32 === 0) {
          /* Tones 1.5 Hz apart would meet every 0.67 s; taken 0.25 Hz apart they meet every 4, as the picture has them. */
          let y = 1, W = 1; const top = Math.ceil(pk.J), t = pk.ph - 2;
          for (let j = 1; j <= top; j++) { const w = Math.min(1, pk.J - j + 1) * Math.exp(-((j * 0.0681) ** 2)); y += 2 * w * Math.cos(turn * j * 0.25 * t); W += 2 * w; }
          pk.y = y / W;
        }
        const a = turn * 220 * (pk.ph - 2), v = pk.g * pk.y; l += v * Math.cos(a); r += v * Math.sin(a);
      }
      this.cos += (this.lag[0] - this.cos) * slide; this.sin += (this.lag[1] - this.sin) * slide;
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
