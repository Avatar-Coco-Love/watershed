# Log

One entry per PR, newest at the bottom. What changed, what was observed, bugs (B-xxx), and every Claude-led pick.
Audits move entries older than the last audit word for word to `archive/`. PR 1 to 3: `archive/log-pr1-3.md`; PR 4 to 5: `archive/log-pr4-5.md`; PR 6 to 8: `archive/log-pr6-8.md`; PR 9 to 10: `archive/log-pr9-10.md`; PR 11 to 12: `archive/log-pr11-12.md`; PR 13: `archive/log-pr13.md`; PR 14: `archive/log-pr14.md`; PR 15: `archive/log-pr15.md`; PR 16: `archive/log-pr16.md`; PR 17 to 18: `archive/log-pr17-18.md`; PR 19: `archive/log-pr19.md`; PR 20 to 21: `archive/log-pr20-21.md`; PR 22 to 23: `archive/log-pr22-23.md`; PR 24 to 25: `archive/log-pr24-25.md`; PR 26 to 28: `archive/log-pr26-28.md`; PR 29 to 30: `archive/log-pr29-30.md`; PR 31: `archive/log-pr31.md`; PR 32: `archive/log-pr32.md`; PR 33 to 34: `archive/log-pr33-34.md`; PR 35 to 36: `archive/log-pr35-36.md`; PR 37 to 38: `archive/log-pr37-38.md`; PR 39: `archive/log-pr39.md`; PR 40: `archive/log-pr40.md`; PR 41: `archive/log-pr41.md`; PR 42 to 43: `archive/log-pr42-43.md`; PR 44: `archive/log-pr44.md`; PR 45: `archive/log-pr45.md`; PR 46 to 47: `archive/log-pr46-47.md`; PR 48: `archive/log-pr48.md`; PR 49: `archive/log-pr49.md`; PR 50: `archive/log-pr50.md`; PR 51: `archive/log-pr51.md`; PR 52: `archive/log-pr52.md`; PR 53: `archive/log-pr53.md`; PR 54: `archive/log-pr54.md`; PR 55: `archive/log-pr55.md`; PR 56 to 58: `archive/log-pr56-58.md`; PR 59 to 60: `archive/log-pr59-60.md`; PR 61: `archive/log-pr61.md`; PR 62: `archive/log-pr62.md`; PR 63: `archive/log-pr63.md`; PR 64: `archive/log-pr64.md`; PR 65: `archive/log-pr65.md`; PR 66: `archive/log-pr66.md`; PR 67: `archive/log-pr67.md`; PR 68: `archive/log-pr68.md`; PR 69: `archive/log-pr69.md`; PR 70: `archive/log-pr70.md`; PR 71: `archive/log-pr71.md`; PR 72: `archive/log-pr72.md`; PR 73: `archive/log-pr73.md`; PR 74: `archive/log-pr74.md`; PR 75: `archive/log-pr75.md`; PR 76: `archive/log-pr76.md`; PR 77: `archive/log-pr77.md`; PR 78: `archive/log-pr78.md`; PR 79: `archive/log-pr79.md`; PR 80: `archive/log-pr80.md`; PR 81: `archive/log-pr81.md`; PR 82: `archive/log-pr82.md`; PR 83: `archive/log-pr83.md`; PR 84: `archive/log-pr84.md`; PR 85: `archive/log-pr85.md`; PR 86: `archive/log-pr86.md`; PR 87: `archive/log-pr87.md`; PR 88: `archive/log-pr88.md`; PR 89: `archive/log-pr89.md`; PR 90: `archive/log-pr90.md`; PR 91: `archive/log-pr91.md`; PR 92: `archive/log-pr92.md`; PR 93: `archive/log-pr93.md`; PR 94: `archive/log-pr94.md`; PR 95: `archive/log-pr95.md`; PR 96: `archive/log-pr96.md`; PR 97: `archive/log-pr97.md`; PR 98: `archive/log-pr98.md`; PR 99: `archive/log-pr99.md`; PR 100: `archive/log-pr100.md`; PR 101: `archive/log-pr101.md`; PR 102: `archive/log-pr102.md`; PR 103: `archive/log-pr103.md`.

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

## PR 105 · v0.3.105 · Design: the sea arrows, salmon notes and sea-reaching valleys, measured (2026-12-21)
- **What:** no gameplay change. New `tools/sea-run.cjs` (reach of the salmon way, the arrows' cost, the need a
  salmon note would name, seven ways to reshape the start land). Specs: `systems/views.md` § the sea arrows (Build
  106), `systems/salmon-notes.md` (108), `systems/sea.md` (109, Q-048). ROADMAP order 106 to 109; LOG PR 102 archived.
- **Observed:** a river runs from the upper valley to the sea on 3 of 64 seeds at Year 10, 7 at Year 30; still the
  novice bot gets a run on 32 of 32 (median Year 11) by the bottom edge. Filling the lakes on the valley's way did
  best (16 of 32 at Year 10); channels fail (the land's floor is clamped at 0 on 42 of 64 seeds; a head gathers
  little water). The way with no leap costs 0.02 to 0.36 ms at 256²; a walk down the flow costs more and disagrees.
  Mock-up at 390×844 (scratch, over 0.3.104): No. 1 Year 10, 27 of 82 arrows strong, one line to the mouth.
- **Tests:** none new (Design); 1561 in all, green.
- **Bugs:** none new. Note: the main thread's water has no `size` (a scratch call of `salmonWay` on it found
  nothing); the spec says to pass it.
- **Picks (Claude-led, change any with one line, D-286, D-287, D-288):** the arrows' ink and halo widths and the
  key and plate words; the four need wordings, from Year 3, at most every 3 years, the same after 10; 40 stream
  cells for "way"; the build order 106 to 109; Q-048's options and its recommendation (fill).

## PR 106 · v0.3.106 · Build: the sea arrows (2026-12-21)
- **What:** on the Water sheet, arrows on water that reaches the mouth are strong, the rest faded
  (`systems/views.md` § the sea arrows, D-286). New `seaWay` (`sim/salmon.js`: the salmon way, no leap, no invite);
  `makeSea` in `ui/sheets.js` keeps the mask per swept water (`wt.steps`); `findArrows(..., sea)` marks `sea`;
  `drawArrows` strokes faded then strong; the sweep keeps the forest it painted with. Key and plate say "dark
  arrows: to the sea". main.js untouched. LOG PR 103 archived word for word.
- **Observed** (Playwright, 390×844 touch, seed 1 Year 31, one screenshot): 31 of 93 arrows strong, one dark line
  down the main valley through its lakes to the bottom edge; the side lakes' rivers faint. Plate in two lines. Cost
  at a 4× CPU throttle: 3.0 ms the first time (cold), then 0.2 to 1.8 ms. Pause, 10×, the page hidden then shown:
  arrows follow, no console error. Nothing saved (`SAVE_FORMAT` 13), so older saves load as before.
- **Tests:** new `arrows.test` (channel strong, basin faded; a cut rim turns them strong after the next water; a pan
  and a zoom reuse the mask; an invited ring adds nothing; faded drawn first; the words; Year 10 in the browser
  shows both; fails on 0.3.105: no `seaWay`, no `sea`).
- **Owner:** answered Q-048 in chat: (a) fill the lakes (D-289); `sea.md` Confirmed for the way, numbers Proposed;
  Build 109 no longer waits.
- **Bugs:** none new.
- **Picks (Claude-led, change any with one line, D-286):** inks and widths as specced (`ARROW_INK` in
  `render/arrows.js`); the words cut to fit 320 px (the spec's took 3 lines): key "dark arrows: to the sea ·
  dashes: high water", autumn "dark arrows: to the sea · salmon: N", plate "... pale ones to a lake."; no mask (tests) means every arrow faded; the mask read from the last
  swept water and the forest it was painted with.
