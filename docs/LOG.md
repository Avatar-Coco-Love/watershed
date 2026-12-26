# Log

One entry per PR, newest at the bottom. What changed, what was observed, bugs (B-xxx), and every Claude-led pick.
Older entries move word for word to `archive/log-pr<number>.md` (the first PRs a few to a file: `log-pr17-18.md`).

## PR 133 · v0.3.134 · Build: the Animals button (2026-12-26)
- **What:** `ui/animals.js` (new: the plate and its line), `ui/invite.js` (a tap is for the animal chosen), made and placed by `ui/brush.js`; `ui/hint.js` lifts the hint and the
  sheet key clear of the line. No sim change, no save change; no sweep. In the code the tool is still `invite`.
- **320 px:** "Animals" made the bar 321 px wide. The tight bar (320 to 360 px wide) now has letters of 12.5 px (13 before), 1 px beside each word and no side margins: 314 px, still one
  row with letters 7% wider. Wider phones keep the bar they had, with Raise and Lower apart from 375 px.
- **Seen on the first screenshots** (No. 12, Year 16, woods all over): "Tap a brown dotted circle" with two on the map, both lost among the trees. They got the pale band the red rings
  have, and a clearer brown.
- **Looked at** 390×844 and 320×568, each choice, with a hint; 568×320 and 844×390. `npm run touch` clean at all 7 sizes; it now opens the plate too.
- **Tests:** `animals.test` (new, 72; it cannot load on 0.3.133); `beaver2`, `salmon2`, `bar`, `key` and `replies` follow the words and the choice, as do `firsts` and `views`. 2195 in all.
- **Found, not fixed:** `budget.test`'s wheel check (one draw at most in 6 notches) fails now and then on this machine: 3 of 5 runs here, 1 of 3 on 0.3.133. Probably notches over
  `WHEEL_REST_MS` apart on a slow machine, not checked; this PR does not touch it.
- **Not checked:** a real phone or player; Georgia, which phones use, is not on the test machine (hence the 7%).
- **Picks (Claude-led, change any with one line):** a brown ring tapped with Salmon chosen adds no salmon there, though it is on a stream; where a red and a brown ring overlap, the
  chosen animal's wins; the notes say "circle", as your line does; "Beavers will come here next spring" (was "Invited: ..."); with three colonies the line says the valley has all the
  beavers it can hold; G switches; beside the map (landscape, PC) the line wraps over the two buttons; it takes no taps, so the map under it still works.
- **Moved word for word:** LOG PR 130, two "Play" lines from PROGRESS.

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
