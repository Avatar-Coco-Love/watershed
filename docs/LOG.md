# Log

One entry per PR, newest at the bottom. What changed, what was observed, bugs (B-xxx), and every Claude-led pick.
Older entries move word for word to `archive/log-pr<number>.md` (the first PRs a few to a file: `log-pr17-18.md`).

## PR 139 · v0.3.140 · Build: lines at full width soon after a stroke, B-035 (2026-12-27)
- **What:** `ui/thinwork.js` (new) keeps which blocks were last stroked as drafts; `render/frame.js` tells it of each stroke of the line layer, and `main.js` § loop gives it every fourth
  free frame. No sim change, no save change; no sweep.
- **Reproduced** (No. 3, a wood end to end, 10×, 4× throttle, 390×844): 186 blocks still in the old queue 13 s after the lift. Most had been put right by tree marks passing over them, but
  11 (after one stroke) and 15 (after two) were truly thin all 13 s. Now 0 after 2 to 3 s.
- **Two more causes, both fixed:** a second stroke's list replaced the first's, so what still waited was lost; and while a brush is held every line is a draft, trees far from
  the finger too, so 57 to 163 blocks are thin at a lift, not only those under the stroke.
- **Cost:** `npm run perf`, 2 runs each in turn: level, but one new run at plain 10× had an 83 ms gap p95 (others 22 to 23). Not seen again in 4 more runs each (18 to 21 both), and no line is thin in that
  scenario. In the 3 s after a lift in that wood: work p95 +0.8 to +2.1 ms in 4 pairs (old 10.8 to 18.8, new 12.5 to 20.8), already over the 8 ms budget.
- **Looked at** 390×844, 3 s after a stroke in the wood, old and new side by side: no seams.
- **Tests:** `thinwork.test` (new, 15). Its browser part, run on 0.3.139, fails there (2908 colour values off a full restroke, limit 400). 2288 in all, green.
- **Not checked:** a real phone or player.
- **Picks (Claude-led, change any with one line; D-320):** every fourth free frame; nearest the brush first; at most 2 × 2 blocks at once; no thin-line work while a brush is held or the view moves.
- **Moved word for word:** LOG PR 136, changelog 0.3.121, one "Play" line from PROGRESS, two ROADMAP lines.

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
