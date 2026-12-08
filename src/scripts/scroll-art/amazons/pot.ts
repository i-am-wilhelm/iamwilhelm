/**
 * True Amazons, step IV: what the pot shows. The page's own script runs
 * the recipe; this watches the three buttons and the day counter and keeps
 * where things stand on the svg: which ingredients are in, whether it is
 * working, how much of the watery part has risen, how much it fumes. The
 * svg is no longer shown (scene-pot.ts paints the cauldron from the same
 * buttons and counter); it stays as the record the page's script writes to.
 */
const pot = document.getElementById('pot'), ingr = document.getElementById('ingr');
const days = document.getElementById('days'), serum = document.getElementById('serum');
if (pot && ingr && days && serum) {
  const sync = () => {
    ingr.querySelectorAll<HTMLElement>('button[data-k]').forEach((b) => pot.classList.toggle('has-' + b.dataset.k, b.classList.contains('used')));
    const n = parseInt((days.textContent || '').replace(/\D+/g, ''), 10);
    const d = isFinite(n) && n > 0 ? n : 0;
    pot.classList.toggle('working', d >= 1 && d < 7);
    serum.setAttribute('height', String(Math.max(0, Math.min(25, (d - 2) * 5))));
    pot.style.setProperty('--fume', String(Math.max(0, Math.min(1, (d - 2) / 5))));
  };
  new MutationObserver(sync).observe(ingr, { subtree: true, attributes: true, attributeFilter: ['class'] });
  new MutationObserver(sync).observe(days, { subtree: true, childList: true, characterData: true });
  sync();
}
