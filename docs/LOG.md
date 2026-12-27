# Log

One entry per PR, newest at the bottom. What changed, what was observed, bugs (B-xxx), and every Claude-led pick.
Older entries move word for word to `archive/log-pr<number>.md` (the first PRs a few to a file: `log-pr17-18.md`).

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

## PR 139 · v0.3.140 · Build: lines at full width soon after a stroke, B-035 (2026-12-27)
- **What:** `ui/thinwork.js` (new) keeps which blocks were last stroked as drafts; `render/frame.js` tells it of each stroke of the line layer, and `main.js` § loop gives it every fourth
  free frame. No sim change, no save change; no sweep.
- **Reproduced** (No. 3, a wood end to end, 10×, 4× throttle, 390×844): 186 blocks still in the old queue 13 s after the lift. Most had been put right by tree marks passing over them, but
  11 (after one stroke) and 15 (after two) were truly thin all 13 s. Now 0 after 2 to 3 s.
- **Two more causes, both fixed:** a second stroke's list replaced the first's, so what still waited was lost; and while a brush is held every line is a draft, trees far from
  the finger too, so 57 to 163 blocks are thin at a lift, not only those under the stroke.
- **Cost:** `npm run perf`, 2 runs each in turn: level, but one new run at plain 10× had an 83 ms gap p95 (others 22 to 23). Not seen again in 4 more runs each (18 to 21 both), and no line is thin in that
  scenario. In the 3 s after a lift in that wood: work p95 +0.8 to +2.1 ms in 4 pairs (old 10.8 to 18.8, new 12.5 to 20.8), already over the 8 ms budget.
- **Looked at** 390×844, 3 s after a stroke in the wood, old and new side by side: no seams.
- **Tests:** `thinwork.test` (new, 15). Its browser part, run on 0.3.139, fails there (2908 colour values off a full restroke, limit 400). 2288 in all, green.
- **Not checked:** a real phone or player.
- **Picks (Claude-led, change any with one line; D-320):** every fourth free frame; nearest the brush first; at most 2 × 2 blocks at once; no thin-line work while a brush is held or the view moves.
- **Moved word for word:** LOG PR 136, changelog 0.3.121, one "Play" line from PROGRESS, two ROADMAP lines.
