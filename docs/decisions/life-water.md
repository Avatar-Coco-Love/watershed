# Decisions: M3 wetlands and meanders, Claude's code picks (D-238 to D-240, D-245 to D-249)

Moved word for word from `life.md` (near its cap) in PR 68; newest first. The owner's M3 decisions stay in `life.md`.

### D-249 Bends settle because the beds fill; Build 76 keeps the beaches from filling them (Claude-led code, Design 75; D-122, D-247)
Probed in Design 75 (`meanders.md` § why bends settle): not rock; bed soil doubles by Year 150 and 70 to 95% of each
decade's cut comes back. Build 76 tries, in order, measured with `tools/meander-run.cjs` (8 runs, 300 years): a beach
that stops `MEANDER_POOL` under the inner bank, its surplus carried `MEANDER_REACH` cells downstream; then the scour
reading the bed up and down the river too. Pass: bend speed 0.5+ cells in 25 years after Year 100 on 6 of 8 runs,
rivers within 1.5 points, soil kept exactly, cost under +10%; gravel cells reported. Not chosen here: a flood that
scours the beds (a new link, the owner's pick: Q-042); a faster rate (Meanders 2 tried 2: little more).

### D-248 A kept dam leaks 0.05 a step from just above each of its cells to just below (Claude-led code, PR 74; Q-038 a)
The owner chose a leaking dam (D-125). Each water step, each cell of a kept dam passes `BEAVER_LEAK` of the water in
the cell just upstream to the cell just downstream; water only moves. Measured (`beavers.md` § a leaking dam): 0.05
raises dry-summer flow below dams 2 to 4× on half the valleys and keeps the ponds; 0.02 hardly showed; 0.1 drained most
ponds. Not chosen: leaking only once the pond is full (Q-038 c, not picked); a share of the whole pond (a flood fill
each step, cost); leaking into the dam cell itself (water would run back into the pond as much as on); left dams leaking.

### D-247 Meanders 2: the outer edge is scoured as well as the bank, and cut harder (Claude-led code, PR 71; D-122, D-126)
The soil wash refilled each cut (1.08 back of 1.07 cut, seed 1). Each pass now also scours the river's outer-edge cell
to `MEANDER_POOL` below the lowest bed across the river, onto the beach (`MEANDER_SCOUR` 1), and cuts harder
(`MEANDER_RATE` 1, `MEANDER_SHARE` 1, `MEANDER_POOL` 0.004). Measured (`meanders.md`): 0.4 to 3.7 cells in 25 years
by Year 50, then slowing to about 0 after Year 100; moved river cells 2.6 to 3.5 cells off by Year 300 (was 1.2 to
1.7); oxbows 0 to 5 (before 0 to 2), and more marsh in old channels on 5 of 8 runs (D-126: links within the spec).
Not chosen: turning the wash off under rivers (touches soil, silt and lakes valley-wide); pool 0.008 (rivers 1.2
points narrower); rate 2 (little gain, more wood lost); a memory of fresh cuts (one more layer to save).

### D-246 A save keeps the season-long flow, the red rings and the fed banks (Claude-led code, Audit 70; B-018)
The flow (`fx`, `fy`: what tells a river from a trickle) was never saved, so a reload started each river at no flow
for a season: a load in late summer found no gravel at the run (seed 1, Year 24: 540 spawners → 0), and dam sites and
invites missed their streams. `SAVE_FORMAT` 11 keeps it as two Uint16 layers of its signed square root up to
`FLOW_SAVE_MAX` (within 1% above a tenth of `RIVER_FLOW`), with the red rings (cells) and the fed banks (one bit a
cell); a save without it takes the plain mean of its steps since the load (over a third of the flow from the first
step, not 1/30). Cost: ~350 KB more (1.05 → 1.41 MB grown), the autosave's write slice 21 → 28 ms and the hide save
92 → 143 ms at 4×. Not chosen: settling the flow on load with 30 steps on a copy (~1 s in the Worker on a phone, and
still not the flow as it was); keeping it sparse (54% of cells run over a tenth of `RIVER_FLOW`); 8 bits (~9% steps
at `RIVER_FLOW`, where gravel and dam sites are judged).

### D-245 Salmon 2: rings tried as if invited, an invite joins the water near it, banks fed by the run's share (Claude-led code, PR 69)
On Q-035 a, Q-037 a and Q-041 a. Once a year (`fishRings`, at the run): sites where the way climbed again with steps up
to `SALMON_STEP` leaves it, and the way cell nearest each patch of water off the way within `SALMON_NEAR` (6); the best
12 are tried as if invited and kept if that wins 6+ gravel cells, 3 at most, 10 apart. An invite (`forest.fishInvite`,
format 10) joins the water within 6 cells of the ring once the way reaches it, and brings strays only when no fish came
for 4 years. Fed banks: land within 2 cells of the spawning gravel, soil 0.0002 and growth 0.1 × c(1 − c) a year at a
full run, kept through an empty autumn; drawn as red dots, one per 9 px. Not chosen: a step lift at the ring only (on
8 seeds no step just over the leap had gravel above, so it opened nothing); `SALMON_NEAR` 3 (rings on 1 seed in 8);
rings from raw gravel counts (cut-off fragments of 2 cells won none); strays on every empty autumn once invited (it
undid Q-040 a); rings worked out every season (30 to 100 ms in the Worker).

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
