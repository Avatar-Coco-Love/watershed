# Log: PR 101 (moved word for word from LOG.md in Build 104)

## PR 101 · v0.3.101 · Build: tree ages past 255 years survive a save (2026-12-17)
- **What:** `SAVE_FORMAT` 12 → 13: tree ages are saved as whole years in 16 bits (to 65535) instead of 8 (to 255).
  `UPGRADES[12]` widens a format-12 save's 8-bit ages to 16 bits, every age as it was; ages it can't read are left
  as they are and the load drops only the trees (as before). A 256² save grows by ~87 KB (~1.4 → ~1.5 MB). The Debt
  line moved word for word to `archive/roadmap-done.md`; LOG PR 98 and CHANGELOG 0.3.81 to 0.3.83 archived word for word.
- **Observed** (headless): ages 0, 254.6, 256, 300, 499.75, 1234, 65535 round-trip to their nearest whole year; a
  format-12 save loads with every 8-bit age and its cover; the sliced autosave still equals the save made at once.
- **Tests:** new `treeage.test` +5 (format 13; ages past 255 round-trip; a format-12 save upgrades with every age;
  its cover; broken format-12 ages drop only the trees; three fail on 0.3.100: 300 loads as 255, no `UPGRADES[12]`).
  `forest.test`'s size cap 540 → 630 KB (the trees now add ~623 KB to a 256² save). 1405 in all, green.
- **Bugs:** none new.
- **Picks (Claude-led, change any with one line, D-281):** 16 bits (not a separate high byte); an upgrade step that
  widens the old ages rather than reading two shapes; unreadable old ages drop the trees as before. No Shared or
  owner question. Next up Build 102, Today's valley.

