# Log PR 89 (moved word for word from `LOG.md` in Build 92)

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

