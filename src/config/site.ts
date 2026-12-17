/**
 * Site-wide constants for the museum (public) side of iamwilhelm.com.
 * The archived esoteric homepage at /atelier keeps its own Base layout and
 * does not read from here.
 */
export const SITE_URL = 'https://iamwilhelm.com';
export const SITE_NAME = 'Michael Wilhelm';

/**
 * Before and Behind, the Janus essay (In the Original, No. 5). The Janus
 * mark links here wherever it stands on a page: the site footer, the foot
 * of every scroll page, and the Threshold's bar (JanusMark's `link`).
 */
export const JANUS_ESSAY = '/gallery/before-and-behind/';
export const JANUS_ESSAY_TITLE = 'Before and Behind';

/** The homepage <title>: the name first, then what he is known for. At most 60 characters, so Google shows all of it. */
export const HOME_TITLE = 'Michael Wilhelm · Scrollyteller, Founder of BackGold';
/** The homepage's share-card title (og:title), and the <title> of any museum page that names none. */
export const DEFAULT_TITLE = 'Michael Wilhelm · Please touch the exhibits.';
/** The homepage description (and the feeds'): the name and the Foyer's roles in the first sentence. */
export const DEFAULT_DESCRIPTION =
  'Michael Wilhelm: scrollyteller, CEO and co-founder of BackGold, co-founder of Advancing Liberty Media, and founder of Scrollbrief. A small museum of his work and writing.';

export const BACKGOLD_URL = 'https://backgold.com';
export const ALM_URL = 'https://advancinglibertymedia.com';
export const MANIFESTO_URL = 'https://libertariantoolsuite.com/the-manifesto';

/** Published in the manifesto's closing section (libertariantoolsuite MANIFESTO.md). */
export const CONTACT_EMAIL = 'wilhelm@backgold.com';

/** Scrollbrief, the litigation-support studio (Room V, /scrollbrief/). */
export const SCROLLBRIEF_URL = 'https://scrollbrief.com';
/** The Scrollbrief intake: a BackGold form, "Bring one case." */
export const SCROLLBRIEF_INTAKE_URL =
  'https://api.backgold.com/f/834246565e3527a7e2aea230d4402fd7/FormBlock-67ecbfa84894da4f1210140c8c2cc9b8';

/** The scrolly commissions intake: a BackGold form ("Commission a scrolly."), embedded in the close of /services (IV.06). */
export const SCROLLY_INTAKE_URL =
  'https://api.backgold.com/f/f1e50bdd8eb2946c3154baf7db4e7f0d/FormBlock-c191f6d61f9800ef56127b0730e706b0';

/** The BackGold scheduler: a web design consultation with Michael. */
export const SCHEDULER_URL = 'https://app.backgold.com/book/backgold/web-design-consultation';
export const SCHEDULER_IS_PLACEHOLDER = false;

/**
 * PLACEHOLDER(owner): the BackGold embeddable newsletter form.
 * Paste the embed snippet from BackGold (JS drop-in or iframe) into
 * NEWSLETTER_EMBED_HTML and it renders verbatim inside the colophon, in place
 * of the stand-in form. Until then the stand-in form renders in the museum
 * style and tells visitors that sign-up opens soon.
 */
export const NEWSLETTER_EMBED_HTML = '';

/**
 * Primary navigation: pages only. Every item goes to a route of its own,
 * from every page. The homepage's rooms (the Treasury, the Archive, the
 * Reading Room, the colophon) are reached by walking the page or through
 * the Threshold's doors, so nothing here is a jump down the page you are
 * already on. `id` is the key a page passes as `current`.
 */
export const NAV = [
  { label: 'Gallery', id: 'gallery', page: '/gallery/' },
  { label: 'Writings', id: 'writings', page: '/writings/' },
  { label: 'Futurist', id: 'futurist', page: '/writings/futurist/' },
  { label: 'Horoskopos', id: 'horoskopos', page: '/gallery/horoskopos/' },
  { label: 'Scrollbrief', id: 'scrollbrief', page: '/scrollbrief/' },
  { label: 'Commissions', id: 'services', page: '/services/' },
  { label: 'Earl', id: 'earl', page: '/earl/' },
] as const;

/**
 * The homepage's night mode: the name on its switch in the Foyer. A working
 * title; change it here and nowhere else.
 */
export const MYSTERIES_LABEL = 'The Mysteries';

/** The site feeds, linked from every page head and listed in the footer. */
export const FEEDS = [
  { href: '/rss.xml', type: 'application/rss+xml', title: `${SITE_NAME} · RSS` },
  { href: '/atom.xml', type: 'application/atom+xml', title: `${SITE_NAME} · Atom` },
] as const;
