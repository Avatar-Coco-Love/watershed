# Decisions: M3, life in the river (D-120+ game picks; Claude's code picks share D-2xx with `tech.md`)

Wetlands, meanders, beavers and salmon (D-112). Split from `design.md` (near its cap) in PR 62; newest first.

### D-239 The sponge is slower drying; the other three are one check each (Claude-led, PR 63; D-121)
A wetland's evaporation × (1 − `WETLAND_HOLD`) in `stepWater` (inlined: a closure there cost 15% a step); its water
still runs downhill, so the streams below get it. Silt × `WETLAND_SILT` in `staySilt`; `canLight` and `canTake`/`sow`
each refuse a wetland. Measured: dry-summer water +11 to 14%, rivers up, wetland 2.2 to 4.7%. Not chosen: outflows
slowed too (a true holding back): wetland spread to 3.3 to 8.1% (slow water makes more marsh) and dry-summer river
cells fell 0.4 to 1.2 points, against the spec; drowning the trees already there (a mechanic, Q-032).

### D-238 The wetland count lives with the trees; "shallow" is under the open-water step (Claude-led, PR 62; D-121)
`forest.wet` (`src/sim/wetland.js`): one signed byte a cell (0 dry; 1 to 2 soaked years; 3+ wetland; −1, −2 a wetland
drying), kept with the trees because the Worker owns both, a reply carries both once a season and the save already
writes the trees (format 6, `forest.wet`; 5 → 6 starts every cell at 0). Each soil wash (8 a year) looks at every cell
(moisture ≥ `WETLAND_MOIST` 0.9, water under `WETLAND_DEEP`, flow under `RIVER_FLOW`); a year counts as soaked at
`WETLAND_SHARE` 0.5 of its looks. The looks are not saved: a valley loaded mid-year judges that year on the looks
after the load. "Shallow" as the spec wrote it (under `OVERLAY_DEEP`) measured 5 to 7.5% of the valley, half of it
the floor of shallow ponds; under `WATER_SHOW` (soaked ground, not open water) gives 1.9 to 4.4% on seeds 1 to 4 over
100 years, the spec's 1 to 4% aim. Map: tufts on the tree marks' spots (in rows), a wash in the map sheet. Not
chosen: a separate wetland object through the link and save (four more plumbing paths for one byte); sampling every
step (15× the cost, the same years); saving the looks (a byte a cell for less than a year's precision).

### D-123 Beavers and salmon come on their own when the land is ready; the player can invite one when it is close (owner, 2026-12-14; Q-002 a)
Animals are life, not tools: they arrive when the conditions are right, and the player can invite one when the
land is close. Their specs come in Design 65 (beavers, then salmon). Not chosen: (b) placed like tools; (c) both, by scenario.

### D-122 Rivers meander slowly: a bend moves about a cell in 25 years (owner, 2026-12-14; Q-029 a)
Rivers eat the outer bank and build the inner, cutting off loops as ponds; the floor reshapes over a 500-year game
(`systems/meanders.md`). Built after Wetlands 2 (Meanders 1, PR 64). Not chosen: (b) lively, a cell in 5 years
(bends move within a sitting at 10×, bank woods fall often); (c) not yet, rivers fixed until wetlands and beavers are in.

### D-121 A wetland is a sponge and a firebreak (owner, 2026-12-14; Q-030 a)
It holds water and lets it go slowly (streams below run longer into a dry summer), catches twice the flood silt, does
not burn (a fire stops at its edge), and trees do not take on it. Built in two slices: Wetlands 1 finds and draws
wetlands (PR 62), Wetlands 2 gives them these effects (PR 63). Not chosen: (b) a mark first, effects later; (c) only
behind a beaver dam (no wetlands until beavers).

### D-120 M3 starts now, before M2's share results; they are folded in when they come (owner, 2026-12-14; Q-031 a)
Supersedes D-112's order on one point: M3 no longer waits for M2's Learn step. The share message (`playtests/m2.md`)
still closes M1's and M2's Learn steps when its results arrive; anything they show is taken into the next PRs.
Not chosen: (b) wait for the results and do small fixes and debt until then.
