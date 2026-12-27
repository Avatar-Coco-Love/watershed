# Log, PR 138 (moved word for word from `LOG.md` in Audit 140)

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
