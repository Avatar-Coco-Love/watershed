# Links: how the valley's systems touch each other (Design 75, D-126)

Status: the map below reads the code at 0.3.74 (links added since: Links 1 to 3, Snowmelt 1) (`src/sim/`, `src/audio/`). The open loops at the end are
**Proposed**. **Confirmed** (D-252, Q-042 a): they close in the order A, B, C, as Links 1, 2, 3 (PRs 78, 79, 81, D-251).
The pillar is Confirmed (D-126):
"Everything in the game is deeply connected: an evolving, interactive ecosystem that responds to itself and to player
input."

## The shared ground
No system calls another. Each reads and writes a few shared layers, and the links run through them:
- **land** (height, rock = height − soil) · **soil** (depth, moisture) · **water** (depth, four outflows, the
  season-long flow `fx, fy`, snow) · **trees** (cover, age, deadwood) · **burn** (burning, scar age) · **wet** (soaked
  years) · **colonies** (dam cell, year, side) · **the run** (spawners by year, gravel, fed banks)
- The weather (wet and dry years, from the seed) and the player's hands (raise, lower, plant, invite) push in from
  outside. Sound only listens: it reads land, trees, flow and events, and changes nothing (by design, D-127).

## Built links (from → to: how; file)
| From → to | How |
| --- | --- |
| weather → water | wet years rain ×3 in spring, dry years ×0.2 to 0.8 and dry faster (`weather.js`) |
| land, winter → snow → water | winter's rain on the heights lies as snow, melting into the streams through spring (`snow.js`, Snowmelt 1) |
| water → land | running water cuts beds, soil first, rock at a quarter (`erosion.js`) |
| water → soil | rain washes soil downhill; moisture eases toward the water on each cell (`soil.js`) |
| floods → soil | a wet year lays silt where water stands slow beside a river (`silt.js`) |
| trees → soil | roots hold the wash (×(1 − 0.9 cover)); shade keeps ground moist (`soil.js`) |
| soil → trees | trees grow slower on thin, dry soil; never seed onto bare rock (`forest.js`) |
| floods → land, salmon | a wet year's rivers carry a tenth of their bed soil (half until D-325) down to slack water or the mouth (`scour.js`, Links 2) |
| drought → trees | a second dry year in a row kills young stands on dry ground, in patches; they stand as deadwood (`forest.js`, Links 3) |
| trees → water | woods soak `FOREST_SOAK` × cover of the rain; it seeps out over a season (`water.js`, Links 1) |
| trees → soil, land | deadwood rots into soil and raises the land (`forest.js`) |
| water → trees | deep standing water drowns trees into deadwood (`forest.js`) |
| trees → fire | cover plus deadwood is fuel (`fire.js`) |
| soil, water → fire | moist ground spreads slower; open water and bare rock never light (`fire.js`) |
| fire → trees, soil | a burn clears the cell, ash joins the soil, a fresh scar takes seed twice as readily |
| water, soil → wetland | shallow, slow water on soaked ground for 3 years makes marsh (`wetland.js`) |
| wetland → water | marsh water dries half as fast and feeds streams into summer (`water.js`) |
| wetland → floods, fire, trees | catches twice the silt; never burns; trees never seed onto it |
| water, land → bends | river edges on gentle ground undercut the outer bank, build a beach (`meander.js`) |
| trees → bends | roots slow the bank; undercut trees fall in (`meander.js`) |
| trees, water, land → beavers | a gentle stream with wood near is a site; colonies eat wood and leave (`beaver.js`) |
| beavers → land, water | a dam is soil topped up yearly; the pond backs up; a kept dam leaks 0.05 a step |
| beavers → trees | pond water drowns trees; colonies fell wood near the dam |
| water, soil, trees → salmon | the way up from the mouth; gravel needs a stream, a stony bed, no fresh silt, shade |
| floods → salmon | a wet spring scours half the eggs and silt spoils gravel for the year |
| beavers, wetland → salmon | each pond or marsh patch on the run rears young (`salmon.js`) |
| salmon → soil, trees | the spawned-out run feeds the banks: deeper soil, thicker woods (`salmon.js`); salmon put in a lake feed the trees on its shore, not the soil (Build 119, D-303) |
| player → all | raise and lower move rock; plant thickens cover; invite asks for beavers or salmon |

## Loops that already close (each is a cycle in the table)
1. **Trees and soil:** woods hold and wet the soil, deep moist soil grows woods, deadwood rots into soil.
2. **Fire and renewal:** woods are fuel, a burn makes ash and a scar, the scar reseeds faster.
3. **The sponge:** soaked ground makes marsh, marsh holds water, the held water keeps it soaked.
4. **Beavers and wood:** wood brings a colony, it eats the wood and drowns more, leaves, the woods regrow, it may return.
5. **Salmon and banks:** shade makes gravel, the run feeds the banks, the banks grow more shade.
6. **Beavers for salmon:** a dam's pond rears young; the fed banks grow the wood beavers need.
7. **Bends and woods:** roots slow a bend; a bend fells the trees that held it.

## Open loops: a system that gives but never hears back
- **A. Closed by Links 1 (0.3.78, D-254).** Was: **Woods and marsh do not slow the water.** Rain runs off a forest as fast as off bare rock: only marsh holds
  water. Floods are as big in a wooded valley as a bare one, so planting never tames a flood (and its silt and
  egg scour). Real valleys: a forest floor soaks rain and lets it go over weeks.
- **B. Closed by Links 2 (0.3.79, D-255).** Was: **Floods do not move the beds.** The beds the bends and the wash fill only ever fill: the mean river cell's soil
  doubles by Year 150 (0.013 to 0.025, seeds 1 to 4) and passes `SALMON_SOIL` (0.02, a stony bed) near Year 80 to
  110. That is one cause of bends settling (`meanders.md` § why bends settle) and may be quietly burying gravel.
- **C. Closed by Links 3 (0.3.81, D-257).** Was: **Dry years never kill trees** (Q-023 asked). A long spell slows growth only; no dieback means no dry-year fuel
  and no loop from drought through fire to fresh soil.
- **D. Fallen wood goes nowhere.** Trees a bend fells or a flood drowns become deadwood on their cell; real rivers
  carry it into jams that make pools (for salmon) and wetlands. New layer; larger than A to C.
- **E. The river never feeds the land beyond its banks.** Silt lands only in wet years; a high plain left by a
  cutting river stays dry. Small; closes by itself if A or B lands.

## Proposed next builds (each one Build PR, each a slice to see; order Confirmed: 1, 2, 3, D-252)
- Links 1 and 2 (built 78 and 79, measured): moved word for word to `archive/links-built.md` in Build 81.
- **Links 3, a long drought thins young woods (C, with Q-023):** a second dry year in a row kills a share of
  saplings on dry ground; their deadwood is fuel. Seen: grey patches after a long spell, then fires find them. **Built
  81; measured** (`tools/drought-run.cjs`, 256², seeds 1 to 4, 300 years, novice and idle, against 0.3.80): 9 to 13
  long droughts a valley; each kills 0 to 2% of the woods (5 to 10% of the young stands), but 4 to 14% when it comes
  while a novice's planting is young (seed 3, Year 13: 3339 cells); woods at each century's end within −3.0 to +0.4
  points of 0.3.80 (most within 1). Fires seldom find the patches yet: 0 to 8 dead cells burn in a spell's summer (a
  strike needs fuel 0.3 and lands in thick woods; patches lie at thin edges). The dead wood rots into soil instead.
- Not proposed now: D (a new layer; a Design after Scenarios), E (waits on A and B).
