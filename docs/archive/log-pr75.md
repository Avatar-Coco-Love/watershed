# Log, PR 75 (moved word for word from LOG.md in Build 77)

## PR 75 · v0.3.75 · Design: the links mapped, Scenarios specced, why bends settle (2026-12-15)
- **What:** new `systems/links.md` (every link between systems read from the code at 0.3.74: 24 built links, 7 loops
  that close, 5 open; Links 1 to 3 specced) and `systems/scenarios.md` (goals as data, Reach/Hold/Keep, the readings
  a goal may use, `goals.js`, save format 12, card, list, completed screen, slices; no names or story); `meanders.md`
  § why bends settle; D-249; Q-042 (which loop first), Q-043 (how a scenario runs). No gameplay code.
- **Played** 0.3.74 at 390×844 (No. 1, 10× to Year 11, no planting): lakes and branching streams, marsh tufts at
  lake heads, no woods (valleys start bare). No console errors.
- **Measured** (scratch probe on a copy of `meander.js`, 256², seeds 1 to 4, idle, 150 years): rock-limited cuts
  0.2 to 0.4 every decade (not rock); 70 to 95% of each decade's cut back on those cells by its end; 11 to 37% of cut
  cells cut again; mean river-bed soil 0.013 → 0.025 on all 4 (passes `SALMON_SOIL` 0.02 near Year 80 to 110); bend
  edges with no higher outer bank 0.91 → 0.96.
- **Tests:** none new (docs only); docs checks green.
- **Bugs:** none new.
- **Claude-led picks (change any with one line):** the links map's shape (built table, closing loops, open loops);
  Links 1 to 3 and their order offered as Q-042 (A soak, B scour, C drought); D and E not proposed now; scenario
  machinery (data list, `goals.js`, format 12, card folded to one line, list under Continue, before/after picture);
  Build 76 = the bends fix (D-249, code toward D-122's speed); ROADMAP Audit 70 line and LOG PR 73 archived word for
  word; next up Build 76.
