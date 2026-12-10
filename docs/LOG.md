# Log

One entry per PR, newest at the bottom. What changed, what was observed, bugs (B-xxx), and every Claude-led pick.
Audits move entries older than the last audit word for word to `archive/`. PR 1 to 3: `archive/log-pr1-3.md`; PR 4 to 5: `archive/log-pr4-5.md`; PR 6 to 8: `archive/log-pr6-8.md`; PR 9 to 10: `archive/log-pr9-10.md`; PR 11 to 12: `archive/log-pr11-12.md`; PR 13: `archive/log-pr13.md`; PR 14: `archive/log-pr14.md`; PR 15: `archive/log-pr15.md`; PR 16: `archive/log-pr16.md`; PR 17 to 18: `archive/log-pr17-18.md`; PR 19: `archive/log-pr19.md`; PR 20 to 21: `archive/log-pr20-21.md`; PR 22 to 23: `archive/log-pr22-23.md`; PR 24 to 25: `archive/log-pr24-25.md`; PR 26 to 28: `archive/log-pr26-28.md`; PR 29 to 30: `archive/log-pr29-30.md`; PR 31: `archive/log-pr31.md`.

## PR 32 · v0.2.32 · Build: seasons on the map 1, autumn woods and winter frost (2026-12-10)
- **What:** spec `systems/seasons.md`; `render/seasons.js` (when each look shows, from the water's step count);
  `renderWater` paints a cached season wash under the water: amber and rust under woods in autumn, frost on dry land
  (thicker up high, thinner under woods), still lakes toward ice in winter (D-223). Tests: `seasons` +12 (the sheet
  checks fail on 0.2.31's `renderWater`).
- **Observed:** screenshots at 390×844, seed 14, a planted wood, Year 21: autumn reads as warm woods, winter as pale
  hills and grey-blue lakes with dark rivers. Spring high water measured too small to read (~10–20% more open water
  than summer): slice 2. `renderWater` at 4×, 256², over a year: p95 ~4 → ~5 ms (built every repaint it was ~8 ms;
  cached, D-223). `npm run perf` in this container was noisy run to run (unchanged scenarios moved 3–6 ms).
- **Bugs:** none. **Claude-led picks:** the timing ramps (`AUTUMN_SHOW`, `FROST_SHOW`), the tints (amber, rust,
  frost white, ice), `AUTUMN_ALPHA` 0.6, frost 0.12 low to 0.55 high, 60% kept off by a closed canopy, `ICE_MIX` 0.6,
  tree marks staying ink, the map sheet only, slice 2 = spring high water.

## PR 33 · v0.2.33 · Build: seasons on the map 2, spring greens the damp ground (2026-12-10)
- **What:** in spring, dry land the water has left damp takes a fresh green on the map sheet, stronger where wetter
  (`render/water.js`, `SPRING_*` in `config.js`, `seasonLook` gains `spring`; D-224, `systems/seasons.md`). Tests:
  seasons +4 (the file throws on 0.2.32).
- **Observed:** damp ground (seeds 1, 3, 7, Year 7, 256²): 15–16% of the valley in late spring, 10–12% in autumn,
  29–37% in a wet spring; open water only 4.6–6% across the year. Screenshot at 390×844, seed 3, spring Year 6: green
  rims the lakes and lines the streams; summer the same view without it. `renderWater` 0.80 → 0.98 ms median
  unthrottled. `npm run perf` (noisy here): 10× 10.8 ms work p95, water sheet 14.5, fire 39.9: over budget as in PR 32.
- **Bugs:** none. **Claude-led picks:** the look (green on damp ground, not wider rivers or a high-water line);
  `SPRING_SHOW` [0.1, 0.4, 0.85, 1.25]; `SPRING_LOW` 0.3, `SPRING_HIGH` 0.72; the green (136, 190, 48); the green wins
  over the last of the frost; next up Build 34, 10× back within budget (Debt).

## PR 34 · v0.2.34 · Build: 10× back within its work budget (2026-12-10)
- **What:** the water repaint goes in `WATER_SWEEP_BANDS` (4) bands, a frame each, from the water taken at its start;
  each band copies and redraws only the box of pixels that changed (`changedBox`, `render/water.js`); the season wash
  is built by rows. Worn land off screen is no longer relined; a save slice never shares a frame with a band, a worn
  block or a tree block (D-225). Tests: `sweep.test.cjs` +14 (throws on 0.2.33: no `changedBox`), incl. the map sheet
  after a sweep against a whole repaint, pixel for pixel.
- **Observed:** a 10 s profile at 10× (4×): `drawImage` 813 ms, of which 683 in `blitLayer` from worn blocks, then
  `renderWater` 221. Tagging frames showed two culprits: the water repaint frames (JS ~7–11 ms, then ~35–80 ms to the
  next frame: scaling the whole sheet onto the screen) and worn-land frames whose line box spanned the valley (off-screen
  blocks joined the next on-screen one). One damaged box per repaint would not help: the changed pixels spread over the
  whole sheet every time. `npm run perf`, 3 runs each, medians, work p95 / gap p95 (ms): 10× 15.9 / 57.4 → 7.3 / 24.3;
  water sheet 17.3 / 63.4 → 4.6 / 22.1; fire front 37.0 / 80.3 → 11.3 / 31.7; Worker 25.4 / 58.3 → 4.6 / 22.3. Gap
  still over 20 here (idle is 18): new Debt line. After: `drawImage` 414 ms. Screenshot 390×844, seed 3, 10×: no seams.
- **Process:** PR 33 was merged while its CI run was still going (first time). From this PR: merge only after the
  `test` run for the head commit has finished green. If it happens again, it gets a check.
- **Bugs:** B-009 worn land off screen was relined, so the next block on screen redrew a box as wide as the valley.
- **Claude-led picks (change any with one line):** 4 bands (8 measured no better); the bands share one water and one
  look; on the Water sheet each band redraws whole (its flow arrows follow the new water); off-screen lines wait for
  the view to move; save slices yield to bands, worn blocks and tree blocks.

## PR 35 · v0.2.35 · Design: a year at 390×844, Shores spec, M2's Learn, fire put to the owner (2026-12-10)
- **What:** no gameplay code. Played 0.2.34 with Playwright at 390×844 (touch, 2× pixels), valley No. 14: five
  held Plant dabs, 10× to Year 7, a screenshot each season, then the Forest sheet. Spec `systems/shores.md` (Shores
  1 and 2, Builds 36 and 37); M2's Learn prepared (`playtests/m2.md`); order D-110. New questions: Q-026 (one
  message for both Learn steps), Q-027 (fire balance, measured options), Q-028 (what M3 holds). No inbox notes or
  owner answers since PR 29, so no question became a decision. Waiting on the owner trimmed to the 0.2.27–0.2.35
  asks; the old list moved word for word to `archive/progress-waiting.md`. LOG PR 31 and the out-of-order M2 roadmap
  lines (Builds 16 to 18) moved to the archive.
- **Observed:** no console errors. Spring green, autumn wash (faint under a young wood) and winter frost and ice all
  read; lakes and rivers have stepped edges at 1.6× (the Shores spec). About 80 px of paper between the map and the
  two-row tool bar. The hints never mention Plant. Shore tracing (Node, 256², a whole valley): 2.3–4.1 ms unthrottled,
  so Shores 1 retraces only the changed box. Fire runs (copies of the code with other numbers, `tools/fire-run.cjs`):
  the PR 31 pair (5 strikes, spread 1.1) burns *less* (128²: 2–8%); burned share follows fire size (Q-027).
- **Bugs:** none.
- **Claude-led picks (change any with one line):** Shores before M3 (D-110); shore lines in the contour layer,
  retraced by chunk from the water's changed box; the M2 share message wording and its eight things to watch; Q-027's
  recommendation (a) 10 strikes at spread 1.4; Q-028's (a) wetlands, beavers, salmon; next up Build 36, Shores 1.
