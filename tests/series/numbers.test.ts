import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { numberClashes } from '../../src/lib/series-numbers.ts';

test('two pieces under one series number are a clash', () => {
  const clashes = numberClashes([
    { id: 'horoskopos', series: 'machines', seriesNo: 2 },
    { id: 'the-pit', series: 'machines', seriesNo: 2 },
    { id: 'the-snowflake-machine', series: 'machines', seriesNo: 1 },
  ]);
  assert.deepEqual(clashes, ['machines No. 2 is held by horoskopos and the-pit.']);
});

test('one id under one number twice (a scroll page and its writings entry) is no clash', () => {
  assert.deepEqual(
    numberClashes([
      { id: 'pharmakon', series: 'poems', seriesNo: 1 },
      { id: 'pharmakon', series: 'poems', seriesNo: 1 },
      { id: 'due-space' },
      { id: 'per-my-last-memo' },
    ]),
    [],
  );
});

test('the same number in two series is no clash', () => {
  assert.deepEqual(
    numberClashes([
      { id: 'free-wont', series: 'futurist', seriesNo: 5 },
      { id: 'nine-locks', series: 'money', seriesNo: 5 },
    ]),
    [],
  );
});

/** Every gallery entry and every live writings entry, as the build reads them. */
function entries() {
  const out: { id: string; series?: string; seriesNo?: number }[] = [];
  for (const collection of ['gallery', 'writings']) {
    const dir = new URL(`../../src/content/${collection}/`, import.meta.url);
    for (const f of readdirSync(dir).filter((f) => f.endsWith('.md'))) {
      const fm = readFileSync(new URL(f, dir), 'utf8').split('---')[1] ?? '';
      if (/^draft:\s*true/m.test(fm)) continue;
      const series = fm.match(/^series:\s*(\S+)/m)?.[1];
      const no = fm.match(/^seriesNo:\s*(\d+)/m)?.[1];
      out.push({ id: f.replace(/\.md$/, ''), series, seriesNo: no === undefined ? undefined : Number(no) });
    }
  }
  return out;
}

test('no two pieces on the site share a series and a number', () => {
  assert.deepEqual(numberClashes(entries()), []);
});
