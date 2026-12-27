# Log, PR 133 (moved word for word from `LOG.md` in Build 136)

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
