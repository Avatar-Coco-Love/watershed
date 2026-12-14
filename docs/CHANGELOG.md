# Changelog

Player-facing, newest first. Older entries move word for word to `archive/` when this file nears 8 KB.

## v0.3.62 (2026-12-14)
- Wetlands: where water stands shallow and slow on soaked ground for three years running, the land turns to marsh,
  drawn as rows of small blue tufts over a faint blue-green wash, as on a survey map. They gather by lakes and on wet
  stream flats, a few hundredths of the valley, and fade again after three dry years. They do nothing else yet: next
  they will hold water, catch flood silt and stop fires.
- Life in the river begins (version 0.3). Your saved valley keeps going; its wetlands appear over the next years.

## v0.2.61 (2026-12-14)
- Pinching and dragging the map with two fingers is smooth now: the map follows your fingers at full speed on a slow
  phone (about 60 frames a second, from about 40). The lines look soft while you move and go sharp the moment you stop
  or lift; land that slides into view shows its colours at once and gets its lines then too.
- Fixed: after a pinch, a few contour lines could stay missing near the edge the map had moved in from until the
  next redraw.

## v0.2.60 (2026-12-14)
- How to play names the buttons your screen shows: on a phone held sideways or a tablet, where every sheet and speed
  has its own button, it says "Water, Soil, Forest, Change show a sheet; tap it again for the map" and "1×, 3×, 10× set
  the speed", not the one sheet button and one speed button a phone held upright has.

## v0.2.59 (2026-12-14)
- Behind the scenes: the code that redraws the tree marks as woods grow, burn or are planted moved to its own file,
  to keep the main file small. Nothing changes in play.

## v0.2.58 (2026-12-14)
- How to play ends with **Show the first hints again**: the three first-minute hints start over from "hold a finger
  on the map". Your valley is kept as it is.

## v0.2.57 (2026-12-14)
- The menu has a **How to play** page (or press H or ?): how to shape, zoom, move the map and switch sheets with touch,
  mouse and keys, with the way you are playing listed first. Back, or Esc, returns to the menu.

## v0.2.56 (2026-12-14)
- The Water, Soil, Forest and Change sheets now have a key: once the first hints are done, a small plate under the map
  (or beside it on a wide screen) names the sheet and shows a swatch of each colour it uses, such as Damp, Pooled and
  Deep on the Water sheet. While a hint shows, the hint comes first. The map keeps the same room for it from the start.

## v0.2.55 (2026-12-14)
- Behind the scenes: a play-through to Year 11 on a phone-sized screen, and plans for the next three updates: a key
  that says what each sheet's colours mean, a How to play page in the menu, and a way to see the first hints again.
  Nothing changes in play.

## v0.2.54 (2026-12-14)
- Behind the scenes: the code that draws fire's embers and burned stumps moved to its own file, to keep the main file
  small. Nothing changes in play.

## v0.2.53 (2026-12-14)
- Behind the scenes: the code that redraws the land your rivers wear away moved to its own file, to keep the main
  file small. Nothing changes in play.

## v0.2.52 (2026-12-14)
- Fixed (rare): on a phone short of memory, coming back to the game could show a blank or half-drawn map until the
  next big change. The map is now painted whole each time you come back to it.

## v0.2.51 (2026-12-14)
- Behind the scenes: the code that repaints the water a band at a time moved to its own file, to keep the main
  file small. Nothing changes in play.

## v0.2.50 (2026-12-14)
- Fixed: in Firefox on a screen scaled to 110% or 175% (some laptops and desktops), the map never appeared; the game
  took the screen's scale for a sign the phone had wiped it, and repainted forever instead of drawing.
- Behind the scenes: a check-up of the last nine updates (speed, phones, docs). Nothing else changes in play.

## v0.2.49 (2026-12-13)
- Better: the short stray squiggles of brook on the high flats, joined to no river or lake, are gone. A brook is
  drawn alone only once it runs 10 cells; one that reaches a lake, a river or the map's edge still shows from 4.
- **Claude-led picks (change any with one line):** 10 cells for a lone brook; "reaches" means within 2 cells of its end.

## v0.2.48 (2026-12-13)
- New: on the **Water** sheet, a faint dashed blue line shows how far the water reached this year at its highest. After
  a wet spring or a flood you can see where the lakes and rivers spread, even once they have shrunk back. The dashes
  start again each spring; after reloading, they grow from the water at hand.
- **Claude-led picks (change any with one line):** dashes 3 px on, 3 off, 1 px wide, a lighter blue than the shore.

## v0.2.47 (2026-12-13)
- New: the **Change** sheet. Tap the sheet button until it says Change (or press **C**, or the Change button on a wide
  screen): the land fades to pale paper, and every place that has worn lower since Year 1 is washed rust red, every
  place that has built up umber brown, darker the bigger the change. River cuts and the fans below them show after a
  dozen years or so; your own strokes show at once. Older saves show their whole history.
- On a small phone held sideways the tool bar now folds into its one-row form, as it does upright.
- **Claude-led picks (change any with one line):** the colours, the three steps, the fold on small landscape phones.

## v0.2.46 (2026-12-13)
- Fixed: on a phone low on memory (many tabs open), the map could suddenly shrink into a corner, smear across the
  screen and show white blocks. The game now repaints the whole map when the phone hands the screen back.

## v0.2.45 (2026-12-12)
- Nothing changes in play. Plans for what comes next: a **Change** sheet showing where your valley has lost and
  gained land since Year 1, a dashed line on the Water sheet for how high the water stood this year, and no more
  stray river squiggles on high flats. Two choices are waiting for you: how wetlands work, and whether rivers wander.
- **Claude-led picks (change any with one line):** the sheet is called Change (key C); rust red for land lost,
  umber for land gained; the high-water line only on the Water sheet; D-115.

## v0.2.44 (2026-12-12)
- Behind the scenes: the code that decides when lake shores and rivers are redrawn moved into its own file, so the
  game has room to grow. Nothing changes in play; saves from older versions load as before.

## v0.2.43 (2026-12-12)
- Fix: if a fire burned a wood while your finger was on the map, the burned trees could linger in the saved valley
  until the next season. They now go at once, and a pinch that undoes your stroke no longer brings them back.
- **Claude-led picks (change any with one line):** the fix clears the stroke's own copy of the trees too.

## v0.2.42 (2026-12-11)
- Behind the scenes: the code that decides when your valley is saved, and the menu's link handling, moved into their
  own files so the game has room to grow. Nothing changes in play; saves from older versions load as before.
- **Claude-led picks (change any with one line):** `ui/saver.js` for save timing; the address helpers into `ui/menu.js`; D-228.
