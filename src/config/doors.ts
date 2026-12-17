/**
 * The doors: every way out of iamwilhelm.com on one page (/doors/), the
 * page a bio link points at. Janus keeps doors; this is his post.
 *
 * Four wings, each with the muted room hue it borrows from museum.css. A
 * door is one link: a title, one line under it, and where it goes. Order
 * here is the order on the page. To add a door, add an entry; to take one
 * down for a while, set `hidden: true` (hidden doors are never rendered and
 * never checked by `npm run links`).
 *
 * The newest piece on the walls is not listed here: the page reads it from
 * the gallery collection ("Now hanging"), so it changes on its own every
 * time a piece is hung.
 *
 * Left off on purpose: Euphoria Superstore and The Peptide Bench (kept out
 * of the shared cross-site links in November 2026), and anything only the
 * scavenger hunt should find.
 */
import {
  ALM_URL,
  BACKGOLD_URL,
  CONTACT_EMAIL,
  MANIFESTO_URL,
  SCHEDULER_URL,
  SCROLLBRIEF_URL,
} from './site';
import { profiles } from '../data/profiles';

export type Door = {
  /** Stable key: the door's id on the page and its analytics label. */
  id: string;
  title: string;
  /** One line under the title. */
  line: string;
  href: string;
  /** Printed small at the right: the domain, or the route. */
  where?: string;
  /** The gold door: one per page, the first thing a visitor should open. */
  gold?: boolean;
  hidden?: boolean;
};

export type Wing = {
  id: string;
  numeral: string;
  name: string;
  /** A museum.css room hue (a custom property name, without the var()). */
  hue: string;
  doors: Door[];
};

export const WINGS: Wing[] = [
  {
    id: 'company',
    numeral: 'I',
    name: 'The company',
    hue: '--room-i',
    doors: [
      {
        id: 'backgold',
        title: 'BackGold',
        line: 'Bring your movement forward. Giving, CRM, email, text, sites and turf in one login.',
        href: BACKGOLD_URL,
        where: 'backgold.com',
        gold: true,
      },
      {
        id: 'run-the-whole-thing',
        title: 'Run the whole thing',
        line: 'Every BackGold capability, told as one scroll. Sign once and follow your record through.',
        href: '/gallery/backgold-scrolly/',
        where: 'Gallery',
      },
      {
        id: 'manifesto',
        title: 'The Great Libertarian Data Loss',
        line: 'The manifesto behind BackGold. It reads like a game: the page decays, then resolves as you turn it.',
        href: MANIFESTO_URL,
        where: 'libertariantoolsuite.com',
      },
    ],
  },
  {
    id: 'studio',
    numeral: 'II',
    name: 'The studio',
    hue: '--room-iii',
    doors: [
      {
        id: 'commission',
        title: 'Commission a scrolly',
        line: 'A long piece told as a page where the design is part of the plot. From $1,400.',
        href: '/services/',
        where: 'Commissions',
      },
      {
        id: 'websites',
        title: 'Websites by Wilhelm',
        line: 'Sites for campaigns, causes and businesses, on a platform that outlasts the election.',
        href: `${ALM_URL}/web-design`,
        where: 'advancinglibertymedia.com',
      },
      {
        id: 'scrollbrief',
        title: 'Scrollbrief',
        line: 'Interactive case stories for trial lawyers. Every factual line opens its source in the record.',
        href: SCROLLBRIEF_URL,
        where: 'scrollbrief.com',
      },
      {
        id: 'book',
        title: 'Book a consultation',
        line: 'A web design consultation, straight onto my calendar.',
        href: SCHEDULER_URL,
        where: 'BackGold scheduler',
      },
    ],
  },
  {
    id: 'gallery',
    numeral: 'III',
    name: 'The gallery',
    hue: '--room-iv',
    doors: [
      {
        id: 'gallery',
        title: 'The Gallery',
        /* {count} is filled from the gallery collection at build time. */
        line: '{count} works on the walls: visualized essays, poems and machines.',
        href: '/gallery/',
        where: 'Gallery',
      },
      {
        id: 'horoskopos',
        title: 'Horoskopos',
        line: 'Cast a chart. The gods read it to you, each in their own voice.',
        href: '/gallery/horoskopos/',
        where: 'Machines',
      },
      {
        id: 'writings',
        title: 'The reading room',
        line: 'Every series, every poem and essay, in order.',
        href: '/writings/',
        where: 'Writings',
      },
      {
        id: 'what-is-a-scrolly',
        title: 'What is a scrolly?',
        line: 'The form, defined. Start here if the word is new to you.',
        href: '/what-is-a-scrolly/',
        where: 'Method',
      },
      {
        id: 'about',
        title: 'About the designer',
        line: 'I build websites that move. Who I am, and how the work gets made.',
        href: '/about/',
        where: 'About',
      },
      {
        id: 'earl',
        title: 'Wilhelm for Earl',
        line: 'A Viking campaign. Take the pledge; the Mead Hall Band plays you out.',
        href: '/earl/',
        where: 'Satire',
      },
    ],
  },
  {
    id: 'elsewhere',
    numeral: 'IV',
    name: 'On the record',
    hue: '--room-v',
    doors: [
      {
        id: 'podcast',
        title: 'Disenfranchised Podcast, Ep. 38',
        line: 'Two hours with Travis Gearhart on BackGold, the movement, and how I got here.',
        href: 'https://www.youtube.com/watch?v=lLwSA5BDDoE',
        where: 'YouTube',
      },
    ],
  },
];

/**
 * The seals: profiles elsewhere, drawn as a row of struck bronze rounds
 * under the wings. `glyph` picks the engraved line drawing (doors.astro);
 * the drawings are generic (a camera, a note, a play mark), never the
 * platforms' own logos. `me` puts rel="me" on the link: the profile is
 * Michael's own, not a company's.
 */
export type Seal = {
  id: string;
  label: string;
  handle: string;
  href: string;
  glyph: 'note' | 'camera' | 'page' | 'play' | 'card' | 'letter';
  me?: boolean;
  hidden?: boolean;
};

/* Which drawing a platform gets; any platform not named here gets the card. */
const GLYPH_FOR: Record<string, Seal['glyph']> = {
  tiktok: 'note',
  instagram: 'camera',
  facebook: 'page',
  linkedin: 'card',
  youtube: 'play',
};
const key = (platform: string) => platform.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/* The profile rounds come from src/data/profiles.ts (every live profile
   marked showOnDoors, in that file's order); the email round closes the row. */
export const SEALS: Seal[] = [
  ...profiles
    .filter((p) => p.live && p.showOnDoors)
    .map((p) => ({
      id: p.id ?? key(p.platform),
      label: p.platform,
      handle: p.handle ?? 'Michael Wilhelm',
      href: p.url,
      glyph: GLYPH_FOR[key(p.platform)] ?? 'card',
      me: !p.company,
    })),
  { id: 'email', label: 'Email', handle: CONTACT_EMAIL, href: `mailto:${CONTACT_EMAIL}`, glyph: 'letter' },
];

/** What a door's `where` reads when none is given: the host, without www. */
export function whereOf(d: Door) {
  if (d.where) return d.where;
  try {
    return new URL(d.href).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

/** Every outbound URL on the page, for the link check. */
export const doorUrls = [
  ...WINGS.flatMap((w) => w.doors).filter((d) => !d.hidden && /^https?:/.test(d.href)).map((d) => d.href),
  ...SEALS.filter((s) => !s.hidden && /^https?:/.test(s.href)).map((s) => s.href),
];
