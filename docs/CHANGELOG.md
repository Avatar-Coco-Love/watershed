# Changelog

Player-facing, newest first. Older entries move word for word to `archive/` when this file nears 8 KB.

## v0.3.115 (2026-12-22)
- **Space always pauses.** On a computer, after a click on a button in the bar, Space pressed that button again; after
  Menu → Continue it opened the menu. Now Space pauses or plays, whatever you clicked last, and Enter holds the brush.
- Holding Space down pauses once instead of flickering. Moving through the buttons with Tab works as before.

## v0.3.114 (2026-12-22)
- **Put salmon where you want them.** Choose Invite, then tap any lake or river: 20 salmon go in there. In a lake with
  trees on its shore they stay and grow; on a bare shore they dwindle over a few years, time to plant. In a river to the
  sea they join the autumn run once there is clean, shaded gravel. Rings work as before.
- **Fish, not red dots.** Salmon now show as small fish in the water. The red dots along the banks are gone; those banks
  still grow faster.
- **Clear trees.** With Plant chosen, the button beside the size turns from Planting to Clearing. On a computer, G or
  the right mouse button.

## v0.3.113 (2026-12-22)
- **A brush you can aim.** A new plate by the tools sets the brush: − and + for five sizes, from a small point to a
  broad hill, and a button for how fast land moves: **Gentle** (the new start), **Steady** or **Strong** (as it was).
  A quick tap is now only a small nudge, never the start of a mountain. Your choices are remembered.
- **Trees stand where you put them.** Planting fills the ring at once, right to its edge. At its smallest, Plant sets
  one tree exactly where you tap, and dragging draws a line of them. Young woods show as small trees that grow.
- On a computer: **[** and **]** change the size, **G** the speed.

## v0.3.112 (2026-12-22)
- **No news lost behind a first-time note.** The first time you open a sheet, a note explains it. News that came
  meanwhile ("Beavers have dammed a stream") could be gone at 10× before you saw it. It now waits its turn: the
  explanation makes way after 5 seconds and the news then stays its full time.
- The answer to a tap with Invite shows at once, even over a first-time note, which then comes back.

## v0.3.111 (2026-12-22)
- **Nothing you see changes.** Behind the scenes, the game can now keep score of a valley's goals: reach something
  once, hold it for years, or never let it slip. The scenarios that will use it are still to be written.

## v0.3.110 (2026-12-22)
- **Notes stay long enough to read.** At 10× a note under the map (salmon, beavers, red rings) was gone in a second.
  It now stays at least 5 seconds.
- Fixed: the autumn note could name what the salmon missed last year, not what they miss now.

## v0.3.109 (2026-12-21)
- **New valleys have a river that reaches the sea.** The lakes along the valley's way to the mouth start filled in,
  as gently sloping meadows, so on most new valleys a river runs from the upper valley down to the sea. Salmon come
  sooner (around Year 7) and in bigger runs. Your saved valley keeps its land as it is.
- Fixed: a river bend could cut its bed below the lowest land.

## v0.3.108 (2026-12-21)
- **Salmon tell you what they're missing.** From Year 3, while no salmon have come, an autumn note now and then
  names the one thing in the way: a river that runs to the sea, shade, clean gravel, or that the river is ready and
  they should come soon. At most one every 3 years, so it never nags.

## v0.3.107 (2026-12-21)
- **Nothing you see changes.** Behind the scenes, the code that places the map among the plates moved into its own
  file, making room for the salmon notes next.

## v0.3.106 (2026-12-21)
- **The Water view shows the way to the sea.** Arrows are dark where the river's water reaches the sea (the bottom
  edge), the way salmon come in, and pale where it ends in a lake. The note under the map says so: "dark arrows: to
  the sea". Lower a lake's rim and its arrows go dark once the water runs out.

## v0.3.105 (2026-12-21)
- **Plans only; nothing you see changes.** Measured why salmon are hard: on most new valleys no river reaches the
  sea. Planned next: the Water view's arrows go dark where the water reaches the sea and pale where it ends in a lake;
  a short note that says what the salmon still need; and new valleys that always start with a river to the sea.

## v0.3.104 (2026-12-21)
- **The views explain themselves.** The first time you open Water, Soil, Forest or Change, the note under the map
  says what you're looking at ("Water view: arrows show which way the rivers run.") and how to get back to the map.
  Each shows once; How to play → Show the first hints again brings them back.

## v0.3.103 (2026-12-17)
- **Behind the scenes.** The layout check now opens How to play and every "are you sure?" plate (New valley, Today's
  valley, a shared link) on 7 screen sizes. All were fine; nothing you see changes.

## v0.3.102 (2026-12-17)
- **Today's valley.** Menu → Today's valley starts the day's survey sheet: the same valley for everyone who plays
  today, a new one each day at midnight UTC (morning in Asia, evening the day before in the Americas). It asks first,
  as New valley does, since it replaces the valley you have. On today's valley the menu says so.

## v0.3.101 (2026-12-17)
- **Very old woods keep their age.** A stand older than 255 years used to come back from a save as 255 years old;
  now it keeps its true age. Older saves load as before, every tree as it was.

## v0.3.100 (2026-12-17)
- **Nothing you see changes.** A check-up of the last nine updates: no bugs found, the game runs as fast as it did
  ten updates ago, and the layout check now covers the "Snowy winter" line on the clock plate.

## v0.3.99 (2026-12-17)
- **Fewer pauses to save.** At 10× the valley is saved every 15 seconds instead of every 5, and a key or button that
  changes nothing no longer saves it again. Hiding or closing the page still keeps everything.

## v0.3.98 (2026-12-17)
- **Nothing you see changes.** The Plant tool's code moved to its own file, making room for what comes next. Planting,
  the Plant ring (dashed where saplings won't take) and the Forest sheet's saplings work as before.

## v0.3.97 (2026-12-16)
- **Nothing you see changes.** The code that switches the sheets (Map, Water, Soil, Forest, Change) moved to its own
  file, making room for Scenarios.

## v0.3.96 (2026-12-16)
- **Autumn's salmon work is lighter.** Each autumn the game works out where red rings could go; that now takes a third
  to half the time it did (the rings are exactly the same). On a slow phone at 10× the water should no longer pause a
  beat as autumn starts.

## v0.3.95 (2026-12-16)
- **Nothing you see changes.** A planning step: the next two versions make each autumn's salmon work lighter (so the
  water should not pause a beat on a slow phone at 10×) and tidy the code to make room for Scenarios.

## v0.3.94 (2026-12-16)
- **On a PC, the wheel and a mouse pan glide.** Zooming with the mouse wheel (or a trackpad) and dragging the map with
  the middle button (or Alt + drag) now slide the map as smoothly as a pinch on a phone: the picture moves at once and
  the contour lines sharpen a moment after you stop. Before, the map was redrawn on every notch and could stutter.

## v0.3.93 (2026-12-16)
- **Nothing you see changes.** We looked into why river bends seemed to stop moving after Year 100. They don't:
  measured 25 years at a time they keep swinging about as fast as early on (the old count stopped growing once a
  river had moved a full width). Bends play as before.
