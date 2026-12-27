# Log

One entry per PR, newest at the bottom. What changed, what was observed, bugs (B-xxx), and every Claude-led pick.
Older entries move word for word to `archive/log-pr<number>.md` (the first PRs a few to a file: `log-pr17-18.md`).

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

## PR 138 · v0.3.139 · Build: how the valley fares, in the Menu (2026-12-27)
- **What:** `ui/facts.js` (new) writes the line, moved out of `main.js` with the beavers added; the Menu shows it under the sheet's name each time its first step opens, and the share
  picture's footer takes the same line. No sim change, no save change; no sweep.
- **Not as specced:** "No salmon run" and "No beavers" in place of "No salmon yet" and "No beavers yet". Seen live (No. 5, planted by script, 10×): beavers in Year 13, gone by Year 19, so "yet"
  would have been untrue; the same for a run that died out, and for salmon put in a lake by hand, which make no run.
- **Looked at** 390×844 (No. 5, Year 26): the line takes two lines, the break between two facts; the share picture's footer has room to spare. `npm run touch` clean at all 7 sizes. No console errors.
- **Tests:** `facts.test` (new, 11; it cannot load on 0.3.138: no `ui/facts.js`). 2273 in all, green.
- **Not checked:** a real phone or player.
- **Picks (Claude-led, change any with one line):** the words above; the share picture gets the beavers; "Beavers 3" counts families, as the map draws one beaver for each; "Salmon run" is this year's
  alone; upright type, a little smaller than the name.
- **Moved word for word:** LOG PR 135, changelog 0.3.120, one "Play" line from PROGRESS, one ROADMAP line.
