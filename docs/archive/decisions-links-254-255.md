# Decisions D-254 and D-255 (moved word for word from `decisions/links.md` in Build 89)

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
