# Log

One entry per PR, newest at the bottom. What changed, what was observed, bugs (B-xxx), and every Claude-led pick.
Older entries move word for word to `archive/log-pr<number>.md` (the first PRs a few to a file: `log-pr17-18.md`).

## PR 140 · v0.3.141 · Audit: four sweeps of PRs 131 to 139 (2026-12-27)
- **How:** no subagent tool in this run: the four sweeps in turn, performance first with nothing else running, from git worktrees.
- **B-038, fixed: a valley paused, closed and opened again did not look the same** (D-315; Nos. 2, 3 and 5, Year 13). Opened paused it had no brown rings, and the Animals plate said
  "No brown circle yet: beavers need woods by a stream" until a new season (at 1×, up to 10 s): the rings are not saved, and only the Worker's seasons brought them. Before the
  close, the map stood up to 5 water steps behind, and old river ink took up to 14 s to be redrawn. Now the rings are found on load, a pause paints the last water, and the ink takes 7 to 8 s.
  What still differs (about 4% of the map's pixels): the course of some river lines, and a few tree marks. River lines hold their course and width on purpose while the flow swells (D-227); a reopened map traces them afresh.
- **B-037, fixed:** a page that dies before its save (every 15 s at 10×, about 4 years) opened on, say, Year 57 with a time-lapse frame of a Year 60 that never happened, and never noted
  its own. Found by reading, then seen by script. Such frames and marks are now dropped on opening.
- **B-036, fixed:** two kinds of news off the screen the same way stand 52 px apart along the edge.
- **PR 139 looked at again:** 186 to 208 thin blocks at a lift, 0 to 4 left 3.5 s on, in 3 valleys (two rounds). The 83 ms gap did not come back: 13 runs at plain 10× since, 20.6 to 28.0. PR 138: the line and the counts agree.
- **Performance** against Audit 130's build, 3 runs each in turn: level (ROADMAP Debt); plain 10× work p95 was higher in all 3 pairs, by 0.2 to 1.6 ms. Profile (10 s, 10×, 4×), top self time: `drawImage` 902 ms (Audit 130's
  build 976), `renderWater` 187 (246), garbage collector 141 (134). `onScreen` stood 4th: it asked the page for the screen's size for every block (112 ms); now once a view, and it is off the list.
- **The fixes against 0.3.140,** 3 runs each in turn, on a busier machine: level. A first version redrew river ink faster at 10× too; it leaned 0.4 to 2.3 ms worse in both pairs, so it is for a pause only.
- **Touch:** `npm run touch` clean at all 7 sizes; a pinch with each of the five tools changes nothing.
- **Docs drift fixed:** `beaver-look.md` (where `damMarks` is), `beavers.md` (rings on load). Dead code: one unused import in `ui/swim.js`.
- **Tests:** `paused.test` (new, 5; 3 fail on 0.3.140), and one more or two in `shorework`, `news` and `lapsenow.test`, one failing there in each. 2298 in all, green.
- **Not checked:** a real phone or player.
- **Picks (Claude-led, change any with one line; D-321):** the sound's numbers moved to `config-sound.js`; two marks of one kind may share a spot; Build 141 is the growing wood at 10×.
- **Moved word for word:** LOG PRs 137 and 138, changelog 0.3.122, one "Play" line from PROGRESS, three ROADMAP Debt items.
- **Workflow review:** too much: a second and third perf round for a change that only a paused map needed. Too little: D-315's comparison was run once at Audit 130 for the land alone; nobody asked
  whether the rings or the ink matched. Change: `paused.test` now asks it on every run.

## PR 141 · v0.3.142 · Build: the beavers' circles stay put, and only yours count (2026-12-27; a playtest fix, ahead of the plan)
- **From play:** the owner's girlfriend, at 1×: circles say "too many", vanish quickly, come back quickly. Reproduced on 8 valleys (`tools/brown-rings.cjs`, new; 60 years): median 3 months, 131 vanishings a valley, 17 of 61 taps in vain.
- **What:** circles are chosen once a year and hold their place (`sim/beaver.js` § rings, `systems/beaver-rings.md`); every tap is kept and honoured; the player's three places are their own (D-322, owner); circles show only with their
  animal chosen (D-323, owner). Save format 16.
- **Now,** the same 8 valleys: median 31 years, none under a year, 2 vanishings a valley in 60 years, 70 of 70 taps brought beavers. Colonies that come by themselves: 31, as before. With a tap every 3 years a valley holds 4 to 5 colonies, not 2 to 3: more dams and ponds.
- **B-039, fixed:** a circle could show with a quarter missing for some seconds in a busy valley: its redraw kept its old place at the end of the queue, and could be dropped for a block of trees that starts at the same corner.
- **Looked at** 390×844: Beavers chosen (circles), Plant (none; the invited place keeps its lodge mark).
- **Tests:** `beaverrings.test` (new, 25), fails on 0.3.141; `animals`, `beaver2`, `salmon2`, `firsts` and `key.test` follow the new rules. 2319 in all, green.
- **Not checked:** a real phone or player; the look and speed of a valley with six colonies.
- **Picks (Claude-led, change any with one line):** 5 failing years before a circle goes; 10 years before a poor one gives way; limits 3 times looser to stay than to come; red circles hide too; the wording of "All 3 of your beaver families live here",
  of the first-time line, of the red circle's note, and of "No beavers came: the woods by the circle are gone"; beavers that come by themselves prefer a stream away from your circles.
- **Moved word for word:** LOG PR 139, changelog 0.3.123, D-241.
