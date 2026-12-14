# Log archive: PR 71

Moved word for word from `LOG.md` in Build 73.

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
