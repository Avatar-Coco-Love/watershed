# Soil: the loose top of the land, washed down bare slopes

Status: **Proposed**; built in PR 14 (D-213). Open choices: Q-016 (what a new valley
starts with), Q-017 (does the brush move soil or rock); the recommended option stands in as a one-line placeholder in
`config.js`. Code: `src/sim/soil.js` (pure), run in the Worker with the water (`src/sim/worker.js`); the sheet is
`src/render/soil.js`.

## What the player sees (the goal)
Soil is what forests will need (M2's next items). On the map nothing new is drawn: washing soil moves the land, so the
contour lines soften over decades, ridges thin and slope feet fill. The **Soil** sheet (button, or S) shows it plainly:
bare rock grey, thin soil pale tan, deep soil brown, darker where the ground is moist, open water blue. Over decades at
10× the grey creeps along the steepest slopes and ridges: the valley is losing its soil, and nothing yet holds it.

## § the rule
- **Soil is part of the land.** `height` includes it; rock lies at height − soil. Nothing else changes for the water.
- **A new valley** (Q-016 a): `SOIL_START` (0.02, half a contour step) on flat ground, thinner in proportion to the
  steepest drop to a neighbour, none where that drop reaches `SOIL_BARE_SLOPE` (0.02). Never thicker than the land is high.
  On seeds 1 to 3: 4 to 7% bare rock, about 45% thin, the rest deep (sheet steps below).
- **Rain wash** (D-325): every `SOIL_WASH_EVERY` (15) water steps, each cell sends soil to each lower neighbour,
  `SOIL_WASH_RATE` × that step's rain (as a share of spring's: 3 in a wet spring) × the drop, at most `SOIL_WASH_MAX_SHARE`
  of the drop and never more than it holds. Bare rock gives nothing. Land and soil change together, kept exactly, except
  that soil reaching the mouth's row leaves with the river (as in erosion). Every slope is bare until forests come
  (roots will hold it: the next item).
- **Rivers** (erosion.md) cut soil first, then rock, `ROCK_WEAR` (0.25) as fast (PR 19); what they lay down is soil.
- **Moisture** (0 dry to 1 soaked) eases toward the water on each cell (`SOIL_WET_DEPTH` 0.002 or more is soaked),
  about three quarters of the way in a season. It changes nothing yet: forests will grow on it and shade will keep it.
- **The brush** moves rock (Q-017 a): the soil rides on top; lowering a cell below its soil thins the soil to fit.

## § rates (owner, D-325: a fifth since 0.3.144)
| `SOIL_WASH_RATE` (seed 1, no trees) | bare rock, year 0 → 30 → 60 → 90 → 150 | wooded end to end |
| --- | --- | --- |
| 0.0012 (to 0.3.143) | 3.6% → 15 → 24 → 36 → 49% | 14 → 17 → 21 → 22% |
| **0.00024** | 3.6% → 5 → 7 → 10 → 17% | 5 → 7 → 8 → 8% |

So woods still save the slopes; it takes some 90 years to show as rock, not 30 to 60. Over 250 years (novice, seeds 1 to 4) soil stays sane: rock
levels at 10% (was 29%), deep soil 81% (57%), under woods 0.016 (as before), the thickest 0.10 (0.15). Older numbers, at 0.0012:

Rivers and lakes are unchanged (open water ~5%, river ~7% at year 30). (c) is 0.004.
Re-measured in Audit 20 (with rivers, rock wear, no trees; 256², the game's size): seed 1 3.6 → 6.3 → 13.7 → 19.7%,
seed 2 6.7 → 10.1 → 18.2 → 24.1%, seed 3 5.6 → 8.4 → 16.0 → 23.3%. Measure at `MAP_SIZE`: the slope is per cell, so a
128² grid starts 23–36% bare and reaches 32–45% by year 30 (PR 19's runs), and 64² is barer still.

## § the Worker, the save
- The Worker owns the soil with the land. Once a season its reply carries the soil depth and the moisture beside the
  land (`LAND_SYNC_STEPS`); the main thread takes them for the sheet and the save. No stroke changes the soil.
- Cost: unthrottled ~0.4 ms more per water step on average (a wash every 15th step); `npm run perf` times it.
- The save keeps the soil depth since `SAVE_FORMAT` 3 (as √depth in 16 bits, like water). A format-2 save gets its soil laid on its
  land as a new valley does; soil that can't be read is laid afresh too. Moisture is not saved: it starts from the water.

## § the soil sheet (Claude-led look)
The land fades to pale paper (`OVERLAY_FADE`), then: bare rock below `SOIL_BARE` (0.002) grey; thin below `SOIL_DEEP`
(0.008) pale tan; deep brown; each soil step up to 35% darker when moist; open water blue. One sheet at a time with
Water; the brush works on it.

## § tests (`tests/soil.test.cjs`)
New soil deep on flats, thin on slopes, none on cliffs; wash moves soil off a slope to its foot, kept exactly; bare rock
does not wash; moisture follows standing water; river cuts take soil then rock, deposits are soil; any batches give the
same soil; bare rock spreads over 20 years; a novice bot keeps the soil sound; the save round-trips and a format-2 save
loads; the sheet's steps; in the browser: an old save loads with soil, the Soil button and S, the soil survives a reload.

## § later (roadmap)
Specced in `forest.md` (Design 15). Built: roots hold soil, shade keeps moisture, deadwood adds soil (PRs 17, 18); rock
wears more slowly than soil under rivers (PR 19); floods lay silt on the plain (PR 21, `floods.md` § silt). Still to
come: a soil-loss sheet (the Change sheet, Build 46, `sheets.md`).
