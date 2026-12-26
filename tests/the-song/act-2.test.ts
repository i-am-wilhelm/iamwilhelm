/**
 * The Song That Cannot Close, Act II: the cards are the approved copy word
 * for word, and the drawing's math gives the build spec's own numbers.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BUMPERS, SONG_DIR, songLedger, songMovements } from '../../src/lib/song.ts';
import { CHORDS, COMMA, GODS, PRIMES, WOLF, basel, blur, cents, fan, fence, gcd, helix, hertz, hue, missed, paid, partial, psi, psi0, snap, spring, turnRate, wave } from '../../src/scripts/scroll-art/song/math.ts';

const near = (a: number, b: number, e: number, what = '') => assert.ok(Math.abs(a - b) <= e, `${what} ${a} is not ${b}`);
const zeros: number[] = JSON.parse(readFileSync('src/scripts/scroll-art/song/zeros.json', 'utf8'));

test('every paragraph of Act II is one card, in order, word for word', () => {
  const md = readFileSync(`${SONG_DIR}/copy-act-2.md`, 'utf8');
  const want = md.slice(md.indexOf('### Movement 3'), md.indexOf('## Fact check')).split(/\n\s*\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
  const got = songMovements().slice(3, 5).flatMap((m) => m.cards.map((c) => c.html.replace(/<\/?p>/g, '').replace('&nbsp;', ' ').replace(/&amp;/g, '&')));
  assert.equal(got.length, 54);
  got.forEach((g, i) => (i === 17 ? assert.match(g, /song-formula/) : assert.equal(g, want[i])));
});

test('the bumpers and the entrances sit on the cards that carry their words', () => {
  const cards = new Map(songMovements().flatMap((m) => m.cards.map((c) => [c.id, c.html.replace('&nbsp;', ' ')])));
  for (const id of Object.keys(BUMPERS)) assert.ok(cards.has(id), id);
  const says: [string, RegExp][] = [['M3.05', /the Turner/], ['M3.10', /the Grower/], ['M3.11', /aim him sideways/], ['M3.14', /the Returner/], ['M3.18', /formula/], ['M3.19', /Five gods/], ['M3.20', /look at the circle from the side/], ['M4.08', /the Unbroken/], ['M4.14', /choir/], ['M4.19', /the Unclosing/], ['M4.24', /the Tempered One/], ['M4.25', /the Heretic/], ['M4.27', /the box again/], ['M4.29', /So it moves/]];
  for (const [id, re] of says) assert.match(cards.get(id)!, re, id);
});

test('the ledger carries every act, with every link whole', () => {
  const html = songLedger();
  assert.equal(html.match(/<h2>/g)!.length, 3);
  assert.match(html, /Ars_Magna_\(Cardano_book\)"/);
  assert.ok(!/\]\(|\*\*/.test(html));
});

test("hue from pitch gives the spec's table", () => {
  const table: [number, string][] = [[0, '#E1B75C'], [100, '#BBC769'], [248.62, '#72D5A2'], [531.23, '#77C6FF'], [600, '#98BCFF'], [781.8, '#E0A4EE'], [861.64, '#F49ED1'], [1010.96, '#FF9F92']];
  for (const [c, want] of table) for (const i of [1, 3, 5]) near(parseInt(hue(c).slice(i, i + 2), 16), parseInt(want.slice(i, i + 2), 16), 2, `${c} ${hue(c)}`);
});

test('movement 3: the coin, the fan, the fence', () => {
  near(paid(2), 2.25, 1e-9); near(paid(12), 2.613, 1e-4); near(paid(365), 2.7146, 1e-4);
  const end = (n: number) => fan(n)[n];
  for (const [n, x, y] of [[1, 1, 3.142], [2, -1.467, 3.142], [4, -2.321, 1.204], [10, -1.593, 0.156], [100, -1.051, 0.001]]) { near(end(n)[0], x, 6e-4); near(end(n)[1], y, 6e-4); }
  near(Math.hypot(...end(100)), 1.0506, 1e-4);
  for (const [n, a, b] of [[6, 3, 3.4641], [12, 3.1058, 3.2154], [24, 3.1326, 3.1597], [48, 3.1394, 3.1461], [96, 3.141, 3.1427]]) { near(fence(n)[0], a, 6e-5); near(fence(n)[1], b, 6e-5); }
  assert.ok(223 / 71 < fence(96)[0] && fence(96)[1] < 22 / 7);
});

test('the quarter turn: a circle face on, a wave from the side', () => {
  const face = helix(1.3, 0), side = helix(1.3, 90);
  near(Math.hypot(...face[face.length - 1]), 1, 1e-9);
  assert.ok(face.every((p) => Math.hypot(...p) <= 1 + 1e-9 && Number.isFinite(p[0])));
  side.forEach(([, y], i) => near(y, Math.sin(1.3 - 8 * Math.PI * (1 - i / 640)), 1e-9));
  near(turnRate(0).f, 2, 1e-9); near(turnRate(60).f, 220, 1e-9); assert.equal(turnRate(60).mix, 0); assert.equal(turnRate(90).mix, 1);
  near(blur(hertz(Math.E) / 110, 1.5).f, 299.011, 1e-2); near(blur(hertz(Math.PI) / 110, 1.5).f, 345.575, 1e-2);
});

test('movement 4: ratios, the string, the primes, Basel', () => {
  assert.deepEqual(snap(1.503).at, [3, 2, 'fifth']); assert.equal(snap(1.51).at, undefined);
  near(partial(2, 1, 0.5), 0, 1e-12);
  assert.equal(PRIMES.length, 168); near(1000 / Math.log(1000), 144.8, 0.05);
  near(basel(10), 1.5498, 5e-5); near(basel(1000), 1.6439, 5e-5);
  let lit = 0;
  for (let a = 1; a <= 60; a++) for (let b = 1; b <= 60; b++) lit += +(gcd(a, b) === 1);
  assert.equal(lit, 2203);
});

test("Riemann's choir rebuilds the primes", () => {
  assert.equal(zeros.length, 100);
  const sum = (x: number) => zeros.reduce((s, g) => s - wave(x, g), psi0(x));
  near(psi(20.5), 19.266, 1e-3); near(sum(20.5), 19.221, 1e-3); near(psi(48), 47.539, 1e-3); near(sum(48), 47.482, 1e-3);
});

test('the Comma: three beats a second, and an end that will not stay closed', () => {
  near(COMMA, 23.46, 5e-3); near(missed(7.04).f, 223.002, 1e-3);
  for (const [m, b] of [[7.04, 3], [5.28, 2.25], [3.52, 1.5], [1.76, 0.75], [0, 0]]) near(missed(m).beats, b, 0.006);
  near(spring(0, 0), 0, 1e-9); near(spring(0, 3), 7.04, 1e-3);
  near(WOLF, 325.558, 1e-3); near(3 * 220 - 2 * WOLF, 8.9, 0.05);
  near(CHORDS.tempered[1], 277.183, 1e-3); near(CHORDS.tempered[2], 329.628, 1e-3);
  near(4 * CHORDS.tempered[1] - 5 * 220, 8.7, 0.05); near(3 * 220 - 2 * CHORDS.tempered[2], 0.74, 0.01);
});

test('every god has a stroke inside its box and a voice the spec gives', () => {
  for (const g of GODS) for (const [x, y] of g.sigil) assert.ok(Math.abs(x) <= 1.0001 && Math.abs(y) <= 1.0001, g.id);
  const choir = GODS.find((g) => g.id === 'choir')!.tones!.map((t) => t[0]);
  [388.705, 289.053, 343.899, 418.342, 226.429].forEach((f, i) => near(choir[i], f, 2e-3));
  near(cents(Math.PI), 781.8, 5e-3);
});
