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
  document.documentElement.classList.add('ix-on');
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
