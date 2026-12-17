# Log: PR 95 (moved word for word from LOG.md in Build 98)

## PR 95 · v0.3.95 · Design: Builds 96 and 97, both from Debt (2026-12-16)
- **What:** no game code. Picks Build 96 (the autumn step's red rings cost less) and Build 97 (§ sheets out of
  `src/main.js`, with a 400-line check): specs in new `systems/upkeep.md`, D-275 in new `decisions/upkeep.md`.
  ROADMAP's PRs 90 to 94 lines and LOG PR 92 archived word for word.
- **Observed** (Playwright, 390×844 touch, seed 1, 10×, 45 s): Summer of Year 12, lakes, streams and marsh tufts read
  well; no console error. Headless at 256² (seeds 1, 3; 60 years, stream-side dabs): the autumn step 10 to 18 ms
  against 2.3 for an ordinary step, `fishRings` 3 to 7 ms of it, its self time in whole-map loops (CPU profile). A
  scratch cut seeding the tries from the ring alone kept 300 of 300 autumns' rings (128², 6 seeds) but saved only
  7%: the spec targets the loops.
- **Tests:** no new test (no code); 1382 tests in all, green.
- **Bugs:** none new. The Debt line's 64 ms (Audit 70) no longer matches this container (10 to 18 ms); noted there.
- **Picks (Claude-led, change any with one line, D-275):** both items from Debt; rings first (it can be felt on a
  phone), the file split second; the 400-line cap for main.js; not chosen: the autosave slice, tree ages, the touch
  tool's plates, a daily valley (owner-led goals). No Shared or owner question. Next up Build 96.
