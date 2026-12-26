# Docs index: what each file holds and when to read it

| File | Holds | Read when |
| --- | --- | --- |
| `PROGRESS.md` | Counter, reins, Next up, waiting on the owner | Every conversation, first |
| `VISION.md` | Pitch, confirmed choices, pillars | A design question, or unsure an idea fits |
| `ROADMAP.md` | Milestones, ready items, debt | Picking or splitting work |
| `QUESTIONS.md` | Open questions with options: game, UI, process | Before asking the owner anything |
| `QUESTIONS-SIM.md` | Open questions: water, erosion, floods, soil, forest | Before asking about a sim system |
| `QUESTIONS-FIRE.md` | Open questions: drought and fire | Before asking about dry years or fire |
| `decisions/process.md` | How we work (D-001+) | Changing the workflow |
| `decisions/design.md` | Game decisions (D-100+) | Touching a mechanic or the look |
| `decisions/ui.md` | UI layout, wording and sound picks (D-114+; How to play follows a turned phone, D-272; Today's valley, D-282; older ones in `design.md`) | Touching the bar, hints, layout or sound |
| `decisions/tech.md` | Code and tool decisions (D-200+) | Touching architecture or tests |
| `decisions/drawing.md` | How the map is drawn within budget (D-204, D-209, D-210, D-218, D-219, D-223, D-224, D-233, D-234, D-235, D-236) | Touching drawing or perf |
| `decisions/frame.md` | A frame on screen while the view moves: the pinch's glide (D-237), the wheel and pan's too (D-274); tree marks at 10× (D-253) | Touching pinch, pan or zoom drawing, or the tree marks' queue |
| `decisions/water-drawing.md` | Drawing the water, shores and rivers within budget (D-225, D-226, D-227, D-230, D-231) | Touching water drawing or perf |
| `decisions/life.md` | M3, life in the river: wetlands, meanders, beavers, salmon; the connected-ecosystem pillar (D-120 to D-126, D-241 to D-244) | Touching M3 |
| `decisions/life-water.md` | M3 code picks for wetlands, meanders 1 and 2, Salmon 2, the saved flow, the leaking dam and why bends settle (D-238 to D-240, D-245 to D-250); the bend switches retried (D-261); bends do not slow, the count did (D-273); the towers' fix built, off (D-308), waits for a second try (D-310), tried again and off by one gate (D-311) | Touching wetlands, meanders, salmon or the save |
| `decisions/links.md` | The links run: the run of 6 from PR 77 (D-251, archived), Q-042 and Q-043 answered (D-252); Links 1, woods soak the rain (D-254); Links 2, floods scour the beds (D-255); Q-023 answered (D-256); Links 3, a long drought thins young woods (D-257); Snowmelt 1 (D-258); a fourth run of 6 from PR 83 (D-259, archived); Q-044 answered, woods shade the snow (D-260); a fifth run of 6 from PR 89 (D-269); a sixth from PR 98 (D-278, archived); a seventh from PR 114 (D-297) and its picks (D-298); Design 126's picks (D-314); how goals are checked (D-292) | Touching Links 1 to 3, Snowmelt or Scenarios |
| `decisions/snow.md` | Snow's code and balance picks from Snowmelt 2 on: woods shade the snow (D-262); Snowmelt 3's spec, rain on snow (D-263); Snowmelt 3 built (D-266); Snowmelt 4, snowy and thin winters (D-271) | Touching snow or snowmelt |
| `decisions/lapse.md` | The time-lapse and its share picture (D-264); PR 88's pick, Time-lapse 2 (D-265); Build 87's look picks (D-267); Build 88's marks (D-268); Build 89's sheet switch (D-270) | Touching the time-lapse or the share picture |
| `decisions/upkeep.md` | Upkeep: the cost of a step, the size of a file; Design 95's picks, Builds 96 and 97 (D-275); the red rings' search cut (D-276); § sheets out of main.js (D-277); the Plant dab out (D-279); the autosave saves less (D-280); tree ages in 16 bits (D-281); the touch tool opens every menu step (D-283); sweeps on GitHub, saved by key (D-313); worn land redrawn in turn (D-315) | Touching the autumn step's cost or main.js's size |
| `decisions/views.md` | Reading the map, from the owner's playtests: the arrows and salmon fixes (D-284), a sheet's first-time plate (D-285, archived), the sea arrows (D-286), salmon notes (D-287), sea-reaching start valleys (D-288), fill the lakes (D-289), the beds' fall (D-290), a note's 5 seconds and land 2 pinned (D-291), a note waits for a plate (D-293), curved meadows built but off (D-307), then on for new valleys, a little steeper (D-309) | Touching the sheets' words, the arrows or salmon notes |
| `decisions/controls.md` | The player's tools: brush sizes and speeds, planting one tree (D-294), salmon put in by hand and drawn as fish (D-295), Clear (D-296), lake salmon feed the shore (D-299), replies over the hints (D-300), how your salmon fare (D-301), how a lake feeds its shore (D-302), its trees only (D-303), the stocked numbers kept (D-304), Invite acts on the lift (D-305) | Touching the brush, Plant, Invite or the size plate |
| `decisions/sim.md` | Simulation decisions: water, erosion, weather (D-206, D-208, D-211+), soil, forest, rock, silt (D-213 to D-217) | Touching a sim system |
| `systems/<name>.md` | One page of current rules per system (`terrain`, `time`, `save`, `water`, `erosion`, `floods`, `soil`, `forest`, `menu`, `drought`, `fire`, `seasons`, `shores`, `sheets`, `help`, `wetlands`, `meanders`, `beavers`, `salmon`, `sound`, `links`: how they all connect, `scenarios`, `snowmelt`, `timelapse`, `today`: the day's shared valley, `views`: a sheet's first-time plate and the sea arrows, `salmon-notes`: what the salmon still need, `sea`: start valleys with a river to the sea, `meadows`: the filled lake beds without straight contour lines, `replies`: every tap gets an answer, `stocked`: salmon put in by hand, their bots, news and the shore they feed, `river-lines`: rivers on a paused load, smooth up close (Build 127), `happenings`: first-time lines and the map's signs (Builds 129, 131), `upkeep`: specs for builds that keep the game light, `sweeps`: many valleys at once, here or on GitHub) | Working on that system |
| `playtests/<milestone>.md` | A Learn step: the share message, what to watch for, results | Sharing a build, or results arrive |
| `ORCHESTRATION.md` | PR types, how much to test, subagent brief | Before a valley sweep, a "continue" run, a Design, Audit or Learn PR |
| `CHANGELOG.md` | Player-facing history | Writing the record (top entry only) |
| `LOG.md` | Per-PR notes, bugs (B-xxx), Claude-led picks | Grep only; read the newest entry |
| `inbox/` | Owner drops notes, playtest results | Anything besides README there |
| `archive/` | Older text, moved word for word; answered questions in `QUESTIONS-ANSWERED.md` | Grep only |
