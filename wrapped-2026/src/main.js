import { CONFIG } from '/w/config.mjs';
import { TL, SITES, MACHINES } from '/w/src/timeline.mjs';
import { SLIDES } from '/w/src/slides.js';
const n = Number(new URLSearchParams(location.search).get('n') || 1);
const foot = document.getElementById('foot');
foot.innerHTML = `<div class="abs foot"><span>${CONFIG.YEAR}, WRAPPED</span><span class="dots">${Array.from({ length: 10 }, (_, i) => `<i class="${i + 1 === n ? 'on' : ''}"></i>`).join('')}</span><span style="letter-spacing:.06em;text-transform:none;font-size:23px">${CONFIG.HANDLE}</span></div>`;
window.__ready = (async () => {
  await document.fonts.load("900 100px 'Archivo'"); await document.fonts.load("800 40px 'Alegreya'"); await document.fonts.load("italic 800 40px 'Alegreya'"); await document.fonts.load("italic 700 40px 'Alegreya'"); await document.fonts.ready;
  const env = { n, cfg: CONFIG, tl: TL[n], SITES, MACHINES, art: document.getElementById('art').getContext('2d'), fx: document.getElementById('fx').getContext('2d'), ui: document.getElementById('ui') };
  const draw = await SLIDES[n](env);
  window.__draw = async (t) => { env.fx.clearRect(0, 0, 1080, 1350); await draw(t); };
  window.__dur = TL[n].dur;
  await window.__draw(0);
  return true;
})();
