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
Measured in Build 116 (`systems/stocked.md`): 6 of 8 bands held; the other two are asked (Q-056, Q-057). Numbers unchanged. Answered: they stay (D-304).

### D-296 Woods keep spreading, and trees can be cleared (Owner, 2026-12-22; answers Q-054 a; Build 114)
Plant's second button turns Planting to Clearing (G; the right button or Shift does the other). Cleared trees are taken
away: no deadwood, so no fuel and no soil. Clear reaches 7 px at least, so a tap on one tree's mark takes it. Not
chosen: woods that stay put; a switch in the Menu.

### D-299 Lake salmon feed the trees on their shore, as in a river (Owner, 2026-12-22; answers Q-055 a; Build 119)
In the owner's words: "yes, lake salmon should feed the shore trees". Confirmed: the direction, the same feeding as a
river's run gives its banks (`salmon.md`). Any new number (how many fish it takes, how far it reaches) is Shared, Proposed.
Order (Claude; supersedes D-298's 119): 118 how your salmon fare, 119 this, Audit 120, the meadows (`systems/meadows.md`)
as Build 121. Not chosen: (b) nothing, they are only looked after and seen; (c) a full lake sends salmon on into other water.
**Amended by D-303:** a lake feeds the trees only, not the soil.

### D-300 Replies stand over the first-minute hints; news waits its turn (Claude: UI and wording, Build 117; B-027)
`systems/replies.md`: a reply shows at once for 5 s of real time, the hint's own time standing still; news shows once a
hint has been up 5 s, after the first stroke; Plant and Clear say why nothing happened; choosing Plant starts on Planting.
Changes D-293: news no longer cuts a reply short, it follows it. Not chosen: a reply that lasts a season (while paused it
would stay up after you had moved on); dropping the news a reply replaces (it is told only once).

### D-301 Your salmon tell you how they fare (Claude: wording, UI and a paler mark, Build 118)
One answer, `stockState`, serves the yearly rule, the reply to a tap, the news and the fish on the map, so they can't
disagree (`systems/stocked.md`). The rule and its numbers are D-295's, unchanged. News, one an autumn, each kind once a
stock a visit, waits behind any other note. Not chosen: a number beside every lake (clutter); refusing a tap on a pond
(D-295: any water); a fish panel; news remembered in the save (hearing it again on a later visit helps).

### D-302 How a lake feeds its shore: the river's rule, unchanged; the merge waits on Q-058 (Claude: code and wording, Build 119; D-299)
`feedBanks` serves both; the share is fish ÷ the most the lake holds, so no new number. Claude's picks: the lake's own marsh is
water, so not fed; where two lakes share a bank, the older stock's feeds it; "filled" and "filled and feeds" count as one piece
of news. Measured (`systems/stocked.md`): the soil half makes fed lakes about a tenth smaller over 100 years, so it was not shipped unasked.
Not chosen: moving the band after the numbers; dropping the soil without asking (D-299 says the same feeding as a river).
**Superseded in part by D-303:** the soil half is out, and the merge no longer waits.

### D-303 Lake salmon feed the trees on their shore, not its soil (Owner, 2026-12-22; answers Q-058 a; amends D-299)
In the owner's words, picking: "Trees only (Recommended)". The soil half made a fed lake a tenth smaller by Years 70 to 100; without it
fed lakes fare as the control's do (`systems/stocked.md`). A river's run still feeds soil and trees, as before. Not chosen: (b) soil and trees;
(c) no feeding by lakes.

### D-304 The stocked salmon's two numbers stay (Owner, 2026-12-22; answers Q-056 a and Q-057 a)
`STOCK_SHADE` stays 0.25 ("Keep it") and `STOCK_FISH` stays 20 ("Keep 20"): both Confirmed. A careless player's salmon mostly
live (79%), and stocking brings a bigger run sooner; the gravel still caps it. Not chosen: trees on 40% or 60% of the shore; 10 or 5 fish a tap.

### D-305 Invite acts when the finger lifts (Claude-led, a bug: B-029; Audit 120)
By touch, pen or mouse, Invite puts salmon in, or invites, at the spot where the press ends, if one finger did it and it ends on the map.
A second finger makes it a pinch, which never invites. Enter or E still act on the press. Not chosen: undoing the invite when a pinch starts (its
message has gone to the Worker, and an oldest stock may have been pushed out); a wait of `PINCH_GRACE_MS` before acting (slower, and a late second finger still invites).

### D-318 The Invite button becomes "Animals", with Salmon | Beavers above it (owner, 2026-12-26)
"Invite" does not say what it does. From mock-ups the owner chose A: the bar button reads "Animals"; choosing it opens a plate above the bar (like the brush
plate) with "Salmon" | "Beavers" and one line that says where to tap. Built: `systems/animals.md` (Build 133). What a tap does stays D-125's, D-295's and D-305's.
Not chosen: B, "Animals" with no choice and one line for both; C, a "Fish" button, with beaver rings tapped directly by any tool.
