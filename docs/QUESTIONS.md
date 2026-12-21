# Open questions

Only open questions live here. Each one has options with Claude's recommendation first. When answered, it becomes a
D-xxx decision and its line moves word for word to `archive/QUESTIONS-ANSWERED.md`.
Simulation questions (water, erosion, floods, soil, forest) live in `QUESTIONS-SIM.md`, split by topic in Design 15.

## Q-001 What can the player do? (Shared)
How do you act on the valley? Options: (a, recommended) a few "hands": raise/lower land, plant, and later water and fire
tools, each unlocked by what the valley has grown; (b) all tools from the start; (c) seeds only: you plant life and life does the rest.

## Q-003 How big is a valley? (Shared)
(a, recommended) one screen-and-a-half on a phone, about 256×256 cells, zoom to see the detail; (b) a large valley that scrolls
(512×512+), harder on phones; (c) a few sizes to pick from.

## Q-004 The first scenario (Owner: story)
What story does the first scenario tell? Options to start the thinking: (a, recommended) "The Bare Valley": a clear-cut,
eroded valley, bring the river back to life in 100 years; (b) "The Dam Comes Down": an old dam is removed, guide what happens;
(c) your own idea.

## Q-005 How long is a season? (Shared: balance)
At 1×, how many real seconds does one season last? It sets how long 500 years takes. The terrain toy uses (a) as a
placeholder. (a, recommended) 10 s: a year in 40 s, 500 years in about 33 minutes at 10×; (b) 5 s: 500 years in about
17 minutes at 10×, faster to see change, harder to watch a single flood; (c) 20 s: 500 years in about 67 minutes at 10×,
a slower, calmer valley.

## Q-011 Should CLAUDE.md's PR cap mention D-010? (Owner: how we work, Audit 10)
CLAUDE.md's work loop says "up to **3 PRs** this conversation (hard cap, D-004)", but D-010 lets you name the count
for a run (you asked for 6). `ORCHESTRATION.md` already says so; CLAUDE.md does not. (a, recommended) change the line
to "up to 3 PRs, or the count you name (D-004, D-010)"; (b) leave CLAUDE.md as is (D-010 lives in the decisions file).

## Q-020 A title screen on first launch? (Shared: UI and mechanics, Design 15, `systems/menu.md`)
(a, recommended) no: the valley opens straight away, with the hints, and the Menu holds the rest (play in one tap);
(b) a title plate over the map on the very first visit only, with one "Begin" button; (c) the menu opens on every launch.

## Q-045 A line of story on the share picture? (Owner: story, Design 85, `systems/timelapse.md`)
The Year-500 share picture (PR 87) shows the valley now, a strip of earlier years and plain facts (seed, year, woods,
wetlands, salmon run). Should it also tell the valley's story in words? (a, recommended) not yet: facts only until
the scenarios have their story (Q-004); (b) one line naming the valley's biggest moment, from lines you write
("Year 212: the great fire"); (c) your own idea. PR 87 ships with (a)'s facts; nothing waits on this.

## Q-046 Today's valley: whose midnight? (Shared: mechanics, Build 102, `systems/today.md`)
(a, recommended, built) the UTC date: the whole world has the same valley at the same moment; it changes at 09:00 in
Tokyo and 16:00 (the day before) in Los Angeles; (b) each player's own midnight: "today" matches the phone's
calendar, but two friends on different continents can be on different valleys for part of a day.

## Q-047 Today's valley: one save or its own? (Shared: mechanics, Build 102, `systems/today.md`)
(a, recommended, built) one save, as now: Today's valley replaces your valley after the same confirm as New valley;
(b) its own save beside your valley, so you can play today's and come back to yours (a menu row to switch, a bigger
save on the phone).

## Q-048 How should new valleys get a river to the sea? (Shared: mechanics and balance, Design 105, `systems/sea.md`)
You asked that every new valley start with a river that reaches the mouth (D-284). Today 2 of 32 do by Year 10.
Measured over 32 valleys: (a, recommended) fill the lakes on the valley's way to the sea, so their beds become
meadows: 16 of 32 at Year 10 (23 by Year 60), salmon runs about 70% larger; Build 109 tries to get it to 24 of 32;
(b) cut a channel down the valley: 5 of 32, and it leaves deep gorges; (c) leave the land as it is and let the dark
arrows and the salmon notes show the way: salmon still come on every valley, on the short rivers by the bottom edge.
Old saved valleys keep their land either way. This replaces Q-010 (PR 7), which asked the same before it was measured.
