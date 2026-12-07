# Log

One entry per PR, newest at the bottom. What changed, what was observed, bugs (B-xxx), and every Claude-led pick.
Audits move entries older than the last audit word for word to `archive/`. PR 1 to 3: `archive/log-pr1-3.md`; PR 4 to 5: `archive/log-pr4-5.md`; PR 6 to 8: `archive/log-pr6-8.md`; PR 9 to 10: `archive/log-pr9-10.md`; PR 11 to 12: `archive/log-pr11-12.md`; PR 13: `archive/log-pr13.md`; PR 14: `archive/log-pr14.md`.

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

## PR 17 · v0.2.17 · Build: Forest 1, the Plant tool (2026-12-07)
- **What:** `src/sim/forest.js` (cover, age, deadwood; plant dabs; a season's growth and drowning), grown in the Worker
  at each season's end inside `advanceWater`; `stepWash` takes the cover (roots hold soil, shade keeps moisture). Plant
  button and P; plant strokes go to the Worker as dabs (`link.plant`); trees come back once a season. Tree marks and the
  Plant ring (`src/render/forest.js`), stroked into the contour layer, redrawn by block. `SAVE_FORMAT` 4 with a 3 → 4
  upgrade; D-214. Tests: forest (37, new; fail on the old code: no forest module); soil's format check now `>= 3`.
- **Observed:** sapling to 0.9 cover in 29.75 years on deep soil, 59 on thin. 64² valleys over 30 years, planted end to
  end vs bare: bare rock 47.0 → 45.9%, 48.7 → 47.7%, 41.9 → 41.0% (seeds 1 to 3); seed 1 at 256², a 14-cell disk on a
  slope: 6.4% bare unplanted vs 5.7% planted after 30 years. Saplings hold little until grown, and rivers still cut:
  a modest effect at Q-019 a pace. `stepForest` 0.12 ms a season at 256². Perf (container, over budget on the same lines as main): pinch 47.9 →
  43.4 fps with the marks hashing every spot of an empty valley; a cell scan first brought it to 49.4. Save 524 → 874 KB. The tenth button wrapped the
  bar at 568×320 (map 172 px, controls test): a tighter bar under 600 px keeps one row (map 226 px).
- **Bugs:** none shipped (in progress: a plant that approached the sapling cover by a share never reached it; linear now).
- **Claude-led picks (change any with one line):** `PLANT_TAP` 0.5, `PLANT_RATE` 2, `FOREST_GROW` 0.055 (to meet Q-019 a),
  `FOREST_WOOD` 0.004, `FOREST_GONE` 0.01; marks ~7 px apart (`FOREST_MARK_PX`), head 2.3 px, stem 2.6 px, ink
  rgba(62,78,58,.85), density 25% at cover 0.1 to 100% closed, none on open water, marks on every sheet; ring dashed in
  parts over rock or water, a small tree at its centre; Plant ignores right button/Shift; bar gap 6 px, padding 8 px
  under 600 px; growth in every season. Shared placeholders: planting (Q-018 a), pace (Q-019 a).
