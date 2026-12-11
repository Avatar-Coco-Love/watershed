# Log, PR 33 to 34 (moved word for word from LOG.md in PR 37)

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
