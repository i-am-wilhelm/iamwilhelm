// The reel spec: what each reel films, when, and which sentences it shows. The one source of truth for the
// eleven reels of The Song That Cannot Close (docs in README.md). Times are seconds.
//
// say     captions. `card` and `first` name a sentence on the page: the text itself is read from that card when
//         the reel is made, so `first` only has to find it. `n` takes that many sentences running, `all` the
//         whole card. check.mjs stops the run if any of them is not there word for word.
// shots   each is one loading of the page, filmed from reel time `at` for `len`. `pre` is how long the page runs
//         before the camera does. `cues` move the scroll, on shot time (0 is the cut, below 0 the run-up): to a
//         card's rest, over `move` seconds; `past` goes on by that share of a card, `drift` creeps on in px a second. `hold` names the
//         voices that sing on under a scene the page leaves to the drone. `touch` is the thumb, and its ring: `tap` a
//         time, on the drifting dot; `dial` and `spiral` a drag, as [time, reading] pairs, pressed at the first and
//         let go at the last (null is wherever the dial stands).
// cover   the second the cover frame is taken from, where half a second in would repeat another reel's.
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
    n: '02', slug: 'the-box', len: 30, cover: 13,
    say: [
      { t: 0, to: 5, card: 'P.01', first: 'Every number' },
      { t: 5, to: 10, card: 'P.01', first: 'Your weight.', n: 3 },
      { t: 10, to: 14, card: 'P.02', first: 'Nothing holds' },
      { t: 14, to: 21, card: 'P.02', first: 'You were moving' },
      { t: 21, to: 26, card: 'P.04', all: true },
    ],
    shots: [
      /* Weight, age, score: a tap for each. The caliper shuts, and clicks, 0.22 s after the thumb. */
      { at: 0, len: 26, pre: 6, touch: [5.28, 6.78, 8.28].map((t) => ({ tap: t })), cues: [{ t: -6, card: 'P.01' }, { t: 21, card: 'P.05', past: 0.6, move: 4.5 }] },
      end(26),
    ],
  },
  {
    n: '03', slug: 'the-heretic', len: 35,
    say: [
      { t: 0, to: 4.5, card: 'M2.01', all: true },
      { t: 4.5, to: 11, card: 'M2.02', first: 'And somebody asked' },
      { t: 11, to: 18, card: 'M2.03', first: 'You can close in' },
      { t: 18, to: 23, card: 'M2.05', first: 'His name is Root Two.', n: 2 },
      { t: 23, to: 31, card: 'M2.06', first: 'The legend says' },
    ],
    shots: [
      /* The line folds into a square, the diagonal swings down, and the zoom goes in four notches past 7/5, 17/12, 41/29 and 99/70. */
      { at: 0, len: 18, pre: 3, cues: [{ t: -3, card: 'M1.09' }, { t: -1.6, card: 'M2.01', move: 1.2 }, { t: 3.4, card: 'M2.02', past: 0.5, move: 5 }, { t: 11, card: 'M2.02', past: 0.8, move: 1 }, { t: 12.5, card: 'M2.03', past: 0.05, move: 1 }, { t: 14, card: 'M2.03', past: 0.32, move: 1 }, { t: 15.5, card: 'M2.03', past: 0.6, move: 1 }] },
      /* The Heretic's own sea, coming up over the line. */
      { at: 18, len: 13, pre: 3, cues: [{ t: -3, card: 'M2.04' }, { t: -0.6, card: 'M2.05', move: 0.5 }, { t: 3.2, card: 'M2.06', past: 0.7, move: 8.6 }] },
      end(31),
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
      { t: 0, to: 4.5, card: 'M4.08', first: 'Those are the primes.', n: 2 },
      { t: 4.5, to: 9.5, card: 'M4.13', first: 'In 1859' },
      { t: 9.5, to: 15, card: 'M4.13', first: 'He showed' },
      { t: 15, to: 23.5, card: 'M4.13', first: 'Add one wave', n: 2 },
      { t: 23.5, to: 31, card: 'M4.14', first: 'Under the primes' },
      { t: 31, to: 41, card: 'M4.15', first: 'Machines have', n: 2 },
    ],
    shots: [
      /* Twelve voices; the echoes dim and the primes ring on. */
      { at: 0, len: 13.5, pre: 12, cues: [{ t: -12, card: 'M4.06' }, { t: -0.4, card: 'M4.07', move: 0.5 }, { t: 1.4, card: 'M4.08', move: 0.6 }] },
      /* The smooth law, then the waves, 1 to 100, over about eight seconds. */
      { at: 13.5, len: 27.5, pre: 12, cues: [{ t: -12, card: 'M4.12' }, { t: -0.5, card: 'M4.13' }, { t: 9.8, card: 'M4.14', move: 0.8 }, { t: 17.3, card: 'M4.15', move: 0.8 }] },
      end(41),
    ],
  },
  {
    n: '06', slug: 'the-comma', len: 40,
    say: [
      { t: 0, to: 8, card: 'M4.17', first: 'Twelve climbs' },
      { t: 8, to: 12, card: 'M4.18', first: 'It sets you down' },
      { t: 12, to: 17, card: 'M4.18', first: 'Twelve fifths', n: 2 },
      { t: 17, to: 21.5, card: 'M4.19', all: true },
      { t: 21.5, to: 27, card: 'M4.20', first: 'The circle of fifths' },
      { t: 27, to: 31, card: 'M4.21', first: 'It howls.', n: 2 },
      { t: 31, to: 36, card: 'M4.29', all: true },
    ],
    shots: [
      /* The climb, the miss, the thumb that all but closes it, and the wolf: on stage under two seconds, then the pegs quiet him. */
      { at: 0, len: 31, pre: 12, touch: [{ spiral: [[18.5, 7.04], [22, 0], [23.5, 0]] }],
        cues: [{ t: -12, card: 'M4.15' }, { t: -0.9, card: 'M4.16' }, { t: 0, card: 'M4.17', move: 0.3 }, { t: 7.9, card: 'M4.18', move: 0.5 }, { t: 16.9, card: 'M4.19', move: 0.5 }, { t: 20.9, card: 'M4.20', move: 0.5 }, { t: 26.8, card: 'M4.21', move: 0.4 }, { t: 28.4, card: 'M4.22', move: 0.5 }] },
      { at: 31, len: 5, pre: 7, cues: [{ t: -7, card: 'M4.28' }, { t: -0.5, card: 'M4.29' }] },
      end(36),
    ],
  },
  {
    n: '07', slug: 'the-atom', len: 30,
    say: [
      { t: 0, to: 5.5, card: 'M5.15', first: 'A wave on a ring' },
      { t: 5.5, to: 11, card: 'M5.15', first: 'It fits once' },
      { t: 11, to: 19.5, card: 'M5.17', first: 'Heated hydrogen' },
      { t: 19.5, to: 26, card: 'M5.18', all: true },
    ],
    shots: [
      { at: 0, len: 26, pre: 12, cues: [{ t: -12, card: 'M5.14' }, { t: -0.6, card: 'M5.15' }, { t: 5.2, card: 'M5.16', move: 0.4 }, { t: 10.2, card: 'M5.17', move: 0.4 }, { t: 19.3, card: 'M5.18', move: 0.4 }] },
      end(26),
    ],
  },
  {
    n: '08', slug: 'the-rose', len: 40,
    say: [
      { t: 0, to: 4.5, card: 'M6.07', first: 'Every few days' },
      { t: 4.5, to: 8.5, card: 'M6.07', first: 'Keep drawing' },
      { t: 8.5, to: 12.5, card: 'M6.07', first: 'The lines weave' },
      { t: 12.5, to: 17.5, card: 'M6.08', first: 'Each time' },
      { t: 17.5, to: 22.5, card: 'M6.23', first: 'The rose does not' },
      { t: 22.5, to: 31, card: 'M6.26', all: true },
      { t: 31, to: 36, card: 'M6.27', all: true },
    ],
    shots: [
      /* Drawn as the page draws it, in nine seconds; then the five loops Venus makes in Earth's sky. */
      { at: 0, len: 17.5, pre: 12, cues: [{ t: -12, card: 'M6.06' }, { t: -0.6, card: 'M6.07' }, { t: 1.2, card: 'M6.08', move: 0.5 }, { t: 12.3, card: 'M6.10', move: 0.6 }] },
      { at: 17.5, len: 5, pre: 12, cues: [{ t: -12, card: 'M6.22' }, { t: -0.4, card: 'M6.23' }] },
      /* Thirty-one roses, four a second: 243 years. */
      { at: 22.5, len: 13.5, pre: 12, cues: [{ t: -12, card: 'M6.25' }, { t: -0.4, card: 'M6.26' }, { t: 8.4, card: 'M6.27', move: 0.5 }] },
      end(36),
    ],
  },
  {
    n: '09', slug: 'the-last-ring', len: 35,
    say: [
      { t: 0, to: 8, card: 'M6.15', first: 'Under small steady' },
      { t: 8, to: 13, card: 'M6.18', first: 'Her name is Phi' },
      { t: 13, to: 18, card: 'M6.19', first: 'No beat can catch her.', n: 2 },
      { t: 18, to: 25, card: 'M6.20', first: 'The last ring' },
      { t: 25, to: 31, card: 'M6.20', first: 'Every calculation' },
    ],
    shots: [
      /* The thumb takes the tugging from nothing to 0.965, a hair short of where the golden ring goes, and holds it there. */
      { at: 0, len: 31, pre: 12, touch: [{ dial: [[-0.5, 0], [0.8, 0], [6, 0.3], [15, 0.8], [25, 0.965], [28, 0.965]], from: 0, to: 1.4 }], cues: [{ t: -12, card: 'M6.19' }, { t: -1.4, card: 'M6.20' }] },
      end(31),
    ],
  },
  {
    n: '10', slug: 'the-fork', len: 45,
    say: [
      { t: 0, to: 4, card: 'M7.01', all: true },
      { t: 4, to: 10, card: 'M7.03', first: 'Turn it up' },
      { t: 10, to: 14, card: 'M7.03', first: 'Then eight.', n: 2 },
      { t: 14, to: 20.5, card: 'M7.04', first: 'The stretch of dial' },
      { t: 20.5, to: 29, card: 'M7.06', first: 'His name is Delta' },
      { t: 29, to: 35, card: 'M7.10', first: 'Each fork halves' },
      { t: 35, to: 41, card: 'M7.10', first: 'The way into chaos' },
    ],
    shots: [
      /* One, two, four, eight, sixteen, and on past the last fork, all under the thumb. */
      { at: 0, len: 20.5, pre: 12, touch: [{ dial: [[0.8, null], [4, 2.99], [5.5, 3.2], [7.8, 3.24], [9.2, 3.5], [10, 3.5], [10.8, 3.553], [11.6, 3.555], [12.1, 3.567], [14.5, 3.569], [19.5, 4]], from: 2.8, to: 4 }], cues: [{ t: -12, card: 'M6.28' }, { t: -2, card: 'M7.01' }, { t: 3.8, card: 'M7.03', move: 0.8 }, { t: 13.8, card: 'M7.04', move: 0.6 }] },
      { at: 20.5, len: 8.5, pre: 12, cues: [{ t: -12, card: 'M7.05' }, { t: -0.7, card: 'M7.06' }] },
      /* Down the staircase an octave at a time, 880 to 55, and into hiss; any sooner and the page starts it over before the cut. */
      { at: 29, len: 12, pre: 12, cues: [{ t: -12, card: 'M7.09' }, { t: 0.6, card: 'M7.10' }] },
      end(41),
    ],
  },
  {
    n: '11', slug: 'the-stretch', len: 45,
    say: [
      { t: 0, to: 5.5, card: 'M7.26', first: 'A pure tone has no', n: 2 },
      { t: 5.5, to: 10.5, card: 'M7.27', first: 'Everything you' },
      { t: 10.5, to: 17.5, card: 'M7.28', all: true },
      { t: 17.5, to: 23.5, card: 'M7.29', first: 'A life has', n: 2 },
      { t: 23.5, to: 30, card: 'M7.33', first: 'You are the song' },
      { t: 30, to: 35.5, card: 'M7.33', first: 'This is the stretch' },
      { t: 35.5, to: 41, prompt: true, first: 'Take it' },
    ],
    shots: [
      { at: 0, len: 23.5, pre: 12, cues: [{ t: -12, card: 'M7.26' }, { t: 5.2, card: 'M7.27', move: 0.6 }, { t: 10.4, card: 'M7.28', move: 0.6 }, { t: 17.3, card: 'M7.29', move: 0.6 }] },
      { at: 23.5, len: 6.5, pre: 12, cues: [{ t: -12, card: 'M7.29' }, { t: -4.8, card: 'M7.30' }, { t: 5.2, card: 'M7.31', move: 0.4 }] },
      { at: 30, len: 11, pre: 13, hold: 'chord-', cues: [{ t: -13, card: 'M7.31' }, { t: -0.5, card: 'M7.32' }] },
      end(41),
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
