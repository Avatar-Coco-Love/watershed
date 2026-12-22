# Log: PR 110 (moved word for word from `LOG.md`, PR 112)

## PR 110 · v0.3.110 · Audit: four sweeps of PRs 101 to 109 (2026-12-22)
- **How:** no subagent tool in this run, so the four sweeps were done in turn; performance first, with nothing else
  running, from two git worktrees.
- **Correctness:** two bugs, both seen in the browser (seeds 1 and 3 at 10×, 12 years, a wood planted in Year 5).
  B-023: `forest.need` was never cleared, so each autumn's first frame told **last** autumn's salmon need before the
  new one came: on seed 3 "The river is ready" showed for 33 ms and then the salmon ran, and a need the player had
  just met could be told again (and counted as told). Fixed: spring clears it (`sim/water.js`). Read and found sound:
  16-bit ages and the format 12 to 14 upgrades, Today's valley, the sheets' first-time plates, the sea mask, the
  layout move, the main-thread fallback's land. The page hidden then shown: no console error.
- **Performance** (`npm run perf`, 4×, against Audit 100's merge 1845b26, 2 runs each, alternating): as Audit 100
  within run noise (numbers: ROADMAP Debt). Profile (10 s at 10×, 4×) top self time: `drawImage` 838 ms (Audit 100's
  build 949), `renderWater` 221 (231), garbage collector 124 (111).
- **Touch** (`npm run touch`): clean at all 7 sizes, every menu step. By measuring the plate: B-024, a note in the
  key's plate lasted one season, which is **1 second at 10×**: too short to read (measured 994 to 1018 ms). Fixed: it
  stays `NOTE_SECONDS` (5 s) at least; a newer note still takes its place at once. Measured after: 5.0 s.
- **Docs drift fixed:** `scenarios.md` still gave the scenario save as format 12 (now the next, 15); three comments
  put `layout()` in main.js (`ui/layout.js` since Build 107). Dead code: no unused export.
- **Tests:** `salmon.test` +1 (spring clears the need) and `key.test` +5 (a note outlives the season), both seen
  failing on 0.3.109; `land.test` +1 pins land 2's bytes. 1638 in all, green.
- **Bugs:** B-023, B-024, fixed. Known and left: a note told while a sheet's first-time plate shows can still be
  missed at 10× (Debt).
- **Picks (Claude-led, change any with one line):** `NOTE_SECONDS` 5; land 2's `FILL_*` numbers are fixed from now
  on, a new fill is land 3 (D-291); LOG PRs 107 and 108 and Audit 100's perf line archived word for word; Next up
  Build 111, the goals' machinery, with no goal, name or story in it.
- **Workflow review:** too much: nothing new. Too little: Build 108's test set `forest.need` by hand, so nobody saw
  a need live through a year; and no test looked at 10×, the speed the owner plays. A note or plate is now checked by
  its seconds, not only its seasons. No change to the workflow.
