# Log: PR 105 (moved word for word from `LOG.md`, PR 108)

## PR 105 · v0.3.105 · Design: the sea arrows, salmon notes and sea-reaching valleys, measured (2026-12-21)
- **What:** no gameplay change. New `tools/sea-run.cjs` (reach of the salmon way, the arrows' cost, the need a
  salmon note would name, seven ways to reshape the start land). Specs: `systems/views.md` § the sea arrows (Build
  106), `systems/salmon-notes.md` (108), `systems/sea.md` (109, Q-048). ROADMAP order 106 to 109; LOG PR 102 archived.
- **Observed:** a river runs from the upper valley to the sea on 3 of 64 seeds at Year 10, 7 at Year 30; still the
  novice bot gets a run on 32 of 32 (median Year 11) by the bottom edge. Filling the lakes on the valley's way did
  best (16 of 32 at Year 10); channels fail (the land's floor is clamped at 0 on 42 of 64 seeds; a head gathers
  little water). The way with no leap costs 0.02 to 0.36 ms at 256²; a walk down the flow costs more and disagrees.
  Mock-up at 390×844 (scratch, over 0.3.104): No. 1 Year 10, 27 of 82 arrows strong, one line to the mouth.
- **Tests:** none new (Design); 1561 in all, green.
- **Bugs:** none new. Note: the main thread's water has no `size` (a scratch call of `salmonWay` on it found
  nothing); the spec says to pass it.
- **Picks (Claude-led, change any with one line, D-286, D-287, D-288):** the arrows' ink and halo widths and the
  key and plate words; the four need wordings, from Year 3, at most every 3 years, the same after 10; 40 stream
  cells for "way"; the build order 106 to 109; Q-048's options and its recommendation (fill).
