# Progress (read this first; keep under 4 KB)

PR counter: 34
Version: 0.2.34
Milestone: M2 Soil and forest (0.2.x): soil, forests, rock, silt, the start view, dry years, Fire 1 and 2, the four seasons on the map
built (PRs 14 to 34; list in `ROADMAP.md`). M1 Water built (PRs 7 to 12); its Learn 13
waits on the owner's playtest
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
Design 35: play the year round at 390×844 (all four seasons on the map), specs for the next items, and the Learn
step for M2 (`ROADMAP.md`). Options for any Owner or Shared pick go to `QUESTIONS.md`; the rest needs nothing.

## Waiting on the owner
- **Share it.** Send the message in `playtests/m1.md` with the live-site link to 3+ people to play on their phones,
  then drop what they did in `docs/inbox/` (what to watch for is in the same file). Closes M1's Learn step.
- Play 0.2.33 at 1× through a year with a wood: does the damp ground green in spring, the woods turn in autumn,
  and frost read in winter?
- Play 0.2.31: after a fire, tap **Forest** (or F). Do the dark hatches read as burned woods? Fires measured rarer but
  bigger than planned: pick in Q-025 (`QUESTIONS-FIRE.md`).
- Play 0.2.34 at 10× for a minute: smoother than before? The map should look exactly as in 0.2.33.
- Play 0.2.28: `?seed=14`, plant a big wood across the middle in Year 1, then 10× to Year 30 (dry): lightning
  lights it just right of centre. At 1×, can you follow the red front? Too big, too small (Q-025)?
- Play 0.2.27: `?seed=3` at 10× to Year 12, a **Dry year**. Do lakes shrink, woods stay damp? Hard enough (Q-023)?
- Play 0.2.26 on your phone, upright: the map should fill the screen between the name plate and the buttons when it
  opens. Pinch out (or 0) for the whole valley. Too close, or just right?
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
- Older asks, any you have time for: 0.2.14 grey rock creeps along ridges on **Soil** (Q-015); 0.1.12 the **Wet year**
  plate at Year 9 (Q-014); 0.1.11 rivers cut in, lakes fill (Q-012); 0.1.9 the **Water** sheet; 0.1.8 brush speed and
  size; the controls (pinch, two fingers to move, one to shape).
- Open questions in `QUESTIONS.md` (game, UI), `QUESTIONS-SIM.md` and `QUESTIONS-FIRE.md` (systems): Q-018 to Q-025
  among them. Systems are built on the recommended options, one line each in `config.js`. None blocks the next PRs.
