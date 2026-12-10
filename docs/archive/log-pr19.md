# Log: PR 19 (moved word for word from `LOG.md`)

## PR 19 · v0.2.19 · Build: rock wears more slowly than soil (2026-12-07)
- **What:** `stepErosion` counts each cell's cut against its soil: the soil goes at the full rate, the rest from the
  rock at `ROCK_WEAR` (Q-021 placeholder a: 0.25). Deposits stay soil; no save change. Spec `erosion.md` § rock, D-216.
  Tests: erosion +4 (two fail on the old code: bare rock cut as fast as soil). PR 16's log entry moved to `archive/`.
- **Observed (seeds 1 to 4, 128², rain and wash):** deepest 30-year cut 0.05–0.08 → 0.016–0.036; rock worn a quarter
  or less; 100 years 0.08–0.13 → 0.05–0.08; river-moved soil ~25% less; bare-rock share within 2 points. (b) 0.5 and
  (c) 0.1 measured for Q-021. Note: in this run bare rock reaches 32–45% in 30 years at 128² with no forest, above
  `soil.md`'s 14% (seed 1, other setup); for the Audit to re-measure.
- **Bugs:** none.
- **Claude-led picks (change any with one line):** the cut is counted per cell before the slump spread (a slump can
  move a touch of rock at full rate); no soil layer means all land wears alike; `ROCK_WEAR` 0.25 placeholder (Shared).
