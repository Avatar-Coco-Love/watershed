# Open questions: the simulation (water, erosion, floods, soil, forest)

Split from `QUESTIONS.md` by topic in Design 15 (same rules: options with Claude's recommendation first; once answered,
a D-xxx decision, and the question moves word for word to `archive/QUESTIONS-ANSWERED.md`).

## Q-007 Where does water leave the valley? (Shared: mechanics)
Rain has to go somewhere. (a, recommended) only the bottom edge is open, as the valley's mouth: one river leaves there,
and the other edges are ridges that hold water in; (b) every edge is open, so water can drain off any side (more small
streams, fewer lakes); (c) the mouth plus any low gap in the side ridges, found from the land itself.

## Q-008 How does rain change through the year? (Shared: balance)
(a, recommended) spring wettest, autumn wet, winter middling, summer driest (1.0 / 0.4 / 0.8 / 0.6 of the spring
rain), the same each year until floods and droughts arrive; (b) the same rain every season (simpler, but the seasons
change nothing yet); (c) each year drawn at random around that pattern from the start, so some years are wet and some dry.

## Q-009 How much of the valley is lake? (Shared: balance)
About 200 hollows in each valley could hold water; filled, they would cover about a seventh of the land.
(a, recommended) a few lakes: evaporation keeps small hollows as damp ground, and about 2 to 5% of the valley is open
water in spring, mostly in a few big basins; (b) a land of lakes: most hollows fill (about 10 to 15% water);
(c) almost dry: only the river and one or two lakes, so every pond the player makes stands out.

## Q-010 Should the main river run through to the mouth? (Shared: mechanics, PR 7)
With few lakes (Q-009 a), deep hollows on the valley floor never fill to their rims, so on most seeds the river ends
in a chain of lakes and only 2 to 11% of the rain leaves by the mouth (filling every hollow would take 3 to 10 years
of rain and drown a fifth of the land). (a, recommended) when a valley is made, cut a gentle river line down the
valley floor so the main river always finds the mouth (new valleys only; saved ones keep their land); (b) more water
(Q-009 b), so the hollows fill and spill; (c) keep it: the chain of lakes is the valley's character, and digging the
river out is the player's first job.

## Q-012 How fast do rivers wear the land? (Shared: balance, PR 11)
(a, recommended) over decades: the river's bed lowers about one contour line in 30 years, two in 100, and lakes slowly
silt up, so a player sees the map change within one sitting at 10×; (b) slowly, over a century or more (a third as fast:
the valley feels old and steady, changes show only in the time-lapse); (c) fast, within a few years (lively, but the
player's own shaping is soon washed away). One line in `config.js` (`EROSION_RATE`: a 3, b 1, c 10).

## Q-013 Does land you shape wear like any other? (Shared: mechanics, PR 11)
(a, recommended) yes: the river wears a bank you raise and deepens a channel you dig, so working with the water pays
and fighting it costs; (b) shaped land holds firm for some years, then wears like the rest; (c) your land never wears,
only the valley's own (easier, but the river can't answer you). (a) needs nothing; (b) and (c) need the game to
remember which cells you shaped (a save change).

## Q-014 How often do wet years come, and how big are they? (Shared: balance, PR 12)
A wet year rains harder, so the rivers rise and spread over the flat ground beside them and lakes swell; it shows the
player where the water goes, and the extra flow cuts and lays down more soil. (a, recommended) about one year in eight,
with spring rain ×3 and autumn ×2: a few floods a century, each plain to see (rivers ~2× wider for a year);
(b) rare and big: one year in twenty, spring ×5 and autumn ×3 (a flood is an event the player remembers);
(c) every year a little different (rain ±30%), with the odd wet one as in (a): the valley never quite settles.
One line each in `config.js` (`WET_YEAR_CHANCE`, `WET_YEAR_RAIN`); (c) adds one more.

## Q-015 How fast do bare slopes lose their soil? (Shared: balance, PR 14)
Rain washes soil down any slope with nothing growing on it (forests come next). (a, recommended) over decades: bare rock
grows from ~4% of a new valley to ~14% in 30 years and ~20% in 50, so planting soon pays; (b) slowly (a third as fast:
~7% in 30 years, a gentle start); (c) fast (3×: ridges strip within a few decades). One line (`SOIL_WASH_RATE`).

## Q-016 What soil does a new valley start with? (Shared: mechanics, PR 14)
(a, recommended) whole and bare: deep soil on gentle ground, thin on steep, rock on cliffs, nothing growing yet;
(b) a grass cover everywhere that halves the wash until fire or floods strip it (a new plant layer to build);
(c) already worn: thin soil and bare ridges, so healing the valley is the game from the first minute (fits Q-004's scenario).

## Q-017 When you raise or lower land, what moves: rock or soil? (Shared: mechanics, PR 14)
(a, recommended) rock: the soil rides on top, so shaping never strips or buries soil; (b) raised land is bare rock and
lowering digs the soil away first (shaping costs soil); (c) raised land is all loose soil (it washes fast until held).

## Q-018 How does planting work? (Shared: mechanics, Design 15, `systems/forest.md`)
(a, recommended) a Plant brush beside Raise and Lower: hold to plant saplings, free and unlimited, that take only on
soil, not rock or water; (b) the same, but planting draws on a slowly refilling supply of seed (each act counts);
(c) you plant single trees, and woods grow only by spreading from them (slow, every tree matters).

## Q-019 How fast do forests grow, spread and die? (Shared: balance, Design 15)
(a, recommended) a sapling closes its canopy in ~30 years, a wood's edge moves ~1 cell in 10 years, old stands thin
after 120 years; (b) slow: twice those times (a forest is a lifetime's work); (c) fast: half (a wood in one sitting).
Built on (a) (PR 18): meeting "a cell in 10 years" took a seed cover of 0.25, not the spec's 0.6 (D-215).

## Q-021 How much harder is rock than soil under a river? (Shared: balance, PR 19)
Rivers cut a cell's soil at the full rate, then the rock beneath more slowly. (a, recommended) a quarter as fast: in
30 years the deepest cuts reach under one contour step (was up to two), so rivers carve soil fast, then hold their
beds for centuries; (b) half as fast (a little slower than before); (c) a tenth (rock hardly wears; the valley's shape is set).
One line (`ROCK_WEAR` in `config.js`).

## Q-022 How much silt does a flood leave on the plain? (Shared: balance, PR 21)
In a wet year, slow flood water beside a river leaves new soil (it comes from beyond the valley). (a, recommended) a
little each flood: over a century the wettest plain and river-fed lakes rise up to about a contour step, the rest a
skin you see on the Soil sheet; (b) a third of that (silt is barely seen within a sitting); (c) three times or more
(each flood visibly raises the plain; lakes beside rivers fill within a century or two). One line (`SILT_RATE`).

## Q-029 Should rivers swing sideways (meanders), and how fast? (Shared: mechanics and balance, Design 45, `systems/meanders.md`)
Rivers would eat the outside of each bend on the plain and build the inside, cutting off loops as ponds. (a,
recommended) slow: a bend moves about a cell in 25 years, the floor reshapes over a 500-year game; (b) lively: a
cell in 5 years, bends move within a sitting at 10× and bank woods fall in often; (c) not yet: keep rivers fixed
until wetlands and beavers, which need a steady channel, are in.
