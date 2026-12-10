# Progress (read this first; keep under 4 KB)

PR counter: 25
Version: 0.2.25
Milestone: M2 Soil and forest (0.2.x): soil built (PR 14); forests specced (Design 15); menu built (PR 16); Forests 1 and 2 built (PRs 17, 18); rock wears slowly (PR 19); Audit 20; floods lay silt (PR 21); the held brush within budget (PR 22); drawing in its own file (PR 23); a forest year in less time (PR 24); Design 25 (start view, dry years, fire). M1 Water built (PRs 7 to 12); its Learn 13 waits on the owner's playtest
Playtest: https://claude.ai/artifact/3At3HaJMGFjgAk8WwNWBjQ (private; republish the same link each PR)
Live site: https://avatar-coco-love.github.io/watershed/ (deploys on every merge)

## Reins
| Area | Who leads | Notes |
| --- | --- | --- |
| World, story, names | Owner | Claude proposes, never invents |
| Feel and look (art direction) | Owner | Confirmed: living topographic map (D-101) |
| Mechanics (what the player can do, what the systems do) | Shared | Claude offers options, owner picks |
| Numbers that change play (balance) | Shared | Claude may tune within a range the owner approved |
| Visual and sound details, wording, UI layout | Claude | Every pick listed in the PR |
| Code, tests, tools, performance, bug fixes | Claude | |

## Next up
Build 26 (ready): the map fills a tall phone: the game opens zoomed to fill the space between the plates and the bar
(`systems/terrain.md` § start view, D-107; ROADMAP M2). Claude-led layout; needs nothing from the owner.

## Waiting on the owner
- **Share it.** Send the message in `playtests/m1.md` with the live-site link to 3+ people to play on their phones,
  then drop what they did in `docs/inbox/` (what to watch for is in the same file). Closes M1's Learn step.
- Read the plans in 0.2.25: dry years (`systems/drought.md`) and wildfire (`systems/fire.md`). New questions Q-023
  to Q-025 in `QUESTIONS-FIRE.md`: how dry, who starts fires, how far they run. They will be built on the recommended options.
- Play 0.2.24: it should look and play just like 0.2.22. Anything different is a bug.
- Play 0.2.22: hold a finger on the map for a few seconds, then lift. Is it smooth? Do the thin lines under the finger
  turn into full lines at once when you lift?
- Play 0.2.21: valley No. 2 (`?seed=2`) at 10× to Year 8, then tap **Soil**. Does the silt beside the rivers show (Q-022)?
- Play 0.2.19: 10× for a century on the **Soil** sheet. Rivers cut the brown soil fast, then slow at the grey rock.
  Do the river beds hold their shape at a pace you like (Q-021)?
- Play 0.2.18: plant a wood, then 10× for a century or two and tap **Forest** (or F). Does it spread and renew at a
  pace you like (Q-019)? Do the three greens read as young, grown, old?
- Play 0.2.17: tap **Plant** (or P) and hold it on a slope, then 10× for a few decades. Do the tree marks read as
  woods? On the **Soil** sheet, does the grey stop at the wood's edge (Q-018, Q-019)?
- Play 0.2.16: tap **Menu** (or M), then **New valley**. Is it easy to find on your phone (it sits after 10×)?
- Play 0.2.14: tap **Soil** (or S), then 10× for a few decades. Can you see the grey rock creep along the ridges (Q-015)?
- Play 0.1.12 at 10× to Year 9 (valley No. 1): the plate says **Wet year**. Can you see where the water goes (Q-014)?
- Play 0.1.11 at 10× for a few decades: do you see the rivers cut in and the lakes fill? Too fast, too slow (Q-012)?
- Play 0.1.9: tap **Water** (or W) after two or three years at 10×. Can you read where water pools and which way rivers run?
- Play 0.1.8's brush: hold a finger on the map. Is it quick enough now, and the right size?
- Try the controls: pinch to zoom, two fingers to move, one finger to shape. Does it feel right?
- Open questions in `QUESTIONS.md` (game, UI), `QUESTIONS-SIM.md` and `QUESTIONS-FIRE.md` (systems): Q-018 to Q-025
  among them. Systems are built on the recommended options, one line each in `config.js`. None blocks the next PRs.
