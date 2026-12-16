# Log: PR 93 (moved word for word from LOG.md in Build 96)

## PR 93 · v0.3.93 · Build: the bends' cause (2026-12-16)
- **What:** `tools/meander-run.cjs` gains a per-window bend speed (`--window`, 25 years), banks cut a pass and the
  rivers' distance from their own Year-100 course; the count moves to `tools/bend-speed.cjs`. No play change (D-273).
  LOG PR 90 and `meanders.md` § Build 76 and Links 2 archived word for word.
- **Observed** (256², seeds 1 to 4, 300 years, novice and idle, ~12 min): bends do not slow after Year 100. The old
  count, cells moved since one fixed course, stops at a river's width; per 25-year window the speed is 1.27 to Year
  100 and 1.51 after, 7 of 8 runs 0.5+ (D-249's bar 6 of 8); banks cut a pass do not fall. Net drift beyond the
  before-valley's own wander stays about 0.3 cells (left open in D-273).
- **Tests:** `bendspeed.test` +4 (the windowed count fails on 0.3.92: no `tools/bend-speed.cjs`). 1379 in all.
- **Bugs:** none new (the misleading count was a measuring tool's, not the game's).
- **Picks (Claude-led, change any with one line, D-273):** 25-year windows (D-122's unit); the old count kept,
  labelled, beside the new; no play change. No Shared or owner question. Next up Build 94, wheel glide.
