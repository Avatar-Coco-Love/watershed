# Beavers: dams that make ponds and wetlands (spec, Design 65)

Status: **Confirmed:** beavers come on their own when the land is ready, and the player can invite them when it is
close (owner, D-123). **Beavers 1 is built** (PR 66, D-242; § built). Everything else here is **Proposed**: the rule and numbers (Shared: mechanics, balance) use the
recommended options of Q-033 to Q-035 until the owner answers; look and code are Claude-led (D-241). No names or
story: "beaver", "dam", "pond" and "wetland" are the pitch's own words (D-100).

## Why
The pitch promises beavers whose dams make wetlands (D-100). Wetlands (D-121) and meanders (D-122) are in, so a dam
has something to build on: a pond backs up, its soaked edge turns to marsh by the rule already built, the marsh holds
water for dry summers, traps flood silt and stops fires. Pillar 1 (the valley is the character): beavers need your
woods by a stream, and change the water, soil and fire around them. Pillar 3: plant a streamside wood now, and a
decade later a pond appears.

Design 65's play and first measurements: `archive/beavers-design65.md` (valleys start bare; idle: no ready site).

## The rule (Beavers 1)
- **A ready site:** a stream cell (season-long flow over `RIVER_FLOW`, at most `BEAVER_FLOW` 6× it; water under
  `BEAVER_DEEP` 0.03, so not a lake or a big river), gentle (its water surface drops less than `MEANDER_SLOPE` to its
  lowest neighbour, and its bed two cells apart along the flow under 2 × that), with woods near: the cover summed over the cells within `BEAVER_REACH` (4) is `BEAVER_WOOD` (12)
  or more, about a closed wood on a third of the square. **Close:** that sum is half of it or more.
- **Arrival (once a year, after the wetland count):** if fewer than `BEAVER_MAX` (3, Q-034 a) colonies live in the
  valley, the ready site with the most wood that lies `BEAVER_APART` (12) cells or more from every colony gets one
  with chance `BEAVER_ARRIVE` (0.1) a year (about a decade), a seeded draw with its own salt. Nothing arrives anywhere else.
- **The dam:** across the stream at the site, perpendicular to the season's flow (4 ways, as the water's pipes): the
  site cell and its neighbours either side out to the bank as high as the crest, at most `BEAVER_DAM_WIDE` (7) cells.
  Each is raised to the crest, `BEAVER_DAM` (0.02) over the bed just below the dam, as soil on top. Every year the
  colony tops it back up to that height: the stream's wear and the player's Lower are undone the next year (pillar 4).
  The land a dam adds is tallied in `forest.built`, so erosion's own sums stay exact.
- **The rest is the valley's own rules:** water backs up behind the dam and slows, so meander wear stops there; the
  soaked edge becomes wetland after 3 years (D-238); open water drowns trees (`FOREST_DROWN`); slow water lays silt.
- **No leaving yet** (Beavers 2). A colony stays until a fire burns every tree within its reach (then it is gone, its
  dam kept no more), so Beavers 1 has no stuck state.

## Look (Claude-led, within D-101's survey map)
- **Dam:** a short bar across the stream in the land's dark brown ink, 2 CSS px, with three small ticks on the
  downstream side (the survey sign for a weir), on every sheet. **Lodge:** a small filled half-disc (6 CSS px) in the
  pond just upstream, same ink. Drawn from the colony list, in the tree marks' pass, over the trees (no new layer).
- **Arrival note:** a one-line plate in the hint's place for one season, "Beavers have dammed a stream", with no
  button (the sheet key's spot rule, `hint.place`). Widths checked at 320 px.
- **Close sites** show nothing in Beavers 1; Beavers 2 draws them (Q-035).

## Saved
`forest.beavers`: up to `BEAVER_MAX` × 3 numbers (dam cell, year come, flags), kept with the trees and wetlands as
D-238 did (the Worker owns all three; one reply a season carries them; the save already writes the trees).
`SAVE_FORMAT` 6 → 7, an upgrade step that starts with no colonies, plus a test. The dam itself is land (saved).
A stroke sent while the Worker built a dam may cover it for a season; the colony tops it up the next year.

## Built (Beavers 1, PR 66, D-242; `sim/beaver.js`, `tools/beaver-run.cjs`)
The rule above, after three changes the first runs asked for (D-242): `BEAVER_DAM` 0.02, not 0.008 (ponds of 0 to 3
cells); the crest over the bed below and the dam out to a bank that high (water ran round a dam that ended at the
first dry bank); the bed-gentle test (a stream's last cell into a lake backed up nothing).
Measured (256², seeds 1 to 4, 100 years, each valley beside itself with `BEAVER_MAX` 0 under the same weather):
- **When:** idle: no colony ever. novice: first colony Year 7 to 11, 3 by Year 20 to 40 (the cap). streamside (one
  wood planted by the gentle stream nearest the centre, Year 2): first colony 8 to 26 years after planting, 32 to
  104 s at 10× (9, 26, 8, 25 by seed: the arrival draw is per year). In the browser (390×844, seeds 1 and 3): 9.4 and 8.4
  years, 38 and 34 s at 10×; the note shows, then the pond.
- **Pond, a year on** (open cells within 8 over the before / cells deeper by half `WATER_SHOW`): −15 to +15 / 0 to 24;
  aim 8 to 40 met by about a third. **Wetland within 6, 10 years on:** more than the before at 20 of 24 dams
  (often 2 to 15×). **Below a dam:** a wet spring's flow falls 2 to 27× (the flood held back), but a dry summer's
  falls too (the pond keeps it; the spec hoped it would rise): Q-038.
- **Land:** rivers and open water within 0.2 points of the before; `forest.built` tallies every lift (tested).
  **Cost:** under 0.15 ms a year at 256² (a site scan 0.5 to 1.1 ms, only in years the draw falls).

## Tests (Beavers 1; `tests/beaver.test.cjs`, built)
No colony without woods, on a steep stream, on a river over `BEAVER_FLOW` or in a lake; spacing and the cap hold; a
ready site gets one within 20 years on a seeded valley; the same seed gives the same colonies; the dam stands
`BEAVER_DAM` over the bed and water stands deeper upstream within a year; a dam lowered by a stroke is back the next
year; a fire that takes every tree in reach ends the colony; save round-trip and the 6 → 7 upgrade; marks drawn.

## Beavers 2 (after Beavers 1; Q-033 and Q-035 recommended options until answered)
- **They eat the wood:** each year the colony fells `BEAVER_EAT` (start 0.5) of cover from the wooded cells within
  reach nearest the water, left as deadwood (more fuel for fire, more soil as it rots).
- **They leave (Q-033 a):** when the wood within reach falls under half of `BEAVER_WOOD`. The dam is no longer kept:
  the stream wears it down by its own rule, the pond drains, and its silt is left as rich flat ground (a meadow);
  the wetland fades after 3 dry years. When the wood grows back the site is ready again: a cycle over decades.
- **Invite (Q-035 a):** a close site shows a dotted ring; an Invite tool beside Plant, then a tap on a ring, brings
  a colony the next spring if the cap allows (keyboard I; 44 px targets).
- **Measure:** how long a colony stays (aim 20 to 60 years), the whole cycle (aim 50 to 150), an abandoned dam's
  crest worn under half within 5 to 20 years (if the stream does not, add a slow decay), fire burned near ponds.

## Not chosen (D-241)
A dam as a separate layer over the land (every water step would read one more array; the hot loop measured 15% for
one closure in D-239); beavers as moving animals on the map (a cost per frame for little reading of the land); a dam
that holds without repair (no reason for the colony to matter after it is built).
