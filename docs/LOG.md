# Log

One entry per PR, newest at the bottom. What changed, what was observed, bugs (B-xxx), and every Claude-led pick.
Older entries move word for word to `archive/log-pr<number>.md` (the first PRs a few to a file: `log-pr17-18.md`).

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
