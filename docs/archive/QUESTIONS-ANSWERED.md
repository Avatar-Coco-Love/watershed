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

<!-- Answered 2026-12-14 by the owner: option (a), the recommended one, by D-018 (all recommendations for PRs 69 to 73). Decision D-125 (decisions/life.md). -->
## Q-032 Trees already standing when a wetland forms (Shared: mechanics, Build 63, `systems/wetlands.md`)
Wetlands 2 stops new trees taking on a wetland, but a wood already there stays (with the novice bot, 27 to 43% of
the wetland at Year 100 lies under such trees, against 50 to 63% before). (a, recommended) they stay until they fall
of age, then marsh takes the gap (as built); (b) a wetland drowns them slowly into deadwood, as open water does;
(c) they thin faster there, a middle way.

<!-- Answered 2026-12-14 by the owner: option (a), the recommended one, by D-018 (all recommendations for PRs 69 to 73). Decision D-125 (decisions/life.md). -->
## Q-033 How do beavers leave? (Shared: mechanics, Design 65, `systems/beavers.md`)
Beavers 1 builds arrival and the dam; Beavers 2 builds what follows. (a, recommended) they eat the wood near their
pond and leave when it runs low; the dam is no longer kept, wears away, and the pond drains to rich flat ground, then
woods regrow and beavers can return decades later (a cycle); (b) they stay until a fire or a flood breaks the dam;
(c) they never leave once come.

<!-- Answered 2026-12-14 by the owner: option (a), the recommended one, by D-018 (all recommendations for PRs 69 to 73). Decision D-125 (decisions/life.md). -->
## Q-034 How many beaver colonies in a valley? (Shared: balance, Design 65, `systems/beavers.md`)
With random planting, 13 to 32 stream spots are ready by Year 10 and up to 112 by Year 60. (a, recommended) at most 3
at a time, 12+ cells apart: each one is an event you notice; (b) as many as there are ready spots 12+ cells apart
(10 or more on a wooded valley, ponds everywhere); (c) one, the valley's single colony.

<!-- Answered 2026-12-14 by the owner: option (a), the recommended one, by D-018 (all recommendations for PRs 69 to 73). Decision D-125 (decisions/life.md). -->
## Q-035 How do you invite beavers (or salmon) when the land is close? (Shared: mechanics, Design 65, D-123)
(a, recommended) a spot that is close shows a dotted ring on the map; a fourth tool, Invite, beside Plant, then a tap
on a ring brings them the next spring; (b) no new tool: the ring shows, and planting woods by it is the invitation
(they come sooner); (c) the Invite tool works on any stream, ready or not, with no rings.

<!-- Answered 2026-12-14 by the owner: option (a), the recommended one, by D-018 (all recommendations for PRs 69 to 73). Decision D-125 (decisions/life.md). -->
## Q-036 Do beaver dams stop the salmon? (Shared: mechanics, Design 65, `systems/salmon.md`)
(a, recommended) no: salmon leap a beaver dam, and a beaver pond or marsh on the run raises more young (as in real
rivers); (b) a dam blocks the run above it until the beavers leave and it wears away; (c) the player decides, a dam
can be opened with Lower (it is rebuilt next year while the beavers stay).

<!-- Answered 2026-12-14 by the owner: option (a), the recommended one, by D-018 (all recommendations for PRs 69 to 73). Decision D-125 (decisions/life.md). -->
## Q-037 Salmon in a valley whose rivers end in lakes (Shared: mechanics, Design 65, `systems/salmon.md`)
On 3 of 4 seeds measured, almost all river water ends in lakes with no outlet, so a run from the mouth reaches
almost nothing. (a, recommended) the run starts only at the mouth: opening a way from a lake to it with Lower is the
player's task, and the ring shows where it is close; (b) salmon can also start in the biggest lake (lake fish), so
every valley gets a run; (c) make lakes spill to the mouth more often (a change to the valley's shape and water).

<!-- Answered 2026-12-14 by the owner: option (a), the recommended one, by D-018 (all recommendations for PRs 69 to 73). Decision D-125 (decisions/life.md). -->
## Q-038 Should a beaver dam leak? (Shared: mechanics, Build 66, `systems/beavers.md` § built)
Built as land, a dam holds its pond: a wet spring's flood below it falls 2 to 27×, as hoped, but in a dry summer the
stream below runs thin too (the pond keeps the water; the spec hoped the stream would run longer). (a, recommended)
a dam leaks a little: a small share of the pond seeps to the stream below every step, so the stream keeps running
through a dry summer, as real dams do; (b) as built: the pond and its marsh hold the water, the stream below waits;
(c) a leak only once the pond is full.

<!-- Answered 2026-12-14 by the owner: option (a), the recommended one, by D-018 (all recommendations for PRs 69 to 73). Decision D-125 (decisions/life.md). -->
## Q-039 Beavers invited to a young wood leave within a few years (Shared: balance, Build 67, `systems/beavers.md`)
A ring shows once a streamside wood is half of what a colony needs; invited then, they eat it out in 2 to 15 years
(left alone or invited to an older wood, 20 to 60). (a, recommended) as built: an early invite gives a short pond, and
planting more first makes it last; (b) rings only where a site is ready (fewer rings, longer stays); (c) invited
colonies eat half as fast.

<!-- Answered 2026-12-14 by the owner: option (a), the recommended one, by D-018 (all recommendations for PRs 69 to 73). Decision D-125 (decisions/life.md). -->
## Q-040 A wet year's mud leaves an empty autumn every 4 years (Shared: balance, Build 68, `systems/salmon.md`)
A wet year's flood lays mud on the gravel, so that year's fish spawn nowhere and four years later no salmon come; the
gap repeats every 4 years until strays fill it (1 to 35 empty autumns in 200 years by seed). (a, recommended) as
built: the gap is the cost of a flood, shown plainly; (b) mud buries at most half the gravel, so a year is thin, never
empty; (c) once a valley has had a run, strays fill any empty year at once.

<!-- Asked and answered 2026-12-14 (Build 69): option (a), the recommended one, by D-018. Decisions D-125 and D-245. -->
## Q-041 What does inviting salmon to a red ring do? (Shared: mechanics, Build 69, `systems/salmon.md`)
On 8 seeds the way from the mouth seldom comes within a few cells of gravel it cannot reach: the lakes and cut-off
streams lie 16+ cells away, and a step just over the leap was never found. (a, recommended) the ring sits where water
off the way (a cut-off stream or a lake) is within 6 cells of it and an invite would win 6+ gravel cells; an invite
brings the fish over that strip for good and starts a run at once; (b) the ring only marks where to dig with Lower,
and an invite just brings strays sooner; (c) rings at any lake's lowest rim, however far, for a long dig.

<!-- Answered 2026-12-15 by the owner: option (a), in the order a, b, c. Decision D-252 (decisions/links.md). -->
## Q-042 Which open loop do we close first? (Shared: mechanics, Design 75, `systems/links.md`)
The map of links found three loops the valley does not close yet. (a, recommended) **woods soak the rain**: a wooded
valley has smaller floods and streams that run longer into summer, so planting tames floods (Links 1); (b) **floods
scour the beds**: a big flood clears the river beds, so bends move again and spawning gravel comes back (Links 2);
(c) **a long drought thins young woods**: grey patches after a dry spell that fires then find (Links 3, with Q-023).
Each is one Build; the others follow in the order you give. Build 76 found (b) is also the only way left to keep bends
wandering after Year 100 (D-250).

<!-- Answered 2026-12-15 by the owner: option (a). Decision D-252 (decisions/links.md). -->
## Q-043 How does a scenario run? (Shared: mechanics, Design 75, `systems/scenarios.md`)
(a, recommended) no clock against you: goals tick as the valley changes, a broken Keep is marked but play goes on,
and when every goal is done a completed screen offers Share or Keep playing; (b) a year limit: what is not done by
then is missed, and the screen shows the score; (c) both: most scenarios free, a few with a deadline in their story.
The story, names and goals of each scenario stay yours (Q-004).

<!-- Answered 2026-12-15 by the owner's run of 6 (D-251): option (a), with its "no trees die of drought alone" clause superseded by Links 3. Decision D-256 (decisions/links.md). -->
## Q-023 How often do dry years come, and how hard are they? (Shared: balance, Design 25)
(a, recommended) about one year in eleven, often in spells of two or three: spring rain halves, summer rain nearly
stops, lakes shrink and open slopes dry out, woods keep their ground damp; no trees die of drought alone; (b) single
dry years only, about one in eight, the mirror of wet years (easier to read, no spells to live through); (c) rarer and
longer: a spell of 3 to 5 years once or twice a century that also kills young trees (the "megadrought" the scenarios
mention). Some valleys meet their first dry year late (seed 1: Year 73); (c) makes that rarer still.
Three lines in `config.js` (`DRY_START`, `DRY_ON`, `DRY_YEAR_RAIN`). Built on (a) in 0.2.27: a spell's last summer has
about 20% (one dry year) to 50% (two or three) less open water than ordinary years; try `?seed=3`, Year 12.

<!-- Answered 2026-12-15 by the owner: option (a), woods shade the snow (Snowmelt 2, PR 84); (b) follows in PR 86. Decisions D-260 and D-259 (decisions/links.md). -->
## Q-044 What does Snowmelt 2 add first? (Shared: mechanics, Build 82, `systems/snowmelt.md`)
Snowmelt 1 lays snow on the heights and melts it through spring. (a, recommended) woods shade the snow: it melts
later under a closed wood, so planting the heights keeps streams running longer into summer (a new link, trees →
snow); (b) rain on snow: in a wet spring the melt comes all at once, a big flood below the peaks; (c) snowy and thin
winters drawn from the seed, as wet and dry years are.

<!-- Answered 2026-12-21 by the owner in chat: option (a), fill the lakes (Build 109). Decision D-289 (decisions/views.md). -->
## Q-048 How should new valleys get a river to the sea? (Shared: mechanics and balance, Design 105, `systems/sea.md`)
You asked that every new valley start with a river that reaches the mouth (D-284). Today 2 of 32 do by Year 10.
Measured over 32 valleys: (a, recommended) fill the lakes on the valley's way to the sea, so their beds become
meadows: 16 of 32 at Year 10 (23 by Year 60), salmon runs about 70% larger; Build 109 tries to get it to 24 of 32;
(b) cut a channel down the valley: 5 of 32, and it leaves deep gorges; (c) leave the land as it is and let the dark
arrows and the salmon notes show the way: salmon still come on every valley, on the short rivers by the bottom edge.
Old saved valleys keep their land either way. This replaces Q-010 (PR 7), which asked the same before it was measured.

## Q-052 Salmon put where you want them (Shared: mechanics; from a player, Build 113)
What should happen to salmon placed in a chosen water? (a, recommended) Invite works on any water: those in a river to
the sea start a run; those in a closed lake live there as lake salmon while its water and shade are good; (b) only in
rivers that reach the sea, and a tap elsewhere says what is missing; (c) they live anywhere, always.

## Q-053 The red dots along the banks (Owner: look; from a player, Build 113)
They mark banks the salmon fed. (a, recommended) none on the map: small fish in the water instead; (b) a soft green
edge on fed banks; (c) red dots in autumn only.

## Q-054 Do planted woods spread by themselves? (Shared: mechanics; from a player, Build 113)
Today each wood seeds its edge every year. (a, recommended) keep it, and add a Clear tool to take trees away; (b) woods
stay where planted; (c) a switch in the Menu.

Q-052 to Q-054 answered (a) by the owner, 2026-12-22: D-295, D-296.

<!-- Archived in Design 115. Answered by the owner as Q-048 (a), which replaced this one: fill the lakes, D-289. -->
## Q-010 Should the main river run through to the mouth? (Shared: mechanics, PR 7)
With few lakes (Q-009 a), deep hollows on the valley floor never fill to their rims, so on most seeds the river ends
in a chain of lakes and only 2 to 11% of the rain leaves by the mouth (filling every hollow would take 3 to 10 years
of rain and drown a fifth of the land). (a, recommended) when a valley is made, cut a gentle river line down the
valley floor so the main river always finds the mouth (new valleys only; saved ones keep their land); (b) more water
(Q-009 b), so the hollows fill and spill; (c) keep it: the chain of lakes is the valley's character, and digging the
river out is the player's first job. Measured and asked again as Q-048 (Design 105, `systems/sea.md`).

<!-- Archived in Design 115. Answered by the owner as Q-027 (a): ten strikes each dry summer, spread 1.4, D-111. -->
## Q-025 How often do fires come, and how far do they run? (Shared: balance, Design 25)
(a, recommended) two strikes each dry summer, most catching only in woods; a fire seldom takes more than a hillside
(a few hundred cells), and over a century about a quarter to a half of the woods burn once; burned ground seeds back
twice as fast as bare ground; (b) rare and big: one strike in three dry summers, but fires that can sweep a whole side
of the valley; (c) small and often: a strike most summers, wet years too, fires that stop within a few dozen cells.
Built on (a) in 0.2.28 (`FIRE_SPREAD` 1.4, measured in `fire.md`): a closed wood's fires run ~40 cells at the median,
~500 at most. Strikes land anywhere, so a small wood is seldom hit: plant widely to see one.
Fire 2 balance runs (0.2.31, `fire.md` § measured): over 300 years a century burns only 3–12% of the woods (target
25–50%), but once woods are old and joined up the largest fire is ~1,000–1,700 cells (target a few hundred). To pull
both toward (a): more strikes (`FIRE_STRIKES` 2 → 4–6) with a lower `FIRE_SPREAD` (1.4 → ~1.1). Owner's call.
Design 35 measured that pair: it shrinks the burned share further (2–8%). The choice is now Q-027.
The owner picked Q-027 (a) (D-111): 10 strikes at spread 1.4, built in 0.2.36; numbers in `fire.md` § measured.

## Q-055 What do salmon in a lake give back? (Shared: mechanics, Design 115, D-295)
Salmon in a river feed its banks, so woods there grow faster. Salmon you put in a lake do nothing for the valley yet,
though "everything is deeply connected" (D-126). (a, recommended) the same as in a river: a lake with many salmon feeds
its shore, and the trees and soil there grow a little faster; (b) nothing: they are there to be looked after and seen;
(c) a full lake sends salmon on into other water it reaches, so they spread by themselves. Nothing waits on this.

Q-055 answered (a) by the owner, 2026-12-22: D-299.

## Q-056 Should more of a careless player's salmon die out? (Shared: balance, Build 116, D-295; `STOCK_SHADE`)
Of the salmon a bot puts in at random, 79% are alive or in the run 10 years on; I had guessed 15 to 60% before measuring.
Most live because they landed in a river to the sea, where they belong. The number to turn is how much of a lake's shore needs trees.
(a, recommended) keep a quarter: those who plant the shore keep all of theirs, a bare lake still empties in 5 years; (b) 40%
of the shore: 66% live, and planted lakes fill more slowly; (c) 60%: 60% live, but 1 in 5 also dies for a player who does as told.

Q-056 answered (a), "Keep it", by the owner, 2026-12-22: D-304.

## Q-057 Should salmon you put in make the river's run grow this much sooner? (Shared: balance, Build 116, D-295; `STOCK_FISH`)
A tap puts in 20. With ten taps in Years 3 to 12 the first run comes 1.5 years sooner, but Year 30's run is about 7
times as large (2.8 times over four years together); I had set 1.5 times as the point to ask. The gravel still sets the most a
river holds: stocking only gets there sooner. (a, recommended) keep 20: the help is what the tap is for, and even 2 fish a
tap left Year 30 at 2.1 times; (b) 10: 6.9 times (2.2 over four years); (c) 5: 5.2 times (1.5), but a tap then shows hardly any fish.

Q-057 answered (a), "Keep 20", by the owner, 2026-12-22: D-304.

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

Q-058 answered (a), "Trees only", by the owner, 2026-12-22: D-303.

## Q-049 How steep should the filled lake beds fall? (Shared: balance, Build 109, `systems/sea.md`, D-290)
New valleys' filled lake beds fall toward their outlet. (a, recommended, built) 5e-4 a cell: 24 of 32 valleys have a
river from the upper valley to the sea at Year 10; 12% of the map raised; (b) 1e-3: 31 of 32, but 19% raised, some
spots by 12 contour lines (steep-looking meadows); (c) 2e-4, the spec's: gentlest, 14 of 32.
Another answer changes only valleys started after it (land 3; saved ones keep theirs, D-291).

Q-049 answered by Q-059 (a), a little steeper with curved beds (6e-4), by the owner, 2026-12-23: D-309.

## Q-059 Curved meadows, for 5% more raised land? (Shared: balance, Build 121, `systems/meadows.md`, D-307)
The meadows of new valleys are crossed by ruler-straight lines. A version with curved lines is built but off: as planned it lost
rivers (22 of 32 valleys reach the sea at Year 10, now 24). Pictures: https://claude.ai/artifact/TcsXmVP6fvhsfo45cA4XGA
(a, recommended) curved and a little steeper (6e-4 a cell): 24 of 32, as now; 25 at Year 60 (now 20); 5% more cells raised.
It answers Q-049 too; (b) curved as planned: no more land raised, 22 of 32; (c) leave the straight lines. Saved valleys keep their land.

Q-059 answered (a), curved and a little steeper, by the owner, 2026-12-23: D-309.

## Q-060 Switch the towers' fix on now? (Shared: balance, Build 122, `systems/erosion.md` § towers, D-308)
Floods pile soil into odd little towers in the lakes. A fix is built but off: pictures and numbers at https://claude.ai/artifact/DgcRpHQWZLWKZsYC6cK4wi.
(a, recommended) on now: no towers; after Year 30 as many valleys or more keep a river to the sea, but rivers wander onto a fifth less new
ground, and some valleys reach the sea later (128 valleys: 87 by Year 10, now 96); (b) wait for a second try (Build 123) that keeps
the rivers closer to today's. Either way towers in a saved valley wear down in about ten years once it is on.

Q-060 answered (b), wait for a second try, by the owner, 2026-12-23: D-310.

## Q-062 The towers' fix: on, though it missed one gate by one valley? (Shared: balance, Build 124, `systems/erosion.md` § towers, D-310, D-311)
On 128 valleys nobody had looked at, the odd one-cell towers are gone from all of them (today: in every valley). 11 of 12 checks were met. The
miss: in valleys nobody touches, 93 rivers reach the sea at Year 60, where at most 92 were allowed (today 84): one river too many. (a, recommended)
switch it on as built: more rivers to the sea is good for salmon, and a saved valley's towers go within a year; (b) a third try, about as long
as this one (it needs new valleys to judge on); (c) leave the towers as they are.
**Answered 2026-12-26 (owner): (a), on.** Build 131 switches it on, records the decision and moves this to the archive.

Q-062 answered (a), on, by the owner, 2026-12-26: D-316.

## Q-005 How long is a season? (Shared: balance)
At 1×, how many real seconds does one season last? It sets how long 500 years takes. The terrain toy uses (a) as a
placeholder. (a, recommended) 10 s: a year in 40 s, 500 years in about 33 minutes at 10×; (b) 5 s: 500 years in about
17 minutes at 10×, faster to see change, harder to watch a single flood; (c) 20 s: 500 years in about 67 minutes at 10×,
a slower, calmer valley.

Q-005 answered with a new option, 30 s (a year in 2 minutes) and a 30× speed, by the owner, 2026-12-27: D-324.

## Q-012 How fast do rivers wear the land? (Shared: balance, PR 11)
(a, recommended) over decades: the river's bed lowers about one contour line in 30 years, two in 100, and lakes slowly
silt up, so a player sees the map change within one sitting at 10×; (b) slowly, over a century or more (a third as fast:
the valley feels old and steady, changes show only in the time-lapse); (c) fast, within a few years (lively, but the
player's own shaping is soon washed away). One line in `config.js` (`EROSION_RATE`: a 3, b 1, c 10).

## Q-015 How fast do bare slopes lose their soil? (Shared: balance, PR 14)
Rain washes soil down any slope with nothing growing on it (forests come next). (a, recommended) over decades: bare rock
grows from ~4% of a new valley to ~14% in 30 years and ~20% in 50, so planting soon pays; (b) slowly (a third as fast:
~7% in 30 years, a gentle start); (c) fast (3×: ridges strip within a few decades). One line (`SOIL_WASH_RATE`).

## Q-022 How much silt does a flood leave on the plain? (Shared: balance, PR 21)
In a wet year, slow flood water beside a river leaves new soil (it comes from beyond the valley). (a, recommended) a
little each flood: over a century the wettest plain and river-fed lakes rise up to about a contour step, the rest a
skin you see on the Soil sheet; (b) a third of that (silt is barely seen within a sitting); (c) three times or more
(each flood visibly raises the plain; lakes beside rivers fill within a century or two). One line (`SILT_RATE`).

Q-012, Q-015 and Q-022 answered together by the owner, 2026-12-27: all of the land's wear about 3 times slower a year: D-325.
