# Log

One entry per PR, newest at the bottom. What changed, what was observed, bugs (B-xxx), and every Claude-led pick.
Audits move entries older than the last audit word for word to `archive/`. PR 1 to 3: `archive/log-pr1-3.md`; PR 4 to 5: `archive/log-pr4-5.md`; PR 6 to 8: `archive/log-pr6-8.md`; PR 9 to 10: `archive/log-pr9-10.md`; PR 11 to 12: `archive/log-pr11-12.md`; PR 13: `archive/log-pr13.md`; PR 14: `archive/log-pr14.md`; PR 15: `archive/log-pr15.md`; PR 16: `archive/log-pr16.md`; PR 17 to 18: `archive/log-pr17-18.md`; PR 19: `archive/log-pr19.md`; PR 20 to 21: `archive/log-pr20-21.md`; PR 22 to 23: `archive/log-pr22-23.md`; PR 24 to 25: `archive/log-pr24-25.md`.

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

## PR 28 · v0.2.28 · Build: Fire 1 (2026-12-10)
- **What:** `src/sim/fire.js`: lightning at the start of a dry summer (2 strikes, salt 901), a front that spreads a
  cell a water step through summer and autumn (salt 902, chance × fuel × (1 − moisture)²) and stops at water, soaked
  ground and rock; a burned cell loses trees and deadwood, a quarter of their wood left as ash in the soil; winter puts
  fires out. `burn` per cell, `SAVE_FORMAT` 5 (a format-4 save loads with no fires). The Worker sends `burn` with any
  reply whose steps changed it, so the front moves on screen every step. Map: ember strokes, a smoke wash under the
  contours, stumps on scars under ten years; the plate reads "Dry year · Fire" while a cell burns.
- **Observed:** `FIRE_SPREAD` 0.35 (the spec's first guess) gave fires of 1 to 6 cells even in a closed 55-year wood
  (moisture there never falls below 0.4, the shade floor): far under Q-025 (a)'s "a hillside". Measured 20 lights in
  a closed wood at 1.0 / 1.2 / 1.4 / 1.6: largest 80 / 179 / 502 / 1297 cells, median 5 / 14 / 38 / 270; a young
  (9-year) wood stays under 30 at 1.4. Set 1.4 (Q-025 a). A 64² valley wooded everywhere: fires of 1 to 514 cells,
  most dry years with one. `npm run perf` (4×, this container): "10× with a fire front" at the opening view 4.3 ms
  work median; after a pinch first 20 ms, because a tree block and a worn-land block in one frame joined into a
  screen-wide box (drawImage). Fixed: one kind of block a frame, off-screen blocks skipped → 2.9 ms. A 300-cell fire
  step: 2.0 ms median throttled (≈0.5 ms unthrottled, over the spec's 0.3 target; logged as Debt).
- **Tests:** `fire.test.cjs` (+24; the file fails on 0.2.27, which has no fire): stops at a river and a rock band,
  never wraps; soaked ground never lights; damp and deadwood over 40 seeds; ash; strikes; only dry summers and
  autumns; any batching, the Worker, a reload mid-fire; a burned slope loses more soil; save round-trip, format 4,
  broken scars; the plate and embers at 390 and 320 px.
- **Bugs:** none found. LOG neared 8 KB: PR 24 to 25 moved to `archive/log-pr24-25.md`.
- **Claude-led picks (change any with one line):** `FIRE_SPREAD` 1.4 (measured to Q-025 a); ash counts the trees'
  wood as well as the deadwood; a strike skips a cell already burning; ember colour #c2491b on the map, #a83c12 for
  "Fire" on the plate (4.9:1); smoke a 2-cell grey wash per burning cell; stumps on 35% of a scar's spots for 10
  years; a spot shows an ember if any cell of its grid square burns (a one-cell front shows at every zoom); burning
  cells in ember red on the Forest sheet; the perf tool's "10× with a fire front" and "fire step" lines.


## PR 29 · v0.2.29 · Build: seasons on the map queued (record only) (2026-12-10)
- **What:** no code but `VERSION`. The owner asked whether to slow time, since little seems to happen as years pass.
  Every rate is set per year, so a slower clock would mean less change a minute; offered four options, the owner
  chose to show each year on the map (D-109). Roadmap: Audit 30, Fire 2 moves to Build 31, seasons on the map Build 32.
- **Observed:** nothing played. **Bugs:** none. **Claude-led picks:** Fire 2 after Audit 30 (rotation), seasons
  after Fire 2 (Fire 2 was already specced and next).
