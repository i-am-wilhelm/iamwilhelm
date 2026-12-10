import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pickNewlyHung, type Hangable } from '../../src/lib/newly-hung.ts';

type Entry = Hangable & { id: string };
const at = (iso: string) => new Date(iso);
const ids = (list: Entry[]) => list.map((p) => p.id);

test('Machines never hang in the Stoa', () => {
  const picked = pickNewlyHung<Entry>([
    { id: 'the-antikythera-machine', date: at('2026-12-07T18:00:00Z'), order: 45, series: 'machines' },
    { id: 'nine-locks', date: at('2026-12-07'), order: 44, series: 'money' },
  ]);
  assert.deepEqual(ids(picked), ['nine-locks']);
});

test('newlyHung: false keeps a piece out; absent means it may hang', () => {
  const picked = pickNewlyHung<Entry>([
    { id: 'governor-murta', date: at('2026-11-28T14:00:00-06:00'), order: 42, newlyHung: false },
    { id: 'the-label-comes-last', date: at('2026-11-22'), order: 41 },
    { id: 'free-wont', date: at('2026-11-20'), order: 40, series: 'futurist', newlyHung: true },
  ]);
  assert.deepEqual(ids(picked), ['the-label-comes-last', 'free-wont']);
});

test('pieces hung at the same instant go by the higher catalogue order first', () => {
  const picked = pickNewlyHung<Entry>([
    { id: 'the-so-called-count', date: at('2026-11-25'), order: 6.7, series: 'mythmaking' },
    { id: 'the-loud-sky', date: at('2026-12-07T05:00:00Z'), order: 37.5 },
    { id: 'cannot-be-uninstalled', date: at('2026-11-25'), order: 6.8, series: 'mythmaking' },
    { id: 'the-myrtle-and-the-vine', date: at('2026-12-07T05:00:00Z'), order: 47, series: 'mythmaking' },
  ]);
  assert.deepEqual(ids(picked), ['the-myrtle-and-the-vine', 'the-loud-sky', 'cannot-be-uninstalled', 'the-so-called-count']);
});

test('the limit is respected, five by default', () => {
  const many: Entry[] = Array.from({ length: 9 }, (_, i) => ({ id: `p${i}`, date: at(`2026-11-0${i + 1}`), order: i }));
  assert.equal(pickNewlyHung(many).length, 5);
  assert.deepEqual(ids(pickNewlyHung(many, 2)), ['p8', 'p7']);
  assert.deepEqual(ids(pickNewlyHung(many.slice(0, 3))), ['p2', 'p1', 'p0']);
});

test('the input is left in its own order', () => {
  const list: Entry[] = [
    { id: 'a', date: at('2026-11-01'), order: 1 },
    { id: 'b', date: at('2026-11-02'), order: 2 },
  ];
  pickNewlyHung(list);
  assert.deepEqual(ids(list), ['a', 'b']);
});

/**
 * Fixture: the newest gallery entries as they stood on 9 December 2026
 * (date, order, series and newlyHung copied from src/content/gallery/).
 * It pins the rule to the five the handoff names, not to live content, so
 * hanging a new piece does not break it.
 */
test('the five that hang on 9 December 2026', () => {
  const today: Entry[] = [
    { id: 'nine-locks', date: at('2026-12-07'), order: 44, series: 'money' },
    { id: 'the-sky-in-a-box', date: at('2026-12-07T18:05:00Z'), order: 46 },
    { id: 'the-antikythera-machine', date: at('2026-12-07T18:00:00Z'), order: 45, series: 'machines' },
    { id: 'the-myrtle-and-the-vine', date: at('2026-12-07T05:00:00Z'), order: 47, series: 'mythmaking' },
    { id: 'the-loud-sky', date: at('2026-12-07T05:00:00Z'), order: 37.5 },
    { id: 'the-pit', date: at('2026-11-28T14:05:00-06:00'), order: 43, series: 'machines' },
    { id: 'governor-murta', date: at('2026-11-28T14:00:00-06:00'), order: 42, newlyHung: false },
    { id: 'cannot-be-uninstalled', date: at('2026-11-25'), order: 6.8, series: 'mythmaking' },
    { id: 'the-so-called-count', date: at('2026-11-25'), order: 6.7, series: 'mythmaking' },
    { id: 'the-god-inside', date: at('2026-11-23'), order: 5.6, series: 'in-the-original' },
    { id: 'horoskopos', date: at('2026-11-23'), order: 25, series: 'machines' },
    { id: 'lla-scrolly-homepage', date: at('2026-11-15T07:00:00Z'), order: 39, newlyHung: false },
  ];
  assert.deepEqual(ids(pickNewlyHung(today)), [
    'the-sky-in-a-box',
    'the-myrtle-and-the-vine',
    'the-loud-sky',
    'nine-locks',
    'cannot-be-uninstalled',
  ]);
});
