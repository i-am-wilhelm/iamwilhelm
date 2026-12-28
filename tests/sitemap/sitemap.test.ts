import { test } from 'node:test';
import assert from 'node:assert/strict';
import { field, inSitemap, lastmods, siteLastmods } from '../../src/lib/sitemap.ts';

test('tag, search, private and twin pages stay out; pieces stay in', () => {
  for (const p of ['/tags/', '/tags/janus/', '/search/', '/search/records.json', '/lab/scroll-kit/', '/atelier/', '/horoskopos/embed/', '/gallery/pharmakon/twin/']) {
    assert.equal(inSitemap(p), false, p);
  }
  for (const p of ['/', '/gallery/', '/gallery/horoskopos/', '/writings/seen/', '/what-is-a-scrolly/']) {
    assert.equal(inSitemap(p), true, p);
  }
});

test('frontmatter values are read from the frontmatter only, unquoted', () => {
  const source = '---\ntitle: "A: B"\ndate: 2026-12-01\n---\n\nupdated: not this\n';
  assert.equal(field(source, 'title'), 'A: B');
  assert.equal(field(source, 'date'), '2026-12-01');
  assert.equal(field(source, 'updated'), undefined);
});

test('the hubs take the date of their newest piece', () => {
  const map = lastmods([
    { path: '/gallery/a/', modified: new Date('2026-11-01'), series: 'seen' },
    { path: '/gallery/b/', modified: new Date('2026-12-01'), series: 'money' },
  ]);
  assert.equal(map.get('/')?.toISOString(), '2026-12-01T00:00:00.000Z');
  assert.equal(map.get('/gallery/')?.toISOString(), '2026-12-01T00:00:00.000Z');
  assert.equal(map.get('/writings/seen/')?.toISOString(), '2026-11-01T00:00:00.000Z');
});

test('the real entries give every scroll page a date', () => {
  const map = siteLastmods();
  assert.ok(map.has('/gallery/horoskopos/'));
  assert.ok(map.has('/gallery/panofsky-for-internet-people/'));
});
