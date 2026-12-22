# Log: PR 108 (moved word for word from `LOG.md`, PR 110)

## PR 108 · v0.3.108 · Build: salmon "what's missing" notes (2026-12-21)
- **What:** `sim/salmon.js` `salmonNeed` (way, soon, shade or mud, as `systems/salmon-notes.md`) set as `forest.need`
  at each autumn run, sent in every Worker reply (`need`), taken by `ui/treework.js`; not saved (`SAVE_FORMAT` 13).
  New `ui/needs.js` (pure): the teller's rules and the four wordings; `ui/key.js` asks it each frame and tells the
  need in the key's plate for a season. New config: `SALMON_MISS_STREAMS` 40, `SALMON_NEED_GAP` 3,
  `SALMON_NEED_AGAIN` 10, `SALMON_NEED_FROM` 3.
- **Observed:** a need waits behind a hint, a first-time plate or a note (the red ring's note is set in the same reply
  before the need is taken, so it wins that autumn). The four words fit two lines at 320 px at all 5 key-test sizes.
- **Tests:** new `needs.test` (18: each need, the Worker and the main thread carry it, the 3 and 10-year rule, waits,
  Year 3, autumn and winter only, no note within 4 autumns of fish); `key.test` gains the four words' fit and an
  autumn in the browser that tells the need. Fails on 0.3.107 (no `salmonNeed`, no `ui/needs.js`).
- **Bugs:** none new.
- **Picks (Claude-led, change any with one line):** the wordings as specced; "no fish within 4 autumns" read from the
  run's own five numbers (all zero), which covers both before the first run and a run that died out; a waiting need
  may show in winter but never in spring or summer (it was named at autumn); the teller is per visit (a reload may
  tell it again). LOG PR 105 and CHANGELOG 0.3.84 to 0.3.86 archived word for word.
