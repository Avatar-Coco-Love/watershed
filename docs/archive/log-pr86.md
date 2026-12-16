## PR 86 · v0.3.86 · Build: Snowmelt 3, rain on snow (2026-12-15)
- **What:** `goneBy(h, cover, early)` and `meltSnow(..., early)` in `sim/snow.js`; `advanceWater` passes
  `SNOW_RAIN_EARLY` (0.3) in a wet year's spring, so the snow goes in its first fifth (D-263, D-266). No save or Worker
  change. `tools/snow-run.cjs --wet 1` counts wet springs only. Moved word for word: snowmelt.md's Snowmelt 1 and 2
  measurements (`archive/snowmelt-measured1-2.md`), LOG PR 83.
- **Measured** (`snowmelt.md` § Snowmelt 3): wet springs' open water +0 to +0.1 points, the mouth's top step within
  1%, a headwater's +0.4 to +3.6%; under a closed wood the headwater's top step stays lower. Perf within noise.
- **Tests:** new `snowrain.test` +11 (4 fail on 0.3.85: gone by step 8 not 22, the wood beside bare ground, the
  number); an ordinary spring matches the old rule step for step; 1298 tests in all, green.
- **Bugs:** none new.
- **Picks (change any with one line):** Shared, taken as recommended (D-259): 0.3 kept. Claude-led: the shade is
  scaled too; `--wet` in the tool; no new drawing or sound; Next up Build 87 Time-lapse 1.
