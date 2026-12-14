# Decisions: M3, life in the river (D-120+ game picks; Claude's code picks share D-2xx with `tech.md`)

Wetlands, meanders, beavers and salmon (D-112). Split from `design.md` (near its cap) in PR 62; newest first.

### D-243 Beavers 2: they eat 3 a year, leave at half, rings and an Invite tool (Claude-led code, Proposed numbers; PR 67)
On Q-033 a and Q-035 a. Each year a colony fells `BEAVER_EAT` 3 of cover nearest its dam (whole cells, as deadwood)
and leaves under half of `BEAVER_WOOD`; its dam is then just land the stream wears. Rings: fit streams with half of
`BEAVER_WOOD` or more, most wooded first, apart, up to the cap, sent by the Worker each season (not saved). An invite
(`forest.invite`, format 8) is taken at the year's end if the site still can. At 320 px Raise and Lower share a button.
Not chosen: the spec's 0.5 (no colony left in 100 years), 2 (novice never left), 4 (stays 9 to 31); `BEAVER_LEAVE`
0.25 (invited stays as short); a decay for left dams (the stream wears them in 1 to 7 years); rings computed on the
main thread (it lacks the season's flow); invites unsaved; folding the tools into one step button at 320 px.

### D-242 Beavers 1: a dam to a bank as high as its crest, 0.02 over the bed below (Claude-led code, Proposed numbers; PR 66)
`sim/beaver.js`, run at each year's end after the wetland count. The dam runs across the flow (4 ways, as the pipes)
out to a bank as high as the crest, at most 3 cells a side; its crest is `BEAVER_DAM` 0.02 over the bed just below;
a site's bed must fall gently as well as its surface. Colonies ride with the trees in the reply and the save (format
7); the dam and lodge are drawn in the tree marks' pass; a one-season note shares the key's plate. Not chosen: the
spec's 0.008 crest (ponds of 0 to 3 cells), ends at the first dry bank (water ran round), requiring both ends to meet
a bank as high (almost no site qualifies on these floors), a site scan every year (0.5 to 0.9 ms; only on draw years).

### D-241 Beavers and salmon specs: a kept dam of land, colonies and the run with the trees (Claude-led, Design 65; D-123)
`systems/beavers.md`, `systems/salmon.md`. A dam is soil laid on the stream's cells, topped up each year by its
colony, so water, wetlands (D-238), meanders (D-240), silt and drowning act on it by their own rules; colonies
(`forest.beavers`, format 7) and the run's last 4 years (`salmon`, format 8) ride with the trees as D-238's wetlands do.
Shared picks wait as Q-033 to Q-037; Beavers 1 builds on their recommended options (Proposed), and needs none of them.
Measured: valleys start bare, so no stream is ready until the player plants (idle: none in 60 years); water reaches
the mouth from 1 to 59% of river cells by seed. Not chosen: a dam as its own layer over the land (one more array in
the hot water loop); animals drawn moving each frame; a dam that holds unkept; a salmon run per stream.

### D-240 Meanders 1: edge cells read a 7-cell bend and may cut to a pool below the bed (Claude-led, PR 64; D-122)
`src/sim/meander.js`, every 9th water step. Only a river's edge cells act; the bend is the turn between the 3×3-summed
heading 3 cells up and down the river; the outer bank may be cut to `MEANDER_POOL` below the bed; the land goes to the
river cell by the inner bank. Measured (`meanders.md`): 3 to 12% of the plain's river cells shift 1.2 to 1.7 cells by
Year 300 and hold there; soil kept to 1e-15; rivers and open water as before. Short of D-122's cell in 25 years: the
stream's wear refills the cut. Meanders 2 (roadmap) goes after that. Not chosen: the spec's one-cell bend (8 ways;
noise on 6- to 8-cell-wide rivers, nothing moved); cutting only to the bed (held at a cell at any rate); a faster rate
now (0.2: more cells shifted, the same hold, more bank woods lost for no more wander).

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
