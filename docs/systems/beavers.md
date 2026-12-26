# Beavers: dams that make ponds and wetlands (spec, Design 65)

Status: **Confirmed:** beavers come on their own when the land is ready, and the player can invite them when it is
close (owner, D-123). **Beavers 1 and 2 are built** (PRs 66, 67; D-242, D-243). The rule (Q-033 to Q-035, Q-038, Q-039 a) is **Confirmed** (owner,
D-125); numbers not named there stay **Proposed**; look and code are Claude-led (D-241). A leaking dam (Q-038 a) is built (PR 74, D-248). No names or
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
- **Leaving:** Beavers 1 kept a colony until a fire took every tree in reach; Beavers 2 (below) has it leave when its
  wood runs low, a fire's work included.

## Look (Claude-led, within D-101's survey map; Build 132 replaces it: `beaver-look.md`, D-317)
- **Dam:** a short bar across the stream in the land's dark brown ink, 2 CSS px, with three small ticks on the
  downstream side (the survey sign for a weir), on every sheet. **Lodge:** a small filled half-disc (6 CSS px) in the
  pond just upstream, same ink. Drawn from the colony list, in the tree marks' pass, over the trees (no new layer).
- **Arrival note:** a one-line plate in the hint's place for one season (5 s at least, B-024), "Beavers have dammed a stream", with no
  button (the sheet key's spot rule, `hint.place`). Widths checked at 320 px.
- **Close sites** show a dotted ring (Beavers 2, below; Q-035).

## Saved
`forest.beavers`: up to `BEAVER_MAX` × 3 numbers (dam cell, year come, flags), kept with the trees and wetlands as
D-238 did (the Worker owns all three; one reply a season carries them; the save already writes the trees).
`SAVE_FORMAT` 6 → 7, an upgrade step that starts with no colonies, plus a test. The dam itself is land (saved).
A stroke sent while the Worker built a dam may cover it for a season; the colony tops it up the next year.

## Built
Beavers 1 (PR 66, D-242): measured and tested as in `archive/beavers1-built.md` (`sim/beaver.js`, `tools/beaver-run.cjs`,
`tests/beaver.test.cjs`). Beavers 2 (PR 67, D-243): below.

## Beavers 2 (built, PR 67, D-243; Q-033 a and Q-035 a, Confirmed by D-125)
- **They eat the wood:** each year the colony fells `BEAVER_EAT` (3; the spec's 0.5 never ran a wood low) of cover from
  the wooded cells within reach nearest the dam, whole cells first, left as deadwood (fuel, then soil as it rots).
- **They leave (Q-033 a):** when the wood within reach falls under half of `BEAVER_WOOD`. The dam is no longer kept:
  the stream wears it down by its own rule, the pond drains, and its silt is left as rich flat ground (a meadow);
  the wetland fades after 3 dry years. When the wood grows back the site is ready again: a cycle over decades.
- **Invite (Q-035 a):** a close site shows a dotted ring; an Invite tool beside Plant, then a tap on a ring, brings
  a colony the next spring if the cap allows (keyboard I; 44 px targets). Built: rings at fit streams with half of
  `BEAVER_WOOD` or more, the most wooded first, `BEAVER_APART` apart, as many as the cap leaves; 12 px dotted in the dam
  ink, solid with the lodge once invited; a tap within 22 px; I steps the brush between rings, Enter invites. The
  Worker sends rings each season (not saved); the invite is (`forest.invite`, format 8). At 320 px Raise and Lower
  share a button.
- **Measured** (256², seeds 1 to 4, 100 years): stays 14 to 61 years left alone (novice; aim 20 to 60), 3 to 47 by a
  small streamside wood; back within 12 cells 7 to 70 years after (aim 50 to 150); a left dam's crest under half in 1
  to 7 years by the stream alone (no decay added). Invited to a young wood: 2 to 15 years (Q-039). Tests:
  `tests/beaver2.test.cjs`.

## A leaking dam (built, PR 74, D-248; Q-038 a, Confirmed by D-125)
- Every water step each cell of a kept dam lets `BEAVER_LEAK` (0.05, Proposed) of the water just upstream of it seep
  to the cell just below. Water only moves. A left dam does not leak; it wears.
- **Measured** (256², seeds 1 to 4, 60 years, novice and streamside): flow below dams at the end of a dry summer 2 to
  4× what a tight dam let by on half the valleys (1 to 1.6× on most others), still under a valley with no beavers (the pond fills first); ponds and
  their marsh kept (0.1 drained most ponds). Tests: `tests/beaver3.test.cjs`.

## Not chosen (D-241)
A dam as a separate layer over the land (every water step would read one more array; the hot loop measured 15% for
one closure in D-239); beavers as moving animals on the map (**now chosen**, D-317); a dam
that holds without repair (no reason for the colony to matter after it is built).
