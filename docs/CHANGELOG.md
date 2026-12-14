# Changelog

Player-facing, newest first. Older entries move word for word to `archive/` when this file nears 8 KB.

## v0.3.72 (2026-12-14)
- **The valley has a sound.** After your first tap or key, a quiet bed of sound plays, all of it made by the game
  as it runs (no recordings), and all of it from the map:
  - **Wind in the trees:** a soft, low rush that rises and falls in slow gusts. A bare valley has none; it grows as
    your woods grow, loudest in old woods, softer in winter with the leaves down.
  - **Wind over the heights:** a thinner, airier breeze, its pitch drifting, over high open ground. Plant the
    ridges and it fades; it never quite stops.
  - **Rain:** a gentle hiss in showers that come and go, with the season and the year: most in spring, a heavy
    downpour in a wet year, hardly any in a dry summer, hushed in winter as snow.
  - **The river:** a low, steady rumble that grows as your rivers grow. In a flood it swells and turns brighter,
    a rush, then settles as the river finds its new usual over a year or two.
- It falls silent when you pause, open the menu or leave the page, and comes back when you return.
- **Mute:** Menu, then **Sound: on / off**, or key **N**. The game remembers your choice.
- **Claude-led picks (change any with one line):** the four voices and their mix (quiet: a fifth of full scale at
  the loudest); sound on by default; mute in the menu and on N (no room in the bar at 320 px); rain in 8 showers a
  season; a flood from 1.3 times the usual river, full at 2.5.

## v0.3.71 (2026-12-14)
- **Rivers wander.** On the valley floor a river now keeps eating the outside of each bend and laying a beach on the
  inside, so its bends creep sideways over the decades, about a cell every 25 years at first, then more slowly. After
  a few centuries a river can lie three cells from where it ran.
- **Everything follows the river.** Woods on an eaten bank fall in. A loop cut off by its own river is left as a pond,
  and its shallows turn to marsh. Salmon find their gravel, and beavers their streams, where the water runs now.
- Watch it on the Change sheet: red on the outer bank, brown on the inner. Older saves load as before.

## v0.3.70 (2026-12-14)
- **A reloaded valley carries on as it was.** Coming back to a saved valley used to start every river from still
  water for a season: salmon arriving soon after found almost no gravel and that year's spawners were lost, and
  beavers and their invites missed their streams. Saves now keep how the water runs, so rivers, gravel and dam sites
  read the same the moment you return.
- The red salmon rings and the red dots on fed banks now stay on the map when you come back, instead of vanishing
  until the next autumn's run (or longer).
- Saves are a little larger (about 1.4 MB for a grown valley). Older saves load as before.

## v0.3.69 (2026-12-14)
- **Salmon feed the land.** After each run, the fish that spawned feed the banks of their streams: the soil there
  grows deeper and the woods grow faster, a little each year. Small red dots along the banks show where, all year
  round; the first time, a note says "Salmon feed the banks: red dots, woods grow faster".
- **Invite salmon.** Where salmon nearly reach clean gravel (a cut-off stream or a lake a few steps from their way, or
  a step just too high to leap), a dotted **red ring** shows. With the **Invite** tool, tap it: the fish are brought
  over and a run starts the next autumn. Or dig a way through with Lower. Brown rings are still for beavers.
- **Claude-led picks (change any with one line):** red ring 13 px with a chevron inside (solid when invited); fed
  banks as red dots, one per 9 px; rings only where an invite would open 6+ gravel cells, at most 3; the notes' wording.
- Fixed: a note that replaced another note kept showing the first one's words.

## v0.3.68 (2026-12-14)
- **Salmon.** Each autumn salmon swim up from the river's mouth (the bottom edge of the map) as far as the water lets
  them, and spawn on clean, shaded gravel: a stony stream bed with woods along its banks and no fresh flood mud. Small
  red chevrons on those streams point the way they swim, and the Water sheet's key gives the run's size ("salmon: 120").
  The first time, a note says "Salmon are running up the river".
- Plant woods along the streams that run to the mouth, and a few salmon stray in within a few years. Their young come
  back four years later, three for each fish that spawned, so the run grows until the gravel is full. A wet spring
  scours half the eggs; mud from a flood or bare banks shrinks the gravel. Salmon leap beaver dams, and a beaver pond
  or marsh on their way raises more young.
- In valleys whose rivers end in lakes, salmon only reach the streams below the lowest lake: open a way down to the
  mouth with Lower to let them further up.
- **Claude-led picks (change any with one line):** chevrons 10 px wide in red with a pale edge, at most one per 16 px,
  at least 6 for any run; the run's number on the Water key in autumn; the note's wording.

## v0.3.67 (2026-12-14)
- **Beavers eat and move on.** A colony fells the trees nearest its pond, year by year. When the wood runs low they
  leave ("Beavers have left their pond"); the dam is no longer mended, the stream wears it down in a few years and the
  pond drains. When the wood grows back, beavers can come again.
- **Invite beavers.** A stream that is close to ready shows a dotted ring. Pick the new **Invite** tool (key I steps
  between rings), tap a ring, and a colony comes the next spring. Plant more wood first and they stay longer.
- On the smallest phones Raise and Lower share one button: tap it again to switch.
- **Claude-led picks (change any with one line):** beavers fell 3 tree-cells' worth a year; ring and Invite look; the
  notes' wording; the shared Raise/Lower button at 320 px.

## v0.3.66 (2026-12-14)
- **Beavers.** Plant a wood beside a gentle stream on the valley floor, and within about ten years (under a minute at
  10×) beavers come and dam it: a short dark bar with three ticks across the stream, their lodge just above it, and a
  note, "Beavers have dammed a stream". Water backs up behind the dam into a small pond, and marsh gathers round it.
  They keep the dam mended every year, even if you lower it. Up to three colonies in a valley, well apart.
- **Claude-led picks (change any with one line):** a dam 0.02 high over the stream bed, out to banks that high; the
  lodge a little larger (6 px) and drawn over the trees; the note shares the sheet key's place for one season.

## v0.3.65 (2026-12-14)
- Nothing changes in play. Plans for what comes next: **beavers** that come to a gentle stream once your woods grow
  beside it, and dam it into a pond ringed with marsh; then **salmon** that run up from the river's mouth to clean,
  shaded gravel. Five choices are waiting for you: how beavers leave, how many, how you invite them, whether dams
  stop salmon, and what salmon do in valleys whose rivers end in lakes.
- **Claude-led picks (change any with one line):** the dam drawn as a weir bar with ticks, a half-disc lodge, red
  chevrons for salmon in autumn; one-season notes when beavers and salmon first come.

