# Log, PR 137 (moved word for word from `LOG.md` in Audit 140)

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
