# Two new readings of the map: the Change sheet and the year's high water (spec, Design 45)

Status: **Proposed**, Claude-led (UI layout, look and code, within D-101's survey atlas and D-115). Two slices:
the Change sheet (Build 47) and the high-water line (Build 48). Closes the "erosion sheet" and "soil-loss sheet" lines
in `erosion.md` and `soil.md`, and "a flood sheet" in `floods.md`. No new mechanic: they show what the land already does.

## Why
Played 0.2.44 at 390×844 (Design 45, valley No. 21, 10× to Year 10): the land wears and fills (the woods' slopes hold,
bare ones lose soil, floods lay silt), but nothing shows *where* except contour lines creeping too slowly to notice.
Pillar 2 (read the land) and pillar 3 (slow cause, visible effect) want one glance to answer "what did my wood save?"
and "where did the wet year's water go?". D-101 already names an erosion sheet among the atlas's sheets.

## The Change sheet (Build 47, built in PR 47; steps tuned in D-116 to 0.0045 / 0.008 / 0.012)
- **What shows:** where the land has been lost and gained since the valley began. The land fades to pale paper as on
  the other sheets; ground that has lost height is washed rust red, ground that has gained is washed umber brown, each
  in three steps. Water stays (lakes, rivers, shore lines) so you can tell where you are. Contours stay.
- **The baseline:** the valley's start land, made again from its seed (`makeTerrain(seed)`; the same land to the bit,
  checked in Design 45). Nothing new is saved (`SAVE_FORMAT` unchanged) and an old save shows its whole history.
  Made in the Worker, which has the seed, once on the first request, and posted back as a transferable: 38 ms
  unthrottled (~150 ms at 4×), too long for a tap on the main thread. Until it arrives the sheet is plain paper.
- **The steps (measured, Design 45, height change since Year 1):** No. 3 at Year 15: 12.5% of cells lost 0.004 or
  more, 11.6% gained it; only 0.6% changed by 0.012 or more; largest 0.034. No. 21 at Year 15: 16.3% lost, 14.8% gained, 1.5% by
  0.012 or more, largest 0.030 (at Year 5: 1.9% lost, 4.0% gained). So the first step must be finer than 0.004: start at 0.002 / 0.006 / 0.02 (`CHANGE_STEPS`) and tune so
  a Year-15 valley shows change on 10 to 25% of its cells, the darkest step only on river cuts, fans and strokes. Since the land wears 3 times slower (D-325): 0.0015 / 0.0027 / 0.004, a third of
  0.0045 / 0.008 / 0.012; an old valley, worn at the old pace, shows darker than it did.
- **Strokes count:** land the player raised or lowered shows too (it is change). Not chosen: leaving strokes out
  (needs a saved layer of what the brush moved, a `SAVE_FORMAT` bump, for little gain).
- **Where:** the sheet button steps Map, Water, Soil, Forest, **Change**, then Map; the full bar (PC, landscape)
  gets a Change button; key **C**. "Change" is six letters, as wide as "Forest", so the 320 px bar keeps one row
  (`bar.test` widest-label check). Repainted through the water sweep (`renderChangeSheet`, a band of rows a frame),
  again whenever the Worker's land arrives (once a season) while it is shown.
- **Tests:** the baseline equals the start land; a cut cell washes red and a fan brown, in the right step; no change
  shows nothing; the button cycle and C; one row at 320×568 with "Change" showing; an old save opens the sheet.

## The year's high water (Build 48, built in PR 48; D-230)
- **What shows:** on the Water sheet only, a dashed blue line where water stood this year at its highest, so a wet
  year's spread, and a dry year's shrink, read at a glance against today's shore. Shores and rivers as now.
- **How:** the main thread keeps one byte a cell, this year's highest shown depth step, raised from each water it
  takes, cleared at the start of each spring. Traced with the shores' tracer (`square`) at `WATER_SHOW`, only while
  the Water sheet is shown, in the shore blocks and budget; a block retraces only when its highest step rises.
  Dashes 3 px on, 3 off, 1 CSS px, 60% of the shore line's ink (`HIGH_WATER_LINE` in `config.js`).
- **Not saved:** after a reload the line starts from the water at hand and grows from there. Not chosen: saving it
  (a format bump for a line that rebuilds within a season); a sixth sheet of its own (one more tap to cycle).
- **Cost check:** `npm run perf` water-sheet scenario before and after; if work p95 rises over 1 ms, trace the
  high water only every other shore turn.
- **Tests:** a cell flooded then dried keeps the dashes until spring; the line is drawn on the Water sheet only;
  a new spring clears it; old saves load.

## The sheet key (Build 56, built in PR 56; spec Design 55; D-117, D-118)
- **Why:** played 0.2.54 at 390×844 (Design 55, No. 21, 10× to Year 11): the Water, Soil, Forest and Change sheets
  each paint the valley in three or four washes, but nothing on screen says what a wash means. A new player sees
  "blue patches" and "pink pepper", not "damp ground" and "land lost". Pillar 2 (read the land) wants the answer on
  the screen. Once the hints end, the band between the map and the bar on a portrait phone stands empty (~100 px).
- **What shows:** while a sheet other than Map is shown and no hint is up, one plate in the hint's place (same spot
  rule, `hint.place`: below the map, else left under the title, else nowhere) with the sheet's name and its steps
  as small swatches, each a 14 px square of the sheet's own colour (read from the render palettes, never copied):
  - **Water:** Damp · Pooled · Deep, then "arrows: which way it flows · dashes: this year's high water".
  - **Soil:** Bare rock · Thin · Deep, then "darker where wet".
  - **Forest:** Young · Grown · Old, then "brown hatch: deadwood · dark hatch: burned".
  - **Change since Year 1:** Lost · Gained (the middle step of each), then "darker: more".
  Paper plate with a dotted border like the hint, italic serif, at most two lines at 320 px; no button, no tap target
  (it takes no pointer events, so a stroke under it still reaches the map where it overlaps).
- **Rules:** the hint wins (but for replies and due news, `replies.md`): while a hint shows, the key waits, and appears when the hint goes. Map shows no key.
  Switching sheets swaps the key in the same frame as the button's label. Wording and swatch size Claude-led.
- **Not chosen:** a key drawn on the canvas (it would pan and zoom with the map); a "?" button per sheet (one more
  target in a full bar); a key only the first time a sheet opens (the band is empty anyway, and players forget).
- **Tests (`tests/key.test.cjs`):** each sheet shows its own key with the right step count; Map shows none; a hint
  showing hides the key and its end shows it; no overlap with the bar, the map's edge stays clear at 390×844,
  320×568, 844×390 and 1280×800; the swatch colours equal the palettes; keys S, F, C and the sheet button agree.
