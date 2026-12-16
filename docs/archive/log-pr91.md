# Log: PR 91 (moved word for word from LOG.md in PR 94)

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
