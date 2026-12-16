# Log

One entry per PR, newest at the bottom. What changed, what was observed, bugs (B-xxx), and every Claude-led pick.
Audits move entries older than the last audit word for word to `archive/`. PR 1 to 3: `archive/log-pr1-3.md`; PR 4 to 5: `archive/log-pr4-5.md`; PR 6 to 8: `archive/log-pr6-8.md`; PR 9 to 10: `archive/log-pr9-10.md`; PR 11 to 12: `archive/log-pr11-12.md`; PR 13: `archive/log-pr13.md`; PR 14: `archive/log-pr14.md`; PR 15: `archive/log-pr15.md`; PR 16: `archive/log-pr16.md`; PR 17 to 18: `archive/log-pr17-18.md`; PR 19: `archive/log-pr19.md`; PR 20 to 21: `archive/log-pr20-21.md`; PR 22 to 23: `archive/log-pr22-23.md`; PR 24 to 25: `archive/log-pr24-25.md`; PR 26 to 28: `archive/log-pr26-28.md`; PR 29 to 30: `archive/log-pr29-30.md`; PR 31: `archive/log-pr31.md`; PR 32: `archive/log-pr32.md`; PR 33 to 34: `archive/log-pr33-34.md`; PR 35 to 36: `archive/log-pr35-36.md`; PR 37 to 38: `archive/log-pr37-38.md`; PR 39: `archive/log-pr39.md`; PR 40: `archive/log-pr40.md`; PR 41: `archive/log-pr41.md`; PR 42 to 43: `archive/log-pr42-43.md`; PR 44: `archive/log-pr44.md`; PR 45: `archive/log-pr45.md`; PR 46 to 47: `archive/log-pr46-47.md`; PR 48: `archive/log-pr48.md`; PR 49: `archive/log-pr49.md`; PR 50: `archive/log-pr50.md`; PR 51: `archive/log-pr51.md`; PR 52: `archive/log-pr52.md`; PR 53: `archive/log-pr53.md`; PR 54: `archive/log-pr54.md`; PR 55: `archive/log-pr55.md`; PR 56 to 58: `archive/log-pr56-58.md`; PR 59 to 60: `archive/log-pr59-60.md`; PR 61: `archive/log-pr61.md`; PR 62: `archive/log-pr62.md`; PR 63: `archive/log-pr63.md`; PR 64: `archive/log-pr64.md`; PR 65: `archive/log-pr65.md`; PR 66: `archive/log-pr66.md`; PR 67: `archive/log-pr67.md`; PR 68: `archive/log-pr68.md`; PR 69: `archive/log-pr69.md`; PR 70: `archive/log-pr70.md`; PR 71: `archive/log-pr71.md`; PR 72: `archive/log-pr72.md`; PR 73: `archive/log-pr73.md`; PR 74: `archive/log-pr74.md`; PR 75: `archive/log-pr75.md`; PR 76: `archive/log-pr76.md`; PR 77: `archive/log-pr77.md`; PR 78: `archive/log-pr78.md`; PR 79: `archive/log-pr79.md`; PR 80: `archive/log-pr80.md`; PR 81: `archive/log-pr81.md`; PR 82: `archive/log-pr82.md`; PR 83: `archive/log-pr83.md`; PR 84: `archive/log-pr84.md`; PR 85: `archive/log-pr85.md`; PR 86: `archive/log-pr86.md`.

## PR 87 · v0.3.87 · Build: Time-lapse 1 and the share picture (2026-12-15)
- **What:** new `sim/lapse.js` (`takeFrame`, `readFrame`, `frameDue`, `thinYears`, `stripYears`), `ui/lapse.js` (the
  store in `watershed.lapse` + one key a frame, the plate, the player, Share), `render/lapse.js` (a frame drawn, the
  1080 × 1350 picture); `config.js` § lapse; a Menu row **Time-lapse**; `tint` exported from `render/map.js`;
  `main.js` wires it (a shared `handsOff` for the menu and the plate). No `SAVE_FORMAT` change. LOG PR 84 archived.
- **Observed** (Playwright, seed 7 to Year 120): 390×844, 320×568 and 844×390 (frame beside the controls) all fit;
  rivers flagged per 4×4 block at full blue drowned the frame in fat blue veins, so their wash is light (0.32). The
  picture's strip labels hit the footer at first: the strip is 170 px. `takeFrame` 0.9 ms, the picture 25 ms (unthrottled).
  `npm run perf`: 10× work p95 9.3 ms, gap 22.5 ms (Audit 80: 11.4 / 23.1), no frame dropped by the lapse.
- **Tests:** new `lapse.test` +25 (bits, thinning, strip, store round-trip, a New valley clears, throwing storage,
  an older save gets Year 1 from the seed, Year 500 opens once and not after a reload, pause restored, Space/←/Esc,
  hidden and shown, controls ≥ 44 px inside 390×844, 320×568, 844×390, the picture 1080 × 1350 and not blank). 1323 in all.
- **Bugs:** none new.
- **Picks (change any with one line, D-267):** Claude-led: shade at the map's strength per block (÷4 of a cell's ×4);
  woods washes 0.2/0.38/0.55; river wash 0.32; a thinned store doubles its spacing (`every`); Year 500 opens when the
  clock crosses it this visit (a save already past it never pops up); in a frame (the Artifact) Share shows the
  picture to press and hold; the facts line "Woods 12% · Wetlands 3% · Salmon run 140" ("none yet"); the plate goes
  wide (frame left) when the screen is 1.2× wider than tall. No new questions; Next up Build 88 Time-lapse 2.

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

## PR 89 · v0.3.89 · Build: Time-lapse 3, the sheet switch (2026-12-16)
- **What:** Map / Forest / Water buttons under the lapse's year line (`index.html`, `style.css`); `render/lapse.js`
  `frameImage(bytes, sheet)` draws the frame's bits as each sheet draws them, the land paled by `OVERLAY_FADE` on Forest
  and Water; `ui/lapse.js` `setSheet` (keys F, W, M; F or W again goes back to the Map), kept for the visit, not stored;
  the share picture stays the Map. Opens the fifth run of 6 (D-269). LOG PR 86 and D-254/D-255 archived.
- **Observed** (Playwright, seed 11 to Year 150, 390×844): the Water sheet reads as a river map at a glance; a valley
  with no planted woods shows an almost blank Forest sheet (rock and water only), which is honest.
- **Tests:** new `lapse3.test` +13 (fails on 0.3.88: no buttons; its share check fails if the strip follows the sheet). 1355 in all.
- **Bugs:** none new.
- **Picks (change any with one line, D-270):** Claude-led: the switch under the year line as one row of three; the
  pressed one inked; Forest greens 0.6 / 0.8 / 0.92 (the Forest sheet's three greens), rock and water as that sheet's,
  wetland a soft green; Water: lakes 0.88, rivers deep blue 0.85, wetland the damp step; keys F, W, M; the frame
  under the plate's controls grows 56 px shorter on a tall phone to keep the row. Next up Audit 90.
