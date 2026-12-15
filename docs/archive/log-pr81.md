# Log: PR 81 (moved word for word from `LOG.md` in Build 83)

## PR 81 · v0.3.81 · Build: Links 3, a long drought thins young woods (2026-12-15)
- **What:** new `droughtForest` (`sim/forest.js`) and `longDrought` (`sim/water.js`): as the summer of a second dry
  year in a row starts, young stands on dry ground die in 4 × 4 patches, driest first, and stand as twice the usual
  deadwood (D-257). Q-023 answered (a), its "no trees die of drought alone" clause superseded (D-256); Q-023 moved word
  for word to `archive/QUESTIONS-ANSWERED.md`. New `tools/drought-run.cjs`. `links.md`: loop C closed; Links 1 and 2's
  build notes moved word for word to `archive/links-built.md`. LOG PR 79 archived word for word. Save shape unchanged.
- **Measured** (`drought-run.cjs`, 256², seeds 1 to 4, 300 years, novice and idle, against 0.3.80): 9 to 13 long
  droughts a valley; each kills 0 to 2% of the woods, 4 to 14% when it meets a novice's young planting (seed 3, Year
  13); century-end woods within −3.0 to +0.4 points (most within 1). Fires reach few patches: 0 to 8 dead cells burn
  per spell. At kill 0.5 (probe, 128²): up to 27% of a young valley's woods in one spell.
- **Tests:** `thin.test` +19 (about KILL of bone-dry young stands die; old woods and damp ground spared; whole patches;
  snag deadwood exact; driest first; seeded; long droughts only; at summer's start only; batching alike; config).
  They fail on 0.3.80 (no `droughtForest`). 1254 tests in all.
- **Bugs:** none new. Observed: the drought-to-fire link is weak (patches lie at thin wood edges, strikes land in thick
  woods); left as measured.
- **Picks (change any with one line):** Shared, taken as recommended (D-251): `DROUGHT_KILL` 0.3, `DROUGHT_YOUNG` 30,
  `DROUGHT_DRY` 0.2. Claude-led: 4-cell patches; snags ×2 deadwood; at summer's start (before the lightning); no new
  map drawing (thinner marks and the Forest sheet's deadwood hatch show it); Next up Build 82 Snowmelt 1.
