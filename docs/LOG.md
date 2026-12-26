# Log

One entry per PR, newest at the bottom. What changed, what was observed, bugs (B-xxx), and every Claude-led pick.
Older entries move word for word to `archive/log-pr<number>.md` (the first PRs a few to a file: `log-pr17-18.md`).

## PR 125 · v0.3.126 · Build: valley sweeps in minutes, not hours (2026-12-24)
- **What:** `tools/sweep.cjs` and `sweep.yml` (`systems/sweeps.md`, D-313): a screen here (16 seeds at most), a big sweep on up to 20 GitHub machines,
  results saved by key. The 60-minute limit and testing sized to the stakes are in CLAUDE.md, `ORCHESTRATION.md` and its brief. The game is unchanged.
- **Measured:** towers, seeds 129 to 256, both bots, 60 years: 35 min here, 4 min 38 s on GitHub, 3 s when asked again. Every line and both
  summaries match Build 124's own run to the last character, so the machines agree. A screen of 8 valleys: 70 s.
- **Observed:** this container cannot download artifact files (their host is closed to it), but it can read a job's log: the result is there.
- **Tests:** `sweeptool.test`, 12; `docs.test` lets a moved turn be named. The new test caught the join losing every line of `salmon-run`. 1966 in all, green.
- **Not checked:** `sea-run` and `salmon-run` on GitHub (sea ran here, salmon's lines only in the test); starting by hand, possible once on `main`.
- **Picks (Claude-led, change any with one line):** 16 seeds a screen, 256 a big sweep; saved 90 days; the last request stays in the tree;
  three tools fit now, the others join when next needed.
- **Moved word for word:** ROADMAP 125.

## PR 126 · v0.3.127 · Design: 127 to 129 and 131 specced (2026-12-25)
- **What:** no game code but the version number. 0.3.126 played by script: a new player on No. 7 to Year 52 (390×844, touch), No. 2 and 3 (phone)
  and No. 11 (1280×800) untouched to Year 61, then up close; saves paused and opened again.
- **Found, not fixed (B-033):** a valley left paused opens with no rivers until Play. Build 127.
- **Observed:** the red-ring note comes back 10 times in 80 years, often beside "The river is ready"; a run dies out without a word (10 times in 32 runs with a
  light planter, none in 16 with the novice and streamside bots: they plant 150 dabs, a new player perhaps 10). Rivers up close zigzag. Wet and dry years,
  fire, marsh and snow are never explained. Good: menu, time-lapse, first-time plates read well; no console errors.
- **Seen again:** No. 2 up close at Year 18 has dozens of the lake towers (B-032): the strongest case yet for Q-062 (a).
- **Tried in scratch copies, not built in:** the smoothed river line; the salmon notes' new rules on seeds 9 to 16.
- **Not checked:** a real phone or player; why the river ink stays away on a paused load even with the flow given.
- **Tests:** 1966 in all, green; none new (no game code).
- **Picks (Claude-led, change any with one line; D-314):** the four items and their order; their words. **Questions:** none new.
- **Moved word for word:** LOG PR 122, ROADMAP 125, changelog 0.3.108 to 0.3.110.

## PR 127 · v0.3.128 · Build: rivers there on a paused load, and smooth up close (2026-12-25)
- **What:** B-033 fixed, and river lines smoothed (`systems/river-lines.md` § As built). No sim change, no save change.
- **B-033's cause:** the line layer was stroked before the saved water was in, and the "whole redraw" that followed only copied it. Lake shores were
  missing too, and a sheet changed while paused kept its old lines: one fix for all three (`fr.restroke`). The flow is also made from the save.
- **Observed:** the first smoothing traced 40% slower; finding each cell's inflows once brought it level. `npm run perf` twice each in turn against 0.3.127:
  within the noise (10× work p95 9.2 and 9.3 → 9.5 and 8.4 ms).
- **Looked at** No. 2, Year 18, 390×844, fitted and 5× up close, one save, before and after. Loose ends on the wide beds remain, as specced.
- **Tests:** `riverlines.test`, 9. Six fail on 0.3.127; with the flow given but no restroke the ink checks still fail. The "whole equals block" check holds
  on the old code too (it guards the new one): shown to fail with the inflows searched one cell short. 1975 in all, green.
- **Not checked:** a real phone or player; the high water's dashes by eye on a sheet change while paused.
- **Picks (Claude-led, change any with one line):** lines are stroked whole at each sheet change; on a tie the first inflow in reading order leads.
- **Moved word for word:** ROADMAP 127.

## PR 128 · v0.3.129 · Build: salmon notes that agree, and say when a run ends (2026-12-25)
- **What:** the red ring joined the needs' teller (`ui/needs.js`): one gap, one memory. A run empty 4 autumns says it died out and why; the next says
  "back" (`systems/salmon-notes.md`). No sim change (8 valleys, 80 years: every other number the same as 0.3.128), no save change.
- **Screen** (new bot `light`, 10 dabs in Years 3 and 4; seeds 17 to 24, 80 years): ring notes a valley 8 → 1 (median; 15 → 2 at most). Runs died
  out 4 times, on 2 of 8 valleys; each end was told, 3 "clean again" and 1 "too little shade", and each return said "back".
- **Observed:** the sweep tool's key knew only `src/sim`, so a changed teller would have handed back an old result: it now also covers the `src/ui` file a tool reads.
- **Tests:** 51 new: `needs.test` 20, `key.test` 30 (5 sizes), `sweeptool.test` 1. 46 fail on 0.3.128; the other 5 ("the end is told once", "a run back drops it") guard
  the new code: they fail with an end left pending. 2026 in all, green.
- **Not checked:** a real phone or player; an end met in ordinary play in the browser (the numbers were set by hand there; the screen met them headless).
- **Picks (Claude-led, change any with one line):** a ring already invited to is not named; an end ignores the 3-year gap, counts as that need told, and if the plate is
  busy waits for the next autumn (dropped if fish come first); no ring note before Year 3, as for needs.
- **Moved word for word:** LOG PR 123, ROADMAP 128.

## PR 129 · v0.3.130 · Build: first-time lines (2026-12-26)
- **What:** `ui/firsts.js` (new), asked by `key.sync()`: the first snow, marsh, wet year, dry year and fire each get one line, once ever, under
  `watershed.firsts` (`systems/happenings.md` § Build 129, all five rules). No sim change, no save change.
- **Observed:** the first screenshot had the snow line up over a map with no snow on it yet: the Worker's water is ahead of the drawn map. The line now
  reads the water as last drawn. Counting snow and marsh every frame cost up to 1 ms; each array the Worker sends is now counted once.
- **Looked at** Nos. 3, 7 and 12, 21 to 23 years at 10×, 390×844: snow in Year 1, marsh in Year 4, a dry or wet year from Year 8 to 19; each line up 5 s.
- **Tests:** `firsts.test`, 42 (the file cannot load on 0.3.129: there is no `ui/firsts.js`). 2068 in all, green.
- **Not checked:** a real phone or player; a fire's line in ordinary play (the sign was set by hand; none burned in the three valleys).
- **Picks (Claude-led, change any with one line):** two years apart from start to start, by the clock; 50 marsh cells and 1% snow kept as specced; a line cut short
  by anything (also the menu, the time-lapse, or leaving the map for snow and marsh) is dropped and may come again two years on. It shows while the thing is there when
  it starts: at 10× five seconds are over a year, so a fire or the snow may be gone before its line is.
- **Moved word for word:** LOG PR 124, ROADMAP 129, changelog 0.3.111 and 0.3.112, two lines of Waiting on the owner.
