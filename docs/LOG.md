# Log

One entry per PR, newest at the bottom. What changed, what was observed, bugs (B-xxx), and every Claude-led pick.
Audits move entries older than the last audit word for word to `archive/`. PR 1 to 3: `archive/log-pr1-3.md`; PR 4 to 5: `archive/log-pr4-5.md`; PR 6 to 8: `archive/log-pr6-8.md`; PR 9 to 10: `archive/log-pr9-10.md`; PR 11 to 12: `archive/log-pr11-12.md`; PR 13: `archive/log-pr13.md`; PR 14: `archive/log-pr14.md`; PR 15: `archive/log-pr15.md`; PR 16: `archive/log-pr16.md`; PR 17 to 18: `archive/log-pr17-18.md`; PR 19: `archive/log-pr19.md`; PR 20 to 21: `archive/log-pr20-21.md`; PR 22 to 23: `archive/log-pr22-23.md`; PR 24 to 25: `archive/log-pr24-25.md`; PR 26 to 28: `archive/log-pr26-28.md`; PR 29 to 30: `archive/log-pr29-30.md`; PR 31: `archive/log-pr31.md`; PR 32: `archive/log-pr32.md`; PR 33 to 34: `archive/log-pr33-34.md`; PR 35 to 36: `archive/log-pr35-36.md`; PR 37 to 38: `archive/log-pr37-38.md`; PR 39: `archive/log-pr39.md`; PR 40: `archive/log-pr40.md`; PR 41: `archive/log-pr41.md`; PR 42 to 43: `archive/log-pr42-43.md`; PR 44: `archive/log-pr44.md`; PR 45: `archive/log-pr45.md`; PR 46 to 47: `archive/log-pr46-47.md`; PR 48: `archive/log-pr48.md`; PR 49: `archive/log-pr49.md`; PR 50: `archive/log-pr50.md`; PR 51: `archive/log-pr51.md`; PR 52: `archive/log-pr52.md`; PR 53: `archive/log-pr53.md`; PR 54: `archive/log-pr54.md`; PR 55: `archive/log-pr55.md`; PR 56 to 58: `archive/log-pr56-58.md`; PR 59 to 60: `archive/log-pr59-60.md`; PR 61: `archive/log-pr61.md`; PR 62: `archive/log-pr62.md`; PR 63: `archive/log-pr63.md`; PR 64: `archive/log-pr64.md`; PR 65: `archive/log-pr65.md`; PR 66: `archive/log-pr66.md`; PR 67: `archive/log-pr67.md`; PR 68: `archive/log-pr68.md`; PR 69: `archive/log-pr69.md`; PR 70: `archive/log-pr70.md`; PR 71: `archive/log-pr71.md`; PR 72: `archive/log-pr72.md`; PR 73: `archive/log-pr73.md`; PR 74: `archive/log-pr74.md`; PR 75: `archive/log-pr75.md`; PR 76: `archive/log-pr76.md`; PR 77: `archive/log-pr77.md`; PR 78: `archive/log-pr78.md`; PR 79: `archive/log-pr79.md`; PR 80: `archive/log-pr80.md`; PR 81: `archive/log-pr81.md`.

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

## PR 83 · v0.3.83 · Build: the two bend switches retried on the scoured beds (2026-12-15)
- **What:** `tools/meander-run.cjs` (256², seeds 1 to 4, 300 years, novice and idle) as built, with `MEANDER_BEACH` 1,
  and with both switches on; both stay off (D-261). No game change; config and test labels name D-261. The owner's
  fourth run of 6 (D-259) and Q-044 answered (a) (D-260) recorded; Q-044 moved word for word to
  `archive/QUESTIONS-ANSWERED.md`. Moved word for word: ROADMAP's PRs 78 to 82 and the Debt bends line
  (`archive/roadmap-done.md`), meanders.md § why bends settle (`archive/meanders-design45.md`), LOG PR 81.
- **Measured** (`meanders.md` § Build 83): bend speed Years 100 to 300 mean 0.40 as built (3 of 8 at 0.5+), 0.26
  with the beach (1 of 8), 0.30 with both (3 of 8; rivers up to 0.8 points narrower, fewer gravel cells). D-249
  asked 6 of 8. Soil kept in every run. Beds a little lower with the beach, but bends no faster.
- **Tests:** no new test (no behaviour change); 1276 tests in all, green.
- **Bugs:** none new.
- **Picks (change any with one line):** Claude-led: both switches stay in the code, off, with no further retry
  planned; the bends' shortfall moves from Debt to Later as a Design question; Next up Build 84 Snowmelt 2.
