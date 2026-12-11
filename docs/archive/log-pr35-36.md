# Log, PR 35 to 36 (moved word for word from `LOG.md` in PR 38)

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

