// The reel spec: what each reel films, when, and which sentences it shows. The one source of truth for the
// eleven reels of The Song That Cannot Close (docs in README.md). Times are seconds.
//
// say     captions. `card` and `first` name a sentence on the page: the text itself is read from that card when
//         the reel is made, so `first` only has to find it. `n` takes that many sentences running, `all` the
//         whole card. check.mjs stops the run if any of them is not there word for word.
// shots   each is one loading of the page, filmed from reel time `at` for `len`. `pre` is how long the page runs
//         before the camera does. `cues` move the scroll, on shot time (0 is the cut, below 0 the run-up): to a
//         card's rest, over `move` seconds; `past` goes on by that share of a card, `drift` creeps on in px a second. `hold` names the voices a --chord cut carries on.
// One's click is 2 a second, 120 a minute, so a cut on the beat falls on a half second.
export const FPS = 30, BEAT = 0.5, W = 540, H = 960, END = 4;
export const PAGE = '/gallery/the-song-that-cannot-close/';

/** The end card: the open circle of M4.29 turning behind the title, over the root and its octave. */
const end = (at) => ({ at, len: END, end: true, pre: 7, cues: [{ t: -7, card: 'M4.29' }] });

export const REELS = [
  {
    n: '01', slug: 'one-line', len: 45,
    say: [
      { t: 0, to: 6, card: 'P.01', first: 'Every number' },
      { t: 6, to: 10, card: 'P.03', first: 'A handful' },
      { t: 10, to: 14, card: 'M2.01', all: true },
      { t: 14, to: 18, card: 'M3.22', first: 'Every pure wave' },
      { t: 18, to: 23, card: 'P.04', all: true },
      { t: 23, to: 27, card: 'M5.12', first: 'Short in time' },
      { t: 27, to: 31, card: 'M6.07', first: 'The lines weave' },
      { t: 31, to: 35, card: 'M7.04', first: 'Each fork' },
      { t: 35, to: 41, card: 'M4.29', all: true },
    ],
    shots: [
      /* The dot, and the caliper shut on it twice, each on the beat. */
      { at: 0, len: 6, pre: 6, cues: [{ t: -6, card: 'P.01' }, { t: 0.9, card: 'P.02', move: 0.7 }, { t: 3.4, card: 'P.03', move: 0.7 }] },
      /* The ring stands up into a stroke, and the stroke walks off as ticks, on One's two clicks a second. */
      { at: 6, len: 4, pre: 4, cues: [{ t: -4, card: 'M1.02' }, { t: 0.044, card: 'M1.08', past: 0.1, move: 1.9 }] },
      /* The diagonal swings down like a compass arm. */
      { at: 10, len: 4, pre: 2.5, cues: [{ t: -2.139, card: 'M2.01', past: 0.4 }, { t: 0.4, card: 'M2.02', past: 0.495, move: 2.9 }] },
      /* The quarter turn, at the page's own pace, and the first tone. */
      { at: 14, len: 4, pre: 4, cues: [{ t: -4, card: 'M3.19' }, { t: -1.7, card: 'M3.20' }] },
      { at: 18, len: 5, pre: 12, cues: [{ t: -12, card: 'M4.15' }, { t: -0.9, card: 'M4.16' }, { t: 0, card: 'M4.17', move: 0.3 }, { t: 3, card: 'M4.18', move: 0.4 }] },
      { at: 23, len: 4, pre: 12, cues: [{ t: -12, card: 'M5.10' }, { t: -0.9, card: 'M5.11' }] },
      { at: 27, len: 4, pre: 14, cues: [{ t: -14, card: 'M6.06' }, { t: -6.5, card: 'M6.08' }] },
      { at: 31, len: 4, pre: 12, cues: [{ t: -12, card: 'M7.02' }, { t: -0.2, card: 'M7.04' }] },
      { at: 35, len: 6, pre: 13, hold: 'chord-', cues: [{ t: -13, card: 'M7.31' }, { t: -2.3, card: 'M7.32' }] },
      end(41),
    ],
  },
  {
    n: '02', slug: 'the-box', len: 30,
    say: [
      { card: 'P.01', first: 'Every number' }, { card: 'P.01', first: 'Your weight.', n: 3 }, { card: 'P.02', first: 'Nothing holds' },
      { card: 'P.02', first: 'You were moving' }, { card: 'P.04', all: true },
    ],
  },
  {
    n: '03', slug: 'the-heretic', len: 35,
    say: [
      { card: 'M2.01', all: true }, { card: 'M2.02', first: 'And somebody asked' }, { card: 'M2.03', first: 'You can close in' },
      { card: 'M2.05', first: 'His name is Root Two.', n: 2 },
      { card: 'M2.06', first: 'The legend says' },
    ],
  },
  {
    n: '04', slug: 'the-quarter-turn', len: 35, tag: { text: 'Sound on', to: 4 },
    say: [
      { t: 0, to: 6, card: 'M3.20', all: true },
      { t: 6.5, to: 12, card: 'M3.21', first: 'A point going round' },
      { t: 12.5, to: 18, card: 'M3.22', first: 'Every pure wave' },
      { t: 18.5, to: 23.5, card: 'M3.23', first: 'A turning thing' },
      { t: 24, to: 31, card: 'M3.24', all: true },
    ],
    shots: [
      { at: 0, len: 31, pre: 6, cues: [{ t: -6, card: 'M3.19' }, { t: -1.691, card: 'M3.20', move: 1 }, { t: 7.6, card: 'M3.21', move: 0.8 }, { t: 12.4, card: 'M3.22', move: 0.8 }, { t: 18.4, card: 'M3.23', move: 0.8 }, { t: 23.9, card: 'M3.24', move: 0.8 }] },
      end(31),
    ],
  },
  {
    n: '05', slug: 'the-choir', len: 45,
    say: [
      { card: 'M4.08', first: 'Those are the primes.', n: 2 }, { card: 'M4.13', first: 'In 1859' }, { card: 'M4.13', first: 'He showed' },
      { card: 'M4.13', first: 'Add one wave', n: 2 }, { card: 'M4.14', first: 'Under the primes' }, { card: 'M4.15', first: 'Machines have', n: 2 },
    ],
  },
  {
    n: '06', slug: 'the-comma', len: 40,
    say: [
      { card: 'M4.17', first: 'Twelve climbs' }, { card: 'M4.18', first: 'It sets you down' }, { card: 'M4.18', first: 'Twelve fifths', n: 2 },
      { card: 'M4.19', all: true }, { card: 'M4.20', first: 'The circle of fifths' }, { card: 'M4.29', all: true },
    ],
  },
  {
    n: '07', slug: 'the-atom', len: 30,
    say: [
      { card: 'M5.15', first: 'A wave on a ring' }, { card: 'M5.15', first: 'It fits once' }, { card: 'M5.17', first: 'Heated hydrogen' }, { card: 'M5.18', all: true },
    ],
  },
  {
    n: '08', slug: 'the-rose', len: 40,
    say: [
      { card: 'M6.07', first: 'Every few days' }, { card: 'M6.07', first: 'Keep drawing' }, { card: 'M6.07', first: 'The lines weave' },
      { card: 'M6.08', first: 'Each time' }, { card: 'M6.23', first: 'The rose does not' }, { card: 'M6.26', all: true }, { card: 'M6.27', all: true },
    ],
  },
  {
    n: '09', slug: 'the-last-ring', len: 35,
    say: [
      { card: 'M6.15', first: 'Under small steady' }, { card: 'M6.18', first: 'Her name is Phi' }, { card: 'M6.19', first: 'No beat can catch her.', n: 2 },
      { card: 'M6.20', first: 'The last ring' }, { card: 'M6.20', first: 'Every calculation' },
    ],
  },
  {
    n: '10', slug: 'the-fork', len: 45,
    say: [
      { card: 'M7.01', all: true }, { card: 'M7.03', first: 'Turn it up' }, { card: 'M7.03', first: 'Then eight.', n: 2 }, { card: 'M7.04', first: 'The stretch of dial' },
      { card: 'M7.06', first: 'His name is Delta' }, { card: 'M7.10', first: 'Each fork halves' }, { card: 'M7.10', first: 'The way into chaos' },
    ],
  },
  {
    n: '11', slug: 'the-stretch', len: 45,
    say: [
      { card: 'M7.26', first: 'A pure tone has no', n: 2 }, { card: 'M7.27', first: 'Everything you' }, { card: 'M7.28', all: true }, { card: 'M7.29', first: 'A life has', n: 2 },
      { card: 'M7.33', first: 'You are the song' }, { card: 'M7.33', first: 'This is the stretch' }, { prompt: true, first: 'Take it' },
    ],
  },
];

/** A caption's words, found in its card's text. Throws when the card does not carry them. */
export function find(say, text) {
  if (say.all) return text;
  const parts = text.match(/\S.*?[.?!](?=\s|$)/gs) ?? [], i = parts.findIndex((s) => s.replace(/\s/g, ' ').startsWith(say.first));
  if (i < 0) throw new Error(`${say.card ?? 'the prompt'}: no sentence begins "${say.first}"`);
  return parts.slice(i, i + (say.n ?? 1)).join(' ');
}
