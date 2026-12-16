# Log

One entry per PR, newest at the bottom. What changed, what was observed, bugs (B-xxx), and every Claude-led pick.
Audits move entries older than the last audit word for word to `archive/`. PR 1 to 3: `archive/log-pr1-3.md`; PR 4 to 5: `archive/log-pr4-5.md`; PR 6 to 8: `archive/log-pr6-8.md`; PR 9 to 10: `archive/log-pr9-10.md`; PR 11 to 12: `archive/log-pr11-12.md`; PR 13: `archive/log-pr13.md`; PR 14: `archive/log-pr14.md`; PR 15: `archive/log-pr15.md`; PR 16: `archive/log-pr16.md`; PR 17 to 18: `archive/log-pr17-18.md`; PR 19: `archive/log-pr19.md`; PR 20 to 21: `archive/log-pr20-21.md`; PR 22 to 23: `archive/log-pr22-23.md`; PR 24 to 25: `archive/log-pr24-25.md`; PR 26 to 28: `archive/log-pr26-28.md`; PR 29 to 30: `archive/log-pr29-30.md`; PR 31: `archive/log-pr31.md`; PR 32: `archive/log-pr32.md`; PR 33 to 34: `archive/log-pr33-34.md`; PR 35 to 36: `archive/log-pr35-36.md`; PR 37 to 38: `archive/log-pr37-38.md`; PR 39: `archive/log-pr39.md`; PR 40: `archive/log-pr40.md`; PR 41: `archive/log-pr41.md`; PR 42 to 43: `archive/log-pr42-43.md`; PR 44: `archive/log-pr44.md`; PR 45: `archive/log-pr45.md`; PR 46 to 47: `archive/log-pr46-47.md`; PR 48: `archive/log-pr48.md`; PR 49: `archive/log-pr49.md`; PR 50: `archive/log-pr50.md`; PR 51: `archive/log-pr51.md`; PR 52: `archive/log-pr52.md`; PR 53: `archive/log-pr53.md`; PR 54: `archive/log-pr54.md`; PR 55: `archive/log-pr55.md`; PR 56 to 58: `archive/log-pr56-58.md`; PR 59 to 60: `archive/log-pr59-60.md`; PR 61: `archive/log-pr61.md`; PR 62: `archive/log-pr62.md`; PR 63: `archive/log-pr63.md`; PR 64: `archive/log-pr64.md`; PR 65: `archive/log-pr65.md`; PR 66: `archive/log-pr66.md`; PR 67: `archive/log-pr67.md`; PR 68: `archive/log-pr68.md`; PR 69: `archive/log-pr69.md`; PR 70: `archive/log-pr70.md`; PR 71: `archive/log-pr71.md`; PR 72: `archive/log-pr72.md`; PR 73: `archive/log-pr73.md`; PR 74: `archive/log-pr74.md`; PR 75: `archive/log-pr75.md`; PR 76: `archive/log-pr76.md`; PR 77: `archive/log-pr77.md`; PR 78: `archive/log-pr78.md`; PR 79: `archive/log-pr79.md`; PR 80: `archive/log-pr80.md`; PR 81: `archive/log-pr81.md`; PR 82: `archive/log-pr82.md`; PR 83: `archive/log-pr83.md`; PR 84: `archive/log-pr84.md`; PR 85: `archive/log-pr85.md`; PR 86: `archive/log-pr86.md`; PR 87: `archive/log-pr87.md`; PR 88: `archive/log-pr88.md`; PR 89: `archive/log-pr89.md`; PR 90: `archive/log-pr90.md`.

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

## PR 92 · v0.3.92 · Build: How to play follows a turned phone (2026-12-16)
- **What:** `followHelp` in `ui/help.js`: while How to play shows, a change to the bar's class (fitBar on resize) or
  to `(pointer: coarse)` refills the list if the bar or pointer differs from what it was filled for; the plate keeps
  its scroll and focus. `ui/menu.js` wires it. Closes the Debt line from Audit 60 (moved word for word to
  `archive/roadmap-done.md`). CHANGELOG 0.3.75 to 0.3.77 and LOG PR 89 archived word for word.
- **Observed** (Playwright, 390×844 touch, turned to 844×390 and back with the page open): the sheet and speed
  button rows give way to the full bar's rows and come back; Back keeps focus.
- **Tests:** `help.test` +2 (the turn check fails on 0.3.91: the rows stay compact on the full bar). 1375 in all.
- **Bugs:** none new.
- **Picks (Claude-led, change any with one line, D-272):** a MutationObserver on the bar's class, not a resize
  listener (layout() sets the class after its own resize work); refill only when the fit changed; a mouse plugged in
  is followed too; the scroll is kept. No Shared or owner question. Next up Build 93, bends' cause.

## PR 93 · v0.3.93 · Build: the bends' cause (2026-12-16)
- **What:** `tools/meander-run.cjs` gains a per-window bend speed (`--window`, 25 years), banks cut a pass and the
  rivers' distance from their own Year-100 course; the count moves to `tools/bend-speed.cjs`. No play change (D-273).
  LOG PR 90 and `meanders.md` § Build 76 and Links 2 archived word for word.
- **Observed** (256², seeds 1 to 4, 300 years, novice and idle, ~12 min): bends do not slow after Year 100. The old
  count, cells moved since one fixed course, stops at a river's width; per 25-year window the speed is 1.27 to Year
  100 and 1.51 after, 7 of 8 runs 0.5+ (D-249's bar 6 of 8); banks cut a pass do not fall. Net drift beyond the
  before-valley's own wander stays about 0.3 cells (left open in D-273).
- **Tests:** `bendspeed.test` +4 (the windowed count fails on 0.3.92: no `tools/bend-speed.cjs`). 1379 in all.
- **Bugs:** none new (the misleading count was a measuring tool's, not the game's).
- **Picks (Claude-led, change any with one line, D-273):** 25-year windows (D-122's unit); the old count kept,
  labelled, beside the new; no play change. No Shared or owner question. Next up Build 94, wheel glide.

