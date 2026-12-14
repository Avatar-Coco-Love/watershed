# Log

One entry per PR, newest at the bottom. What changed, what was observed, bugs (B-xxx), and every Claude-led pick.
Audits move entries older than the last audit word for word to `archive/`. PR 1 to 3: `archive/log-pr1-3.md`; PR 4 to 5: `archive/log-pr4-5.md`; PR 6 to 8: `archive/log-pr6-8.md`; PR 9 to 10: `archive/log-pr9-10.md`; PR 11 to 12: `archive/log-pr11-12.md`; PR 13: `archive/log-pr13.md`; PR 14: `archive/log-pr14.md`; PR 15: `archive/log-pr15.md`; PR 16: `archive/log-pr16.md`; PR 17 to 18: `archive/log-pr17-18.md`; PR 19: `archive/log-pr19.md`; PR 20 to 21: `archive/log-pr20-21.md`; PR 22 to 23: `archive/log-pr22-23.md`; PR 24 to 25: `archive/log-pr24-25.md`; PR 26 to 28: `archive/log-pr26-28.md`; PR 29 to 30: `archive/log-pr29-30.md`; PR 31: `archive/log-pr31.md`; PR 32: `archive/log-pr32.md`; PR 33 to 34: `archive/log-pr33-34.md`; PR 35 to 36: `archive/log-pr35-36.md`; PR 37 to 38: `archive/log-pr37-38.md`; PR 39: `archive/log-pr39.md`; PR 40: `archive/log-pr40.md`; PR 41: `archive/log-pr41.md`; PR 42 to 43: `archive/log-pr42-43.md`; PR 44: `archive/log-pr44.md`; PR 45: `archive/log-pr45.md`; PR 46 to 47: `archive/log-pr46-47.md`; PR 48: `archive/log-pr48.md`; PR 49: `archive/log-pr49.md`; PR 50: `archive/log-pr50.md`; PR 51: `archive/log-pr51.md`; PR 52: `archive/log-pr52.md`; PR 53: `archive/log-pr53.md`; PR 54: `archive/log-pr54.md`; PR 55: `archive/log-pr55.md`; PR 56 to 58: `archive/log-pr56-58.md`.

## PR 59 · v0.2.59 · Build: § the tree queue moved out of `main.js` (2026-12-14)
- **What:** ROADMAP Debt (D-236). New `ui/treework.js` `makeTreeWork(forest, size, { onScreen, relines })` holds
  `markStep`, `marksOf`, the marks as last drawn and the queue of blocks, with `take` (the seq and stroke-in-hand
  guard, cover, age and dead taken, changed blocks queued), `add` (each block once; fire's marks feed it), `clear`
  (a burned cell), `planted` (a Plant dab's box), `reset` (a stroke taken back), `prune` (off-screen heads dropped)
  and `move` (one block relined a frame). `main.js` keeps the loop's turn order. 388 → 377 lines; no change in play.
- **Tests:** new `treework.test.cjs` (14, headless; 850 in all). It fails on 0.2.58 (no `ui/treework.js`). The browser forest,
  Plant and fire tests pass unchanged.
- **Observed:** at 390×844, a Plant stroke at 10× to Year 4: the same marks, no page errors, the queue empties.
- **Bugs:** none new.
- **Claude-led picks (change any with one line):** the file name and its seven calls; `prune` kept apart from
  `move` (the loop drops off-screen blocks every frame, relines only on a free turn); LOG PR 55 archived word for
  word; next up Audit 60.

## PR 60 · v0.2.60 · Audit: four sweeps of PRs 51 to 59; How to play names the buttons the screen shows (2026-12-14)
- **What:** the four sweeps inline (no subagent tool here). Fix: How to play's touch rows named "the sheet button"
  and "the speed button" on every touch screen; the full bar (844×390, a tablet) has neither. `ui/help.js` now takes
  the bar as it is (`helpRows`, `barCompact`), as the hints do (D-119). New check in `help.test` (5, one a size): every
  bar button the touch rows name is shown; on 0.2.59 it fails at 844×390 and 1280×800. 855 tests in all.
- **Sweeps:** correctness: PRs 51 to 59 read (sweep, worn land, fire's marks, tree queue, sheet key, How to play, the
  hints again); the wording bug the one finding. Perf (3 runs, medians, work / gap p95 ms): 10× 9.2 / 22.3, water sheet
  9.3 / 20.7, fire front 10.3 / 26.3, pinch 6.7 / 57.3, autosave slice 16.6; Audit 50's merge the same hour (2 runs):
  10× 7.7–8.9 / 22.2–23.0, water sheet 9.3–9.6 / 22.6–25.0, fire front 9.3–12.4 / 29.2–34.9, pinch 8.1–8.2 / 63–72: no
  cost from PRs 51 to 59 (D-017). Profile, 10 s at 10× (D-014): `drawImage` 970 ms, `renderWater` 182, `postMessage`
  84. Touch (`npm run touch`): all clear at seven sizes, new and returning; the menu's plates by hand at four sizes:
  buttons ≥ 44 px, How to play scrolls under a finger at 320×568 to its last button. Docs: every `CONSTANT` named
  exists but the four in the unbuilt `meanders.md`, `wetlands.md` options; no dead code (thirteen exports used only in
  their own file, left); every doc under its cap.
- **Bugs:** none new with a number (the wording miss is a wording fix, D-119).
- **Claude-led picks (change any with one line):** the full bar's two touch rows (wording above); the bar read once
  per opening (a phone turned while it shows keeps the old rows until it is opened again); LOG PR 56 to 58 and the
  older waiting asks archived word for word; next up Build 61, smoother pinch and pan.
- **Workflow review:** too much: nothing new; the scripted sweeps (perf beside the last audit, profile, touch) ran in
  minutes. Too little: checks on the words the player reads against what the screen shows (every size test measured
  boxes, none read the text). Change: D-119 adds that check for How to play; no process change.
