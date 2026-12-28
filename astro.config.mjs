import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import twins from './src/integrations/twins';
import search from './src/integrations/search';
import horoskoposEngine from './src/integrations/horoskopos-engine';
import { inSitemap, siteLastmods } from './src/lib/sitemap';

// Static-first build. Interactive layers (WebGL pipeline, orchestra pit,
// easter-egg engine) hydrate as client-side islands from src/scripts.
// A Ghost backend can later replace the local content collections without
// touching the page layer: swap the loaders in src/content.config.ts.
//
// The sitemap lists the public museum only, with the date each piece last
// changed: src/lib/sitemap.ts says what stays out and where the dates come
// from.
const lastmod = siteLastmods();

export default defineConfig({
  site: 'https://iamwilhelm.com',
  output: 'static',
  trailingSlash: 'ignore',
  // A short address for the Threshold ("What brought you here?"), for bios
  // and cards: /welcome lands on the homepage at #welcome, which opens the
  // Threshold's popup.
  redirects: {
    '/welcome': '/#welcome',
  },
  build: {
    // Inline every stylesheet: no render-blocking CSS requests on first paint.
    inlineStylesheets: 'always',
  },
  integrations: [
    twins(),
    /* After twins: the search index reads the filled twins. */
    search(),
    horoskoposEngine(),
    sitemap({
      filter: (page) => inSitemap(new URL(page).pathname),
      serialize: (item) => {
        const changed = lastmod.get(new URL(item.url).pathname);
        return changed ? { ...item, lastmod: changed.toISOString() } : item;
      },
    }),
  ],
});
