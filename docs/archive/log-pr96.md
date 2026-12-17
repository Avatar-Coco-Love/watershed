# Log: PR 96 (moved word for word from LOG.md in Build 99)

## PR 96 · v0.3.96 · Build: the autumn step's red rings cost less (2026-12-16)
- **What:** `sim/salmon.js` `fishRings` without its whole-map loops (D-276): each try climbs from its ring alone and
  counts gravel among the cells it adds (`salmonWay` gains `starts` and `added`); the gravel above a step counts only
  the wider climb's new cells; patches off the way are labelled only near it, their edge cells look round them
  (`patchSites`, `nearMask`). Build 95's code kept as `tests/rings-plain.cjs`; new `tools/ring-time.cjs`. The Debt
  line moved word for word to `archive/roadmap-done.md`; LOG PR 93 archived word for word.
- **Observed** (`node tools/ring-time.cjs --threads 1`, 256², seeds 1 to 4, 40 years, medians of the last 11):
  `fishRings` 2.1 to 5.0 → 0.8 to 1.5 ms (most 4.1 to 6.1 → 1.1 to 2.6); the autumn step 10.2 to 13.7 → 8.8 to 10.0 ms
  (~20%, not the third aimed for: the season's own end, winter's first step, is 7.5 to 8.0 of it, so it is now within
  1.3× of an ordinary season's end). Same rings 160 of 160 autumns. Over 1 ms left: `findGravel` on seed 1 only
  (~1.3). `npm run perf` at 10×: work p95 9.8, gap p95 22.3 ms, within Audit 90's range: frames did not move.
- **Tests:** new `ringspeed.test` +3 (300 of 300 autumns at 128², 6 seeds, with invites; it fails on a cut that
  looks round the way one cell short, 294 of 300; the ring-alone climb fails on 0.3.95). 1385 in all.
- **Bugs:** none new.
- **Picks (Claude-led, change any with one line, D-276):** the step timed in the run (median of 11 autumns), not on
  copies (fresh copies timed 2 to 3× slow); the edge-cell rule; `findGravel` left as is (one seed over 1 ms). No
  Shared or owner question. Next up Build 97.
