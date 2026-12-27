# Decisions: design (D-100 to D-199)

### D-100 The game is Watershed (owner, 2026-12-06)
Shape a river valley over 500 years; a systems builder with no buildings. Chosen over Canal Age, Mycelium, Tidelock and
Pocket Planet in the same brainstorm, and over Dead Letter Office, Murmuration, Tinker's Box and Yesterday's Ghosts before that.

### D-101 Look: a living topographic map (owner)
Not chosen: soft painterly, crisp pixel tiles, bold flat shapes.

### D-102 The player is an unseen force of the land (owner)
Not chosen: a keeper walking the map, guiding a small community.

### D-103 Real time with pause and 1× / 3× / 10× speed (owner; speeds and pace amended by D-324)
Not chosen: one season per turn, real time plus "skip a decade" (still possible later as a tool).

### D-104 Sandbox plus scenarios (owner)
Not chosen: pure sandbox, a campaign of valleys.

### D-105 First-minute hints: one plate under the map, two steps, then gone (Claude: UI wording and layout, PR 13; a third step: D-113)
Learn 13's phone check found nothing tells a new player to touch the map. A dashed plate under the map (or under the
title plate on a short landscape screen) says how to shape land, then after the first stroke how to pass the years and
open Water; it ends when the water sheet opens or after 25 s, and is remembered under its own storage key (the save
is unchanged). Not chosen: a tutorial overlay that blocks play; a help button (one more thing to find); a hint on
every load; nothing (rely on the button labels).

### D-106 Starting over: a "New valley" button with a confirm step, in a small main menu (owner, 2026-12-07)
The owner's answer to Q-006 (a), in their words: "There needs to be a way to reset the world, well, there needs to be a
lot of things actually but I am sure we are getting there, such as the main menu, etc." One valley is kept; New valley
asks once, then replaces the save with a fresh valley on a new seed. The menu is the home for later rows (scenarios,
settings). Spec: `systems/menu.md` (Proposed; layout and wording Claude-led). Not chosen: (b) a few save slots, each a
sheet you can return to; (c) leave starting over to the address (`?seed=`) until scenarios arrive.

### D-107 A tall phone opens zoomed to fill the screen (Claude: UI layout, Design 25)
At 390×844 the fitted square valley fills ~41% of the screen (Debt since Design 5). The free space between the plates
and the bar becomes a rectangular fit box; zoom 1 still shows the whole valley, but a tall screen opens zoomed to fill
the box's height, at most 1.6× (`START_ZOOM_MAX`), centred; landscape and PC open at zoom 1. Spec: `systems/terrain.md`
§ start view (Build 26). Not chosen: keep zoom 1 and use the margins for something else (a legend, the hint); move
the tool bar up under the map (thumbs reach less); open fully filled (1.8×: under 55% of the width shows).

### D-108 Next after Design 25: the start view, then dry years, then fire (Claude: roadmap order, Design 25)
Build 26 the start view (ready, Claude-led), Build 27 dry years (`drought.md`), Builds 28 and 29 fire (`fire.md`), then
Audit 30 and M2's Learn step. Droughts and wildfire are in the Confirmed pitch (D-100), and forests have no loss but
age and floods (pillar 4); each is built on its question's recommended option (Q-023 to Q-025), one line each in
`config.js`. Not chosen: wetlands and beavers first (Q-002 open: placed or arriving); the first scenario (Q-004, the
owner's story); meanders and an erosion sheet (behind M1's Learn); sound (no system needs it yet).

### D-221 Fire 1 as built: spread 1.4, the burn sent each step it changes (Claude-led within Q-025 a, PR 28, Proposed)
The spec's `FIRE_SPREAD` 0.35 left every fire at 1 to 6 cells (a wood's floor never dries below 0.4), so it is 1.4,
measured to Q-025 (a): a closed wood's fires run ~40 cells at the median, ~500 at most (`fire.md`). The Worker sends
`burn` with each reply whose steps changed it (64 KB), so the front moves every step, not once a season with the
trees. Not chosen: a cell burning for several steps (a slower front, but 20 s of summer would barely move it); a
drier forest floor in dry years (a new rule under Q-023); sending only the burning cells (less data, more code).

### D-109 Show each year on the map; keep the clock (owner, 2026-12-10)
Asked "should we slow time? Not much happens for the years that pass", the owner chose (a): make each year visible on
the map (spring high water, autumn colour on woods, winter frost), with no change to the clock or the rates. Q-005
stays at its placeholder (a), 10 s a season. Built after Fire 2. Not chosen: (b) faster change (woods close in ~10
years, not 30; more fires and floods); (c) both, seasons first; (d) a slower clock (Q-005 c), which would make even
less change each minute, since every rate is set per year.

### D-110 Next after Design 35: Shores 1 and 2, M2's Learn prepared, then Audit 40 (Claude: roadmap order, Design 35)
Build 36 inks lake shores as smooth lines, Build 37 draws rivers as lines that widen with flow (`systems/shores.md`):
both Claude-led and ready, and the blocky water edge was the plainest flaw seen at 390×844. M2's Learn step is
prepared in `playtests/m2.md` (Q-026 a: one message for both Learn steps). Fire 3, a retune to Q-027's pick, comes as
soon as it is answered; M3's content waits on Q-028. Builds 38 and 39: Fire 3 if Q-027 is answered, else a first-minute
hint for Plant (testers who never plant never see woods, seasons in the woods or fire) and the tool bar in one row at
390×844 (Debt). Not chosen: meanders or wetlands now (mechanics, Shared: Q-028 first); retuning fire on Q-027 (a)
before the owner picks (a balance change outside an approved range); a third Learn round of asks before anyone shares.

### D-111 Fire balance: ten strikes each dry summer, spread kept at 1.4 (owner, 2026-12-10; Q-027 a)
`FIRE_STRIKES` 2 → 10, `FIRE_SPREAD` stays 1.4: about a quarter of the woods burn a century (Q-025 a's share), and
the biggest fires take a valley side, not a hillside: a loss you feel (pillar 4). Measured in 0.2.36 (256², 10
seeds × 300 years): 20–23% burns in century 2, 29–35% in century 3; the largest fire median ~870–1,250 cells, at most 2,303. Not chosen: (b) 10 strikes at spread 1.2 (fires stay a hillside, but only 6–7% of the woods
burn: little loss); (c) keep 2 strikes at 1.4 (5–7% burns, fires rare and still big).

### D-112 M3 holds life in the river: wetlands, beavers, salmon (owner, 2026-12-10; Q-028 a)
After M2's Learn step and Shores 1 and 2, M3 builds wetlands where water stands slow, then beavers, then salmon (the
pitch's next promises, D-100). How beavers come stays Q-002; their specs come in a Design PR. Not chosen: (b) the
first scenario first (Q-004, the owner's story); (c) the river itself first (meanders, snowmelt floods, an erosion sheet).
Order superseded in part by D-120 (2026-12-14, `life.md`): M3 starts before M2's Learn step.

### D-113 A third hint for Plant; a compact one-row tool bar on portrait phones (Claude: UI wording and layout, PR 39; D-110)
After the water hint, the plate says "Tap Plant, then hold … to grow a wood" until saplings take or 40 s pass (testers who
never plant never see woods, seasons in the woods or fire). The flag `'done'` from before still shows it once; `'all'`
ends it. Where the full bar wraps (portrait phones), one button steps the sheets and one the speeds: one row of 44 px
targets from 360 px wide (320 px still wraps). Not chosen: a pop-up row for the sheets (2 taps, more code); targets under
44 px; Menu by the title (no room at 390 px); a Plant hint from the start (three things at once).

### D-324 A year at 1× lasts 2 minutes; a 30× speed (owner, 2026-12-27; Q-005, amends D-103)
The valley changed far too fast at 1×. A season is 30 s, not 10; 30× runs as the old 10× did. Not chosen: 80 s a year, same speeds; 4 minutes; keep
40 s. Claude: old saves keep their speed's number (so they slow too).
