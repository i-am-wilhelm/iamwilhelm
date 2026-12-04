import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { PAGER } from '../../src/config/scroll-kit.ts';
import { BUMPERS_CSS, BUMPERS_JS, PAGER_CSS, PAGER_JS, mountScrollKit, pagerHtml, scrollKit } from '../../src/lib/scroll-kit.ts';

/* The picker is a plain function at the top of pager.js; the rest of the
   file stands down where there is no document. */
const ctx: Record<string, any> = {};
vm.runInNewContext(readFileSync(new URL('../../src/scroll-kit/pager.js', import.meta.url), 'utf8'), ctx);
const pick = ctx.iwPagerPick as (stops: number[], y: number, h: number, max: number, dir: number, gaps?: number[][]) => number;

const H = 800;

test('a press goes to the next stop when it is within a screen', () => {
  const stops = [0, 700, 1500, 2300, 3000];
  assert.equal(pick(stops, 0, H, 3000, 1), 700);
  assert.equal(pick(stops, 700, H, 3000, 1), 1500);
  assert.equal(pick(stops, 1500, H, 3000, -1), 700);
  assert.equal(pick(stops, 700, H, 3000, -1), 0);
});

test('a stop the page is already resting on is not chosen again', () => {
  const stops = [0, 700, 1500];
  assert.equal(pick(stops, 690, H, 1500, 1), 1500);
  assert.equal(pick(stops, 710, H, 1500, -1), 0);
});

test('inside a part taller than the screen a press moves most of a screen, so nothing is skipped', () => {
  const stops = [0, 4000];
  assert.equal(pick(stops, 0, H, 4000, 1), 680);
  assert.equal(pick(stops, 680, H, 4000, 1), 1360);
  assert.equal(pick(stops, 4000, H, 4000, -1), 3320);
});

test('the ends hold', () => {
  const stops = [0, 700, 1500];
  assert.equal(pick(stops, 1500, H, 1500, 1), 1500);
  assert.equal(pick(stops, 0, H, 1500, -1), 0);
  assert.equal(pick(stops, 1400, H, 1500, 1), 1500);
});

test('a bumper holds no text, so a press crosses it whole to the rest point', () => {
  /* A part resting at 1000, a big bumper from 1700 to 2700, its rest at 2200. */
  const stops = [0, 1000, 2200, 2900];
  const gaps = [[1700, 2700]];
  assert.equal(pick(stops, 1000, H, 2900, 1), 1680, 'without the bumper it is a long part');
  assert.equal(pick(stops, 1000, H, 2900, 1, gaps), 2200);
  assert.equal(pick(stops, 2900, H, 2900, -1, gaps), 2200);
});

test('no press travels further than two and a half screens', () => {
  const stops = [0, 5000];
  assert.equal(pick(stops, 0, H, 5000, 1, [[0, 5000]]), 680);
});

test('the kit: scripts parse, and the pager is the markup the script looks for', () => {
  for (const js of [PAGER_JS, BUMPERS_JS]) assert.doesNotThrow(() => new vm.Script(js));
  const html = pagerHtml();
  assert.match(html, /^<nav class="iw-pager" data-iw-pager /);
  assert.match(html, / hidden>/, 'ships hidden; the script shows it');
  assert.match(html, /data-og-hide/);
  assert.match(html, /data-twin-skip/);
  assert.equal(html.match(/<button /g)?.length, 2);
  assert.match(pagerHtml({ side: 'left' }), /iw-pager--left/);
  assert.match(PAGER_CSS, /nav\.iw-pager\{/);
  assert.match(BUMPERS_CSS, /\[data-bumper\]\{/);
});

test('a machine takes no pager; every other piece does', () => {
  for (const [slug, opts] of Object.entries(PAGER)) {
    const kit = scrollKit(slug);
    if (opts === false) {
      assert.equal(kit.html, '', slug);
      assert.doesNotMatch(kit.js, /iwPagerPick/, slug);
    } else assert.match(kit.html, /data-iw-pager/, slug);
    assert.match(kit.css, /\[data-bumper\]/, `${slug}: bumpers come either way`);
  }
  assert.match(scrollKit('any-new-piece').html, /data-iw-pager/);
});

test('mounting into a whole document: rules in the head, markup and script at the end of the body', () => {
  const doc = '<html><head><title>x</title></head><body><main>text</main>\n</body></html>';
  const out = mountScrollKit(doc, 'a-piece');
  assert.ok(out.indexOf('<style>/* site: the scroll kit') < out.indexOf('</head>'));
  assert.ok(out.indexOf('data-iw-pager') > out.indexOf('<main>'));
  assert.ok(out.indexOf('<script>') < out.indexOf('</body>'));
  assert.doesNotMatch(out.slice(out.indexOf('<script>') + 8, out.lastIndexOf('</script>')), /<\/script/i);
  assert.throws(() => mountScrollKit('<p>no document</p>', 'a-piece'), /needs a <\/head> and a <\/body>/);
});

test('a prototype\'s pasted kit is replaced by the current one', () => {
  const pasted = execFileSync(process.execPath, [fileURLToPath(new URL('../../scripts/scroll-kit.mjs', import.meta.url))], { encoding: 'utf8' });
  assert.match(pasted, /^<!--scroll-kit-->/);
  const out = mountScrollKit(`<html><head></head><body><main>text</main>\n${pasted}</body></html>`, 'a-piece');
  assert.equal(out.match(/data-iw-pager aria-label/g)?.length, 1);
  assert.equal(out.match(/function iwPagerPick/g)?.length, 1);
  assert.doesNotMatch(out, /<!--scroll-kit-->/);
});
