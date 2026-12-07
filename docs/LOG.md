# Log

One entry per PR, newest at the bottom. What changed, what was observed, bugs (B-xxx), and every Claude-led pick.
Audits move entries older than the last audit word for word to `archive/`. PR 1 to 3: `archive/log-pr1-3.md`; PR 4 to 5: `archive/log-pr4-5.md`; PR 6 to 8: `archive/log-pr6-8.md`; PR 9 to 10: `archive/log-pr9-10.md`; PR 11 to 12: `archive/log-pr11-12.md`; PR 13: `archive/log-pr13.md`.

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

## PR 16 · v0.2.16 · Build: the main menu and New valley (2026-12-07)
- **What:** `src/ui/menu.js` (Menu button, Esc/M, Continue, New valley with a confirm step, random seed 1 to 99 999
  never the current one; modal: a capture key listener keeps keys from the bar and map, Tab stays in the plate, a tap
  outside closes; opening pauses and saves, ends a held brush, closing restores the pause). `main.js`: `?seed=N&new=1`
  starts N and saves at once; a link for another valley resumes the save and asks first; the address is tidied after
  a start (kept as `?seed=N` when storage is blocked); layout tries the button by the title and in the bar and keeps
  the bigger map. Tests: menu (39, all fail on the old code: no menu); save's "a different seed starts fresh" now
  checks that the link asks first. Docs: menu.md (as built), save.md start rules, ROADMAP Debt line closed.
- **Observed (Playwright 390×844 touch, 1280×800 keys):** open, New valley, confirm: a different valley at Year 1, the
  save replaced, plain address; reload keeps it; Keep this one leaves the save byte for byte; a format-2 save resumes
  and New valley replaces it; no storage works for the visit. The spec's spot beside the title does not fit portrait
  phones once the clock reads "Autumn · Year 500" (+24 px): 44 px left at 390, so the button sits after 10× (no new
  bar row at 320, 360, 390). At 568×320 the button by the title shrank the map to 166 px (controls test): bar there too.
- **Bugs:** none shipped (in progress: the menu object's `open` method hid its `open` getter; renamed `openMenu`).
- **Claude-led picks (change any with one line):** the button's place (above); a link's confirm button says
  "Start No. N"; outside tap and Esc on a link's question keep the save; M works like Esc everywhere; plate on paper
  with a soft shadow; `NEW_SEED_MAX` 99 999, `MENU_BUTTON_GAP_PX` 56, `CLOCK_GROWTH_PX` 28; `location.replace` for the
  reload (Back does not return to the old valley).
