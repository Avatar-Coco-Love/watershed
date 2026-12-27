# Log, PR 136 (moved word for word from `LOG.md` in Build 139)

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
