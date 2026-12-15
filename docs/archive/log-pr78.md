# Log: PR 78 (archived word for word from LOG.md, Audit 80)

## PR 78 · v0.3.78 · Build: Links 1, woods soak the rain (2026-12-15)
- **What:** `sim/water.js` soakRain, called after each step in advanceWater when trees exist: a wooded cell takes
  `FOREST_SOAK` × cover of the step's rain off its surface into `water.soak` and lets 1 / (`SOAK_SEASONS` × 30) of the
  store seep back each step onto the cell (D-254). `waterTotal` counts the store. Save shape unchanged. New
  `tools/soak-run.cjs`. `links.md`: open loop A closed, a trees → water row, measured line. CHANGELOG 0.3.68 to 0.3.71
  archived word for word (`archive/changelog-0.3.68-71.md`).
- **Measured first** (`soak-run.cjs`, 128², seeds 1 to 4, one headwater stream, wooded end to end against bare): in
  ordinary years the swing is tiny either way (peak ×0.98, late summer ×1.01: lakes above already even it out); over
  60 years of real weather, wet-spring peak ×0.96 / ×0.91 / ×0.90 and dry late summer ×1.08 / ×1.13 / ×1.15 at 0.5
  for a season / 0.9 for a season / 0.9 for two. Seed 1's stream dries out in dry summers wooded or not. About 83% of
  the rain dries off before it leaves (seed 1, Year 5), so the woods steady streams but cannot fill them. Cost:
  0.8 ms a 256² step at full cover (a water step ~4.3 ms); seeping to the lowest neighbour cost 1.7 ms.
- **Tests:** `soak.test` +9 (peak lower, stream runs on, every drop kept, bare holds nothing, nothing negative, any
  batching the same, soaks only under trees, no trees = as before, config). They fail on 0.3.77. 1218 tests in all.
- **Bugs:** none new.
- **Picks (change any with one line):** Shared, taken as recommended (D-251): `FOREST_SOAK` 0.9, `SOAK_SEASONS` 1.
  Claude-led: seep onto the cell, not the lowest neighbour (half the cost); store not saved (refills in a season);
  the soak runs after the step, not in its hot loop; Next up Build 79, Links 2.
