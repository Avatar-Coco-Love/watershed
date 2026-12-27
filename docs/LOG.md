# Log

One entry per PR, newest at the bottom. What changed, what was observed, bugs (B-xxx), and every Claude-led pick.
Older entries move word for word to `archive/log-pr<number>.md` (the first PRs a few to a file: `log-pr17-18.md`).

## PR 134 · v0.3.135 · Build: the map's signs, in How to play (2026-12-26)
- **What:** `render/signs.js` (new: 13 patches of made-up land, 26 cells a side, drawn by the map's own code in the map's order), shown by `ui/help.js` after the device's own rows.
  No sim change, no save change; no sweep. The page's first opening takes 30 to 55 ms here (13 drawings), later ones draw nothing.
- **Looked at** 390×844, 320×568 and 568×320, and each sign at 4×: at first the lodge was cut off and lines stopped short of the edge; the dam now lies across and the land runs past the sign.
- **`budget.test`'s random failure, found (D-016):** the guess in PR 133 was wrong: notches reach the page 50 to 83 ms apart (8 runs, the longest wait under `WHEEL_REST_MS`), and nothing
  is drawn between them. The frames counted were drawn before the first notch arrived: the test read the count, then sent the notch, which takes 30 to 50 ms, and the running
  valley draws a band of water a frame meanwhile (0 to 3 frames; 2 or more failed). Test only; the game was right. It now counts from the first notch (or move, for the pinch and the
  pan, which had the same gap) to reach the page. Before 3 of 20 runs failed; after 0 of 40, and 0 of 12 with four busy loops beside it. With the glide taken out all three checks still fail, each run (8, 6 and 6 draws).
- **Tests:** `signs.test` (new, 23; it cannot load on 0.3.134: no `render/signs.js`; with the marks not drawn 8 signs have no ink). 2218 in all, green.
- **Not checked:** a real phone or player; Georgia, which phones use, is not on the test machine.
- **Picks (Claude-led, change any with one line):** the 13 signs, their order and words (`SIGNS`); fire added, and the beaver apart from its dam; signs 44 × 30 px, not 28 (a red ring fits);
  the map a little closer than the whole valley; on a PC after Mouse and Keys; snow without its melt, no autumn or frost; the solid ring of a circle already tapped is not shown.
- **Moved word for word:** LOG PR 131, one "Play" line from PROGRESS, one ROADMAP line.

## PR 135 · v0.3.136 · Design: fire and salmon point, the time-lapse reaches today, the valley's numbers (2026-12-26)
- **What:** no game code but the version number. 0.3.135 played by script: a light planter on No. 5 (390×844) and No. 14 (1280×800) to Year 56, No. 9 untouched to Year 56,
  No. 7 to Year 202 at four times 10×, No. 4 until its first fire; every sheet, close up, the menu, the time-lapse. No console errors.
- **Found, worst first:** a fire at 10× was on the plate 0.12 s, one 3 px dot, and its first-time line lost to the dry year's (Build 136). The time-lapse stops at the last
  tenth year (Build 137). Nothing in the game says how much wood, wetland or salmon there is, but the share picture (Build 138).
- **Measured** (scratch script, seeds 1 to 8, 60 years, the novice's planting): 38 fire years, 0 to 11 a valley, 0.2 to 2 seasons each, 1 to 8 cells lit, at most 44 burning at once.
- **Seen, not a bug by itself:** at 10× a new brown circle can stand half drawn for a moment, as its blocks are relined one a frame (No. 4, Year 23).
- **Not checked:** a real phone or player; the untouched run was set to 10× by the script, so its first hint never left (a player's first stroke ends it).
- **Tests:** 2218 in all, green; none new (no game code). No sweep: nothing in the valley changes.
- **Picks (Claude-led, change any with one line; D-319):** the four items and their order; at most 3 rings a fire, 10 s; no words after the first fire; "Year 56, today"; the Menu's line.
  **Questions:** none new.
- **Moved word for word:** LOG PR 132, changelog 0.3.117, three ROADMAP lines, one "Play" line from PROGRESS.

## PR 136 · v0.3.137 · Build: fire and salmon news show you where (2026-12-27)
- **What:** `ui/points.js` (new: the marks, moved out of `ui/swim.js`, with a colour and a picture for each kind); `ui/firework.js` finds a new fire's spots and says when the plate
  shows "Fire"; `ui/firsts.js` lets the fire line past the 2-year gap. Room in `main.js` (359 lines, now 352): the sound buttons moved to `ui/soundmenu.js`. No sim change, no save change; no sweep.
- **No year needed:** a fire is new when no cell was at 1 or 2 before; scars turn 3 as the year does, long before the next summer.
- **Seen live** (No. 4, planted by script, 10×, 390×844): the first run in Year 15 ringed; the fire of Year 23 gave 2 rings under the dry year's line, then its own line 5 s later (never shown
  before); the fire of Year 25 gave 3 more while the first 2 were still up, so 5 for 2 s. The arrow and its flame on the Soil sheet. `npm run touch` clean at all 7 sizes. No console errors.
- **Tests:** `news.test` (new, 26; it cannot load on 0.3.136: no `ui/points.js`; with the gap back 2 fail, with every reply marking 3 fail). `fire.test` now knows the plate keeps "Fire" with
  the mark. 2244 in all, green.
- **Not checked:** a real phone or player; reduced motion for the new kinds (the same style as the beavers').
- **Picks (Claude-led, change any with one line):** two fires within 10 s at 10× (a dry year after a dry year) keep both sets of rings; a mark still up in the next year no longer says "Fire" on the
  plate; the salmon ring is solid and larger than the dotted red circles; the flame and the fish by the arrow are the map's own, enlarged.
- **Moved word for word:** LOG PR 133, changelog 0.3.118, one "Play" line from PROGRESS, one ROADMAP line.
