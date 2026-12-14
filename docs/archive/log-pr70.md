# Log archive: PR 70

Moved word for word from `LOG.md` in Build 72.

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

