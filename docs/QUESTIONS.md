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

## Q-049 How steep should the filled lake beds fall? (Shared: balance, Build 109, `systems/sea.md`, D-290)
New valleys' filled lake beds fall toward their outlet. (a, recommended, built) 5e-4 a cell: 24 of 32 valleys have a
river from the upper valley to the sea at Year 10; 12% of the map raised; (b) 1e-3: 31 of 32, but 19% raised, some
spots by 12 contour lines (steep-looking meadows); (c) 2e-4, the spec's: gentlest, 14 of 32.
Another answer changes only valleys started after it (land 3; saved ones keep theirs, D-291).

## Q-047 Today's valley: one save or its own? (Shared: mechanics, Build 102, `systems/today.md`)
(a, recommended, built) one save, as now: Today's valley replaces your valley after the same confirm as New valley;
(b) its own save beside your valley, so you can play today's and come back to yours (a menu row to switch, a bigger
save on the phone).

## Q-050 A Keep that is not met at the very start? (Shared: mechanics, Build 111, `systems/scenarios.md`, D-292)
A Keep is a goal like "never let bare rock pass a fifth". What if the valley starts on the wrong side of it (rivers, for
one, take a few seasons to fill)? (a, recommended, built) it waits: it begins the first time it is met and can break only
from then on, and the scenario is not complete until it has begun; (b) it breaks in the first season, so every
scenario must start with its Keeps already met. Nothing uses goals yet, so either is free to change.

## Q-051 A goal with a year on it ("by Year 100"), and the year passes? (Shared: mechanics, Build 111, D-292)
You chose no clock against the player (D-252). (a, recommended, built) the goal is marked late but stays open: it can
still tick, stamped with its year, and the scenario can still be completed; (b) it closes for good, and the scenario
cannot be completed; (c) goals never carry a year.

## Q-056 Should more of a careless player's salmon die out? (Shared: balance, Build 116, D-295; `STOCK_SHADE`)
Of the salmon a bot puts in at random, 79% are alive or in the run 10 years on; I had guessed 15 to 60% before measuring.
Most live because they landed in a river to the sea, where they belong. The number to turn is how much of a lake's shore needs trees.
(a, recommended) keep a quarter: those who plant the shore keep all of theirs, a bare lake still empties in 5 years; (b) 40%
of the shore: 66% live, and planted lakes fill more slowly; (c) 60%: 60% live, but 1 in 5 also dies for a player who does as told.

## Q-057 Should salmon you put in make the river's run grow this much sooner? (Shared: balance, Build 116, D-295; `STOCK_FISH`)
A tap puts in 20. With ten taps in Years 3 to 12 the first run comes 1.5 years sooner, but Year 30's run is about 7
times as large (2.8 times over four years together); I had set 1.5 times as the point to ask. The gravel still sets the most a
river holds: stocking only gets there sooner. (a, recommended) keep 20: the help is what the tap is for, and even 2 fish a
tap left Year 30 at 2.1 times; (b) 10: 6.9 times (2.2 over four years); (c) 5: 5.2 times (1.5), but a tap then shows hardly any fish.

## Q-058 Should lake salmon feed the soil of their shore, or only its trees? (Shared: balance, Build 119, D-299)
You chose the same feeding as in a river: a little soil and faster trees. Built and measured: the woods by those lakes are
19% thicker by Year 30. But the soil slowly raises the shore, and the lakes shrink:
| Years 70 to 100 | Lake size (middle lake) | Woods by the lakes |
| --- | --- | --- |
| Soil and trees, as in a river | 10% smaller | 9% thicker |
| Trees only | no smaller | 6% thicker |

(a, recommended) trees only: nearly all of the gain (16% by Year 30) and the lakes keep their size; (b) soil and trees, as built: lakes
filling in over centuries is true to nature, but a full, cared-for lake would slowly lose its own water; (c) no feeding by lakes.
The river's run in Year 30 was also over the line I had set (1.35 times; one valley of 32 made nearly all of it). I'd change nothing for that.
