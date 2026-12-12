# Open questions

Only open questions live here. Each one has options with Claude's recommendation first. When answered, it becomes a
D-xxx decision and its line moves word for word to `archive/QUESTIONS-ANSWERED.md`.
Simulation questions (water, erosion, floods, soil, forest) live in `QUESTIONS-SIM.md`, split by topic in Design 15.

## Q-001 What can the player do? (Shared)
How do you act on the valley? Options: (a, recommended) a few "hands": raise/lower land, plant, and later water and fire
tools, each unlocked by what the valley has grown; (b) all tools from the start; (c) seeds only: you plant life and life does the rest.

## Q-002 Animals as tools or as life? (Shared)
Do you place beavers and salmon, or do they arrive when the land is ready? (a, recommended) they arrive on their own when the
conditions are right, and you can invite one when it's close; (b) you place them like tools; (c) both, by scenario.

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

## Q-030 What does a wetland do? (Shared: mechanics, Design 45, `systems/wetlands.md`)
M3 starts with wetlands where water stands slow (D-112). (a, recommended) a sponge and a firebreak: it holds water
so streams below run longer into a dry summer, catches twice the flood silt, does not burn, and trees do not take on
it; (b) a mark first: drawn as marsh tufts, changing nothing until you have seen where they form; (c) only with
beavers: no wetlands until a beaver dam makes one (Q-002).

## Q-031 May M3 start before M2's share results come back? (Owner: order, Design 45; D-112, D-015)
D-112 puts M3 after M2's Learn step, which waits on sharing `playtests/m2.md`. After Builds 46 to 48 there is little
ready work that needs nothing from you. (a, recommended) yes: start Wetlands 1 once Q-030 is answered, and fold in
the share results when they come; (b) no: wait for the results, and do small fixes and debt until then.
