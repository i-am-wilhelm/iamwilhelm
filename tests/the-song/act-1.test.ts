/**
 * The Song That Cannot Close, Act I: the cards are the approved copy word
 * for word, and the drawing's math gives the build spec's own numbers.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BUMPERS, SONG_DIR, songLedger, songMovements } from '../../src/lib/song.ts';
import { GODS, MISSES, SPIRAL_DEG, FIFTH_DEG, cantorList, clickRate, countAt, dot, E, flip, handoff, handoffAt, harmonic, hertz, landing, pace, resample, root2, S, type Pt } from '../../src/scripts/scroll-art/song/math.ts';

const near = (a: number, b: number, e: number, what = '') => assert.ok(Math.abs(a - b) <= e, `${what} ${a} is not ${b}`);

test('every paragraph of Act I is one card, in order, word for word', () => {
  const md = readFileSync(`${SONG_DIR}/copy-act-1.md`, 'utf8');
  const want = md.slice(md.indexOf('### Prologue'), md.indexOf('## Fact check')).split('\n').filter((l) => l.trim() && !l.startsWith('#'));
  const got = songMovements().slice(0, 3).flatMap((m) => m.cards.map((c) => c.html.replace(/<\/?p>/g, '').replace('&nbsp;', ' ').replace(/&amp;/g, '&')));
  assert.deepEqual(got, want);
  assert.equal(got.length, 27);
});

test('bumpers and entrances sit on the cards that carry their words', () => {
  const cards = new Map(songMovements().flatMap((m) => m.cards.map((c) => [c.id, c.html.replace('&nbsp;', ' ')])));
  for (const id of Object.keys(BUMPERS)) assert.ok(cards.has(id), id);
  assert.match(cards.get('M1.05')!, /Out of her stepped One/);
  assert.match(cards.get('M2.06')!, /could not measure its own square/);
  for (const g of GODS.slice(0, 5)) for (const word of g.plate.slice(1)) assert.ok([...cards.values()].join(' ').toLowerCase().includes(word!.toLowerCase()) || word === 'the Hollow' || word === 'the Step', word);
});

test('the ledger carries all ten claims and their links', () => {
  const both = songLedger(), html = both.slice(0, both.indexOf('Fact check for Act II'));
  assert.equal(html.match(/<tr>/g)!.length, 11);
  assert.equal(html.match(/<a href="https:/g)!.length, 11);
  assert.ok(!/\]\(|\*\*/.test(html));
});

test('easings and the hand-off', () => {
  assert.equal(S(0), 0); assert.equal(S(1), 1); assert.equal(S(0.5), 0.5); assert.equal(E(1), 1);
  const a: Pt[] = [[0, 0], [1, 0], [1, 1]], b: Pt[] = [[5, 5]];
  const r = resample(a, 9);
  for (let i = 1; i < 9; i++) near(Math.hypot(r[i][0] - r[i - 1][0], r[i][1] - r[i - 1][1]), 0.25, 1e-9);
  assert.deepEqual(handoff(a, b, 1, 4), [[5, 5], [5, 5], [5, 5], [5, 5]]);
  assert.equal(handoffAt(0, 3, 2), 0.5); assert.equal(handoffAt(-0.36, 3, 2), 0); assert.equal(handoffAt(0.24, 3, 2), 1);
});

test('the dot outruns any two-decimal reading', () => {
  /* The spec's 1.72 grid units a second is the faster axis, up and down. */
  let vy = 0;
  for (let t = 0; t < 400; t += 0.01) vy = Math.max(vy, Math.abs(dot(t + 0.001)[1] - dot(t)[1]) / 0.001);
  near(vy, 1.72, 0.005);
});

test('the Count runs one to a million and clicks by scroll speed', () => {
  assert.equal(countAt(0), 1); assert.equal(countAt(0.5), 1000); assert.equal(countAt(1), 1_000_000);
  assert.equal(pace(80), 10); assert.equal(pace(-1e6), 880);
});

test('root two, at any depth, never sits on a tick', () => {
  assert.equal(root2(20), '41421356237309504880');
  assert.deepEqual([landing(3).below, landing(3).above], ['1.414', '1.415']);
  const d = BigInt(`1${root2(400)}`), ten = 10n ** 800n;
  assert.ok(d * d < 2n * ten && (d + 1n) * (d + 1n) > 2n * ten);
  for (let m = 1; m < 300; m++) { const { f } = landing(m); assert.ok(f > 0 && f < 1, `depth ${m}`); }
  const off = MISSES.map(([a, b]) => a / b - Math.SQRT2);
  near(off[0], -0.0142, 5e-5); near(off[1], 0.00245, 5e-6); near(off[2], -0.00042, 5e-6); near(off[3], 0.0000722, 5e-8);
});

test('the flipped diagonal differs from every row', () => {
  const L = cantorList(), n = L.map((row, i) => flip(row[i]));
  L.forEach((row, k) => assert.notEqual(n[k], row[k]));
  assert.deepEqual(cantorList(), L);
});

test('Gamma\'s gap closes on 0.5772', () => {
  for (const [n, g] of [[1, 1], [10, 0.6264], [100, 0.5822], [1000, 0.5777], [10000, 0.5773]]) near(harmonic(n) - Math.log(n), g, 5e-5, `n=${n}`);
});

test('voices, and the same voices 110 times slower', () => {
  near(hertz(Math.SQRT2), 311.127, 1e-3); near(hertz(0.5772156649), 253.975, 1e-3);
  near(clickRate(1), 2, 1e-9); near(clickRate(Math.SQRT2), 2.8284, 5e-5); near(clickRate(0.5772156649), 2.3089, 5e-5);
});

test('the spiral of fifths ends 7.04 degrees past closed', () => {
  near(SPIRAL_DEG - 7 * 360, 7.04, 1e-9); near(12 * FIFTH_DEG, SPIRAL_DEG, 0.01);
});

test('every sigil is one stroke inside its box', () => {
  for (const g of GODS) for (const [x, y] of g.sigil) assert.ok(Math.abs(x) <= 1 + 1e-9 && Math.abs(y) <= 1 + 1e-9, g.id);
});
