# Decisions: design (D-100 to D-199)

### D-100 The game is Watershed (owner, 2026-12-06)
Shape a river valley over 500 years; a systems builder with no buildings. Chosen over Canal Age, Mycelium, Tidelock and
Pocket Planet in the same brainstorm, and over Dead Letter Office, Murmuration, Tinker's Box and Yesterday's Ghosts before that.

### D-101 Look: a living topographic map (owner)
Not chosen: soft painterly, crisp pixel tiles, bold flat shapes.

### D-102 The player is an unseen force of the land (owner)
Not chosen: a keeper walking the map, guiding a small community.

### D-103 Real time with pause and 1× / 3× / 10× speed (owner)
Not chosen: one season per turn, real time plus "skip a decade" (still possible later as a tool).

### D-104 Sandbox plus scenarios (owner)
Not chosen: pure sandbox, a campaign of valleys.

### D-105 First-minute hints: one plate under the map, two steps, then gone (Claude: UI wording and layout, PR 13)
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
