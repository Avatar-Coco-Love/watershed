# Salmon: what's missing (spec, Design 105, D-287)

Status: **Proposed**, built in 0.3.108 (PR 108) and 0.3.129 (PR 128, the last section: where they differ, it holds). Claude-led wording, UI and when it shows (D-284 gave the direction; the salmon rule itself is
Confirmed in `salmon.md` and does not change). No names or story.

## Why
A new player saw no salmon and could not tell why (D-284). The run needs four things on one stretch of river
(`salmon.md` § the rule): a way up from the mouth, a stream in the right flow, a clean stony bed (little silt this
year, soil under `SALMON_SOIL`) and shade (wood within `SALMON_SHADE` cells). Pools (beaver ponds, wetlands) only
add room for the young: a run starts without them. So a note names the **one** thing that blocks the run now.

## Measured (`tools/sea-run.cjs`, 256², 32 seeds, novice bot, 60 years, the land as made today)
- The novice bot (5 random dabs a year for 30 years) gets a first run on all 32 seeds, median Year 11 (2 to 26).
  The run comes on the short rivers near the bottom edge, even where no long river reaches the sea (`sea.md`).
- The need named at Year 1: the way on 19 of 32 seeds, shade on 13. Mud was never the one named: shaded but muddy
  stream cells were always fewer than clean but unshaded ones (mud stays in the wording for a valley that is). "Ready, none yet" lasts a median 4 years
  before the first run (the strays' chance, 0.2 a year), up to 19 where the gravel comes and goes.
- The named need changes often (up to 11 times before a run). With the rule below, a median of 2 notes shows before
  the first run, at most 6.

## The need (pure, `sim/salmon.js` `salmonNeed`, worked out at the autumn run when the run is 0)
On the salmon way (as the run sees it, the leap and an invite included), count the stream cells (flow `RIVER_FLOW`
to `BEAVER_FLOW` times it). Then, in order:
1. **way:** fewer than `SALMON_MISS_STREAMS` (40) stream cells on the way: the river does not reach far enough.
2. **soon:** gravel is there (a cell clean and shaded) but no fish yet.
3. **shade** or **mud:** of the stream cells on the way, those clean but unshaded against those shaded but muddy;
   the larger names the need, shade on a tie (planting woods also holds the slopes).
Sent with the autumn reply as `need` (a word, or none once a run comes). Nothing saved; `SAVE_FORMAT` unchanged.

## When and where it shows (`ui/key.js` `tell`, the key's plate in the hint's place, any sheet, a third of a season)
- `NOTE_SEASONS` (a third of a season, 10 s at 1×; Build 142), and `NOTE_SECONDS` (5 s) at least (Audit 110, B-024). Spring clears the need,
  so each autumn tells its own, never last year's (B-023).
- From Year 3 (the first-minute hints are done), until the valley's first run. After a run, only once no fish came
  for `SALMON_RETURN` (4) autumns in a row (a flood's empty year is not news).
- At most one need note every 3 years; the same need again after 10. A need that changed (the way opened, so now
  shade) shows at the next autumn that the 3 years allow.
- It waits, and is not counted as told, while a first-minute hint, a sheet's first-time plate (Build 104) or another
  note (beavers, the first run, fed banks) shows. A red ring to invite at goes first: it says where (Build 128).
- The last need told and its year are kept per visit only (a reload may tell it again: harmless).

## Wording (Claude-led, change any with one line; two lines at most at 320 px, under 80 letters)
- way: "Salmon need a river that runs to the sea. Lower a way out of a lake"
- shade: "Salmon need shade: plant woods along a river that runs to the sea"
- mud: "Salmon need clean gravel: plant the bare slopes upstream to stop the mud"
- soon: "The river is ready: salmon should find it within a few years"
On the Water sheet the river that "runs to the sea" is the dark-arrowed one (Build 106, `views.md`), so the words
and the map say the same thing. Pools are never named: they help a run grow but never block one.

## Tests (Build 108)
`salmonNeed` names the way on a valley with no stream reaching the mouth, shade on a bare one that does, mud where
shade stands on a silted bed, soon where gravel waits, none once a run comes; the 3-year and 10-year rule; it waits
for a hint, a first-time plate and another note; no note before Year 3 or after a run (until 4 empty autumns); each
wording two lines at most at 320 px. Fails on 0.3.105 (no `salmonNeed`).

## Not chosen
Naming every missing need at once (the plate holds one line; one thing to do reads plainly); a note every autumn
(the need flickers; it would nag); a salmon line on the Water key all year ("salmon: none, needs shade": three lines
at 320 px with the key's own note); naming pools (not needed for a run).

## § Build 128: salmon notes that agree (Design 126, D-314; built in 0.3.129; Proposed, Claude: UI and wording)
**Seen** (0.3.126, a new player on No. 7 who planted 8 small woods): salmon came in Year 31 and were gone by Year 36 without a word; the red-ring
note came four times in 28 years, three times right beside "The river is ready", which says to wait.
**Measured** (16 valleys × 2 bots that plant only 10 dabs, in Years 3 and 4, 80 years: 32 runs): the ring note is told 10 times a
valley (median; 16 at most), since it is told whenever a ring comes back; the salmon died out 10 times, in 7 of the 32. The novice bot, 150 dabs, had
none in 16: it plants far more than a new player does.
**Rules**
1. The ring joins the teller (`ui/needs.js`): one gap (`SALMON_NEED_GAP`) for rings and needs together, the same one again after
   `SALMON_NEED_AGAIN`. With a ring there and none told in that time, the ring is the need; it says where. While salmon run, the ring is told once a visit.
2. **The end is news:** in the autumn the run has been empty `SALMON_RETURN` years, one line says it ended and why, in place of that autumn's
   need. After such an end, the next run says "back". Known from the page's own run numbers; a reload forgets it (harmless).
3. Beavers, replies, hints and plates go first, as today. The rings themselves, and Invite, do not change.
**Words** (two lines at 320 px): shade "The salmon run died out: too little shade. Plant woods along its river" · mud "The salmon run died out: mud on
its gravel. Plant the slopes upstream" · way "The salmon run died out: fish can no longer climb in from the sea" · soon "The salmon run died out. Its river
is clean again: more should come" · back "Salmon are back in the river".
**Tried** in a scratch copy on seeds 9 to 16 (not those it was thought up on): 9 → 1 ring notes a valley, 12 → 3 salmon notes in
80 years, and no ring beside "ready" within 2 years (17 times before).
**As built** (`ui/needs.js`; `tools/salmon-run.cjs --bots light` counts the notes): a ring already invited to is not told. The end is told whatever the gap,
counts as that need told, and the next note keeps its 3 years from it. If the plate is busy it waits for the next autumn; if fish come first it is dropped.
**Measured** (seeds 17 to 24, `light`, 80 years): ring notes 8 → 1 a valley (median); 4 ends on 2 valleys, each told, each return "back".
**Tests:** `needs.test`, `key.test`.
