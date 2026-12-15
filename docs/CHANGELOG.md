# Changelog

Player-facing, newest first. Older entries move word for word to `archive/` when this file nears 8 KB.

## v0.3.83 (2026-12-15)
- **Nothing changes on the map.** I tried again, on the flood-scoured river beds, the two fixes meant to keep river
  bends travelling after the first century. Neither helped, so both stay off; bends still wander, slower after
  Year 100. Your answers are in: woods will shade the snow next (0.3.84), then rain on snow (0.3.86).

## v0.3.82 (2026-12-15)
- **Snow on the high ground.** In winter the rain on the heights lies as snow, drawn as a survey sheet marks a
  snowfield: white with a fine blue stipple. Through spring it melts, low slopes first, and the white climbs back up
  to the peaks until it is gone by summer. The melt runs into the streams, so high streams run fuller into summer.
  Raise land and it holds more snow. Older saves load with no snow; it falls next winter.
- **Picks (your run of 6 takes my recommendation, D-251; change any with one line):** snow lies on the top 40% of
  the land's height range, deepest on the peaks; it is all gone by late spring.

## v0.3.81 (2026-12-15)
- **A long drought thins young woods.** When a second dry year comes in a row, young trees on dry ground die in
  patches as the summer starts: tree marks thin out, and the Forest sheet hatches the dead wood brown. Closed and old
  woods keep their ground damp and survive. The dead trees stand as dry fuel, then rot into soil, and the woods around
  reseed the gaps. In long runs a spell takes 0 to 2% of the woods, more when it hits a freshly planted valley.
  Older saves load as before.
- **Picks (your run of 6 takes my recommendation, D-251; change any with one line):** about a third of the driest
  young patches die; only stands under 30 years; dead stands are fuel as large as the living ones.

## v0.3.80 (2026-12-15)
- **A check-up, nothing new to play.** The audit looked over the last three builds (tree marks at 10×, woods soaking
  the rain, floods scouring the beds) for bugs, speed on a slow phone, touch sizes and out-of-date notes. No bugs
  found; pause, speed changes, hiding the page and reloading all behave. The speed test now measures the plain game
  apart from a fully wooded one, and the touch check opens the menu too. Older saves load as before.

## v0.3.79 (2026-12-15)
- **Floods scour the river beds.** In a wet year the swollen rivers now pick up the loose soil of their beds and
  carry it down to the next lake, a slack reach or out at the mouth. Beds stay stony instead of slowly silting up, so
  salmon find more gravel (about half again, in long runs), rivers sit in deeper, narrower channels, and bends keep
  creeping after the first century (slowly). Older saves load as before.
- **Picks (your run of 6 takes my recommendation, D-251; change any with one line):** every river scours, not only
  the biggest; a wet year moves about half of a bed's soil.

## v0.3.78 (2026-12-15)
- **Woods soak the rain.** Under trees, most of the rain now sinks into the forest floor and seeps out to the streams
  over about a season, instead of running straight off. A stream below a wooded slope rises less in a wet spring
  (about a tenth less) and keeps running longer into a dry summer (about an eighth more water). A bare slope sends
  its rain down at once, as before. Plant the slopes above a stream to steady it. Older saves load as before.
- **Picks (your run of 6 takes my recommendation, D-251; change any with one line):** a full wood soaks 9 tenths
  of the rain; it seeps out over one season.

## v0.3.77 (2026-12-15)
- **Tree marks keep up at 10×.** On a big, growing wood the map's little trees used to trail the seasons by several
  seconds; now they redraw about three times as fast, without slowing the frame. The trees look the same.

## v0.3.76 (2026-12-15)
- **No change to play: a test that didn't pan out.** Two ways to keep river bends wandering after the first century
  were tried over hundreds of simulated years; neither helped enough, so both stay off. The reason: every river bed
  slowly fills with washed-down soil, bends or not. A big flood that scours the beds is the likely fix (your pick).

## v0.3.75 (2026-12-15)
- **No change to play: a plan.** A map of how everything in the valley touches everything else (woods, soil, water,
  floods, marsh, fire, beavers, salmon, river bends), the loops still open, and how scenarios with goals will work.
  Found: rivers stop wandering after about a hundred years because their beds slowly fill; the next update fixes it.

## v0.3.74 (2026-12-15)
- **A beaver dam leaks a little**, as real dams do: a trickle seeps through it every moment, so the stream below a
  pond keeps running into a dry summer, while the pond and its marsh stay. Dams that beavers have left do not leak:
  the stream wears them down as before.

## v0.3.73 (2026-12-14)
- **The valley's happenings have sounds**, each made by the game (no recordings), each short, quiet and rare, and
  each from something on the map, heard from its side of the valley (west on the left, east on the right):
  - **Fire:** a dry crackle now and then while a fire burns; a bigger fire crackles louder.
  - **Flood:** a slow, low surge as a flood rises; once a flood, not again until the river has settled.
  - **Beavers:** a tail slap on the water when a new colony dams a stream, and now and then, far off, a gnaw on wood.
  - **Salmon:** in autumn, while the run is on its gravel, a fish breaks the surface: a small splash and a few drops.
- At 10× it stays calm: at most three event sounds in any six seconds, and each kind waits its turn. Paused, in the
  menu or away, they are dropped, never saved up to burst out when you come back.
- **Volume:** Menu, under Sound: **−** and **+** (Quieter, Louder), five steps. The game remembers it. It starts one
  step under Sound 1's level.
- **Claude-led picks (change any with one line):** the five sounds and how each is made; the limits (three in six
  seconds, three at once, each kind's own gap); left and right by where it happens; five volume steps, starting at 4.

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
