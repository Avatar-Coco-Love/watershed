# Decisions: UI layout and wording (D-114+, Claude-led unless marked; older UI picks stay in `design.md`)

### D-114 At 320 px the compact bar's groups join into one plate (Claude: UI layout, PR 41; extends D-113)
Seven 44 px targets need 308 of the 320 px, so the gaps between the groups go: they touch as one plate, a full-ink rule
where a group ends and a faint one inside it; labels 13 px. Only where the compact bar would still wrap. Not chosen:
Menu by the title plate (no room beside the 164 px title and 97 px clock); Pause folded into the speed button (pausing
up to 3 taps); targets under 44 px; leaving two rows (the map loses ~60 px).

### D-115 Next after Design 45: a Change sheet, the year's high water, stray brooks (Claude: UI and look, Design 45)
Build 46 adds a fifth sheet, **Change** (key C): land lost since the valley began in rust red, gained in umber, three
steps each, the baseline remade from the seed (nothing new saved). Build 47 draws this year's high water as a dashed
line on the Water sheet. Build 48 drops lone river squiggles under 10 cells that join nothing (`sheets.md`,
`shores.md`). All three show what the land already does (pillars 2 and 3) and need nothing from the owner. Meanders
(Q-029) and wetlands (Q-030) are specced as options; M3's start waits on Q-031. Not chosen: an "Erosion" label (wider
than "Forest": the 320 px bar would wrap); strokes left out of Change (a saved layer, a format bump); a sixth sheet
for floods (one more tap to cycle); meanders built now on (a) (a mechanic the owner has not seen; D-112 chose life first).

### D-116 The Change sheet's steps, and the short landscape bar folds (Claude: UI and look, PR 47; refines D-115)
`CHANGE_STEPS` = 0.0045 / 0.008 / 0.012 (Proposed). Measured at Year 15 on No. 3, 7, 21: 17 to 23% of dry cells
washed, the darkest step on fans and cuts only. The spec's start (0.002 / 0.006 / 0.02) washed over half the valley
and never showed its top step. With a sixth sheet button the full bar wraps at 568×320, so a short landscape phone
gets the compact bar (D-113's rule: compact wherever the full bar would wrap). Not chosen: dropping a full-bar sheet
button (the cycle stays one tap per sheet); smaller labels (under the 44 px targets at 568 px).

### D-117 Next after Design 55: a key for each sheet, How to play, the hints again (Claude: UI and wording, Design 55)
Build 56 shows a key for the shown sheet in the hint's place (`sheets.md` § the sheet key): the steps as swatches in
the sheet's own colours, yielding to the hints. Build 57 adds **How to play** to the menu (key H or ?): touch, mouse
and keys, the device's own input first (`help.md`). Build 58 adds **Show the first hints again** at its foot. All three
help a player read what is already there (pillar 2) and need nothing from the owner. Not chosen: smoothing the
Change sheet's pepper of small patches (measured on No. 3 at Year 15: only 5% of changed cells stand alone; a 3×3 mean cuts the sheet
from 18% to 12% of the valley, under D-116's range); the tree queue out of `main.js` (385 of 500 lines, not urgent);
a "?" button in the bar (no room at 320 px); a tutorial valley (Q-004 is the owner's).

### D-118 The start view always keeps the band under the map, for the hint or the sheet key (Claude: UI layout, PR 56; refines D-107)
Once the hints ended, a tall phone's start view filled the band too (390×844: 48 px left, under the key's 56), so the
sheet key had no place. Now the band is kept for every player: the map opens the same with or without hints.
Not chosen: keeping it only while a sheet shows (the map would jump on each sheet tap); a smaller key that fits 48 px
(one line, too little to read at 320 px); the key over the map's foot (it would hide land the player shapes).

### D-119 How to play names the bar's buttons as the screen shows them (Claude: wording, Audit 60; refines D-117)
Audit 60 found the touch rows naming "the sheet button" and "the speed button" on every touch screen, but the full bar
(a landscape phone, a tablet) has a button per sheet and per speed instead. Now the touch rows follow the bar as it is
when the page opens, as the first hints already did, and `help.test` checks every button they name is shown.
Not chosen: one wording for both bars ("the sheet buttons", vaguer on both); dropping the bar rows from Touch (the
sheets are the second thing a new player needs).

### D-127 Sound 1: four voices read from the map, quiet, mute in the menu and on N (Claude: sound details, PR 72; D-124, D-126)
Wind in the trees (age-weighted wood), wind over open heights, rain (season, wet and dry years, seeded showers) and
the river (river cells; a flood against the river's own usual), as filtered noise made in code, master 0.2. On by
default after the first tap or key; silent when paused, in the menu or hidden. Rules: `systems/sound.md`.
Not chosen: a mute button in the bar (eight targets already at 320 px; the bar would wrap); off by default (the
pillar asks that the land be heard, and a quiet mix is easy to mute); birdsong or other creatures (a new
creature in the valley is the owner's call); sound weighted by what is on screen (later, if playtests ask); a saved usual
river (the save shape stays; a loaded valley starts from what runs now).

### D-128 Sound 2: event sounds from the map, rate-limited and pooled; volume in five steps (Claude: sound details, PR 73; D-124, D-126, D-127)
A fire's crackle, a flood's surge, a new dam's slap, a colony's gnaw, the salmon run's splash, each read from the map
once a real second, panned by where it happens; at most 3 in 6 real seconds and 3 at once, each kind its own gap;
dropped while sound is off. Volume: − and + in the menu under Sound, five steps, kept. Rules: `systems/sound.md`.
Not chosen: a slider (the menu's keys are buttons-only, and a thumb under 44 px); queuing sounds while paused (a burst
on return); a sound per tree felled or cell burned (spam at 10×); birdsong or new creatures (the owner's call); a
preview tick on a volume change (the menu is paused, so silent by Sound 1's rule).

### D-272 How to play follows a turned phone while it shows (Claude: UI, Build 92; D-269, refines D-119)
While How to play is open, the touch rows refill as soon as the bar folds or opens (a phone turned) or the pointer
changes (a mouse plugged into a tablet), keeping the plate's scroll and Back's focus. Watched by a MutationObserver
on the bar's class, so it reads the bar after layout() has fitted it. Not chosen: a resize listener (it can run
before the bar is fitted); naming both bars' buttons at once (longer, and the Audit 60 check is that it names only
what shows); closing the page on a turn (loses the reader's place).

### D-282 Today's valley: the button, its words and the date mapping (Claude: UI and code, Build 102; D-278)
Menu → Today's valley, under New valley, asks with the same confirm step ("Start today's valley (17 December),
survey sheet No. N? …"; go button "Today's valley"), then starts the sheet as New valley does. The sheet is
`hash32(1201, UTC day number) % NEW_SEED_MAX + 1` (`ui/today.js`, pure, pinned by a test: changing it hands everyone
a different valley). On today's sheet the menu line ends "· Today's valley" and the button hides. Shared picks taken
as recommended (D-278): the UTC day (Q-046), the one save (Q-047). Not chosen: the plain date as a number
(20261217 is past 99 999); the day number itself as the seed (neighbouring days would be neighbouring sheets in
order, guessable); a greyed button on today's sheet (a disabled button breaks the menu's Tab loop).
