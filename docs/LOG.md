# Log

One entry per PR, newest at the bottom. What changed, what was observed, bugs (B-xxx), and every Claude-led pick.
Audits move entries older than the last audit word for word to `archive/`. PR 1 to 3: `archive/log-pr1-3.md`; PR 4 to 5: `archive/log-pr4-5.md`; PR 6 to 8: `archive/log-pr6-8.md`; PR 9 to 10: `archive/log-pr9-10.md`; PR 11 to 12: `archive/log-pr11-12.md`; PR 13: `archive/log-pr13.md`; PR 14: `archive/log-pr14.md`; PR 15: `archive/log-pr15.md`; PR 16: `archive/log-pr16.md`; PR 17 to 18: `archive/log-pr17-18.md`; PR 19: `archive/log-pr19.md`; PR 20 to 21: `archive/log-pr20-21.md`; PR 22 to 23: `archive/log-pr22-23.md`; PR 24 to 25: `archive/log-pr24-25.md`; PR 26 to 28: `archive/log-pr26-28.md`; PR 29 to 30: `archive/log-pr29-30.md`; PR 31: `archive/log-pr31.md`; PR 32: `archive/log-pr32.md`.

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

## PR 36 · v0.2.36 · Build (record): the owner's answers to Q-026, Q-027, Q-028 (2026-12-10)
- **Run:** the owner set this run at 6 PRs (D-010), then approved this 7th PR, a record-only one, to write in three
  answers. Shores 1 stays Next up, renumbered Build 37 (Shores 2: Build 38; 40 stays the Audit).
- **What:** Q-027 (a), D-111: `FIRE_STRIKES` 2 → 10, `FIRE_SPREAD` stays 1.4 (the Fire 3 slice). Q-026 (a), D-015:
  only M2's message is shared, closing both Learn steps. Q-028 (a), D-112: M3 holds wetlands, beavers, salmon
  (ROADMAP M3 section, no names or story). The three questions moved word for word to `archive/QUESTIONS-ANSWERED.md`;
  PR 31's fire numbers to `archive/fire-measured.md`. No test pins the strike count (`fire.test` reads `C.FIRE_STRIKES`).
- **Observed:** `tools/fire-run.cjs`, 256², 10 seeds × 300 years: novice 13 / 23 / 35% of the woods burn a century,
  largest fire median 868 / 1023 / 1247 cells (max 2303); idle 14 / 20 / 29%, median 623 / 870 / 1043 (max 1674).
- **Bugs:** none. **Claude-led picks (change any with one line):** D-015 in `process.md`, D-111 and D-112 in
  `design.md`; a new owner ask to play 0.2.36 through a dry spell; changelog wording.
