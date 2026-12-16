# Log: PR 88 (moved word for word from `LOG.md` in Audit 90)

## PR 88 · v0.3.88 · Build: Time-lapse 2, the years that mattered (2026-12-15)
- **What:** new `sim/lapsemarks.js` (`weatherMarks`, `bigFire`, `allMarks`, `frameAt`, `groupMarks`, `groupAt`,
  `spanEvents`, `stripMarked`); `ui/lapse.js` notes a big fire as each Winter begins, the first dam and the first run
  as they show, draws the ticks on a canvas in the scrub bar, a tap on a tick (or Shift+← →) jumps; the store's index
  is format 2 (`marks`, `seen`), a format-1 store reads with no marks. `LAPSE_FIRE_SHARE` 0.02. No `SAVE_FORMAT` change.
  Split (D-268): the Map / Forest / Water switch is PR 89. LOG PR 85 archived.
- **Observed** (Playwright, seed 11 to Year 300, 390×844): ~1 wet year in 8 and a dry spell every ~15 years make the
  bar busy but readable; ticks group into ~8 targets on a phone. The tick under the knob after a jump is hidden by it.
- **Tests:** new `lapse2.test` +19 (fails on 0.3.87: no `sim/lapsemarks.js`): ticks match `isWetYear`/`isDryYear`
  over 40 seeds, a fire over 2% marks and old scars do not, a tap jumps and says "Year 43 · fire", Shift+←, a
  format-1 store loads, hidden and shown, 320×568 and 844×390 targets ≥ 44 px apart. 1342 in all.
- **Bugs:** none new.
- **Picks (change any with one line, D-268):** Claude-led: marks kept as [year, kind] in the index, not a flag byte
  per frame (thinning keeps them); a tap jumps to the first frame at or after the mark (it shows what the mark did);
  a group says its most telling mark (fire, first dam, first run, dry spell, wet year); while scrubbing or playing
  the line names a fire, dam or run in the frame's span ("Year 50 · fire"), not the weather (most decades have a wet
  year); colours fire red, dam brown, run grey-silver (tall), dry ochre, wet blue (short); a dry spell marks its first
  year; Shift+← → for keys; a format-1 store notes what stands at its first look, so it is not news. Next up Build 89.
