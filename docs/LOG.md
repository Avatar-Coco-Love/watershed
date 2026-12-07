# Log

One entry per PR, newest at the bottom. What changed, what was observed, bugs (B-xxx), and every Claude-led pick.
Audits move entries older than the last audit word for word to `archive/`. PR 1 to 3: `archive/log-pr1-3.md`; PR 4 to 5: `archive/log-pr4-5.md`; PR 6 to 8: `archive/log-pr6-8.md`; PR 9 to 10: `archive/log-pr9-10.md`; PR 11 to 12: `archive/log-pr11-12.md`.

## PR 13 · v0.1.13 · Learn 13: M1 ready for strangers on phones (2026-12-07)
- **What:** played v0.1.12 with Playwright at 390×844 (touch) as a first-time player, then 320×568, 844×390, 1280×800.
  The one blocker found: nothing says to touch the map (the buttons say Raise and Lower, but not where). Fixed with
  first-minute hints (`src/ui/hint.js`, D-105): a dashed plate under the map, "Hold a finger on the map to raise land"
  (mouse wording on a PC), then "Tap 10× to pass the years, then Water to see where it runs"; gone once Water opens
  or after 25 s, remembered under `watershed.hints` (not the save; SAVE_FORMAT unchanged). Share message and what to
  watch for: `playtests/m1.md`. "Share it" heads Waiting on the owner. D-012: M2's minor starts with its first Build.
  Tests: hint (22; 18 fail on the old code). LOG PR 9 to 10 archived.
- **Observed:** no errors at any size; all buttons 48 px with word labels; Water and the speed buttons sit in plain
  sight in the bar. At 1× a year takes 40 s, so a first minute at 1× shows little: the second hint points to 10×. On
  valley No. 1 at 10×, the plate says Wet year ~30 s after tapping 10× (Year 9) and the main map shows the rivers
  spread with no need for the water sheet. Already in Debt, not blockers: the map fills the middle ~44% of a tall
  phone; the bar wraps to two rows in portrait. Not checked: a real thumb (that is what the playtest is for).
- **Bugs:** none.
- **Claude-led picks (change any with one line):** hint wording above (finger / mouse versions; keyboard keys named on a
  PC); a dashed-border plate, 15 px italic, centred in the gap between the map and the bar, or under the title plate
  on a short landscape screen, none if neither fits (56 px); two steps, the 2nd ends at the water sheet or 25 s
  (`HINT_TIME_SECONDS`); shown once per browser; share message wording, 5-minute ask, 8 things to watch for.

## PR 14 · v0.2.14 · Build: soil depth and moisture; bare slopes wash away (2026-12-07)
- **What:** spec `systems/soil.md` first, then `src/sim/soil.js`: soil is a depth inside the land, laid by slope on a
  new valley; every 15th water step rain washes it to lower neighbours (rain × drop, never more than held); rivers cut
  it first and lay down soil (`erosion.js`); moisture follows the water. The Worker sends soil and moisture once a
  season. Soil sheet (`src/render/soil.js`), Soil button and S key. `SAVE_FORMAT` 3 with a 2 → 3 upgrade (soil laid on
  the old land); D-213. Perf's water step now includes the soil. Tests: soil (27; the browser and Worker checks fail
  on the old code); budget's Worker-equals-main check now covers soil.
- **Observed:** seed 1, bare rock 3.6% → 13.6% in 30 years, 19.5% in 50; rivers and lakes as before. Unthrottled the
  step costs ~0.4 ms more on average (2.8–3.9 → 3.4–4.2 ms). `npm run perf` in this container is over budget on the same
  lines before and after (origin/main: 10× 53.6 fps, Worker 30 steps/s at 7.5 ms; now 51.3 fps, 30 steps/s at 7.7 ms):
  container noise, no change from soil. A first soil sheet with deep above 0.012 was a speckle of tan and brown at the
  terrain's own grain; at 0.008, thin soil traces the steep slopes and reads as a pattern.
- **Bugs:** none.
- **Claude-led picks (change any with one line):** `SOIL_START` 0.02, `SOIL_BARE_SLOPE` 0.02, wash every 15 steps,
  `SOIL_WASH_MAX_SHARE` 0.05, `SOIL_WET_DEPTH` 0.002; moisture not saved; sheet steps 0.002 / 0.008, grey rock, pale
  tan thin, brown deep, 35% darker when moist, water blue; button "Soil" beside Water, key S. Shared placeholders:
  `SOIL_WASH_RATE` 0.0012 (Q-015 a), a whole bare valley at the start (Q-016 a), the brush moves rock (Q-017 a).

## PR 15 · v0.2.15 · Design: forest specs, the main menu, New valley (2026-12-07)
- **What:** no gameplay code. Played v0.2.14 with Playwright at 390×844 (touch): Soil sheet, 10×, to Year 31. Specs:
  `systems/forest.md` (Forest 1: Plant tool, growth, roots hold soil, shade keeps moisture, drowning, tree marks,
  SAVE_FORMAT 4; Forest 2: spread, age, death, deadwood into soil, Forest sheet) and `systems/menu.md` (Menu button
  and Esc/M, Continue, New valley with a confirm step, a random seed, pause while open, a `?seed=` link asks first).
  The owner's note answers Q-006 (a): D-106; Q-006 moved to `archive/QUESTIONS-ANSWERED.md`. QUESTIONS.md neared its
  cap: sim questions split to `QUESTIONS-SIM.md`; the docs test now checks IDs across both and that an answered
  question is not still open (fails with Q-006 put back). New: Q-018, Q-019 (forest), Q-020 (title screen). LOG PR 11
  to 12 archived. Roadmap: Build 16 menu, then Forest 1 and 2.
- **Observed:** seed 1 bare rock 3.6% → 6.2% (Year 10) → 10.0% (20) → 13.6% (30), as soil.md says; the grey reads
  plainly along the steep walls on the sheet. Moisture (seed 1, years 1 to 6): ~70% of the land below 0.2, ~13% soaked:
  so forest growth must not need wet ground (forest.md § growth). The title and clock plates leave ~65 px between
  them at 390 px: room for a 48 px Menu button. No errors.
- **Bugs:** none.
- **Claude-led picks (change any with one line):** menu layout and wording (menu.md: button right of the title plate,
  into the bar at 320 px; Continue / New valley; confirm "Keep this one" first and focused; 25% paper wash; plate ≤
  320 px); a random seed 1 to 99 999 (not the next number); a new valley at 1×, on the map; menu pauses and restores;
  tree marks and Forest sheet look (forest.md § drawing); forest rule shapes and placeholders `FOREST_SAPLING` 0.15,
  `FOREST_HOLD` 0.9, `FOREST_SHADE` 0.4, drowning ¼ a season, `FOREST_OLD` 120, `FOREST_ROT` 1/20. Shared
  placeholders: planting (Q-018 a), pace (Q-019 a), no title screen (Q-020 a).
