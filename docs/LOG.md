# Log

One entry per PR, newest at the bottom. What changed, what was observed, bugs (B-xxx), and every Claude-led pick.
Audits move entries older than the last audit word for word to `archive/`.

## PR 1 · v0.0.1 · Setup (2026-12-06)
- **What:** project setup from the brainstorm conversation. CLAUDE.md, docs by topic, tests (docs health, terrain, browser
  smoke at 3 sizes), CI and Pages workflows, start-up hook, and the first screen: a seeded valley as a topographic map.
- **Why this shape:** lessons from the owner's seven earlier repos, gathered by three research subagents; the decisions that
  came from them are D-002 to D-008, each citing its source.
- **Owner's picks:** Watershed; phone first; plain JS + Canvas; reins split by area; up to 3 PRs a conversation, Claude merges;
  unseen force; real time with speeds; living topographic map; sandbox plus scenarios.
- **Claude-led picks (change any with one line):** survey-paper palette (green lowlands, ochre slopes, pale summits); a serif
  title plate; contours every 0.04 of height with every 5th heavier; a 256×256 valley carved down the middle and tilted
  toward the bottom edge; PR types Build / Design every 5th / Audit every 10th; docs caps 8 KB, PROGRESS 4 KB, code 500 lines.
- **Observed:** at 390×844 the sheet reads as a survey map: the valley runs down the middle, index contours stand out,
  hill shading works. Two things for the terrain toy: the map fills only the middle 45% of a portrait phone (zoom and pan fix
  it), and contours look soft because a 256 px image is scaled up (draw contours at screen resolution when zoomed).
