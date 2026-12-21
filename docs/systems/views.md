# Reading the views: first-time plates (built), the sea arrows and salmon notes (to spec, D-284)

Status: **Proposed**, Claude-led wording and UI (D-285). From the owner's playtest of 0.3.103 (D-284).

## A sheet's first-time plate (Build 104, built in 0.3.104)
- **Why:** a new player tapped the Water button and arrows appeared all over the map with only "arrows: flow" in the
  key to explain them. Nothing said what a sheet is or how to get back to the map.
- **What shows:** the first time each of Water, Soil, Forest and Change shows, the sheet key's plate (same spot rule,
  `hint.place`) holds one plain line on what the sheet shows and how to get back, for 12 s
  (`VIEW_INTRO_SECONDS`) or until the sheet changes; then the key, as before. Each sheet once, ever.
- **Wording** (`ui/views.js` § wording; two lines at most at 320 px):
  - Water: "Water view: arrows show which way the rivers run."
  - Soil: "Soil view: brown is deep soil, pale is thin, grey is bare rock."
  - Forest: "Forest view: woods by age, pale young to dark old."
  - Change: "Change view: red is land worn away since Year 1, brown built up."
  - Then the way back. Compact bar (its one button steps Map, Water, Soil, Forest, Change, Map, labelled with the
    sheet shown): "Tap Water until it says Map."; on Change "Tap Change for the map." Full bar by touch: "Tap Water
    again for the map."; with a mouse: "Tap Water again (or W) for the map."
- **Rules:** takes no taps (the key's plate has no pointer events); a first-minute hint wins and the plate waits,
  unspent; it wins over a beavers or salmon note for its 12 s. Kept under `watershed.views` (try/catch, not the save);
  "Show the first hints again" (`help.md`) forgets it. With no storage each plate shows once per visit.
- **Tests (`tests/views.test.cjs`):** at 5 sizes each sheet's first visit shows its plate worded for the bar, clear of
  the bar and the map, two lines at most under the map, no taps; a second visit and a reload show the key; 12 s on,
  the key; leaving a sheet ends its plate; a hint makes it wait; the hints again bring it back. Fails on 0.3.103.

## To spec in Design 105 (D-284)
- **The sea arrows (Build 106, Claude: look):** arrows on river cells whose water reaches the mouth in strong ink,
  those ending in a lake faded. Measure the cost of tracing each river to its end.
- **Salmon "what's missing" notes (Shared):** e.g. "No river reaches the sea yet", "This stream needs shade: plant
  woods on its banks". When each shows, and how often.
- **Sea-reaching start valleys (Shared: balance):** every new valley starts with at least one river that reaches the
  mouth. Measure first: on how many seeds does one reach it today (5 of 8 barely do), and what change fixes it.
