/**
 * The Mysteries, site-wide: night on every museum page.
 *
 * The mode is html[data-mode='mysteries'] (the tokens turn over at the foot
 * of museum.css; the canvases read it for themselves and paint again on the
 * 'iw:mode' event). Who decides, in order:
 *
 *   1. the visitor's own choice, once they have made one: localStorage
 *      'iw:mode', 'mysteries' or 'day', from any switch on any page;
 *   2. until then, their device: prefers-color-scheme, followed live, so a
 *      phone that goes dark at sunset takes the museum with it.
 *
 * Museum.astro's head carries the same rule inline so the right wall paints
 * first. Every [data-mysteries] button on a page is a switch: the nav's,
 * the Foyer's, the doors page's bar. initMode() wires them all once.
 *
 * The scroll pages keep their own palettes and never carry the mode; the
 * choice waits for the visitor in the museum. One exception: The Middle
 * Voice has a light and a dark palette of its own, and reads a choice made
 * here (its data-theme follows 'iw:mode'; src/lib/seen.ts, MV_THEME).
 */
export const MODE_KEY = 'iw:mode';
const NIGHT_WALL = '#0c1016';
const DAY_WALL = '#f4eee2';

const root = document.documentElement;
const dark = typeof matchMedia === 'function' ? matchMedia('(prefers-color-scheme: dark)') : null;

function saved(): string | null {
  try {
    return localStorage.getItem(MODE_KEY);
  } catch {
    return null;
  }
}

/** Night or day, by the rule above. */
export function wantsNight(): boolean {
  const s = saved();
  if (s === 'mysteries') return true;
  if (s === 'day') return false;
  return !!dark?.matches;
}

export const isNight = () => root.dataset.mode === 'mysteries';

function sync() {
  const on = isNight();
  document.querySelectorAll<HTMLButtonElement>('[data-mysteries]').forEach((b) => b.setAttribute('aria-pressed', String(on)));
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', on ? NIGHT_WALL : DAY_WALL);
}

function apply(night: boolean) {
  const was = isNight();
  if (night) root.dataset.mode = 'mysteries';
  else delete root.dataset.mode;
  sync();
  if (was !== night) dispatchEvent(new CustomEvent('iw:mode'));
}

export function initMode() {
  const w = window as Window & { __iwMode?: boolean };
  if (w.__iwMode) return;
  w.__iwMode = true;

  document.querySelectorAll<HTMLButtonElement>('[data-mysteries]').forEach((b) => {
    b.hidden = false;
    b.addEventListener('click', () => {
      const on = !isNight();
      try {
        localStorage.setItem(MODE_KEY, on ? 'mysteries' : 'day');
      } catch {
        /* Nothing to remember with: the choice lasts for this page. */
      }
      apply(on);
    });
  });
  apply(wantsNight());

  /* The device turns (sunset, a settings change): follow it, unless the visitor has chosen. */
  dark?.addEventListener?.('change', () => {
    if (saved() !== 'mysteries' && saved() !== 'day') apply(!!dark.matches);
  });
  /* A switch pressed in another tab. */
  addEventListener('storage', (e) => {
    if (e.key === MODE_KEY) apply(wantsNight());
  });
}
