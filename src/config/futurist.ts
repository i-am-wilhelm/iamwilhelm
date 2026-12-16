/**
 * The pages mounted exactly as their approved source files by
 * src/lib/futurist.ts. Filed in _incoming/futurist-essays/: Face Forward,
 * The Receipts and Free Won't (Futurist No. 3, 4 and 5), and Depth Chart,
 * Quantum Banking and Nine Locks (Money No. 1, 4 and 5; Money No. 2 and 3,
 * Fall Line and Off Soundings, are mounted by src/lib/seen.ts). Filed in
 * _incoming/mythmaking/, where they arrived: The So-Called Count and Cannot
 * Be Uninstalled (Living Legends No. 1 and 2, filed as Mythmaking No. 3 and
 * 4). Each page's series label is printed from its gallery entry, so a move
 * between series changes no file here.
 *
 * `sha256` is the approved file's hash: the build stops if the file on
 * record is not the file that was approved. `night` is the page's own
 * background, for the browser's theme colour. `preload` names the font
 * files the opening frame is set in. `dir` names the folder under _incoming/
 * when the file is filed somewhere other than futurist-essays/: The
 * So-Called Count arrived as one whole document like these, so the same
 * function mounts it from _incoming/mythmaking/.
 */
export const FUTURIST_SOURCES = {
  'face-forward': {
    sha256: 'a180131b3323edd873f22805fc4dd67844db5fe612a8364bc41199d832233069',
    night: '#070b16',
    preload: ['/fonts/big-shoulders-display-latin-wght-normal.woff2', '/fonts/public-sans-latin-wght-normal.woff2'],
  },
  'the-receipts': {
    sha256: 'a51be4be6b8d801e4e397c023c684f50c104c1cb55a9345e2172f6cf074e5899',
    night: '#22262b',
    preload: ['/fonts/doto-latin-wght-normal.woff2', '/fonts/ibm-plex-mono-latin-400-normal.woff2'],
  },
  'depth-chart': {
    sha256: '7b0d2bd8c2e9611cb020980130e177d2fa3236af82b5b0bcb785a633b6e6dddd',
    night: '#0e1419',
    preload: ['/fonts/barlow-condensed-latin-800-normal.woff2', '/fonts/public-sans-latin-wght-normal.woff2'],
  },
  'quantum-banking': {
    sha256: '8c5bdb978bd96a258261cee2465e690622b9eb0b9808c2a4ce00673e03afeebe',
    night: '#0c1814',
    preload: ['/fonts/barlow-condensed-latin-800-normal.woff2', '/fonts/public-sans-latin-wght-normal.woff2'],
  },
  'free-wont': {
    sha256: '501aa9169d4266e3dc249b8f13c1572b5800a25f4d1141bd879e497cf3187696',
    night: '#0a0c11',
    preload: ['/fonts/alegreya-latin-wght-normal.woff2', '/fonts/alegreya-latin-wght-italic.woff2'],
  },
  'nine-locks': {
    sha256: '452fc3792b132639cd12bf91131ab0a1b5ea16b95fba5f2e4ff3eb38a473bac2',
    night: '#04050b',
    preload: ['/fonts/oxanium-latin-wght-normal.woff2', '/fonts/exo-2-latin-wght-normal.woff2'],
  },
  'the-so-called-count': {
    dir: 'mythmaking',
    sha256: '45aa1ede1d63b9c6d02d7f34fca3e3734ab49e3123a34cf16983fcc7173d8123',
    night: '#0b0908',
    preload: ['/fonts/bodoni-moda-sturdy-latin-wght-normal.woff2', '/fonts/pinyon-script-latin-400-normal.woff2', '/fonts/martian-mono-latin-wght-normal.woff2'],
  },
  'cannot-be-uninstalled': {
    dir: 'mythmaking',
    sha256: '010f7f2e3a910ca98a1e8f8318fad9b3539e07eaef221828361d6e0788b00e24',
    night: '#0d0c0b',
    preload: ['/fonts/im-fell-english-latin-400-normal.woff2', '/fonts/vt323-latin-400-normal.woff2'],
  },
} as const;

export type FuturistSlug = keyof typeof FUTURIST_SOURCES;
