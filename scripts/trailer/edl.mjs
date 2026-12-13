// The shot list of the Horoskopos v.2 trailer: the one source of truth for the capture, the score and the edit.
// 4/4 at 120: a beat is 0.5 s (15 frames), a bar is 2 s. The tune stays inside G major (the house chart's key):
// every note is a tone of the bar's chord, and the chords are G, D, E minor and C.
export const FPS = 30, BEAT = 0.5, BAR = 2.0, DUR = 45.0;
export const T = { click: 3.2, title: 8, fates: 12, gods: 16, rooms: 20, seasons: 24, key: 28, voices: 30, climax: 32, cut: 37.75, end: 38, out: 45 };

const PC = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
export const hzOf = (name) => { const m = /^([A-G]#?)(\d)$/.exec(name); return 440 * 2 ** ((PC[m[1]] - 9) / 12 + (+m[2] - 4)); };
const CH = {
  G:  { bass: 'G2', b3: 'G3', nep: 'D4', sun: 'G4', sat: ['G3', 'D4'], moon: ['B4', 'D5'], ven: 'D5', mer: ['B5', 'D6', 'G6', 'D6'], mars: 'D4', ura: 'G5', pad: ['G2', 'D3', 'G3', 'B3', 'D4'], run: ['B4', 'D5', 'G5', 'B5'] },
  D:  { bass: 'D2', b3: 'D3', nep: 'A3', sun: 'D4', sat: ['D3', 'A3'], moon: ['D5', 'A4'], ven: 'F#5', mer: ['F#5', 'A5', 'D6', 'A5'], mars: 'A4', ura: 'D5', pad: ['D2', 'A2', 'D3', 'F#3', 'A3'], run: ['D5', 'F#5', 'A5', 'D6'] },
  Em: { bass: 'E2', b3: 'E3', nep: 'B3', sun: 'E4', sat: ['E3', 'B3'], moon: ['B4', 'E5'], ven: 'G5', mer: ['G5', 'B5', 'E6', 'B5'], mars: 'B4', ura: 'E5', pad: ['E2', 'B2', 'E3', 'G3', 'B3'], run: ['B4', 'E5', 'G5', 'B5'] },
  C:  { bass: 'C2', b3: 'C3', nep: 'G3', sun: 'C4', sat: ['C3', 'G3'], moon: ['E5', 'C5'], ven: 'E5', mer: ['E5', 'G5', 'C6', 'G5'], mars: 'G4', ura: 'C5', pad: ['C2', 'G2', 'C3', 'E3', 'G3'], run: ['C5', 'E5', 'G5', 'C6'] },
};
// bar n starts at 2n seconds. Title on bar 4, the montage from bar 6, the finale bars 16 to 18, the end card on bar 19.
const SEQ = ['G', 'G', 'G', 'G', 'G', 'G', 'G', 'D', 'Em', 'C', 'G', 'D', 'Em', 'C', 'G', 'D', 'Em', 'C', 'D'];
const LAYERS = (bar) => bar < 4 ? [] : bar < 6 ? ['pluto', 'jupiter', 'sun'] : bar < 8 ? ['pluto', 'jupiter', 'sun', 'moon'] : bar < 10 ? ['pluto', 'jupiter', 'sun', 'moon', 'saturn', 'neptune']
  : bar < 12 ? ['pluto', 'jupiter', 'sun', 'moon', 'saturn', 'neptune', 'venus', 'mars'] : ['pluto', 'jupiter', 'sun', 'moon', 'saturn', 'neptune', 'venus', 'mars', 'mercury', 'uranus'];
const GAIN = { pluto: 0.14, jupiter: 0.13, neptune: 0.08, sun: 0.14, saturn: 0.10, moon: 0.18, venus: 0.10, mercury: 0.07, mars: 0.10, uranus: 0.08 };

export function events() {
  const ev = [], r = (x) => +x.toFixed(4);
  const voice = (id, t, name, dur) => { if (t < T.cut - 1e-6) ev.push({ t: r(t), type: 'voice', id, f: hzOf(name), dur: Math.min(dur, T.cut - t), gain: GAIN[id], flash: r(t) }); };
  const knock = (t, level) => { if (t < T.cut - 1e-6) ev.push({ t: r(t), type: 'knock', level }); };
  for (let bar = 0; bar < 19; bar++) {
    const t0 = bar * BAR, c = CH[SEQ[bar]], L = LAYERS(bar), has = (id) => L.includes(id), fin = bar >= 16;
    // the planets, each in its own steady figure
    if (has('pluto')) voice('pluto', t0, c.bass, 1.9);
    if (has('jupiter')) voice('jupiter', t0, c.b3, 1.9);
    if (has('neptune')) voice('neptune', t0, c.nep, 1.9);
    if (has('sun')) { voice('sun', t0, c.sun, 0.9); voice('sun', t0 + 1, c.sun, 0.9); }
    if (has('saturn')) for (let b = 0; b < 4; b++) voice('saturn', t0 + b * BEAT, c.sat[b % 2], 0.2);
    if (has('moon')) { if (fin) c.run.forEach((nm, b) => voice('moon', t0 + b * BEAT, nm, 0.6)); else { voice('moon', t0, c.moon[0], 1.0); voice('moon', t0 + 1, c.moon[1], 1.0); } }
    if (has('venus')) { voice('venus', t0 + BEAT, c.ven, 0.42); voice('venus', t0 + 3 * BEAT, c.ven, 0.42); }
    if (has('mercury')) c.mer.forEach((nm, b) => voice('mercury', t0 + (b + 0.5) * BEAT, nm, 0.22));
    if (has('mars')) voice('mars', t0 + 3.5 * BEAT, c.mars, 0.3);
    if (has('uranus')) voice('uranus', t0 + 3 * BEAT, c.ura, 0.36);
    // the tune, held under the Moon's notes from Rooms on, and an octave up in the finale
    if (bar >= 10 && !fin) { ev.push({ t: r(t0), type: 'lead', f: hzOf(c.moon[0]), dur: 1.0, level: 0.5 }); ev.push({ t: r(t0 + 1), type: 'lead', f: hzOf(c.moon[1]), dur: 1.0, level: 0.5 }); }
    if (fin) c.run.forEach((nm, b) => { const t = t0 + b * BEAT; if (t < T.cut - 1e-6) { ev.push({ t: r(t), type: 'lead', f: hzOf(nm), dur: Math.min(0.5, T.cut - t), level: 1 }); ev.push({ t: r(t), type: 'lead', f: hzOf(nm) * 2, dur: Math.min(0.5, T.cut - t), level: 0.5 }); } });
    // the chord under them
    if (bar >= 4) ev.push({ t: r(t0), type: 'pad', notes: c.pad.map(hzOf), dur: Math.min(BAR, T.cut - t0), level: bar < 6 ? 0.10 : bar < 14 ? 0.05 + 0.005 * (bar - 6) : bar < 16 ? 0.06 : 0.11, bright: bar < 6 ? 1400 : bar < 14 ? 700 + 120 * (bar - 6) : bar < 16 ? 1200 : 2600 + 900 * (bar - 16) });
    // the beat: one and three strong, two and four light, on every bar
    if (bar < 3) { if (t0 >= 1) knock(t0, 'soft'); knock(t0 + 1, 'softer'); }
    else if (bar === 3) for (let b = 0; b < 4; b++) knock(t0 + b * BEAT, b % 2 ? 'softer' : 'soft');
    else if (bar === 4) { knock(t0, 'big'); knock(t0 + 1, 'soft'); }
    else if (bar === 5) { knock(t0, 'soft'); knock(t0 + 1, 'soft'); }
    else if (bar === 14 || bar === 15) for (let b = 0; b < 4; b++) knock(t0 + b * BEAT, b % 2 ? 'reveal2' : 'reveal');
    else { for (let b = 0; b < 4; b++) knock(t0 + b * BEAT, b % 2 ? 'light' : (fin ? 'big2' : 'strong')); if (bar === 18) for (let b = 0; b < 4; b++) knock(t0 + (b + 0.5) * BEAT, 'roll'); }
  }
  // the rewind: the G major chord climbing in even eighths
  ['G3', 'B3', 'D4', 'G4', 'B4', 'D5', 'G5', 'B5', 'D5', 'G5', 'B5', 'D6', 'G5', 'B5', 'D6', 'G6'].forEach((nm, i) => ev.push({ t: r(4 + i * 0.25), type: 'arp', f: hzOf(nm), level: 0.4 + 0.6 * i / 15 }));
  return ev.sort((a, b) => a.t - b.t);
}

// ---- the plates: each is shot from the live page for the trailer time it fills ----
export const PLATES = {
  open:    { t0: 0, t1: T.fates, kind: 'wheel', room: 'night', start: 'empty', click: T.click },
  fates:   { t0: T.fates, t1: T.gods, kind: 'wheel', room: 'night', start: 'house', hover: { id: 'klotho', at: T.fates + 0.3 } },
  gods:    { t0: T.gods, t1: T.rooms, kind: 'ui', room: 'night', start: 'house', tab: 'reading' },
  rooms:   { t0: T.rooms, t1: T.seasons, kind: 'wheel', room: 'night', start: 'house', rooms: [[T.rooms + 1, 'day'], [T.rooms + 2, 'night'], [T.rooms + 3, 'day']] },
  seasons: { t0: T.seasons, t1: T.key, kind: 'wheel', room: 'night', start: 'house', transit: T.seasons + 0.2 },
  key:     { t0: T.key, t1: T.voices, kind: 'ui', room: 'night', start: 'house', tab: 'music' },
  voices:  { t0: T.voices, t1: T.climax, kind: 'wheel', room: 'night', start: 'house' },
  c_bi:    { t0: 34, t1: 34.5, kind: 'wheel', room: 'night', start: 'house', second: 'kepler', view: 'biwheel' },
  c_web:   { t0: 34.5, t1: 35, kind: 'wheel', room: 'night', start: 'house', second: 'kepler', view: 'web' },
  c_grid:  { t0: 35, t1: 35.5, kind: 'wheel', room: 'night', start: 'house', second: 'kepler', view: 'grid' },
  c_dav:   { t0: 35.5, t1: 36, kind: 'wheel', room: 'night', start: 'house', second: 'kepler', view: 'davison' },
  c_wday:  { t0: 36, t1: 36.5, kind: 'wheel', room: 'day', start: 'house' },
  c_trans: { t0: 36.5, t1: 37, kind: 'wheel', room: 'night', start: 'house', transit: 36.3 },
  c_wn:    { t0: 37, t1: T.cut, kind: 'wheel', room: 'night', start: 'house' },
  end:     { t0: T.cut, t1: T.out, kind: 'wheel', room: 'night', start: 'empty' },
};

// Run as a script, it writes the event list the score is rendered from: node scripts/trailer/edl.mjs
if (process.argv[1] && process.argv[1].endsWith('edl.mjs')) {
  const { writeFileSync } = await import('node:fs'); const { join } = await import('node:path'); const { OUT } = await import('./paths.mjs');
  const ev = events(); writeFileSync(join(OUT, 'events.json'), JSON.stringify({ T, BEAT, BAR, FPS, DUR, events: ev }));
  const c = {}; for (const e of ev) c[e.type] = (c[e.type] || 0) + 1; console.log('events.json', JSON.stringify(c));
}
