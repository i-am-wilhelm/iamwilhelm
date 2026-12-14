"""One short cue per slide, synthesized: a roll under the lead-up, a chord on the payoff.
G major throughout, every note a tone of its chord (the reel standard: consonant, regular).
Reads .work/events.json (written by make.mjs from src/timeline.mjs), writes .work/audio/NN.wav.
numpy only."""
import json, os, sys, wave
import numpy as np
SR = 48000
WORK = sys.argv[1]
ev = json.load(open(os.path.join(WORK, 'events.json')))
os.makedirs(os.path.join(WORK, 'audio'), exist_ok=True)
N = lambda name: 440.0 * 2 ** (({'C':-9,'D':-7,'E':-5,'F#':-3,'G':-2,'A':0,'B':2}[name[:-1]] + 12 * (int(name[-1]) - 4)) / 12)
CH = {'G': ['G2','G3','D4','G4','B4','D5'], 'C': ['C3','G3','C4','E4','G4','C5'], 'D': ['D3','A3','D4','F#4','A4','D5']}
SCALE = ['G4','A4','B4','D5','E5','G5','A5','B5','D6']
def tone(f, dur, attack=0.004, decay=3.0, harm=(1, .35, .12, .05)):
    t = np.arange(int(dur * SR)) / SR
    x = sum(a * np.sin(2 * np.pi * f * (i + 1) * t) for i, a in enumerate(harm))
    return x * np.minimum(1, t / attack) * np.exp(-t * decay)
def put(buf, x, at, gain=1.0, pan=0.0):
    i = int(at * SR); n = min(len(x), buf.shape[0] - i)
    if n <= 0: return
    buf[i:i+n, 0] += x[:n] * gain * (1 - max(0, pan)); buf[i:i+n, 1] += x[:n] * gain * (1 + min(0, pan))
def lowpass(x, k):
    y = np.empty_like(x); a = 0.0
    for i in range(len(x)): a += k * (x[i] - a); y[i] = a
    return y
rng = np.random.default_rng(2026)
def cue(buf, n, s, off=0.0):
    """One slide's roll and hits, laid into buf starting at off seconds."""
    for key in ('roll', 'roll2'):
        if key not in s: continue
        a, b = s[key]; x = a; k = 0
        while x < b - 0.02:
            u = (x - a) / (b - a)
            put(buf, tone(N('D3') * (1 if k % 2 else 0.5), .18, decay=22, harm=(1, .5, .25)), off + x, .10 + .22 * u * u, pan=.3 if k % 2 else -.3)
            x += 0.19 - 0.125 * u; k += 1
        m = int((b - a) * SR); noise = lowpass(rng.standard_normal(m), .08); up = np.linspace(0, 1, m) ** 2.5
        put(buf, noise * up, off + a, .5)
    ti = 0; h2 = 0
    for at, kind in s['hits']:
        at += off
        if kind == 'tick':
            put(buf, tone(N(SCALE[ti % len(SCALE)]), .9, decay=7), at, .22, pan=(-.4, .4)[ti % 2]); ti += 1
        elif kind == 'glint':
            for j, nn in enumerate(['B5', 'D6', 'G6']): put(buf, tone(N(nn), 1.6, decay=3.2, harm=(1, .2)), at + j * .05, .12)
        else:
            name = 'G' if kind == 'hit' else ['C', 'D'][h2 % 2] if str(n) == '3' else 'G'
            if kind == 'hit2': h2 += 1
            g = 1.0 if kind == 'hit' else 0.6
            tt = np.arange(int(1.2 * SR)) / SR
            boom = np.sin(2*np.pi*(N(CH[name][0]) * tt + 30 * (1 - np.exp(-tt * 18)) / 18)) * np.exp(-tt * 3.5)
            put(buf, boom, at, .8 * g)
            for j, nn in enumerate(CH[name]): put(buf, tone(N(nn), 3.2, decay=1.5, harm=(1, .45, .22, .1, .05)), at + j * .012, .17 * g, pan=(j - 2.5) / 5)
            m = int(.9 * SR); sh = rng.standard_normal(m); sh = sh - lowpass(sh, .25); put(buf, sh * np.exp(-np.arange(m)/SR * 6), at, .1 * g)
def finish(buf, dur, name, bedgain=.05):
    t = np.arange(buf.shape[0]) / SR
    # the bed: a G drone, barely there, one breath for the whole cue
    bed = (np.sin(2*np.pi*N('G2')*t) + .5*np.sin(2*np.pi*N('D3')*t)) * bedgain * np.minimum(1, t/1.2) * np.minimum(1, (dur - t)/1.0)
    buf[:, 0] += bed; buf[:, 1] += bed
    buf *= np.minimum(1, (dur - t) / 0.35)[:, None]
    buf = np.tanh(buf * 1.1) * 0.8
    w = wave.open(os.path.join(WORK, 'audio', name), 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((buf * 32767).astype('<i2').tobytes()); w.close()
if len(sys.argv) > 2 and sys.argv[2] == 'film':
    # the whole set as one film: the cues in order over one unbroken bed
    order = sorted(ev, key=int); total = sum(ev[n]['dur'] for n in order); buf = np.zeros((int(total * SR), 2)); off = 0.0
    for n in order: cue(buf, n, ev[n], off); off += ev[n]['dur']
    finish(buf, total, 'film.wav', bedgain=.07); print('score: film', round(total, 1), 's')
else:
    for n, s in ev.items():
        buf = np.zeros((int(s['dur'] * SR), 2)); cue(buf, n, s); finish(buf, s['dur'], f'{int(n):02d}.wav')
    print('score:', len(ev), 'cues')
