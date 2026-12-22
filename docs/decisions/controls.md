# Decisions: the player's tools and how finely they act (D-294+)

### D-294 A brush with sizes and speeds, and trees that stand where they are put (Shared, Build 113; asked by the owner, 2026-12-22)
From the owner's girlfriend playing: raising is too fast and makes mountains where a small point was meant; trees
scatter instead of going where she taps. Causes found: one brush size (36 px, and never under 4 cells however far you
zoom); a tap also counted as a hold, so it rose about 3 taps' worth; a tap of Plant left too little to show, and a
young wood drew a random quarter of its trees. Now:
- Five sizes (6, 12, 22, 36, 60 px; start 22), kept apart for land and Plant; three speeds, starting on Gentle (a contour
  line and a half a second, 0.06; Strong is the old 0.45). A quick press is only a tap. Numbers: Shared, change any.
- Plant fills its ring at once; its smallest size is one tree. Every square with trees shows one, small when young.
- The plate's place, words and keys ([ ], G): Claude-led UI.
Not chosen: a slider (thumbs under 44 px, and no keys); size on a two-finger pinch (that zooms); slower with no choice
(big works would drag); marks that snap to a grid (reads as an orchard). `PLANT_RATE` stays for the balance bots only.

### D-295 Salmon go where they are put, and show as fish (Owner, 2026-12-22; answers Q-052 a and Q-053 a; Build 114)
Invite on any lake or river puts in `STOCK_FISH` (20) salmon (`src/sim/stock.js`). Each autumn: on the run's way with gravel
they join the run; elsewhere they grow ×1.5 a year, up to half a fish a cell, where the water has 12 cells or more and
a quarter of its shore has trees, and halve where not. This widens D-125: before, salmon came only by a river to the
sea. Fish shapes stand in for the autumn chevrons and the fed banks' red dots. Numbers: Shared, Proposed. Claude-led: the
fish, the notes' words, 24 stocks at most, fish following water that moves up to 6 cells. Not chosen: only rivers that
reach the sea; fish that live anywhere, always; a soft green bank.
Measured in Build 116 (`systems/stocked.md`): 6 of 8 bands held; the other two are asked (Q-056, Q-057). Numbers unchanged.

### D-296 Woods keep spreading, and trees can be cleared (Owner, 2026-12-22; answers Q-054 a; Build 114)
Plant's second button turns Planting to Clearing (G; the right button or Shift does the other). Cleared trees are taken
away: no deadwood, so no fuel and no soil. Clear reaches 7 px at least, so a tap on one tree's mark takes it. Not
chosen: woods that stay put; a switch in the Menu.
