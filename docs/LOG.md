# Log

One entry per PR, newest at the bottom. What changed, what was observed, bugs (B-xxx), and every Claude-led pick.
Audits move entries older than the last audit word for word to `archive/`. PR 1 to 3: `archive/log-pr1-3.md`; PR 4 to 5: `archive/log-pr4-5.md`; PR 6 to 8: `archive/log-pr6-8.md`; PR 9 to 10: `archive/log-pr9-10.md`; PR 11 to 12: `archive/log-pr11-12.md`; PR 13: `archive/log-pr13.md`; PR 14: `archive/log-pr14.md`; PR 15: `archive/log-pr15.md`; PR 16: `archive/log-pr16.md`; PR 17 to 18: `archive/log-pr17-18.md`; PR 19: `archive/log-pr19.md`; PR 20 to 21: `archive/log-pr20-21.md`; PR 22 to 23: `archive/log-pr22-23.md`.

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

## PR 26 · v0.2.26 · Build: the map fills a tall phone (2026-12-10)
- **What:** the spec in `terrain.md` § start view (D-107). The camera (`ui/camera.js`) now has a box: the free space
  as a rectangle, with the valley's zoom-1 square centred in it. Zoomed in, the map covers the box both ways; smaller
  than the box one way, it is centred that way. A box more than `START_SQUARE_SLACK` (15%) taller than wide opens at
  its height ÷ width, at most `START_ZOOM_MAX` (1.6), on the valley's middle; wide boxes (landscape, PC) open at 1×.
  `+`/`−`/`0` zoom about the box's middle. Tests: camera +5, new `startview.test.cjs` (14; 5 fail on the old code).
  `menu` and `overlay` tests now tap and sample inside the box (the map's corner can be off screen when zoomed).
- **Observed (start zoom, map's share of the space between the plates and the bar):** 390×844 1.56× new player / 1.6×
  returning, 87–89% (was 1×, ~55%); 375×667 1.3× returning; 320×568 1× new / 1.24× returning; 768×1024 1.17×
  returning; 844×390 and 1280×800 1× as before. No save change.
- **Bugs:** none new.
- **Claude-led picks (change any with one line):** while the first-minute hint shows, the box leaves `HINT_MIN_HEIGHT`
  + 8 px for it under the map (so a new player opens a little less zoomed: 1.56× at 390×844), and the box keeps that
  size until the next resize (no jump when the hint goes); the box sits 12 px in from the screen sides and from the
  plates and the bar; a resize (turning the phone) re-applies the start view until the player first pinches, pans or
  zooms, then keeps their zoom.

## PR 27 · v0.2.27 · Build: dry years (2026-12-10)
- **What:** `systems/drought.md` on Q-023 (a) placeholders (`DRY_START` 0.08, `DRY_ON` 1/3, `DRY_YEAR_RAIN`
  [0.5, 0.2, 0.6, 0.8], `DRY_YEAR_EVAP` 1.3 in `config.js`). `sim/weather.js`: `isDryYear` (look back to the nearest
  year settled without its past, then walk forward), `rainShare` dry branch, `evapShare`; `weatherOfStep` uses both. The
  plate's "Dry year" line (`hud.js`, `#dry`). No save change. New `drought.test.cjs` (15; all fail on the old code).
- **Observed:** 200 seeds × 500 years: 9.3% dry, matching the spec; 0 differ from the forward walk. Seeds 1 to 5 first
  dry Years 73, 31, 12, 23, 27. The first spell at 128², soil and a planted wood, by its last summer vs the same years
  ordinary: seed 1 (Years 73–74) open water 6.2 → 4.3%, river cells 12.6 → 8.0%, open-ground moisture 0.22 → 0.12,
  woods 0.42 → 0.40; seed 2 (Year 31, one year) 6.6 → 5.4%, 9.4 → 7.4%; seed 3 (Years 12–13) 4.7 → 2.3%, 1.9 → 0.7%,
  open ground 0.15 → 0.06, woods 0.54 → 0.40. A one-year spell is milder than the spec's "a third" (noted on Q-023).
  Screenshot 390 px: the line sits under the date, the plate no wider. No console errors.
- **Bugs:** none.
- **Claude-led picks (change any with one line):** "Dry year" colour `#74501c` (thin-soil tan darkened, 5.6:1 on the
  paper, like the wet blue's 5.6:1); a dry year also gives no silt (its rain is under the usual) and washes less soil.
