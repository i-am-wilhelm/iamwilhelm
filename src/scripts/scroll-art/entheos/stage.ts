// @ts-nocheck
/* ==========================================================================
   The stage: one pinned canvas. The scroll is read as a position along the
   beats (one per card, the title first; each bumper, or the gap between
   two cards, is one step), and everything on the stage is a blend of the
   beat before and the beat after: the set, the poses, the words the bodies
   are written in, the god's colour, the panel on its pot.
   Order: set (back) · what moves behind · the panel · the pair, lit by the
   place and the god · what passes between them · the orb · set (front) ·
   what moves in front · the chosen god's light over all.
   ========================================================================== */
import { FIG } from './fig';
import { SETS } from './sets';
import { PANELS } from './panel';
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const TAU = Math.PI * 2, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stage = $('#stage'), cv = $('#sky'), ctx = cv.getContext('2d'), gkEl = $('#gk'), glEl = $('#gl'), hintEl = $('#hint'), barEl = $('#bar');
  const steps = $$('.step');
  const FONT = "'Literata',Georgia,serif", MONO = "'Entheos Mono',ui-monospace,Menlo,Consolas,monospace";
  const COL = { gold: [242, 197, 107], ares: [236, 86, 62], rose: [240, 128, 150], zeus: [150, 186, 255], hera: [88, 206, 182], apollo: [255, 214, 110], wine: [176, 116, 226], silver: [204, 216, 236], ink: [239, 232, 216], grey: [150, 146, 140], pale: [216, 222, 255], white: [255, 255, 255] };
  const GODS = { zeus: { name: 'Zeus', col: COL.zeus, beam: 'glide' }, hera: { name: 'Hera', col: COL.hera, beam: 'wave' }, ares: { name: 'Ares', col: COL.ares, beam: 'spark' }, apollo: { name: 'Apollo', col: COL.apollo, beam: 'pulse' } };
  const GKEYS = Object.keys(GODS);
  const PHR = ['“The Inner Partner”', '“the Venus person”', '“become a mirror”', 'The Planets Within', '“The gods have become diseases”'];
  const rgba = (c, a) => 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + (a < 0 ? 0 : a > 1 ? 1 : a).toFixed(3) + ')';
  const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v), ease = (t) => t * t * (3 - 2 * t);
  const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
  const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

  /* ---------- the beats ---------- */
  const Z = { orbIn: 0, orbA: 1, bel: 1, fig: 1, stream: 0, teeth: 0, rays: 0, sparks: 0, blaze: 0, wings: 0, flood: 0, plinth: 0, mirror: 0, daimon: 0, wheels: 0, chain: 0, four: 0, swap: 0, cic: 0, fly: 0, choose: 0, beam: 0, marble: 0, flash: 0 };
  const B = (o) => Object.assign({}, Z, { pose: 'stand', lg: 'heart', bg: 'down', bel: 1 }, o);
  const N = 'night', T = 'tree', P = 'party';
  const BEATS = [
    B({ set: N, lg: 'down', col: 'gold', bel: 0.9, lt: 'ἔνθεος ἐνθουσιασμός ἐν θεός', bt: 'κάλλος καλός', gk: 'ἔνθεος', gl: 'entheos', aria: 'Two figures in profile, written in Greek letters, face each other under the stars over Thebes. A golden orb hangs between them.' }),
    B({ set: N, col: 'gold', bel: 0.75, orbIn: 0.12, lt: 'ἔνθεος ἐνθουσιασμός ἐν θεός', bt: 'κάλλος καλός', gk: 'ἔνθεος', gl: 'entheos', aria: 'The golden orb drifts toward the lover, whose hand has gone to the chest.' }),
    B({ set: N, col: 'gold', bel: 0.6, orbIn: 1, lt: 'ἐνθουσιασμός ἔνθεος νυμφόληπτος θεοφόρητος ἐνθουσιάζων', bt: 'κάλλος καλός', gk: 'ἐν + θεός', gl: 'in + god', aria: 'The orb has crossed into the lover’s chest. The letters around it glow gold.' }),
    B({ set: N, col: 'ares', bel: 0, orbIn: 1, sparks: 1, panel: 'champion', lt: 'ἔνθεος δ᾽ Ἄρει βακχᾷ πρὸς ἀλκὴν Θυιὰς ὣς φόβον βλέπων', bt: 'κάλλος', gk: 'ἔνθεος δ᾽ Ἄρει', gl: 'full of the god Ares', aria: 'A red-figure vase turns into view: a champion in a crested helmet screaming his war cry at a gate of Thebes, lit red from inside; a scout recoils. Below, the lover burns red for Ares.' }),
    B({ set: N, col: 'apollo', bel: 0, orbIn: 1, rays: 0.55, panel: 'cassandra', lt: 'φρενομανής τις εἶ θεοφόρητος', bt: 'κάλλος', gk: 'θεοφόρητος', gl: 'carried by a god', aria: 'The vase turns to Cassandra rushing from the door of the house of Atreus, arms flung up, lit gold from inside, two old men of the chorus facing her. Below, the lover glows Apollo’s yellow.' }),
    B({ set: N, col: 'zeus', bel: 0, orbIn: 1, blaze: 1, flash: 1, panel: 'semele', lt: 'Σεμέλη λοχευθεῖσ᾽ ἀστραπηφόρῳ πυρί', bt: 'κάλλος', gk: 'ἀστραπηφόρῳ πυρί', gl: 'by lightning-borne fire', aria: 'Lightning. The vase shows Semele thrown back under Zeus’s bolt, Hera watching from behind a column. The lover blazes white from inside.' }),
    B({ set: N, col: 'wine', bel: 0, orbIn: 1, sparks: 0.35, panel: 'maenads', lt: 'ὅταν γὰρ ὁ θεὸς ἐς τὸ σῶμ᾽ ἔλθῃ πολύς λέγειν τὸ μέλλον τοὺς μεμηνότας ποιεῖ', bt: 'κάλλος', gk: 'ὅταν ὁ θεὸς ἐς τὸ σῶμ᾽ ἔλθῃ πολύς', gl: 'when the god comes into the body in force', aria: 'On the vase, two maenads dance with thyrsus and torch under an ivy border; the king hides in a pine on the mountain. The lover glows wine purple for Dionysus.' }),
    B({ set: N, col: 'gold', bel: 0.4, orbIn: 1, chain: 1, lt: 'ἡ Μοῦσα ἐνθέους μὲν ποιεῖ αὐτή ὁρμαθὸς ἐξαρτᾶται', bt: 'κάλλος', gk: 'ὁρμαθός', gl: 'a chain of rings', aria: 'A lodestone hangs in the dark with a silver light in it, the Muse; three iron rings hang from it one below the other: poet, performer, you.' }),
    B({ set: N, col: 'rose', bel: 0, orbIn: 1, teeth: 0.4, panel: 'eros', lt: 'Ἔρος ὃς κάλλιστος ἐν ἀθανάτοισι θεοῖσι λυσιμελής', bt: 'κάλλος', gk: 'λυσιμελής', gl: 'the limb-loosener', aria: 'The vase shows winged Eros hovering between the gap of Chaos and Earth rising from the ground. The lover’s orb turns rose and beats like a heart.' }),
    B({ set: N, col: 'rose', bel: 1, orbIn: 1, stream: 0.8, teeth: 1, panel: 'sappho', hi: 1, lt: 'φαίνεταί μοι κῆνος ἴσος θέοισιν χλωροτέρα δὲ ποίας', bt: 'ἴσος θέοισιν', gk: 'ἴσος θέοισιν', gl: 'equal to the gods', aria: 'On the vase Sappho stands trembling with her lyre while a man sits close to the woman she loves. Below, a stream runs from the beloved’s eyes into the lover’s.' }),
    B({ set: N, col: 'rose', bel: 1, orbIn: 1, flood: 0.85, stream: 0.5, panel: 'anchises', hi: 1, lt: 'γλυκὺν ἵμερον ἔμβαλε θυμῷ', bt: 'μή με ζῶντ᾽ ἀμενηνὸν ἐν ἀνθρώποισιν ἐάσῃς', gk: 'γλυκὺν ἵμερον ἔμβαλε θυμῷ', gl: 'he threw sweet longing into her heart', aria: 'On the vase Aphrodite, dressed as a girl, comes to Anchises on Mount Ida where he sits with his lyre among his cattle. Rose light fills the beloved too.' }),
    B({ set: N, col: 'rose', bel: 0, orbIn: 1, panel: 'net', lt: 'ἠύτ᾽ ἀράχνια λεπτά ἄσβεστος δ᾽ ἄρ᾽ ἐνῶρτο γέλως', bt: 'κάλλος', gk: 'ἄσβεστος γέλως', gl: 'unquenchable laughter', aria: 'On the vase Ares and Aphrodite lie caught in a bed under chains fine as spider webs; Hephaestus holds the cord, Hermes and Apollo laugh, the Sun watches from the corner.' }),
    B({ set: T, pose: 'seat', lg: 'knee', col: 'gold', orbIn: 0, cic: 1, lt: 'νυμφόληπτος θεῖος ἔοικεν ὁ τόπος εἶναι', bt: 'θεῖος ἔοικεν ὁ τόπος εἶναι', gk: 'θεῖος ἔοικεν ὁ τόπος εἶναι', gl: 'the place seems divine', aria: 'Noon under a great plane tree by the river Ilissus. The pair sit in the shade; the orb drifts among the leaves; cicadas sing on the branches.' }),
    B({ set: T, pose: 'seat', lg: 'knee', col: 'gold', orbIn: 1, rays: 0.35, cic: 0.5, lt: 'οὐκ ἔστ᾽ ἔτυμος λόγος οὗτος παλινῳδία', bt: 'θεῖος ἔοικεν ὁ τόπος εἶναι', gk: 'οὐκ ἔστ᾽ ἔτυμος λόγος οὗτος', gl: '“that story is not true”', aria: 'The orb returns to the lover’s chest and the figure brightens.' }),
    B({ set: T, pose: 'seat', lg: 'knee', col: 'apollo', orbIn: 1, cic: 0.4, panel: 'pythia', lt: 'τὰ μέγιστα τῶν ἀγαθῶν ἡμῖν γίγνεται διὰ μανίας', bt: 'σωφρονοῦσαι δὲ βραχέα ἢ οὐδέν', gk: 'διὰ μανίας', gl: 'through madness · <span class="w" lang="grc">μαν<span class="tau">τ</span>ική</span>', aria: 'On the vase the priestess of Delphi sits on her tripod with a dish and a sprig of laurel, lit gold, before a man who has come to ask. A letter tau drops into the word above.' }),
    B({ set: T, pose: 'seat', lg: 'knee', col: 'gold', orbIn: 1, four: 1, cic: 0.3, lt: 'τετάρτην δὲ Ἀφροδίτης καὶ Ἔρωτος ἀρίστην', bt: 'κάλλος', gk: 'τετάρτην δὲ Ἀφροδίτης καὶ Ἔρωτος', gl: 'and the fourth, Aphrodite’s and Eros’s', aria: 'Four orbs light in turn above the pair: Apollo for prophecy, Dionysus for the rites, the Muses for poetry, and Aphrodite and Eros for love, which beats like a heart.' }),
    B({ set: 'heaven', col: 'gold', fig: 0, orbA: 0, bel: 0, lt: 'μέγας ἡγεμὼν ἐν οὐρανῷ Ζεύς', bt: 'κάλλος', gk: 'μέγας ἡγεμὼν ἐν οὐρανῷ Ζεύς', gl: 'the great leader in heaven, Zeus', aria: 'Above the sky: eleven gods travel in a line along the golden rim of heaven, Zeus first in a winged car, souls following each. Beyond the rim, the place beyond heaven is all light. Far below, Hestia’s hearth stays lit.' }),
    B({ set: T, pose: 'seat', lg: 'heart', col: 'rose', orbIn: 1, teeth: 0.5, panel: 'chariot', lt: 'σκιρτῶν δὲ βίᾳ φέρεται', bt: 'ἀστράπτουσαν', gk: 'λευκός · μελάγχρως', gl: 'the white horse · the dark horse', aria: 'On the vase a charioteer in a long robe leans back on the reins of two winged horses: the white one holding, the dark one lunging.' }),
    B({ set: T, pose: 'seat', lg: 'heart', col: 'rose', orbIn: 1, stream: 1, teeth: 1, cic: 0.4, ctl: 'dist', lt: 'ἵμερος ἱδρὼς καὶ θερμότης ἀήθης', bt: 'ὃν ἵμερον Ζεὺς Γανυμήδους ἐρῶν ὠνόμασε', gk: 'ἵμερος', gl: 'himeros · the stream', hint: 'use the slider to bring them closer', aria: 'A stream of rose light runs from the beloved’s eyes into the lover’s. Sparks prick at the lover’s shoulder where wings begin.' }),
    B({ set: T, pose: 'seat', lg: 'heart', col: 'rose', orbIn: 1, stream: 0.6, teeth: 0.5, cic: 0.3, ctl: 'crowd', lt: 'ἐνθουσιάζων δὲ λέληθεν τοὺς πολλούς', bt: 'κάλλος', gk: 'ἐνθουσιάζων δὲ λέληθεν τοὺς πολλούς', gl: 'god-possessed, he escapes the many', hint: 'switch on crowd view', aria: 'The same two figures. In crowd view the orb and the stream vanish, people pass along the river, and only a restless figure remains.' }),
    B({ set: P, pose: 'recline', lg: 'cup', col: 'rose', orbIn: 1, bel: 0.55, stream: 0.25, rays: 0.45, panel: 'scorecard', vessel: 'krater', lt: 'φάσμα δείξαντες τῆς γυναικός', bt: 'ἐθελήσασα μόνη', gk: 'φάσμα', gl: 'a phantom', aria: 'Night at a drinking party. A wine bowl shows Alcestis sent back up through the door of the dead, Orpheus turning to a phantom, and Achilles armed for the Isles of the Blessed.' }),
    B({ set: P, pose: 'recline', lg: 'cup', col: 'rose', orbIn: 1, bel: 0.6, rays: 1, stream: 0.2, lt: 'θειότερον γὰρ ἐραστὴς παιδικῶν ἔνθεος γάρ ἐστι', bt: 'κάλλος καλός', gk: 'θειότερον γὰρ ἐραστὴς παιδικῶν· ἔνθεος γάρ ἐστι', gl: 'the lover is the more divine, for the god is in him', aria: 'Lamps on tall stands, a wine bowl between two couches. The pair recline facing each other; the lover shines, the light leaving through the gaps between the letters.' }),
    B({ set: T, pose: 'seat', lg: 'heart', col: 'god', orbIn: 1, choose: 1, beam: 1, cic: 0.3, ctl: 'choose', lt: 'Διὸς δῖόν τινα φιλόσοφός τε καὶ ἡγεμονικός', bt: 'βασιλικὸν ζητοῦσι', gk: 'Διὸς δῖον · βασιλικόν · φονικοί', gl: 'Zeus-like · kingly · murderous', hint: 'tap a god', aria: 'Back under the plane tree. Four orbs wait above the pair: Zeus, Hera, Ares and Apollo. The chosen one enters the lover, sets the style of the beam between them and tints the whole scene.' }),
    B({ set: T, pose: 'seat', bpose: 'bust', lg: 'heart', col: 'god', orbIn: 1, beam: 1, flood: 1, plinth: 1, marble: 1, cic: 0.3, lt: 'καθ᾽ ὅσον δυνατὸν θεοῦ ἀνθρώπῳ μετασχεῖν', bt: 'ἄγαλμα θύοι ἂν ὡς ἀγάλματι καὶ θεῷ', gk: 'καθ᾽ ὅσον δυνατὸν θεοῦ ἀνθρώπῳ μετασχεῖν', gl: 'as far as a human can share in god', aria: 'The lover’s colour crosses the beam and fills the beloved, who now stands as a marble bust on a pedestal, a shrine image.' }),
    B({ set: T, pose: 'seat', bpose: 'bust', lg: 'heart', col: 'god', orbIn: 1, beam: 0.5, flood: 1, plinth: 1, marble: 1, cic: 0.3, panel: 'pygmalion', hi: 1, hiX: 0.32, lt: 'ἄγαλμα', bt: 'ἄγαλμα', gk: 'ἄγαλμα', gl: 'a shrine image', aria: 'On the vase a man of Cyprus reaches for an ivory statue of Aphrodite on her base. The beloved stands lit on the pedestal below.' }),
    B({ set: T, pose: 'seat', lg: 'heart', col: 'god', orbIn: 1, beam: 0.4, flood: 0.6, wings: 1, teeth: 0.3, cic: 0.3, lt: 'ἀθάνατοι δὲ Πτέρωτα διὰ πτεροφύτορ᾽ ἀνάγκην', bt: 'κάλλος', gk: 'Ἔρως → <span class="pt">Πτ</span>έρως', gl: 'Eros → Pteros, the wing-grower', aria: 'Wings of light open from the lover’s shoulders.' }),
    B({ set: T, pose: 'seat', lg: 'heart', col: 'god', orbIn: 1, flood: 0.6, wings: 1, fly: 1, cic: 0.3, lt: 'ψυχή', bt: 'ψυχή', gk: 'ψυχή', gl: 'soul · butterfly', aria: 'The wings stay open, beating slowly. A butterfly breaks from its case on the plane tree and flies between them.' }),
    B({ set: P, pose: 'stand', lg: 'down', col: 'god', orbIn: 1, swap: 1, panel: 'round', vessel: 'krater', lt: 'ἀνθρώπου σύμβολον', bt: 'τοῦ ὅλου οὖν τῇ ἐπιθυμίᾳ καὶ διώξει ἔρως ὄνομα', gk: 'ἀνθρώπου σύμβολον', gl: 'half of a human token', aria: 'At the party. The bowl shows a round person with two faces on one neck cartwheeling, and Zeus with a hair drawn taut. Below, the two figures slide together back to back into one body with two faces, and a bolt runs down the join.' }),
    B({ set: T, pose: 'seat', lg: 'heart', col: 'god', orbIn: 1, flood: 0.5, stream: 1, mirror: 1, wings: 0.45, cic: 0.3, lt: 'ὥσπερ δὲ ἐν κατόπτρῳ', bt: 'εἴδωλον ἔρωτος ἀντέρωτα ἔχων', gk: 'ὥσπερ ἐν κατόπτρῳ', gl: 'as in a mirror', aria: 'By the river again. The stream rebounds from the lover into the beloved, where a faint copy of the orb appears.' }),
    B({ set: N, col: 'ares', bel: 1, orbIn: 1, mirror: 0.7, sparks: 0.3, panel: 'anteros', hi: 1, lt: 'δαίμονα Ἀντέρωτα τὸν ἀλάστορα τὸν Τιμαγόρου', bt: 'Ἀντέρως', gk: 'Ἀντέρως', gl: 'love returned · love avenged', aria: 'Night in Athens. On the vase an altar burns beside a winged avenger, one arm raised, and the rock stands empty. The orb and its copy turn red.' }),
    B({ set: P, pose: 'recline', lg: 'cup', col: 'god', orbIn: 1, flood: 0.3, daimon: 1, panel: 'poros', vessel: 'krater', lt: 'ἀνυπόδητος καὶ ἄοικος δεινὸς γόης καὶ φαρμακεὺς καὶ σοφιστής', bt: 'Πόρος Πενία', gk: 'Πόρος · Πενία', gl: 'Plenty · Poverty', aria: 'On the bowl Plenty sleeps under a tree in Zeus’s garden while Poverty comes to lie down beside him, a small winged one between them. The orb leaves the lover’s chest and drifts into the space between the two figures.' }),
    B({ set: P, pose: 'recline', lg: 'cup', col: 'god', orbIn: 1, flood: 0.3, daimon: 1, wings: 0.2, ctl: 'daimon', lt: 'δαίμων μέγας ἑρμηνεῦον καὶ διαπορθμεῦον', bt: 'μεταξύ ἐστι θεοῦ τε καὶ θνητοῦ', gk: 'δαίμων μέγας', gl: 'a great daimon', hint: 'drag the orb sideways, or use the slider', aria: 'The orb can sit inside the lover or hang between the two figures, carrying light both ways.' }),
    B({ set: 'now', pose: 'stand', lg: 'down', col: 'god', orbIn: 1, orbA: 0, fig: 0.18, wheels: 1, lt: 'σύν ἄστρον', bt: 'σύν ἄστρον', gk: 'σύν + ἄστρον', gl: 'with + star · synastry', aria: 'A present-day night window over a city. Two chart wheels face each other with beams crossing between their planets; modern phrases surface and fade.' }),
    B({ set: T, pose: 'seat', lg: 'heart', col: 'god', orbIn: 1, bel: 0.5, cic: 1, wings: 0.3, lt: 'ᾁδοντες ἠμέλησαν σίτων τε καὶ ποτῶν τὸ τεττίγων γένος', bt: 'τέττιγες', gk: 'τέττιγες', gl: 'the cicadas', aria: 'Past noon under the plane tree. The cicadas sing on the branches above the pair.' }),
    B({ set: 'dusk', pose: 'seat', lg: 'heart', col: 'god', orbIn: 1, bel: 0.6, wings: 0.6, flood: 0.2, cic: 0.4, lt: 'ἔνθεος', bt: 'κάλλος', gk: 'ἔνθεος', gl: 'the open question is whose', aria: 'Dusk at the plane tree. The chosen orb rests in the lover’s chest and keeps time. Low over the river, Venus has come out as the evening star.' }),
  ];
  const SETN = ['night', 'tree', 'heaven', 'party', 'now', 'dusk'];
  const NUM = Object.keys(Z);

  /* ---------- size, sets, figures ---------- */
  let W = 0, H = 0, DPR = 1, SDPR = 1, wide = false, A = null, sets = {};
  const lays = {}, sheets = new Map(), masks = new Map();
  const areaOf = () => (wide ? { x: 0, w: W * 0.6 } : { x: 0, w: W });
  function scaleFor(pose) {
    if (pose === 'stand') return Math.min(H * (wide ? 0.36 : 0.37), A.w / 2.7);
    if (pose === 'bust') return Math.min(H * 0.26, A.w / 3.4);
    if (pose === 'seat') return Math.min(H * 0.3, A.w / 2.95);
    return Math.min(H * 0.3, A.w / 3.85);
  }
  function build() {
    const r = stage.getBoundingClientRect();
    W = Math.max(300, r.width); H = Math.max(260, r.height); DPR = Math.min(2, window.devicePixelRatio || 1); SDPR = Math.min(DPR, 1.5);
    wide = matchMedia('(min-width:900px)').matches; A = areaOf();
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    sets = {}; for (const n of SETN) sets[n] = SETS[n](W, H, DPR, A);
    for (const k in lays) delete lays[k]; sheets.clear(); masks.clear(); queue.length = 0; plan();
    measureHeads();
  }
  /* how far down each card's heading reaches (title, gloss), so the art and the
     canvas captions can start below it instead of under it */
  function measureHeads() {
    const scr = document.querySelector('.screen'); if (!scr) return;
    const c = scr.cloneNode(true); c.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id')); c.style.visibility = 'hidden';
    stage.appendChild(c); const k = c.querySelector('.gk'), l = c.querySelector('.gl'), top = c.getBoundingClientRect().top;
    for (const b of BEATS) { k.innerHTML = b.gk; l.innerHTML = b.gl; k.classList.toggle('long', isLong(b.gk)); b.hb = Math.ceil(l.getBoundingClientRect().bottom - top); }
    c.remove();
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => measureHeads());
  let HB = 64;
  const isLong = (h) => h.replace(/<[^>]*>/g, '').length > 30;
  const hbOf = (b) => (b && b.hb) || 64;
  function layFor(pose, kind, gest) {
    const real = pose === 'bust' ? 'stand' : pose, k = pose + kind + gest;
    if (!lays[k]) lays[k] = FIG.layout({ kind, pose: real, gesture: gest, scale: scaleFor(pose) });
    return lays[k];
  }
  function maskFor(lay, flip) {
    const k = lay.W + '|' + lay.H + '|' + lay.pose + lay.gesture + lay.scale + flip; if (masks.has(k)) return masks.get(k);
    const m = document.createElement('canvas'); m.width = Math.round(lay.W * SDPR); m.height = Math.round(lay.H * SDPR); const mx = m.getContext('2d');
    if (flip) { mx.translate(m.width, 0); mx.scale(-1, 1); }
    mx.imageSmoothingEnabled = true; mx.drawImage(lay.maskImg, 0, 0, lay.gw * lay.cell * SDPR, lay.gh * lay.cell * SDPR);
    masks.set(k, m); return m;
  }
  const poseOf = (b, who) => (who === 'B' && b.bpose ? b.bpose : b.pose);
  function sheetFor(i, who) {
    const k = i + who; if (sheets.has(k)) { const v = sheets.get(k); sheets.delete(k); sheets.set(k, v); return v; }
    const b = BEATS[i], kind = who === 'L' ? FIG.LOVER : FIG.BELOVED, pose = poseOf(b, who), lay = layFor(pose, kind, who === 'L' ? b.lg : b.bg);
    const c = FIG.paint(lay, who === 'L' ? b.lt : b.bt, { dpr: SDPR, flip: who === 'B', seed: i * 7 + (who === 'L' ? 1 : 2), under: 0.24 });
    const out = { c, m: maskFor(lay, who === 'B'), lay, pose, an: FIG.anchors(lay, who === 'B'), w: lay.W, h: lay.H };
    sheets.set(k, out);
    while (sheets.size > 14) { const old = sheets.keys().next().value; const oi = parseInt(old, 10); if (Math.abs(oi - pos) < 2.5) { const v = sheets.get(old); sheets.delete(old); sheets.set(old, v); break; } sheets.delete(old); }
    return out;
  }
  /* a missing sheet borrows the nearest painted one in the same pose */
  function sheet(i, who) {
    const k = i + who; if (sheets.has(k)) return sheets.get(k);
    if (!queue.some((q) => q[0] === i && q[1] === who)) { queue.unshift([i, who]); pump(); }
    const p = poseOf(BEATS[i], who), g = who === 'L' ? BEATS[i].lg : BEATS[i].bg;
    for (let d = 1; d < BEATS.length; d++) for (const j of [i - d, i + d]) { if (j < 0 || j >= BEATS.length) continue; const v = sheets.get(j + who); if (v && v.pose === p && (who === 'B' || BEATS[j].lg === g)) return v; }
    return null;
  }
  const queue = [];
  function plan() {
    const c = Math.round(pos), order = [];
    for (let d = 0; d < BEATS.length; d++) for (const j of d ? [c + d, c - d] : [c]) if (j >= 0 && j < BEATS.length && order.length < 10) order.push(j);
    for (const i of order) for (const w of ['L', 'B']) if (!sheets.has(i + w) && BEATS[i].fig > 0.01) queue.push([i, w]);
    pump();
  }
  let pumping = false;
  function pump() {
    if (pumping) return; pumping = true;
    const step = () => {
      const job = queue.shift(); if (!job) { pumping = false; return; }
      if (!sheets.has(job[0] + job[1])) sheetFor(job[0], job[1]);
      redraw(); setTimeout(step, 0);
    };
    setTimeout(step, 0);
  }

  /* ---------- the scroll as a position along the beats ---------- */
  let pos = 0, posT = 0, cur = -1, lastPlan = 0;
  function zones() {
    const vh = innerHeight, sb = stage.getBoundingClientRect().bottom, ref = wide ? vh * 0.5 : sb + (vh - sb) * 0.38;
    let s = 0;
    for (let i = 0; i < steps.length - 1; i++) {
      const a = steps[i].getBoundingClientRect(), b = steps[i + 1].getBoundingClientRect();
      if (b.top > vh * 3 + ref) break;
      const z0 = a.bottom - vh * 0.06, z1 = b.top + vh * 0.06;
      s += clamp((ref - z0) / Math.max(1, z1 - z0));
    }
    return s;
  }
  function onScroll() {
    posT = zones();
    const i = clamp(Math.round(posT), 0, BEATS.length - 1);
    if (i !== cur) {
      cur = i; const b = BEATS[i];
      gkEl.innerHTML = b.gk; glEl.innerHTML = b.gl; gkEl.classList.toggle('long', isLong(b.gk));
      for (const n of [gkEl, glEl]) { n.classList.remove('flash'); void n.offsetWidth; n.classList.add('flash'); }
      hintEl.textContent = b.hint || ''; cv.setAttribute('aria-label', b.aria);
      cv.style.cursor = b.ctl === 'choose' || b.ctl === 'daimon' ? 'pointer' : 'default';
      steps.forEach((el, j) => el.classList.toggle('on', j === i));
      barEl.style.width = ((i + 1) / steps.length * 100) + '%';
    }
    if (Math.abs(posT - lastPlan) > 0.8) { lastPlan = posT; queue.length = 0; plan(); }
    if (reduce) { pos = posT; redraw(); }
  }

  /* ---------- the god's beat ---------- */
  const E8 = 0.27;
  function knock(t) { const b = (t / E8) % 7; let k = 0; for (const a of [0, 2, 4]) { const d = b - a; if (d >= 0) k = Math.max(k, Math.exp(-d * 2.4) * (a ? 0.6 : 1)); } return k; }
  function heart(t) { const p = (t * 52 / 60) % 1; return Math.max(Math.exp(-p * 9), p > 0.18 ? 0.7 * Math.exp(-(p - 0.18) * 11) : 0); }

  /* ---------- drawing ---------- */
  function dot(x, y, r, c, a) { if (a < 0.01) return; ctx.fillStyle = rgba(c, a); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.fillStyle = rgba(c, a * 0.22); ctx.beginPath(); ctx.arc(x, y, r * 2.8, 0, TAU); ctx.fill(); }
  function label(txt, x, y, a, font, col) { if (a < 0.02) return; ctx.save(); ctx.font = font; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.shadowColor = 'rgba(0,0,0,.85)'; ctx.shadowBlur = 6; ctx.fillStyle = rgba(col, a); ctx.fillText(txt, x, y); ctx.restore(); }

  /* each god's orb: the ringed body, and a mark of its own */
  function orb(x, y, r, c, a, t, kind) {
    if (a < 0.01) return; ctx.save(); ctx.globalCompositeOperation = 'lighter';
    let g = ctx.createRadialGradient(x, y, 0, x, y, r * 7); g.addColorStop(0, rgba(c, 0.55 * a)); g.addColorStop(0.2, rgba(c, 0.2 * a)); g.addColorStop(1, rgba(c, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 7, 0, TAU); ctx.fill();
    ctx.fillStyle = rgba([255, 90, 90], 0.12 * a); ctx.beginPath(); ctx.arc(x - r * 0.2, y, r * 1.25, 0, TAU); ctx.fill();
    ctx.fillStyle = rgba([90, 150, 255], 0.12 * a); ctx.beginPath(); ctx.arc(x + r * 0.2, y, r * 1.25, 0, TAU); ctx.fill();
    if (kind === 'apollo') for (let i = 0; i < 14; i++) { const th = i / 14 * TAU + t * 0.2, L = r * (2.6 + 0.6 * Math.sin(t * 3 + i)); g = ctx.createLinearGradient(x, y, x + Math.cos(th) * L, y + Math.sin(th) * L); g.addColorStop(0, rgba(c, 0.6 * a)); g.addColorStop(1, rgba(c, 0)); ctx.strokeStyle = g; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(th) * L, y + Math.sin(th) * L); ctx.stroke(); }
    if (kind === 'ares') { const sd = Math.floor(t * 8); for (let i = 0; i < 10; i++) { const th = rnd(sd + i * 3) * TAU, L = r * (1.6 + 1.4 * rnd(sd * 7 + i)); ctx.strokeStyle = rgba(mix(c, COL.white, 0.4), 0.7 * a); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x + Math.cos(th) * r, y + Math.sin(th) * r); ctx.lineTo(x + Math.cos(th) * L, y + Math.sin(th) * L); ctx.stroke(); } }
    if (kind === 'zeus') { const sd = Math.floor(t * 5); if (rnd(sd) < 0.6) { const th = rnd(sd * 3) * TAU; ctx.strokeStyle = rgba([235, 245, 255], 0.9 * a); ctx.lineWidth = 1.2; ctx.beginPath(); let px = x + Math.cos(th) * r, py = y + Math.sin(th) * r; ctx.moveTo(px, py); for (let k = 1; k <= 4; k++) { px += Math.cos(th) * r * 0.7 + (rnd(sd + k) - 0.5) * r; py += Math.sin(th) * r * 0.7 + (rnd(sd * 2 + k) - 0.5) * r; ctx.lineTo(px, py); } ctx.stroke(); } }
    if (kind === 'wine') { ctx.strokeStyle = rgba([150, 200, 120], 0.7 * a); ctx.lineWidth = 1.1; ctx.beginPath(); for (let k = 0; k <= 40; k++) { const th = k / 40 * TAU * 1.2 + t * 0.3, rr = r * (1.8 + 0.25 * Math.sin(k * 0.9)); const px = x + Math.cos(th) * rr, py = y + Math.sin(th) * rr * 0.8; k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); for (let k = 0; k < 6; k++) { const th = k / 6 * TAU * 1.2 + t * 0.3; dot(x + Math.cos(th) * r * 1.9, y + Math.sin(th) * r * 1.5, 1.6, [150, 210, 120], 0.8 * a); } }
    g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 0, x, y, r * 1.35); g.addColorStop(0, rgba(COL.white, a)); g.addColorStop(0.45, rgba(mix(c, COL.white, 0.45), 0.92 * a)); g.addColorStop(1, rgba(c, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 1.35, 0, TAU); ctx.fill();
    if (kind === 'hera') { for (const [k, cc] of [[0.95, [40, 120, 200]], [0.65, [88, 206, 182]], [0.38, [255, 210, 120]]]) { ctx.strokeStyle = rgba(cc, 0.7 * a); ctx.lineWidth = r * 0.16; ctx.beginPath(); ctx.arc(x, y, r * k, 0, TAU); ctx.stroke(); } }
    if (kind === 'rose') { const sh = (t * 0.4) % 1; g = ctx.createLinearGradient(x - r, y - r, x + r, y + r); g.addColorStop(clamp(sh - 0.2), rgba([255, 200, 230], 0)); g.addColorStop(sh, rgba([210, 230, 255], 0.5 * a)); g.addColorStop(clamp(sh + 0.2), rgba([255, 200, 230], 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 1.1, 0, TAU); ctx.fill(); }
    ctx.lineWidth = 1; ctx.strokeStyle = rgba(c, 0.55 * a);
    const rings = kind === 'silver' ? 3 : 2;
    for (let k = 0; k < rings; k++) { ctx.beginPath(); ctx.ellipse(x, y, r * (2.1 + k * 0.9), r * (0.62 + k * 0.3), t * (k ? -0.31 : 0.42) + k * 1.1, 0.4, 0.4 + TAU * 0.64); ctx.stroke(); }
    for (let k = 0; k < 3; k++) { const ph = t * (0.9 + k * 0.35) + k * 2.1, rr = r * (2.1 + k * 0.55); ctx.fillStyle = rgba(mix(c, COL.white, 0.5), 0.85 * a); ctx.beginPath(); ctx.arc(x + Math.cos(ph) * rr, y + Math.sin(ph) * rr * 0.42, Math.max(0.8, r * 0.13), 0, TAU); ctx.fill(); }
    ctx.restore();
  }
  const kindOf = (col) => (col === 'gold' ? 'gold' : col);

  /* the four beam grammars: glide (Zeus), wave (Hera), spark (Ares), pulse (Apollo) */
  function beam(A0, B0, kind, c, a, t) {
    if (a < 0.01) return; const dx = B0.x - A0.x, dy = B0.y - A0.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, amp = Math.min(18, L * 0.12);
    const Pp = (s, o) => [A0.x + dx * s + nx * o, A0.y + dy * s + ny * o];
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    if (kind === 'glide') {
      for (let l = -1; l <= 1; l++) { const off = (s) => Math.sin(s * Math.PI) * (amp * 0.8 * l + Math.sin(s * 7 + t * 1.4 + l) * 2);
        ctx.beginPath(); for (let i = 0; i <= 28; i++) { const s = i / 28, [x, y] = Pp(s, off(s)); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.strokeStyle = rgba(c, (l ? 0.22 : 0.45) * a); ctx.lineWidth = l ? 1 : 1.6; ctx.stroke();
        for (let k = 0; k < 8; k++) { const s = (t * 0.16 + k / 8 + l * 0.05 + 1) % 1, [x, y] = Pp(s, off(s)); dot(x, y, 1.6, c, 0.9 * a * Math.sin(s * Math.PI)); } }
    } else if (kind === 'spark') {
      const seed = Math.floor(t * 11);
      for (let b = 0; b < 2; b++) { ctx.beginPath(); for (let i = 0; i <= 14; i++) { const s = i / 14, [x, y] = Pp(s, (rnd(seed * 17 + i * 3 + b * 91) - 0.5) * amp * 2.2 * Math.sin(s * Math.PI)); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        ctx.strokeStyle = rgba(b ? c : mix(c, COL.white, 0.5), (b ? 0.35 : 0.8) * a * (0.55 + 0.45 * rnd(seed + b))); ctx.lineWidth = b ? 1 : 1.8; ctx.stroke(); }
      for (let k = 0; k < 9; k++) { const [x, y] = Pp(rnd(seed * 5 + k), (rnd(seed + k * 7) - 0.5) * amp * 3); dot(x, y, 1.2, mix(c, COL.white, 0.6), a * rnd(seed * 3 + k)); }
    } else if (kind === 'wave') {
      const ph = Math.cos(t * 2.6);
      for (const m of [1, -1]) {
        ctx.beginPath(); for (let i = 0; i <= 36; i++) { const s = i / 36, [x, y] = Pp(s, m * amp * Math.sin(s * 3 * Math.PI) * ph); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.strokeStyle = rgba(c, 0.65 * a); ctx.lineWidth = 1.6; ctx.stroke();
        ctx.beginPath(); for (let i = 0; i <= 36; i++) { const s = i / 36, [x, y] = Pp(s, m * amp * Math.sin(s * 3 * Math.PI)); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.strokeStyle = rgba(c, 0.13 * a); ctx.lineWidth = 1; ctx.stroke(); }
      for (const s of [1 / 3, 2 / 3]) { const [x, y] = Pp(s, 0); dot(x, y, 2.6, mix(c, COL.white, 0.5), a); }
    } else {
      ctx.beginPath(); ctx.moveTo(A0.x, A0.y); ctx.lineTo(B0.x, B0.y); ctx.strokeStyle = rgba(c, 0.16 * a); ctx.lineWidth = 1; ctx.stroke();
      for (let k = 0; k < 3; k++) { const s = (t * 0.55 + k / 3) % 1, [x0, y0] = Pp(Math.max(0, s - 0.1), 0), [x1, y1] = Pp(s, 0), g = ctx.createLinearGradient(x0, y0, x1, y1);
        g.addColorStop(0, rgba(c, 0)); g.addColorStop(1, rgba(mix(c, COL.white, 0.5), a)); ctx.strokeStyle = g; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); dot(x1, y1, 2.8, COL.white, a); }
    }
    ctx.restore();
  }
  function stream(A0, B0, arch, c, a, t, n, spread, sp, seed) {
    if (a < 0.01) return; ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const mx = (A0.x + B0.x) / 2, my = (A0.y + B0.y) / 2 - arch;
    for (const [w, al] of [[spread * 0.9, 0.08], [spread * 0.35, 0.16], [2, 0.3]]) {
      const g = ctx.createLinearGradient(A0.x, A0.y, B0.x, B0.y); g.addColorStop(0, rgba(c, 0)); g.addColorStop(0.15, rgba(c, al * a)); g.addColorStop(0.85, rgba(c, al * a)); g.addColorStop(1, rgba(mix(c, COL.white, 0.5), al * a * 1.4));
      ctx.strokeStyle = g; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(A0.x, A0.y); ctx.quadraticCurveTo(mx, my, B0.x, B0.y); ctx.stroke(); }
    for (let k = 0; k < n; k++) { const s = (rnd(seed + k) + t * sp * (0.6 + 0.8 * rnd(seed + k * 7 + 3))) % 1, u = 1 - s, w = Math.sin(s * Math.PI);
      dot(u * u * A0.x + 2 * u * s * mx + s * s * B0.x, u * u * A0.y + 2 * u * s * my + s * s * B0.y + (rnd(seed + k * 13 + 5) - 0.5) * spread * w, 0.9 + 1.6 * rnd(seed + k * 5), c, a * (0.45 + 0.55 * rnd(seed + k * 11)) * Math.max(0.35, w)); }
    ctx.restore();
  }
  function rays(Cp, s, c, a, t, k) {
    if (a < 0.01) return; ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 22; i++) { const th = i / 22 * TAU + t * 0.05, L = s * (0.9 + 0.55 * rnd(i) + 0.25 * k), ex = Cp.x + Math.cos(th) * L, ey = Cp.y + Math.sin(th) * L, g = ctx.createLinearGradient(Cp.x, Cp.y, ex, ey);
      g.addColorStop(0, rgba(c, 0)); g.addColorStop(0.35, rgba(c, 0.26 * a)); g.addColorStop(1, rgba(c, 0));
      ctx.strokeStyle = g; ctx.lineWidth = 1 + 2.4 * rnd(i + 40); ctx.beginPath(); ctx.moveTo(Cp.x, Cp.y); ctx.lineTo(ex, ey); ctx.stroke(); }
    ctx.restore();
  }
  function sparksOut(Cp, s, c, a, t) {
    if (a < 0.02) return; const seed = Math.floor(t * 9); ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 8; k++) { const th = rnd(seed * 7 + k) * TAU, L = s * (0.3 + 0.5 * rnd(seed + k * 3)); let x = Cp.x, y = Cp.y; ctx.beginPath(); ctx.moveTo(x, y);
      for (let i = 1; i <= 5; i++) { x = Cp.x + Math.cos(th) * L * i / 5 + (rnd(seed * 3 + k * 11 + i) - 0.5) * s * 0.12; y = Cp.y + Math.sin(th) * L * i / 5 + (rnd(seed * 5 + k * 13 + i) - 0.5) * s * 0.12; ctx.lineTo(x, y); }
      ctx.strokeStyle = rgba(mix(c, COL.white, 0.4), a * (0.3 + 0.6 * rnd(seed + k))); ctx.lineWidth = 1.3; ctx.stroke(); dot(x, y, 1.6, [255, 240, 220], a * 0.8); }
    ctx.restore();
  }
  function teeth(Pt, s, a, t) {
    if (a < 0.02) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const sd = Math.floor(t * 14);
    for (let i = 0; i < 7; i++) dot(Pt.x + (rnd(sd + i * 3) - 0.5) * s * 0.26, Pt.y + (rnd(sd + i * 7) - 0.5) * s * 0.26, 1.2, [255, 236, 210], a * rnd(sd * 3 + i));
    ctx.restore();
  }
  /* wings of light from the lover's back, written in their own word */
  function wings(Rp, s, g, c, a, t, flip) {
    if (g < 0.01 || a < 0.01) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    const f = flip ? -1 : 1;
    for (let w = 0; w < 2; w++) { const ox = Rp.x - f * (w ? 0.06 * s : 0), al = w ? 0.4 : 1;
      for (let i = 0; i < 8; i++) { const th = (-62 - i * 11 + (w ? 7 : 0)) * Math.PI / 180 + Math.sin(t * 0.9 + i * 0.5) * 0.035, L = s * (1.2 - 0.09 * i) * ease(clamp(g * 1.3 - i * 0.05));
        if (L < 1) continue;
        const X1 = ox + f * Math.cos(th) * L * -1, Y1 = Rp.y + Math.sin(th) * L, cx = ox + f * Math.cos(th - 0.5) * L * -0.55, cy = Rp.y + Math.sin(th - 0.5) * L * 0.55;
        const gr = ctx.createLinearGradient(ox, Rp.y, X1, Y1); gr.addColorStop(0, rgba(c, 0.1 * a * al)); gr.addColorStop(0.5, rgba(c, 0.75 * a * al)); gr.addColorStop(1, rgba(mix(c, COL.white, 0.6), a * al));
        ctx.strokeStyle = gr; ctx.lineWidth = 2.4; ctx.shadowColor = rgba(c, 0.8 * a); ctx.shadowBlur = 8; ctx.beginPath(); ctx.moveTo(ox, Rp.y); ctx.quadraticCurveTo(cx, cy, X1, Y1); ctx.stroke();
        const at = (u) => { const q = 1 - u; return [q * q * ox + 2 * q * u * cx + u * u * X1, q * q * Rp.y + 2 * q * u * cy + u * u * Y1]; };
        for (let k = 1; k <= 9; k++) { const u = k / 10, [px, py] = at(u); ctx.strokeStyle = rgba(mix(c, COL.white, 0.3), 0.5 * a * al * u); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - f * Math.cos(th + 1.25) * L * 0.1 * u, py + Math.sin(th + 1.25) * L * 0.1 * u); ctx.stroke(); }
        const u = (t * 0.22 + i * 0.13) % 1, [px, py] = at(u); dot(px, py, 1.4, mix(c, COL.white, 0.6), a * al * Math.sin(u * Math.PI));
      } }
    ctx.restore();
  }
  function butterfly(x, y, s, c, a, t) {
    if (a < 0.02) return; const beat = reduce ? 0.6 : 0.35 + 0.65 * Math.abs(Math.sin(t * 7));
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 1.3) * 0.2);
    for (const sg of [-1, 1]) { ctx.save(); ctx.scale(sg * beat, 1);
      let g = ctx.createRadialGradient(s * 0.5, -s * 0.3, 0, s * 0.5, -s * 0.3, s); g.addColorStop(0, rgba(mix(c, COL.white, 0.6), 0.95 * a)); g.addColorStop(1, rgba(c, 0.55 * a));
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(s * 0.4, -s * 1.1, s * 1.3, -s * 0.9, s * 1.1, -s * 0.1); ctx.bezierCurveTo(s * 1.1, s * 0.3, s * 0.6, s * 0.2, 0, 0); ctx.fill();
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(s * 0.7, s * 0.2, s * 0.9, s * 0.8, s * 0.4, s * 0.9); ctx.bezierCurveTo(s * 0.1, s * 0.9, 0, s * 0.4, 0, 0); ctx.fill();
      ctx.fillStyle = rgba([20, 14, 20], 0.7 * a); ctx.beginPath(); ctx.arc(s * 0.7, -s * 0.45, s * 0.14, 0, TAU); ctx.fill(); ctx.fillStyle = rgba(COL.white, 0.8 * a); ctx.beginPath(); ctx.arc(s * 0.72, -s * 0.47, s * 0.05, 0, TAU); ctx.fill();
      ctx.restore(); }
    ctx.fillStyle = rgba([30, 20, 20], a); ctx.beginPath(); ctx.ellipse(0, s * 0.2, s * 0.07, s * 0.5, 0, 0, TAU); ctx.fill();
    ctx.restore();
  }
  function pedestal(G, a) {
    if (a < 0.01 || !G) return; const s = G.B.w, x0 = G.bx + s * 0.08, x1 = G.bx + s * 0.95, top = G.by + G.B.h * 0.93, bot = G.gy || H;
    ctx.save(); ctx.globalAlpha = a;
    const g = ctx.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, '#3a3530'); g.addColorStop(0.4, '#9a9284'); g.addColorStop(0.8, '#cfc6b4'); g.addColorStop(1, '#6a6356');
    ctx.fillStyle = g; ctx.fillRect(x0 + s * 0.08, top + H * 0.03, x1 - x0 - s * 0.16, bot - top - H * 0.05);
    ctx.fillRect(x0, top, x1 - x0, H * 0.03); ctx.fillRect(x0 - s * 0.04, bot - H * 0.03, x1 - x0 + s * 0.08, H * 0.03);
    ctx.fillStyle = 'rgba(40,30,20,.6)'; ctx.font = '600 ' + Math.max(10, s * 0.07).toFixed(0) + 'px ' + FONT; ctx.textAlign = 'center'; ctx.fillText('ΑΓΑΛΜΑ', (x0 + x1) / 2, top + H * 0.09);
    ctx.restore();
  }
  function chainFx(a, t) {
    if (a < 0.01) return; const rr = Math.max(16, H * 0.042), x0 = A.x + A.w * (wide ? 0.6 : 0.66), y0 = Math.max(H * 0.18, HB + rr * 2.2), nm = ['the Muse', 'poet', 'performer', 'you'];
    /* the lodestone */
    ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#3a3a44'; ctx.beginPath(); ctx.moveTo(x0 - rr * 2.4, y0 - rr * 0.4); ctx.lineTo(x0 - rr * 1.2, y0 - rr * 1.8); ctx.lineTo(x0 + rr * 1.4, y0 - rr * 1.6); ctx.lineTo(x0 + rr * 2.2, y0 - rr * 0.2); ctx.lineTo(x0 + rr * 0.8, y0 + rr * 0.9); ctx.lineTo(x0 - rr * 1.6, y0 + rr * 0.7); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(200,210,230,.35)'; ctx.lineWidth = 1; ctx.stroke(); ctx.restore();
    orb(x0, y0 - rr * 0.3, Math.max(4, rr * 0.3), COL.silver, a, t, 'silver'); label(nm[0], x0 + rr * 3.6, y0 - rr * 0.4, a, '500 11px ' + MONO, COL.ink);
    let x = x0, y = y0 + rr * 1.3;
    for (let i = 1; i < 4; i++) { const th = reduce ? 0 : Math.sin(t * 1.1 - i * 0.55) * 0.18 * i / 3; x += Math.sin(th) * rr * 1.8; y += Math.cos(th) * rr * 1.8;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y, 0, x, y, rr * 1.6); g.addColorStop(0, rgba(COL.gold, 0.25 * a * (1 - 0.2 * i))); g.addColorStop(1, rgba(COL.gold, 0)); ctx.fillStyle = g; ctx.fillRect(x - rr * 2, y - rr * 2, rr * 4, rr * 4); ctx.restore();
      ctx.save(); ctx.lineWidth = Math.max(2.5, rr * 0.22); ctx.strokeStyle = rgba(mix([200, 190, 170], COL.grey, i / 4), a); ctx.beginPath(); ctx.ellipse(x, y, rr * 0.62, rr, th, 0, TAU); ctx.stroke();
      ctx.lineWidth = 1; ctx.strokeStyle = rgba([255, 240, 200], 0.6 * a); ctx.beginPath(); ctx.ellipse(x - rr * 0.1, y - rr * 0.1, rr * 0.5, rr * 0.86, th, -2.4, -1); ctx.stroke(); ctx.restore();
      label(nm[i], x + rr * 3.2, y, a * 0.9, '500 11px ' + MONO, COL.ink); }
  }
  function fourFx(a, t, tau, hb) {
    if (a < 0.02) return;
    const L = [[0.3, 0.2, 'apollo', 'Apollo', 'prophecy'], [0.7, 0.2, 'wine', 'Dionysus', 'the rites'], [0.3, 0.42, 'silver', 'the Muses', 'poetry'], [0.7, 0.42, 'rose', 'Aphrodite + Eros', 'love · the best']];
    const dy = Math.max(0, HB + Math.max(5, H * 0.012) * 7 - H * 0.2);
    L.forEach((p, i) => { const lit = reduce ? 1 : clamp(tau * 1.1 - i * 0.9), x = A.x + A.w * p[0], y = H * p[1] + dy, r = Math.max(5, H * 0.012) * (i === 3 ? 1.35 * (1 + 0.3 * hb) : 1);
      orb(x, y, r, COL[p[2]], a * (0.18 + 0.82 * lit), t + i, p[2]); label(p[3], x, y + r * 4 + 12, a * (0.4 + 0.6 * lit), '500 12px ' + MONO, COL.ink); label(p[4], x, y + r * 4 + 28, a * (0.3 + 0.5 * lit), '500 11px ' + MONO, COL.grey); });
  }
  function wheelsFx(G, a, t) {
    if (a < 0.01 || !G) return; const r = Math.min(A.w * 0.2, H * 0.24), cy = H * 0.5, cs = [{ x: A.x + A.w * 0.28, y: cy }, { x: A.x + A.w * 0.72, y: cy }], pts = [];
    const PL = [[0.35, 'gold'], [1.4, 'silver'], [2.3, 'rose'], [3.5, 'ares'], [4.4, 'zeus'], [5.5, 'hera'], [2.9, 'apollo'], [5.0, 'wine']];
    ctx.save(); ctx.lineWidth = 1;
    cs.forEach((c, w) => { const rot = t * 0.03 * (w ? -1 : 1) + w * 0.6;
      const g = ctx.createRadialGradient(c.x, c.y, r * 0.2, c.x, c.y, r * 1.1); g.addColorStop(0, rgba([20, 24, 40], 0.6 * a)); g.addColorStop(1, rgba([20, 24, 40], 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(c.x, c.y, r * 1.1, 0, TAU); ctx.fill();
      ctx.strokeStyle = rgba(COL.ink, 0.55 * a); for (const k of [1, 0.84, 0.62]) { ctx.beginPath(); ctx.arc(c.x, c.y, r * k, 0, TAU); ctx.stroke(); }
      for (let i = 0; i < 72; i++) { const th = rot + i / 72 * TAU, l = i % 6 ? 0.03 : 0.08; ctx.strokeStyle = rgba(COL.ink, (i % 6 ? 0.25 : 0.5) * a); ctx.beginPath(); ctx.moveTo(c.x + Math.cos(th) * r, c.y + Math.sin(th) * r); ctx.lineTo(c.x + Math.cos(th) * r * (1 - l), c.y + Math.sin(th) * r * (1 - l)); ctx.stroke(); }
      for (let i = 0; i < 12; i++) { const th = rot + i / 12 * TAU; ctx.strokeStyle = rgba(COL.ink, 0.3 * a); ctx.beginPath(); ctx.moveTo(c.x + Math.cos(th) * r * 0.62, c.y + Math.sin(th) * r * 0.62); ctx.lineTo(c.x + Math.cos(th) * r * 0.84, c.y + Math.sin(th) * r * 0.84); ctx.stroke(); }
      pts[w] = PL.map(([ang, k]) => { const th = rot + ang + w * 1.3; return { x: c.x + Math.cos(th) * r * 0.73, y: c.y + Math.sin(th) * r * 0.73, col: COL[k], k }; }); });
    ctx.restore();
    for (const [i, j, k] of [[0, 1, 'glide'], [2, 3, 'spark'], [4, 5, 'wave'], [1, 2, 'pulse'], [3, 0, 'glide'], [6, 2, 'pulse'], [7, 4, 'wave']]) beam(pts[0][i], pts[1][j], k, mix(pts[0][i].col, pts[1][j].col, 0.5), 0.6 * a, t);
    for (const w of [0, 1]) for (const p of pts[w]) orb(p.x, p.y, Math.max(3, r * 0.035), p.col, a, t + p.x, p.k);
    const u = (t / 2.6) % 1; const pf = Math.max(16, H * 0.03); label(PHR[reduce ? 0 : Math.floor(t / 2.6) % PHR.length], A.x + A.w / 2, Math.max(H * 0.14, HB + pf * 0.9 + 8), a * (reduce ? 1 : Math.sin(u * Math.PI)), 'italic 400 ' + Math.max(16, H * 0.03).toFixed(0) + 'px ' + FONT, COL.ink);
  }
  function crowdFx(a, t, gy) {
    if (a < 0.02) return; ctx.save();
    for (let i = 0; i < 9; i++) { const sp = 18 + 14 * rnd(i + 5), x = ((rnd(i) * W * 1.4 - t * sp) % (W * 1.4) + W * 1.4) % (W * 1.4) - W * 0.2, y = (gy || H * 0.86) - H * (0.02 + 0.06 * rnd(i + 20)), h = H * (0.16 + 0.06 * rnd(i + 9));
      ctx.fillStyle = rgba([18, 18, 14], 0.85 * a); ctx.beginPath(); ctx.arc(x, y - h, h * 0.09, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(x - h * 0.12, y - h * 0.88); ctx.lineTo(x + h * 0.12, y - h * 0.88); ctx.lineTo(x + h * 0.15 + Math.sin(t * 4 + i) * h * 0.04, y); ctx.lineTo(x - h * 0.15 - Math.sin(t * 4 + i) * h * 0.04, y); ctx.fill(); }
    ctx.restore();
  }

  /* ---------- a figure, lit by its place and its god ---------- */
  const tmp = document.createElement('canvas'), tx = tmp.getContext('2d');
  function drawFig(Sh, ox, oy, alpha, w, lights) {
    if (!Sh || alpha < 0.01) return;
    if (tmp.width < Sh.c.width || tmp.height < Sh.c.height) { tmp.width = Math.max(tmp.width, Sh.c.width); tmp.height = Math.max(tmp.height, Sh.c.height); }
    const cw = Sh.c.width, ch = Sh.c.height, k = cw / Sh.w;
    tx.setTransform(1, 0, 0, 1, 0, 0); tx.globalCompositeOperation = 'source-over'; tx.clearRect(0, 0, cw, ch);
    tx.fillStyle = rgba(w.body, 1); tx.fillRect(0, 0, cw, ch); tx.globalCompositeOperation = 'destination-in'; tx.drawImage(Sh.m, 0, 0, cw, ch);
    ctx.globalAlpha = alpha * w.bodyA; ctx.drawImage(tmp, 0, 0, cw, ch, ox, oy, Sh.w, Sh.h); ctx.globalAlpha = 1;
    tx.globalCompositeOperation = 'source-over'; tx.clearRect(0, 0, cw, ch);
    tx.fillStyle = rgba(w.base, w.baseA); tx.fillRect(0, 0, cw, ch);
    tx.globalCompositeOperation = 'lighter';
    for (const L of lights) {
      if (L.a < 0.01) continue;
      if (L.dir) { const g = tx.createLinearGradient((L.x0 - ox) * k, (L.y0 - oy) * k, (L.x1 - ox) * k, (L.y1 - oy) * k); g.addColorStop(0, rgba(L.col, 0)); g.addColorStop(1, rgba(L.col, L.a)); tx.fillStyle = g; tx.fillRect(0, 0, cw, ch); continue; }
      const lx = (L.x - ox) * k, ly = (L.y - oy) * k, g = tx.createRadialGradient(lx, ly, 0, lx, ly, L.r * k);
      g.addColorStop(0, rgba(mix(L.col, COL.white, 0.35), L.a)); g.addColorStop(0.5, rgba(L.col, L.a * 0.55)); g.addColorStop(1, rgba(L.col, 0));
      tx.fillStyle = g; tx.fillRect(0, 0, cw, ch);
    }
    tx.globalCompositeOperation = 'destination-in'; tx.drawImage(Sh.c, 0, 0);
    ctx.globalAlpha = alpha; ctx.drawImage(tmp, 0, 0, cw, ch, ox, oy, Sh.w, Sh.h); ctx.globalAlpha = 1;
  }

  /* where the pair stand, for one beat */
  const GROUND = { tree: 'tree', dusk: 'dusk' };
  function place(i, d, swap) {
    if (BEATS[i].fig < 0.01) return null;
    const b = BEATS[i], L = sheet(i, 'L'), Bf = sheet(i, 'B');
    if (!L || !Bf) return null;
    const cx = A.x + A.w * 0.5;
    let gap, lx, ly, bx, by, gy = null;
    if (b.pose === 'stand') { gap = A.w * (wide ? 0.2 : 0.06); lx = cx - gap / 2 - L.w; bx = cx + gap / 2; ly = H - L.h + H * 0.02; by = H - Bf.h + H * 0.02;
      if (swap > 0.001) { const s2 = L.lay.scale; lx = lerp(lx, cx - 0.14 * s2, swap); bx = lerp(bx, cx - (Bf.w - 0.14 * Bf.lay.scale), swap); } }
    else if (b.pose === 'seat') { gy = sets.tree.gy; gap = A.w * lerp(0.3, -0.04, d); lx = cx - gap / 2 - L.w; ly = gy - L.an.ground;
      if (b.bpose === 'bust') { bx = cx + A.w * 0.05; by = gy - H * 0.2 - Bf.h * 0.93; } else { bx = cx + gap / 2; by = gy - Bf.an.ground; } }
    else { const top = sets.party.fy - H * 0.11; gap = A.w * 0.1; lx = cx - gap / 2 - L.w; bx = cx + gap / 2; ly = top - L.an.ground; by = top - Bf.an.ground; }
    const Pt = (S2, ox, oy, key) => ({ x: ox + S2.an[key].x, y: oy + S2.an[key].y });
    return { L, B: Bf, lx, ly, bx, by, gy, le: Pt(L, lx, ly, 'eye'), be: Pt(Bf, bx, by, 'eye'), lc: Pt(L, lx, ly, 'heart'), bc: Pt(Bf, bx, by, 'heart'), ls: Pt(L, lx, ly, 'shoulder'), lb: Pt(L, lx, ly, 'back'), cx, pose: b.pose };
  }

  /* the place's light on a figure */
  function placeLights(set, al, G) {
    const out = [], s = sets[set];
    if (set === 'night') out.push({ dir: 1, x0: W * 0.2, y0: H, x1: W, y1: 0, col: [150, 170, 230], a: 0.22 * al });
    if (set === 'tree') out.push({ dir: 1, x0: G.cx, y0: H, x1: s.sun.x, y1: s.sun.y, col: [255, 214, 140], a: 0.55 * al });
    if (set === 'dusk') { out.push({ dir: 1, x0: A.x, y0: H * 0.4, x1: s.sun.x, y1: s.sun.y, col: [255, 160, 130], a: 0.45 * al }); out.push({ x: s.venus.x, y: s.venus.y, r: H * 0.5, col: [255, 220, 230], a: 0.12 * al }); }
    if (set === 'party') for (const [lx, ly] of s.lamps) out.push({ x: lx, y: ly, r: H * 0.7, col: [255, 160, 80], a: 0.42 * al });
    if (set === 'now') out.push({ dir: 1, x0: G.cx, y0: 0, x1: G.cx, y1: H, col: [140, 160, 230], a: 0.3 * al });
    return out;
  }
  const BASE = { night: [196, 204, 236], tree: [150, 150, 112], heaven: [230, 220, 190], party: [150, 110, 90], now: [150, 160, 210], dusk: [190, 150, 170] };
  const BODY = { night: [10, 10, 18], tree: [16, 18, 10], heaven: [20, 18, 30], party: [22, 10, 8], now: [8, 10, 20], dusk: [18, 12, 18] };

  /* ---------- state ---------- */
  const S = Object.assign({}, Z, { col: COL.gold.slice(), d: 0.35, crowd: 0, dd: 0 });
  let now = 0, running = true, god = null, crowd = false, dist = 0.35, dTouched = false, dUser = 0, flight = null, drag = false;
  const homes = {};
  const colOf = (k) => (k === 'god' ? (god ? GODS[god].col : COL.rose) : COL[k]);
  const kindAt = (b) => (b.col === 'god' ? (god || 'rose') : b.col);

  /* ---------- one frame ---------- */
  function draw(t, dt) {
    const k = reduce ? 1 : 1 - Math.exp(-dt * 6);
    pos = reduce ? posT : lerp(pos, posT, 1 - Math.exp(-dt * 9));
    const i0 = clamp(Math.floor(pos), 0, BEATS.length - 1), i1 = clamp(i0 + 1, 0, BEATS.length - 1), f = ease(clamp(pos - i0)), b0 = BEATS[i0], b1 = BEATS[i1];
    const bN = f < 0.5 ? b0 : b1, tau = reduce ? 5 : t - (stepStart[cur] || 0);
    for (const key of NUM) S[key] = lerp(S[key], lerp(b0[key], b1[key], f), k);
    S.col = mix(S.col, mix(colOf(b0.col), colOf(b1.col), f), k);
    const ctlOn = (c) => (b0.ctl === c ? 1 - f : 0) + (b1.ctl === c ? f : 0);
    S.d = lerp(S.d, lerp(0.35, dist, ctlOn('dist')), k);
    S.crowd = lerp(S.crowd, crowd ? ctlOn('crowd') : 0, k);
    const dT = S.daimon > 0.02 ? (ctlOn('daimon') > 0.5 && dTouched ? dUser : reduce ? 0.25 : 0.25 - 0.25 * Math.cos(tau * 0.7)) : 0;
    S.dd = lerp(S.dd, dT, reduce ? 1 : Math.min(1, k * 1.6));
    const sw = {}; for (const n of SETN) sw[n] = (b0.set === n ? 1 - f : 0) + (b1.set === n ? f : 0);
    const kn = reduce ? 0.5 : knock(t), hb = reduce ? 0.5 : heart(t), c = S.col, kind = kindAt(bN), pulse = kind === 'rose' ? hb : kn;
    const div = 1 - S.crowd;

    ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    HB = lerp(hbOf(b0), hbOf(b1), f);
    ctx.fillStyle = '#0b0a10'; ctx.fillRect(0, 0, W, H);
    /* the climb to heaven moves the camera: the place drops away below as heaven comes down */
    const climb = (b0.set === 'heaven' || b1.set === 'heaven') && b0.set !== b1.set ? (b1.set === 'heaven' ? f : 1 - f) : (bN.set === 'heaven' ? 1 : 0);
    const shift = (n) => (n === 'heaven' ? -(1 - climb) * H * 0.55 : (b0.set === 'heaven' || b1.set === 'heaven') ? climb * H * 0.55 : 0);
    for (const n of SETN) if (sw[n] > 0.005) { ctx.save(); ctx.translate(0, shift(n)); ctx.globalAlpha = sw[n]; ctx.drawImage(sets[n].bg, 0, 0, W, H); ctx.globalAlpha = 1; if (sets[n].back) sets[n].back(ctx, reduce ? 1.3 : t, sw[n]); ctx.restore(); }
    if (sw.heaven > 0.01) { ctx.save(); ctx.translate(0, shift('heaven')); sets.heaven.draw(ctx, reduce ? 1.3 : t, sw.heaven); ctx.restore(); }

    /* the panels on their pots, turning into view */
    for (const [bb, a] of [[b0, 1 - f], [b1, f]]) if (bb.panel && a > 0.01) {
      const hi = bb.hi && wide, kr = bb.vessel === 'krater' || hi;
      let pw = wide ? (hi ? Math.min(A.w * 0.36, H * 0.4) : Math.min(A.w * (kr ? 0.4 : 0.44), H * (kr ? 0.46 : 0.5))) : W * (kr ? 0.56 : 0.58);
      let pcy = wide ? H * (hi ? 0.24 : kr ? 0.3 : 0.46) : H * (kr ? 0.3 : 0.4);
      const pcx = wide ? A.x + A.w * (bb.hiX || (kr ? 0.5 : 0.66)) : A.x + A.w * 0.5;
      const AR = PANELS.PH / PANELS.PW, up = kr ? 0.74 : 1.22, dn = 1.04, top0 = hbOf(bb) + (wide ? 16 : 10), bot0 = H * (wide ? 0.97 : 0.985);
      if (pcy - up * pw * AR < top0) pcy = top0 + up * pw * AR;
      if (pcy + dn * pw * AR > bot0) { pw = Math.min(pw, (bot0 - top0) / ((up + dn) * AR)); pcy = top0 + up * pw * AR; }
      const e = ease(clamp(a * 1.25 - 0.1));
      PANELS.show(ctx, bb.panel, pcx, pcy, pw, e, (1 - e) * (bb === b0 ? -0.5 : 0.5), t, kr ? 'krater' : 'amphora');
    }

    /* the pair */
    const G0 = place(i0, S.d, S.swap), G1 = place(i1, S.d, S.swap), G = (f > 0.5 ? G1 : G0) || G0 || G1;
    const panelA = (b0.panel && !b0.hi ? 1 - f : 0) + (b1.panel && !b1.hi ? f : 0);
    if (G && S.fig > 0.01) {
      for (const [g, a, bi] of [[G0, 1 - f, i0], [G1, f, i1]]) if (g && BEATS[bi].pose === 'recline' && a > 0.01) {
        const top = sets.party.fy - H * 0.11;
        sets.party.couch(ctx, g.lx + g.L.w * 0.86, top + H * 0.004, g.L.w * 1.08, 1, a * sw.party);
        sets.party.couch(ctx, g.bx + g.B.w * 0.14, top + H * 0.004, g.B.w * 1.08, -1, a * sw.party);
      }
      if (S.plinth > 0.01) for (const [g, a, bi] of [[G0, 1 - f, i0], [G1, f, i1]]) if (g && BEATS[bi].bpose === 'bust') pedestal(g, a * S.plinth);
      const dim = (1 - panelA * (wide ? 0.1 : 0.5)) * S.fig;
      const wsum = (tab) => { const o = [0, 0, 0]; let tot = 0; for (const n of SETN) { const w = sw[n]; tot += w; for (let q = 0; q < 3; q++) o[q] += tab[n][q] * w; } return tot > 0 ? o.map((v) => v / tot) : tab.night; };
      const base = wsum(BASE), body = wsum(BODY);
      const between = ease(clamp(S.dd * 2)) * S.daimon, inL = S.orbIn * (1 - between) * div;
      for (const [g, a] of [[G0, 1 - f], [G1, f]]) {
        if (!g || a < 0.01) continue;
        const lit = []; for (const n of SETN) if (sw[n] > 0.01) lit.push(...placeLights(n, sw[n], g));
        const jx = S.crowd > 0.02 ? (rnd(Math.floor(t * 12)) - 0.5) * 3.2 * S.crowd : 0;
        drawFig(g.L, g.lx + jx, g.ly, a * dim, { base: mix(base, COL.grey, S.crowd * 0.6), baseA: 0.46, body, bodyA: 0.88 }, [...lit,
          { x: g.lc.x, y: g.lc.y, r: g.L.w * (0.9 + 0.5 * S.rays), col: c, a: (0.85 + 0.15 * pulse) * inL },
          { x: g.le.x, y: g.le.y, r: g.L.w * 0.3, col: c, a: 0.55 * Math.max(S.stream, S.mirror) * div },
          { x: g.ls.x, y: g.ls.y, r: g.L.w * 0.3, col: [255, 240, 220], a: 0.5 * S.teeth * div * (0.5 + 0.5 * kn) },
          { x: g.lc.x, y: g.lc.y, r: g.L.w * 1.5, col: COL.white, a: 0.75 * S.blaze * div * (0.7 + 0.3 * kn) }]);
        const marble = S.marble * (g.pose === 'seat' && BEATS[g === G0 ? i0 : i1].bpose === 'bust' ? 1 : 0);
        drawFig(g.B, g.bx, g.by, a * S.bel * dim, { base: mix(base, [244, 238, 226], marble), baseA: lerp(0.42, 0.75, marble), body: mix(body, [70, 66, 60], marble), bodyA: 0.88 }, [...lit,
          { x: g.bc.x, y: g.bc.y, r: g.B.w * 0.9, col: c, a: 0.75 * S.flood },
          { x: g.bc.x, y: g.bc.y, r: g.B.w * 0.5, col: mix(c, COL.pale, 0.5), a: 0.45 * S.mirror },
          { x: g.be.x, y: g.be.y, r: g.B.w * 0.32, col: c, a: 0.45 * Math.max(S.stream, S.mirror) * div },
          { x: g.bc.x, y: g.bc.y, r: g.B.w * 0.8, col: c, a: 0.2 * S.rays * S.orbIn }]);
      }
      /* what passes between them */
      const s = G.L.w;
      wings(G.ls, G.L.lay.scale * 1.1, S.wings, c, div * S.fig, t, false);
      if (S.beam > 0.01) beam(G.lc, G.bc, god ? GODS[god].beam : 'glide', c, S.beam * S.bel * div * 0.9, t);
      stream(G.be, G.le, s * 0.04, mix(c, COL.white, 0.25), S.stream * S.bel * div, t, Math.round(50 + 70 * S.d), s * 0.07, 0.22, 11);
      stream(G.le, G.be, -s * 0.05, mix(c, COL.pale, 0.6), S.mirror * S.bel, t, 40, s * 0.06, 0.2, 400);
      if (between > 0.05) { const O = { x: lerp(G.lc.x, (G.lc.x + G.bc.x) / 2, between), y: lerp(G.lc.y, Math.min(G.le.y, G.be.y) + s * 0.1, between) };
        stream(G.lc, O, s * 0.05, c, between, t, 18, s * 0.06, 0.3, 800); stream(O, G.bc, s * 0.05, c, between, t, 18, s * 0.06, 0.3, 900);
        stream(G.bc, O, -s * 0.05, COL.pale, between * 0.7, t, 14, s * 0.06, 0.26, 1000); stream(O, G.lc, -s * 0.05, COL.pale, between * 0.7, t, 14, s * 0.06, 0.26, 1100); }
      teeth(G.ls, s, S.teeth * div, t);
      sparksOut(G.lc, s, c, S.sparks * div, t);
      if (S.rays > 0.02) rays(G.lc, s, c, S.rays * div, t, kn);
      if (S.blaze > 0.02) rays(G.lc, s * 1.2, mix(c, COL.white, 0.6), S.blaze * div, t, kn);
      if (S.swap > 0.12 && S.swap < 0.88) beam({ x: G.cx, y: H * 0.2 }, { x: G.cx, y: H }, 'spark', COL.zeus, Math.sin(S.swap * Math.PI), t);
      if (S.fly > 0.02) { const bx2 = lerp(G.lc.x, G.bc.x, 0.5 + Math.sin(t * 0.4) * 0.3), by2 = Math.min(G.le.y, G.be.y) - H * 0.06 + Math.sin(t * 1.3) * H * 0.03; butterfly(bx2, by2, Math.max(10, s * 0.07), c, S.fly, t); }
      /* the orb */
      const drift = sw.tree + sw.dusk > 0.5 ? { x: A.x + A.w * (0.52 + Math.sin(t * 0.4) * 0.12), y: H * (0.24 + Math.cos(t * 0.33) * 0.04) } : { x: G.cx + Math.sin(t * 0.5) * A.w * 0.03, y: G.le.y - H * 0.04 + Math.cos(t * 0.37) * H * 0.02 };
      const e = ease(clamp(S.orbIn)), M = { x: (G.lc.x + G.bc.x) / 2, y: Math.min(G.le.y, G.be.y) + s * 0.1 };
      const ox = lerp(lerp(drift.x, G.lc.x, e), M.x, between), oy = lerp(lerp(drift.y, G.lc.y, e), M.y, between), r = Math.max(4, s * 0.05) * (1 + 0.18 * pulse);
      orb(ox, oy, r, c, div * S.orbA * S.fig, t, kind);
      if (S.mirror > 0.02) { orb(G.bc.x, G.bc.y, r * 0.8, mix(c, COL.pale, 0.5), 0.45 * S.mirror * S.bel, t + 3, kind); label('ἀντέρως', G.bc.x, G.bc.y - r * 4.6, S.mirror * S.bel, '700 ' + Math.max(14, s * 0.06).toFixed(0) + 'px ' + FONT, COL.pale); }
      if (S.daimon > 0.05) { label(between < 0.3 ? 'ἔνθεος' : 'δαίμων', ox, oy - r * 4.6, S.daimon, '700 ' + Math.max(15, s * 0.065).toFixed(0) + 'px ' + FONT, COL.gold); if (between >= 0.3) label('μεταξύ · between', ox, oy + r * 4.8 + 6, S.daimon * 0.85, '500 11px ' + MONO, COL.ink); }
      homesFx(G, t);
    }
    chainFx(S.chain, t);
    fourFx(S.four, t, tau, hb);
    wheelsFx(G, S.wheels, t);

    for (const n of SETN) if (sw[n] > 0.005 && n !== 'heaven') { ctx.save(); ctx.translate(0, shift(n)); ctx.globalAlpha = sw[n]; ctx.drawImage(sets[n].fg, 0, 0, W, H); ctx.globalAlpha = 1; sets[n].draw(ctx, reduce ? 1.3 : t, sw[n], S.cic); ctx.restore(); }
    crowdFx(S.crowd, t, sets.tree.gy);
    /* lightning: the flash in the bumper before Semele */
    const flash = b1.flash && b1 !== b0 ? Math.pow(Math.sin(f * Math.PI), 6) : 0;
    if (flash > 0.01 && !reduce) { beam({ x: A.x + A.w * 0.7, y: -10 }, G ? G.lc : { x: A.x + A.w / 2, y: H * 0.7 }, 'spark', COL.white, flash, t); ctx.fillStyle = rgba([235, 242, 255], 0.55 * flash); ctx.fillRect(0, 0, W, H); }
    /* the lamps come up: a dip into the dark on the way into the party */
    const dip = b0.set !== b1.set && b1.set === 'party' ? Math.sin(f * Math.PI) * 0.6 : 0;
    if (dip > 0.01) { ctx.fillStyle = rgba([6, 4, 6], dip); ctx.fillRect(0, 0, W, H); }
    /* the chosen god's light over the whole scene */
    const tintA = (god ? 1 : 0) * ((b0.col === 'god' ? 1 - f : 0) + (b1.col === 'god' ? f : 0));
    if (tintA > 0.01) { ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = rgba(GODS[god].col, 0.55 * tintA); ctx.fillRect(0, 0, W, H); ctx.restore(); }
    if (!G && S.fig > 0.2) label('drawing the figures…', A.x + A.w / 2, H * 0.6, 0.6, '500 11px ' + MONO, COL.grey);
    if (wide) { const g = ctx.createLinearGradient(W * 0.52, 0, W * 0.66, 0); g.addColorStop(0, 'rgba(11,10,16,0)'); g.addColorStop(1, 'rgba(11,10,16,.88)'); ctx.fillStyle = g; ctx.fillRect(W * 0.52, 0, W * 0.48, H); }
  }
  /* the four gods waiting to be chosen */
  function homesFx(G, t) {
    if (S.choose < 0.02) return; const r = Math.max(6, H * 0.014);
    GKEYS.forEach((g, i) => { const x = A.x + A.w * (0.2 + 0.2 * i), y = Math.max(H * 0.17, HB + r * 6), sel = god === g; homes[g] = { x, y };
      orb(x, y, r, GODS[g].col, S.choose * (sel ? 0.22 : 1), t + i * 1.7, g); label(GODS[g].name, x, y + r * 4 + 14, S.choose, '500 12px ' + MONO, sel ? GODS[g].col : COL.ink); });
    if (flight) { const u = clamp((now - flight.t0) / 0.7); if (u < 1) { const e2 = ease(u); orb(lerp(flight.x, G.lc.x, e2), lerp(flight.y, G.lc.y, e2) - Math.sin(u * Math.PI) * H * 0.1, r * 1.2, flight.col, 1, t, flight.k); } else flight = null; }
  }

  const stepStart = {};
  function frame(ts) {
    const t = ts / 1000, dt = Math.min(0.05, Math.max(0.001, t - now)); now = t;
    if (stepStart[cur] == null) stepStart[cur] = t;
    if (sets.night) draw(reduce ? 1.3 : t, dt);
    if (!reduce && running) requestAnimationFrame(frame);
  }
  const redraw = () => { if (reduce) frame(performance.now()); };

  /* ---------- controls ---------- */
  function choose(g) {
    if (god === g) return; const h = homes[g]; god = g; if (h && !reduce) flight = { x: h.x, y: h.y, col: GODS[g].col, k: g, t0: now };
    $$('.god').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.g === g))); redraw();
  }
  const dEl = $('#dist'); if (dEl) dEl.addEventListener('input', (e) => { dist = e.target.value / 100; redraw(); });
  const cEl = $('#crowd'); if (cEl) cEl.addEventListener('click', (e) => { crowd = !crowd; e.currentTarget.setAttribute('aria-pressed', String(crowd)); redraw(); });
  $$('.god').forEach((b) => b.addEventListener('click', () => choose(b.dataset.g)));
  const mEl = $('#daim'); if (mEl) mEl.addEventListener('input', (e) => { dTouched = true; dUser = e.target.value / 200; redraw(); });
  function dragTo(e) { const r = cv.getBoundingClientRect(); dTouched = true; dUser = clamp((e.clientX - r.left - A.x - A.w * 0.25) / (A.w * 0.5)) * 0.5; if (mEl) mEl.value = Math.round(dUser * 200); redraw(); }
  cv.addEventListener('pointerdown', (e) => {
    const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, b = BEATS[cur] || {};
    if (b.ctl === 'choose') { for (const g of GKEYS) { const h = homes[g]; if (h && Math.hypot(x - h.x, y - h.y) < 34) { choose(g); return; } } }
    if (b.ctl === 'daimon') { drag = true; try { cv.setPointerCapture(e.pointerId); } catch (_) {} dragTo(e); }
  });
  cv.addEventListener('pointermove', (e) => { if (drag) dragTo(e); });
  for (const ev of ['pointerup', 'pointercancel']) cv.addEventListener(ev, () => { drag = false; });

  function start() {
    build(); onScroll(); pos = posT; plan();
    window.addEventListener('scroll', onScroll, { passive: true });
    let rt = 0; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { build(); onScroll(); redraw(); }, 150); });
    if ('IntersectionObserver' in window) new IntersectionObserver((en) => { const v = en[0].isIntersecting; if (v && !running && !reduce) { running = true; requestAnimationFrame(frame); } running = v; }).observe(stage);
    if (reduce) frame(performance.now()); else requestAnimationFrame(frame);
  }
  const fonts = document.fonts && document.fonts.load ? Promise.all([document.fonts.load("600 16px 'Literata'", 'ἔνθεος ΚΑΣΑΝΔΡΑ'), document.fonts.ready]) : Promise.resolve();
  Promise.race([fonts, new Promise((r) => setTimeout(r, 2000))]).then(start);
})();
