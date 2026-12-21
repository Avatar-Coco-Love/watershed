# Log: PR 106 (moved word for word from `LOG.md`, PR 109)

## PR 106 · v0.3.106 · Build: the sea arrows (2026-12-21)
- **What:** on the Water sheet, arrows on water that reaches the mouth are strong, the rest faded
  (`systems/views.md` § the sea arrows, D-286). New `seaWay` (`sim/salmon.js`: the salmon way, no leap, no invite);
  `makeSea` in `ui/sheets.js` keeps the mask per swept water (`wt.steps`); `findArrows(..., sea)` marks `sea`;
  `drawArrows` strokes faded then strong; the sweep keeps the forest it painted with. Key and plate say "dark
  arrows: to the sea". main.js untouched. LOG PR 103 archived word for word.
- **Observed** (Playwright, 390×844 touch, seed 1 Year 31, one screenshot): 31 of 93 arrows strong, one dark line
  down the main valley through its lakes to the bottom edge; the side lakes' rivers faint. Plate in two lines. Cost
  at a 4× CPU throttle: 3.0 ms the first time (cold), then 0.2 to 1.8 ms. Pause, 10×, the page hidden then shown:
  arrows follow, no console error. Nothing saved (`SAVE_FORMAT` 13), so older saves load as before.
- **Tests:** new `arrows.test` (channel strong, basin faded; a cut rim turns them strong after the next water; a pan
  and a zoom reuse the mask; an invited ring adds nothing; faded drawn first; the words; Year 10 in the browser
  shows both; fails on 0.3.105: no `seaWay`, no `sea`).
- **Owner:** answered Q-048 in chat: (a) fill the lakes (D-289); `sea.md` Confirmed for the way, numbers Proposed;
  Build 109 no longer waits.
- **Bugs:** none new.
- **Picks (Claude-led, change any with one line, D-286):** inks and widths as specced (`ARROW_INK` in
  `render/arrows.js`); the words cut to fit 320 px (the spec's took 3 lines): key "dark arrows: to the sea ·
  dashes: high water", autumn "dark arrows: to the sea · salmon: N", plate "... pale ones to a lake."; no mask (tests) means every arrow faded; the mask read from the last
  swept water and the forest it was painted with.
