/**
 * Every profile of Michael Wilhelm's elsewhere on the web, in one list.
 * This file is the only place a profile address is written down.
 *
 * TO ADD A PROFILE
 *   1. Find its line below and delete the two slashes (//) at the start.
 *   2. Paste the profile's address between the quotes after url:
 *   3. Change live: false to live: true.
 *   4. Redeploy (merge to main; the deploy runs on its own).
 *
 * That is all. The Person schema's sameAs list and the <link rel="me">
 * tags in every page head update by themselves, and so does /doors: a
 * live profile with showOnDoors: true gets its bronze round there, in the
 * order of this list, with rel="me" on the link.
 *
 * The other fields, all optional:
 *   handle   the small line under the platform name on /doors
 *            (default: Michael Wilhelm).
 *   id       the round's key on /doors (default: the platform name in
 *            lowercase). Only set it when one platform appears twice.
 *   company  for a company's account, not yours (BackGold's Facebook
 *            page). It goes in that company's sameAs instead of yours and
 *            gets no rel="me": Google should never read a company page as
 *            a person.
 *
 * A live profile with no address stops the build with a message saying
 * which one, so a half-filled line cannot reach the site.
 *
 * Seeded on 2026-12-16 from the profile links already on the site: the
 * seals on /doors (src/config/doors.ts). The footer links only the three
 * company sites, which are Organization nodes in src/lib/schema.ts, not
 * profiles.
 */

/** The companies a profile can belong to (src/lib/schema.ts ORGS). */
export type CompanyKey = 'backgold' | 'alm' | 'scrollbrief';

export type Profile = {
  platform: string;
  url: string;
  live: boolean;
  showOnDoors: boolean;
  handle?: string;
  id?: string;
  company?: CompanyKey;
};

export const profiles: Profile[] = [
  /* ---- Live: already linked from /doors ---- */
  { platform: 'TikTok', url: 'https://www.tiktok.com/@iamwilhelm.scrollies', live: true, showOnDoors: true, handle: '@iamwilhelm.scrollies' },
  { platform: 'Instagram', url: 'https://www.instagram.com/esoteric.wyrdo/', live: true, showOnDoors: true, handle: '@esoteric.wyrdo' },
  {
    platform: 'Instagram',
    url: 'https://www.instagram.com/websites.by.wilhelm/',
    live: true,
    showOnDoors: true,
    handle: '@websites.by.wilhelm',
    id: 'instagram-studio',
  },
  { platform: 'Facebook', url: 'https://www.facebook.com/backgoldcom', live: true, showOnDoors: true, handle: 'BackGold', company: 'backgold' },

  /* ---- Waiting on you: claim the profile, then follow the four steps above ---- */
  // { platform: 'LinkedIn', url: '', live: false, showOnDoors: true },
  // { platform: 'YouTube', url: '', live: false, showOnDoors: true },
  // { platform: 'The Org', url: '', live: false, showOnDoors: false },
  // { platform: 'Crunchbase', url: '', live: false, showOnDoors: false },
  // { platform: 'Muck Rack', url: '', live: false, showOnDoors: false },
  // { platform: 'about.me', url: '', live: false, showOnDoors: false },
  // { platform: 'Behance', url: '', live: false, showOnDoors: false },
  // { platform: 'Vocal', url: '', live: false, showOnDoors: false },
  // { platform: 'Sessionize', url: '', live: false, showOnDoors: false },
  // { platform: 'Product Hunt', url: '', live: false, showOnDoors: false },
  // { platform: 'Issuu', url: '', live: false, showOnDoors: false },
  // { platform: 'EverybodyWiki', url: '', live: false, showOnDoors: false },
  // { platform: 'Wikitia', url: '', live: false, showOnDoors: false },
  // { platform: 'Google Sites', url: '', live: false, showOnDoors: false },
  // { platform: 'Webflow', url: '', live: false, showOnDoors: false },
  /* A company page (BackGold on LinkedIn or Crunchbase, say) is its own
     line with company: 'backgold', like the Facebook page above. */
];

/* A live profile must have a real address; anything else stops the build. */
for (const p of profiles) {
  if (p.live && !/^https:\/\/[^\s]+\.[^\s]+/.test(p.url)) {
    throw new Error(`src/data/profiles.ts: ${p.platform} is live but its url is not an https:// address. Paste the address, or set live: false.`);
  }
}
const seen = new Set<string>();
for (const p of profiles.filter((x) => x.live)) {
  if (seen.has(p.url)) throw new Error(`src/data/profiles.ts: ${p.url} is listed twice.`);
  seen.add(p.url);
}

/** Live profiles that are you, not a company: the Person's sameAs and every rel="me". */
export const personProfiles = profiles.filter((p) => p.live && !p.company);

/** Live profiles that belong to one of the companies: that Organization's sameAs. */
export const companyProfiles = (key: CompanyKey) => profiles.filter((p) => p.live && p.company === key);
