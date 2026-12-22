# Reading the views: first-time plates, the sea arrows (built), notes that wait (Build 112)

Status: **Proposed**, Claude-led wording, UI and look (D-285, D-286). From the owner's playtest of 0.3.103 (D-284).
The salmon "what's missing" notes: `salmon-notes.md`; sea-reaching start valleys: `sea.md`.

## A sheet's first-time plate (Build 104, built in 0.3.104)
- **Why:** a new player tapped the Water button and arrows appeared all over the map with only "arrows: flow" in the
  key to explain them. Nothing said what a sheet is or how to get back to the map.
- **What shows:** the first time each of Water, Soil, Forest and Change shows, the sheet key's plate (same spot rule,
  `hint.place`) holds one plain line on what the sheet shows and how to get back, for 12 s
  (`VIEW_INTRO_SECONDS`) or until the sheet changes; then the key, as before. Each sheet once, ever.
- **Wording** (`ui/views.js` § wording; two lines at most at 320 px):
  - Water: "Water view: arrows show which way the rivers run." (0.3.106: the sea arrows' wording, below)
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

## The sea arrows (Build 106, built in 0.3.106; spec in Design 105, D-286; Claude: look)
- **Why:** on the Water sheet every river gets the same dark arrow, so the screen fills with ink and nothing says
  which water reaches the sea, the one thing salmon need first. Today, at Year 30, 60 of 64 valleys send half or
  more of their river cells into a lake with no way out (`sea.md`).
- **Which water reaches the mouth:** the salmon's own way with no leap limit: `salmonWay(water, height, f,
  OPEN_EDGES, Infinity)`, from the mouth's row up through every water cell standing no lower than the one below it
  (water runs over a waterfall, fish do not). `f` is `{ wet, beavers }` of the forest with `fishInvite: -1`, so an
  invited ring does not count as water to the sea. The main thread's water has no `size`: pass `{ ...wt, size }`.
- **Cost** (`tools/sea-run.cjs`, 256², 64 seeds at Year 30): 0.02 to 0.36 ms in Node; 1.3 ms the first time in
  headless Chromium (390×844, seed 1 Year 10). Build 106 checks it under 2 ms at a 4× throttle (`npm run perf`'s
  setting). A cheap walk down each river's flow (8 ways) cost more (1 to 2.8 ms) and agreed with the way on only
  35 to 63% of river cells where a wide, slow river stops the walk: not chosen.
- **When:** in `ui/sheets.js` `drawFlowArrows`, only while the Water sheet shows, once per swept water (`wt.steps`,
  the water's step count; it changes when the Worker sends new water, which also follows a stroke). A pan, a zoom
  or a resize finds new arrows but reuses the mask. No new Worker message, nothing saved.
- **Arrows:** `findArrows(..., sea)` takes the mask and gives each arrow `sea: true` when its cell is on it. `drawArrows`
  strokes the faded ones first, then the strong ones (Claude-led picks, change any with one line):
  - strong (to the sea): halo `rgba(240, 236, 224, 0.9)` 4 px, ink `rgba(12, 30, 64, 1)` 2 px (now 3.5 and 1.5);
  - faded (to a lake): halo `rgba(240, 236, 224, 0.4)` 3 px, ink `rgba(18, 40, 78, 0.5)` 1.25 px.
  Same lengths and heads as now; no new colour (red is the salmon's, blue on blue would vanish).
- **Seen at 390×844** (a scratch mock-up drawn over 0.3.104): No. 1, Year 10: 27 of 82 arrows strong, one clear line
  down the main valley to the bottom edge; No. 2: 3 of 81, all by the bottom edge. The faded ones all but vanish on
  the blue lines, so the sheet reads calm, the way to the sea stands out and a lake's rivers read as going nowhere.
- **Words** (two lines at most at 320 px; `ui/key.js`, `ui/views.js`): the Water key's note "dark arrows: to the sea ·
  dashes: high water" (autumn: "dark arrows: to the sea · salmon: N"); the Water plate "Water view: dark arrows run
  to the sea, pale ones to a lake." then the way back as in Build 104. Built 0.3.106: the specced words took 3 lines
  at 320 px (key, autumn key and plate), so "this year's" went, the run takes the dashes' place in autumn, and "end
  in a lake" became "to a lake".
- **Tests (`tests/arrows.test.cjs`):** a valley with a channel to the bottom edge and a closed basin: the channel's
  arrows strong, the basin's faded; a stroke that cuts the basin's rim turns them strong after the next water; a pan
  reuses the mask (not worked out again); an invited ring adds nothing; both wordings two lines at 320 px; one
  screenshot at 390×844. Fails on 0.3.105 (no `sea` on an arrow).

## A note waits for the first-time plate (Build 112, spec; Claude: UI, change any with one line)
- **Why:** a first-time plate holds the key's spot for 12 s. A note told meanwhile ("Beavers have dammed a stream",
  the first salmon) lasts one season from when it was told, 1 s at 10×, so it can end unseen (Audit 110).
- **Where:** `src/ui/key.js` `sync()` and `tell()` only. No new storage, no save change, no new words.
- **Rules:**
  1. A note told while a first-time plate shows waits: it does not end before it has shown. Its season and its
     `NOTE_SECONDS` both start when it first shows (`noteUntil` is set again then).
  2. While a note waits, the plate gives way once it has been up `NOTE_SECONDS` (5 s) in place of
     `VIEW_INTRO_SECONDS` (12 s); it counts as seen. So a note is at most 5 s late.
  3. A reply to the player's own tap (`invited`, `fishInvited`, `inviteMiss`, `inviteNone`) shows at once over the
     plate; the plate then comes back for the time it had left, if its sheet still shows.
  4. A newer note takes a waiting one's place, as now. Leaving the sheet ends the plate, and a waiting note shows then
     (unless the next sheet's own first-time plate comes up: it waits for that one too, by rule 2).
  5. Unchanged: a first-minute hint wins over both, and a note told under a hint still ends with its season; a
     salmon need is not picked while the plate or a note is up (`busy`).
- **Tests (`tests/views.test.cjs` or `key.test.cjs`, the page's own clock moved on as B-024's test does):** at 10×, open a
  sheet for the first time, `key.tell('beavers')`, 2 seasons on: the plate still shows; at 5 s the note shows, and is
  still there 4 s later; then the key. With no note the plate keeps its 12 s. `tell('inviteMiss')` shows at once and the
  plate comes back. Leaving the sheet shows the note. Must fail on 0.3.111 (the note never shows). One screenshot at 390×844.
