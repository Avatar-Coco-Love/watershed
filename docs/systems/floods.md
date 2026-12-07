# Floods: a wet year shows where the water goes

Status: **Proposed**; built in PR 12 (D-212). Open choice: Q-014 (how often, how big); the recommended option stands in
as one-line placeholders in `config.js` (`WET_YEAR_CHANCE`, `WET_YEAR_RAIN`).
Code: `src/sim/weather.js` (pure), used by `weatherOfStep` in `src/sim/water.js`; the plate line in `src/ui/hud.js`.

## What the player sees (the goal)
Most years are ordinary. Now and then a year is wet: the clock plate says so ("Wet year", a second line in survey blue),
the spring rains far harder, and the rivers rise and spread across the flat ground beside them, back up behind every
bank and fill hollows that normally stay damp. The map shows where the water goes. The rivers stay high into the next
year and settle back. A wet year's rivers also cut and lay down more soil (erosion follows the flow), so a flood
leaves its mark on the contours. Nothing warns of it ahead of time yet, and no numbers are shown (pillar 1).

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
- What a flood does to the land needs no rule of its own: more water running means more soil moved.

## § cost
- One hash per water step: nothing measurable. The plate line changes only when the year turns.

## § tests (`tests/floods.test.cjs`)
- About `WET_YEAR_CHANCE` of years are wet; none before `FLOOD_FIRST_YEAR`; none without a seed.
- A wet spring rains 3× the usual; water is kept through a wet year; any batching gives the same water and land.
- A wet spring raises rivers (>1.3×) and open water against the same spring in an ordinary year.
- The Worker picks the wet years from the seed it is given. The plate says "Wet year" only in one, at 390 and 320 px,
  growing down, not wider, clear of the title.

## § later (roadmap)
- Drought years (the other end of Q-014 c), snowmelt floods with "Seasons and snowmelt".
- A flood sheet in the overlay group (where water reached this year beyond its usual banks); floods laying rich silt on
  the floodplain for M2's soil.
