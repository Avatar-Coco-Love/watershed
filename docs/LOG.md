# Log

One entry per PR, newest at the bottom. What changed, what was observed, bugs (B-xxx), and every Claude-led pick.
Audits move entries older than the last audit word for word to `archive/`. PR 1 to 3: `archive/log-pr1-3.md`; PR 4 to 5: `archive/log-pr4-5.md`; PR 6 to 8: `archive/log-pr6-8.md`; PR 9 to 10: `archive/log-pr9-10.md`; PR 11 to 12: `archive/log-pr11-12.md`; PR 13: `archive/log-pr13.md`; PR 14: `archive/log-pr14.md`; PR 15: `archive/log-pr15.md`; PR 16: `archive/log-pr16.md`; PR 17 to 18: `archive/log-pr17-18.md`; PR 19: `archive/log-pr19.md`; PR 20 to 21: `archive/log-pr20-21.md`; PR 22 to 23: `archive/log-pr22-23.md`; PR 24 to 25: `archive/log-pr24-25.md`; PR 26 to 28: `archive/log-pr26-28.md`; PR 29 to 30: `archive/log-pr29-30.md`; PR 31: `archive/log-pr31.md`; PR 32: `archive/log-pr32.md`; PR 33 to 34: `archive/log-pr33-34.md`; PR 35 to 36: `archive/log-pr35-36.md`; PR 37 to 38: `archive/log-pr37-38.md`; PR 39: `archive/log-pr39.md`; PR 40: `archive/log-pr40.md`; PR 41: `archive/log-pr41.md`; PR 42 to 43: `archive/log-pr42-43.md`; PR 44: `archive/log-pr44.md`.

## PR 45 · v0.2.45 · Design: a year at 390×844; specs for the Change sheet, high water, stray brooks, meanders, wetlands (2026-12-12)
- **What:** no gameplay code. Played 0.2.44 with Playwright at 390×844 (touch, 2× pixels), valley No. 21: five Plant
  taps, 10× to Year 10 with a screenshot each season, then the Water, Soil and Forest sheets. New specs:
  `systems/sheets.md` (Build 46 Change sheet, Build 47 high water), Shores 3 in `shores.md` (Build 48),
  `meanders.md` and `wetlands.md` as owner options. New questions Q-029 (meanders), Q-030 (wetlands), Q-031 (M3
  before M2's results). Inbox empty, no owner answers since PR 36: no question became a decision.
- **Observed:** no console errors. Spring green, autumn, winter frost on the heights all read; the hints step on as
  planned (a Plant tap in the first step, then W, ends them). Five taps make five lone trees; by Year 10 each is a
  small pale grove on the Forest sheet (Q-019's pace). Short river squiggles of 4 to 8 cells sit alone on the high
  flats (Shores 3). Land change since Year 1 (height, `makeTerrain(seed)` as baseline, the same land to the bit,
  38 ms to make): No. 3 Year 15: 12.5% of cells lost ≥ 0.004, 11.6% gained, 0.6% moved ≥ 0.012; No. 21 Year 15:
  16.3% / 14.8% / 1.5%: the Change sheet's steps must start finer than 0.004.
- **Bugs:** none.
- **Claude-led picks (change any with one line):** D-115 order (Change sheet, high water, Shores 3); the name
  "Change" and key C; rust red lost, umber gained, steps 0.002 / 0.006 / 0.02 to tune; strokes count as change; the
  baseline made in the Worker; high water dashed, Water sheet only, not saved; lone brooks under 10 cells dropped;
  the recommendations Q-029 (a), Q-030 (a), Q-031 (a); LOG PR 41 archived word for word; next up Build 46.

## PR 46 · v0.2.46 · Build: a canvas the phone hands back blank is repainted (2026-12-13)
- **What:** **B-013**, reported by the owner with three screenshots from a phone with 52 tabs (Year 104, 0.2.45): the map
  drawn at half size in the top-left over smeared stale frames, white blocks in the sheet. Cause: Android Chrome took
  the canvases away under graphics-memory pressure and gave them back blank, scale reset to 1; nothing listened.
  Now `render/frame.js` § lost canvas listens for `contextrestored` on the screen and line layer, `main.js` on the
  three sheets, and each frame checks the screen's scale (browsers without the event). Any of these: `restored()`
  repaints the sheets from the images kept in memory (`showSheet`), then `layout()` resizes and restrokes.
- **Tests:** new `lostcanvas.test.cjs` (8 checks: wipe all canvases, reset the scale, with and without the event).
  6 of 8 fail on 0.2.45 (scale 2 → 1, sheet blank).
- **Claude-led picks (change any with one line):** repaint everything rather than only the lost canvas (rare, one
  repaint); the bug fix takes PR 46, the Change sheet moves to Build 47.

## PR 47 · v0.2.47 · Build: the Change sheet (2026-12-13)
- **What:** a fifth sheet, **Change** (`systems/sheets.md`, D-115, D-116): new `render/change.js` washes land lower than
  at the start rust red and higher umber, three steps each (`CHANGE_STEPS`), water blue, nothing elsewhere. The start
  land is `makeTerrain(seed)` made in the Worker on a new `base` message (`sim/worker.js`, `ui/waterlink.js`
  `link.base`/`onBase`, asked again on the main thread if the Worker fails), the first time the sheet shows. Painted in
  the water sweep; a stroke repaints its box at once, even paused. Bar: Change button, step order and key C.
- **Measured (headless, Year 15, dry cells):** old steps 0.002 / 0.006 / 0.02 washed 51 to 56% of No. 3, 7, 21 and
  the top step never showed. Tuned to 0.0045 / 0.008 / 0.012: No. 3 17.1%, No. 7 18.5%, No. 21 23.1% (target 10 to
  25%); the darkest step 0.2 to 0.6%, on fans and cuts. Year 5: 1 to 2.5%. The 568×320 landscape bar (now 12 buttons)
  wrapped, so it folds to the compact one row as D-113 allows; 844×390 and PC keep the full bar.
- **Tests:** new `change.test.cjs` (14: baseline to the bit, steps, washes, plain paper before the baseline, button
  cycle, C, an old format-4 save's dug pit deep red, a paused stroke). `bar`, `overlay`, `menu` follow the 5-step
  cycle; `bar` checks 320×568 with "Change" showing. 576 in all. The new file fails on 0.2.46 (no `render/change.js`).
- **Bugs:** none found.
- **Claude-led picks (change any with one line):** the six washes' colours and alphas; `CHANGE_STEPS` 0.0045 / 0.008 /
  0.012; Change after Forest in the cycle; the button's tooltip; the small landscape bar folds; LOG PR 42 to 43 and
  CHANGELOG 0.2.27 to 0.2.28 archived word for word.

## PR 48 · v0.2.48 · Build: this year's high water, dashed on the Water sheet (2026-12-13)
- **What:** `systems/sheets.md` second slice (D-115, D-230). `render/shores.js` keeps each cell's highest shore step this
  year (`high`), raised in the shore take, cleared when a water of a new year is taken; traced with the shore tracer in
  the shore blocks, retraced only where it rose and only while the Water sheet shows (`showHigh`, set in `showSheet`).
  New `render/highwater.js` joins the traced pieces into lines (unjoined, every sub-cell piece started on a dash: solid)
  and strokes them dashed under the shore line. `ui/shorework.js` asks for a whole redraw when a new spring clears it.
- **Tests:** new `highwater.test.cjs` (19: one closed line from a pond; spreads with the water; a flooded cell gone
  dry keeps its dashes until spring; spring clears; a fall retraces nothing, a rise does; not shown, dropped to trace
  later; drawn dashed on the Water sheet only, under the shore; in the game at 390×844). It fails on 0.2.47 (no
  `render/highwater.js`). 595 in all.
- **Observed:** No. 14, Year 7, a dry year: the dashes sit just outside the lakes' summer shores, faint as meant. Perf
  4×, 10× on the Water sheet, 3 runs each: work p95 7.8 / 9.1 / 9.2 ms before, 9.0 / 8.7 / 8.3 after: noise, so
  the trace stays every turn. That scenario was already over the 8 ms budget before this PR (not new).
- **Bugs:** none. **Claude-led picks (change any with one line):** `HIGH_WATER_LINE` dashes 3/3 px, 1 px, alpha 0.51;
  drawn under the shore line; cleared on the water's year, not the clock; lines joined per block; LOG PR 44 and
  CHANGELOG 0.2.29 to 0.2.31 archived word for word; next up Build 49 (Shores 3).
