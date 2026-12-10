/**
 * Seasons: profections, zodiacal releasing and transits for the house chart, read on a fixed day
 * (10 December 2026) so the answers do not drift with the clock. Also the house chart's own
 * positions, and the dignity rules the wheel and the readings now draw on.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cast, natal } from '../horoskopos-share/helpers.ts';

type Period = { s: number; a: number; b: number; lb?: boolean };
type Row = { p: string; n: string; kind: string; inNow: boolean; hits: { jd: number; retro: boolean }[] };
type Cond = { k: string; chip: string; lines: string[]; retro: boolean; cazimi: boolean; combust: boolean } | null;
type Chart = { jd: number; asc: number; hsys: string; day: boolean; lots: Record<string, number>; bodies: Record<string, { lon: number }> };
const N = natal as unknown as {
  C: { SIGNS: string[]; julianDay(y: number, m: number, d: number, h: number): number; signOf(lon: number): { deg: number; min: number; name: string } };
  D: { cond(ch: unknown, id: string): Cond };
  GOD: Record<string, string>;
  keyOf(ch: unknown): { name: string; major: boolean };
  seasons: {
    profection(ch: unknown, now: number): { age: number; house: number; sign: number; lord: string } | null;
    chapter(ch: unknown, from: string, now: number): { cur: Period; sub: Period; next: Period[]; L2: Period[]; fort: number };
    zrL2(p: Period): Period[];
    peakOf(s: number, fort: number): number;
    transits(ch: unknown, now: number): Row[];
    fmtD(jd: number): string;
  };
};
const { C, D, seasons: Z } = N;
const TODAY = C.julianDay(2026, 12, 10, 12);
const house = cast('wilhelm') as unknown as Chart;
const at = (lon: number) => { const s = C.signOf(lon); return `${s.deg}°${String(s.min).padStart(2, '0')}′ ${s.name}`; };
const sign = (lon: number) => C.SIGNS[Math.floor((((lon % 360) + 360) % 360) / 30)];

test('the house chart still reads as it did', () => {
  assert.equal(at(house.bodies.sun!.lon), '10°36′ Pisces');
  assert.equal(at(house.bodies.moon!.lon), '22°37′ Virgo');
  assert.equal(at(house.asc), '18°20′ Taurus');
  assert.equal(house.hsys, 'P');
  assert.equal(house.day, true);
  assert.equal(N.keyOf(house).name, 'G major');
});

test('the year: age 35, a 12th-house year in Aries, kept by Ares', () => {
  const pf = Z.profection(house, TODAY)!;
  assert.equal(pf.age, 35);
  assert.equal(pf.house, 12);
  assert.equal(C.SIGNS[pf.sign], 'Aries');
  assert.equal(pf.lord, 'mars');
  assert.equal(N.GOD[pf.lord], 'Ares');
});

test('the chapters: released from Spirit in Scorpio, now in Capricorn', () => {
  assert.equal(sign(house.lots.spirit!), 'Scorpio');
  assert.equal(sign(house.lots.fortune!), 'Sagittarius');
  const z = Z.chapter(house, 'spirit', TODAY);
  assert.equal(C.SIGNS[z.cur.s], 'Capricorn');
  assert.equal(Z.fmtD(z.cur.a), '10 Oct 2017');
  assert.equal(Z.fmtD(z.cur.b), '21 May 2044');
  assert.equal(C.SIGNS[z.sub.s], 'Gemini');
  assert.equal(Z.fmtD(z.sub.b), '22 Dec 2026');
  assert.equal(Z.peakOf(z.sub.s, z.fort), 1, 'Gemini is angular to Fortune');
  const next = z.next.slice(0, 4).map((p) => [C.SIGNS[p.s], Z.fmtD(p.a), Z.peakOf(p.s, z.fort)]);
  assert.deepEqual(next, [
    ['Cancer', '22 Dec 2026', 0],
    ['Leo', '10 Jan 2029', 0],
    ['Virgo', '3 Aug 2030', 2],
    ['Libra', '25 Mar 2032', 0],
  ]);
});

test('the sub-chapters loose the bond after twelve signs and jump to the opposite one', () => {
  const z = Z.chapter(house, 'spirit', TODAY), L2 = z.L2;
  assert.equal(L2[0]!.a, z.cur.a);
  assert.ok(Math.abs(L2[L2.length - 1]!.b - z.cur.b) < 1e-6, 'the sub-chapters fill the chapter');
  assert.equal(L2.slice(0, 12).some((p) => p.lb), false);
  assert.equal(L2[12]!.lb, true);
  assert.equal(C.SIGNS[L2[12]!.s], 'Cancer', 'opposite Capricorn');
  const short = Z.zrL2({ s: 1, a: 0, b: 8 * 360 }); // Taurus: 8 years, too short to loose
  assert.equal(short.some((p) => p.lb), false);
});

test('the transits: Uranus trines Saturn twice, Neptune sextiles the MC and Saturn', () => {
  const rows = Z.transits(house, TODAY), find = (p: string, kind: string, n: string) => rows.find((r) => r.p === p && r.kind === kind && r.n === n);
  const us = find('uranus', 'trine', 'saturn')!;
  assert.ok(us, 'Uranus trine Saturn');
  assert.equal(us.inNow, true);
  assert.deepEqual(us.hits.map((h) => [Z.fmtD(h.jd), h.retro]), [['25 Dec 2026', true], ['24 Mar 2027', false]]);
  assert.deepEqual(find('neptune', 'sextile', 'mc')!.hits.map((h) => Z.fmtD(h.jd)), ['20 Jan 2027']);
  assert.deepEqual(find('neptune', 'sextile', 'saturn')!.hits.map((h) => Z.fmtD(h.jd)), ['7 Feb 2027']);
  assert.equal(rows[0]!.inNow, true, 'rows in orb now come first');
  for (const r of rows) for (const h of r.hits) assert.ok(h.jd >= TODAY - 20 && h.jd <= TODAY + 365);
});

test('dignities: traditional rulers, the modern homes, and cazimi on the wide bound', () => {
  const chart = (id: string, lon: number, sun = 200) => ({ bodies: { [id]: { lon, retro: false }, sun: { lon: sun } } });
  assert.equal(D.cond(chart('mars', 5), 'mars')!.chip, 'home');
  assert.equal(D.cond(chart('mars', 185), 'mars')!.chip, 'exile');
  assert.equal(D.cond(chart('venus', 165), 'venus')!.chip, 'fall');
  assert.equal(D.cond(chart('mercury', 165), 'mercury')!.lines[0], 'Mercury is at home and exalted in Virgo.');
  assert.equal(D.cond(chart('uranus', 315), 'uranus')!.chip, 'home');
  assert.equal(D.cond(chart('neptune', 345), 'neptune')!.chip, 'home');
  assert.equal(D.cond(chart('pluto', 215), 'pluto')!.chip, 'home');
  assert.equal(D.cond(chart('pluto', 45), 'pluto')!.chip, 'exile');
  const tight = D.cond(chart('venus', 200.2), 'venus')!, wide = D.cond(chart('venus', 200.8), 'venus')!;
  assert.ok(tight.cazimi && wide.cazimi);
  assert.match(tight.lines[1]!, /Inside the strict 17′ bound too\.$/);
  assert.match(wide.lines[1]!, /the strict medieval bound is 17′\.$/);
  assert.equal(D.cond(chart('venus', 205), 'venus')!.combust, true);
  assert.equal(D.cond(chart('venus', 210), 'venus')!.combust, false);
  const merc = D.cond(house, 'mercury')!;
  assert.equal(merc.chip, 'both');
  assert.equal(merc.cazimi, true, 'the house chart has Mercury in the heart of the Sun');
});
