# Log: PR 87 (moved word for word from `LOG.md` in Audit 90)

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
