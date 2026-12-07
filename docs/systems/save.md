# Save: current rules

Status: **Proposed**. Code: `src/sim/save.js` (pure), `src/ui/store.js` (localStorage). Decision: D-205.

- One valley is kept, under the key `watershed.valley`, as `SAVE_FORMAT` 1: seed, size, every height, and the clock
  (seasons, speed, paused). The camera, the tool and the brush are not kept.
- It saves `SAVE_MIN_GAP` (0.5 s) after a stroke is lifted or a button or key is pressed, every `AUTOSAVE_SECONDS` (5 s)
  while the clock runs, and when the page is hidden or closed. Never in the middle of a stroke, except on hide.
- On start: the save loads, unless the address has a `?seed=` that differs from it (then that valley starts fresh and
  replaces the save at the next save). A save from a newer game, of another size, or broken, is not read: seed 1 (or
  the asked seed) starts fresh.
- No storage (private mode, a sandboxed frame): the game runs, nothing is kept. Every access is in try/catch.
- Changing the save shape: bump `SAVE_FORMAT`, add `UPGRADES[old]` in `src/sim/save.js`, and a test that loads an old save.
- Starting over or keeping several valleys waits on Q-006.
