# Log

One entry per PR, newest at the bottom. What changed, what was observed, bugs (B-xxx), and every Claude-led pick.
Audits move entries older than the last audit word for word to `archive/`. PR 1 to 3: `archive/log-pr1-3.md`; PR 4 to 5: `archive/log-pr4-5.md`; PR 6 to 8: `archive/log-pr6-8.md`; PR 9 to 10: `archive/log-pr9-10.md`; PR 11 to 12: `archive/log-pr11-12.md`; PR 13: `archive/log-pr13.md`; PR 14: `archive/log-pr14.md`; PR 15: `archive/log-pr15.md`; PR 16: `archive/log-pr16.md`; PR 17 to 18: `archive/log-pr17-18.md`; PR 19: `archive/log-pr19.md`; PR 20 to 21: `archive/log-pr20-21.md`; PR 22 to 23: `archive/log-pr22-23.md`; PR 24 to 25: `archive/log-pr24-25.md`; PR 26 to 28: `archive/log-pr26-28.md`; PR 29 to 30: `archive/log-pr29-30.md`; PR 31: `archive/log-pr31.md`; PR 32: `archive/log-pr32.md`; PR 33 to 34: `archive/log-pr33-34.md`; PR 35 to 36: `archive/log-pr35-36.md`; PR 37 to 38: `archive/log-pr37-38.md`; PR 39: `archive/log-pr39.md`; PR 40: `archive/log-pr40.md`; PR 41: `archive/log-pr41.md`; PR 42 to 43: `archive/log-pr42-43.md`; PR 44: `archive/log-pr44.md`; PR 45: `archive/log-pr45.md`; PR 46 to 47: `archive/log-pr46-47.md`; PR 48: `archive/log-pr48.md`; PR 49: `archive/log-pr49.md`; PR 50: `archive/log-pr50.md`; PR 51: `archive/log-pr51.md`; PR 52: `archive/log-pr52.md`; PR 53: `archive/log-pr53.md`; PR 54: `archive/log-pr54.md`; PR 55: `archive/log-pr55.md`; PR 56 to 58: `archive/log-pr56-58.md`; PR 59 to 60: `archive/log-pr59-60.md`; PR 61: `archive/log-pr61.md`; PR 62: `archive/log-pr62.md`; PR 63: `archive/log-pr63.md`; PR 64: `archive/log-pr64.md`; PR 65: `archive/log-pr65.md`; PR 66: `archive/log-pr66.md`; PR 67: `archive/log-pr67.md`; PR 68: `archive/log-pr68.md`; PR 69: `archive/log-pr69.md`; PR 70: `archive/log-pr70.md`; PR 71: `archive/log-pr71.md`; PR 72: `archive/log-pr72.md`; PR 73: `archive/log-pr73.md`; PR 74: `archive/log-pr74.md`; PR 75: `archive/log-pr75.md`; PR 76: `archive/log-pr76.md`; PR 77: `archive/log-pr77.md`; PR 78: `archive/log-pr78.md`; PR 79: `archive/log-pr79.md`; PR 80: `archive/log-pr80.md`; PR 81: `archive/log-pr81.md`; PR 82: `archive/log-pr82.md`; PR 83: `archive/log-pr83.md`; PR 84: `archive/log-pr84.md`; PR 85: `archive/log-pr85.md`; PR 86: `archive/log-pr86.md`; PR 87: `archive/log-pr87.md`; PR 88: `archive/log-pr88.md`.

## PR 89 · v0.3.89 · Build: Time-lapse 3, the sheet switch (2026-12-16)
- **What:** Map / Forest / Water buttons under the lapse's year line (`index.html`, `style.css`); `render/lapse.js`
  `frameImage(bytes, sheet)` draws the frame's bits as each sheet draws them, the land paled by `OVERLAY_FADE` on Forest
  and Water; `ui/lapse.js` `setSheet` (keys F, W, M; F or W again goes back to the Map), kept for the visit, not stored;
  the share picture stays the Map. Opens the fifth run of 6 (D-269). LOG PR 86 and D-254/D-255 archived.
- **Observed** (Playwright, seed 11 to Year 150, 390×844): the Water sheet reads as a river map at a glance; a valley
  with no planted woods shows an almost blank Forest sheet (rock and water only), which is honest.
- **Tests:** new `lapse3.test` +13 (fails on 0.3.88: no buttons; its share check fails if the strip follows the sheet). 1355 in all.
- **Bugs:** none new.
- **Picks (change any with one line, D-270):** Claude-led: the switch under the year line as one row of three; the
  pressed one inked; Forest greens 0.6 / 0.8 / 0.92 (the Forest sheet's three greens), rock and water as that sheet's,
  wetland a soft green; Water: lakes 0.88, rivers deep blue 0.85, wetland the damp step; keys F, W, M; the frame
  under the plate's controls grows 56 px shorter on a tall phone to keep the row. Next up Audit 90.

## PR 90 · v0.3.90 · Audit: four sweeps of PRs 81 to 89 (2026-12-16)
- **How:** no subagent tool in this run, so the four sweeps were done in this PR, briefly.
- **Correctness** (`ui/lapse.js`, `sim/lapse.js`, `sim/lapsemarks.js`, `sim/snow.js`, the snow in the save): no bug
  found. Played seed 1 at 10× with speed switches, 40 years of frames, the plate open (F, W, Space), the page hidden
  then shown, Esc, a save and reload: no errors, the clock's pause restored, frames kept. Read: thinning doubles
  `every` so a dropped year is never due again; a fire is marked once a year even after a reload in winter.
- **Performance** (`npm run perf`, 4×, against Audit 80's merge fb9cce5 in a worktree, 2 runs each): as Audit 80
  within run noise (ROADMAP Debt). Profile (10 s at 10×, 4×) top self time: `drawImage` 849 ms, `renderWater` 207,
  garbage collector 193. The lapse's per-frame `tick` does not show.
- **Touch** (`npm run touch`): every size clean. The tool now opens the time-lapse plate too: its buttons, the sheet
  switch, the scrub bar and the frame are ≥ 44 px and on screen at all 7 sizes (568×320 included).
- **Docs drift fixed:** INDEX lacked D-266, D-268, D-269, D-270 (it lacked D-255 at Audit 80: twice, so now a check);
  ROADMAP said main.js 412 lines (429). Dead code: `snowCover` in `sim/snow.js` (never called) removed.
- **Tests:** `docs.test` +1 (each decisions file's INDEX line names all its D-numbers; fails on 0.3.89's INDEX). 1356 in all.
- **Bugs:** none in the game. **B-021** (test, fixed): `lapse2.test` failed once in the full suite: it gave the
  valley a dam and then, in a second call, moved the clock to Year 47; a frame between them noted the dam in Year 44.
  Both are now set in one call (3 runs of the file green).
- **Claude-led picks (change any with one line):** `snowCover` removed (Build 91 can bring it back if it measures
  snow cover); the touch tool checks the plate on a fresh valley (no frames needed for sizes); LOG PRs 87 and 88 and
  Audit 80's perf line archived word for word; Next up Build 91, snowy and thin winters.
- **Workflow review:** too much: hand-built Playwright probes for one plate each audit (now in the touch tool). Too
  little: INDEX kept in step with new decisions (now a check). No change to the workflow.

## PR 91 · v0.3.91 · Build: snowy and thin winters, Snowmelt 4 (2026-12-16)
- **What:** `winterKind(seed, year)` and `winterShift` in `sim/weather.js` (salt 306): 1 in 8 winters snowy, the snow
  line 0.05 lower; 1 in 8 thin, as much higher (`config.js` § snow). `stepWater`'s `snowing` takes the shift as a
  number. The clock plate shows "Snowy winter" / "Thin winter" through that winter (`#winter`, `ui/hud.js`). Spec
  Snowmelt 4 in `systems/snowmelt.md`; its Snowmelt 3 spec and measured moved to `archive/snowmelt-spec3.md`.
  `snow-run.cjs --winters 1` reports by winter. Nothing saved, no `SAVE_FORMAT` change.
- **Observed** (`snow-run.cjs --winters 1 --years 60`): snow at winter's end snowy / usual / thin 56/46/33,
  45/39/34, 53/31/15, 36/22/13% on seeds 1 to 4; a snowy winter's headwater runs lower in winter on all four, a
  thin one's lower in the summer after on all four. Screenshot 390×844: the plate's second line sits under the year.
  3000 water steps at 128²: the same time as 0.3.90.
- **Tests:** new `snowwinter.test` +17 (fails on 0.3.90: no `winterKind`). 1373 in all.
- **Bugs:** none new.
- **Picks (Shared taken as recommended per D-269, D-271; Claude-led, change any with one line):** option (a), the
  line moves; shift 0.05, chances 1 in 8 each; snowy and thin from one draw, independent of wet and dry years; none
  before Year 4; the melt keeps the usual line's timing; plate words "Snowy winter" / "Thin winter", winter only,
  slate #44546a; no sound or time-lapse mark yet. Next up Build 92, How to play turned.
