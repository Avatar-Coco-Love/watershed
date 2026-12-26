# Log, PR 129 (moved word for word from `LOG.md` in Build 132)

## PR 129 · v0.3.130 · Build: first-time lines (2026-12-26)
- **What:** `ui/firsts.js` (new), asked by `key.sync()`: the first snow, marsh, wet year, dry year and fire each get one line, once ever, under
  `watershed.firsts` (`systems/happenings.md` § Build 129, all five rules). No sim change, no save change.
- **Observed:** the first screenshot had the snow line up over a map with no snow on it yet: the Worker's water is ahead of the drawn map. The line now
  reads the water as last drawn. Counting snow and marsh every frame cost up to 1 ms; each array the Worker sends is now counted once.
- **Looked at** Nos. 3, 7 and 12, 21 to 23 years at 10×, 390×844: snow in Year 1, marsh in Year 4, a dry or wet year from Year 8 to 19; each line up 5 s.
- **Tests:** `firsts.test`, 42 (the file cannot load on 0.3.129: there is no `ui/firsts.js`). 2068 in all, green.
- **Not checked:** a real phone or player; a fire's line in ordinary play (the sign was set by hand; none burned in the three valleys).
- **Picks (Claude-led, change any with one line):** two years apart from start to start, by the clock; 50 marsh cells and 1% snow kept as specced; a line cut short
  by anything (also the menu, the time-lapse, or leaving the map for snow and marsh) is dropped and may come again two years on. It shows while the thing is there when
  it starts: at 10× five seconds are over a year, so a fire or the snow may be gone before its line is.
- **Moved word for word:** LOG PR 124, ROADMAP 129, changelog 0.3.111 and 0.3.112, two lines of Waiting on the owner.

