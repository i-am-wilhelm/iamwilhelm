/**
 * Everyone, Searchable: puts every drawing on the page.
 *
 * The page's inline script still owns the steps (it sets `at-N` on each
 * scene as its cards pass), the contents bar and the flood. This builds the
 * drawings into the exhibits and reads the scroll for the moves that follow
 * the thumb. The drawings are SVG and their steps are CSS, so under reduced
 * motion each one simply stands in its finished state.
 */
import { mountDefs } from './ink';
import { hero } from './hero';
import { thing } from './search';
import { net, NET_BOX } from './net';
import { curtain, stage } from './time';
import { stair, STAIR } from './stair';
import { phrase, reach } from '../kit';
import { genie } from './genie';
import { archive, fileCover, fileOver, fileUnder } from './file';
import { quad } from './quad';
import { dropStones, stones } from './stones';
import { panopticon } from './panopticon';
import { vessel } from './vessel';
import { mountFlood } from './flood';
import { mountCrowd } from './crowd';

const $ = (sel: string) => document.querySelector(sel) as HTMLElement | null;
const put = (id: string, html: string) => { const e = document.getElementById(id); if (e) e.innerHTML = html; return e; };

function start() {
  mountDefs();
  const hf = put('ix-hero', hero());
  /* on a phone the hero plate shows the pulled drawer close up */
  const phone = matchMedia('(max-width:899px)');
  const crop = () => hf?.querySelector('svg')?.setAttribute('viewBox', phone.matches ? '300 290 520 450' : '0 0 1000 900');
  crop(); phone.addEventListener('change', crop);
  document.querySelectorAll('.es .ex-search .results li').forEach((li, i) => li.insertAdjacentHTML('afterbegin', thing(i)));
  const nt = put('net', net());
  nt?.setAttribute('viewBox', NET_BOX); nt?.classList.add('ix');
  const time = $('.es .ex-time');
  if (time) {
    time.insertAdjacentHTML('afterbegin', `<div class="ix-stage">${stage()}</div>`);
    time.querySelector('.curtain')?.insertAdjacentHTML('afterbegin', curtain());
  }
  /* the searcher goes down a tread at a time as the second card and its bumper pass */
  put('ix-stair', stair());
  const walker = $('.es .ex-stairs .walker') as unknown as SVGGElement | null;
  const stairScene = $('.es [data-scene="stairs"]');
  const curious = phrase(stairScene, 'The descent proceeds');
  let stairP = 0, tread = -1;
  const descend = () => {
    if (!walker) return;
    const f = 1 + 4 * reach(curious, 0.95, 0.5) + 1.2 * stairP;
    const k = Math.max(1, Math.min(6, Math.floor(f + 0.001)));
    if (k === tread) return;
    tread = k;
    walker.style.transform = `translate(${STAIR.run * (k - 1)}px,${STAIR.rise * (k - 1)}px)`;
    walker.classList.toggle('odd', k % 2 === 0);
  };
  /* the Panopticon looks one way until the sixth move is read, then both */
  const pan = put('ix-pan', panopticon());
  const both = phrase($('.es .moves'), 'Build the mirror both ways');
  const mirror = () => pan?.classList.toggle('both', (phone.matches ? reach(pan, 0.5, 0.3) : reach(both, 0.62, 0.5)) > 0.5);
  let asked = false;
  const onScroll = () => { if (asked) return; asked = true; requestAnimationFrame(() => { asked = false; descend(); mirror(); }); };
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll);
  descend(); mirror();
  put('ix-genie', genie());
  put('ix-archive', archive());
  const folder = $('.es .ex-file .folder');
  if (folder) {
    folder.insertAdjacentHTML('afterbegin', fileUnder());
    folder.querySelector('.sheet')?.insertAdjacentHTML('afterend', fileOver());
    folder.querySelector('.cover')?.insertAdjacentHTML('afterbegin', fileCover());
  }
  put('ix-quad', quad());
  put('ix-vessel', vessel());
  const flood = mountFlood(document.getElementById('coda'), $('.es [data-scene="vessel"]'));
  /* the crowd in the dither stands over the water and behind the page */
  mountCrowd();
  /* the pebbles are composed again for a phone, so the hand sits above the card */
  let st = put('ix-stones', stones(phone.matches)), stoneP = 0;
  dropStones(st, 0);
  phone.addEventListener('change', () => { st = put('ix-stones', stones(phone.matches)); dropStones(st, stoneP); });
  /* the moves that follow the thumb: each bumper hands its progress to the exhibit it belongs to */
  document.addEventListener('iw:bumper', (e) => {
    const { name, p } = (e as CustomEvent).detail as { name: string; p: number };
    if (name === 'curtain') time?.style.setProperty('--k', p.toFixed(3));
    if (name === 'stair') { stairP = p; descend(); }
    if (name === 'stones') { stoneP = p; dropStones(st, p); }
    if (name === 'flood') flood.bump(p);
  });
  document.documentElement.classList.add('ix-on');
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
