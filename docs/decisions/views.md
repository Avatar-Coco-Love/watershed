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
