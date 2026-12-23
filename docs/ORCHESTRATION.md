# Orchestration: PR types and subagent briefs

## PR types
- **Build** (default): the Next up item from `PROGRESS.md`, one playable slice.
- **Design** (PR number % 5 == 0, not an Audit): no gameplay code. Play the current build with Playwright and look at
  screenshots; write specs for the next 3–5 roadmap items into `systems/` or `ROADMAP.md`; turn answered questions into
  decisions; put new owner questions in `QUESTIONS.md`; cut what doesn't serve the pillars in `VISION.md`.
- **Audit** (PR number % 10 == 0): fan out 4 subagents in parallel (correctness bugs; performance on a throttled phone;
  touch/mobile UX; docs drift against code plus dead code). The performance sweep also profiles 10 s at 10× (4×
  throttle, `npm run profile`) and logs the top three functions by self time (D-014), and runs `npm run perf` once on the last audit's merge (a git
  worktree) to compare like with like (D-017); the touch sweep starts from
  `npm run touch` (D-016), pinches with each tool chosen, and looks up close at an untouched valley past Year 10 (D-306). Verify each finding yourself, fix the top ones in
  one PR, log the rest under Debt in `ROADMAP.md`. Archive `LOG.md` entries older than the last audit, word for word. Write a 3-line workflow
  review in `LOG.md` (too much of what, too little of what), and record any change as a D-xxx.
- **Any PR:** a test seen failing at random gets its cause found (or a B-xxx and a check that fails on it) in that PR,
  not left for an audit (D-016).
- **Learn** (end of a milestone): make it easy for real people to play. Publish the build, write the one-paragraph post or
  message the owner can share, list what to watch for, and put "share it" at the top of Waiting on the owner. When results come
  in (owner notes in `docs/inbox/`), turn them into roadmap changes.

## The "continue" run
1. Check for open PRs against `main`. If one is open, finish it or ask; don't start a competing one.
2. Up to 3 PRs, or the count the owner names for this run (D-010). For each, start a **fresh background subagent** with the brief below, wait for its reply, then check the merge
   and the Pages deploy yourself. Stop on a failed test, merge or deploy, and report it.
3. Never read a subagent's transcript; its reply is enough.
4. Finish with the 5-line handoff from `CLAUDE.md`, one line per PR.

## Subagent brief (paste as-is, filling in N)
> You are building PR N of Watershed. Read `CLAUDE.md`, then `docs/PROGRESS.md`. Do the Next up item as one PR, following
> CLAUDE.md exactly (reins, record, tests, merge, deploy). Owner-led or Shared questions you hit: queue them in
> `docs/QUESTIONS.md` and pick the closest ready work instead; never invent names or story. Publish or republish the playtest
> Artifact. Reply in at most 8 lines: PR number and link, what changed for the player, test count, Claude-led picks, new
> questions, the next step you set.
