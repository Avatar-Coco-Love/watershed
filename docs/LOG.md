# Log

One entry per PR, newest at the bottom. What changed, what was observed, bugs (B-xxx), and every Claude-led pick.
Audits move entries older than the last audit word for word to `archive/`. PR 1 to 3: `archive/log-pr1-3.md`; PR 4 to 5: `archive/log-pr4-5.md`; PR 6 to 8: `archive/log-pr6-8.md`; PR 9 to 10: `archive/log-pr9-10.md`; PR 11 to 12: `archive/log-pr11-12.md`; PR 13: `archive/log-pr13.md`; PR 14: `archive/log-pr14.md`; PR 15: `archive/log-pr15.md`; PR 16: `archive/log-pr16.md`; PR 17 to 18: `archive/log-pr17-18.md`; PR 19: `archive/log-pr19.md`; PR 20 to 21: `archive/log-pr20-21.md`; PR 22 to 23: `archive/log-pr22-23.md`; PR 24 to 25: `archive/log-pr24-25.md`; PR 26 to 28: `archive/log-pr26-28.md`; PR 29 to 30: `archive/log-pr29-30.md`; PR 31: `archive/log-pr31.md`; PR 32: `archive/log-pr32.md`; PR 33 to 34: `archive/log-pr33-34.md`; PR 35 to 36: `archive/log-pr35-36.md`; PR 37 to 38: `archive/log-pr37-38.md`; PR 39: `archive/log-pr39.md`; PR 40: `archive/log-pr40.md`; PR 41: `archive/log-pr41.md`; PR 42 to 43: `archive/log-pr42-43.md`; PR 44: `archive/log-pr44.md`; PR 45: `archive/log-pr45.md`; PR 46 to 47: `archive/log-pr46-47.md`; PR 48: `archive/log-pr48.md`; PR 49: `archive/log-pr49.md`; PR 50: `archive/log-pr50.md`; PR 51: `archive/log-pr51.md`; PR 52: `archive/log-pr52.md`; PR 53: `archive/log-pr53.md`; PR 54: `archive/log-pr54.md`; PR 55: `archive/log-pr55.md`; PR 56 to 58: `archive/log-pr56-58.md`; PR 59 to 60: `archive/log-pr59-60.md`; PR 61: `archive/log-pr61.md`; PR 62: `archive/log-pr62.md`; PR 63: `archive/log-pr63.md`; PR 64: `archive/log-pr64.md`; PR 65: `archive/log-pr65.md`; PR 66: `archive/log-pr66.md`; PR 67: `archive/log-pr67.md`; PR 68: `archive/log-pr68.md`; PR 69: `archive/log-pr69.md`; PR 70: `archive/log-pr70.md`; PR 71: `archive/log-pr71.md`; PR 72: `archive/log-pr72.md`; PR 73: `archive/log-pr73.md`; PR 74: `archive/log-pr74.md`; PR 75: `archive/log-pr75.md`; PR 76: `archive/log-pr76.md`; PR 77: `archive/log-pr77.md`; PR 78: `archive/log-pr78.md`; PR 79: `archive/log-pr79.md`; PR 80: `archive/log-pr80.md`; PR 81: `archive/log-pr81.md`; PR 82: `archive/log-pr82.md`; PR 83: `archive/log-pr83.md`; PR 84: `archive/log-pr84.md`; PR 85: `archive/log-pr85.md`; PR 86: `archive/log-pr86.md`; PR 87: `archive/log-pr87.md`; PR 88: `archive/log-pr88.md`; PR 89: `archive/log-pr89.md`; PR 90: `archive/log-pr90.md`; PR 91: `archive/log-pr91.md`; PR 92: `archive/log-pr92.md`; PR 93: `archive/log-pr93.md`; PR 94: `archive/log-pr94.md`; PR 95: `archive/log-pr95.md`.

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

## PR 97 · v0.3.97 · Build: § sheets moves out of main.js (2026-12-16)
- **What:** new `src/ui/sheets.js` `makeSheets` (which sheet shows, its flow arrows, `compose`, `landFade`, the start
  land's arrival); `paintWater` stays in main.js and is passed in; `__ws` keeps `sheet`, `arrows`, `baseHeight`.
  `src/main.js` 429 → 399 lines. `docs.test` gains the soft cap (main.js under 400). LOG PR 94 archived word for word.
- **Observed** (Playwright, 390×844 touch, seed 3, Year 4): one screenshot per sheet (map, Water, Soil, Forest,
  Change) before and after, the same by eye; the few pixels apart are the Worker's water at capture time. 55 arrows
  on Water both times; the Change sheet gets its start land; no console error.
- **Tests:** `docs.test` +1 (fails on 0.3.96 at 429 lines). 1386 in all, green.
- **Bugs:** none new.
- **Picks (Claude-led, change any with one line, D-277):** `water`, `sweeper`, `fr` and the time-lapse are passed as
  getters (they are made after the sheets); the cap counts lines as `wc -l` does; to reach it, `forestShares` joins
  its module's import and the loop's `last = now` its line. No Shared or owner question. Next up Build 98.

## PR 98 · v0.3.98 · Build: the Plant dab moves out of main.js (2026-12-17)
- **What:** new `src/ui/plant.js` `makePlant` (a dab plants at once and is kept, `send` gives the stroke's dabs to the
  Worker on release, `clear` drops them when a pinch takes the stroke back, `takesAt` for the Plant ring). main.js
  keeps the stroke and its box; `plantDab` and `canTake` leave its imports. `src/main.js` 399 → 389 lines; the
  `docs.test` cap lowered to 390. The owner's sixth run of 6 recorded (D-278): 99 to 103 in `ROADMAP.md` M3; done M3
  lines 75 to 98 and the main.js Debt line moved word for word to `archive/roadmap-done.md`; LOG PR 95 archived word for word.
- **Observed** (Playwright, 390×844 touch, seed 3): Plant and the Forest sheet, three held dabs; the saplings show at
  once on the sheet, the ring round the brush, cover 0 → 130; no console error.
- **Tests:** new `plant.test` +9 (headless: plants, kept, Forest repaint only when it shows, rock and open water plant
  nothing, sent once, dropped on a pinch, `takesAt` through the view; fails on 0.3.97, which has no `ui/plant.js`). 1395 in all, green.
- **Bugs:** none new.
- **Picks (Claude-led, change any with one line, D-279):** the stroke stays in main.js; the Forest repaint passed in;
  the run's six items and their order (D-278). No Shared or owner question. Next up Build 99.
