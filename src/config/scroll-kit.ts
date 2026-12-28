/**
 * The scroll kit's settings, by piece (the slug under /gallery/).
 *
 * Every scroll page gets the pager (src/scroll-kit/pager.js): two buttons
 * in a bottom corner on a touch screen, the Up and Down keys with a short
 * prompt where there is a keyboard. A piece is listed here only when it
 * wants something else:
 *
 *   false               no pager (a machine the reader plays, where the
 *                       arrow keys and the corners belong to the machine)
 *   { side: 'left' }    the pager in the bottom-left corner
 *
 * A page that already keeps a control in the pager's corner needs no entry:
 * the pager stands above it on its own. Use `side` when the whole corner is
 * spoken for.
 */
export interface PagerOptions {
  side?: 'right' | 'left';
}

export const PAGER: Record<string, PagerOptions | false> = {
  /* Machines: instruments, played in place. */
  horoskopos: false,
  'the-pit': false,
  'the-antikythera-machine': false,
  'the-snowflake-machine': false,
  /* Out Loud: a slide to a screen, each cut landing on the beat, with its own bar and keys. */
  'out-loud': false,
};

/**
 * Key stages: where a piece gives the Left, Right and Enter keys to an
 * animation of its own. The stage is the part of the page the animation
 * lives in; while it is in the middle of the screen its line is said once
 * beside the keycaps and its keys are live (src/scroll-kit/pager.js has
 * the actions). An Astro page can write the same thing in its markup
 * (`data-keys`, `data-keys-lr`, ...); a page mounted from a source file is
 * listed here, since its file ships as delivered.
 *
 * Which pieces get stages, and for what, is a call made piece by piece:
 * many have none.
 */
export interface KeyStage {
  /** Selector for the part of the page the keys belong to. */
  stage: string;
  /** True when every match of `stage` is a stage of its own (a run of cards built alike). */
  all?: boolean;
  /** The line said beside the keycaps, e.g. "Left and Right turn the wheel". */
  label: string;
  /** Left and Right together: `step:<selector>`, `cycle:<selector>` or `event`. */
  lr?: string;
  /** One key: `click:<selector>` or `event`. */
  left?: string;
  right?: string;
  enter?: string;
}

/** A slider in a part of the page: Left and Right step it. */
const slide = (stage: string, range: string, does: string): KeyStage => ({ stage, label: `Left and Right ${does}`, lr: `step:${range}` });
/** A row of switches in a part of the page: Left and Right move along it. */
const pick = (stage: string, group: string, does: string): KeyStage => ({ stage, label: `Left and Right ${does}`, lr: `cycle:${group}` });

export const KEYS: Record<string, KeyStage[]> = {
  /* ---- Futurist ---- */
  /* Nine Locks: the one control in the piece, the key roller at the end of the Bitcoin chapter. */
  'nine-locks': [{ stage: '#bitcoin .demo', label: 'Enter rolls a new key', enter: 'click:#roll' }],
  /* ---- Seen: one exhibit a scene, each with its own slider or switches ---- */
  'blake-wrote-it-backwards': [pick('#s4', '#palette button', 'color your own copy')],
  'how-to-throw-a-flame-twenty-miles': [
    slide('#s1', '#dist', 'move the ship'),
    slide('#s2', '#lamp', 'change the lamp'),
    slide('#s3', '#ring', 'add or take rings'),
    slide('#s4', '#high', 'raise or lower the lamp'),
    pick('#s5', '#lights button', 'choose a light'),
  ],
  'living-vanitas': [
    slide('#s1', '#sun', 'move the window light'),
    slide('#s2', '#film', 'age the bubble'),
    slide('#s3', '#clock', 'run the minutes'),
    slide('#s4', '#push', 'push the plate'),
    slide('#s5', '#swap', 'make the swaps'),
  ],
  'nine-hundred-lights': [
    slide('#s1', '#dist', 'move the ship'),
    slide('#s2', '#keep', 'change the keepers'),
    slide('#s3', '#lamp', 'change the lamp'),
    slide('#s4', '#high', 'climb the levels'),
    slide('#s5', '#ring', 'add or take rings'),
    pick('#s6', '#lights button', 'choose the rhythm'),
    slide('#s7', '#cnt', 'count the lights'),
  ],
  'nobody-sees-the-same-sea': [pick('#s2', '#floors button', 'change the floor'), slide('#s5', '#belly', 'turn the belly lights')],
  'redons-turn': [
    slide('#s1', '#press', 'change the pressure'),
    slide('#s2', '#glow', 'change the glow'),
    slide('#s3', '#sat', 'turn the color'),
    slide('#s4', '#petal', 'change the petals'),
    slide('#s5', '#black', 'change the black'),
  ],
  'the-mask-is-the-method': [
    slide('#s1', '#morph', 'morph the pear'),
    slide('#s2', '#fits', 'try the faces that fit'),
    slide('#s3', '#swaps', 'make the swaps'),
    pick('#s4', '#grounds button', 'choose a background'),
    slide('#s5', '#code', 'change the code'),
  ],
  'the-sleep-of-reason': [
    slide('#s2', '#dust', 'lay the dust'),
    slide('#s3', '#clock', 'run the minutes in acid'),
    slide('#s4', '#reason', 'raise or lower reason'),
    pick('#s5', '#reads button', 'read sueño as sleep or dream'),
  ],
  'type-is-an-image': [
    slide('#s1', '#pen', 'turn the pen'),
    slide('#s3', '#tIn', 'slide t'),
    pick('#s4', '#modes button', 'fill the squares'),
    { ...slide('#s5', '#lead', 'change the line spacing'), label: 'Left and Right change the line spacing · Enter squints', enter: 'click:#squint' },
  ],
  'why-klimt-went-to-ravenna': [
    slide('#s1', '#cube', 'size the cube'),
    slide('#s2', '#candle', 'tilt the candle'),
    slide('#s3', '#depth', 'change the depth'),
    pick('#s4', '#motifs button', 'fill the cloak'),
    slide('#s5', '#halo', 'size the halo'),
  ],
  'those-who-heard-the-sky': [{ stage: '.step:has(.hear)', all: true, label: 'Enter plays it', enter: 'click:.hear' }],
  /* The Loud Sky: movement 1 has one pair of switches (listen from ahead
     or behind) and movement 7 one play button. Movement 4's steppers and
     "Follow scroll" are of equal weight, and so are the nine tiles of "All
     nine, live", so neither is a stage. The page's own keys (Space or
     Enter held on "Press and hold…") call preventDefault, so the pager
     already leaves them alone. */
  'the-loud-sky': [
    pick('#doppler', '.seg button', 'move the listener'),
    { stage: '#chirp', label: 'Enter plays it at real speed', enter: 'click:#playChirp' },
  ],
  /* The Myrtle and the Vine: Enter where a part has one play control (the
     constellation's seventeen notes, the whole tune). The four coats' tabs
     are of equal weight and keep their own controls, as do the two plucks
     under the krater. */
  'the-myrtle-and-the-vine': [
    { stage: 'header.hero', label: 'Enter plays the constellation', enter: 'click:#heroPlay' },
    { stage: '#coats', label: 'Enter plays the tune', enter: 'click:#tunePlay' },
  ],

  /* ---- Futurist ---- */
  'depth-chart': [slide('#gauge', '#hit', 'size the hit')],
  'quantum-banking': [slide('#dollars', '#hair', 'set the haircut')],
  'fall-line': [{ ...pick('article.step:has(#mode-term)', '.seg button', 'switch the policy'), label: 'Left and Right switch the policy · Enter opens the valve', enter: 'click:#valve' }],
  'off-soundings': [pick('article.step:has(#q-nw)', '.rose-grid button', 'walk the compass')],
  'free-wont': [
    { stage: '#veto-rig', label: 'Enter starts an impulse', enter: 'click:#veto-btn' },
    pick('#view-rig', '.seg button', 'switch the view'),
  ],

  /* ---- In the Original, Through the Lens, the poems ---- */
  'true-amazons': [
    pick('header.hero', '.triad button', 'turn the word'),
    { ...slide('#s3', '#guess', 'set your guess'), label: 'Left and Right set your guess · Enter opens the mounds', enter: 'click:#guessbtn' },
    { stage: '#s7', label: 'Left and Right choose the vein', left: 'click:#vialL', right: 'click:#vialR' },
    slide('#s8', '#hair', 'set the purple'),
  ],
  'the-dual-thing': [
    { stage: '#springs', label: 'Left for Lethe · Right for Mnemosyne', left: 'click:#lethe', right: 'click:#mnemo' },
    { stage: 'section:has(#tablet-btn)', label: 'Enter reads the leaf', enter: 'click:#tablet-btn' },
  ],
  'before-and-behind': [
    slide('figure.fig:has(#settle)', '#settle', 'settle the elements'),
    slide('figure.fig:has(#hinge)', '#hinge', 'turn the hinge'),
    { ...pick('figure.fig:has(#toss)', '[aria-label="Choose a coin"] button', 'change the coin'), label: 'Left and Right change the coin · Enter tosses it', enter: 'click:#toss' },
    pick('figure.fig:has([aria-label="Choose a station"])', '[aria-label="Choose a station"] button', 'walk the stations'),
    pick('figure.fig:has([aria-label="Choose a way of facing time"])', '[aria-label="Choose a way of facing time"] button', 'change who faces time'),
    pick('figure.fig:has([aria-label="Choose what the four hinges hold"])', '[aria-label="Choose what the four hinges hold"] button', 'change what the hinges hold'),
  ],
  'the-god-inside': [
    slide('.step:has(#dist)', '#dist', 'bring them closer'),
    slide('.step:has(#daim)', '#daim', 'move the god'),
    pick('.step:has(.btn.god)', '.btn.god', 'choose a god'),
  ],
  /* The Middle Voice: one stage for the whole essay, and one control on it,
     the gold button in its caption, which acts on the scene in view (pluck,
     tip the scale, change the mask, turn the pyramid, follow a point, flip
     the bits). Every press can be pressed again to undo or redo. */
  'the-middle-voice': [{ stage: 'main.col', label: 'Enter presses the gold button', enter: 'click:#poke' }],
  'where-it-was': [
    { stage: '#m4', label: 'Enter lifts the Latin', enter: 'click:#layerbtn' },
    { stage: '#m5', label: 'Enter strikes the strings', enter: 'click:#strike' },
  ],
  pharmakon: [{ stage: 'header.poem-head', label: 'Left and Right lift the veil · Enter tips a vial', lr: 'step:#veil-ctl', enter: 'click:#vial-ctl' }],
  'the-keeper-and-the-flame': [slide('header.poem-head', '#steer-ctl', 'steer the beam')],

  /* ---- Mythmaking ---- */
  'questions-wearing-teeth': [
    { stage: '#room-1', label: 'Left and Right ask the two questions', left: 'click:.ask.chew', right: 'click:.ask.seek' },
    { stage: '#room-2', label: 'Left and Right ask the two questions', left: 'click:.ask.chew', right: 'click:.ask.seek' },
    { stage: '#room-3', label: 'Left and Right ask the two questions', left: 'click:.ask.chew', right: 'click:.ask.seek' },
  ],
  /* ---- Living Legends ---- */
  /* The So-Called Count: one stage a room where the room has one control
     to lead with. Cannot Be Uninstalled takes none: its switch and board
     button live in the top bar, and its terminal asks for Y or N itself. */
  'the-so-called-count': [
    { stage: '#s1', label: 'Enter asks his name', enter: 'click:#askBtn' },
    slide('#s2', '#yr', 'move the years'),
    slide('#s4', '#steep', 'steep the tea'),
    { stage: '#s5', label: 'Enter tells it again', enter: 'click:#tellBtn' },
  ],
};
