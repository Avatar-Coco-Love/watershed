# Log: PR 109 (moved word for word from `LOG.md`, PR 111)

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
