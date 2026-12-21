# Log: PR 104 (moved word for word from `LOG.md`, PR 107)

## PR 104 · v0.3.104 · Build: a sheet's first time explains it (2026-12-21)
- **What:** the owner's playtest (D-284: arrows freaked a new player out; salmon unclear) set a new run: 104 this,
  105 Design, 106 sea arrows. The first time Water, Soil, Forest or Change shows, the key's plate says what it shows
  and how to get back to the map, 12 s or until the sheet changes, then the key (`ui/views.js`, `ui/key.js`,
  `systems/views.md`). Kept under `watershed.views`; Show the first hints again forgets it. The layout move (was
  104) goes after 106. ROADMAP lines 98 to 103 and LOG PR 101 archived word for word.
- **Observed** (Playwright, 390×844 touch, one screenshot): "Water view: arrows show which way the rivers run. Tap
  Water until it says Map." in two lines under the map, clear of the bar. At 320 px the first wording (108 letters)
  took 3 lines; cut to fit. No console error.
- **Tests:** new `views.test` (5 sizes; once per sheet, then the key; reload; 12 s; a hint waits; hints again; fails
  on 0.3.103: no `key.again`, no plate); `key.test` marks the plates seen. 1561 in all, green.
- **Bugs:** none new.
- **Picks (Claude-led, change any with one line, D-285):** the four lines and the way-back wording in `views.md`;
  12 s; marked seen when shown; the plate wins over a note, a hint wins over it; no dismiss button.
