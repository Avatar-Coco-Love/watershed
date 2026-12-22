# Log, PR 115 (moved word for word from `LOG.md` in Build 118)

## PR 115 · v0.3.116 · Design: 116 to 119 picked and specced (2026-12-22)
- **What:** no game code but the version number. 0.3.115 played by script as a new player (390×844 by touch, 1280×800 by mouse; No. 1, 2, 3, 5, 7, 11).
- **Observed:** Invite gave no answer at all while the first-minute hints were up, and its salmon died out unseen; Plant
  on water says nothing; Clearing stays on behind another tool; start meadows carry straight 45° contour lines on 5 of
  6 valleys looked at. Good: a tap is a small nudge, one tap one tree, the first Invite reply reads well once the hints are done, fish read on lakes.
- **Found, not fixed (B-027):** replies and news told under a first-minute hint never show. Build 117.
- **Measured (a prototype outside the repo):** round, uneven meadows: 25 of 32 valleys reach the sea at Year 10 (24 now), idle bot.
- **Fixed (B-028, a test):** `lapse2.test` failed once in the full suite: a Worker reply landing between its hand-set dam
  and the next frame took the dam away (forced: the same failure). It now sets it until noted, that race forced.
- **Not checked:** a real phone or player; the prototype past Year 10 or with the novice bot.
- **Picks (Claude-led, change any with one line; D-298):** 117 replies, 118 how your salmon fare, 119 meadows; 116's bands.
- **Questions:** new Q-055 (what lake salmon give back). Archived as answered: Q-010 (by D-289) and Q-025 (by D-111).
- **Moved word for word:** LOG PR 112, D-278, ROADMAP 108 to 112, changelog 0.3.93 to 0.3.95, lines of PROGRESS.
