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

## Q-026 Share one message for both Learn steps? (Owner: how we work, Design 35)
M1's message (`playtests/m1.md`) was never sent, and the build has grown since. (a, recommended) send only M2's
message (`playtests/m2.md`): the current build plays the water too, so its results close both Learn steps; (b) send
M1's message first, then M2's a week later (two rounds of results, slower); (c) wait to share until the first scenario
gives the game a goal (Q-004), and close both Learn steps on it.

## Q-028 What does M3 hold? (Shared: mechanics and roadmap order, Design 35)
M2 (soil, forest, dry years, fire, seasons) is built; only its Learn step is left. (a, recommended) **Life in the
river:** wetlands where water stands slow, then beavers that arrive when a stream is ready (Q-002 a), then salmon:
the pitch's next promises (D-100), each feeding the others through water and soil; (b) **the first scenario**
(Q-004, your story): a goal and an ending before more systems; (c) **the river itself:** meanders, snowmelt floods,
an erosion sheet: deeper water before new life. Shores 1 and 2 (drawing, Claude-led) go first whichever you pick.
