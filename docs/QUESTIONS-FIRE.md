# Open questions: drought and fire

Split from `QUESTIONS-SIM.md` by topic in Design 25 (it neared its 8 KB cap). Same rules: options with Claude's
recommendation first; once answered, a D-xxx decision, and the question moves word for word to
`archive/QUESTIONS-ANSWERED.md`. Specs: `systems/drought.md`, `systems/fire.md`.

## Q-023 How often do dry years come, and how hard are they? (Shared: balance, Design 25)
(a, recommended) about one year in eleven, often in spells of two or three: spring rain halves, summer rain nearly
stops, lakes shrink and open slopes dry out, woods keep their ground damp; no trees die of drought alone; (b) single
dry years only, about one in eight, the mirror of wet years (easier to read, no spells to live through); (c) rarer and
longer: a spell of 3 to 5 years once or twice a century that also kills young trees (the "megadrought" the scenarios
mention). Some valleys meet their first dry year late (seed 1: Year 73); (c) makes that rarer still.
Three lines in `config.js` (`DRY_START`, `DRY_ON`, `DRY_YEAR_RAIN`). Built on (a) in 0.2.27: a spell's last summer has
about 20% (one dry year) to 50% (two or three) less open water than ordinary years; try `?seed=3`, Year 12.

## Q-024 Who starts fires, and can the player do anything about them? (Shared: mechanics, Design 25)
(a, recommended) lightning in dry summers only; the player has no fire tool, and defends with what they already
have: water, rock and bare ground stop a fire, damp woods burn less, so where you plant and where you lower land into
ponds decides what burns; (b) the same, plus a Burn tool to clear deadwood and cut firebreaks on purpose (controlled
burns: more control, one more button); (c) the same, plus a way to soak a fire's path while it burns (the player
fights fires: more action, less "nature pushes back").

## Q-025 How often do fires come, and how far do they run? (Shared: balance, Design 25)
(a, recommended) two strikes each dry summer, most catching only in woods; a fire seldom takes more than a hillside
(a few hundred cells), and over a century about a quarter to a half of the woods burn once; burned ground seeds back
twice as fast as bare ground; (b) rare and big: one strike in three dry summers, but fires that can sweep a whole side
of the valley; (c) small and often: a strike most summers, wet years too, fires that stop within a few dozen cells.
Built on (a) in 0.2.28 (`FIRE_SPREAD` 1.4, measured in `fire.md`): a closed wood's fires run ~40 cells at the median,
~500 at most. Strikes land anywhere, so a small wood is seldom hit: plant widely to see one.
Fire 2 balance runs (0.2.31, `fire.md` § measured): over 300 years a century burns only 3–12% of the woods (target
25–50%), but once woods are old and joined up the largest fire is ~1,000–1,700 cells (target a few hundred). To pull
both toward (a): more strikes (`FIRE_STRIKES` 2 → 4–6) with a lower `FIRE_SPREAD` (1.4 → ~1.1). Owner's call.
Design 35 measured that pair: it shrinks the burned share further (2–8%). The choice is now Q-027.
The owner picked Q-027 (a) (D-111): 10 strikes at spread 1.4, built in 0.2.36; numbers in `fire.md` § measured.
