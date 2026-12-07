# Open questions

Only open questions live here. Each one has options with Claude's recommendation first. When answered, it becomes a
D-xxx decision and its line moves word for word to `archive/QUESTIONS-ANSWERED.md`.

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

## Q-006 Starting over, and more than one valley? (Shared: mechanics)
The game now keeps one valley. How does a player start again or try another? (a, recommended) a "New valley" button in a
small menu, with a confirm step, that replaces the one save; (b) a few save slots, each a sheet you can return to;
(c) leave it to the address (`?seed=`), as today, until scenarios arrive.

## Q-007 Where does water leave the valley? (Shared: mechanics)
Rain has to go somewhere. (a, recommended) only the bottom edge is open, as the valley's mouth: one river leaves there,
and the other edges are ridges that hold water in; (b) every edge is open, so water can drain off any side (more small
streams, fewer lakes); (c) the mouth plus any low gap in the side ridges, found from the land itself.

## Q-008 How does rain change through the year? (Shared: balance)
(a, recommended) spring wettest, autumn wet, winter middling, summer driest (1.0 / 0.4 / 0.8 / 0.6 of the spring
rain), the same each year until floods and droughts arrive; (b) the same rain every season (simpler, but the seasons
change nothing yet); (c) each year drawn at random around that pattern from the start, so some years are wet and some dry.

## Q-009 How much of the valley is lake? (Shared: balance)
About 200 hollows in each valley could hold water; filled, they would cover about a seventh of the land.
(a, recommended) a few lakes: evaporation keeps small hollows as damp ground, and about 2 to 5% of the valley is open
water in spring, mostly in a few big basins; (b) a land of lakes: most hollows fill (about 10 to 15% water);
(c) almost dry: only the river and one or two lakes, so every pond the player makes stands out.

## Q-010 Should the main river run through to the mouth? (Shared: mechanics, PR 7)
With few lakes (Q-009 a), deep hollows on the valley floor never fill to their rims, so on most seeds the river ends
in a chain of lakes and only 2 to 11% of the rain leaves by the mouth (filling every hollow would take 3 to 10 years
of rain and drown a fifth of the land). (a, recommended) when a valley is made, cut a gentle river line down the
valley floor so the main river always finds the mouth (new valleys only; saved ones keep their land); (b) more water
(Q-009 b), so the hollows fill and spill; (c) keep it: the chain of lakes is the valley's character, and digging the
river out is the player's first job.

## Q-011 Should CLAUDE.md's PR cap mention D-010? (Owner: how we work, Audit 10)
CLAUDE.md's work loop says "up to **3 PRs** this conversation (hard cap, D-004)", but D-010 lets you name the count
for a run (you asked for 6). `ORCHESTRATION.md` already says so; CLAUDE.md does not. (a, recommended) change the line
to "up to 3 PRs, or the count you name (D-004, D-010)"; (b) leave CLAUDE.md as is (D-010 lives in the decisions file).

## Q-012 How fast do rivers wear the land? (Shared: balance, PR 11)
(a, recommended) over decades: the river's bed lowers about one contour line in 30 years, two in 100, and lakes slowly
silt up, so a player sees the map change within one sitting at 10×; (b) slowly, over a century or more (a third as fast:
the valley feels old and steady, changes show only in the time-lapse); (c) fast, within a few years (lively, but the
player's own shaping is soon washed away). One line in `config.js` (`EROSION_RATE`: a 3, b 1, c 10).

## Q-013 Does land you shape wear like any other? (Shared: mechanics, PR 11)
(a, recommended) yes: the river wears a bank you raise and deepens a channel you dig, so working with the water pays
and fighting it costs; (b) shaped land holds firm for some years, then wears like the rest; (c) your land never wears,
only the valley's own (easier, but the river can't answer you). (a) needs nothing; (b) and (c) need the game to
remember which cells you shaped (a save change).

## Q-014 How often do wet years come, and how big are they? (Shared: balance, PR 12)
A wet year rains harder, so the rivers rise and spread over the flat ground beside them and lakes swell; it shows the
player where the water goes, and the extra flow cuts and lays down more soil. (a, recommended) about one year in eight,
with spring rain ×3 and autumn ×2: a few floods a century, each plain to see (rivers ~2× wider for a year);
(b) rare and big: one year in twenty, spring ×5 and autumn ×3 (a flood is an event the player remembers);
(c) every year a little different (rain ±30%), with the odd wet one as in (a): the valley never quite settles.
One line each in `config.js` (`WET_YEAR_CHANCE`, `WET_YEAR_RAIN`); (c) adds one more.

## Q-015 How fast do bare slopes lose their soil? (Shared: balance, PR 14)
Rain washes soil down any slope with nothing growing on it (forests come next). (a, recommended) over decades: bare rock
grows from ~4% of a new valley to ~14% in 30 years and ~20% in 50, so planting soon pays; (b) slowly (a third as fast:
~7% in 30 years, a gentle start); (c) fast (3×: ridges strip within a few decades). One line (`SOIL_WASH_RATE`).

## Q-016 What soil does a new valley start with? (Shared: mechanics, PR 14)
(a, recommended) whole and bare: deep soil on gentle ground, thin on steep, rock on cliffs, nothing growing yet;
(b) a grass cover everywhere that halves the wash until fire or floods strip it (a new plant layer to build);
(c) already worn: thin soil and bare ridges, so healing the valley is the game from the first minute (fits Q-004's scenario).

## Q-017 When you raise or lower land, what moves: rock or soil? (Shared: mechanics, PR 14)
(a, recommended) rock: the soil rides on top, so shaping never strips or buries soil; (b) raised land is bare rock and
lowering digs the soil away first (shaping costs soil); (c) raised land is all loose soil (it washes fast until held).
