# Log: PR 46 to 47 (moved word for word from `LOG.md` in PR 50)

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
