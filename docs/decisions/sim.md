# Decisions: the simulation's systems (D-2xx, shared numbering with `tech.md`)

Water, erosion and weather. Split from `tech.md` in PR 12, moved word for word; newest first.

### D-217 Floods lay silt from beyond the valley where they stand slow beside a river (Shared mechanic on a placeholder, PR 21, Proposed)
In a wet spring or autumn, each wash step lays new soil on cells within `SILT_REACH` of a river, in proportion to the
extra rain, the water's depth (full at open water) and how slowly it runs; none in the river or the mouth's row
(`floods.md` § silt). `SILT_RATE` 0.003 is Q-022 (a) (0.0006 since D-325). No new state. Not chosen: silt taken from the river bed (needs
carried-sediment state, and bare-rock beds would give none); silt kept from what leaves by the mouth (soil moved across
the map at once); silt on every flooded cell (ponds high on a hillside are not fed by a river); a per-cell "usual bank"
to tell flood water from a lake (more state to save; lakes fed by rivers silting up is right anyway).

### D-216 Rock wears more slowly than soil under rivers (Shared mechanic on a placeholder, PR 19, Proposed)
A river's cut takes the soil at the full rate and the rock beneath at `ROCK_WEAR` (Q-021 a: 0.25), counted per cell
before the slump spread; deposits stay soil. No new state, no save change. Not chosen: a hardness map that varies over
the valley (rock bands, more state and a sheet to show it: later, if the owner wants geology); slowing the whole cut
when a cell is bare (thin soil would then be lost slowly too); slowing the slump spread as well (more code, no visible gain).

### D-215 Woods spread and fall once a year, seeded per cell; seed cover 0.25; old stands fall in gaps (Claude-led, PR 18)
At each year's end inside `advanceWater`, `yearForest` seeds neighbours (a draw from seed, year, cell and side), lets
old stands fall and rots deadwood into soil, so batching never changes the valley. The spec's seed cover 0.6 moved an
edge a cell in ~20 years on dry ground; 0.25 meets Q-019 a's ~10 (still a placeholder). Death comes as falls of half a
canopy (expected loss `FOREST_DIE` × age / `FOREST_OLD` a year, as specced) with the gap's age reset. Not chosen:
steady thinning (measured: every old cell pinned at age 120, uniform, no patches); faster growth (would break Forest
1's 30-year canopy); seeding two cells away (no longer the spec's 4 neighbours).
### D-214 Trees as cover per cell, grown in the Worker each season, planted as dabs, saved as format 4 (Claude-led, PR 17)
Each cell has `cover`, `age` and `dead` (`src/sim/forest.js`, no randomness yet). The Worker grows them at the end of
each season inside `advanceWater` (so batching never changes them); the soil wash reads `cover` (roots, shade). A
Plant stroke plants at once on the main thread for the marks and sends its dabs `[x, y, radius, amount]` on release;
the trees come back once a season, taken only when no stroke was sent since (the land's `seq`). Tree marks are found
per screen grid spot (a power-of-two number of cells ~7 px apart, a fixed hash per spot) and stroked into the contour
layer. `SAVE_FORMAT` 4: cover and age 8 bits, dead as √ 16 bits (+350 KB). Not chosen: sending the whole cover after a
stroke (it would undo up to a season of the Worker's growth); planting only in the Worker (no marks until the next
season); one mark per cell (unreadable zoomed out: 1.4 px cells); marks in the pixel sheet (blurred when zoomed in).

### D-213 Soil as the top of the land, a slope-wash pass in the Worker, saved as format 3 (Claude-led, PR 14)
Soil is a depth per cell inside `height` (rock = height − soil), laid by slope on a new valley; every 15th water step
rain washes it to lower neighbours by rain × drop, never more than a cell holds; rivers cut it first and deposit soil.
Moisture eases toward the water and is not saved. The Worker sends soil and moisture with the land once a season;
`SAVE_FORMAT` 3 keeps the soil, a format-2 save gets fresh soil laid on its land (`systems/soil.md`). Not chosen: soil
as a layer on top of a separate rock height (two heights to sync and save for the same look); a wash driven by the
running water (that is erosion, and it left slopes away from streams untouched); moisture saved (it returns within a
season); wash every step (the same land, ~15× the cost).

### D-212 Wet years drawn from the seed, one rain multiplier, no new save (Claude-led, PR 12)
A year is wet when `rand01(seed, 303, year) < WET_YEAR_CHANCE` (`sim/weather.js`); a wet year multiplies each season's
rain by `WET_YEAR_RAIN`. From (seed, year) alone, so every speed, batch, reload and thread agree and `SAVE_FORMAT` stays
2; the Worker gets the seed in its `init`. The clock plate shows "Wet year" on a second line. How often and how big: Q-014.
Not chosen: a storm pulse inside the season (sharper crest, but the wet spring already lifts rivers ~2×, measured); a
weather state carried year to year (needs a save change, waits for Drought years); a flood shown as its own map mark
(the open water already redraws; a flood sheet can join the overlay group later).

### D-211 Erosion as stateless stream power, run in the Worker, the land sent back once a season (Claude-led, PR 11)
Each water step a cell sends soil to each lower neighbour as rate × (flow that way − a trickle) × drop, capped at a
share of the drop, every 3rd step, each change spread to the 4 neighbours; the mouth row is base level. No carried-sediment state, so no save change (`systems/erosion.md`).
The Worker owns the wearing land and returns it once a season with the last stroke's number; the main thread takes it
only between strokes and redraws only blocks that moved a visible amount. Not chosen: carried sediment with a capacity
(more state to save and sync, same look at this scale); erosion on the main thread (the step is already off it, D-207);
sending only brush deltas to the Worker (a cancelled pinch restores the whole land, so the whole land goes anyway);
an open mouth that erodes like any edge (it dug itself to 0 on two of three seeds).

### D-208 Evaporation by standing water, flow as a season average, water in the map sheet (Claude-led, PR 7)
Standing water loses a fixed depth a step (`EVAPORATION`, by season), water on the move hardly any, and every cell a
small share of what it holds (`FILM_EVAPORATION`): so a pond lasts only while its slopes bring in more than its surface
loses, while streams keep running. A river is a cell whose season-averaged net flow passes `RIVER_FLOW` (sloshing in
a lake cancels out). The water is painted into the same one-pixel-per-cell sheet as the land, so a frame scales one
image. Supersedes the "share of depth" evaporation line in `systems/water.md`. Not chosen: evaporation as a share of
depth (measured: half the valley turned to water, or every lake stayed shallow and wide); a fixed depth from every wet
cell (every thin film dried, no streams at all); a second scaled water image per frame (10× fell to 43 fps throttled).
### D-206 Water moves as "virtual pipes" in fixed steps per season (Claude-led, PR 5, Proposed)
Each cell keeps a depth and four outflows to its neighbours, driven by the drop in water surface; a fixed number of
steps per season keeps every speed the same valley (spec: `systems/water.md`). Not chosen: flow lines traced straight
downhill from each cell (fast, but no pooling or backing up behind a bank); the full shallow-water equations (closer to
real, too heavy for a phone at 10×); water as moving particles (pretty, but noisy and hard to keep deterministic).
