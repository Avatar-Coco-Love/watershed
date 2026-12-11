# Log

One entry per PR, newest at the bottom. What changed, what was observed, bugs (B-xxx), and every Claude-led pick.
Audits move entries older than the last audit word for word to `archive/`. PR 1 to 3: `archive/log-pr1-3.md`; PR 4 to 5: `archive/log-pr4-5.md`; PR 6 to 8: `archive/log-pr6-8.md`; PR 9 to 10: `archive/log-pr9-10.md`; PR 11 to 12: `archive/log-pr11-12.md`; PR 13: `archive/log-pr13.md`; PR 14: `archive/log-pr14.md`; PR 15: `archive/log-pr15.md`; PR 16: `archive/log-pr16.md`; PR 17 to 18: `archive/log-pr17-18.md`; PR 19: `archive/log-pr19.md`; PR 20 to 21: `archive/log-pr20-21.md`; PR 22 to 23: `archive/log-pr22-23.md`; PR 24 to 25: `archive/log-pr24-25.md`; PR 26 to 28: `archive/log-pr26-28.md`; PR 29 to 30: `archive/log-pr29-30.md`; PR 31: `archive/log-pr31.md`; PR 32: `archive/log-pr32.md`; PR 33 to 34: `archive/log-pr33-34.md`.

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

## PR 37 · v0.2.37 · Build: Shores 1, lake shores inked as smooth lines (2026-12-11)
- **What:** `render/shores.js` traces lakes and ponds at `WATER_SHOW` with the contours' square tracer (`square`,
  split out of `render/contours.js`) in the same 16-cell chunks, and `render/frame.js` strokes them after the
  contours. The wash's darker shore pixels are gone. `main.js § shores` takes each swept water in row slices and
  retraces a few blocks every other free frame (D-226). New `tests/shores.test.cjs` (12 checks: a round pond closed
  and within 0.5 cell, dry field and one-cell river none, whole = by block, only the corner's block retraced, in-game
  lines and no errors); it fails on 0.2.36 (no module). `sweep.test` now waits for the shores to settle;
  `water.test`'s reload check counts blue above 1%, not 2% (a line is thinner than the dark pixel ring was).
- **Observed:** 390×844, No. 3 and No. 14 in Year 7: smooth shores on every lake; rivers stay pixel ink (Shores 2).
  `npm run perf`, 3 runs, medians, work p95 / gap p95 (ms), 0.2.36 → 0.2.37: 10× 7.5 / 25.9 → 6.9 / 19.2; water
  sheet 4.6 / 23.2 → 7.2 / 19.7; pinch 9.3 / 66.7 → 8.4 / 56.7; fire 10.5 / 33.4 → 8.8 / 26.9 (both runs noisy here).
  At 4×: whole-valley trace 9–12 ms, one block < 1 ms, a whole take ~2 ms (so it is sliced). At 10× early in a
  valley the queue reaches ~200 blocks and the shore trails the wash by a second or two.
- **Bugs (found and fixed before merge):** B-010 shores relined during a pinch forced a full restroke each frame
  (pinch work p95 73 ms); B-011 taking each repaint's water at 10× used every shore turn, so no block was retraced.
- **Claude-led picks (change any with one line):** `SHORE_LINE` rgba(32, 66, 116, 0.85) at 1.1 px, round caps;
  `SHORE_STEP` 1/4; `SHORE_BLOCKS` 6; `SHORE_TAKE_ROWS` 64; `SHORE_TAKE_GAP_MS` 1000; `SHORE_JOIN` 1; the dark shore
  pixels dropped; a 2×2 opening so one-cell rivers get no line; steps of the depth instead of the changed box (D-226);
  next up Build 38, Shores 2.
