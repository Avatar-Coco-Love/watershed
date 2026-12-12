# Log archive: PR 39 (moved word for word from LOG.md in Build 43, near the cap)

## PR 39 · v0.2.39 · Build: a first-minute hint for Plant, the tool bar in one row on portrait phones (2026-12-11)
- **What:** `ui/hint.js` gains a third step, `plant` ("Tap Plant, then hold … on the map to grow a wood"), after the
  water hint; it ends when a Plant stroke takes (`shaped()` reads `game.tool`) or after `HINT_PLANT_SECONDS` (40).
  The flag `'done'` (steps 1–2, older players) now opens on the Plant step once; `HINT_ALL_DONE` (`'all'`) ends all.
  `ui/hud.js` `fitBar()`: where the full bar would wrap, `#bar.compact` hides the three sheet and three speed buttons
  and shows `#sheet-step` (Map → Water → Soil → Forest, named for what shows) and `#speed-step` (1× → 3× → 10×);
  `main.js layout()` calls it per Menu placement. New `tests/bar.test.cjs` (22 checks); `hint.test` adds the Plant
  step (32 checks). Both fail on 0.2.38. Six phone tests now tap the step buttons (W key for one swap).
- **Observed:** 390×844 one row, 7 targets ≥ 44 px, the map grew (bar 723 → 778 px top); 375 and 360 one row; 320×568
  still two rows (Debt); 568×320, 844×390 and PC keep the full bar. 526 checks pass. `menu.test` "Keep this one, then
  Continue" failed 1 of 3 runs alone (`same: false`): likely the Menu button in the bar bubbles a click to the bar's
  listener, which sets `changed`, so a sliced save can land after the `kept` read. Left for Audit 40 (one topic a PR).
- **Bugs:** none shipped. **Claude-led picks (change any with one line):** hint wording (touch, mouse, compact time
  line "Tap 1× for faster years, then Map to see where the water runs"); 40 s; the Plant step right after the water
  hint; cyclers over a pop-up; labels Map/Water/Soil/Forest; sheet button 56 px min, speed 48 px; D-113; next Audit 40.
