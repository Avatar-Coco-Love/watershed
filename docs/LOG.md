# Log

One entry per PR, newest at the bottom. What changed, what was observed, bugs (B-xxx), and every Claude-led pick.
Audits move entries older than the last audit word for word to `archive/`. PR 1 to 3: `archive/log-pr1-3.md`; PR 4 to 5: `archive/log-pr4-5.md`; PR 6 to 8: `archive/log-pr6-8.md`; PR 9 to 10: `archive/log-pr9-10.md`; PR 11 to 12: `archive/log-pr11-12.md`; PR 13: `archive/log-pr13.md`; PR 14: `archive/log-pr14.md`; PR 15: `archive/log-pr15.md`; PR 16: `archive/log-pr16.md`; PR 17 to 18: `archive/log-pr17-18.md`; PR 19: `archive/log-pr19.md`; PR 20 to 21: `archive/log-pr20-21.md`; PR 22 to 23: `archive/log-pr22-23.md`; PR 24 to 25: `archive/log-pr24-25.md`; PR 26 to 28: `archive/log-pr26-28.md`; PR 29 to 30: `archive/log-pr29-30.md`; PR 31: `archive/log-pr31.md`; PR 32: `archive/log-pr32.md`; PR 33 to 34: `archive/log-pr33-34.md`; PR 35 to 36: `archive/log-pr35-36.md`; PR 37 to 38: `archive/log-pr37-38.md`; PR 39: `archive/log-pr39.md`; PR 40: `archive/log-pr40.md`; PR 41: `archive/log-pr41.md`; PR 42 to 43: `archive/log-pr42-43.md`; PR 44: `archive/log-pr44.md`; PR 45: `archive/log-pr45.md`; PR 46 to 47: `archive/log-pr46-47.md`; PR 48: `archive/log-pr48.md`; PR 49: `archive/log-pr49.md`; PR 50: `archive/log-pr50.md`; PR 51: `archive/log-pr51.md`; PR 52: `archive/log-pr52.md`; PR 53: `archive/log-pr53.md`; PR 54: `archive/log-pr54.md`; PR 55: `archive/log-pr55.md`; PR 56 to 58: `archive/log-pr56-58.md`; PR 59 to 60: `archive/log-pr59-60.md`; PR 61: `archive/log-pr61.md`; PR 62: `archive/log-pr62.md`; PR 63: `archive/log-pr63.md`; PR 64: `archive/log-pr64.md`; PR 65: `archive/log-pr65.md`; PR 66: `archive/log-pr66.md`; PR 67: `archive/log-pr67.md`; PR 68: `archive/log-pr68.md`; PR 69: `archive/log-pr69.md`; PR 70: `archive/log-pr70.md`; PR 71: `archive/log-pr71.md`; PR 72: `archive/log-pr72.md`; PR 73: `archive/log-pr73.md`; PR 74: `archive/log-pr74.md`; PR 75: `archive/log-pr75.md`; PR 76: `archive/log-pr76.md`; PR 77: `archive/log-pr77.md`; PR 78: `archive/log-pr78.md`; PR 79: `archive/log-pr79.md`; PR 80: `archive/log-pr80.md`; PR 81: `archive/log-pr81.md`; PR 82: `archive/log-pr82.md`.

## PR 83 · v0.3.83 · Build: the two bend switches retried on the scoured beds (2026-12-15)
- **What:** `tools/meander-run.cjs` (256², seeds 1 to 4, 300 years, novice and idle) as built, with `MEANDER_BEACH` 1,
  and with both switches on; both stay off (D-261). No game change; config and test labels name D-261. The owner's
  fourth run of 6 (D-259) and Q-044 answered (a) (D-260) recorded; Q-044 moved word for word to
  `archive/QUESTIONS-ANSWERED.md`. Moved word for word: ROADMAP's PRs 78 to 82 and the Debt bends line
  (`archive/roadmap-done.md`), meanders.md § why bends settle (`archive/meanders-design45.md`), LOG PR 81.
- **Measured** (`meanders.md` § Build 83): bend speed Years 100 to 300 mean 0.40 as built (3 of 8 at 0.5+), 0.26
  with the beach (1 of 8), 0.30 with both (3 of 8; rivers up to 0.8 points narrower, fewer gravel cells). D-249
  asked 6 of 8. Soil kept in every run. Beds a little lower with the beach, but bends no faster.
- **Tests:** no new test (no behaviour change); 1276 tests in all, green.
- **Bugs:** none new.
- **Picks (change any with one line):** Claude-led: both switches stay in the code, off, with no further retry
  planned; the bends' shortfall moves from Debt to Later as a Design question; Next up Build 84 Snowmelt 2.

## PR 84 · v0.3.84 · Build: Snowmelt 2, woods shade the snow (2026-12-15)
- **What:** `goneBy(h, cover)` and `meltSnow(..., cover)` in `sim/snow.js`; `advanceWater` passes `forest.cover`.
  A cell's gone-by step moves `SNOW_SHADE` (0.6) × cover of the way on to spring's end, never past it (D-262, Q-044 a,
  D-260). Nothing else changes: no new save field, the Worker already holds the forest. `tools/snow-run.cjs --wood c`
  stands a wood over the heights and reports snow lying at mid-spring. Spec `systems/snowmelt.md` updated; new
  `decisions/snow.md`. LOG PR 82 and CHANGELOG 0.3.72 to 0.3.74 archived word for word.
- **Measured** (`snow-run.cjs --wood 1`, 128², seeds 1 to 4, 30 years, against 0.3.83 with the same wood): snow at
  mid-spring 24 → 42%, 29 → 37%, 6 → 24%, 6 → 19% of the valley; headwater spring −3 to −4%, summer +0.2 to +1.5%; the
  mouth within 2%. `SNOW_SHADE` 0.3 gave +4 to +9 points, 1 only +1 to +3 over 0.6. Screenshot at 390×844, seed 1,
  a closed wood on the west heights, mid-spring Year 5: the wooded slopes still white, the open heights east bare
  but for the peaks.
- **Tests:** new `snowshade.test` +11 (later under a closed wood, more cover later still, never past spring, no cover
  as before, the wood's snow lies when the open ground is bare, all gone by summer, kept exactly, the same snowfall,
  far more lying at mid-spring under woods). They fail on 0.3.83. 1287 tests in all.
- **Bugs:** none new.
- **Picks (change any with one line):** Shared, taken as recommended (D-259): `SNOW_SHADE` 0.6. Claude-led: shade
  scales with cover (no closed-wood threshold); cover read each step (a spring fire lets the snow go); woods do not
  change snowfall; no drawing change; no new questions; Next up Design 85.

## PR 85 · v0.3.85 · Design: specs for Snowmelt 3, Time-lapse 1 and 2 (2026-12-15)
- **What:** no game code. Specs: `systems/snowmelt.md` § Snowmelt 3 (PR 86, D-263), new `systems/timelapse.md`
  (PR 87 Time-lapse 1 and the share picture, D-264; PR 88 Time-lapse 2, D-265), new `decisions/lapse.md`; Q-045
  queued (owner: a line of story on the share picture). ROADMAP's Build 83 and Snowmelt 2 lines moved word for word to
  `archive/roadmap-done.md` (Snowmelt 2's box was left unticked by PR 84).
- **Observed** (Playwright, 390×844, seed 3, 10×): Winter of Year 7 shows the stippled snow on the east heights and
  the high north-west; lakes and streams read well. A mock of a time-lapse frame drawn from the live layers at 64²
  and 128² (scaled to 360 px): 64² is soft but reads as the valley (lakes, the main valley, the white heights); 128² is
  sharper at four times the storage. 64² picked; a first mock with the map's own shade at 64² was far too dark (the
  shade is tuned per 256² cell): the spec scales it.
- **Tests:** no new test (no code); 1287 tests in all, green.
- **Bugs:** none new.
- **Picks (change any with one line):** Shared, taken as recommended (D-259): Snowmelt 3 as a wet spring pulling the
  thaw forward, `SNOW_RAIN_EARLY` 0.3 (range 0.2 to 0.5, with a 5-point open-water guard); frames noted as you play;
  the lapse opens once at Year 500 and play goes on. Claude-led: 64² frames each 10 years, up to 60, one storage key
  each; 5 frames a second with cross-fades, no contours in frames; a 1080 × 1350 share picture (now at full detail, a
  strip of five years, facts footer); the wording; PR 88 = Time-lapse 2 (fallback: How to play following a turned
  phone). Next up Build 86.
