# Decisions: the links run (D-251 on)

The owner's decisions for the run that closes the open loops (`systems/links.md`) and starts Snowmelt; newest first.
Split from `life.md` (at its cap) in Build 77. Claude's code picks for each link go beside it here.

### D-260 Q-044 answered (a): woods shade the snow, it melts later under a closed wood (owner, 2026-12-15)
Snowmelt 2 adds first **woods shade the snow**: snow under a closed wood melts later in spring, so planting the
heights keeps the streams running longer into summer (a new link, trees → snow). Built in PR 84. Not chosen first:
(b) rain on snow, a wet spring's melt all at once (it comes next, PR 86, D-259); (c) snowy and thin winters from the seed.

### D-259 A fourth run of 6: bends retry, Snowmelt 2 and 3, Design 85, a Year-500 time-lapse (owner, 2026-12-15; D-010, D-251)
The owner asked for 6 more PRs: 83 Build, retry the two bend fixes (D-250) on the scoured beds; 84 Snowmelt 2, woods
shade the snow (Q-044 a, D-260); 85 Design; 86 Snowmelt 3, rain on snow (Q-044's option b); 87 the Year-500
time-lapse and its share image; 88 the Build that Design 85 picks. As in D-251, every Shared question raised in PRs
83 to 88 takes its recommended option. Not covered: owner-led areas (names, story, look) and scenario content
(Q-004). Not chosen: Scenarios 1 in this run (its content still waits on Q-004); snowy winters (Q-044 c).

### D-258 Snowmelt 1: winter's rain on the heights lies as snow and melts through spring (Claude, Build 82; D-251)
Spec `systems/snowmelt.md`. Shared mechanic, taken as recommended (D-251): (a) a snowpack above a snow line. Winter's
rain lies as snow by land height, none below `SNOW_LINE[0]` (0.6), all above `SNOW_LINE[1]` (0.75); through spring
each cell melts an even share a step onto itself, gone `SNOW_GONE` 0.2 of the way through spring at the line's foot,
0.7 at its top. Kept exactly; saved (`SAVE_FORMAT` 12, an older save has none). Not chosen: (b) snow by warmth
(degree-days: a new layer, twice the cost); (c) a melt pulse with nothing stored (nothing to see, no link to the
land). Shared balance (as recommended): the line 0.6 to 0.75 (0.55 to 0.7 snowed on 36 to 56% of a valley). Claude-led:
the melt schedule (0.3 to 1 measured the same; 0.7 clears the map by summer); snow drawn paper white with a blue
quincunx stipple every 4 cells, alpha 0.55 to 0.92; only on dry land; melt before the step's rain; no snow without a seed.

### D-257 Links 3: a second dry year in a row kills young stands on dry ground, in patches (Claude, Build 81; D-251)
As the summer of a dry year that follows a dry year starts (`longDrought`, before the lightning), each stand younger
than `DROUGHT_YOUNG` (30) on ground drier than `DROUGHT_DRY` (0.2) dies with chance `DROUGHT_KILL` (0.3) × (1 −
moisture / 0.2); the draw is shared by a 4 × 4-cell patch (`DROUGHT_PATCH`), so stands die in patches, driest first.
A dead stand stands as `DROUGHT_SNAG` (2) × the usual deadwood: as much fuel as the living stand, but dry, and hatched
on the Forest sheet for 5 to 25 years. Shade keeps a closed canopy's floor at 0.4 × cover, so sparse saplings die and
closed or old woods never do. Shared balance picks taken as recommended (D-251): kill 0.3 (not 0.5: an early drought
took 27% of a young valley's woods), young 30, dry 0.2. Claude-led: patches of 4 cells; snags ×2; at summer's start,
not its end (so the spell's own fires can reach them). Measured in `links.md` § Links 3. Not chosen: a share of every
stand (no patch to see); death at the year's end (the fires of the spell would never meet the dead wood).

### D-256 Q-023 answered (a), its "no trees die of drought alone" clause superseded by Links 3 (run of 6, D-251)
Q-023 takes its recommended option (a): about one year in eleven dry, in spells of two or three, as built in 0.2.27.
Its clause "no trees die of drought alone" is superseded by the later, more specific pick, Links 3 (Q-042 order a, b,
c, D-252): a second dry year in a row kills young stands on dry ground (D-257). Not chosen: (b) single dry years;
(c) rare 3-to-5-year megadroughts (left for scenarios to ask for).

### D-255 Links 2: every river's wet-year flood carries half its bed soil down to slack water (Claude, Build 79; D-251)
At each soil wash of a wet year (`sim/scour.js`, called beside the silt), each river cell (season-long flow over
`SCOUR_FLOW` (1) × `RIVER_FLOW`) gives up a share of its soil, never rock, summing to about `SCOUR_RATE` (0.5) over
the year. It follows the flow, each step to the one of the three cells ahead with the most flow (so it stays in the
channel), to the first slow cell, where it settles, or out at the open mouth (counted). Takes are read before any
move, so the order of cells changes nothing; nothing new to save. Shared balance picks taken as recommended (D-251):
`SCOUR_FLOW` 1, not the spec's 6 (`BEAVER_FLOW`: no cell ran that fast in 63 years, seed 1 at 256², even in a wet
spring); rate 0.5. Claude-led: the three-ahead path (straight down the heading put 40% of the soil on banks, 12%
with it). Measured in `links.md` § Links 2. Not chosen: scour every year (a flood is the link); a cell-by-cell
carry (soil would only shuffle a few cells a year). Rivers run 0.6 to 3.5 points fewer cells: noted, not undone.

### D-254 Links 1: woods soak the rain, 0.9 of it, out over a season, onto the cell itself (Claude, Build 78; D-251)
Under cover, after each water step a cell takes `FOREST_SOAK` (0.9) × cover of that step's rain off its surface into
`water.soak` (never more than stands there) and lets 1 / (`SOAK_SEASONS` (1) × 30) of its store seep back each step
onto the same cell; the pipes carry it on next step. Kept exactly (`waterTotal` counts the store); not saved, so the
save shape is unchanged and a loaded valley's ground refills within a season. The value is a Shared balance pick
taken as recommended (D-251): 0.9 against 0.5 (wet-spring peak ×0.96 not ×0.91) and two seasons (×0.90, little
more for a slower answer to the player's planting). Seeping onto the cell, not the lowest neighbour as the spec
said: 0.8 ms a 256² step instead of 1.7 (a water step is ~4.3), the same water a step later. Not chosen: saving the
store (a save-format bump for a season's water); soaking in `stepWater`'s hot loop (more code in the hottest place).

### D-252 Q-042 answered (a), in the order a, b, c; Q-043 answered (a) (owner, 2026-12-15; D-018)
Confirmed: the open loops close in the order **woods soak the rain** (Links 1), **floods scour the beds** (Links 2),
**a long drought thins young woods** (Links 3) (Q-042 a). A scenario runs with **no clock against you**: goals tick
as the valley changes, a broken Keep is marked but play goes on, and when every goal is done a completed screen
offers Share or Keep playing (Q-043 a). Not chosen: Q-042 (b) or (c) first; Q-043 (b) a year limit, (c) both.

### D-251 A run of 6: Build 77, Links 1 and 2, Audit 80, Links 3, Snowmelt 1 (owner, 2026-12-15; D-010, D-018)
The owner: "Keep expanding the game however you see fit. I will take all of your recommendations for now. Go ahead
with 6 PRs." The run: 77 Build, tree marks keep up at 10× (Debt); 78 Links 1, woods soak the rain; 79 Links 2,
floods scour the beds; 80 Audit; 81 Links 3, a long drought thins young woods, with Q-023's recommended option; 82
Snowmelt 1 (from Later: a short Proposed spec in `systems/` and the first playable slice). As in D-018, every Shared
question raised in PRs 77 to 82 takes its recommended option. Not covered: owner-led areas (names, story, look) and
scenario content (Q-004). Not chosen: Scenarios 1 in this run (its content waits on Q-004); a year-500 time-lapse.
