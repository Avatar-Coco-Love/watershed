# Log

One entry per PR, newest at the bottom. What changed, what was observed, bugs (B-xxx), and every Claude-led pick.
Audits move entries older than the last audit word for word to `archive/`. PR 1 to 3: `archive/log-pr1-3.md`; PR 4 to 5: `archive/log-pr4-5.md`; PR 6 to 8: `archive/log-pr6-8.md`; PR 9 to 10: `archive/log-pr9-10.md`; PR 11 to 12: `archive/log-pr11-12.md`; PR 13: `archive/log-pr13.md`; PR 14: `archive/log-pr14.md`; PR 15: `archive/log-pr15.md`; PR 16: `archive/log-pr16.md`; PR 17 to 18: `archive/log-pr17-18.md`; PR 19: `archive/log-pr19.md`; PR 20 to 21: `archive/log-pr20-21.md`; PR 22 to 23: `archive/log-pr22-23.md`; PR 24 to 25: `archive/log-pr24-25.md`; PR 26 to 28: `archive/log-pr26-28.md`; PR 29 to 30: `archive/log-pr29-30.md`; PR 31: `archive/log-pr31.md`; PR 32: `archive/log-pr32.md`; PR 33 to 34: `archive/log-pr33-34.md`; PR 35 to 36: `archive/log-pr35-36.md`; PR 37 to 38: `archive/log-pr37-38.md`; PR 39: `archive/log-pr39.md`; PR 40: `archive/log-pr40.md`; PR 41: `archive/log-pr41.md`; PR 42 to 43: `archive/log-pr42-43.md`; PR 44: `archive/log-pr44.md`; PR 45: `archive/log-pr45.md`; PR 46 to 47: `archive/log-pr46-47.md`; PR 48: `archive/log-pr48.md`; PR 49: `archive/log-pr49.md`; PR 50: `archive/log-pr50.md`; PR 51: `archive/log-pr51.md`; PR 52: `archive/log-pr52.md`; PR 53: `archive/log-pr53.md`; PR 54: `archive/log-pr54.md`; PR 55: `archive/log-pr55.md`; PR 56 to 58: `archive/log-pr56-58.md`; PR 59 to 60: `archive/log-pr59-60.md`; PR 61: `archive/log-pr61.md`; PR 62: `archive/log-pr62.md`; PR 63: `archive/log-pr63.md`; PR 64: `archive/log-pr64.md`; PR 65: `archive/log-pr65.md`; PR 66: `archive/log-pr66.md`; PR 67: `archive/log-pr67.md`; PR 68: `archive/log-pr68.md`; PR 69: `archive/log-pr69.md`; PR 70: `archive/log-pr70.md`; PR 71: `archive/log-pr71.md`; PR 72: `archive/log-pr72.md`; PR 73: `archive/log-pr73.md`; PR 74: `archive/log-pr74.md`.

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

## PR 76 · v0.3.76 · Build: two tries to keep bends travelling, both off (2026-12-15)
- **What:** `sim/meander.js` gains two trials behind config switches, both shipped off (D-250): `MEANDER_BEACH` (a
  beach stops `MEANDER_POOL` under its inner bank; the surplus goes `MEANDER_REACH` cells down the river) and
  `MEANDER_ALONG` (the scour reads the bed up and down the river too). `tools/meander-run.cjs` now reports bend speed
  after Year 100, river-bed soil and gravel cells. Play unchanged (same numbers, same saves).
- **Measured** (`meander-run.cjs`, 256², seeds 1 to 4, 300 years, novice and idle; bend speed Years 100 to 300 in
  cells per 25 years): as built 0.5+ on 2 of 8; beach 0 of 8 (−0.11 to 0.44); beach + along 2 of 8, rivers 2.8 points
  narrower on seed 4 novice. Bed soil within 0.004 of the before-valley's (no bends) on every run: the wash fills the
  beds whether bends cut or not. Cost of the beach pass: within noise (1.39 against 1.40 ms a pass, 256²).
- **Tests:** `meander.test` +2 (the cap, on, carries soil and keeps it exactly; both trials ship off). Both fail on
  0.3.75. 1198 tests in all.
- **Bugs:** none new.
- **Claude-led picks (change any with one line):** ship neither (D-250's bar missed); keep both switches for a
  retry after Links 2 (floods scour the beds, Q-042 b); the Year-100 speed uses the Year-21 banks as its scale; Next
  up Build 77 = tree marks keep up at 10× (Debt, needs nothing from the owner). Archived word for word: LOG PR 74,
  D-238 to D-240, meanders.md's Design 45 choice and Meanders 1 measured.
