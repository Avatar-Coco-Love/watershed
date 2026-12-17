# Log: PR 97 (moved word for word from LOG.md in PR 100)

## PR 97 · v0.3.97 · Build: § sheets moves out of main.js (2026-12-16)
- **What:** new `src/ui/sheets.js` `makeSheets` (which sheet shows, its flow arrows, `compose`, `landFade`, the start
  land's arrival); `paintWater` stays in main.js and is passed in; `__ws` keeps `sheet`, `arrows`, `baseHeight`.
  `src/main.js` 429 → 399 lines. `docs.test` gains the soft cap (main.js under 400). LOG PR 94 archived word for word.
- **Observed** (Playwright, 390×844 touch, seed 3, Year 4): one screenshot per sheet (map, Water, Soil, Forest,
  Change) before and after, the same by eye; the few pixels apart are the Worker's water at capture time. 55 arrows
  on Water both times; the Change sheet gets its start land; no console error.
- **Tests:** `docs.test` +1 (fails on 0.3.96 at 429 lines). 1386 in all, green.
- **Bugs:** none new.
- **Picks (Claude-led, change any with one line, D-277):** `water`, `sweeper`, `fr` and the time-lapse are passed as
  getters (they are made after the sheets); the cap counts lines as `wc -l` does; to reach it, `forestShares` joins
  its module's import and the loop's `last = now` its line. No Shared or owner question. Next up Build 98.
