# Log PR 79 (moved word for word from `LOG.md` in Build 81)

## PR 79 · v0.3.79 · Build: Links 2, floods scour the beds (2026-12-15)
- **What:** new `sim/scour.js` scourBeds, called in advanceWater beside the silt at each wash of a wet year (with
  `erode`): every river cell gives up a share of its bed soil (never rock), about `SCOUR_RATE` a wet year; it follows
  the flow (the most-flowing of the three cells ahead) to the first slow cell or out at the mouth (D-255). Save shape
  unchanged. `meander-run.cjs` reports the soil scoured and the share out at the mouth. `links.md`: loop B closed.
  LOG PR 76 archived word for word.
- **Measured** (`meander-run.cjs`, 256², seeds 1 to 4, 300 years, novice and idle; 0.3.78 → 0.3.79): bed soil
  0.025–0.038 → 0.007–0.016; novice gravel cells 1616–2298 → 2450–3248; bend speed Years 100 to 300 mean 0.07 → 0.31
  cells in 25 years (0.5+ on 1 → 2 of 8; by Year 200 0.59 → 0.47); river cells 7.3–10.6% → 5.6–8.0%, open water
  about the same. Probe: at `SCOUR_FLOW` 6 (the spec) no cell is fast enough in 63 years (seed 1); straight down the
  heading put 40% of the soil on banks (12% with three-ahead). Cost: ~2.8 ms a call at 256², 4 calls a wet year.
- **Tests:** `scour.test` +16 (moves down a fast river; out at the mouth; kept exactly; rock untouched; banks kept;
  settles at a slack pool; nothing past it; diagonal river stays in its channel; ordinary year, slow stream, bare rock
  do nothing; closed edge and a loop keep soil; a real wet year scours; any batching alike; config). They fail on
  0.3.78 (no `sim/scour.js`). 1234 tests in all.
- **Bugs:** none new.
- **Picks (change any with one line):** Shared, taken as recommended (D-251): `SCOUR_FLOW` 1, `SCOUR_RATE` 0.5.
  Claude-led: the three-ahead path; settle at the first slow cell, not cell by cell; scour only with `erode`; narrower
  rivers left as they come; Debt line rewritten (retry D-250's switches); Next up Audit 80.

