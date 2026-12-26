# Log, PR 130 (moved word for word from `LOG.md` in Build 133)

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
