# Log PR 74 (moved word for word from `LOG.md` in Build 76)

## PR 74 · v0.3.74 · Build: a dam leaks a little (2026-12-15)
- **What:** `leakDams` in `sim/beaver.js`: after every water step each kept dam passes `BEAVER_LEAK` (0.05) of the
  water just upstream of each of its cells to the cell just below (Q-038 a, Confirmed by D-125). Water only moves;
  a left dam (no colony) no longer leaks, it wears. Called from `advanceWater`, so the Worker and the main thread
  both do it. Spec `systems/beavers.md` § a leaking dam; decision D-248. Save shape unchanged.
- **Observed** (`tools/beaver-run.cjs --seeds 4 --years 60 --bots novice,streamside --set BEAVER_LEAK=x`, flow
  below dams at the end of dry summers, mean; before = no beavers): leak 0 9.1e-6 to 8.3e-4; 0.02 hardly moved it
  (mixed); 0.05 up 2 to 4× on 3 of 6 valleys with dry summers, 1.0 to 1.6× on 2, lower on 1 (other dams that run) (e.g. novice 2: 9.1e-6 → 3.7e-5, novice 3: 1.9e-4 →
  5.4e-4), still under the before (4.7e-4 to 1.8e-3): the pond fills first; 0.1 left most ponds near empty a year
  on. Wet-year flood below a dam still 1.4 to 9× lower than the before. Marsh near dams and stays: no change worth
  naming. Cost: at most 21 cells a colony a step.
- **Tests:** new `beaver3.test` (8: the share moves above to below each dam cell, totals hold, no colony no leak; a
  dry season with a small spring: 19× more water below a kept dam than below a tight one, the pond keeps 68% of a
  tight one's; advanceWater leaks every step). Fails on 0.3.73 (no `leakDams`). 1196 tests in all.
- **Claude-led picks (change any with one line):** `BEAVER_LEAK` 0.05 a step (Proposed, Shared balance); the leak
  from the cell just upstream of each dam cell to the one just below (not the whole pond); only kept dams leak.
  LOG PR 72 archived word for word. Next up Design 75.

