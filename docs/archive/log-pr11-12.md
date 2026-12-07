# Log, PR 11 to 12 (moved word for word from LOG.md in Design 15)

## PR 11 · v0.1.11 · Build: rivers erode and deposit (2026-12-07)
- **What:** `src/sim/erosion.js`: each 3rd water step soil moves to lower neighbours as rate × (flow − trickle) × drop,
  capped, spread to the 4 neighbours; the mouth row is base level. The Worker owns the wearing land and sends it back
  once a season with the last stroke's number; the main thread takes it between strokes and redraws changed blocks one
  a frame. No save change. Spec `systems/erosion.md` (split from `water.md`, near its cap), D-211, Q-012, Q-013.
  Tests: erosion (15; the file fails on the old code; the "stroke kept" check fails without the guard), budget's Worker
  check now compares worn land. `npm run perf`'s water step now includes erosion on a 4-year valley.
- **Observed:** seeds 1 to 4, 30 years: river beds lower 0.03 to 0.05, 2 to 3% of the valley moves 0.01; 100 years
  (seed 4): 0.08, 9%. Year 35 at 390×844: gullies cut the steep valley walls, lakes edge in; ~15 blocks redrawn a season.
  Perf (4× throttle, 2× pixels): 10× 52 fps, work p95 7.6 ms; water sheet 10× 52 fps, p95 8.5 (Debt); water step
  on a throttled thread ~9.4 ms plain, ~18 with wearing, ~12 on average with every 3rd.
- **Bugs found and fixed while building:** the open mouth dug itself to height 0 (now base level); one-cell rills combed
  every contour on steep walls (now spread); spread 0.6+ ripples (0.4 chosen); all changed blocks redrawn in one frame
  dropped the water sheet to 40 fps (now one a frame).
- **Claude-led picks (change any with one line):** `EROSION_MIN_FLOW` 0.0005, `EROSION_MAX_SHARE` 0.1, `EROSION_SPREAD`
  0.4, `EROSION_EVERY` 3, land sent back once a season, a block redrawn once it moves 0.002, one block a frame.
  Shared placeholders: `EROSION_RATE` 3 (Q-012 a), shaped land wears like any other (Q-013 a).

## PR 12 · v0.1.12 · Build: floods, wet years (2026-12-07)
- **What:** `src/sim/weather.js`: a year is wet from (seed, year) alone (own salt 303), about 1 in 8, never before Year 4;
  a wet year's rain by season ×3, ×1, ×2, ×1 (`weatherOfStep` takes the seed; `makeWater(size, seed)`; the Worker gets
  the seed in `init`). The clock plate shows "Wet year" on a second line. No save change. Spec `systems/floods.md`,
  D-212, Q-014. `decisions/tech.md` neared its cap: D-206, D-208, D-211 moved word for word to `decisions/sim.md`.
  Roadmap: meanders and the erosion sheet moved behind M1's Learn step. Tests: floods (12; the file fails on the old code).
- **Observed:** seeds 1 to 3 from Year 5: open water 4.5–5.5% → 7.5–9% in the wet year, river cells ~5% → 9–13%,
  rivers still high the next year. At 390×844, summer of Year 9 (seed 1): rivers spread over the valley floor, the plate
  grows down and stays clear of the title (also at 320 px). Water step 2.8 ms with or without a seed (Node). Perf (4×
  throttle) ran noisy for both main and this branch alike (gap p95 27 to 34 ms at 10× on both); our work p95 at 10× on
  the water sheet 6.6 ms on both. Frame cost unchanged.
- **Bugs:** none.
- **Claude-led picks (change any with one line):** no wet year before Year 4 (`FLOOD_FIRST_YEAR` 3); the plate line
  "Wet year", 13 px italic, survey blue (#2c5a80), on a second line so the plate never widens; no warning before a wet
  year; a wet year changes rain only, not evaporation. Shared placeholders: `WET_YEAR_CHANCE` 0.125, `WET_YEAR_RAIN`
  [3, 1, 2, 1] (Q-014 a).
