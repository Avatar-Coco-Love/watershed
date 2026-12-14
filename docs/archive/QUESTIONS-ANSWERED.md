# Answered questions

Moved here word for word from `QUESTIONS.md` once answered; the answer is a decision (D-xxx) named above each one.
Grep it; never read it whole.

<!-- Answered 2026-12-07 by the owner: option (a). Decision D-106 (decisions/design.md). -->
## Q-006 Starting over, and more than one valley? (Shared: mechanics)
The game now keeps one valley. How does a player start again or try another? (a, recommended) a "New valley" button in a
small menu, with a confirm step, that replaces the one save; (b) a few save slots, each a sheet you can return to;
(c) leave it to the address (`?seed=`), as today, until scenarios arrive.

<!-- Answered 2026-12-10 by the owner: option (a). Decision D-015 (decisions/process.md). -->
## Q-026 Share one message for both Learn steps? (Owner: how we work, Design 35)
M1's message (`playtests/m1.md`) was never sent, and the build has grown since. (a, recommended) send only M2's
message (`playtests/m2.md`): the current build plays the water too, so its results close both Learn steps; (b) send
M1's message first, then M2's a week later (two rounds of results, slower); (c) wait to share until the first scenario
gives the game a goal (Q-004), and close both Learn steps on it.

<!-- Answered 2026-12-10 by the owner: option (a). Decision D-111 (decisions/design.md). -->
## Q-027 Fire balance: more of the woods burning, or smaller fires? (Shared: balance, Design 35)
Q-025 (a) planned two things: a century burns a quarter to a half of the woods, and a fire seldom runs past a hillside
(a few hundred cells). Measured, they pull against each other: the share burned comes mostly from the big fires, so
smaller fires mean less burned, however many strikes. Two numbers set it: strikes per dry summer (now 2) and spread
(now 1.4). At 256², 2 seeds × 200 years, the second century (woods grown and joined up; novice / idle bot):
(a, recommended) **more strikes, same spread (10, 1.4):** 28% / 25% of the woods burn a century (the plan), fire in
12–14 years a century, the biggest fire ~900–970 cells (~1.5% of the valley: a valley side, not a hillside). Loss you
feel (pillar 4), fires worth watching. (b) **more strikes, less spread (10, 1.2):** fires stay a hillside (~280–320
cells) and come as often, but only 6–7% of the woods burn: little loss. (c) **keep as now (2, 1.4):** 5–7% burns, the
biggest ~460–1,100 cells (PR 31, 10 seeds). Quick runs at 128² agree: 5 strikes with 1.1 to
1.25 spread gave 3–25%, and the less spread, the less burned. Your pick is built and measured at 10 seeds in Fire 3.

<!-- Answered 2026-12-10 by the owner: option (a). Decision D-112 (decisions/design.md). -->
## Q-028 What does M3 hold? (Shared: mechanics and roadmap order, Design 35)
M2 (soil, forest, dry years, fire, seasons) is built; only its Learn step is left. (a, recommended) **Life in the
river:** wetlands where water stands slow, then beavers that arrive when a stream is ready (Q-002 a), then salmon:
the pitch's next promises (D-100), each feeding the others through water and soil; (b) **the first scenario**
(Q-004, your story): a goal and an ending before more systems; (c) **the river itself:** meanders, snowmelt floods,
an erosion sheet: deeper water before new life. Shores 1 and 2 (drawing, Claude-led) go first whichever you pick.

<!-- Answered 2026-12-14 by the owner: option (a). Decision D-123 (decisions/life.md). -->
## Q-002 Animals as tools or as life? (Shared)
Do you place beavers and salmon, or do they arrive when the land is ready? (a, recommended) they arrive on their own when the
conditions are right, and you can invite one when it's close; (b) you place them like tools; (c) both, by scenario.

<!-- Answered 2026-12-14 by the owner: option (a). Decision D-122 (decisions/life.md). -->
## Q-029 Should rivers swing sideways (meanders), and how fast? (Shared: mechanics and balance, Design 45, `systems/meanders.md`)
Rivers would eat the outside of each bend on the plain and build the inside, cutting off loops as ponds. (a,
recommended) slow: a bend moves about a cell in 25 years, the floor reshapes over a 500-year game; (b) lively: a
cell in 5 years, bends move within a sitting at 10× and bank woods fall in often; (c) not yet: keep rivers fixed
until wetlands and beavers, which need a steady channel, are in.

<!-- Answered 2026-12-14 by the owner: option (a). Decision D-121 (decisions/life.md). -->
## Q-030 What does a wetland do? (Shared: mechanics, Design 45, `systems/wetlands.md`)
M3 starts with wetlands where water stands slow (D-112). (a, recommended) a sponge and a firebreak: it holds water
so streams below run longer into a dry summer, catches twice the flood silt, does not burn, and trees do not take on
it; (b) a mark first: drawn as marsh tufts, changing nothing until you have seen where they form; (c) only with
beavers: no wetlands until a beaver dam makes one (Q-002).

<!-- Answered 2026-12-14 by the owner: option (a). Decision D-120 (decisions/life.md). -->
## Q-031 May M3 start before M2's share results come back? (Owner: order, Design 45; D-112, D-015)
D-112 puts M3 after M2's Learn step, which waits on sharing `playtests/m2.md`. After Builds 46 to 48 there is little
ready work that needs nothing from you. (a, recommended) yes: start Wetlands 1 once Q-030 is answered, and fold in
the share results when they come; (b) no: wait for the results, and do small fixes and debt until then.
