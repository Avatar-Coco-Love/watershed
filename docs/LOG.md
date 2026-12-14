# Log

One entry per PR, newest at the bottom. What changed, what was observed, bugs (B-xxx), and every Claude-led pick.
Audits move entries older than the last audit word for word to `archive/`. PR 1 to 3: `archive/log-pr1-3.md`; PR 4 to 5: `archive/log-pr4-5.md`; PR 6 to 8: `archive/log-pr6-8.md`; PR 9 to 10: `archive/log-pr9-10.md`; PR 11 to 12: `archive/log-pr11-12.md`; PR 13: `archive/log-pr13.md`; PR 14: `archive/log-pr14.md`; PR 15: `archive/log-pr15.md`; PR 16: `archive/log-pr16.md`; PR 17 to 18: `archive/log-pr17-18.md`; PR 19: `archive/log-pr19.md`; PR 20 to 21: `archive/log-pr20-21.md`; PR 22 to 23: `archive/log-pr22-23.md`; PR 24 to 25: `archive/log-pr24-25.md`; PR 26 to 28: `archive/log-pr26-28.md`; PR 29 to 30: `archive/log-pr29-30.md`; PR 31: `archive/log-pr31.md`; PR 32: `archive/log-pr32.md`; PR 33 to 34: `archive/log-pr33-34.md`; PR 35 to 36: `archive/log-pr35-36.md`; PR 37 to 38: `archive/log-pr37-38.md`; PR 39: `archive/log-pr39.md`; PR 40: `archive/log-pr40.md`; PR 41: `archive/log-pr41.md`; PR 42 to 43: `archive/log-pr42-43.md`; PR 44: `archive/log-pr44.md`; PR 45: `archive/log-pr45.md`; PR 46 to 47: `archive/log-pr46-47.md`; PR 48: `archive/log-pr48.md`; PR 49: `archive/log-pr49.md`; PR 50: `archive/log-pr50.md`; PR 51: `archive/log-pr51.md`; PR 52: `archive/log-pr52.md`; PR 53: `archive/log-pr53.md`; PR 54: `archive/log-pr54.md`; PR 55: `archive/log-pr55.md`; PR 56 to 58: `archive/log-pr56-58.md`; PR 59 to 60: `archive/log-pr59-60.md`; PR 61: `archive/log-pr61.md`; PR 62: `archive/log-pr62.md`.

## PR 63 · v0.3.63 · Build: Wetlands 2 (2026-12-14)
- **What:** D-121's effects, each in the sim: a wetland's water dries `WETLAND_HOLD` (0.5) slower (`stepWater`'s
  evaporation, inlined in the hot loop), floods lay `WETLAND_SILT` (2) times the silt on it (`staySilt`), it never
  lights (`canLight`), and no sapling takes there, planted or seeded (`canTake`, `sow`; the Plant ring is dashed).
  `tools/wetland-run.cjs` measures the four after Year 10, and `--root` runs another checkout for a before-and-after.
- **Measured** (256², seeds 1 to 4, 100 years, novice; before = 0.3.62 the same hour): end of dry summers, water a
  cell +11 to +14% (1.11/1.57/1.77/1.75 → 1.27/1.79/1.99/1.94e-3), river cells 5.70/4.43/3.72/5.52 → 5.98/4.50/
  3.98/6.09%; silt a year on a wetland cell against a cell beside it ×1.1 to 1.4 → ×2.1 to 2.7; wetland cells
  burned 27/26/52/61 → 0; wetland under trees at Year 100 50 to 63% → 27 to 43%; wetland by decade 2.0 to 4.4% →
  2.2 to 4.7%. `fire-run.cjs` (4 seeds × 300 years): share of the woods burned a century, novice 15/28/35% → 13/27/32%, idle 19/25/36% → 19/25/32%; largest fire median, novice 721/1290/1032 → 612/1450/923 cells (a little less, as the spec expected).
  Tried first and dropped: outflows slowed as well: wetland spread to 3.3 to 8.1% and dry-summer rivers fell (D-239).
  `stepWater` 256²: 1.9 ms a step before and after (the inlined check; a closure cost 15%).
- **Tests:** new `wetland2.test.cjs` (11: the sponge holds and feeds below, keeps every drop, a drying wetland too;
  2× silt, none far from a river; a fire stops at a wooded wetland, lightning never lights one; planting and seeding
  skip it). 8 of 11 fail on 0.3.62 (the rest are guards). `forest-plain.cjs` takes the same rule. 888 in all.
- **Bugs:** none new.
- **Claude-led picks (change any with one line):** the sponge as slower drying only (D-239); `WETLAND_HOLD` 0.5,
  `WETLAND_SILT` 2 (Proposed); a wetland under trees still never burns; trees already there stay (Q-032 queued);
  CHANGELOG 0.2.42 to 0.2.44 and LOG PR 61 archived word for word; next up Build 64, Meanders 1.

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

## PR 65 · v0.3.65 · Design: beavers and salmon specs (2026-12-14)
- **What:** new `systems/beavers.md` (Beavers 1 and 2) and `systems/salmon.md` (Salmon 1 and 2), each with why, the
  rule, look, what is saved, measurements before building and thin slices; D-241; Q-033 to Q-037 in `QUESTIONS.md`;
  ROADMAP's M3 list. No gameplay code. CHANGELOG 0.2.45 to 0.2.49 archived word for word (near the cap).
- **Played** 0.3.64 at 390×844 (No. 21, 10× to Year 21, no planting): marsh tufts at lake heads and stream flats
  (1.8%); streams one to three cells wide; no woods anywhere (valleys start bare); the Change sheet shows brown fans
  where streams enter lakes and rust speckle on bare slopes. No console errors.
- **Measured** (scratch run, 256², seeds 1 to 4, 60 years): beaver-ready stream sites (gentle, flow 1 to 6×
  `RIVER_FLOW`, wood within 4 cells summing 12+): idle none ever; novice 13 to 32 at Year 10, 51 to 112 at Year 60.
  River cells whose water reaches the mouth: 59/1/9/0% by seed (the rest ends in lakes with no outlet); a climb
  limit changes that by 1 to 9 points. Shaded clean gravel: novice 550 to 1540 cells on seed 1, 0 to 75 on 2 to 4.
- **Tests:** none new (docs only); docs checks green.
- **Bugs:** none new.
- **Claude-led picks (change any with one line):** a dam as soil topped up yearly, not a layer (D-241); colonies and
  the run saved with the trees (formats 7 and 8); dam bar with downstream ticks, half-disc lodge, red autumn chevrons
  on gravel; one-season notes "Beavers have dammed a stream", "Salmon are running up the river"; the run's number on
  the Water sheet's key in autumn; starting numbers in both specs (Proposed); next up Build 66, Beavers 1.
