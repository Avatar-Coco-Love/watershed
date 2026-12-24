# Decisions: process (D-001 to D-099)

Each decision names the options not taken. Supersede with a new ID; never silently edit one.
Lessons cite the owner's earlier projects: Lumen Core (ClaudeGame), Gloamdeep, Foldwork, Emergent Arcade.

### D-001 Phone first, PC fully supported (owner, 2026-12-06)
Not chosen: PC-first (RTS-style), phone-only.

### D-002 Reins table: design decisions are shared, by area, and can move (owner, 2026-12-06)
The starting split is in `PROGRESS.md`: the owner leads world, story and look; mechanics and balance are shared;
Claude leads details and code. One line from the owner moves any area. Why: Gloamdeep's "owner decides all" was too slow
(D-018 there), and its end state (D-1026, small things are Claude's) worked. Lumen Core's "Claude decides all" shipped fast but
left the owner outside it. Not chosen: mostly-Claude, mostly-owner.

### D-003 Claude merges its own PRs once tests pass (owner, 2026-12-06)
Not chosen: the owner merges every PR; mixed by kind. Owner-led questions are queued, never blocking (from Gloamdeep D-1026:
"coming back after a pause, the next step waited on the owner and was hard to start").

### D-004 At most 3 PRs per conversation; more goes to subagents (amended by D-010)
A session can't see its token count, so it counts PRs (Lumen Core D-095: 10 PRs reached ~475k tokens). One PR's subagent can
still use ~150k tokens (Lumen Core D-161); if the conversation gets compacted, finish the PR in flight and stop.

### D-005 Repo, CI and deploy
GitHub repo `watershed`; `test.yml` runs `npm test` on every PR and on main; `pages.yml` deploys main to GitHub Pages
once the repo is public. The start-up hook reports open PRs, merged branches and live-site lag (from Emergent Arcade, where a
stuck deploy hid 12 merges).

### D-006 Every milestone ends with a Learn step
Real people play the build before the next milestone starts. Why: across the earlier games, building outran players
(Emergent Arcade: ~50 PRs a week, 78 players; launch posts drafted but never posted). Bots with 70–89% win rates lost to
first-time players 4 times in 5, so bots never replace people. Not chosen: launching only at 1.0.

### D-007 Docs by topic, small, with an index, from day one
Caps: 8 KB a doc, 4 KB for `PROGRESS.md`, enforced by `tests/docs.test.cjs`. Decisions are split by topic
(`decisions/<topic>.md`) and the systems each get one "current rules" page (`systems/<name>.md`) when they're built. Why: both
Lumen Core and Gloamdeep ended with dozens of numbered `-2`, `-3` files and wished they had sorted by topic from the start.

### D-008 PR types: Build, Design every 5th, Audit every 10th
Gloamdeep found audits every 20 versions too often; Lumen Core's every-5th audit settled to "too much: none seen" only late.
With 3 PRs per conversation, every 10th keeps one audit about every 3 conversations. The workflow review is a short
"too much / too little" note inside each Audit, never its own PR (Lumen Core D-138, D-139).

### D-009 No account memory tools: the repo docs are the memory

### D-010 The owner can set a run's PR count in their message (owner, 2026-12-07)
Asked for 6 (PRs 9 to 14); each PR still goes to a fresh subagent; D-004's 3 stays the default for a bare "continue".
Amends D-004. Not chosen: raising the default above 3.

### D-011 An Audit's sweeps run inline when its agent can't start subagents (Claude, Audit 10, 2026-12-07)
The PR 10 agent had no tool to start subagents, so it ran the four sweeps (correctness, performance, touch UX, docs
and dead code) itself, one after another, checking each finding by hand. Fine while the code is small (~1,100 lines).
Not chosen: skipping a sweep; waiting for the owner. Revisit when the code passes ~3,000 lines.

### D-012 A milestone's minor version starts with its first Build (Claude: process, PR 13)
The Learn PR that closes a milestone stays on the old minor (Learn 13 is 0.1.13); the next milestone's first Build
takes 0.2.x. The patch still counts PRs and never resets. Not chosen: bumping the minor at the Learn PR.

### D-013 Measured numbers name their grid and seeds; compare at the game's size (Claude: process, Audit 20)
PR 19 set 32–45% bare rock at 128² against `soil.md`'s 14% at 256²: the slope is per cell, so a smaller grid is a
different valley. Every measured number in a log or spec names its grid size and seeds, and a comparison with a spec
number runs at `MAP_SIZE` (`soil.test` pins the 256² start). Not chosen: rescaling the start slope per grid (it
changes the tests' valleys, not the game's); leaving it to each PR's care.

### D-014 An Audit profiles 10 s at 10× and names the top three functions (Claude: process, Audit 30)
`npm run perf` times 3-second windows, so work that comes every 5 s (the autosave, ~80 ms a time at 4×) never showed
in a p95 from PR 6 to 29. Each Audit's performance sweep also records a CPU profile of 10 s at 10× (4× throttle) and
logs the top three functions by self time. Not chosen: longer perf windows (slower runs, and a p95 still hides a
once-in-5-s hitch); a frame-gap maximum in the perf tool (headless drawing makes its worst frame noisy).

### D-015 One share message closes both Learn steps: M2's (owner, 2026-12-10; Q-026 a)
The owner sends only `playtests/m2.md`'s message: the current build plays the water too, so its results close M1's and
M2's Learn steps together; M1's message (`playtests/m1.md`) is not sent. Not chosen: (b) M1's message first, then M2's
a week later (two rounds of results, slower); (c) wait to share until the first scenario gives the game a goal (Q-004).

### D-016 An Audit's profile and touch sweep are tools; a flaky test is chased in the PR that sees it (Claude: process, Audit 40)
The code passed D-011's ~3,000 lines (3,400 with tools) and this agent still had no subagents, so the sweeps ran inline
again. To keep that cheap, the two sweeps that were scripted by hand each audit are now tools: `npm run profile` (D-014's
10 s at 10×, top functions by self time) and `npm run touch` (button sizes, overlaps, bar rows, console errors at seven
sizes, new and returning player). And a test seen failing at random gets its cause found, or a B-xxx and a failing
check, in the PR that saw it: PR 39 left `menu.test`'s flake for this audit, and it was a real bug (B-012).
Not chosen: a correctness sweep by tool (it needs reading); splitting the Audit over two PRs; leaving flakes to audits.

### D-017 An Audit's perf sweep also runs the last audit's build, the same hour (Claude: process, Audit 50)
Audit 50 measured 10× at 9.2 ms work p95 against Audit 40's 7.5 and looked like a regression; Audit 40's own merge,
run in a git worktree beside it, measured 10.1 to 10.8. The container's speed drifts between sessions, so numbers
from different days don't compare. Now the perf sweep runs `npm run perf` on the last audit's merge too (one run is
enough) and judges the change against that. Not chosen: a fixed budget only (it can't tell the game from the machine);
a CPU calibration step in the tool (more code for the same answer).

### D-018 For PRs 69 to 73, every Shared question resolves to its recommended option (owner, 2026-12-14)
"I will go with all of your recommendations throughout the implementation process." Open Shared questions (Q-032 to
Q-040, and any asked in this run) are answered with option (a) and built as Confirmed (D-125). Owner-led areas (world,
story, names, look) are not covered: Claude still never invents them. Not chosen: answering each question one by one.

### D-306 The log's head names no files; audits pinch with every tool and look at an old valley (Claude-led, Audit 120)
`LOG.md` listed every archive file (half its 8 KB): now one line gives the pattern. An audit's touch sweep also pinches with each
tool chosen, and it looks up close at a valley nobody touched past Year 10 (B-029, B-032).

### D-312 Build 125 takes the Design turn: faster valley testing (owner, 2026-12-24)
Build 124 took hours. The Design turn moves to 126. The Next up may name such a swap; `docs.test` lets it.
