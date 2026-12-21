# Log: PR 102 (moved word for word from `LOG.md` in Design 105)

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
