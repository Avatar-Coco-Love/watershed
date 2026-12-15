# Log: PR 84 (moved word for word from LOG.md)

## PR 84 · v0.3.84 · Build: Snowmelt 2, woods shade the snow (2026-12-15)
- **What:** `goneBy(h, cover)` and `meltSnow(..., cover)` in `sim/snow.js`; `advanceWater` passes `forest.cover`.
  A cell's gone-by step moves `SNOW_SHADE` (0.6) × cover of the way on to spring's end, never past it (D-262, Q-044 a,
  D-260). Nothing else changes: no new save field, the Worker already holds the forest. `tools/snow-run.cjs --wood c`
  stands a wood over the heights and reports snow lying at mid-spring. Spec `systems/snowmelt.md` updated; new
  `decisions/snow.md`. LOG PR 82 and CHANGELOG 0.3.72 to 0.3.74 archived word for word.
- **Measured** (`snow-run.cjs --wood 1`, 128², seeds 1 to 4, 30 years, against 0.3.83 with the same wood): snow at
  mid-spring 24 → 42%, 29 → 37%, 6 → 24%, 6 → 19% of the valley; headwater spring −3 to −4%, summer +0.2 to +1.5%; the
  mouth within 2%. `SNOW_SHADE` 0.3 gave +4 to +9 points, 1 only +1 to +3 over 0.6. Screenshot at 390×844, seed 1,
  a closed wood on the west heights, mid-spring Year 5: the wooded slopes still white, the open heights east bare
  but for the peaks.
- **Tests:** new `snowshade.test` +11 (later under a closed wood, more cover later still, never past spring, no cover
  as before, the wood's snow lies when the open ground is bare, all gone by summer, kept exactly, the same snowfall,
  far more lying at mid-spring under woods). They fail on 0.3.83. 1287 tests in all.
- **Bugs:** none new.
- **Picks (change any with one line):** Shared, taken as recommended (D-259): `SNOW_SHADE` 0.6. Claude-led: shade
  scales with cover (no closed-wood threshold); cover read each step (a spring fire lets the snow go); woods do not
  change snowfall; no drawing change; no new questions; Next up Design 85.
