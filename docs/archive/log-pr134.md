# Log, PR 134 (moved word for word from `LOG.md` in Build 137)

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
