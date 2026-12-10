# Log

One entry per PR, newest at the bottom. What changed, what was observed, bugs (B-xxx), and every Claude-led pick.
Audits move entries older than the last audit word for word to `archive/`. PR 1 to 3: `archive/log-pr1-3.md`; PR 4 to 5: `archive/log-pr4-5.md`; PR 6 to 8: `archive/log-pr6-8.md`; PR 9 to 10: `archive/log-pr9-10.md`; PR 11 to 12: `archive/log-pr11-12.md`; PR 13: `archive/log-pr13.md`; PR 14: `archive/log-pr14.md`; PR 15: `archive/log-pr15.md`; PR 16: `archive/log-pr16.md`; PR 17 to 18: `archive/log-pr17-18.md`; PR 19: `archive/log-pr19.md`; PR 20 to 21: `archive/log-pr20-21.md`.

## PR 22 · v0.2.22 · Build: the held brush within budget (2026-12-07)
- **What:** profiled the held brush (`npm run perf`, CDP sampling, per-call canvas timing). The peaks were the lines'
  catch-up every `BRUSH_LINES_MS`: stroking ~3,200 short segments over a steep brushed hill at 0.75 to 1.3 CSS px,
  15–19 ms throttled (paid at the next copy of the layer). Now, while held, the catch-up strokes every line one device
  pixel wide (a hairline: 2.8 ms against 15.6 in a bench), and on release the drafted cells are restroked sharp, one
  `CONTOUR_CHUNK` block a frame (all at once was a 100 ms frame). `drawContours` skips segments outside its box;
  `renderMapRegion` no longer makes two arrays per cell (same bytes, checked on 3 seeds; it was the next cost, and GC).
  `npm run perf` now counts the 0.7 s after the lift in "brush held". D-218. Tests: budget +2 (drafts and the
  sharpening after the lift; the first fails on the old code, the second fails with the sharpening switched off).
- **Observed (256², seed 1, 4× throttle, 2× pixels, lift included):** brush held work p95 20.9 and 23.3 ms before →
  5.4–7.4 ms in 4 runs after (budget 8); 1× pixels 7.8. Other scenarios unchanged (pinch, 10× and water as in Debt).
- **Bugs:** B-006 lines restroked by a held brush's catch-up covered land changed in earlier frames, but only this
  frame's box was copied to the screen, so some lines showed the old land until the brush passed again; fixed (the copy
  covers the restroked box). Not a bug, noted: on a steep hill a box's lines antialias a little differently from the
  whole map's (~40 pixels over 8 of 255), so the new test allows a few.
- **Claude-led picks (change any with one line):** drafts one device pixel wide in the lines' usual colours; drafts
  only under a held brush (not taps, pinches or worn land); sharpening a block a frame after the lift, behind tree marks.

## PR 23 · v0.2.23 · Build: drawing moves into `render/frame.js` (2026-12-10)
- **What:** § draw (draw, drawSheet, drawLayer, blitLayer, the screen box and the draft bookkeeping) moved from
  `src/main.js` into `src/render/frame.js` (`makeFrame`), word for word apart from reading the view and water through
  callbacks. `main.js` 456 → 341 lines; `frame.js` 152. No change for the player; no save change. D-219.
- **Observed:** `npm test` 370 before and after. A first cut copied the `fullStrokes`/`drafts` getters by value
  (`Object.assign`): 3 budget tests failed, so the tests guard this wiring. `npm run perf` (4×, 2× pixels) before →
  after, our work p95: idle 0.9 → 0.7, brush held 6.3 → 4.7, pinch 3.2 → 2.1, 10× 4.0 → 4.7, water sheet 4.5 → 4.8 ms
  (noise; frame gaps the same). Screenshot at 390×844 matches 0.2.22, no console errors. PR 19's entry archived.
- **Bugs:** none.
- **Claude-led picks (change any with one line):** `main.js` tells the frame what changed through `relines`,
  `damageScreen`, `dirty`/`full`, `viewMoved`, `settle` and `takeDrafts`; the flow arrows stay in `main.js` § sheets
  (passed in as `overlay`), since they follow the sheet state.

## PR 24 · v0.2.24 · Build: a forest year in less time (2026-12-10)
- **What:** `yearForest` (`src/sim/forest.js`) lists the cells with trees or deadwood during its spread pass and runs
  age, death and rot only on those; the 4 neighbours are unrolled (rows and columns, not `i % size`) and a neighbour
  already at a sapling's cover is skipped before any call; each draw's shared start (seed, salt, year) is hashed once a
  year (`hashStart`/`hashMore` in `rng.js`, the same hash in two parts). No change for the player; no save change. D-220.
- **Proof the valley is the same:** the plain version stays word for word in `tests/forest-plain.cjs`.
  `tests/forest3.test.cjs` (+5) runs both side by side on a wooded valley (rock, a lake, old stands, deadwood, an open
  quarter): 96² for 150 years on seeds 1 to 4, a wooded 256² for 30 years, and with no water or height. Every cell's
  cover, age, deadwood, soil depth and height match bit for bit, and the tallies too. Shown to bite: one neighbour's
  draw direction swapped, or dead-only cells left off the list, and 3 checks fail at year 0.
- **Observed (`node tools/forest-time.cjs`, Node, unthrottled, 200 years, median a year):** wooded 256² 1.44–1.73 →
  1.00–1.01 ms; a wood on a sixth of the valley 0.56 → 0.28 ms; same valley checksum. (PR 18's 2.9 ms was in the
  Worker on another machine.) Steps tried and dropped: a closure for the neighbours (slower: 1.3 ms).
- **Bugs:** none.
- **Claude-led picks (change any with one line):** keep the plain version as a test reference and timing baseline
  (not deleted); the scratch list lives at module level in the Worker (not on the forest, so saves and messages are
  untouched); `stepForest` left as it is (its cost is per season and already skips empty cells).

## PR 25 · v0.2.25 · Design: the start view, dry years, fire (2026-12-10)
- **What:** no gameplay code. Played 0.2.24 with Playwright at 390×844 (touch, 2× pixels), valley No. 5: planted
  four woods, 10× to Year 21, looked at the map and the Forest, Soil and Water sheets. Specs: `terrain.md` § start view
  (Build 26, D-107), `systems/drought.md` (Build 27), `systems/fire.md` (Fire 1 and 2, Builds 28 and 29); order D-108.
  `QUESTIONS-SIM.md` neared 8 KB: new questions in `QUESTIONS-FIRE.md` (Q-023 dry years, Q-024 who starts fires,
  Q-025 how far they run). No owner answers or inbox notes since Design 15, so no question became a decision.
- **Observed:** no console errors. The map is a 367 px square in a ~390 × 665 px free space (~41% of the screen):
  the Debt line, now Build 26. Woods spread from 4 dabs to ~5% of the valley by Year 21 (cover > 0.3); the Forest
  sheet's three greens and deadwood hatching read. Dry-year rule alone (200 seeds × 500 years): 9.4% of years dry;
  seed 1's first dry year is Year 73 (noted in Q-023).
- **Bugs:** none.
- **Claude-led picks (change any with one line):** a tall phone opens at the fill zoom, at most 1.6×, centred
  (D-107); roadmap order (D-108); "Dry year" in ochre and "Fire" in ember on the plate; no drought sheet (the Soil
  sheet shows it); fire scars on the Forest sheet, not a new sheet; salts 304, 305 (dry), 901, 902 (fire); fires burn
  out at winter. Shared placeholders to build on: Q-023 (a), Q-024 (a), Q-025 (a).
