# Log

One entry per PR, newest at the bottom. What changed, what was observed, bugs (B-xxx), and every Claude-led pick.
Audits move entries older than the last audit word for word to `archive/`. PR 1 to 3: `archive/log-pr1-3.md`; PR 4 to 5: `archive/log-pr4-5.md`; PR 6 to 8: `archive/log-pr6-8.md`; PR 9 to 10: `archive/log-pr9-10.md`; PR 11 to 12: `archive/log-pr11-12.md`; PR 13: `archive/log-pr13.md`; PR 14: `archive/log-pr14.md`; PR 15: `archive/log-pr15.md`; PR 16: `archive/log-pr16.md`; PR 17 to 18: `archive/log-pr17-18.md`; PR 19: `archive/log-pr19.md`; PR 20 to 21: `archive/log-pr20-21.md`; PR 22 to 23: `archive/log-pr22-23.md`; PR 24 to 25: `archive/log-pr24-25.md`; PR 26 to 28: `archive/log-pr26-28.md`; PR 29 to 30: `archive/log-pr29-30.md`; PR 31: `archive/log-pr31.md`; PR 32: `archive/log-pr32.md`; PR 33 to 34: `archive/log-pr33-34.md`; PR 35 to 36: `archive/log-pr35-36.md`; PR 37 to 38: `archive/log-pr37-38.md`; PR 39: `archive/log-pr39.md`; PR 40: `archive/log-pr40.md`; PR 41: `archive/log-pr41.md`; PR 42 to 43: `archive/log-pr42-43.md`; PR 44: `archive/log-pr44.md`; PR 45: `archive/log-pr45.md`; PR 46 to 47: `archive/log-pr46-47.md`; PR 48: `archive/log-pr48.md`; PR 49: `archive/log-pr49.md`; PR 50: `archive/log-pr50.md`; PR 51: `archive/log-pr51.md`; PR 52: `archive/log-pr52.md`; PR 53: `archive/log-pr53.md`; PR 54: `archive/log-pr54.md`; PR 55: `archive/log-pr55.md`; PR 56 to 58: `archive/log-pr56-58.md`; PR 59 to 60: `archive/log-pr59-60.md`; PR 61: `archive/log-pr61.md`; PR 62: `archive/log-pr62.md`; PR 63: `archive/log-pr63.md`; PR 64: `archive/log-pr64.md`; PR 65: `archive/log-pr65.md`; PR 66: `archive/log-pr66.md`; PR 67: `archive/log-pr67.md`; PR 68: `archive/log-pr68.md`; PR 69: `archive/log-pr69.md`.

## PR 70 · v0.3.70 · Audit: four sweeps of PRs 61 to 69; a reload keeps the flow, the red rings and fed banks (2026-12-14)
- **What:** the four sweeps inline (no subagent tool here, D-011). Fix B-018: the season-long flow (`fx`, `fy`) was
  never saved, so a reload started every river at no flow; the flow, the red rings and the fed banks are now saved
  (`SAVE_FORMAT` 11, upgrade 10 → 11 with none; flow as Uint16 of its signed square root, `FLOW_SAVE_MAX` 0.05), and a
  valley with no saved flow takes the plain mean of its steps since the load (D-246). Fix B-019: the main thread
  relined the fed banks and gravel every season though unchanged, and told the fed note again after a load.
- **Sweeps:** correctness: PRs 61 to 69 read (pinch, wetlands, meanders, beavers, salmon, saves 1 → 10): B-018 and
  B-019 above; a format-5 save from Audit 60's build, upgraded, runs 30 years clean. Perf (D-017, one run each, work /
  gap p95 ms): this build 10× 12.2 / 24.2, water sheet 13.6 / 26.8, fire front 14.4 / 32.2, pinch 7.1 / 18.8, Worker
  step 10.3 ms; Audit 60's merge the same hour 11.7 / 25.2, 12.0 / 29.0, 14.9 / 43.9, 9.3 / 68.2, 7.7 ms. Frames: no
  cost from PRs 61 to 69. The Worker's step: +11% mean, max 32 → 64 ms (Node, 256², seed 1, 40 years: the autumn's
  `fishRings`; meanders 5% of the step, salmon 2%). After the fix: autosave slice 20.7 → 28.4 ms, all at once 92 →
  143 (save 1.05 → 1.41 MB, No. 1 Year 20). Profile, 10 s at 10× (D-014): `drawImage` 1003 ms, `renderWater` 188,
  `worker.onmessage` 61. Touch (`npm run touch`): all clear at seven sizes, new and returning. Rings and fed dots at
  320×568 by screenshot (No. 1, Year 20, 509 dabs): both read, a ring at the bottom edge half shown but tappable.
  Docs: every `CONSTANT` named exists (`REACH`, `WASH_STEPS` in their modules); no dead code; no unused config.
- **Measured:** seed 1, 256², streamside planting, Year 24, reloaded 3 / 10 / 20 / 30 / 45 steps before autumn: that
  year's spawners 540 → 0 / 0 / 52 / 540 / 540, gravel 1474 → 0 / 0 / 9 / 346 / 797; with the flow saved: 540, gravel
  1420. In the browser (320×568) the save loaded with 0 rings and 0 fed banks; now 2 rings and 2199 fed at once.
- **Tests:** new `reload.test.cjs` (10: flow, rings and fed round trip; upgrade from 10; broken parts dropped; the
  Worker from a saved flow and from none; relines and the note); `water.test`'s save cap 400 → 750 KB. 9 of the 10
  fail on 0.3.69. 1107 tests in all.
- **Bugs:** B-018 (fixed, above). B-019 (fixed; no visible change: the tree queue holds ~150 blocks at 10× on a grown
  valley either way, logged under Debt).
- **Claude-led picks (change any with one line):** save the flow rather than settle it on load or keep it sparse
  (D-246); `FLOW_SAVE_MAX` 0.05; rings and fed saved as they are; the fed note not retold on a load; LOG PR 68 archived
  word for word; Debt: tree queue at 10×, the Worker's autumn step, the save's size; next up Build 71, Meanders 2.
- **Workflow review:** too much: nothing new; the scripted sweeps ran in minutes again. Too little: no test or tool
  reloads a valley mid-game and compares it with one that ran on (B-018 sat through 8 PRs of systems that read the
  flow). Change: `reload.test` checks the flow, rings and fed banks survive a save; no process change.

## PR 71 · v0.3.71 · Build: Meanders 2 (2026-12-14)
- **What:** `sim/meander.js` scours the river's outer-edge cell to `MEANDER_POOL` below the lowest bed across the
  river, onto the beach (soil first, rock at `ROCK_WEAR`), and cuts harder: `MEANDER_RATE` 0.05 → 1, `MEANDER_SHARE`
  0.5 → 1, `MEANDER_POOL` 0.002 → 0.004, new `MEANDER_SCOUR` 1 (D-247). `tools/meander-run.cjs` gains `--set`, a bend
  speed from Year 20, wetland in old channels and wood taken. Owner: the connected-ecosystem pillar is Confirmed in
  `VISION.md`, Design 75 and Scenarios (after Sound, with Reach, Hold and Keep goals) on the roadmap, mute moves to
  Sound 1 (D-126). ROADMAP PRs 66 to 69 and Later's first-scenario line archived word for word.
- **Observed:** Meanders 1 held because the soil wash refilled each cut (seed 1, 10 years: 1.08 back of 1.07 cut).
  Full run (`meanders.md` § Measured: Meanders 2): 0.4 to 3.7 cells in 25 years by Year 50, then settling to about 0
  after Year 100; moved cells 2.6 to 3.5 off by Year 300 (was 1.2 to 1.7); oxbows 0 to 5 (before 0 to 2); more marsh in
  old channels on 5 of 8 runs; novice lost 900 to 2200 cells of wood cover to bends in 300 years; soil kept to 3e-15;
  river cells 0.2 to 1.4 points fewer. Pass cost unchanged. The late slowing is logged under Debt.
- **Tests:** `meander.test` +2 (the outer edge scoured to a pool; what slumps in goes to the beach); the wood and rock
  checks compare banks alone (scour 0), the first check reads the bank alone. The 2 new ones fail on 0.3.70.
- **Bugs:** B-020 (fixed before merge): the first scour read its bed after the beach's deposit, so on rivers 2 cells
  wide it never acted; the ring test caught it. Early valley runs used it, so all numbers above are re-measured.
- **Claude-led picks (change any with one line):** scour over turning the wash off under rivers; the four numbers
  above (Proposed); changelog wording; LOG PR 69, CHANGELOG 0.2.60 to 0.2.61 and ROADMAP PRs 62 to 65 archived word
  for word; next up Build 72, Sound 1.
