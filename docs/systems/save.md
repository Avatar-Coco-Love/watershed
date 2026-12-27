# Save: current rules

Status: **Proposed**. Code: `src/sim/save.js` (pure), `src/ui/store.js` (localStorage), `src/ui/saver.js` (when). Decision: D-205.

- One valley is kept, under the key `watershed.valley`, as `SAVE_FORMAT` 16: seed, size, the land it was made as (`land`, 1, 2 or 3: `systems/sea.md`, format 14), every height, the clock
  (seasons, speed, paused), the water (its step count and every depth, stored as √depth in 16 bits, and the snow lying the same way, or null;
  `systems/snowmelt.md`), the soil depth
  (the same way; `systems/soil.md`), the trees (cover in 8 bits and age, to the nearest year, in 16 bits since format 13, deadwood as soil;
  `systems/forest.md`) fires and scars (`burn`, 8 bits; `systems/fire.md`) and wetlands (`wet`, soaked years signed, 8 bits;
  `systems/wetlands.md`), and beaver colonies (`beavers`, 3 whole numbers each; `systems/beavers.md`). A 256² save is ~1.5 MB (with the flow, Audit 70, and 16-bit ages). The camera, the tool and the brush are not kept.
- Format 13 (before Build 109) upgrades to 14 as land 1, so an old valley's Change sheet and time-lapse make its own
  Year 1 again; a land that can't be read is 1.
- Format 1 (before water, PR 4 to 6) upgrades to 2 with no water: the valley starts dry from the current season.
  Water that can't be read is dropped; the land still loads. Format 2 (before soil, PR 7 to 13) upgrades to 3 with no
  soil: it is laid on the land as on a new valley (so is soil that can't be read). Format 3 (before trees, PR 14 to 16)
  upgrades to 4 with no trees; trees that can't be read are dropped. Format 4 (before fire, PR 17 to 27) upgrades to 5
  with no fires and no scars; scars that can't be read are dropped, the trees kept. Format 5 (before wetlands, PR 28
  to 61) upgrades to 6 with no wetlands (every cell at 0 soaked years); a count that can't be read starts at 0 too.
  Format 6 (before beavers, PR 62 to 65) upgrades to 7 with no colonies; a colony that can't be read is dropped (its
  dam is land, kept). Format 7 (PR 66) upgrades to 8 with no invite. Format 8 (before salmon, PR 67) upgrades to 9
  with no run (`forest.salmon`: 4 years' spawners and this year's run); a number that can't be read is 0. The
  gravel and the way are worked out each autumn, never saved: a valley reloaded in autumn shows its chevrons next year. Format 9 (PR 68) upgrades to 10 with no salmon invite
  (`forest.fishInvite`, a cell or −1); red rings and fed banks were then worked out at the next run. Format 10
  (PR 69) upgrades to 11 with no flow, no red rings and no fed banks; since 11 all three are kept (Audit 70, D-246). Format 11 (PR 70 to 81) upgrades to 12 with no
  snow lying (`water.snow`, Snowmelt 1); its next winter lays it; snow that can't be read is none, the water kept. Format 12 (PR 82 to 100) upgrades to 13 with
  every tree age as it was (8 bits, 255 at most, widened to 16; Build 101); ages that can't be read drop only the trees. Format 14 upgrades to 15 with no stocked salmon (`forest.stocks`, Build 114). Format 15 upgrades to 16 with its one invite in the new list and its brown circles chosen as it is read (`beaver-rings.md`, Build 141). Not saved: the water the woods hold in the ground (`water.soak`,
  Links 1, D-254; a loaded valley's ground starts empty and fills within a season).
- It saves `SAVE_MIN_GAP` (0.5 s) after a stroke is lifted or a button or key is pressed, every `AUTOSAVE_SECONDS` (5 s)
  while the clock runs (`AUTOSAVE_FAST_SECONDS`, 15 s, at 10×; Build 99, D-280), and when the page is hidden or closed.
  A save the same as the last one written is not written again (D-280). Never in the middle of a stroke, except on hide.
  The timed saves run in slices, one a frame (`saveSteps`, D-222: the largest ~10 ms at 4×, against ~80 ms at once),
  from a copy taken at the first slice; on hide, close and the menu the whole save is written at once.
- On start: the save loads. A `?seed=` link for another valley resumes it and asks first (`systems/menu.md`, Build 16);
  `?seed=N&new=1` (New valley) starts N and saves it at once; a link with no save starts its valley and saves it at once.
  Then the address goes back to the plain page. A save from a newer game, of another size, or broken, is not read: seed 1 (or
  the asked seed) starts fresh.
- No storage (private mode, a sandboxed frame): the game runs, nothing is kept. Every access is in try/catch.
- Changing the save shape: bump `SAVE_FORMAT`, add `UPGRADES[old]` in `src/sim/save.js`, and a test that loads an old save.
- Starting over (D-106, the owner's answer to Q-006): one valley is still kept; the menu's **New valley** asks once,
  then replaces it with a fresh valley on a new seed (`systems/menu.md`, Build 16). No save slots.
