"""The trailer's score, rendered offline from out/events.json (written by edl.mjs) to out/score.wav. G major throughout (the house chart's key),
4/4 at 120. Every pitched sound is a tone of the bar's chord: no detuned twins, no glides, no notes held over a chord change."""
import json, os, wave, numpy as np
from scipy import signal
from scipy.ndimage import maximum_filter1d
SR = 48000
OUT = os.environ.get('TRAILER_OUT') or os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out')
D = json.load(open(os.path.join(OUT, 'events.json'))); T, DUR, ev = D['T'], D['DUR'], D['events']
N = int((DUR + 0.2) * SR)
dry = np.zeros((2, N)); wet = np.zeros((2, N))
rng = np.random.default_rng(11)
A4 = 440.0
def nz(name):
    pc = {'C': 0, 'C#': 1, 'D': 2, 'D#': 3, 'E': 4, 'F': 5, 'F#': 6, 'G': 7, 'G#': 8, 'A': 9, 'A#': 10, 'B': 11}[name[:-1]]
    return A4 * 2 ** ((pc - 9) / 12 + (int(name[-1]) - 4))
def tt(n): return np.arange(n) / SR
def add(buf, x, at, pan=0.0, g=1.0):
    i = int(round(at * SR))
    if i >= N: return
    x = x[:N - i]; l = np.cos((pan + 1) * np.pi / 4); r = np.sin((pan + 1) * np.pi / 4)
    buf[0, i:i + len(x)] += x * g * l * 1.4142; buf[1, i:i + len(x)] += x * g * r * 1.4142
def lp(x, fc, order=2):
    b, a = signal.butter(order, min(fc, SR / 2 - 100) / (SR / 2)); return signal.lfilter(b, a, x)
def hp(x, fc, order=2):
    b, a = signal.butter(order, fc / (SR / 2), 'high'); return signal.lfilter(b, a, x)
def bp(x, lo, hi, order=2):
    b, a = signal.butter(order, [lo / (SR / 2), min(hi, SR / 2 - 100) / (SR / 2)], 'band'); return signal.lfilter(b, a, x)
def sweep_lp(x, fc_of_t, block=480):
    y = np.zeros_like(x); zi = None
    for s in range(0, len(x), block):
        fc = float(np.clip(fc_of_t(s / SR), 40, SR / 2 - 200)); b, a = signal.butter(2, fc / (SR / 2))
        if zi is None: zi = signal.lfilter_zi(b, a) * 0
        y[s:s + block], zi = signal.lfilter(b, a, x[s:s + block], zi=zi)
    return y
def saw(f, n, cents=0.0):
    ph = rng.random() + np.cumsum(np.full(n, f * 2 ** (cents / 1200) / SR)); return 2 * (ph % 1.0) - 1
def fade(n, a, r):
    t = tt(n); return np.clip(t / max(a, 1e-4), 0, 1) * np.clip((n / SR - t) / max(r, 1e-4), 0, 1)

# ---------------- instruments ----------------
def tone(f, dur, gain):
    """The engine's planet voice: a sine with a soft octave over it, struck and left to ring out inside its own length."""
    n = int(dur * SR); t = tt(n)
    x = np.sin(2 * np.pi * f * t) + 0.16 * np.sin(2 * np.pi * 2 * f * t) + 0.05 * np.sin(2 * np.pi * 3 * f * t)
    e = np.minimum(1, t / 0.012) * np.exp(-t / dur * 5.0) * np.clip((dur - t) / 0.03, 0, 1)
    return x * e * gain
def lead(f, dur):
    n = int(dur * SR); x = (saw(f, n, -4) + saw(f, n, 4)) / 2 + 0.5 * np.sin(2 * np.pi * f * tt(n))
    return lp(x, min(4 * f, 5000)) * fade(n, 0.05, 0.08)
def pad(notes, dur, fc):
    n = int(dur * SR); x = np.zeros(n)
    for k, f in enumerate(notes):
        g = [0.9, 0.7, 0.6, 0.5, 0.45][k % 5]
        for c in (-5, 0, 5): x += saw(f, n, c) * g / 3
    return lp(x, fc) * fade(n, 0.04, 0.10)
def taiko(g):
    n = int(1.0 * SR); t = tt(n)
    body = np.sin(2 * np.pi * np.cumsum(49 + 60 * np.exp(-t / 0.045)) / SR) * np.exp(-t / 0.22)
    skin = bp(rng.standard_normal(n), 180, 900) * np.exp(-t / 0.03)
    click = hp(rng.standard_normal(n), 2500) * np.exp(-t / 0.004)
    return np.tanh((body + skin * 0.5 + click * 0.16) * 1.8) * g
def knock(g):
    n = int(0.3 * SR); t = tt(n); f = 98 * np.exp(np.log(49 / 98) * np.minimum(t / 0.14, 1))  # G2 falling to G1: the drum is tuned to the key
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, t / 0.006) * np.exp(-t / 0.22 * 9.2) * g
def tick(g):
    n = int(0.05 * SR); t = tt(n); return hp(rng.standard_normal(n), 3000) * np.exp(-t / 0.006) * g
def braam(notes, dur, bright):
    n = int(dur * SR); t = tt(n); x = np.zeros(n)
    for f, g in notes:
        for c in (-4, 0, 4): x += saw(f, n, c) * g / 3
    x = sweep_lp(x, lambda s: 120 + bright * np.exp(-max(s - 0.04, 0) / 0.5) * min(1, s / 0.04) + 260 * np.exp(-s / 2))
    e = np.minimum(1, t / 0.025) * np.exp(-t / dur * 5.5)
    sub = np.sin(2 * np.pi * notes[0][0] / 2 * t) * np.exp(-t / 0.9)
    return np.tanh(x * 1.4) * e * 0.55 + sub * 0.6
def noise_sweep(dur, f0, f1, shape, g):
    n = int(dur * SR); x = rng.standard_normal(n); y = np.zeros(n); blk = 480
    for s in range(0, n, blk):
        fc = f0 * (f1 / f0) ** (s / n)
        b, a = signal.butter(2, [fc * 0.6 / (SR / 2), min(fc * 1.6, SR / 2 - 200) / (SR / 2)], 'band'); y[s:s + blk] = signal.lfilter(b, a, x[s:s + blk])
    return y * shape(tt(n) / dur) * g
def bell(f, dur, g):
    n = int(dur * SR); t = tt(n)
    x = np.sin(2 * np.pi * f * t) * np.exp(-t / (dur * 0.35)) + 0.35 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / (dur * 0.18)) + 0.15 * np.sin(2 * np.pi * 3 * f * t) * np.exp(-t / (dur * 0.1))
    return x * np.minimum(1, t / 0.003) * g

# ---------------- the arrangement ----------------
PAN = {'sun': 0, 'moon': 0.25, 'mercury': -0.5, 'venus': 0.5, 'mars': -0.3, 'jupiter': -0.1, 'saturn': 0.45, 'uranus': -0.45, 'neptune': 0.2, 'pluto': 0}
KN = {'soft': (0.30, 0.10, 0.0, 900), 'softer': (0.16, 0.05, 0.0, 700), 'light': (0.5, 0.12, 0.6, None), 'strong': (0.85, 0.25, 1.2, None), 'big': (1.3, 0.5, 1.2, None),
      'big2': (1.05, 0.3, 1.2, None), 'reveal': (0.28, 0.06, 1.5, 1500), 'reveal2': (0.12, 0.03, 0.8, 1200), 'roll': (0.5, 0.12, 0.0, None)}
for e in ev:
    t = e['t']
    if e['type'] == 'voice':
        music = T['key'] <= t < T['climax']
        x = tone(e['f'], e['dur'], e['gain']); g = 2.3 if music else 1.9
        add(dry, x, t, PAN[e['id']], g); add(wet, x, t, PAN[e['id']], g * 0.35)
    elif e['type'] == 'lead':
        x = lead(e['f'], e['dur']); add(dry, x, t, 0.1, 0.045 * e['level']); add(wet, x, t, -0.1, 0.05 * e['level'])
    elif e['type'] == 'pad':
        x = pad(e['notes'], e['dur'], e['bright']); add(dry, x, t, -0.2, e['level']); add(wet, x, t, 0.2, e['level'] * 0.6)
    elif e['type'] == 'arp':
        x = tone(e['f'], 0.5, 0.13 * e['level']); add(dry, x, t, 0.4 * (-1) ** int(t * 4), 1.5); add(wet, x, t, 0, 1.2)
    elif e['type'] == 'knock':
        tg, wg, kg, cut = KN[e['level']]; x = taiko(tg)
        if e['level'] == 'roll': x *= 0.6 + 0.4 * (t - 36) / 1.75
        add(dry, lp(x, cut) if cut else x, t, 0, 1.0); add(wet, x, t, 0, wg / max(tg, 1e-6))
        if kg: add(dry, knock(0.5), t, 0, kg)
# the dome: an open fifth on G rising out of silence, a shimmer of the G major chord above it, a clock's tick on two and four
n = int(8.2 * SR); t = tt(n)
x = np.sin(2 * np.pi * nz('G2') * t) + 0.5 * np.sin(2 * np.pi * nz('D3') * t) + 0.3 * np.sin(2 * np.pi * nz('G3') * t)
x = x * np.minimum(1, t / 2.5) * np.clip((8.2 - t) / 0.3, 0, 1); add(dry, x, 0, 0, 0.06); add(wet, x, 0, 0, 0.02)
for k, nm in enumerate(['G5', 'D6', 'B5', 'G6']):
    s = np.sin(2 * np.pi * nz(nm) * t) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.25 * t + k * np.pi / 2)) * np.minimum(1, t / 3.0) * np.clip((8.0 - t) / 1.0, 0, 1)
    add(wet, s, 0, [-0.6, 0.6, -0.3, 0.3][k], 0.028)
for b in np.arange(0.5, 4.0, 1.0): add(dry, tick(0.05), b, 0.25 * (-1) ** int(b))
# the rewind and the lift into the title
add(wet, noise_sweep(3.0, 6000, 250, lambda p: np.sin(np.pi * p) ** 1.5, 0.30), T['click'] + 0.6, 0)
add(dry, noise_sweep(2.5, 250, 8000, lambda p: p ** 2.2, 0.20), T['title'] - 2.5, 0); add(wet, noise_sweep(2.5, 250, 8000, lambda p: p ** 2.2, 0.25), T['title'] - 2.5, 0)
# the title: the full G major chord, struck
G_HIT = [(nz('G1'), 1.0), (nz('G2'), 0.9), (nz('D3'), 0.6), (nz('G3'), 0.5), (nz('B3'), 0.3), (nz('D4'), 0.25)]
add(dry, braam(G_HIT, 3.6, 2600), T['title'], 0, 0.9); add(wet, braam(G_HIT, 3.6, 2600), T['title'], 0, 0.3)
# the finale: air rising under it, and a struck chord on each bar's root
add(wet, noise_sweep(T['cut'] - T['climax'], 300, 11000, lambda p: p ** 2.2, 0.28), T['climax'], 0)
for at, root, fifth in [(32, 'E2', 'B2'), (34, 'C2', 'G2'), (36, 'D2', 'A2')]:
    h = [(nz(root), 1.0), (nz(root) * 2, 0.7), (nz(fifth) * 2, 0.4)]; d = min(1.9, T['cut'] - at)
    add(dry, braam(h, d, 1800), at, 0, 0.5); add(wet, braam(h, d, 1800), at, 0, 0.15)

# ---------------- room, the cut, and the end ----------------
ir_n = int(2.0 * SR); it = tt(ir_n)
ir = np.stack([lp(rng.standard_normal(ir_n), 6000) * np.exp(-it / 2.0 * 6.9) for _ in range(2)]); ir[:, :int(0.015 * SR)] *= np.linspace(0, 1, int(0.015 * SR))
ir /= np.sqrt((ir ** 2).sum(axis=1, keepdims=True))
mix = dry + np.stack([signal.fftconvolve(wet[c], ir[c])[:N] for c in range(2)]) * 0.8
c0 = int(T['cut'] * SR); mix[:, c0 - 240:c0] *= np.linspace(1, 0, 240); mix[:, c0:] = 0   # one eighth of silence
# the end card: the G major chord held, and the chord rung up as bells, one on each beat
end = np.zeros((2, N)); endw = np.zeros((2, N)); te = T['end']
add(end, braam(G_HIT, 5.5, 3000), te, 0, 0.9); add(endw, braam(G_HIT, 5.5, 3000), te, 0, 0.4)
add(end, taiko(1.4), te, 0, 1.0); add(endw, taiko(1.4), te, 0, 0.5); add(end, knock(0.5), te, 0, 1.2)
x = pad([nz(k) for k in ['G2', 'D3', 'G3', 'B3', 'D4']], T['out'] - te + 0.1, 1500) * np.clip((T['out'] - te - tt(int((T['out'] - te + 0.1) * SR))) / 2.0, 0, 1)
add(end, x, te, 0, 0.13); add(endw, x, te, 0, 0.10)
for k, nm in enumerate(['G5', 'B5', 'D6', 'G6']):
    add(end, bell(nz(nm), 5.0, 0.10), te + 1.0 + 0.5 * k, [-0.4, 0.4, -0.2, 0.2][k]); add(endw, bell(nz(nm), 5.0, 0.16), te + 1.0 + 0.5 * k, [-0.4, 0.4, -0.2, 0.2][k])
endmix = end + np.stack([signal.fftconvolve(endw[c], ir[c])[:N] for c in range(2)]) * 0.9
endmix[:, :int(te * SR)] = 0; mix += endmix
fo0, fo1 = int((T['out'] - 1.2) * SR), int(T['out'] * SR)
mix[:, fo0:fo1] *= np.linspace(1, 0, fo1 - fo0) ** 1.5; mix = mix[:, :fo1]
# a look-ahead peak limiter: the loudest hits land just under full scale, everything else keeps its distance
pk = np.abs(mix).max(axis=0); mix /= np.percentile(pk[pk > 0], 99.9); pk = np.abs(mix).max(axis=0)
la = int(0.004 * SR); g = np.minimum(1, 0.89 / np.maximum(pk, 1e-9)); g = -maximum_filter1d(-g, 2 * la + 1)
g = np.concatenate([g[la:], np.full(la, g[-1])]); g = np.minimum(g, signal.lfilter([1 - 0.9993], [1, -0.9993], g - 1) + 1)
mix = np.clip(mix * g, -0.95, 0.95)
with wave.open(os.path.join(OUT, 'score.wav'), 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix.T * 32767).astype('<i2').tobytes())
print('score.wav', mix.shape[1] / SR, 's')
