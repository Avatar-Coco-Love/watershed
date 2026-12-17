# Log: PR 98 (moved word for word from LOG.md in PR 101)

## PR 98 · v0.3.98 · Build: the Plant dab moves out of main.js (2026-12-17)
- **What:** new `src/ui/plant.js` `makePlant` (a dab plants at once and is kept, `send` gives the stroke's dabs to the
  Worker on release, `clear` drops them when a pinch takes the stroke back, `takesAt` for the Plant ring). main.js
  keeps the stroke and its box; `plantDab` and `canTake` leave its imports. `src/main.js` 399 → 389 lines; the
  `docs.test` cap lowered to 390. The owner's sixth run of 6 recorded (D-278): 99 to 103 in `ROADMAP.md` M3; done M3
  lines 75 to 98 and the main.js Debt line moved word for word to `archive/roadmap-done.md`; LOG PR 95 archived word for word.
- **Observed** (Playwright, 390×844 touch, seed 3): Plant and the Forest sheet, three held dabs; the saplings show at
  once on the sheet, the ring round the brush, cover 0 → 130; no console error.
- **Tests:** new `plant.test` +9 (headless: plants, kept, Forest repaint only when it shows, rock and open water plant
  nothing, sent once, dropped on a pinch, `takesAt` through the view; fails on 0.3.97, which has no `ui/plant.js`). 1395 in all, green.
- **Bugs:** none new.
- **Picks (Claude-led, change any with one line, D-279):** the stroke stays in main.js; the Forest repaint passed in;
  the run's six items and their order (D-278). No Shared or owner question. Next up Build 99.
