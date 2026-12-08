import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';

/* The gear table and the trains built from it, lifted from each source file
   as written: from `const G=` to the draconic line. */
function model(file: string) {
  const src = readFileSync(new URL(`../../_incoming/${file}`, import.meta.url), 'utf8');
  const a = src.indexOf('const G={');
  const b = src.indexOf('\n', src.indexOf('R.drac='));
  assert.ok(a > 0 && b > a, `${file}: the gear table`);
  const text = src.slice(a, b);
  const ctx: Record<string, any> = {};
  vm.runInNewContext(`${text}\nthis.G=G;this.R=R;`, ctx);
  return { text, G: ctx.G as Record<string, number>, R: ctx.R as Record<string, number> };
}
const machine = model('machines/the-antikythera-machine.html');
const scrolly = model('elsewhere/the-sky-in-a-box.html');
const near = (got: number, want: number, what: string) => assert.ok(Math.abs(got - want) < 1e-12, `${what}: ${got} is not ${want}`);

test('the story and the machine run on one gear table', () => {
  assert.equal(scrolly.text, machine.text);
});

test('the surviving gears carry their published tooth counts', () => {
  const want = { a1: 48, b1: 223, b2: 64, b3: 32, c1: 38, c2: 48, d1: 24, d2: 127, e1: 32, e2: 32, e3: 223, e4: 188, e5: 50, e6: 50, k1: 50, k2: 50, f1: 53, f2: 30, g1: 54, g2: 20, h1: 60, h2: 15, i1: 60, l1: 38, l2: 53, m1: 96, m2: 15, o1: 60 };
  for (const [g, n] of Object.entries(want)) assert.equal(machine.G[g], n, g);
});

test('the trains come out to the cycles the dials are named for', () => {
  const R = machine.R;
  near(R.moon, 254 / 19, 'the Moon, turns a year');
  near(R.syn, 235 / 19, 'months a year');
  near(R.metonic, 5 / 19, 'the Metonic pointer, turns a year');
  near(R.games, 1 / 4, 'the Games dial');
  near(R.callippic, 1 / 76, 'the Callippic dial');
  /* Four turns of the Saros pointer in 223 months. */
  near((R.saros / R.syn) * 223, 4, 'the Saros pointer');
  /* The Exeligmos pointer: once round in three Saros cycles. */
  near((R.exel / R.syn) * 223 * 3, 1, 'the Exeligmos pointer');
});
