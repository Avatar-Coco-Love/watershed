# Log: PR 82 (moved word for word from `LOG.md` in Build 84)

## PR 82 · v0.3.82 · Build: Snowmelt 1, snow on the heights melts into the streams (2026-12-15)
- **What:** new `sim/snow.js` (`snowShare`, `goneBy`, `meltSnow`, `snowCover`) and `stepWater`'s `snowing`: winter's
  rain on ground above 0.6 lies as snow (all of it above 0.75), and melts through spring onto its own cell, low
  ground first, all gone by late spring (D-258). Drawn on the Map sheet as a survey snowfield (`snowWord`, paper white,
  blue quincunx stipple). Saved: `SAVE_FORMAT` 12 (`water.snow`), `UPGRADES[11]` loads an older save with none.
  Worker init and replies carry it. Spec `systems/snowmelt.md` (Proposed, options a/b/c). New `tools/snow-run.cjs`.
  LOG PR 80 archived word for word.
- **Measured** (`snow-run.cjs`, 128², seeds 1 to 4, Years 4 to 30, against 0.3.81): snow at winter's end on 22 to 46%
  of the valley; the mouth's spring top step +1 to +3% (wet years +0 to +2%), most river and open water within 1
  point; high streams carry 10 to 30% less in spring and 10 to 17% more in summer (the melt refills high ponds first).
  `npm run perf` (4×) against 0.3.81: every scenario within run noise; Worker step 11.2 ms both; the all-at-once save
  117 → 133 ms with snow lying. Screenshots at 390×844, seed 1: white stippled heights in winter, shrinking uphill
  through spring.
- **Tests:** `snow.test` +22 (share by height, heights melt last, snow only in winter and only high, kept in the
  total, the foot bare early in spring, gone by summer, the melt leaves by the mouth, batching alike, no seed no snow,
  save round-trip, format-11 upgrade, broken snow dropped alone, the Worker carries it, white and stipple drawn, lakes
  and bare ground not). They fail on 0.3.81 (no `sim/snow.js`). 1276 tests in all.
- **Bugs:** none new.
- **Picks (change any with one line):** Shared, taken as recommended (D-251): option (a) a snowpack above a line;
  `SNOW_LINE` 0.6 to 0.75. Claude-led: `SNOW_GONE` 0.2 to 0.7 of spring; melt before the step's rain; no snow without
  a seed; drawn only on dry land, `SNOW_SHOW` 4e-5, `SNOW_FULL` 1.8e-4, alpha 0.55 to 0.92, a blue dot every 4 cells;
  no key note for snow yet; Q-044 (Snowmelt 2's first step) queued; Next up Build 83, the two bend fixes.
