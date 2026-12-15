# Floods: a wet year shows where the water goes

Status: **Proposed**; built in PR 12 (D-212); floods lay silt since PR 21 (D-217, § silt). Open choice: Q-014 (how often, how big); the recommended option stands in
as one-line placeholders in `config.js` (`WET_YEAR_CHANCE`, `WET_YEAR_RAIN`).
Code: `src/sim/weather.js` (pure), used by `weatherOfStep` in `src/sim/water.js`; silt in `src/sim/silt.js`; the plate
line in `src/ui/hud.js`.

## What the player sees (the goal)
Most years are ordinary. Now and then a year is wet: the clock plate says so ("Wet year", a second line in survey blue),
the spring rains far harder, and the rivers rise and spread across the flat ground beside them, back up behind every
bank and fill hollows that normally stay damp. The map shows where the water goes. The rivers stay high into the next
year and settle back. A wet year's rivers also cut and lay down more soil (erosion follows the flow), so a flood
leaves its mark on the contours, and where its water stands slow beside a river it leaves a skin of silt: new
soil on the plain (§ silt). Nothing warns of it ahead of time yet, and no numbers are shown (pillar 1).

## § how wet years come (Q-014 a placeholder)
- Each year is wet or not from the seed and the year alone (`rand01(seed, 303, year)`, its own salt), about one year in
  eight (`WET_YEAR_CHANCE` 0.125). Nothing is carried over, so nothing new is saved (`SAVE_FORMAT` stays 2), and 1×, 3×
  and 10× give the same valley.
- No wet year before Year 4 (`FLOOD_FIRST_YEAR` 3, Claude-led), so a new valley's rivers form first.
- First wet years: seed 1 → Year 9, 20, 27; seed 2 → Year 6, 9, 14; seed 3 → Year 37 (long dry spells happen).

## § what a wet year does
- Rain by season is multiplied by `WET_YEAR_RAIN` = spring 3, summer 1, autumn 2, winter 1. Evaporation is unchanged.
- Measured on seeds 1 to 3 from Year 5 (256², erosion on): open water 4.5–5.5% → 7.5–9% through the wet year,
  river cells ~5% → 9–13% (highest in summer, as the spring water drains down).
- What a flood does to the land needs no rule of its own: more water running means more soil moved. Since Build 79
  the fast rivers also scour their beds, carrying the soil down to slack water or out at the mouth (`sim/scour.js`,
  Links 2, D-255, `systems/links.md` B).

## § silt (Build 21, D-217; Q-022 a placeholder, `SILT_RATE` = 0.003)
- **Where:** a wet year's swollen rivers bring fine silt from beyond the valley (it is new soil, not taken from the map)
  and drop it where their water stands slow: within `SILT_REACH` (4) cells of a river cell (season flow > `RIVER_FLOW`),
  on water deeper than `SILT_MIN_DEPTH` (0.001). Nothing settles in the river itself, nor in the mouth's row.
- **How much:** each wash step (every `SOIL_WASH_EVERY`) of a wet season, `SILT_RATE` × (rain share − 1) /
  `SILT_EXTRA_PER_YEAR` (3, from `WET_YEAR_RAIN`) × steps / a season × (water / `SILT_DEPTH` (0.01), at most 1) × (1 − flow / `RIVER_FLOW`).
  So a cell under slow, open water all through a wet year gets `SILT_RATE`; spring lays two thirds, autumn one third.
- Land and soil rise together; nothing new is saved (the soil depth already is). As a plain rises less water stands on
  it, so it builds toward its banks and stops; a river-fed lake fills slowly.
- **Measured** (256², rivers, wash, rock wear, no trees; 30 years): seed 1 (wet Years 9, 20, 27), 2 (five wet years),
  4 (two): a third of the valley gets some silt; 2.4–6% gets over 0.001, 0–0.8% over 0.004; the most on one cell
  0.004–0.011. Near rivers bare rock falls 0–1 point against no silt. Seed 1 over 100 years: the most 0.056 (a
  river-fed lake filling), 1% of cells over 0.0175, 3.5% over 0.004. Q-022 (b) 0.001 is a third of this; (c) 0.01 over 3×.
- **Cost:** one pass (two running counts and one over the cells) each wash step of a wet spring or autumn: ~1 ms
  unthrottled at 256², so ~0.07 ms a step on average in those seasons; nothing in ordinary years.
- **Tests** (`tests/silt.test.cjs`): `SILT_RATE` on slow deep flood water in a wet year; none in the river, beyond the
  reach, in the mouth's row, on a rain film or in an ordinary year; half for half as deep or half as slow; land ≤ 1;
  no silt before the first wet year, some in it; any batches give the same land and soil.

## § cost
- One hash per water step: nothing measurable. The plate line changes only when the year turns.

## § tests (`tests/floods.test.cjs`)
- About `WET_YEAR_CHANCE` of years are wet; none before `FLOOD_FIRST_YEAR`; none without a seed.
- A wet spring rains 3× the usual; water is kept through a wet year; any batching gives the same water and land.
- A wet spring raises rivers (>1.3×) and open water against the same spring in an ordinary year.
- The Worker picks the wet years from the seed it is given. The plate says "Wet year" only in one, at 390 and 320 px,
  growing down, not wider, clear of the title.

## § later (roadmap)
- Drought years (the other end of Q-014 c; spec `drought.md`, Design 25), snowmelt floods with "Seasons and snowmelt" (Snowmelt 1, `snowmelt.md`: the melt feeds
  the streams; a melt flood (rain on snow) is Snowmelt 2).
- A flood sheet in the overlay group (where water reached this year beyond its usual banks): the high-water line on
  the Water sheet, Build 47 (`sheets.md`). Floods laying silt: built
  in PR 21 (§ silt). Later: silt that makes the ground richer for trees than plain soil (needs a soil-quality layer).
