# Decisions: M3, life in the river (D-120+ game picks; Claude's code picks share D-2xx with `tech.md`)

Wetlands, meanders, beavers and salmon (D-112). Split from `design.md` (near its cap) in PR 62; newest first.
D-238 to D-240 (wetlands and meanders code picks) moved to `life-water.md` in PR 68.
D-244 (Salmon 1's code picks): `archive/decisions-life-244.md` (Build 131). D-241 (beavers and salmon specs): `archive/decisions-life-241.md` (Build 141).

### D-323 The beaver circles show only while placing beavers, and stay put for years (owner, 2026-12-27)
From the owner's girlfriend's play: circles came and went within a season, and a tap could bring nothing. Built in Build 141 (`systems/beaver-rings.md`). Not chosen: a soft tint with no
circles; always on, but steady. Claude-led with it: the red salmon circles do the same with Salmon; how long a circle stands and when it gives way; every circle tapped is kept.

### D-322 Only the player's own beavers count against the three places (owner, 2026-12-27)
"Only yours count": up to 3 colonies the player invited, and apart from them up to 3 that came by themselves. **Supersedes** the cap of 3 for all in D-125 (Q-034 a). Beavers in a
valley saved before this count as come by themselves, so it opens with all 3 places free. Not chosen: raise the cap to 6; keep 3.

### D-317 Beavers are drawn to be seen: a swimming beaver, a bigger dam and lodge, news that points (owner, 2026-12-26)
The owner's partner saw no beavers anywhere. The rules work (`systems/beaver-look.md` § found); the marks are tiny. From mock-ups, the owner chose: a small
brown beaver with a pale outline, swimming slowly in the pond; a log-like dam and a domed lodge that grow with zoom; beaver news that points to the spot.
The look is **Confirmed** from the mock-up. Built in Build 132. Supersedes D-241's "not chosen: animals drawn moving each frame". Not chosen: only bigger
marks; leaving it as it is; a smaller, quieter beaver; a one-colour ink silhouette.

### D-126 Everything is deeply connected: a Confirmed pillar, and Design 75 maps the links (owner, 2026-12-14)
In the owner's words: "Everything in the game is deeply connected: an evolving, interactive ecosystem that responds to
itself and to player input." Added to `VISION.md` as Confirmed. Design 75 maps every link between systems (trees,
soil, water, floods, wetlands, fire, beavers, salmon, meanders, sound), finds the loops not yet closed, and specs them
as the next builds. Meanders 2 serves it where the spec already allows (D-247). Set in the same conversation: Sound 1
(72) carries the mute control too; Sound 2 (73) keeps event sounds and volume (was: mute and volume in 73, D-124).
Also (owner, same day): **Scenarios** come after Sound, each from a different valley with goals that tick themselves
(Reach, Hold, Keep: Proposed), a goal card, a scenario list and a completed screen with a before/after share picture
(`ROADMAP.md`; names, story and goals stay the owner's, Q-004); Design 75 specs it in `systems/scenarios.md`.
Not chosen: leaving it with pillar 1 (Proposed), or one more system before the links are mapped.

### D-125 Q-032 to Q-041 answered with the recommended option (owner, 2026-12-14; D-018)
Confirmed: standing trees stay when a wetland forms (Q-032 a); beavers eat out their wood and leave, then may return
(Q-033 a); at most 3 colonies (**superseded by D-322**), 12+ cells apart (Q-034 a); rings and an Invite tool (Q-035 a); salmon leap dams and
ponds rear young (Q-036 a); the run starts only at the mouth, opening a lake is the player's task (Q-037 a); **a dam
leaks a little** (Q-038 a: not built yet, on the roadmap); early invites give short stays (Q-039 a); a flood's empty
autumn stays (Q-040 a); a salmon invite brings the fish over the strip by its ring (Q-041 a). Not chosen: each (b), (c).

### D-124 The rest of the run of 6: Audit 70, Meanders 2, then Sound 1 and 2 (owner, 2026-12-14)
The run is 68 Salmon 1, 69 Salmon 2, 70 Audit, 71 Meanders 2, 72 Sound 1, 73 Sound 2. Sound is Web Audio made in
code, no audio files (D-200): Sound 1 is ambient wind, rain and river that follow the map; Sound 2 is event sounds
(fire, flood, beavers, salmon) and a mute and volume control. Aim: lots to see and hear for a new player. Not chosen
for 72 and 73: a year-500 time-lapse, snowmelt, the first scenario.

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
