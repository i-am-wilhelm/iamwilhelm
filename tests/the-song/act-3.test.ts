/**
 * The Song That Cannot Close, Act III: the cards are the approved copy word
 * for word, and the drawing's math gives the build spec's own numbers.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BUMPERS, CARDS, SONG_DIR, songLedger, songMovements } from '../../src/lib/song.ts';
import { GODS, hertz } from '../../src/scripts/scroll-art/song/math.ts';
import { BALMER, BITS, FLOOR, GOLDEN_ANGLE, LANES, MEETING, PHI, PULLS, ROSE_TURN, SUNLIGHT, TE, TV, alphaRing, balmer, bargain, beam, bounded, burst, cycle, gamma, heat, lateness, omegaValue, peak, planck, pluto, smoothSum, stretch, sway, twins } from '../../src/scripts/scroll-art/song/math3.ts';
import { ENDLESS, FORKS, GREENE, PHI_TURN, dive, diveAt, forks, goldenStart, ring, rings, turning } from '../../src/scripts/scroll-art/song/maps.ts';

const near = (a: number, b: number, e: number, what = '') => assert.ok(Math.abs(a - b) <= e, `${what} ${a} is not ${b}`);
const json = (f: string) => JSON.parse(readFileSync(`src/scripts/scroll-art/song/${f}`, 'utf8'));

test('every paragraph of Act III is one card, in order, word for word', () => {
  const md = readFileSync(`${SONG_DIR}/copy-act-3.md`, 'utf8');
  const want = md.slice(md.indexOf('### Movement 5'), md.indexOf('## Fact check')).split(/\n\s*\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
  const got = songMovements().slice(5).flatMap((m) => m.cards.map((c) => c.html.replace(/<\/?p>/g, '').replace('&nbsp;', ' ').replace(/&amp;/g, '&')));
  assert.equal(got.length, 87);
  got.forEach((g, i) => assert.equal(g, want[i]));
  assert.equal(Object.values(CARDS).reduce((a, b) => a + b), 168);
  assert.equal(Object.keys(BUMPERS).length, 19);
  assert.equal(songLedger().match(/<h2>/g)!.length, 3);
});

test('gods, bumpers and scenes sit on the cards that carry their words', () => {
  const cards = new Map(songMovements().flatMap((m) => m.cards.map((c) => [c.id, c.html.replace('&nbsp;', ' ')])));
  for (const id of Object.keys(BUMPERS)) assert.ok(cards.has(id), id);
  const says: [string, RegExp][] = [['M5.04', /1676/], ['M5.05', /eight minutes and nineteen/], ['M5.06', /the Ferryman/], ['M5.10', /the Grain/], ['M5.14', /the box a third time/], ['M5.17', /Balmer/], ['M5.18', /An atom is an instrument/], ['M5.20', /the Unexplained/], ['M5.21', /room 137/], ['M5.22', /the Weigher/], ['M5.25', /The box is built out of the gods/],
    ['M6.02', /the Faint One/], ['M6.03', /Cavendish/], ['M6.07', /rose with five/], ['M6.11', /swing/], ['M6.12', /Pluto/], ['M6.13', /Io/], ['M6.14', /Kirkwood/], ['M6.17', /1, 1, 2, 3, 5, 8, 13/], ['M6.18', /the Self-Similar/], ['M6.20', /Greene/], ['M6.21', /sunflower/], ['M6.25', /crosses the Sun/], ['M6.26', /243 years/], ['M6.27', /So it turns/],
    ['M7.05', /different equation/], ['M7.06', /the Gatekeeper/], ['M7.07', /the Shrinker/], ['M7.09', /helium/], ['M7.10', /descends by octaves/], ['M7.11', /the box fails/], ['M7.15', /the Veiled/], ['M7.16', /7,780/], ['M7.17', /first 64/], ['M7.18', /gods with names/], ['M7.21', /the Exile/], ['M7.23', /weakening/], ['M7.26', /pure tone/], ['M7.28', /silence before a note/], ['M7.29', /A life has/], ['M7.30', /tones have names/], ['M7.31', /So it moves/], ['M7.33', /where you can be heard/]];
  for (const [id, re] of says) assert.match(cards.get(id)!, re, id);
  assert.equal(GODS.filter((g) => !g.second).length, 21);
  for (const g of GODS) for (const [x, y] of g.sigil) assert.ok(Number.isFinite(x) && Math.abs(x) <= 1.1 && Math.abs(y) <= 1.1, g.id);
  for (const [id, hz] of [['alpha', 235.531], ['weigher', 394.486], ['phi', 355.967], ['delta', 256.806], ['shrinker', 275.32]] as const) near(GODS.find((g) => g.id === id)!.tones![0][0], hz, 2e-3, id);
});

test('movement 5: light, clocks, heat', () => {
  near(SUNLIGHT, 499, 0.05); near(lateness(0), 0, 1e-9); near(lateness(0.5), 16.6, 0.04); near(lateness(0.268), 10, 0.1);
  for (const [b, g] of [[0.5, 1.155], [0.8, 1.667], [0.9, 2.294], [0.99, 7.089], [0.995, 10.01]]) near(gamma(b), g, 5e-3);
  for (const [T, w] of [[1000, 2898], [3000, 966], [5772, 502]]) { near(peak(T), w, 0.5); const at = planck(peak(T), T); assert.ok(at > planck(peak(T) * 0.98, T) && at > planck(peak(T) * 1.02, T)); }
  assert.ok(smoothSum(300, 5000) > 100 * planck(300, 5000)); near(smoothSum(1e6, 5000) / planck(1e6, 5000), 1, 0.01);
  assert.equal(heat(3000).color.toUpperCase(), '#FFB96E'); assert.equal(heat(800).alpha, 0.12); assert.equal(heat(10000).alpha, 1);
});

test('movement 5: the squeeze, the atom, the balance', () => {
  near(burst(0).st, 0.0005, 1e-12); near(burst(1).st, 0.4, 1e-9);
  for (const q of [0, 0.4, 1]) near(burst(q).st * burst(q).sf, 0.0796, 1e-4);
  for (const { n, nm, hz } of BALMER) { near(balmer(n), nm, 0.1); near(299792458 / (nm * 1e-9) / 2 ** 40, hz, 0.25, `n ${n}`); }
  near(balmer(3) / balmer(6), 8 / 5, 1e-9);
  const r = alphaRing(false), [x, y] = r[137]; near((Math.atan2(-x, y) * 180) / Math.PI, 9.46, 0.01); near(Math.hypot(x, y), 0.9, 1e-9);
  near(PULLS / 1e39, 2.269, 1e-3); near(beam(0, 99), 14, 1e-9); near(beam(1836.15, 99), 0, 1e-9);
});

test('movement 6: the rose and the dancers', () => {
  near(13 * TV, 2921.1, 0.05); near(8 * TE, 2922, 0.1); near(5 * MEETING, 2919.6, 0.05); near(ROSE_TURN, 2.395, 2e-3); near((220 * TE) / TV, 357.614, 2e-3);
  near((243 / ((5 * MEETING) / TE)) * ROSE_TURN, 72.8, 0.1);
  near(Math.hypot(...pluto(0)), 29.66, 0.01); near(pluto(0)[0], 0, 1e-6);
  let least = 99; for (let t = 0; t < 496; t += 0.25) { const [x, y] = pluto(t); least = Math.min(least, Math.hypot(x - 30.07, y)); }
  near(least, 19.23, 0.02); /* The build spec prints 17.9; its own rule gives 19.23, as Pluto stands farthest out, straight past Neptune. */
  for (const [i, a] of [2.502, 2.825, 2.958, 3.279].entries()) near(LANES[i].a, a, 1e-3);
  /* Left alone for ten beats the swing dies away by exp(-0.02 w t). */
  let s: [number, number] = [1, 0]; for (let i = 0; i < 2400; i++) s = sway(s, 1 / 120); near(Math.abs(s[0]), Math.exp(-0.02 * Math.PI * 20), 0.01);
});

test("the belt is JPL's own count, with the lanes swept in it", () => {
  const b = json('belt.json'); assert.equal(b.bins.length, 150); assert.equal(b.bins.reduce((x: number, y: number) => x + y, 0), b.total); assert.match(b.fetched, /^\d{4}-\d\d-\d\d$/);
  for (const { a } of LANES) { const i = Math.floor((a - 2) * 100), low = Math.min(...b.bins.slice(i - 1, i + 2)); assert.ok(low < 0.6 * Math.max(...b.bins.slice(i - 8, i - 2)), `lane at ${a}`); }
});

test('movement 6: the worst bargains and the golden ring', () => {
  for (const [p, q, d] of [[22, 7, 0.062], [355, 113, 0.0034]]) near(bargain(Math.PI, p, q), d, 6e-4);
  for (const [p, q, d] of [[7, 5, 0.355], [17, 12, 0.353], [41, 29, 0.354]]) near(bargain(Math.SQRT2, p, q), d, 6e-4);
  for (const [p, q, d] of [[2, 1, 0.382], [3, 2, 0.472], [5, 3, 0.438], [8, 5, 0.451], [13, 8, 0.446], [21, 13, 0.448]]) near(bargain(PHI, p, q), d, 6e-4);
  near(FLOOR, 0.4472, 1e-4); near(GOLDEN_ANGLE, 137.50776, 1e-5); near(hertz(PHI), 355.967, 1e-3);
  near(turning(0.9, goldenStart(0.9)), PHI_TURN, 1e-4);
  for (const [K, jump] of [[0.9, 0.0012], [0.97, 0.0024], [0.98, 0.0108]]) near(ring(K, goldenStart(K)).jump, jump, jump * 0.35, `K ${K}`);
  assert.ok(rings(0.9, 8, 100).standing && !rings(0.98, 8, 100).standing && GREENE < 0.98);
});

test('movement 7: the forks, the dive, the twins', () => {
  for (const [r, n] of [[2.9, 1], [3.2, 2], [3.5, 4], [3.55, 8], [3.566, 16]]) assert.equal(cycle(r), n, `r ${r}`);
  const gaps = FORKS.slice(1).map((f, i) => f - FORKS[i]); near(gaps[0] / gaps[1], 4.7514, 2e-3); near(gaps[1] / gaps[2], 4.6562, 2e-3);
  const at = (rule: 'square' | 'sine', r: number) => new Set([...forks(rule, r, r + 1e-9, 2, 40, 4000)].filter((_, i) => i % 2).map((x) => x.toFixed(3))).size;
  assert.equal(at('sine', 0.71), 1); assert.equal(at('sine', 0.75), 2); assert.equal(at('sine', 0.84), 4); assert.equal(at('sine', 0.86), 8);
  near(dive(0).lo, ENDLESS - 0.77, 1e-9); near(dive(1).half, 0.5 / 2.502908, 1e-9);
  for (const s of [0, 3]) { const { pts } = diveAt(s, 40, 40), w = dive(s); assert.ok(pts.length > 1500); for (let i = 1; i < pts.length; i += 2) assert.ok(Math.abs(pts[i]) <= w.half + 1e-6); }
  const [a, b] = twins(), first = (d: number) => a.findIndex((x, i) => Math.abs(x - b[i]) > d); assert.equal(first(0.1), 31); assert.equal(first(0.5), 34);
});

test('movement 7: Omega, the stretch, the bounded sound', () => {
  assert.equal(BITS.length, 64); assert.equal(BITS.filter(Boolean).length, 23); near(omegaValue, 0.0078749969978, 1e-13);
  near(stretch(1), 3, 5e-3);
  near(bounded(0, 32), 1, 1e-9); near(bounded(0.125, 0), 1, 1e-9);
  for (const x of [0.3, 0.5, 0.8, 1.5, 3]) assert.ok(Math.abs(bounded(x, 32)) < 0.01, `flat at ${x}`);
  assert.ok(Math.abs(bounded(0.2, 32)) < 0.15, 'all but over at the uprights');
});
