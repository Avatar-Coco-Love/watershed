# Log

One entry per PR, newest at the bottom. What changed, what was observed, bugs (B-xxx), and every Claude-led pick.
Audits move entries older than the last audit word for word to `archive/`. PR 1 to 3: `archive/log-pr1-3.md`; PR 4 to 5: `archive/log-pr4-5.md`; PR 6 to 8: `archive/log-pr6-8.md`; PR 9 to 10: `archive/log-pr9-10.md`; PR 11 to 12: `archive/log-pr11-12.md`; PR 13: `archive/log-pr13.md`; PR 14: `archive/log-pr14.md`; PR 15: `archive/log-pr15.md`; PR 16: `archive/log-pr16.md`; PR 17 to 18: `archive/log-pr17-18.md`; PR 19: `archive/log-pr19.md`; PR 20 to 21: `archive/log-pr20-21.md`; PR 22 to 23: `archive/log-pr22-23.md`; PR 24 to 25: `archive/log-pr24-25.md`; PR 26 to 28: `archive/log-pr26-28.md`; PR 29 to 30: `archive/log-pr29-30.md`; PR 31: `archive/log-pr31.md`; PR 32: `archive/log-pr32.md`; PR 33 to 34: `archive/log-pr33-34.md`; PR 35 to 36: `archive/log-pr35-36.md`; PR 37 to 38: `archive/log-pr37-38.md`; PR 39: `archive/log-pr39.md`; PR 40: `archive/log-pr40.md`; PR 41: `archive/log-pr41.md`; PR 42 to 43: `archive/log-pr42-43.md`; PR 44: `archive/log-pr44.md`; PR 45: `archive/log-pr45.md`; PR 46 to 47: `archive/log-pr46-47.md`; PR 48: `archive/log-pr48.md`; PR 49: `archive/log-pr49.md`; PR 50: `archive/log-pr50.md`; PR 51: `archive/log-pr51.md`; PR 52: `archive/log-pr52.md`; PR 53: `archive/log-pr53.md`; PR 54: `archive/log-pr54.md`; PR 55: `archive/log-pr55.md`; PR 56 to 58: `archive/log-pr56-58.md`; PR 59 to 60: `archive/log-pr59-60.md`; PR 61: `archive/log-pr61.md`; PR 62: `archive/log-pr62.md`; PR 63: `archive/log-pr63.md`; PR 64: `archive/log-pr64.md`; PR 65: `archive/log-pr65.md`; PR 66: `archive/log-pr66.md`; PR 67: `archive/log-pr67.md`; PR 68: `archive/log-pr68.md`; PR 69: `archive/log-pr69.md`; PR 70: `archive/log-pr70.md`; PR 71: `archive/log-pr71.md`; PR 72: `archive/log-pr72.md`; PR 73: `archive/log-pr73.md`; PR 74: `archive/log-pr74.md`; PR 75: `archive/log-pr75.md`; PR 76: `archive/log-pr76.md`; PR 77: `archive/log-pr77.md`; PR 78: `archive/log-pr78.md`; PR 79: `archive/log-pr79.md`; PR 80: `archive/log-pr80.md`; PR 81: `archive/log-pr81.md`; PR 82: `archive/log-pr82.md`; PR 83: `archive/log-pr83.md`; PR 84: `archive/log-pr84.md`; PR 85: `archive/log-pr85.md`; PR 86: `archive/log-pr86.md`; PR 87: `archive/log-pr87.md`; PR 88: `archive/log-pr88.md`; PR 89: `archive/log-pr89.md`; PR 90: `archive/log-pr90.md`; PR 91: `archive/log-pr91.md`; PR 92: `archive/log-pr92.md`; PR 93: `archive/log-pr93.md`; PR 94: `archive/log-pr94.md`; PR 95: `archive/log-pr95.md`; PR 96: `archive/log-pr96.md`; PR 97: `archive/log-pr97.md`; PR 98: `archive/log-pr98.md`; PR 99: `archive/log-pr99.md`; PR 100: `archive/log-pr100.md`; PR 101: `archive/log-pr101.md`; PR 102: `archive/log-pr102.md`; PR 103: `archive/log-pr103.md`; PR 104: `archive/log-pr104.md`; PR 105: `archive/log-pr105.md`; PR 106: `archive/log-pr106.md`; PR 107: `archive/log-pr107.md`; PR 108: `archive/log-pr108.md`.

## PR 109 · v0.3.109 · Build: sea-reaching start valleys (2026-12-21)
- **What:** `sim/terrain.js` § fill (`systems/sea.md`, D-289, D-290): `makeTerrain(seed, size, land)`; land 2 (new
  `C.LAND`) floods from the mouth and fills the lakes on the head's way out and on the way of the one lake most land
  drains to. Land 1 is byte for byte 0.3.108's. The save keeps `land` (`SAVE_FORMAT` 14; 13 → 14 is land 1); the
  Worker's 'init' carries it to 'base'. New config: `LAND` 2, `FILL_DROP` 5e-4, `FILL_HEAD_ROWS` 8, `FILL_HEAD_REACH`
  0.047, `FILL_LAKES` 1, `FILL_LAKE_ROWS` 0.6. `tools/sea-run.cjs` gains `--shapes land`. LOG PR 106 archived.
- **Observed** (`sea-run`, 32 seeds): the second pass alone gave nothing (14 of 32 at Year 10, idle); `FILL_DROP`
  5e-4 gave **24 of 32** (the aim), 1e-3 31. Built, novice 60 years: sea 24 / 23 / 21 at Years 10 / 30 / 60 (today
  2 / 3 / 5), first run median Year 7 (11), run at Year 60 median 13,428 (6,072). 12% of the map raised, mean 0.10,
  most 0.41. Making land 2 ~55 ms in Node, once per New valley. The sweep test's shore retrace took ~1 s longer
  (5.5 s, headless): its wait raised 5 → 10 s. Screenshot, seed 5 Year 10 at 390×844: the filled floor reads as
  one long marshy water down the valley to the mouth, no gorges; no console error.
- **Tests:** new `land.test` (land 1's hash; land 2 only raises lake cells; the head's way has no lake; save, upgrade,
  Worker; a format-13 valley's Change sheet blank at Year 1 and a New valley land 2, in the browser; B-022). Fails on
  0.3.108 (no land) and with the upgrade set to land 2 (Change sheet off by 0.39). `change.test`'s old save is land 1.
- **Bugs:** B-022, a bend's scour (`sim/meander.js`) cut beds below height 0 near the floor (soil above the land
  after); land 2's soil test found it, land 1 seeds 16, 26, 27, 29, 33, 38 too. Fixed: never below 0.
- **Picks (Claude-led, change any with one line):** `FILL_DROP` 5e-4 (Shared, Proposed, Q-049); one extra lake; the
  head as the tool's; a bad `land` reads as 1; lakes found 4-way; Next up Audit 110.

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
