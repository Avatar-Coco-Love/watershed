# Log: PR 85 (moved word for word from LOG.md)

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
