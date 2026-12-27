# Log

One entry per PR, newest at the bottom. What changed, what was observed, bugs (B-xxx), and every Claude-led pick.
Older entries move word for word to `archive/log-pr<number>.md` (the first PRs a few to a file: `log-pr17-18.md`).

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

## PR 137 · v0.3.138 · Build: the time-lapse ends today (2026-12-27)
- **What:** `ui/lapse.js` takes a frame of the valley as the plate opens and holds it as `today`, apart from the noted frames; closing drops it. The Menu row shows from Year 2.
  No sim change, no save change, `main.js` untouched; no sweep.
- **Found while building:** the store can hold a year the save has not reached (a frame is written at once, the save a little later), so noted years after today wait while the plate is open.
- **Looked at** 390×844 (No. 5, Year 56): the line, the knob at the far right, the marks; at 320 px "Year 56, today · the first salmon run" stays on one line. `npm run touch` clean at all 7 sizes.
- **PR 136's fish arrow, looked at for the first time:** the fish and its disc read at once. The arrowhead did not: a nearly even triangle, up and to the left it seemed to point down.
  Now a slimmer, notched head, for all three kinds of news (`style.css` only).
- **B-036 (open):** two marks off the screen the same way land on the same spot at the edge, and the later one hides the other's picture. Seen with a beaver and a salmon mark set by script. In `ROADMAP.md` Debt.
- **Tests:** `lapsenow.test` (new, 18; 11 fail on 0.3.137's `lapse.js`); `lapse.test` now expects "Year 60, today". 2262 in all, green.
- **Not checked:** a real phone or player.
- **Picks (Claude-led, change any with one line):** an event of this year still follows the line ("Year 56, today · the first beaver dam"); a tap on a mark of this year says "Year 56 · a wet year", without "today";
  today sits one step after the last noted frame, whatever the years between; the arrowhead's shape.
- **Moved word for word:** LOG PR 134, changelog 0.3.119, one "Play" line from PROGRESS, two ROADMAP lines.
