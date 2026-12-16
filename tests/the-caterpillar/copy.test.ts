/**
 * The Caterpillar Builds Its Own Unbecoming: the cards are the approved copy,
 * word for word. These read the two source files on their own terms and
 * check the built cards against them, so a change to the reader that drops,
 * doubles or rewords a line fails here.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { BUMPERS, CATERPILLAR_SOURCES, STOPS, caterpillarSections, keepLastTwo, type CbuBumper, type CbuStop } from '../../src/lib/caterpillar.ts';

const DIR = resolve(process.cwd(), '_incoming/handoff-2026-12-15-caterpillar');
const read = (name: string) => readFileSync(resolve(DIR, name), 'utf8');

/** Markup to plain words: tags out, entities decoded, quotes and spaces made plain. */
function plain(html: string): string {
  return html
    .replace(/<\/?(?:span|b|i|em|strong|a)\b[^>]*>/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;| /g, ' ')
    .replace(/&ldquo;|&rdquo;|[“”]/g, '"')
    .replace(/&lsquo;|&rsquo;|[‘’]/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/&middot;/g, '·')
    .replace(/&mdash;/g, '—')
    .replace(/&#(\d+);/g, (_m, n) => String.fromCodePoint(Number(n)))
    .replace(/\s+/g, ' ')
    .trim();
}

const sections = caterpillarSections();
const stops = (scene: string) => sections.find((s) => s.scene === scene)!.items.filter((i): i is CbuStop => i.kind === 'stop');
const builtText = sections.flatMap((s) => s.items.filter((i): i is CbuStop => i.kind === 'stop').map((i) => plain(i.html)));
const builtAll = builtText.join(' \n ');

test('both sources are the approved files', () => {
  for (const [name, sha] of Object.entries(CATERPILLAR_SOURCES)) {
    assert.equal(createHash('sha256').update(readFileSync(resolve(DIR, name))).digest('hex'), sha, name);
  }
});

test('every paragraph of Acts III and IV is on the page once, word for word', () => {
  const md = read('copy-acts-3-4.md');
  const body = md.slice(md.indexOf('\n## Act III · '), md.indexOf('\n## Fact check'));
  const paras: string[] = [];
  let cur: string[] = [];
  const flush = () => { if (cur.length) paras.push(cur.join(' ')); cur = []; };
  for (const line of body.split('\n')) {
    if (/^#{2,3} /.test(line) || !line.trim()) { flush(); continue; }
    const num = line.match(/^\d+\. (.+)$/);
    if (num) { flush(); cur.push(num[1].trim()); continue; }
    cur.push(line.trim());
  }
  flush();
  /* 65 cards, most of them two or three paragraphs */
  assert.ok(paras.length >= 130, `only ${paras.length} paragraphs read`);
  for (const p of paras) {
    const want = plain(p.replace(/\*\*/g, ''));
    const n = builtAll.split(want).length - 1;
    assert.equal(n, 1, `${n} times: ${want.slice(0, 80)}`);
  }
});

test('every card of Acts I and II is the review page\'s own text', () => {
  const html = read('acts-1-2-reference.html');
  const main = plain(html.slice(html.indexOf('<main>'), html.indexOf('</main>')));
  for (const scene of ['hero', 'act1', 'gray', 'ought', 'skin', 'act2', 'wall', 'signal', 'question']) {
    for (const st of stops(scene)) {
      const t = plain(st.html);
      /* The hero's cue is the one line the spec rewords ("scroll"). */
      const check = scene === 'hero' ? t.replace(/ scroll$/, '') : t;
      assert.ok(main.includes(check), `${scene}: ${check.slice(0, 80)}`);
    }
  }
  /* The review chrome is gone. */
  assert.ok(!builtAll.includes('Acts I and II of four'));
  assert.ok(!builtAll.includes('Next: The Unbecoming'));
});

test('quotation marks are curly in every card, and paired', () => {
  for (const s of sections) for (const st of s.items) {
    if (st.kind !== 'stop') continue;
    const text = st.html.replace(/<[^>]+>/g, '');
    assert.ok(!text.includes('"'), `${s.scene}: a straight double quote`);
    const open = (text.match(/&ldquo;|“/g) || []).length, close = (text.match(/&rdquo;|”/g) || []).length;
    assert.equal(open, close, `${s.scene}: ${open} opening and ${close} closing quotes`);
  }
});

test('no paragraph or heading can end on a word alone', () => {
  for (const s of sections) for (const st of s.items) {
    if (st.kind !== 'stop') continue;
    for (const m of st.html.matchAll(/<(p|h2|h3)\b[^>]*>([\s\S]*?)<\/\1>/g)) {
      const words = plain(m[2]).split(' ');
      if (words.length < 2) continue;
      const tail = m[2].replace(/<[^>]+>/g, '').trimEnd();
      const lastGap = Math.max(tail.lastIndexOf(' '), tail.lastIndexOf('\n'));
      const lastNb = Math.max(tail.lastIndexOf('&nbsp;'), tail.lastIndexOf(' '));
      assert.ok(lastNb > lastGap, `${s.scene}: …${plain(m[2]).slice(-40)}`);
    }
  }
});

test('the cards per movement are the spec\'s for Acts III and IV, and the review page\'s for I and II', () => {
  for (const [scene, n] of Object.entries(STOPS)) assert.equal(stops(scene).length - 1, n, scene);
  const reviewPage = { gray: 5, ought: 5, skin: 6, wall: 18, signal: 5, question: 7 };
  for (const [scene, n] of Object.entries(reviewPage)) assert.equal(stops(scene).length - 1, n, scene);
});

test('the ten bumpers sit where the map puts them, at its heights', () => {
  const want = [
    'wall-2 120vh 100vh', 'wall-13 120vh 100vh', 'wall-17 120vh 100vh', 'signal-2 120vh 100vh',
    'spin-6 140vh 120vh', 'broth-1 120vh 100vh', 'broth-4 140vh 120vh', 'discs-8 120vh 100vh',
    'emergence-4 120vh 100vh', 'emergence-15 160vh 140vh',
  ];
  const got = sections.flatMap((s) => s.items.filter((i): i is CbuBumper => i.kind === 'bumper').map((b) => `${b.name} ${b.desk} ${b.phone}`));
  assert.deepEqual(got, want);
  assert.equal(Object.values(BUMPERS).flat().length, 10);
  /* Each sits right after the stop it names. */
  for (const s of sections) {
    let n = -1;
    for (const it of s.items) {
      if (it.kind === 'stop') n++;
      else assert.equal(it.name, `${s.scene}-${n}`);
    }
  }
});

test('the canvas reads its words from the copy', () => {
  const words = (scene: string, n: number, key: string) => [...stops(scene)[n].html.matchAll(new RegExp(`data-cbu-word="${key}">([^<]+)<`, 'g'))].map((m) => plain(m[1]));
  assert.equal(words('broth', 3, 'broth').length, 3);
  assert.equal(words('memory', 8, 'worthy').length, 1);
  assert.deepEqual(words('emergence', 9, 'lamp').length, 4);
});

test('the last two words are joined with a no-break space', () => {
  assert.equal(keepLastTwo('the child holds the only key.'), 'the child holds the only&nbsp;key.');
  assert.equal(keepLastTwo('Gold.'), 'Gold.');
});
