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

## Q-042 Which open loop do we close first? (Shared: mechanics, Design 75, `systems/links.md`)
The map of links found three loops the valley does not close yet. (a, recommended) **woods soak the rain**: a wooded
valley has smaller floods and streams that run longer into summer, so planting tames floods (Links 1); (b) **floods
scour the beds**: a big flood clears the river beds, so bends move again and spawning gravel comes back (Links 2);
(c) **a long drought thins young woods**: grey patches after a dry spell that fires then find (Links 3, with Q-023).
Each is one Build; the others follow in the order you give. Build 76 found (b) is also the only way left to keep bends
wandering after Year 100 (D-250).

## Q-043 How does a scenario run? (Shared: mechanics, Design 75, `systems/scenarios.md`)
(a, recommended) no clock against you: goals tick as the valley changes, a broken Keep is marked but play goes on,
and when every goal is done a completed screen offers Share or Keep playing; (b) a year limit: what is not done by
then is missed, and the screen shows the score; (c) both: most scenarios free, a few with a deadline in their story.
The story, names and goals of each scenario stay yours (Q-004).
