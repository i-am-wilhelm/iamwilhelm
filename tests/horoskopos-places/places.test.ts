/** The birthplace search, run against the two lists the page loads (public/machines/natal/cities*.json). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { natal } from '../horoskopos-share/helpers.ts';

type Places = {
  key(s: string): string; find(q: string, n?: number): Array<{ i: number; also: string }>; label(c: unknown[]): string;
  use(j: unknown): void; addTowns(j: unknown): void; at(i: number): [string, string, string, number, number, number, string?]; zone(i: number): string;
};
const places = (natal as unknown as { places: Places }).places;
const read = (f: string) => JSON.parse(readFileSync(new URL('../../public/machines/natal/' + f, import.meta.url), 'utf8'));
const core = read('cities.json');

/** "Tacoma, WA, US" for each hit. */
const names = (q: string, n = 8) => places.find(q, n).map((h) => { const c = places.at(h.i); return places.label(c) + ', ' + c[2]; });
const first = (q: string) => names(q, 1)[0];

test('the cities alone answer for every large place', () => {
  places.use(structuredClone(core));
  assert.equal(first('anaheim'), 'Anaheim, CA, US');
  assert.equal(first('Tacoma'), 'Tacoma, WA, US');
  assert.equal(first('gilbert'), 'Gilbert, AZ, US');
  assert.equal(first('london'), 'London, England, GB');
  assert.equal(first('paris'), 'Paris, Île-de-France, FR');
  assert.equal(first('washington'), 'Washington, DC, US');
  assert.equal(first('tok'), 'Tokyo, JP');
});

test('a region or a country narrows the search, with or without a comma', () => {
  places.use(structuredClone(core));
  for (const q of ['tacoma wa', 'Tacoma, WA', 'tacoma, washington', 'Tacoma, WA, US', 'tacoma usa', 'tacoma, wa, united states']) assert.equal(first(q), 'Tacoma, WA, US', q);
  assert.equal(first('portland or'), 'Portland, OR, US');
  assert.equal(first('portland, maine'), 'Portland, ME, US');
  assert.equal(first('london ontario'), 'London, Ontario, CA');
  assert.equal(first('london, on'), 'London, Ontario, CA');
  assert.equal(first('paris, tx'), 'Paris, TX, US');
  assert.equal(first('perth wa'), 'Perth, Western Australia, AU');
  assert.equal(first('birmingham uk'), 'Birmingham, England, GB');
  assert.equal(first('washington dc'), 'Washington, DC, US');
  assert.equal(first('washington, d.c.'), 'Washington, DC, US');
});

test('accents, punctuation and abbreviations do not matter', () => {
  places.use(structuredClone(core));
  assert.equal(first('montreal'), 'Montréal, Quebec, CA');
  assert.equal(first('sao paulo'), 'São Paulo, BR');
  assert.equal(first('st louis'), 'St. Louis, MO, US');
  assert.equal(first('saint louis'), 'St. Louis, MO, US');
  assert.equal(first('st. louis, mo'), 'St. Louis, MO, US');
  assert.equal(first('fort worth'), 'Fort Worth, TX, US');
  assert.equal(first('ft worth'), 'Fort Worth, TX, US');
  assert.equal(first('for'), first('fort'), 'a half-typed "fort" still leads the same way');
  assert.ok(names('st').some((n) => n.startsWith('Stockholm')), 'a bare "st" may still be Stockholm');
  assert.equal(first('winston salem'), 'Winston-Salem, NC, US');
});

test('other and former names find the place', () => {
  places.use(structuredClone(core));
  assert.equal(first('bombay'), 'Mumbai, Maharashtra, IN');
  assert.equal(places.find('bombay', 1)[0].also, 'bombay');
  assert.equal(first('saigon'), 'Ho Chi Minh City, VN');
  assert.equal(first('leningrad'), 'Saint Petersburg, RU');
  assert.equal(first('munchen'), 'Munich, Bavaria, DE');
  assert.equal(first('new york'), 'New York City, NY, US');
  assert.equal(places.find('new york', 1)[0].also, '', 'no "also" when the place’s own name matched');
  assert.equal(first('nyc'), 'New York City, NY, US');
  assert.equal(first('york'), 'York, England, GB');
  assert.ok(names('york', 4).includes('New York City, NY, US'), 'a great city outranks small ones that merely start with the word');
  assert.ok(names('petersburg', 4).includes('Saint Petersburg, RU'));
});

test('the towns list fills in the small places', () => {
  places.use(structuredClone(core));
  assert.deepEqual(names('ocean park, wa'), []);
  places.addTowns(read('cities-towns.json'));
  assert.equal(first('ocean park, wa'), 'Ocean Park, WA, US');
  assert.equal(first('astoria or'), 'Astoria, OR, US');
  assert.equal(first('grants, nm'), 'Grants, NM, US');
  assert.equal(first('tacoma'), 'Tacoma, WA, US', 'the cities still come first');
  assert.equal(first('anaheim'), 'Anaheim, CA, US');
});

test('every place has coordinates and a time zone the runtime knows', () => {
  places.use(structuredClone(core));
  places.addTowns(read('cities-towns.json'));
  const known = new Set(Intl.supportedValuesOf('timeZone')); let n = 0;
  for (let i = 0; ; i++) {
    let c; try { c = places.at(i); } catch { break; } if (!c) break; n++;
    assert.ok(c[0] && c[2].length === 2 && Math.abs(c[3]) <= 90 && Math.abs(c[4]) <= 180, 'row ' + i);
    const z = places.zone(i); assert.ok(z, 'zone of row ' + i);
    if (!known.has(z)) assert.doesNotThrow(() => new Intl.DateTimeFormat('en-US', { timeZone: z }), z);
  }
  assert.ok(n > 130000, n + ' places');
  assert.equal(places.zone(places.find('gilbert az', 1)[0].i), 'America/Phoenix');
  assert.equal(places.zone(places.find('anaheim', 1)[0].i), 'America/Los_Angeles');
});
