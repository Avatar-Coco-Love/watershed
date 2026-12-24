# Decisions: M3 wetlands and meanders, Claude's code picks (D-245 to D-250, D-261, D-273; D-238 to D-240 archived)

Moved word for word from `life.md` (near its cap) in PR 68; newest first. The owner's M3 decisions stay in `life.md`.

### D-273 Build 93: bends do not slow after Year 100; the count did. Play unchanged (Claude-led code and tools; D-261, D-269)
Measured (`meanders.md` § Build 93; 256², seeds 1 to 4, 300 years, novice and idle, against 0.3.92): the bend speed
counted cells moved onto since ONE course (Year 20 or 100); once a river lies a width off it, that count stops
growing, so a steady river read as slowing (Years 100 to 300: mean 0.23, 3 of 8 at 0.5+). Counted per 25-year window
(`tools/bend-speed.cjs`): mean 1.27 cells to Year 100, 1.51 after; 7 of 8 runs 0.5+ after (D-249 asked 6 of 8),
banks cut a pass 8 to 24 with no fall; every river keeps moving off its Year-100 course (Years 150 to 300). No play
change. Not chosen: a faster rate or either switch (D-250, D-261: nothing to fix); dropping the old count (kept,
labelled, for comparison). Open: the net drift beyond the before-valley's own wander stays small (about 0.3 cells).

### D-261 Build 83: on the scoured beds neither switch helps either; both stay off, the Debt line closes (Claude-led code; D-250, D-255)
Measured (`meanders.md` § Build 83; 256², seeds 1 to 4, 300 years, novice and idle, against 0.3.82): bend speed
Years 100 to 300 as built −0.23 to 1.11 (mean 0.40), 0.5+ on 3 of 8; `MEANDER_BEACH` 1: mean 0.26, 1 of 8;
plus `MEANDER_ALONG` 1: mean 0.30, 3 of 8, rivers up to 0.8 points narrower, fewer gravel cells on 3 of 4 novice runs.
D-249 asked 6 of 8. Both stay in the code, off (0); no third retry is planned. Since Links 2 the beds hold half the
soil, so the beds alone no longer explain the slowing. Not chosen: shipping either (no gain); a faster rate (Meanders 2).

### D-250 Build 76: neither try keeps bends travelling; both stay off, the beds wait on a flood scour (Claude-led code; supersedes D-249's plan)
Measured (`meanders.md` § Build 76): a beach capped `MEANDER_POOL` under its inner bank, its surplus carried
`MEANDER_REACH` cells down (`MEANDER_BEACH`), passed 0 of 8 runs; with the scour reading the bed up and down the river
too (`MEANDER_ALONG`), 2 of 8 with rivers 2.8 points narrower (D-249 asked 6 of 8, within 1.5). The beds fill as much
with no bends at all: the wash fills them. Both kept in the code, off (0), for `--set` trials after Links 2. Not
chosen: shipping either (no gain, a cost to rivers); a stronger beach cap (it moves soil, not out of the bed).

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

### D-308 The towers' fix built, not switched on (Claude: code, Build 122; B-032, Q-060)
No towers in 32 valleys, but two gates missed (`systems/erosion.md` § towers). Not chosen: leaving out the look that failed;
the soil allowed up to the river's edge only (bends 20% weaker); wearing towers down after they rise (the cause stays).

### D-310 The towers' fix waits for a second try (owner, 2026-12-23; Q-060 b)
It stays off until a version passes its gates (Build 124, `ROADMAP.md` M3). Not chosen: (a) on now.

D-238 to D-240: `archive/decisions-life-water-238-240.md` (moved word for word in Build 76).
