# Decisions: the links run (D-251 on)

The owner's decisions for the run that closes the open loops (`systems/links.md`) and starts Snowmelt; newest first.
Split from `life.md` (at its cap) in Build 77. Claude's code picks for each link go beside it here.

### D-314 Design 126's picks: 127 river lines, 128 salmon notes, 129 first-time lines, 131 the map's signs (Claude, 2026-12-25)
From a session played as a new player (`LOG.md` PR 126), worst first. All Claude-led (a bug, drawing, wording, UI); none changes the valley.
Specs: `systems/river-lines.md`, `salmon-notes.md`, `happenings.md`. Not chosen: the towers' fix or steeper meadows (the owner's: Q-062, Q-061);
Scenarios 1 (Q-004); fallen wood in the rivers (`systems/links.md` D: new mechanics, after Scenarios).

### D-298 Design 115's picks: 117 replies, 118 how your salmon fare, 119 meadows that look like land (Claude, 2026-12-22; D-297)
Played as a new player, 390×844 and 1280×800 (`LOG.md` PR 115). The three worst things seen, each Claude-led (wording,
UI, a fault), each one PR, none changing a number that changes play beyond what D-290 measured: `systems/replies.md`,
`systems/stocked.md`, `systems/meadows.md`. 116's bands say when to ask; no `STOCK_*` number changes without the owner.
Not chosen: lake salmon that feed the shore (new mechanics: asked, Q-055); an undo button (mechanics; Lower and Clear
already undo); a tap that tells what lies there (a new tool; the sheets do it); a longer first-minute guide (the
hints already last to Year 16 at 10×); finer brush sizes (sizes and speeds read well); streams that curve on the meadow (the water's 4 ways, a costly change).
**Superseded in part by D-299** (`controls.md`): the owner answered Q-055, so lake salmon feeding the shore is Build 119 and the meadows are Build 121.

### D-297 A seventh run of 6: Space, Design 115, bots on the stocked salmon, and three Design 115 picks (owner, 2026-12-22; D-010)
The owner said "go ahead with 6 PRs" and named no items, so Claude picks them: 114 Space always pauses (B-025); 115
Design, which picks 117 to 119; 116 bots on the stocked salmon's numbers over many seeds (D-295). The owner can change
any with one line. Unlike D-259, D-269 and D-278, nothing here approves Shared questions ahead: each is asked in `QUESTIONS.md`.

### D-269 A fifth run of 6: Time-lapse 3, Audit 90, snowy and thin winters, two Debts, the bends' cause (owner, 2026-12-16; D-010, D-259)
The owner asked for a fifth run of 6 PRs without naming items: 89 Time-lapse 3; 90 Audit; 91 Snowy and thin winters
from the seed (Q-044 c; spec written in that Build as Snowmelt 4 in `systems/snowmelt.md`); 92 How to play follows a
turned phone (Debt); 93 Bends' cause: why bends after Year 100 travel ~0.4 cells in 25 years (Later; measure, fix only
if a cause is found); 94 the wheel and mouse pan glide like the pinch (Debt). Items picked by Claude; the owner can
change any with one line. As in D-259, every Shared question in PRs 89 to 94 takes its recommended option. Not
covered: owner-led areas and scenario content (Q-004).

### D-260 Q-044 answered (a): woods shade the snow, it melts later under a closed wood (owner, 2026-12-15)
Snowmelt 2 adds first **woods shade the snow**: snow under a closed wood melts later in spring, so planting the
heights keeps the streams running longer into summer (a new link, trees → snow). Built in PR 84. Not chosen first:
(b) rain on snow, a wet spring's melt all at once (it comes next, PR 86, D-259); (c) snowy and thin winters from the seed.

### D-258 Snowmelt 1: winter's rain on the heights lies as snow and melts through spring (Claude, Build 82; D-251)
Spec `systems/snowmelt.md`. Shared mechanic, taken as recommended (D-251): (a) a snowpack above a snow line. Winter's
rain lies as snow by land height, none below `SNOW_LINE[0]` (0.6), all above `SNOW_LINE[1]` (0.75); through spring
each cell melts an even share a step onto itself, gone `SNOW_GONE` 0.2 of the way through spring at the line's foot,
0.7 at its top. Kept exactly; saved (`SAVE_FORMAT` 12, an older save has none). Not chosen: (b) snow by warmth
(degree-days: a new layer, twice the cost); (c) a melt pulse with nothing stored (nothing to see, no link to the
land). Shared balance (as recommended): the line 0.6 to 0.75 (0.55 to 0.7 snowed on 36 to 56% of a valley). Claude-led:
the melt schedule (0.3 to 1 measured the same; 0.7 clears the map by summer); snow drawn paper white with a blue
quincunx stipple every 4 cells, alpha 0.55 to 0.92; only on dry land; melt before the step's rain; no snow without a seed.

### D-257 Links 3: a second dry year in a row kills young stands on dry ground, in patches (Claude, Build 81; D-251)
As the summer of a dry year that follows a dry year starts (`longDrought`, before the lightning), each stand younger
than `DROUGHT_YOUNG` (30) on ground drier than `DROUGHT_DRY` (0.2) dies with chance `DROUGHT_KILL` (0.3) × (1 −
moisture / 0.2); the draw is shared by a 4 × 4-cell patch (`DROUGHT_PATCH`), so stands die in patches, driest first.
A dead stand stands as `DROUGHT_SNAG` (2) × the usual deadwood: as much fuel as the living stand, but dry, and hatched
on the Forest sheet for 5 to 25 years. Shade keeps a closed canopy's floor at 0.4 × cover, so sparse saplings die and
closed or old woods never do. Shared balance picks taken as recommended (D-251): kill 0.3 (not 0.5: an early drought
took 27% of a young valley's woods), young 30, dry 0.2. Claude-led: patches of 4 cells; snags ×2; at summer's start,
not its end (so the spell's own fires can reach them). Measured in `links.md` § Links 3. Not chosen: a share of every
stand (no patch to see); death at the year's end (the fires of the spell would never meet the dead wood).

### D-256 Q-023 answered (a), its "no trees die of drought alone" clause superseded by Links 3 (run of 6, D-251)
Q-023 takes its recommended option (a): about one year in eleven dry, in spells of two or three, as built in 0.2.27.
Its clause "no trees die of drought alone" is superseded by the later, more specific pick, Links 3 (Q-042 order a, b,
c, D-252): a second dry year in a row kills young stands on dry ground (D-257). Not chosen: (b) single dry years;
(c) rare 3-to-5-year megadroughts (left for scenarios to ask for).

### D-252 Q-042 answered (a), in the order a, b, c; Q-043 answered (a) (owner, 2026-12-15; D-018)
Confirmed: the open loops close in the order **woods soak the rain** (Links 1), **floods scour the beds** (Links 2),
**a long drought thins young woods** (Links 3) (Q-042 a). A scenario runs with **no clock against you**: goals tick
as the valley changes, a broken Keep is marked but play goes on, and when every goal is done a completed screen
offers Share or Keep playing (Q-043 a). Not chosen: Q-042 (b) or (c) first; Q-043 (b) a year limit, (c) both.

D-254 and D-255: `archive/decisions-links-254-255.md` (moved word for word in Build 89).

D-251: `archive/decisions-links-251.md` (moved word for word in Build 111).

### D-292 How goals are checked where the spec was silent (Claude: code; two parts Shared, Proposed: Q-050, Q-051)
`src/sim/goals.js` (Build 111). The year passed in carries its season as quarters, and a Hold adds up the time between
two looks that both found it met: calling twice in a season adds nothing, a skipped season is counted, and time
without a reading is not. A reading that is missing or not a finite number makes its goal wait. A Keep not met yet
waits and holds the end back (Q-050 a); a passed `by` marks the goal late, still open (Q-051 a). Bad goal data throws.
Not chosen: counting looks as quarter years (a repeated call would fill the bar, a skipped one lose time); whole years
only (a Hold begun in winter would gain up to three seasons); reading a missing number as 0 (it would tick every ≤ goal).
