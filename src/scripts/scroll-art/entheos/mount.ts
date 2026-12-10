/**
 * The God Inside: puts the drawing on the page.
 *
 * One pinned canvas (#sky in #stage) carries the whole piece. The scroll is
 * read as a position along the beats, one per card (the title card is beat
 * 0), and the stage blends the beat before into the beat after: the set
 * (night over Thebes, noon under the plane tree, the climb to the rim of
 * heaven, the drinking party, a window over a city now, dusk with the
 * evening star), the pair written in Greek letters and lit from inside,
 * the god's orb and colour, and the myth's red-figure panel on its pot.
 *
 *   fig     the letter figures: layout once per pose and size, paint per card
 *   sets    the six places, each a back layer, a front layer and what moves
 *   rf      the red-figure workshop every panel is painted from
 *   panel   the panels' registry (Cassandra is painted here), and a panel
 *           shown on a turning neck-amphora or calyx krater
 *   panels  the other fourteen myths, painted (each registers with panel)
 *   stage   the stage itself: beats, scroll, controls, heading, hint, bar
 *
 * The stage owns the page's controls (#dist, #crowd, the .btn.god row,
 * #daim and dragging the orb), the heading band (#gk, #gl), the hint and
 * the progress bar, and draws a held frame under reduced motion. The
 * panels must register before the stage asks for them, so they load first.
 * The six files keep the approved prototype's code as written; each opens
 * with @ts-nocheck rather than being rewritten for the type checker.
 */
import './panels';
import './stage';
