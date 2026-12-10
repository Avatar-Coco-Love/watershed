# Log

One entry per PR, newest at the bottom. What changed, what was observed, bugs (B-xxx), and every Claude-led pick.
Audits move entries older than the last audit word for word to `archive/`. PR 1 to 3: `archive/log-pr1-3.md`; PR 4 to 5: `archive/log-pr4-5.md`; PR 6 to 8: `archive/log-pr6-8.md`; PR 9 to 10: `archive/log-pr9-10.md`; PR 11 to 12: `archive/log-pr11-12.md`; PR 13: `archive/log-pr13.md`; PR 14: `archive/log-pr14.md`; PR 15: `archive/log-pr15.md`; PR 16: `archive/log-pr16.md`; PR 17 to 18: `archive/log-pr17-18.md`; PR 19: `archive/log-pr19.md`; PR 20 to 21: `archive/log-pr20-21.md`; PR 22 to 23: `archive/log-pr22-23.md`; PR 24 to 25: `archive/log-pr24-25.md`; PR 26 to 28: `archive/log-pr26-28.md`.

## PR 29 · v0.2.29 · Build: seasons on the map queued (record only) (2026-12-10)
- **What:** no code but `VERSION`. The owner asked whether to slow time, since little seems to happen as years pass.
  Every rate is set per year, so a slower clock would mean less change a minute; offered four options, the owner
  chose to show each year on the map (D-109). Roadmap: Audit 30, Fire 2 moves to Build 31, seasons on the map Build 32.
- **Observed:** nothing played. **Bugs:** none. **Claude-led picks:** Fire 2 after Audit 30 (rotation), seasons
  after Fire 2 (Fire 2 was already specced and next).

## PR 30 · v0.2.30 · Audit: four sweeps; the autosave no longer stalls a frame (2026-12-10)
- **What:** the four sweeps run inline (D-011; code 2,459 lines). Fixes: B-007 and B-008 below (D-222: `saveSteps`
  in `sim/save.js`, a slice a frame in `main.js`; `marksOf`, a plain loop, in `main.js`). `npm run perf` gains an "autosave" line, and its fire step now keeps
  the list of burning cells as the game does. Docs: drift fixed in `INDEX.md` (fire is built), `save.md` (format 5,
  scars, the sliced autosave), `ROADMAP.md` (Later line); drawing decisions moved word for word to
  `decisions/drawing.md` (tech.md neared its cap). LOG PR 26 to 28 archived. Tests: save +2 (both fail on 0.2.29).
- **Sweeps:** correctness: fire, weather, save, forest, Worker and menu paths read sound; one rare gap logged (Debt:
  a fire reply during a stroke leaves trees on its scar until the season's trees arrive). Perf (4×, 2× pixels, this
  container, slower than Audit 20's: idle 59.7 fps, pinch 32.9 vs 44.4): every save took 75–85 ms of one frame;
  now the largest slice 10–12 ms. A 300-cell fire step is 0.04 ms warm in Node (256²): the 0.5 ms was the perf tool
  rebuilding the burning list each run (Debt closed). "10× with a fire front" p95 30.6 ms: the profile is mostly
  `drawImage` (block blits), logged as Debt. Profile, 10 s at 10× (D-014), top three by self time: `drawImage`
  1158 ms, `renderWater` 154, contour `trace` 114 (before the fix `grownTrees` was second, 183). Touch: every button ≥ 44 px, no overlaps, nothing off screen with the
  plate at its widest ("Dry year · Fire") at 390×844, 375×667, 320×568, 568×320, 844×390, 1280×800; no console
  errors. Dead code: `fireCounts` (sim/fire.js) is used nowhere; kept for Fire 2's balance tool (next PR).
- **Bugs:** B-007 the autosave (every 5 s while the clock runs) and the save after a stroke or a button encoded the
  whole valley in one frame: ~80 ms on a 4× throttled phone, a visible hitch. Now 13 slices over 13 frames.
  B-008 each season's trees (once a second at 10×) built their mark steps with `Uint8Array.from(cover, fn)`: ~23 ms
  at 4×; a plain loop takes 0.9 ms, the same values.
- **Claude-led picks (change any with one line):** slices over a Worker save (D-222); the save made from a copy taken
  at its first slice; a sync save (hide, menu) drops a sliced one under way; the write gets a slice of its own.
- **Workflow review:** too much: perf windows of 3 s, which miss work that comes every 5 s (the autosave hid there
  since PR 4). Too little: profiling a whole 10× run once per audit. Change: D-014 (an Audit profiles 10 s at 10×
  and names the top three functions by self time).

## PR 31 · v0.2.31 · Build: Fire 2, what a burn leaves (2026-12-10)
- **What:** `fire.md` § what a burn leaves. Forest sheet: scars hatched in charcoal (every third anti-diagonal), dark
  under 10 years, faint to 50 (`render/forest.js` `scarHatch`). Regrowth: in `yearForest`'s spread, a scar under
  `FIRE_RESEED_YEARS` (20) takes seed at `FIRE_RESEED` (2) × the chance; the plain reference got the same rule and its
  test valley scars, so forest3 still checks bit for bit (and fails on 0.2.30's fast year). New `tools/fire-run.cjs`
  (bots in threads; uses `fireCounts`, Debt closed). Tests: `fire2.test.cjs` +6 (all three reseed/hatch checks fail on 0.2.30).
- **Observed:** balance runs (numbers in `fire.md` § measured): a century burns 1–12% of the woods, fewer than Q-025 (a)'s
  quarter to half, but grown, joined-up woods give fires of ~1,000–1,700 cells, more than its few hundred. Not retuned
  (Shared): queued under Q-025 with a suggested pair (more strikes, less spread). Screenshot 390×844: both hatches read
  over the greens at the opening zoom.
- **Bugs:** none. **Claude-led picks (change any with one line):** hatch colour charcoal `[36,32,30]` at 0.8 / 0.35,
  anti-diagonal so it crosses deadwood's hatch; scars drawn over deadwood, under fire and water; `FIRE_SCAR_FAINT` 50;
  a cell still burning gets no extra seed; bots: novice = 5 random 1-s holds (radius 16) each spring of years 1–30,
  idle = one wood across the middle in Year 1 (a treeless valley never burns); soil loss measured 2 years after.

## PR 32 · v0.2.32 · Build: seasons on the map 1, autumn woods and winter frost (2026-12-10)
- **What:** spec `systems/seasons.md`; `render/seasons.js` (when each look shows, from the water's step count);
  `renderWater` paints a cached season wash under the water: amber and rust under woods in autumn, frost on dry land
  (thicker up high, thinner under woods), still lakes toward ice in winter (D-223). Tests: `seasons` +12 (the sheet
  checks fail on 0.2.31's `renderWater`).
- **Observed:** screenshots at 390×844, seed 14, a planted wood, Year 21: autumn reads as warm woods, winter as pale
  hills and grey-blue lakes with dark rivers. Spring high water measured too small to read (~10–20% more open water
  than summer): slice 2. `renderWater` at 4×, 256², over a year: p95 ~4 → ~5 ms (built every repaint it was ~8 ms;
  cached, D-223). `npm run perf` in this container was noisy run to run (unchanged scenarios moved 3–6 ms).
- **Bugs:** none. **Claude-led picks:** the timing ramps (`AUTUMN_SHOW`, `FROST_SHOW`), the tints (amber, rust,
  frost white, ice), `AUTUMN_ALPHA` 0.6, frost 0.12 low to 0.55 high, 60% kept off by a closed canopy, `ICE_MIX` 0.6,
  tree marks staying ink, the map sheet only, slice 2 = spring high water.

## PR 33 · v0.2.33 · Build: seasons on the map 2, spring greens the damp ground (2026-12-10)
- **What:** in spring, dry land the water has left damp takes a fresh green on the map sheet, stronger where wetter
  (`render/water.js`, `SPRING_*` in `config.js`, `seasonLook` gains `spring`; D-224, `systems/seasons.md`). Tests:
  seasons +4 (the file throws on 0.2.32).
- **Observed:** damp ground (seeds 1, 3, 7, Year 7, 256²): 15–16% of the valley in late spring, 10–12% in autumn,
  29–37% in a wet spring; open water only 4.6–6% across the year. Screenshot at 390×844, seed 3, spring Year 6: green
  rims the lakes and lines the streams; summer the same view without it. `renderWater` 0.80 → 0.98 ms median
  unthrottled. `npm run perf` (noisy here): 10× 10.8 ms work p95, water sheet 14.5, fire 39.9: over budget as in PR 32.
- **Bugs:** none. **Claude-led picks:** the look (green on damp ground, not wider rivers or a high-water line);
  `SPRING_SHOW` [0.1, 0.4, 0.85, 1.25]; `SPRING_LOW` 0.3, `SPRING_HIGH` 0.72; the green (136, 190, 48); the green wins
  over the last of the frost; next up Build 34, 10× back within budget (Debt).
