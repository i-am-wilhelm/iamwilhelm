# First-eight illustration pass: the ledger

Every upgrade and addition left from "Illustration Audit: The First Eight
Scrollies" after the repairs in PR #64. One commit per item; each line is
ticked with its commit hash as it lands. An item that cannot be done well
stays unticked with one line saying why. A later session resumes from here.

Branches: `art/01-pretty-toy` … `art/08-dual-thing`, each cut from the one
before. One PR and one preview per page.

## Shared kit (`src/scripts/scroll-art/`)

- [x] A stroke helper that reveals a path by progress, with underglow. (`18a35d0`)
- [x] A flame routine: a tongue shape with flicker, a wick, a halo. Used by PHARMAKON, The Keeper, The Only Sighted One and True Amazons. (`64949d0`)
- [x] A narcissus: trumpet corona, six tepals with a midrib, a nodding neck, strap leaves. Used by The Pretty Toy and The Unseen One. (`639af6b`)
- [x] Constellation helper: real star positions joined by fine lines. Used for Pisces, Virgo and Aries. (`6ac87e8`)

## 1. The Pretty Toy (`art/01-pretty-toy`)

- [x] Replace the six-petal daisy and its flipped copy with the kit narcissus. (`0cf07f7`)
- [x] Scale: let the flower grow through the first sections until it holds the page. (`e4ddcf4`)
- [x] Pool: a bank with grasses and a reflected sky, so the surface reads as water. As the depth rail drops, show what lies under the surface. (`4aabe2f`)
- [x] The bulb and roots below the waterline, revealed as the page sinks ("a body that lives underground and sends up one bright surface"). (`4c35510`)
- [x] Reflection diverges from the flower: a girl's face in the kalykōpis section ("a flower for a face"), the twin sister's in the didymē section. (`73afe03`)
- [x] Two reaching gestures, at the line that calls the kore's reach and the kouros's reach one gesture: a girl's hands reaching down to the flower above the waterline, a boy's reaching to the reflection below it, mirrored. (`34218a8`)
- [x] A hundred heads from one root: the bloom multiplying into a cluster in the athyrma section. (`43651b2`)
- [x] The ground opening: a fissure spreading from the stem at "Then the ground opens". (`e361959`)
- [x] Thespiae: a sword at a doorway, and the flower rising from a drop of blood in the water. (`242b8a5`)
- [x] The garland of the Two Goddesses, and Arcturus low on the horizon, in the narkē section. (`e4751cd`)
- [x] The marble boy: a pale statue figure bent over the pool at "like a statue cut from Parian marble", still there in the dark water at the bottom of the page for the Styx. (`95d9487`)

## 2. The Unseen One Pleads His Case (`art/02-unseen-one`)

- [x] The hall of asphodel runs full-bleed and taller. It is 576px wide on a 1440 screen today (`.descent .hall-of-asphodel`). (`b37f48e`)
- [x] The narcissus band under the title: kit flowers at readable contrast, then the press and fade the page already intends. (`c5478dd`)
- [x] Throne: mass in place of outlined boxes. A tall back, arms, a stepped dais, a larger bloom of sourceless light behind it. (`940e0be`)
- [x] Asphodel: near rows drawn as spikes with star flowers, dots kept for the distance. (`6d8a38a`)
- [x] Seeds: a wet highlight and a translucent aril around the stone. A stain stays where each taken seed sat. (`f686459`)
- [x] Mirror: a silvered edge and a dim reflection of the hall's lights behind the word. (`83c5099`)
- [x] The pomegranate at the title: a split fruit with its chambers, six seeds lit. Each seed taken leaves an empty socket. (`a450c15`)
- [x] The procession: shades walking the aisle, each setting a pressed flower down at the river ("with the hillside still in their hands"). (`694fb4b`)
- [x] The metamorphosis, part III: a stem and root line growing downward beside the lines, ending in the throne's outline at "That was the throne arriving". (`867bbc6`)
- [x] The gate and the ledger, faint, behind "I keep the ledger where the whole world's losing goes". (`34ac13f`)
- [x] The half year: a twelve-part ring with six parts lit at "Six seeds. Six months." (`4f21fb8`)
- [x] Elysium: one house with a lit window beside a river at "one house, no audience, no rain". (`47dd776`)

## 3. True Amazons (`art/03-true-amazons`)

- [x] Arrowhead: model the three-bladed socketed bronze point in `ScythianBlade.astro`, with layered states: a wet venom sheen with a drip, verdigris creeping in from the edges, adder-pattern paint on the shaft (step VIII describes it). (`ad4668a`)
- [x] Step II, the law: the archer mounted, recurve bow, trousers, pointed cap, in vase-painting silhouette. Each enemy falls when struck. (`3a7ab2b`)
- [x] Step II: a map of the Thermodon, the drift across the Black Sea, and the Maeotian marsh. (`b542d95`)
- [x] Step III: a kurgan in section (mound, chamber, burial with bow and quiver), opened by the existing "Open the mounds" button. (`ff482e6`)
- [x] Step IV, the recipe: vipers, blood and dung visibly going into the pot, and the contents changing over the days of the counter. (`296640d`)
- [x] Step V, the test: a double-curved Scythian bow that bends as it is strung, and the belt beside it. (`7006c94`)
- [x] Step V: Echidna, half nymph, half speckled snake, in her cave. (`c351c9f`)
- [x] Step VI, the hearth: an infant in the embers with flame tongues by night, an anointing hand by day, a figure in the doorway for the interruption. (`43ee225`)
- [x] Step VII: Medusa's head with the left and right veins running down to the two vials. (`79276f3`)
- [x] Step VII: the patient as a human figure in the step II silhouette style. (`3e0b561`)
- [x] Step VIII, the portrait: individual strands that take the dye root to tip as the slider moves, iodine-dark through bruise-purple to rust-green. (`c4c9e8f`)

## 4. The Only Sighted One (`art/04-only-sighted-one`)

- [x] Eagle: redraw as a raptor. Long fingered primaries, head and hooked beak, fanned tail, a wingbeat. It reads as a plus sign today. (`56a714d`)
- [x] Its flight: a circling descent, a landing at "the eagle takes exactly the two faculties", a lift-off at dusk. (`9e6b35b`)
- [x] Prometheus: a body with weight in place of the stick figure. Arms pulled wide, head turned to the valley. (`257884f`)
- [x] Chains: links, pins in the rock, a glint from the ember, in place of the two hairlines. (`83d8e9a`)
- [x] Liver: draw the organ. Eaten down through each day section and grown back at night, in step with the Devoured and Restored gauge. (`13fea25`)
- [x] The liver as mirror in the Timaeus section: polished and bright, small images playing across its surface. (`34ac800`)
- [x] Massif: strata lines, a snow line, a dawn rim light on the east edges. The outline should stop reading as a staircase. (`76dec02`)
- [x] Sky: a sun travelling its arc by day and a moon by night. (`acbeead`)
- [x] Mecone: the two portions, bones dressed in bright fat and meat hidden in the stomach. (`d247486`)
- [x] The stolen fire: a fennel stalk with a spark inside, carried down the slope. (`3e4f006`)
- [x] The valley: hearth lights appearing below as fire reaches people, each inside a soft blur for the blind hopes section. (`b0aa59f`)
- [x] The two endings: Heracles' arrow in flight on the Hesiod side; rock closing over an empty ledge on the Kafka side. (`dc004a2`)

## 5. Equal Volume (`art/05-equal-volume`)

- [x] Vessel: throwing rings, a lighter unglazed foot, a rim highlight, an uneven hand-built lip ("stoneware, hand-built, fired once"). (`0296fb7`)
- [x] Cracks: branching, starting hairline at the rim and running on with each hand that reaches in. (`da4820b`)
- [x] Shards: thickness, a jagged break edge, a pale inner face. (`8f55661`)
- [x] Kintsugi: gold routed along the same branched cracks, a raised bead, a glint that travels the seam while the reader holds. (`8c4cf2c`)
- [x] The little one: head, shoulders and a hand holding the lantern, at child proportions. (`9878d84`)
- [x] Hands: cupped hands arriving from the mirrors, each lifting a cupful so the level visibly drops. (`2cd0f08`)
- [x] The descent: rock strata sliding upward in the lantern's light, ending on a level bedrock line at "So the floor is yours now". (`4c94fd7`)
- [x] The coat: a small coat shape set down when "hand it back" is pressed. (`696dc03`)
- [x] Deep water: a water surface rising across the hall floor with a rail going under, for the lines about deep water and letting go of the rail. (`d13de80`)
- [x] Through the windows: a horizon, a tree line or moving cloud, and two or three small figures entering at "your children find a hall with light in it". (`40800c4`)

## 6. The Keeper and the Flame (`art/06-keeper-and-flame`)

- [x] Sea: slow swell lines, a visible horizon, foam where the water meets the headland. (`bcccc52`)
- [x] Tower: gallery rail, lantern-room glazing bars, a door, a few lit window slits, carried through the night scenes. (`bff1892`)
- [x] Beam: volumetric falloff and drifting haze motes inside the cone. (`68133a3`)
- [x] Flame: a wick and flame shape inside the glow, pulsing on the heartbeat timing already coded. (`709f464`)
- [x] Dawn: a sun disc lifting off the horizon, the beam fading into it. (`dd670f5`)
- [x] The lens: a Fresnel bullseye around the flame, its rings catching light as the wheel of suns opens. The Seen piece How to Throw a Flame Twenty Miles has the ring geometry. (`dfa79f7`)
- [x] Ships: two or three hull lights crossing the horizon, each brightening as the beam passes ("the ships will know you only as the shining"). (`701fe7b`)
- [x] Weather: a fog bank, rain streaks and a rougher sea for "arrive like weather" and "storms that drown the lamps of open country". (`f60680e`)
- [x] Salt-fogged panes: at "She lives in the glass heart of the tower", a close view through wet glass with the red flame behind it. (`1fefb1a`)
- [x] The Ram: Aries drawn into the stars at "a ram's heart". (`7bbfcc3`)
- [x] The stairs: a spiral stair cutaway inside the tower for the liturgy lines, one tread lighting per command. (`f8c6642`)

## 7. PHARMAKON (`art/07-pharmakon`)

- [x] Moon: maria and limb shading. In section I the hairline opens into a psalter gutter ("split down the spine like a psalter"). (`a008734`)
- [x] Fumigation: curl-noise smoke ribbons rising from one censer point, violet to gold on the state the page already tracks, in place of the blurred circles. (`3d23556`)
- [x] Veil: gauze of fine warp and weft threads with slow fold waves that part around the pointer. (`b9c4afb`)
- [x] Flames: kit flames for her own flame, the torch and the two hearth fires. (`9f00f71`)
- [x] Pool: a softened top edge, faint star reflections, each ripple bending the moon track as it passes. (`76081a1`)
- [x] The Fish and the Maiden: Pisces and Virgo either side of the moon, their lines drawn in as that stanza arrives. (`d9ea4d2`)
- [x] The two vials: small glass vials, violet and gold, that tilt when tipped. Drops fall from empty air today. (`a470bb9`)
- [x] Medea: a face that resolves in the smoke in section III. High cheekbones, purple stain under the eyes and at the mouth, purple-stained hair, warm and faintly terrifying. (`27eedd1`)
- [x] The shed snake skin in the grass, section III. (`066062b`)
- [x] The ladder of the spine, section IV: vertebrae as rungs, one lighting per line of the litany from instep to collarbone. (`22d3fc7`)
- [x] Two altars facing each other, section V. (`91c2b3f`)
- [x] The long stair up, section VI: a stepped silhouette lit from behind by the existing torch glow. (`6300ce0`)
- [x] A coin glint in the pool at "like a coin of gold". (`3e55ebc`)

## 8. The Dual Thing (`art/08-dual-thing`)

`dual-thing-plasma` is in main (PR #65, merged 2026-12-03), so this page may start.

- [x] Egg: a faint ovoid shell so the crack has something to split. (`c30d2a4`)
- [x] The landscape of the tablet in the two springs section: a white cypress, the spring on the left with the dead crowding it, the lake of Memory on the right with guards in front. (`2a22427`)
- [x] The toys of Zagreus: top, bull-roarer, jointed doll, apples, tuft of wool, mirror, as fine line drawings lighting one by one as Clement's list is read. (`4e1d7ed`)
- [x] The child at the mirror: a small seated figure whose reflection separates into pieces while he studies it. (`b93e92e`)
- [x] The gold leaf: the tablet drawn as hammered gold foil, and as an ivy leaf for Pelinna, the Greek already on the page scratched in letter by letter. (`fbd598f`)
- [x] The tunic: a garment outline wrapping the breath in the chitōn section, working with the sheath. (`a8b44e5`)
- [x] The marker: a small grave stele in the sōma sēma section. (`6a8a480`)
