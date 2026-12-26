# Log, PR 132 (moved word for word from `LOG.md` in Design 135)

## PR 132 · v0.3.133 · Build: beavers you can see (2026-12-26)
- **What:** the owner's look (D-317, `systems/beaver-look.md`): `render/beaver.js` (new: dam, lodge, beaver, where it swims) and `ui/swim.js` (new: the beavers' own layer
  and the news marks). No sim change, no save change.
- **Is there a pond?** 12 valleys (seeds 1 to 12, novice, 50 years, 3424 colony-seasons): open water upstream within 9 cells in 25%, only a drawn river in 41%, only marsh in 21%,
  nothing wet in 12%. So it takes the best of these near its dam, and rests on its lodge when there is none. About once in 11 seasons its water moves away from it: it dives and comes up elsewhere.
- **Frames** (390×844, 4× throttled, No. 12 from Year 41, one colony, 3 runs each in turn, 8 s): 10× work median 7.0 to 7.3 → 7.3 to 7.6 ms, p95 15.7 to 17.7 → 15.8 to 16.7,
  gap p95 32 to 39 → 34 to 37; 1× work median 5.7 to 6.0 → 5.9 to 6.5, 59 frames a second both. A small cost, about 0.3 ms a frame. `npm run perf` was not run: its valley has no beavers.
- **Looked at** Nos. 3 and 12, Years 26 and 42, 390×844, the whole valley and close up: no ring hidden. The edge arrow's badge sat off its middle; fixed.
- **Tests:** `beaverlook.test` (new, 18; it cannot load on 0.3.132: no `render/beaver.js`); `beaver.test` counts the new dam's strokes. 2088 in all, green.
- **Not checked:** a real phone or player; two colonies 12 cells apart in ordinary play (a test sets them by hand).
- **Picks (Claude-led, change any with one line):** 6 px a second far out, 12 close up; it waits 2 s at each end; at most 9 cells upstream of its dam; the dam at least 18 px long far out;
  a lodge turns to the other side where another colony is within 24 cells; the news mark is a brown ring that pulses, or an arrow with a lodge at the edge, 10 s or as long as the words;
  the beaver shows on every sheet, in winter too; the share picture has the new dam and lodge (it draws the map's own marks), without the beaver.
- **Moved word for word:** LOG PR 129, changelog 0.3.115 and 0.3.116, one ROADMAP line.
