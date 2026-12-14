# Log, PR 64 (moved word for word from `LOG.md` in PR 66)

## PR 64 · v0.3.64 · Build: Meanders 1 (2026-12-14)
- **What:** new `src/sim/meander.js` (D-240), run from `advanceWater` every `MEANDER_EVERY` (9) steps after the wear:
  a river's edge cells on gentle ground read the bend over 7 cells and wear the outer bank (to a pool under the bed),
  laying the same land on the river by the inner bank; roots slow it, undercut woods lose cover. Nothing new to save.
  New `tools/meander-run.cjs` runs each valley beside itself with `MEANDER_RATE` 0 under the same weather.
- **Measured** (256², seeds 1 to 4, 300 years, novice and idle; `meanders.md` § measured): by Year 300, 3.4 to 11.6%
  of the plain's river cells lie 1.2 to 1.7 cells off the before-river; 370 to 1000 banks cut through; oxbows as
  before (0 to 2); soil made or lost 1e-15 of 8 to 23 moved; river cells and open water within 0.2 points of the
  before (they never fill the plain). The shift holds near a cell instead of growing: short of D-122's cell in 25
  years, because the stream's wear and the wash refill an undercut bank. Meanders 2 goes after that (roadmap).
  Tried and dropped: the spec's one-cell bend (moved nothing on wide rivers), cutting only to the bed (held at any
  rate). Cost 1.2 ms a pass at 256² (a water step 1.7), every 9th step: ~5%.
- **Tests:** new `meander.test.cjs` (15: a ring of river wears its outer bank and builds the inside; soil kept to
  1e-12; never below the pool; steep and straight reaches and rate 0 stay put; roots ×0.1, cover falls, rock at
  `ROCK_WEAR`; a 64² valley over 15 years). All fail on 0.3.63 (no module). 903 in all.
- **Bugs:** none new.
- **Claude-led picks (change any with one line):** `MEANDER_RATE` 0.05, `MEANDER_EVERY` 9, `MEANDER_SHARE` 0.5,
  `MEANDER_POOL` 0.002, `MEANDER_REACH` 3, `MEANDER_MIN_BEND` 0.1, `MEANDER_SLOPE` 0.004 (all Proposed); edge cells
  only; the beach on the river cell by the inner bank; undercut trees wash away (no deadwood); the CHANGELOG line;
  ROADMAP PRs 55 to 58 and LOG PR 62 archived word for word; next up Design 65 (beavers and salmon specs).
