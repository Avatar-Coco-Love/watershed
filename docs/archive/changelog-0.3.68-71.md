# Changelog archive: v0.3.68 to v0.3.71

Moved word for word from `CHANGELOG.md` in Build 78.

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

