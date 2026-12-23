# Decisions: reading the map, from the owner's playtests (D-284+)

### D-284 The arrows and the salmon: four fixes, built now (owner, 2026-12-21, after playing 0.3.103)
**Why:** the owner's girlfriend played and said the salmon is difficult and she didn't understand how it works; she
tapped somewhere and arrows appeared all over the screen, which freaked her out a bit. Most likely she tapped
the Water sheet button: the flow arrows came with only the key's small note "arrows: flow" to explain them. Salmon: on
5 of 8 seeds the rivers barely reach the mouth, so no run comes unless the player digs a way, and the game never says so.
**Decision (owner approved all four, "build them now", in this order):**
1. Build 104 (Claude: UI and wording): the first time each sheet (Water, Soil, Forest, Change) shows, a one-time
   plate says in plain words what it shows and how to get back to the map (D-285, `systems/views.md`).
2. Design 105: spec items 3 and 4, and item 2's numbers, with measurements.
3. Build 106 (Claude: look): the flow arrows show the way to the sea: arrows on rivers whose water reaches the mouth
   in strong ink, those ending in a lake faded.
4. Later Builds (Shared: mechanics and balance; the owner approved the direction, numbers measured in Design 105):
   salmon "what's missing" notes (e.g. "No river reaches the sea yet", "This stream needs shade: plant woods on its
   banks"), and every new valley starts with at least one river that reaches the mouth.
The layout move that was Build 104 (`systems/upkeep.md`) moves after these, not dropped.
**Not chosen:** hiding the arrows until asked (they are the Water sheet's point); a How to play page on salmon only
(she never opened How to play); easier salmon numbers alone (the run needs a river to the sea, not easier odds).

### D-285 Build 104: a sheet's first-time plate (Claude: UI and wording, Build 104; D-284)
The plate is the sheet key's own (`ui/key.js`, D-117), so it takes no taps (a stroke under it reaches the map) and
waits while a first-minute hint shows; it wins over a beavers or salmon note, which shows after it. Words in
`ui/views.js` § wording, two lines at most at 320 px. It shows for `VIEW_INTRO_SECONDS` = 12 s or until the sheet
changes, then the key. Seen sheets are kept under their own storage key `watershed.views` (not the save;
`SAVE_FORMAT` unchanged), marked when the plate shows; "Show the first hints again" forgets them too.
The way back is worded for the bar shown: the compact bar's one button ("Tap Water until it says Map."; on Change,
"Tap Change for the map."), the full bar by touch ("Tap Water again for the map.") or mouse ("… again (or W) …").
Not chosen: a new widget or a dismiss button (one more thing to tap, and a tap target over the map); showing it on
every visit (the key already names the steps); a game-clock timer (paused at first, it would never end); counting it
seen only after 12 s (a quick tap through the compact bar would show it again and again).

### D-286 The sea arrows: the salmon's way without the leap (Claude: look, Design 105 for Build 106; D-284)
Which water reaches the mouth is the salmon way (`sim/salmon.js`) with no leap limit and no invite, worked out on
the main thread only while the Water sheet shows, once per new water (0.02 to 0.36 ms at 256²). Arrows on it in
strong ink (2 px), the rest faded (ink at 0.5, 1.25 px); the Water key and plate say "dark arrows: to the sea"
(`systems/views.md` § the sea arrows). Not chosen: a walk down each river's flow (costs more, and agreed with the
way on only 35 to 63% of river cells on valleys with a long river); the Worker working it out and sending it (one
more 64 KB copy per reply for a sheet that is mostly hidden); a new colour (red is the salmon's; blue vanishes on
blue); hiding the faded arrows (a lake's rivers still run somewhere, and the player should see where).

### D-287 Salmon "what's missing" notes: one need, now and then (Claude: wording and UI, Design 105; D-284)
At each autumn with no run the Worker names the one need that blocks it (way, soon, shade or mud, in that order;
`systems/salmon-notes.md`), and the key's plate tells it for a season: from Year 3 until the first run, at most once
every 3 years, the same need again after 10, after hints, first-time plates and other notes. Measured (novice bot,
32 seeds): a median of 2 notes before the first run. Pools are never named (they never block a run). Not chosen:
every need at once, a note every autumn (the need flickers up to 11 times), a salmon line on the key all year.

### D-288 Sea-reaching start valleys: measured, the way asked (Shared, Design 105; D-284, Q-048)
Measured with `tools/sea-run.cjs` (32 to 64 seeds): today a river runs from the upper valley to the sea on 3 of 64
at Year 10; the novice bot still gets a run on every seed (median Year 11). Of seven ways tried, filling the lakes on
the valley's way to the mouth did best (16 of 32 at Year 10, run +73% at Year 60; `systems/sea.md`): recommended as
Q-048 (a), Proposed; it waits on the owner. A land number in the save (`SAVE_FORMAT` 14) keeps old valleys' start
land for the Change sheet and the time-lapse. Build order (Claude-led): 106 sea arrows, 107 the layout move (frees
`src/main.js`), 108 salmon notes, 109 start valleys once Q-048 is answered. Not chosen: carving a channel (5 of 32,
gorges up to 11 contour lines), a least-cut channel (5), a tilted floor (6), the biggest lake's way out (7), a
steeper valley (3), less evaporation (10 at Year 30, and it changes every valley's water).

### D-289 New valleys get a river to the sea by filling the lakes on the way (Owner, 2026-12-21; answers Q-048)
The owner picked Q-048 (a): new valleys fill the lakes on the valley's way to the mouth, so their beds become
meadows (`systems/sea.md`; Build 109). The direction is Confirmed; the numbers (the 24 of 32 aim, the second pass
from the lake most land drains to) stay Shared and Proposed. Old saved valleys keep their land (`SAVE_FORMAT` 14).
Not chosen: (b) cut a channel down the valley (5 of 32, deep gorges); (c) leave the land as it is and let the dark
arrows and the salmon notes show the way.

### D-290 The filled beds fall 5e-4 a cell, so 24 of 32 new valleys reach the sea (Shared: balance, Build 109; Q-049)
Built as `sea.md` § Built: land 2, the lakes on the head's way and on the way of the lake most land drains to filled.
The spec's second pass gave nothing (14 of 32 at Year 10); a steeper bed (`FILL_DROP` 5e-4, 2.5× the spec's) met the
aim, 24 of 32, with 12% of the map raised (mean 0.10, about 2.5 contour lines). Proposed: the owner may pick another
(Q-049). Not chosen: 2e-4 (14 of 32); 1e-3 (31 of 32, but 19% of the map raised, up to 12 contour lines).

### D-291 Audit 110: a note stays 5 seconds at least; a new fill is a new land number (Claude: UI and code)
A note in the key's plate lasted one season, 1 s at 10× (B-024). It now also stays `NOTE_SECONDS` (5 s of real time)
once it shows; a newer note takes its place at once. And land 2 (D-289, D-290) is pinned byte for byte by `land.test`:
a saved valley's Change sheet makes Year 1 again from its land number, so another `FILL_DROP` (Q-049) must be land 3.
Not chosen: a queue of notes (old news by the time it shows); slowing the clock while a note shows (the player chose
10×); saving the fill's numbers in each save (a land number says it already).

### D-293 A note waits for a first-time plate, which gives way at 5 s (Claude: UI, Build 112)
As `systems/views.md`, last section. A note cut short by a new plate waits again; a reply to a tap goes over a plate and
never waits. Not chosen: the note over the plate at once (the plate shows once ever); the full 12 s (old news).

### D-307 Curved meadows built, not switched on (Claude: code, Build 121; Q-059)
Land 3 missed its river gate (22 of 32, asked 24), so land 2 stays (`systems/meadows.md`). Not chosen: a lucky
draw of the noise; a steeper bed unasked (it raises 5% more).
