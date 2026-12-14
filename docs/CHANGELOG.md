# Changelog

Player-facing, newest first. Older entries move word for word to `archive/` when this file nears 8 KB.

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

## v0.2.41 (2026-12-11)
- On the smallest phones (320 px wide, like an iPhone SE first edition), the tool bar now fits in one row: its groups
  join into one plate with a dark rule between them, and every button stays thumb-sized. The map gets the room back.
- **Claude-led picks (change any with one line):** join the groups (no gaps) rather than hide Menu or shrink targets;
  13 px labels with 3 px padding; full-ink rules between groups, faint ones inside; D-114.

## v0.2.40 (2026-12-11)
- Fix: on a phone, tapping **Menu** could save the valley a second time while the menu stood open, after the save it
  makes on opening. Nothing was lost, but the menu now saves just once.
- Nothing else new to see: this was a check-up of the code, speed, phone layout and notes.

## v0.2.39 (2026-12-11)
- After the first hints, a new one shows you how to grow a wood: tap **Plant**, then hold on the map. It goes once
  your first saplings take (or after 40 seconds). If you saw the earlier hints before, you get this one once.
- On a portrait phone the tool bar fits in one row: one sheet button steps Map → Water → Soil → Forest, and one speed
  button steps 1× → 3× → 10×. Landscape phones and PC keep every button; W, S, F and 1, 2, 3 work as before.

## v0.2.38 (2026-12-11)
- Rivers and brooks are now drawn as smooth, inked lines along their course, sharp at every zoom: a hairline for a
  brook high on the slopes, a firm stroke where the main river runs, joining where streams meet and ending at the lakes
  they fill. The blue of the riverbed stays underneath, softer than before. Shows on every sheet.

## v0.2.37 (2026-12-11)
- Lakes and ponds now have a smooth, inked shoreline in deep survey blue, drawn as sharp as the contour lines at
  every zoom, instead of a blocky edge of darker squares. It follows the water as lakes swell and shrink through the
  year, and shows on every sheet. Narrow streams stay as they were (smooth rivers come next).

## v0.2.36 (2026-12-10)
- Fires are larger and more frequent. In a dry summer lightning now strikes five times as often, so fires come more
  often, and a quarter or more of the woods burn each century. Once the woods have grown old and joined up, a
  single fire can sweep a whole side of the valley. Water, rock and bare ground still stop it. Older saves load as before.

## v0.2.35 (2026-12-10)
- Nothing changes in the game this time: a planning step. We played a whole year on a phone, wrote up what comes
  next (lakes and rivers drawn with smooth, inked edges instead of blocky ones), and readied a short message
  that invites a few people to try the valley on their phones.
