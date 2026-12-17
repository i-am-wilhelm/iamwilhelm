/**
 * The site's one person, as Google should read him: Michael Wilhelm, the
 * founder of BackGold who also builds the scrollies. Every page head
 * carries the same entity graph (the Person, the three companies he
 * founded, and the WebSite), so whichever page Google lands on, it meets
 * the same @id with the same facts.
 *
 *   Person         https://iamwilhelm.com/#person
 *   Organization   https://backgold.com/#organization            founder → Person
 *                  https://advancinglibertymedia.com/#organization founder → Person
 *                  https://scrollbrief.com/#organization          founder → Person
 *   WebSite        https://iamwilhelm.com/#website               publisher → Person
 *
 * The Person's sameAs, and every <link rel="me"> in the head, come from
 * src/data/profiles.ts: add a profile there and both follow. A company's
 * own account (company: 'backgold') joins that Organization's sameAs
 * instead.
 *
 * Who uses it: the three layouts (Museum, Poem, Base), the two mounters
 * that write a scrolly's head as a string (src/lib/seen.ts and
 * src/lib/futurist.ts), and /earl/. A page's own nodes (its Article, its
 * ProfilePage, its breadcrumbs) join the same @graph through `graph()`.
 *
 * Runs at build time only (the portrait check reads the disk).
 */
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { ALM_URL, BACKGOLD_URL, SCROLLBRIEF_URL, SITE_NAME, SITE_URL } from '../config/site';
import { companyProfiles, personProfiles, type CompanyKey } from '../data/profiles';

export type JsonLdNode = Record<string, unknown>;

export const PERSON_ID = `${SITE_URL}/#person`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

/** The companies, in the order the Foyer names them. */
export const ORGS: Record<CompanyKey, { name: string; url: string }> = {
  backgold: { name: 'BackGold', url: BACKGOLD_URL },
  alm: { name: 'Advancing Liberty Media', url: ALM_URL },
  scrollbrief: { name: 'Scrollbrief', url: SCROLLBRIEF_URL },
};
export const orgId = (key: CompanyKey) => `${ORGS[key].url}/#organization`;

/** The About page portrait (src/pages/about.astro); left out if the file ever goes. */
const PORTRAIT = '/assets/about-portrait.webp';
const portrait = existsSync(resolve(process.cwd(), 'public', PORTRAIT.slice(1))) ? `${SITE_URL}${PORTRAIT}` : undefined;

/** The Foyer's two lines (rooms/Foyer.astro), as one plain sentence. */
const DESCRIPTION =
  'Michael Wilhelm is a scrollyteller, classicist and futurist: CEO and co-founder of BackGold, co-founder of Advancing Liberty Media, and founder of Scrollbrief.';

const ref = (id: string) => ({ '@id': id });
const sameAs = (urls: string[]) => (urls.length ? { sameAs: urls } : {});

export function personNode(): JsonLdNode {
  return {
    '@type': 'Person',
    '@id': PERSON_ID,
    name: 'Michael Wilhelm',
    alternateName: 'Mike Wilhelm',
    url: `${SITE_URL}/`,
    ...(portrait && { image: portrait }),
    jobTitle: 'CEO & Co-Founder, BackGold',
    description: DESCRIPTION,
    knowsAbout: ['scrollytelling', 'web design', 'political campaign websites', 'classical Greek myth', 'fintech', 'liberty movement'],
    worksFor: ref(orgId('backgold')),
    ...sameAs(personProfiles.map((p) => p.url)),
  };
}

export function orgNodes(): JsonLdNode[] {
  return (Object.keys(ORGS) as CompanyKey[]).map((key) => ({
    '@type': 'Organization',
    '@id': orgId(key),
    name: ORGS[key].name,
    url: ORGS[key].url,
    founder: ref(PERSON_ID),
    ...sameAs(companyProfiles(key).map((p) => p.url)),
  }));
}

export function websiteNode(): JsonLdNode {
  return {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    url: `${SITE_URL}/`,
    name: SITE_NAME,
    publisher: ref(PERSON_ID),
    inLanguage: 'en',
  };
}

/** The nodes every page carries. */
export function entityGraph(): JsonLdNode[] {
  return [personNode(), ...orgNodes(), websiteNode()];
}

/**
 * Throws on a null, undefined or empty value anywhere in a node, so a
 * missing fact stops the build instead of shipping as `null` (JSON.stringify
 * would drop an undefined silently and print a null).
 */
function assertFilled(value: unknown, path: string): void {
  if (value === null || value === undefined || value === '') throw new Error(`schema: ${path} is empty.`);
  if (Array.isArray(value)) value.forEach((v, i) => assertFilled(v, `${path}[${i}]`));
  else if (typeof value === 'object') for (const [k, v] of Object.entries(value)) assertFilled(v, `${path}.${k}`);
}

/** One @graph: the entity nodes first, then the page's own. Page nodes drop their own @context. */
export function graph(...pageNodes: JsonLdNode[]): JsonLdNode {
  const nodes = [...entityGraph(), ...pageNodes.map(({ '@context': _, ...n }) => n)];
  nodes.forEach((n, i) => assertFilled(n, `@graph[${i}] (${String(n['@type'])})`));
  return { '@context': 'https://schema.org', '@graph': nodes };
}

/** The JSON-LD as a <script> element, for a head written as a string. `<` is escaped so no text can close the tag. */
export function jsonLdScript(data: JsonLdNode): string {
  return `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
}

/** Every live profile that is you, as rel="me" links. */
export const relMeUrls = personProfiles.map((p) => p.url);
export function relMeHtml(): string {
  return relMeUrls.map((u) => `<link rel="me" href="${u.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}">`).join('\n');
}

/**
 * A scrolly's <title>, with the name where Google shows it. Google cuts a
 * title at about 60 characters, so the name has to land inside them:
 *
 *   1. "<title> · <series> · Michael Wilhelm", when it fits;
 *   2. else "<title> · Michael Wilhelm" (the series stays in the
 *      breadcrumbs and the Article's isPartOf);
 *   3. else undefined: the caller keeps the title it had.
 *
 * Only the <title> element takes this: og:title and twitter:title keep the
 * full form, since share cards are not cut the same way.
 */
export const TITLE_MAX = 60;
export function scrollyTitle(title: string, series: string): string | undefined {
  return [`${title} · ${series} · ${SITE_NAME}`, `${title} · ${SITE_NAME}`].find((t) => t.length <= TITLE_MAX);
}
