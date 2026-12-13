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
