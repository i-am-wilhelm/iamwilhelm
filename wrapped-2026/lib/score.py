"""2026, Wrapped: the score. Ten game-themed cues over one trap backbeat, one motif through all ten.

Drop-in for wrapped-2026/lib/score.py (same interface):
    python3 score.py WORK          -> WORK/audio/01.wav .. 10.wav   (one cue per slide, for the carousel)
    python3 score.py WORK film     -> WORK/audio/film.wav           (the ten as one unbroken score)
Reads WORK/events.json (src/timeline.mjs's TL), so picture and sound stay locked when timings change.

The design, in short:
- 150 BPM, half-time trap (snare on 3, feels like 75). Every slide's grid is anchored to its payoff,
  so each payoff lands on a bar's downbeat (the film-scoring "hit point" rule). Slide cuts sit
  in a one-beat stop filled by a level-transition swoosh.
- The Janus motif: three notes up a chord from its fifth below, three notes down the next chord
  from its third. Built from chord tones only, so it stays consonant over any chord (reel standard).
- Harmony: every cue rides G minor's bVI-bVII (Eb-F) into its drop. Nine drops land somewhere
  in minor; the tenth lands on G MAJOR: bVI-bVII-I, the classic level-clear cadence.
- Each cue is a different game screen (title, overworld, shop, boss, platformer, inventory,
  dungeon, stat screen, character select, victory). Every reveal in the picture gets a
  synthesized game sound pitched to the chord under it. All sounds are original, made here.
numpy + scipy only.
"""
import json, os, sys, wave
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve

SR = 48000
BPM = 150.0
B = 60.0 / BPM          # one beat
S16 = B / 4             # one sixteenth
rng = np.random.default_rng(2026)

# ---------------------------------------------------------------- pitch
def mf(m): return 440.0 * 2 ** ((m - 69) / 12)
CH = {'Gm': (7, (0, 3, 7)), 'F': (5, (0, 4, 7)), 'Eb': (3, (0, 4, 7)), 'Bb': (10, (0, 4, 7)),
      'D': (2, (0, 4, 7)), 'G': (7, (0, 4, 7)), 'Cm': (0, (0, 3, 7)), 'C': (0, (0, 4, 7))}
def pcs(ch): r, iv = CH[ch]; return {(r + i) % 12 for i in iv}
def tones(ch, lo, hi): p = pcs(ch); return [m for m in range(lo, hi + 1) if m % 12 in p]
def rootm(ch, lo): r = CH[ch][0]; return lo + ((r - lo) % 12)
def near(pc, target):
    m = target + ((pc - target) % 12)
    return m - 12 if m - target > 6 else m
def triad(ch, target):
    """root near target, third above, fifth below the root (the motif's three chord tones)."""
    r, iv = CH[ch]; R = near(r, target); return R - 5, R, R + iv[1]

# ---------------------------------------------------------------- dsp
_sos = {}
def filt(x, kind, fc, order=2):
    k = (kind, tuple(np.atleast_1d(fc).round(1)), order)
    if k not in _sos:
        f = np.clip(fc, 20, SR * 0.45)
        _sos[k] = butter(order, f, {'lp': 'low', 'hp': 'high', 'bp': 'band'}[kind], fs=SR, output='sos')
    return sosfilt(_sos[k], x, axis=0)
def adsr(n, nd, a=.004, d=.25, s=.5, r=.06):
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4)) * (s + (1 - s) * np.exp(-t / max(d, 1e-4)))
    k = np.arange(n) >= nd
    e[k] *= np.exp(-(np.arange(n)[k] - nd) / (max(r, 1e-3) * SR))
    return e
def osc(kind, f, n, duty=.5):
    f = np.full(n, f) if np.ndim(f) == 0 else f
    ph = np.cumsum(f) / SR
    p = ph % 1.0
    if kind == 'pulse': return np.where(p < duty, 1.0, -1.0)
    if kind == 'tri': return np.round((4 * np.abs(p - .5) - 1) * 7.5) / 7.5   # 4-bit, NES-style
    if kind == 'saw': return 2 * p - 1
    return np.sin(2 * np.pi * ph)
def tone(kind, m, dur, a=.004, d=.25, s=.5, r=.06, duty=.25, vib=0.0, glide=None, lp=None):
    n = int((dur + r * 5) * SR); nd = int(dur * SR)
    f = np.full(n, mf(m)); t = np.arange(n) / SR
    if glide is not None:
        g = min(n, int(.07 * SR)); f[:g] = np.geomspace(mf(glide), mf(m), g)
    if vib: f = f * (1 + vib * np.sin(2 * np.pi * 5.6 * t) * np.clip((t - .12) / .3, 0, 1))
    if kind == 'saw5':                      # supersaw
        x = sum(osc('saw', f * 2 ** (c / 1200), n) for c in (-14, -6, 0, 6, 14)) / 3.2
    elif kind == 'bell':                    # 2-op FM
        mod = np.sin(2 * np.pi * np.cumsum(f * 3.5) / SR) * 2.2 * np.exp(-t * 6)
        x = np.sin(2 * np.pi * np.cumsum(f) / SR + mod)
    else:
        x = osc(kind, f, n, duty)
    x = x * adsr(n, nd, a, d, s, r)
    return filt(x, 'lp', lp) if lp else x

# ---------------------------------------------------------------- the mix
class Mix:
    BUSES = ('drums', 'bass', 'music', 'sfx')
    def __init__(s, dur):
        s.dur = dur; s.n = int((dur + 2.5) * SR)
        s.b = {k: np.zeros((s.n, 2)) for k in s.BUSES}; s.send = np.zeros((s.n, 2)); s.duck = []
    def add(s, bus, x, t, g=1.0, pan=0.0, rev=0.0):
        i = int(round(t * SR))
        if i < 0: x = x[-i:]; i = 0
        n = min(len(x), s.n - i)
        if n <= 0: return
        x = x[:n] * g; L, R = np.sqrt(.5 * (1 - pan)), np.sqrt(.5 * (1 + pan))
        s.b[bus][i:i + n, 0] += x * L; s.b[bus][i:i + n, 1] += x * R
        if rev: s.send[i:i + n, 0] += x * L * rev; s.send[i:i + n, 1] += x * R * rev

# ---------------------------------------------------------------- drums (808 kit, synthesized)
def k808(m, dur, glide=None):
    n = int((dur + .06) * SR); t = np.arange(n) / SR
    f = np.full(n, mf(m)) * (1 + 1.6 * np.exp(-t * 38))
    if glide is not None:
        g0, g1 = int(.02 * SR), int(.13 * SR); g1 = min(g1, n)
        if g1 > g0: f[g0:g1] = np.geomspace(mf(glide), mf(m), g1 - g0) * (1 + 1.6 * np.exp(-t[g0:g1] * 38)); f[:g0] = f[g0]
    x = np.sin(2 * np.pi * np.cumsum(f) / SR)
    e = np.exp(-t / max(dur * .7, .3)); rel = int(.03 * SR); e[-rel:] *= np.linspace(1, 0, rel)
    return np.tanh(2.4 * x * e) * .85
def kclick():
    n = int(.09 * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * np.cumsum(170 * np.exp(-t * 30) + 55) / SR) * np.exp(-t * 34)
    x[:96] += rng.uniform(-1, 1, 96) * np.linspace(.6, 0, 96)
    return x
def clap(muff=False):
    n = int(.26 * SR); t = np.arange(n) / SR; nz = rng.standard_normal(n)
    e = np.zeros(n)
    for j, o in enumerate((0, .011, .022)):
        i = int(o * SR); e[i:] += np.exp(-(t[i:] - o) * (180 if j < 2 else 24)) * (.8 if j < 2 else 1)
    x = filt(nz * e, 'bp', [900, 3800]) * 2.2
    x += np.sin(2 * np.pi * 185 * t) * np.exp(-t * 40) * .5
    return filt(x, 'lp', 1400) if muff else x
def hat(open_=False, muff=False):
    n = int((.32 if open_ else .05) * SR); t = np.arange(n) / SR
    x = filt(rng.standard_normal(n), 'hp', 7200) * np.exp(-t * (11 if open_ else 95))
    return filt(x, 'lp', 3000) if muff else x
def crash():
    n = int(2.2 * SR); t = np.arange(n) / SR
    return filt(rng.standard_normal(n), 'hp', 3800) * np.exp(-t * 2.1) * (.6 + .4 * np.exp(-t * 14))
def riser(dur, top=79):
    n = int(dur * SR); t = np.arange(n) / SR; u = t / dur
    x = filt(rng.standard_normal(n), 'hp', 1200) * u ** 2.2 * .55
    f = mf(top - 24) * 2 ** (2 * u)
    x += filt(osc('saw', f, n), 'lp', 3500) * u ** 1.6 * .18
    return x
def subdrop():
    n = int(1.1 * SR); t = np.arange(n) / SR
    return np.tanh(1.6 * np.sin(2 * np.pi * np.cumsum(30 + 90 * np.exp(-t * 4.5)) / SR) * np.exp(-t * 2.6))
def swoosh(dur=.45):
    n = int(dur * SR); t = np.arange(n) / SR; u = t / dur
    x = rng.standard_normal(n) * u ** 3
    lo = filt(x, 'bp', [500, 2500]); hi = filt(x, 'hp', 4000)
    return (lo * (1 - u) + hi * u) * 1.4

# ---------------------------------------------------------------- game sounds (all original)
def sfx(kind, ch, k=0):
    """One game sound, pitched to the chord it sounds over. k: index for rising sequences."""
    T = tones(ch, 60, 100)
    def seq(notes, step, inst='pulse', duty=.25, last=.25, g=1.0, lp=None):
        out = np.zeros(int((step * len(notes) + last + .4) * SR))
        for j, m in enumerate(notes):
            d = last if j == len(notes) - 1 else step
            x = tone(inst, m, d, a=.002, d=.08 if j < len(notes) - 1 else .3, s=.35, r=.05, duty=duty, lp=lp)
            i = int(j * step * SR); out[i:i + len(x)] += x[:len(out) - i]
        return out * g
    hi = [m for m in T if m >= 79]
    if kind == 'sparkle':   # title glint: a 32nd arpeggio up through the chord
        return seq(hi[:7], .035, duty=.125, last=.4, g=.7)
    if kind == 'start':     # press start: two-note confirm
        a = [m for m in T if m >= 84][:3]
        return seq([a[0], a[2]], .07, duty=.5, last=.35, g=.8)
    if kind == 'pin':       # map node: blip that steps up the chord
        m = T[min(len(T) - 1, 7 + k)]
        n = int(.16 * SR); t = np.arange(n) / SR
        x = osc('tri', mf(m) * (1 + .5 * np.exp(-t * 60)), n) * np.exp(-t * 18)
        return x + filt(rng.standard_normal(n), 'hp', 5000) * np.exp(-t * 200) * .3
    if kind == 'warp':      # arrival: sweep up and land
        n = int(.22 * SR); t = np.arange(n) / SR
        x = osc('pulse', 300 * 2 ** (3.2 * t / .22), n, .5) * .35
        return np.concatenate([x, seq([hi[0], hi[2]], .06, duty=.5, last=.3, g=.8)])
    if kind == 'coin':      # count tick: quick triad, each one a step higher
        base = 6 + (k % 6); c = lambda i: T[min(i, len(T) - 1)]
        return seq([c(base), c(base + 1), c(base + 2)], .028, duty=.25, last=.18, g=.7)
    if kind == 'itemget':   # item get: two-octave arpeggio, then the chord rings
        a = [m for m in T if m >= 70][:7]
        return seq(a, .045, duty=.5, last=.7, g=.75)
    if kind == 'combo':     # coin shower
        out = np.zeros(int(.9 * SR))
        for j in range(6):
            x = sfx('coin', ch, k + j); i = int(j * .06 * SR); out[i:i + len(x)] += x[:len(out) - i] * (.9 - j * .08)
        return out
    if kind == 'alarm':     # boss warning: root and fifth, four times
        r = [m for m in T if m >= 72][:3]
        return seq([r[0], r[2]] * 3, .09, duty=.5, last=.12, g=.45, lp=2600)
    if kind == 'shing':     # gold shine: a ringing ping over a bright swish
        n = int(.9 * SR); t = np.arange(n) / SR
        sw = filt(rng.standard_normal(n), 'hp', 6000) * np.exp(-t * 9) * .5
        return sw + tone('bell', hi[3], .5, d=.5, s=0, r=.3)[:n] * .5
    if kind == 'slam':      # boss slam: power chord + noise
        r = rootm(ch, 40)
        x = tone('saw5', r, .9, d=.5, s=.3, r=.2, lp=2200) + tone('saw5', r + 7, .9, d=.5, s=.3, r=.2, lp=2200)
        n = len(x); t = np.arange(n) / SR
        x = np.tanh(x * 2.2) * .5 + filt(rng.standard_normal(n), 'lp', 1800) * np.exp(-t * 9) * .5
        return x
    if kind == 'jump':      # platform jump: pulse pitch-sweep up to a chord tone
        m = T[min(len(T) - 1, 6 + k % 5)]; n = int(.12 * SR); t = np.arange(n) / SR
        return osc('pulse', mf(m - 12) * 2 ** (t / .12), n, .25) * np.exp(-t * 14) * .5
    if kind == 'oneup':     # extra life: six notes climbing the chord
        a = [m for m in T if m >= 76][:6]
        return seq(a, .07, duty=.5, last=.35, g=.8)
    if kind == 'collect':   # inventory: a bell for each item, stepping up
        m = T[min(len(T) - 1, 6 + k)]
        return tone('bell', m, .5, d=.35, s=0, r=.25) * .7
    if kind == 'powerup':   # inventory full: fast climb with vibrato on top
        a = [m for m in T if m >= 67][:9]
        out = seq(a[:-1], .03, duty=.5, last=.03, g=.6)
        x = tone('pulse', a[-1], .5, d=.6, s=.6, r=.2, duty=.5, vib=.012) * .6
        return np.concatenate([out[:int(.03 * 8 * SR)], x])
    if kind == 'door':      # dungeon door: low rumble that opens into a chime
        n = int(1.0 * SR); t = np.arange(n) / SR
        x = filt(rng.standard_normal(n), 'lp', 220) * np.minimum(1, t / .3) * np.exp(-t * 2) * 1.2
        return x + seq(hi[:4], .09, inst='bell', last=.6, g=.45)[:n]
    if kind == 'secret':    # secret found: four slow bells
        a = [m for m in T if m >= 74][:4]
        return seq(a, .11, inst='bell', last=1.0, g=.8)
    if kind == 'tally':     # stat row: short high blip, each row higher
        m = T[min(len(T) - 1, 7 + k)]
        return tone('pulse', m, .05, d=.05, s=.2, r=.03, duty=.125) * .6
    if kind == 'slot':      # the spinning counter: chord tones jittering
        notes = [hi[int(rng.integers(0, min(6, len(hi))))] for _ in range(22)]
        return seq(notes, .04, duty=.125, last=.05, g=.4)
    if kind == 'levelup':   # level up: triplet climb, held top note
        a = [m for m in T if m >= 72][:6]
        return seq(a, B / 3, duty=.5, last=.8, g=.75)
    if kind == 'cursor':    # character select cursor
        m = T[min(len(T) - 1, 8 + (k % 3))]
        return tone('pulse', m, .03, d=.03, s=.1, r=.02, duty=.5) * .35
    if kind == 'select':    # player selected
        a = [m for m in T if m >= 74][:4]
        return seq([a[0], a[3]], .08, duty=.5, last=.6, g=.85)
    if kind == 'victory':   # the coin lands
        a = [m for m in T if m >= 67][:8]
        return seq(a, .04, duty=.5, last=1.2, g=.7)
    if kind == 'firework':
        n = int(1.4 * SR); t = np.arange(n) / SR; out = np.zeros(n)
        for j in range(5):
            o = .08 + j * .19; i = int(o * SR); tt = t[:n - i]
            out[i:] += filt(rng.standard_normal(n - i), 'hp', 2500) * np.exp(-tt * 9) * (rng.random(n - i) < .35) * .6
        w = osc('sine', mf(hi[4]) * 2 ** (-t * 1.4), n) * np.exp(-t * 3) * .2
        return out + w
    raise KeyError(kind)

# ---------------------------------------------------------------- the ten screens
# lead: chords for the bars before the drop (bar -1 is the bar right before it); post: bars from the drop.
# motif: how the Janus motif is treated. inst: its voice. energy: 0..1 drives hats, 808 pattern, arps.
# sfx: which game sound each kind of hit in the timeline plays.
THEMES = {
 1: dict(name='Title screen', lead={-1: 'F', -2: 'Eb'}, pre='Gm', post=['Gm', 'F', 'Eb', 'F'],
         motif='plain', inst=('pulse', .125), reg=79, energy=.45, arp=False, pad=.8,
         sfx={'glint': 'sparkle', 'hit': 'start'}),
 2: dict(name='Overworld', lead={-1: 'F', -2: 'Eb'}, pre='Gm', post=['Gm', 'Eb', 'F', 'Gm'],
         motif='echo', inst=('pulse', .25), reg=79, energy=.55, arp=False, pad=.6,
         sfx={'tick': 'pin', 'hit': 'warp'}),
 3: dict(name='Item shop', lead={-1: 'F', -2: 'Eb'}, pre='Gm', post=['Bb', 'F', 'Gm', 'Eb'],
         motif='bounce', inst=('pulse', .5), reg=82, energy=.6, arp=True, pad=.5,
         sfx={'tick': 'coin', 'hit': 'itemget', 'hit2': 'combo'}),
 4: dict(name='Boss', lead={-1: 'F', -2: 'Eb'}, pre='Gm', post=['Gm', 'Eb', 'F', 'Gm'],
         motif='low', inst=('saw5', 0), reg=55, energy=.7, arp=False, pad=1.0, alarm=True,
         sfx={'glint': 'shing', 'hit': 'slam'}),
 5: dict(name='Platformer', lead={-1: 'F', -2: 'Eb'}, pre='Gm', post=['Eb', 'F', 'Gm', 'Gm'],
         motif='run', inst=('pulse', .25), reg=79, energy=.8, arp=True, pad=.5, jumps=True,
         sfx={'hit': 'oneup'}),
 6: dict(name='Inventory', lead={-1: 'F', -2: 'Eb'}, pre='Gm', post=['Eb', 'Bb', 'F', 'Gm'],
         motif='mirror', inst=('bell', 0), reg=82, energy=.5, arp=True, pad=.7,
         sfx={'tick': 'collect', 'hit': 'powerup'}),
 7: dict(name='Dungeon', lead={-1: 'F', -2: 'Eb'}, pre='Gm', post=['Gm', 'F', 'Eb', 'F'],
         motif='canon', inst=('bell', 0), reg=79, energy=.85, arp=False, pad=1.0,
         sfx={'glint': 'door', 'hit': 'secret'}),
 8: dict(name='Stat screen', lead={-1: 'F', -2: 'Eb'}, pre='Gm', post=['Bb', 'F', 'Bb', 'F'],
         motif='climb', inst=('pulse', .125), reg=82, energy=.65, arp=True, pad=.6,
         sfx={'tick': 'tally', 'glint': 'slot', 'hit': 'levelup'}),
 9: dict(name='Character select', lead={-1: 'Eb', -2: 'Cm'}, pre='Gm', post=['D', 'Eb', 'D', 'D'],
         motif='thirds', inst=('pulse', .25), reg=81, energy=.6, arp=False, pad=.9, cursor=True,
         sfx={'hit': 'select'}),
 10: dict(name='Victory', lead={-1: 'F', -2: 'Eb'}, pre='D', post=['G', 'Eb', 'G', 'G'],
          motif='triumph', inst=('saw5', 0), reg=79, energy=1.0, arp=True, pad=1.0, medley=True,
          sfx={'hit': 'victory', 'hit2': 'firework'}),
}
MEDLEY = ['pin', 'coin', 'coin', 'combo', 'jump', 'collect', 'secret']   # slide 10's falling numbers, each in its own reel's sound

# ---------------------------------------------------------------- composing one cue
def compose(mx, n, s, off, film=False, last=False):
    th = THEMES[n]; dur, pay = s['dur'], s['pay']
    T0 = off + pay                                         # time of the drop (beat 0)
    bt = lambda b: T0 + b * B                              # beat -> seconds
    b_first = int(np.ceil(-pay / B - 1e-9))
    stop = dur - (0.02 if last else B * .9)                # the groove stops a beat short of the cut
    b_end = int(np.floor((stop - pay) / B / .25 + 1e-9)) * .25   # last 16th that sounds
    def chord(b):
        bar = int(np.floor(b / 4 + 1e-9))
        if bar < 0: return th['lead'].get(bar, th['pre'])
        return th['post'][min(bar, len(th['post']) - 1)]
    E = th['energy']; muffled = lambda b: b < 0

    # --- pads: one chord per bar, soft, under everything
    if th['pad']:
        bar = int(np.floor(b_first / 4))
        while bar * 4 < b_end:
            b0 = max(bar * 4, b_first); b1 = min(bar * 4 + 4, b_end + .25); ch = chord(b0)
            for j, m in enumerate(tones(ch, 55, 67)[:3]):
                x = tone('saw', m, (b1 - b0) * B, a=.08, d=.8, s=.7, r=.25, lp=1500 if b0 >= 0 else 900)
                x += tone('saw', m + .08, (b1 - b0) * B, a=.08, d=.8, s=.7, r=.25, lp=1500 if b0 >= 0 else 900)
                mx.add('music', x, bt(b0), .035 * th['pad'], pan=(j - 1) * .5, rev=.35)
            bar += 1

    # --- lead-up: hats ticking, 808 on downbeats, the build in the roll windows, a riser, then a gap
    b = b_first
    while b < 0:
        st = int(round((b - np.floor(b / 4) * 4) * 4))     # 16th step in the bar
        t = bt(b)
        if st % 2 == 0: mx.add('drums', hat(muff=True), t, .18 + .08 * (st % 4 == 0), pan=.25)
        if st == 0 and b <= -4: mx.add('bass', k808(rootm(chord(b), 28), B * 3.5), t, .4)
        if st % 2 == 0:                                    # a filtered arpeggio that opens up toward the drop
            u = (b - b_first) / max(-b_first, 1); T = tones(chord(b), 67, 84); j = int(round(b * 2))
            seq = T[:4] + T[2:0:-1]
            mx.add('music', tone('tri', seq[j % len(seq)], S16 * 1.6, d=.12, s=.3, r=.05, lp=900 + 4200 * u * u), t, .2 + .12 * u, pan=(-.3, .3)[j % 2], rev=.25)
        if st == 8 and b <= -5: mx.add('drums', clap(muff=True), t, .35)
        b += .25
    rolls = [s[k] for k in ('roll', 'roll2') if k in s]
    for a, z in rolls:                                      # hats accelerate through each roll window
        x, k = a, 0
        while x < z - .01:
            u = (x - a) / max(z - a, .01)
            mx.add('drums', hat(), off + x, .14 + .2 * u, pan=(-.3, .3)[k % 2]); k += 1
            x += S16 * (1.0 if u < .4 else .5 if u < .75 else 1 / 3)
        snr = max(a, z - B * 2)                             # snare roll over the last two beats
        x, k = snr, 0
        while x < z - .03:
            u = (x - snr) / max(z - snr, .01)
            mx.add('drums', clap(), off + x, .12 + .35 * u * u); x += S16 * (.5 if u > .5 else 1); k += 1
        mx.add('sfx', riser(z - a + .05, top=th['reg']), off + a, .35)
    if th.get('alarm'):
        for b in np.arange(max(b_first, -8), -1, 2.0):      # boss warning every two beats
            mx.add('sfx', sfx('alarm', chord(b)), bt(b), .55, rev=.2)
    if th.get('jumps'):
        for j, b in enumerate(np.arange(max(b_first, -12), -.5, .5)):
            mx.add('sfx', sfx('jump', chord(b), j), bt(b), .5, pan=(-.35, .35)[j % 2])
    if th.get('cursor'):
        for j, b in enumerate(np.arange(max(b_first, -12), -.5, .5)):
            mx.add('sfx', sfx('cursor', chord(b), j), bt(b), .8, pan=(-.4, .4)[j % 2])
    if th.get('medley'):                                   # each of the year's numbers lands in its own reel's sound
        for j, kind in enumerate(MEDLEY):
            at = off + 1.95 + j * .28
            mx.add('sfx', sfx(kind, chord((at - T0) / B), j), at, .55, pan=(j - 3) * .12, rev=.25)
    # tease: the motif's first face, soft and filtered, in the bar before the build if there is room
    if b_first <= -8:
        lo, rt, th3 = triad(chord(-8), th['reg'])
        for j, (m, o, d) in enumerate(zip((lo, rt, th3), (0, .75, 1.5), (.75, .75, 1.5))):
            mx.add('music', tone('tri', m, d * B * .9, d=.3, s=.6, r=.1, lp=2500), bt(-8 + o), .16, rev=.3)
    # reverse crash into the drop
    rc = crash()[::-1][-int(1.2 * SR):] * np.linspace(0, 1, int(1.2 * SR)) ** 2
    mx.add('drums', rc, T0 - 1.2, .35)

    # --- the drop
    mx.add('drums', crash(), T0, .6, rev=.2)
    mx.add('bass', subdrop(), T0, .5)
    mx.duck.append(T0)

    # --- post-drop groove: half-time trap
    prev808 = None
    pat = {0: [0, 10], 1: [0, 7, 11], 2: [0, 10, 13], 3: [0, 3, 11]}
    b = 0.0
    while b <= b_end + 1e-9:
        bar = int(b // 4); st = int(round((b - bar * 4) * 4)); t = bt(b); ch = chord(b)
        kicks = pat[bar % 4] if E >= .55 else [0, 10]
        if st in kicks:
            nxt = [k for k in kicks if k > st]; length = ((nxt[0] if nxt else 16) - st) * S16
            r = rootm(ch, 28) + (12 if (st != 0 and E >= .7 and bar % 2) else 0)
            gl = prev808 if (prev808 is not None and prev808 != r and st != 0) else None
            mx.add('bass', k808(r, min(length, 1.4), glide=gl), t, .8); prev808 = r
            mx.add('drums', kclick(), t, .55); mx.duck.append(t)
        if st == 8: mx.add('drums', clap(), t, .62, rev=.12)
        if st == 15 and E >= .75: mx.add('drums', clap(), t, .16)
        # hats: 8ths always; 16ths when hot; rolls at the end of every other bar
        roll = (bar % 2 == 1 and st >= 12) or (E >= .8 and st >= 14)
        if roll:
            div = 3 if (bar % 4 == 3 and E >= .6) else 2
            for j in range(div): mx.add('drums', hat(), t + j * S16 / div, .2 + .05 * j, pan=.2)
        elif st % 2 == 0 or E >= .7:
            mx.add('drums', hat(), t, (.26 if st % 4 == 0 else .17) * (1 if st % 2 == 0 else .7), pan=.2)
        if E >= .6 and st == 14 and bar % 2 == 0: mx.add('drums', hat(open_=True), t, .16, pan=-.2)
        b += .25

    # --- arps: 16th chord tones under the motif
    if th['arp']:
        b = 0.0
        while b <= b_end:
            ch = chord(b); T = tones(ch, 67, 86); j = int(round(b * 4))
            seq = T[:4] + T[2:0:-1]; m = seq[j % len(seq)]
            mx.add('music', tone('pulse', m, S16 * .8, d=.06, s=.3, r=.03, duty=.25, lp=5000), bt(b), .07,
                   pan=(-.45, .45)[j % 2], rev=.15)
            b += .25

    # --- the motif, treated for this screen
    notes = motif(th, chord)
    inst, duty = th['inst']
    for (ob, d, m, g) in notes:
        if ob > b_end: continue
        d = min(d, b_end + 1 - ob)
        kw = dict(d=.4, s=.55, r=.12, duty=duty or .5)
        if inst == 'bell': kw = dict(d=.5, s=.15, r=.35)
        if inst == 'saw5': kw = dict(a=.01, d=.6, s=.7, r=.2)
        x = tone(inst, m, d * B * .92, vib=.006 if d >= 1.5 else 0, lp=6000 if inst == 'saw5' else 7000, **kw)
        lvl = {'pulse': .24, 'bell': .48, 'saw5': .26, 'tri': .45}[inst] * g
        mx.add('music', x, bt(ob), lvl, pan=0, rev=.3)
        if th['motif'] in ('echo',):
            mx.add('music', x, bt(ob + .75), lvl * .45, pan=.5, rev=.4)
        if inst == 'saw5':   # double the hero line an octave down on a pulse for chip bite
            mx.add('music', tone('pulse', m - 12, d * B * .92, d=.4, s=.5, r=.1, duty=.25, lp=4000), bt(ob), .08)

    # --- game sounds on the picture's reveals
    k = 0
    for at, kind in s['hits']:
        name = th['sfx'].get(kind)
        if not name: continue
        t = off + at; ch = chord((t - T0) / B)
        g = {'tick': .55, 'glint': .6, 'hit': .8, 'hit2': .7}[kind]
        mx.add('sfx', sfx(name, ch, k), t, g, pan=0, rev=.25)
        if kind == 'tick': k += 1
        if kind == 'hit2' and n == 3:  # 12 brands, 14 markets: the drums answer
            mx.add('drums', crash(), t, .25)

    # --- the end of the cue
    if last:   # the finale: one last G major, everything on it, ringing out
        tb = 8.0
        for m in tones('G', 55, 91):
            mx.add('music', tone('saw5', m, 1.7, a=.01, d=1.2, s=.6, r=.5, lp=5500), bt(tb), .05, rev=.4)
        mx.add('music', tone('pulse', 91, 1.6, d=.8, s=.6, r=.4, duty=.25, vib=.01), bt(tb), .14, rev=.4)
        mx.add('bass', k808(rootm('G', 28), 1.6), bt(tb), .95)
        mx.add('drums', crash(), bt(tb), .55, rev=.3)
        mx.add('sfx', sfx('firework', 'G'), bt(tb) + .3, .5, rev=.3)
    elif film:
        mx.add('sfx', swoosh(.5), off + dur - .5, .3)      # level transition into the next screen

# ---------------------------------------------------------------- the motif and its ten treatments
def faceA(ch, reg, at, rhythm=(.75, .75, 2.5), g=1.0):
    lo, r, t3 = triad(ch, reg); o = 0.0; out = []
    for m, d in zip((lo, r, t3), rhythm): out.append((at + o, d, m, g)); o += d
    return out
def faceB(ch, reg, at, rhythm=(.75, .75, 2.5), g=1.0):
    lo, r, t3 = triad(ch, reg); o = 0.0; out = []
    for m, d in zip((t3, r, lo), rhythm): out.append((at + o, d, m, g)); o += d
    return out
def motif(th, chord):
    v, R = th['motif'], th['reg']
    if v == 'plain':      # stated plainly: up over bar 0, down over bar 1, up again over bar 2
        return faceA(chord(0), R, 0) + faceB(chord(4), R, 4) + faceA(chord(8), R, 8)
    if v == 'echo':       # overworld: the same, with a dotted echo (handled in compose)
        return faceA(chord(0), R, 0) + faceB(chord(4), R, 4) + faceA(chord(8), R + 2, 8)
    if v == 'bounce':     # shop: short and plucky, the first face twice per bar
        r = (.5, .5, 1.0); return [n for b in range(0, 12, 2) for n in (faceA if b % 4 == 0 else faceB)(chord(b), R, b, r)]
    if v == 'low':        # boss: augmented, in the bass register
        return faceA(chord(0), R, 0, (1.5, 1.5, 5.0)) + faceB(chord(8), R, 8, (1.0, 1.0, 2.0))
    if v == 'run':        # platformer: diminution, sixteenth-note runs
        out = []
        for b in np.arange(0, 12, .75):
            f = faceA if int(b / .75) % 2 == 0 else faceB
            out += f(chord(b), R + (3 if b >= 8 else 0), b, (.25, .25, .25), .8)
        return out
    if v == 'mirror':     # inventory: inverted, the down face first
        return faceB(chord(0), R, 0) + faceA(chord(4), R, 4) + faceB(chord(8), R, 8)
    if v == 'canon':      # dungeon: two voices, the second a beat behind and an octave down
        a = faceA(chord(0), R, 0) + faceB(chord(4), R, 4) + faceA(chord(8), R, 8)
        return a + [(o + 1, d, m - 12, .7) for (o, d, m, g) in a]
    if v == 'climb':      # stat screen: the up face sequenced higher each half bar
        return [n for j, b in enumerate(range(0, 10, 2)) for n in faceA(chord(b), R + 3 * j, b, (.5, .5, 1.0))]
    if v == 'thirds':     # character select: harmonized, both faces with a chord tone on top
        a = faceA(chord(0), R, 0) + faceB(chord(4), R, 4) + faceA(chord(8), R, 8)
        out = []
        for (o, d, m, g) in a:
            T = tones(chord(o), m + 1, m + 6); out += [(o, d, m, g)] + ([(o, d, T[0], .6)] if T else [])
        return out
    if v == 'triumph':    # victory: the motif in G major, then the cadence run home
        return (faceA('G', R, 0, (.75, .75, 2.5)) +
                faceB('Eb', R, 4, (.5, .5, 1.0)) + faceA('F', R, 6, (.5, .5, 1.0)))
    raise KeyError(v)

# ---------------------------------------------------------------- finishing
def reverb_ir(sec=2.2):
    n = int(sec * SR); t = np.arange(n) / SR
    ir = rng.standard_normal((n, 2)) * np.exp(-t * 3.2)[:, None]
    ir = filt(ir, 'lp', 6500); ir[:int(.018 * SR)] = 0
    return ir / np.sqrt((ir ** 2).sum(0))
def finish(mx, total, path, fade_end=.25):
    n = int(total * SR)
    # sidechain: music and pads dip under each 808 hit
    g = np.ones(mx.n)
    for t in mx.duck:
        i = int(t * SR); m = min(int(.22 * SR), mx.n - i)
        if m > 0: g[i:i + m] = np.minimum(g[i:i + m], 1 - .38 * np.exp(-np.arange(m) / SR / .06))
    ir = reverb_ir()
    wet = np.stack([fftconvolve(mx.send[:, c], ir[:, c])[:mx.n] for c in (0, 1)], 1) * .55
    out = (mx.b['drums'] + mx.b['bass'] * 1.0 + (mx.b['music'] + wet * .8) * g[:, None] + mx.b['sfx'] + wet * .2 * (1 - g[:, None]))
    out = filt(out, 'hp', 28)[:n]
    t = np.arange(n) / SR
    out *= np.minimum(1, t / .01)[:, None] * np.minimum(1, (total - t) / fade_end)[:, None]
    out = np.tanh(out * 1.25) / np.tanh(1.25)
    pk = np.abs(out).max(); out = out / max(pk, 1e-9) * .89
    w = wave.open(path, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((out * 32767).astype('<i2').tobytes()); w.close()

if __name__ == '__main__':
    WORK = sys.argv[1]
    ev = {int(k): v for k, v in json.load(open(os.path.join(WORK, 'events.json'))).items()}
    os.makedirs(os.path.join(WORK, 'audio'), exist_ok=True)
    order = sorted(ev)
    if len(sys.argv) > 2 and sys.argv[2] == 'film':
        total = sum(ev[k]['dur'] for k in order); mx = Mix(total); off = 0.0
        for k in order:
            compose(mx, k, ev[k], off, film=True, last=(k == order[-1])); off += ev[k]['dur']
        finish(mx, total, os.path.join(WORK, 'audio', 'film.wav'), fade_end=.6); print('score: film', round(total, 1), 's')
    else:
        only = [int(a) for a in sys.argv[2:]] or order
        for k in only:
            mx = Mix(ev[k]['dur']); compose(mx, k, ev[k], 0.0, film=False, last=(k == order[-1]))
            finish(mx, ev[k]['dur'], os.path.join(WORK, 'audio', f'{k:02d}.wav'))
        print('score:', len(only), 'cues')
