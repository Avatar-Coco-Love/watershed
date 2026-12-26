# Log

One entry per PR, newest at the bottom. What changed, what was observed, bugs (B-xxx), and every Claude-led pick.
Older entries move word for word to `archive/log-pr<number>.md` (the first PRs a few to a file: `log-pr17-18.md`).

## PR 130 · v0.3.131 · Audit: four sweeps of PRs 121 to 129 (2026-12-26)
- **How:** no subagent tool in this run either: the four sweeps in turn, performance with nothing else running, from git worktrees.
- **Correctness. B-034, fixed:** at 10× the lower two thirds of the map kept the land and contour lines of Year 1. Each season's worn land made the
  redraw queue anew from the top row, and frames redraw only part of it a season. No. 2, 50 s at 10×, with or without 4× throttle: blocks waited 12 years,
  as long as the run; now 2.2 at most, and none 6 s after a pause. Seen by opening a paused valley again: the lake towers "appeared". They were
  there all along (B-032), so towers show more in play until Build 131.
- **Found, not fixed: B-035**, thin lines after a stroke in a grown wood at 10×: 188 blocks still waiting 9 s on (No. 3, planted all over, 4×; ROADMAP Debt).
- **Looked into, no bug:** whether the 2-year gap hides the first fire's line (its dry year speaks first): on 8 valleys (seeds 17 to 24, 80 years, 10 dabs) all 7 that
  burned told it at the first fire. A line's 5 s over a year at 10×: a known limit, nothing worse found.
- **Performance** against Audit 120's build, 4 runs each in turn: no change beyond the noise (ROADMAP Debt); with the fix (2 runs) 10× is 8.6 / 19.8–21.1. Two runs hinted that fish
  cost more; two more did not. Profile (10 s, 10×, 4×), top self time: `drawImage` 756 ms (Audit 120's build 930), `renderWater` 215 (228), garbage collector 106 (123).
- **Touch:** `npm run touch` clean at all 7 sizes; every note's plate clear of the bar, map and brush at 12 sizes; a quick pinch changes nothing with any tool.
- **Docs drift fixed:** `fire.md` (2 strikes, 10 in the game), `help.md` (what the hints button forgets), `erosion.md` (blocks waiting). Dead code: one unused import in `ui/lapse.js`.
- **Tests:** `wornwork.test` +2, both fail on 0.3.130 (4 of 16 blocks ever redrawn; none on screen first). 2070 in all, green.
- **Not checked:** a real phone or player.
- **Picks (Claude-led, change any with one line):** the longest waiting block first, one on screen and one off it a frame (D-315); the map's signs move to Build 132.
- **Moved word for word:** LOG PRs 125 to 127, changelog 0.3.113 and 0.3.114, two ROADMAP lines, Audit 120's perf line.
- **Workflow review:** too much: re-reading code that tests already cover; it found nothing. Too little: nobody compared the map on screen with the land under it, so
  B-034 lived beside a passing test for 77 PRs (its test never sent a second season). Change: audits compare a valley with itself reloaded (D-315).

## PR 131 · v0.3.132 · Build: the towers' fix on (2026-12-26)
- **What:** `SCOUR_LAY` 1 and `MEANDER_HEAP` 0.015 (D-316, the owner's yes to Q-062), nothing retuned. `sim/lay.js` measures a delta's cells only in its own water: the same land
  to the last bit (3 valleys, 3 years), a little sooner. Docs only: the visible beaver (D-317, `systems/beaver-look.md`) and the Animals button (D-318, `systems/animals.md`).
- **Screen** (seeds 129 to 136, both bots, 60 years): the config switch gives Build 124's 16 lines to the last character. Off → on: valleys with a tower 16 → 0 of 16;
  to the sea at Year 60, idle 4 → 5, novice 6 → 6.
- **Old saves** (0.3.131, Year 24, seeds 2 and 8): 14 and 30 towers at load, 0 within two seasons.
- **Frames** (390×844, 10×, the page 4× throttled and the Worker made 4× slower, Years 24 to 27, wet in 24 to 26; nothing else running; seeds 8 and 11, 10 runs before, 7 after, in turn):
  48 to 54 a second → 50 to 55; gap p95 30 to 41 → 29 to 37 ms. The water's updates pause longer at a flood step (the longest 0.2 to 0.8 → 0.4 to 0.9 s) and it runs further behind
  the clock (at worst 1.7 → 2.1 s, then catches up). Not visible in the frames, so left.
- **Looked at** No. 8, Year 25, 390×844, one save in both versions, far out and close: 161 towers against none; rivers, woods and lakes otherwise alike.
- **Tests:** `tower.test` now compares the game with a copy that has the switches off (it was the other way round), 2 of its checks fail with the old config; `sweeptool.test` changes the same number from 1 to 0. 2070 in all, green.
- **Not checked:** a real phone or player.
- **Picks (Claude-led, change any with one line):** the two specs' open points are listed in each; order 132 beaver, 133 Animals, 134 the map's signs, Design 135.
- **Moved word for word:** LOG PR 128, D-244, D-245, Q-062, six ROADMAP lines.

## PR 132 · v0.3.133 · Build: beavers you can see (2026-12-26)
- **What:** the owner's look (D-317, `systems/beaver-look.md`): `render/beaver.js` (new: dam, lodge, beaver, where it swims) and `ui/swim.js` (new: the beavers' own layer
  and the news marks). No sim change, no save change.
- **Is there a pond?** 12 valleys (seeds 1 to 12, novice, 50 years, 3424 colony-seasons): open water upstream within 9 cells in 25%, only a drawn river in 41%, only marsh in 21%,
  nothing wet in 12%. So it takes the best of these near its dam, and rests on its lodge when there is none. About once in 11 seasons its water moves away from it: it dives and comes up elsewhere.
- **Frames** (390×844, 4× throttled, No. 12 from Year 41, one colony, 3 runs each in turn, 8 s): 10× work median 7.0 to 7.3 → 7.3 to 7.6 ms, p95 15.7 to 17.7 → 15.8 to 16.7,
  gap p95 32 to 39 → 34 to 37; 1× work median 5.7 to 6.0 → 5.9 to 6.5, 59 frames a second both. A small cost, about 0.3 ms a frame. `npm run perf` was not run: its valley has no beavers.
- **Looked at** Nos. 3 and 12, Years 26 and 42, 390×844, the whole valley and close up: no ring hidden. The edge arrow's badge sat off its middle; fixed.
- **Tests:** `beaverlook.test` (new, 18; it cannot load on 0.3.132: no `render/beaver.js`); `beaver.test` counts the new dam's strokes. 2088 in all, green.
- **Not checked:** a real phone or player; two colonies 12 cells apart in ordinary play (a test sets them by hand).
- **Picks (Claude-led, change any with one line):** 6 px a second far out, 12 close up; it waits 2 s at each end; at most 9 cells upstream of its dam; the dam at least 18 px long far out;
  a lodge turns to the other side where another colony is within 24 cells; the news mark is a brown ring that pulses, or an arrow with a lodge at the edge, 10 s or as long as the words;
  the beaver shows on every sheet, in winter too; the share picture has the new dam and lodge (it draws the map's own marks), without the beaver.
- **Moved word for word:** LOG PR 129, changelog 0.3.115 and 0.3.116, one ROADMAP line.
