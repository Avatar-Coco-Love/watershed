# Log: PR 4 to PR 5

Moved word for word from `docs/LOG.md` in PR 9 (the log neared its 8 KB cap).

## PR 4 · v0.0.4 · Build: save and load one valley (2026-12-07)
- **What:** `src/sim/save.js` (pure: makeSave, readSave, an UPGRADES chain) and `src/ui/store.js` (localStorage in
  try/catch); `main.js` loads the save on start and saves after strokes, buttons and keys, every 5 s while time runs, and
  on hide. `systems/save.md`, D-205. Tests: save (19): format round-trip, refusals, the upgrade chain with an injected
  step; in the browser a reload brings back the shaped land, clock, speed and pause; blocked storage leaves the game running.
  The browser checks fail on the old code (no save, nothing restored).
- **Observed:** at 390×844 a raised mound and a dug pit come back after a reload, with the clock plate italic and the
  button reading Play. A 256² save is 175 KB; one save costs ~10 ms on a 4× throttled CPU (every 5 s while time runs).
- **Bugs:** none open. The test first caught that leaving a page saves it (pagehide), which overwrote a planted bad save;
  the test now plants it before load.
- **Queued:** Q-006 (starting over, more than one valley). Pages deploy still fails at configure-pages until Pages is on.
- **Claude-led picks (change any with one line):** heights stored as 16-bit steps; the key `watershed.valley`; save 0.5 s
  after a stroke, button or key, every 5 s while time runs, and on hide; the camera, tool and brush are not kept; pause
  and speed are kept as left; a different `?seed=` starts fresh and replaces the save; no on-screen "saved" mark.

## PR 5 · v0.0.5 · Design: the water spec (2026-12-07)
- **What:** no gameplay code. Played v0.0.4 at 390×844 (seed 7: shaped, no console errors). Wrote `systems/water.md`
  (rain by season, flow downhill, pools, the mouth, drawing, the water overlay, tests, build order), D-206 (virtual
  pipes, fixed steps per season), Q-007 to Q-009. Roadmap: M1 split into Water 1 and Water 2; Build 6 = the budget.
- **Observed:** 5 seeds have ~200 hollows each, 11 to 15% of the land in one, so evaporation must keep most dry
  (Q-009). The bottom edge is the lowest on every seed: a good mouth (Q-007). A stand-in 256² pipes step costs
  ~2.8 ms in Node on a desktop; at 10× that is 30 steps a second, so the Worker question is real for Build 6.
  The map still fills only ~44% of a portrait phone at zoom 1 (logged under Debt).
- **Bugs:** none open.
- **Claude-led picks (change any with one line):** the virtual-pipes model (D-206); 30 water steps per season; a cell
  is "river" above a flow threshold held for a season; lakes as flat blue washes with a fine shore line, rivers as
  lines that widen with flow; a "Water" button and W key swap to the water sheet (dry, damp, pooled, deep, plus flow
  arrows); old saves start dry and fill over their first year.
