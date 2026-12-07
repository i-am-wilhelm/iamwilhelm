import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { KEYS, PAGER } from '../../src/config/scroll-kit.ts';
import { BUMPERS_CSS, BUMPERS_JS, PAGER_CSS, PAGER_JS, mountScrollKit, pagerHint, pagerHtml, scrollKit } from '../../src/lib/scroll-kit.ts';

/* The picker is a plain function at the top of pager.js; the rest of the
   file stands down where there is no document. */
const ctx: Record<string, any> = {};
vm.runInNewContext(readFileSync(new URL('../../src/scroll-kit/pager.js', import.meta.url), 'utf8'), ctx);
const pick = ctx.iwPagerPick as (stops: number[], y: number, h: number, max: number, dir: number, gaps?: number[][], roofs?: number[][]) => number;
const roof = ctx.iwPagerRoof as (y: number, roofs?: number[][]) => number;
const spring = ctx.iwPagerSpring as (x: number, v: number, t: number, w: number, dt: number) => [number, number];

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

test('under a pinned graphic the reading room is what is left below it', () => {
  /* A graphic pinned over the page from 1000 to 5000 keeps the top 450px
     (its foot at 416, and the 34px a card leaves under it). */
  const roofs = [[1000, 5000, 450]];
  assert.equal(roof(999 - 2, roofs), 0);
  assert.equal(roof(1000, roofs), 450);
  assert.equal(roof(5001, roofs), 450);
  assert.equal(roof(5003, roofs), 0);
  assert.equal(roof(1200), 0, 'no graphic, no roof');
  /* Short cards, each parked under the graphic (tops at 1450, 1950, 2450;
     300px tall), the stretch between two cards holding no text: one
     press, one card. */
  const cards = [0, 1000, 1500, 2000, 6000];
  const between = [[1750, 1950], [2250, 2450]];
  assert.equal(pick(cards, 1000, H, 6000, 1, between, roofs), 1500);
  assert.equal(pick(cards, 1500, H, 6000, 1, between, roofs), 2000);
  assert.equal(pick(cards, 1500, H, 6000, -1, between, roofs), 1000);
  /* A card taller than the room: its top is parked at 1000 + 450, the next
     card's at 3000 + 450. A press moves most of the 350px of room, not
     most of the screen, so none of the card is skipped. */
  const tall = [0, 1000, 3000, 6000];
  assert.equal(pick(tall, 1000, H, 6000, 1, [], roofs), 1298);
  assert.equal(pick(tall, 3000, H, 6000, -1, [], roofs), 2703);
  /* The same stops with no graphic behave as they always did. */
  assert.equal(pick(tall, 1000, H, 6000, 1), 1680);
});

test('the kit: scripts parse, and the pager is the markup the script looks for', () => {
  for (const js of [PAGER_JS, BUMPERS_JS]) assert.doesNotThrow(() => new vm.Script(js));
  const html = pagerHtml();
  assert.match(html, /^<nav class="iw-pager" data-iw-pager /);
  assert.match(html, / hidden>/, 'ships hidden; the script shows it');
  assert.match(html, /data-og-hide/);
  assert.match(html, /data-twin-skip/);
  for (const key of ['up', 'down', 'left', 'right', 'enter']) assert.match(html, new RegExp(`data-iw-key="${key}"`), key);
  assert.equal(html.match(/<button [^>]*data-iw-key="(left|right|enter)"[^>]* hidden>/g)?.length, 3, 'a stage\'s keycaps ship hidden');
  assert.doesNotMatch(html, /\{\{/, 'every placeholder filled');
  assert.ok(html.includes(pagerHint()), 'the prompt on a piece');
  assert.ok(pagerHtml({ page: true }).includes(pagerHint(true)), 'the prompt on any other page');
  assert.match(pagerHtml({ page: true }), /aria-label="Step through the page"/);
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

test('the glide: a spring that arrives without overshooting, and bends when the target moves', () => {
  let x = 0, v = 0, peak = 0;
  const xs: number[] = [];
  for (let i = 0; i < 120; i++) {
    [x, v] = spring(x, v, 800, 6.5, 1 / 60);
    xs.push(x);
    peak = Math.max(peak, v);
  }
  assert.ok(xs.every((p, i) => i === 0 || p >= xs[i - 1]), 'never steps backward');
  assert.ok(Math.max(...xs) <= 800.001, 'never overshoots');
  assert.ok(xs[59] > 800 * 0.98, 'most of the way in a second');
  assert.ok(Math.abs(xs[119] - 800) < 1, 'arrived in two');
  assert.ok(peak < 800 * 6.5 * 0.4, 'no lurch');
  /* The same step in one go or in many lands in the same place: frame rate does not change the motion. */
  const once = spring(0, 0, 800, 6.5, 0.1);
  let a = 0, b = 0;
  for (let i = 0; i < 10; i++) [a, b] = spring(a, b, 800, 6.5, 0.01);
  assert.ok(Math.abs(once[0] - a) < 1e-6 && Math.abs(once[1] - b) < 1e-6);
  /* Retargeted mid-flight, speed carries over. */
  const mid = spring(0, 0, 800, 6.5, 0.2);
  const bent = spring(mid[0], mid[1], 1600, 6.5, 1 / 60);
  assert.ok(bent[1] > 0 && bent[0] > mid[0]);
});

test('key stages: every listed stage is well formed', () => {
  const action = /^(event|(click|step|cycle):.+)$/;
  for (const [slug, stages] of Object.entries(KEYS)) {
    assert.notEqual(PAGER[slug], false, `${slug}: a piece with no pager has no keys to give`);
    for (const st of stages) {
      assert.ok(st.stage && st.label, `${slug}: a stage needs a selector and a line`);
      assert.ok(st.lr || st.left || st.right || st.enter, `${slug} ${st.stage}: a stage gives at least one key`);
      assert.ok(!(st.lr && (st.left || st.right)), `${slug} ${st.stage}: lr or left/right, never both`);
      if (st.lr) assert.match(st.lr, /^(event|(step|cycle):.+)$/, `${slug} ${st.stage}`);
      for (const k of [st.left, st.right, st.enter]) if (k) assert.match(k, /^(event|click:.+)$/, `${slug} ${st.stage}`);
      for (const k of [st.lr, st.left, st.right, st.enter]) if (k) assert.match(k, action);
      assert.ok(st.label.length <= 60, `${slug} ${st.stage}: the line fits beside the keycaps`);
    }
    const html = scrollKit(slug).html;
    assert.match(html, /data-iw-stages="\[/, `${slug}: the stages ride on the pager`);
    const m = html.match(/data-iw-stages="([^"]*)"/);
    assert.deepEqual(JSON.parse(m![1].replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&amp;/g, '&')), JSON.parse(JSON.stringify(stages)));
  }
  assert.doesNotMatch(scrollKit('true-amazons', true).html, /data-iw-stages/, 'a page that is not the piece takes none of its stages');
});
