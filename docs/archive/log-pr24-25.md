# Log: PR 24 to 25 (moved word for word from LOG.md in PR 28)

## PR 24 · v0.2.24 · Build: a forest year in less time (2026-12-10)
- **What:** `yearForest` (`src/sim/forest.js`) lists the cells with trees or deadwood during its spread pass and runs
  age, death and rot only on those; the 4 neighbours are unrolled (rows and columns, not `i % size`) and a neighbour
  already at a sapling's cover is skipped before any call; each draw's shared start (seed, salt, year) is hashed once a
  year (`hashStart`/`hashMore` in `rng.js`, the same hash in two parts). No change for the player; no save change. D-220.
- **Proof the valley is the same:** the plain version stays word for word in `tests/forest-plain.cjs`.
  `tests/forest3.test.cjs` (+5) runs both side by side on a wooded valley (rock, a lake, old stands, deadwood, an open
  quarter): 96² for 150 years on seeds 1 to 4, a wooded 256² for 30 years, and with no water or height. Every cell's
  cover, age, deadwood, soil depth and height match bit for bit, and the tallies too. Shown to bite: one neighbour's
  draw direction swapped, or dead-only cells left off the list, and 3 checks fail at year 0.
- **Observed (`node tools/forest-time.cjs`, Node, unthrottled, 200 years, median a year):** wooded 256² 1.44–1.73 →
  1.00–1.01 ms; a wood on a sixth of the valley 0.56 → 0.28 ms; same valley checksum. (PR 18's 2.9 ms was in the
  Worker on another machine.) Steps tried and dropped: a closure for the neighbours (slower: 1.3 ms).
- **Bugs:** none.
- **Claude-led picks (change any with one line):** keep the plain version as a test reference and timing baseline
  (not deleted); the scratch list lives at module level in the Worker (not on the forest, so saves and messages are
  untouched); `stepForest` left as it is (its cost is per season and already skips empty cells).

## PR 25 · v0.2.25 · Design: the start view, dry years, fire (2026-12-10)
- **What:** no gameplay code. Played 0.2.24 with Playwright at 390×844 (touch, 2× pixels), valley No. 5: planted
  four woods, 10× to Year 21, looked at the map and the Forest, Soil and Water sheets. Specs: `terrain.md` § start view
  (Build 26, D-107), `systems/drought.md` (Build 27), `systems/fire.md` (Fire 1 and 2, Builds 28 and 29); order D-108.
  `QUESTIONS-SIM.md` neared 8 KB: new questions in `QUESTIONS-FIRE.md` (Q-023 dry years, Q-024 who starts fires,
  Q-025 how far they run). No owner answers or inbox notes since Design 15, so no question became a decision.
- **Observed:** no console errors. The map is a 367 px square in a ~390 × 665 px free space (~41% of the screen):
  the Debt line, now Build 26. Woods spread from 4 dabs to ~5% of the valley by Year 21 (cover > 0.3); the Forest
  sheet's three greens and deadwood hatching read. Dry-year rule alone (200 seeds × 500 years): 9.4% of years dry;
  seed 1's first dry year is Year 73 (noted in Q-023).
- **Bugs:** none.
- **Claude-led picks (change any with one line):** a tall phone opens at the fill zoom, at most 1.6×, centred
  (D-107); roadmap order (D-108); "Dry year" in ochre and "Fire" in ember on the plate; no drought sheet (the Soil
  sheet shows it); fire scars on the Forest sheet, not a new sheet; salts 304, 305 (dry), 901, 902 (fire); fires burn
  out at winter. Shared placeholders to build on: Q-023 (a), Q-024 (a), Q-025 (a).

