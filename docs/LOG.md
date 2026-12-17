# Log

One entry per PR, newest at the bottom. What changed, what was observed, bugs (B-xxx), and every Claude-led pick.
Audits move entries older than the last audit word for word to `archive/`. PR 1 to 3: `archive/log-pr1-3.md`; PR 4 to 5: `archive/log-pr4-5.md`; PR 6 to 8: `archive/log-pr6-8.md`; PR 9 to 10: `archive/log-pr9-10.md`; PR 11 to 12: `archive/log-pr11-12.md`; PR 13: `archive/log-pr13.md`; PR 14: `archive/log-pr14.md`; PR 15: `archive/log-pr15.md`; PR 16: `archive/log-pr16.md`; PR 17 to 18: `archive/log-pr17-18.md`; PR 19: `archive/log-pr19.md`; PR 20 to 21: `archive/log-pr20-21.md`; PR 22 to 23: `archive/log-pr22-23.md`; PR 24 to 25: `archive/log-pr24-25.md`; PR 26 to 28: `archive/log-pr26-28.md`; PR 29 to 30: `archive/log-pr29-30.md`; PR 31: `archive/log-pr31.md`; PR 32: `archive/log-pr32.md`; PR 33 to 34: `archive/log-pr33-34.md`; PR 35 to 36: `archive/log-pr35-36.md`; PR 37 to 38: `archive/log-pr37-38.md`; PR 39: `archive/log-pr39.md`; PR 40: `archive/log-pr40.md`; PR 41: `archive/log-pr41.md`; PR 42 to 43: `archive/log-pr42-43.md`; PR 44: `archive/log-pr44.md`; PR 45: `archive/log-pr45.md`; PR 46 to 47: `archive/log-pr46-47.md`; PR 48: `archive/log-pr48.md`; PR 49: `archive/log-pr49.md`; PR 50: `archive/log-pr50.md`; PR 51: `archive/log-pr51.md`; PR 52: `archive/log-pr52.md`; PR 53: `archive/log-pr53.md`; PR 54: `archive/log-pr54.md`; PR 55: `archive/log-pr55.md`; PR 56 to 58: `archive/log-pr56-58.md`; PR 59 to 60: `archive/log-pr59-60.md`; PR 61: `archive/log-pr61.md`; PR 62: `archive/log-pr62.md`; PR 63: `archive/log-pr63.md`; PR 64: `archive/log-pr64.md`; PR 65: `archive/log-pr65.md`; PR 66: `archive/log-pr66.md`; PR 67: `archive/log-pr67.md`; PR 68: `archive/log-pr68.md`; PR 69: `archive/log-pr69.md`; PR 70: `archive/log-pr70.md`; PR 71: `archive/log-pr71.md`; PR 72: `archive/log-pr72.md`; PR 73: `archive/log-pr73.md`; PR 74: `archive/log-pr74.md`; PR 75: `archive/log-pr75.md`; PR 76: `archive/log-pr76.md`; PR 77: `archive/log-pr77.md`; PR 78: `archive/log-pr78.md`; PR 79: `archive/log-pr79.md`; PR 80: `archive/log-pr80.md`; PR 81: `archive/log-pr81.md`; PR 82: `archive/log-pr82.md`; PR 83: `archive/log-pr83.md`; PR 84: `archive/log-pr84.md`; PR 85: `archive/log-pr85.md`; PR 86: `archive/log-pr86.md`; PR 87: `archive/log-pr87.md`; PR 88: `archive/log-pr88.md`; PR 89: `archive/log-pr89.md`; PR 90: `archive/log-pr90.md`; PR 91: `archive/log-pr91.md`; PR 92: `archive/log-pr92.md`; PR 93: `archive/log-pr93.md`; PR 94: `archive/log-pr94.md`; PR 95: `archive/log-pr95.md`; PR 96: `archive/log-pr96.md`; PR 97: `archive/log-pr97.md`; PR 98: `archive/log-pr98.md`; PR 99: `archive/log-pr99.md`.

## PR 100 · v0.3.100 · Audit: four sweeps of PRs 91 to 99 (2026-12-17)
- **How:** no subagent tool in this run either, so the four sweeps were done in this PR, briefly (as Audit 90).
- **Correctness** (`ui/saver.js`, `ui/plant.js`, `ui/sheets.js`, `ui/input.js`'s glide, `sim/weather.js` winters,
  `sim/salmon.js` `patchSites`): no bug found. Played seed 1 at 10× through every sheet, speed switches, the page
  hidden then shown, a pause, a save and reload: the clock came back the same, no console error. Read: a usual winter
  passes `0` to `stepWater` (snows, line unmoved); `patchSites` keeps the old tie-break (lowest way cell).
- **Performance** (`npm run perf`, 4×, against Audit 90's merge b69be01 in a worktree, 2 runs each): as Audit 90
  within run noise (ROADMAP Debt). Profile (10 s at 10×, 4×) top self time: `drawImage` 831 ms, garbage collector 197,
  `renderWater` 164.
- **Touch** (`npm run touch`): every size clean. The tool's widest clock plate lacked Build 91's "Snowy winter" line;
  it now shows "Winter · Year 500", "Wet year", "Dry year · Fire" and "Snowy winter": still clean at all 7 sizes
  (320×568 by eye: three lines, right-aligned, clear of the map).
- **Docs drift fixed:** `systems/save.md` lacked Build 99's 15 s at 10× and the save not written twice. Dead code:
  none (every export is used, if only in its own file). Doc sizes: all under 8 KB (`systems/salmon.md` 8166 the largest).
- **Tests:** `docs.test` +1 (the touch tool shows every hidden line of the clock plate; fails on 0.3.99's tool:
  `winter`). 1400 in all, green.
- **Bugs:** none new.
- **Claude-led picks (change any with one line):** the plate check reads `index.html` rather than the page; Audit
  90's perf line archived word for word; LOG PR 97 archived word for word; Next up Build 101, tree ages past 255.
- **Workflow review:** too much: two full `npm run perf` runs per build (~6 minutes) for a "same as last time".
  Too little: a Build's spec in `systems/` kept in step when its numbers change (save.md missed PR 99). No change to
  the workflow.

## PR 101 · v0.3.101 · Build: tree ages past 255 years survive a save (2026-12-17)
- **What:** `SAVE_FORMAT` 12 → 13: tree ages are saved as whole years in 16 bits (to 65535) instead of 8 (to 255).
  `UPGRADES[12]` widens a format-12 save's 8-bit ages to 16 bits, every age as it was; ages it can't read are left
  as they are and the load drops only the trees (as before). A 256² save grows by ~87 KB (~1.4 → ~1.5 MB). The Debt
  line moved word for word to `archive/roadmap-done.md`; LOG PR 98 and CHANGELOG 0.3.81 to 0.3.83 archived word for word.
- **Observed** (headless): ages 0, 254.6, 256, 300, 499.75, 1234, 65535 round-trip to their nearest whole year; a
  format-12 save loads with every 8-bit age and its cover; the sliced autosave still equals the save made at once.
- **Tests:** new `treeage.test` +5 (format 13; ages past 255 round-trip; a format-12 save upgrades with every age;
  its cover; broken format-12 ages drop only the trees; three fail on 0.3.100: 300 loads as 255, no `UPGRADES[12]`).
  `forest.test`'s size cap 540 → 630 KB (the trees now add ~623 KB to a 256² save). 1405 in all, green.
- **Bugs:** none new.
- **Picks (Claude-led, change any with one line, D-281):** 16 bits (not a separate high byte); an upgrade step that
  widens the old ages rather than reading two shapes; unreadable old ages drop the trees as before. No Shared or
  owner question. Next up Build 102, Today's valley.

## PR 102 · v0.3.102 · Build: Today's valley, a daily seed everyone shares (2026-12-17)
- **What:** Menu → **Today's valley** (under New valley) asks "Start today's valley (17 December), survey sheet
  No. N? … will be gone." and starts that sheet as New valley does (one save, `?seed=N&new=1`). The sheet comes from
  the UTC day: `ui/today.js` (pure: `dayNumber`, `daySeed`, `todaySeed`, `dayLabel`; `hash32` with its own salt 1201,
  1 to `NEW_SEED_MAX`). On today's sheet the menu line ends "· Today's valley" and the button steps aside. No goals,
  no story, no new names. `systems/today.md`; LOG PR 99 archived word for word.
- **Observed** (Playwright, 390×844 touch, one screenshot): the button sits under New valley, 286×48 px, the plate
  still fits the screen. Today (17 December 2026 UTC) is sheet No. 32225. No console error.
- **Tests:** new `today.test` +17 (the same day, the same sheet; pinned 32225; the turn at 00:00 UTC; Tokyo and Los
  Angeles at the same moment agree; 1 to 99 999, no two days in a row alike; touch, mouse and keys reach it; Keep
  leaves the save byte for byte; it starts today's sheet saved at Year 1; all fail on 0.3.101: no `ui/today.js`);
  `menu.test`'s Tab order gains Today's valley. 1422 in all, green.
- **Bugs:** none new.
- **Shared picks (D-278: the recommended option, queued):** the UTC day (Q-046); it replaces the one save after a
  confirm, like New valley (Q-047).
- **Picks (Claude-led, change any with one line, D-282):** the button's place and wording; the date on the confirm
  ("17 December", English months); the button hides on today's sheet; the day is read each time the menu shows.
  Next up Build 103, `npm run touch` checks more plates.
