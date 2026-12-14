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

## Q-032 Trees already standing when a wetland forms (Shared: mechanics, Build 63, `systems/wetlands.md`)
Wetlands 2 stops new trees taking on a wetland, but a wood already there stays (with the novice bot, 27 to 43% of
the wetland at Year 100 lies under such trees, against 50 to 63% before). (a, recommended) they stay until they fall
of age, then marsh takes the gap (as built); (b) a wetland drowns them slowly into deadwood, as open water does;
(c) they thin faster there, a middle way.

## Q-033 How do beavers leave? (Shared: mechanics, Design 65, `systems/beavers.md`)
Beavers 1 builds arrival and the dam; Beavers 2 builds what follows. (a, recommended) they eat the wood near their
pond and leave when it runs low; the dam is no longer kept, wears away, and the pond drains to rich flat ground, then
woods regrow and beavers can return decades later (a cycle); (b) they stay until a fire or a flood breaks the dam;
(c) they never leave once come.

## Q-034 How many beaver colonies in a valley? (Shared: balance, Design 65, `systems/beavers.md`)
With random planting, 13 to 32 stream spots are ready by Year 10 and up to 112 by Year 60. (a, recommended) at most 3
at a time, 12+ cells apart: each one is an event you notice; (b) as many as there are ready spots 12+ cells apart
(10 or more on a wooded valley, ponds everywhere); (c) one, the valley's single colony.

## Q-035 How do you invite beavers (or salmon) when the land is close? (Shared: mechanics, Design 65, D-123)
(a, recommended) a spot that is close shows a dotted ring on the map; a fourth tool, Invite, beside Plant, then a tap
on a ring brings them the next spring; (b) no new tool: the ring shows, and planting woods by it is the invitation
(they come sooner); (c) the Invite tool works on any stream, ready or not, with no rings.

## Q-036 Do beaver dams stop the salmon? (Shared: mechanics, Design 65, `systems/salmon.md`)
(a, recommended) no: salmon leap a beaver dam, and a beaver pond or marsh on the run raises more young (as in real
rivers); (b) a dam blocks the run above it until the beavers leave and it wears away; (c) the player decides, a dam
can be opened with Lower (it is rebuilt next year while the beavers stay).

## Q-037 Salmon in a valley whose rivers end in lakes (Shared: mechanics, Design 65, `systems/salmon.md`)
On 3 of 4 seeds measured, almost all river water ends in lakes with no outlet, so a run from the mouth reaches
almost nothing. (a, recommended) the run starts only at the mouth: opening a way from a lake to it with Lower is the
player's task, and the ring shows where it is close; (b) salmon can also start in the biggest lake (lake fish), so
every valley gets a run; (c) make lakes spill to the mouth more often (a change to the valley's shape and water).

## Q-038 Should a beaver dam leak? (Shared: mechanics, Build 66, `systems/beavers.md` § built)
Built as land, a dam holds its pond: a wet spring's flood below it falls 2 to 27×, as hoped, but in a dry summer the
stream below runs thin too (the pond keeps the water; the spec hoped the stream would run longer). (a, recommended)
a dam leaks a little: a small share of the pond seeps to the stream below every step, so the stream keeps running
through a dry summer, as real dams do; (b) as built: the pond and its marsh hold the water, the stream below waits;
(c) a leak only once the pond is full.

## Q-039 Beavers invited to a young wood leave within a few years (Shared: balance, Build 67, `systems/beavers.md`)
A ring shows once a streamside wood is half of what a colony needs; invited then, they eat it out in 2 to 15 years
(left alone or invited to an older wood, 20 to 60). (a, recommended) as built: an early invite gives a short pond, and
planting more first makes it last; (b) rings only where a site is ready (fewer rings, longer stays); (c) invited
colonies eat half as fast.

## Q-040 A wet year's mud leaves an empty autumn every 4 years (Shared: balance, Build 68, `systems/salmon.md`)
A wet year's flood lays mud on the gravel, so that year's fish spawn nowhere and four years later no salmon come; the
gap repeats every 4 years until strays fill it (1 to 35 empty autumns in 200 years by seed). (a, recommended) as
built: the gap is the cost of a flood, shown plainly; (b) mud buries at most half the gravel, so a year is thin, never
empty; (c) once a valley has had a run, strays fill any empty year at once.
