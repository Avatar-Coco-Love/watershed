# Changelog

Player-facing, newest first. Older entries move word for word to `archive/` when this file nears 8 KB.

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

## v0.2.34 (2026-12-10)
- 10× runs smoothly again. The map's water used to be redrawn all at once five times a second, and that showed as a
  hitch on slower phones; now it is redrawn a strip at a time over a few frames, and only where it changed. The map
  looks exactly as before. Nothing about the valley changed, and older saves load as before.

## v0.2.33 (2026-12-10)
- Spring now shows on the map too: where the water has left the ground damp, it greens, ringing the lakes and lining
  the streams, more where it is wetter. A wet spring greens far more of the valley, a dry one less. It fades by early
  summer. Nothing about the valley itself changed, and older saves load as before.

## v0.2.32 (2026-12-10)
- Each year now shows on the map: in autumn the woods turn amber and rust; in winter frost whitens the land (most on
  the hills, least under the trees) and still lakes ice over, while rivers keep running dark. Spring and summer look
  as before. Nothing about the valley itself changed, and older saves load as before.

## v0.2.31 (2026-12-10)
- What a fire leaves: on the **Forest** sheet (tap Forest, or F) burned woods now show dark charcoal hatching across
  the greens for ten years, then a fainter hatch until fifty, so a wood's history reads at a glance. Burned ground
  also grows back faster: for twenty years after a fire, the woods around a scar seed it twice as readily as bare
  ground. Older saves load as before.

## v0.2.30 (2026-12-10)
- Smoother at speed: the game used to stop for a moment every few seconds to keep your valley; now it keeps it a
  little each frame, so 10× runs without the hitch. The woods' yearly redraw at 10× is quicker too. Nothing else
  changes in play.

## v0.2.29 (2026-12-10)
- Nothing changes in play yet. On the roadmap: each year will show on the map (spring high water, autumn colour on
  the woods, winter frost), so a year reads as a year. The clock stays as it is: a year is 40 seconds at 1×.

## v0.2.28 (2026-12-10)
- Fire: in a dry summer lightning can strike a wood. A front of small red flames creeps across the map under a thin
  smoke (watch it at 1×), fastest through old, dry woods heavy with fallen trees, slowly through young or damp ones,
  and it stops at rivers, lakes, bare rock and wet ground. The plate reads **Dry year · Fire** while it burns; the
  winter rain puts every fire out. Burned woods leave black stumps for ten years, a little ash in the soil, and bare
  ground the next rains can wash away. Older saves load with no fires.

## v0.2.27 (2026-12-10)
- Dry years: about one year in eleven, often two or three in a row, the clock plate says **Dry year** in ochre. Spring
  rain halves and summer rain nearly stops, so streams thin, lakes shrink from their shores and open slopes dry out
  (pale on the **Soil** sheet), while the ground under woods stays damp. Valley No. 1's first comes in Year 73;
  try `?seed=3` for one in Year 12.
