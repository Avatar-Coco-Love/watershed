# Watershed: notes for Claude Code

Watershed is a top-down systems builder. The player is an unseen force shaping a living river valley over 500 years:
forests, soil, water, wetlands, fish, floods and fire. The map is a living topographic survey that redraws itself as the land changes.
Phone first, and it plays fully on PC too. Plain HTML, CSS and JavaScript (ES modules); everything is drawn in code.

The owner and Claude design it **together**. Who leads which area is set in the **Reins** table in `docs/PROGRESS.md`
and changes whenever the owner says so.

## Start of every conversation
1. The start-up hook syncs git and prints a few status lines (open PRs, merged branches, live-site lag). Act on them first.
   If it didn't run: `git fetch origin` and start from `origin/main`.
2. Read `docs/PROGRESS.md` only. It has the PR counter, the Reins table, the one **Next up** item, and "Waiting on the owner".
3. Read only the docs that Next up names. `docs/INDEX.md` lists every doc and when to read it.
4. Anything in `docs/inbox/` besides `README.md`? Processing it is the first job (see the inbox README).

## Reins: who decides what
Areas and their current mode live in `docs/PROGRESS.md`. Three modes:
- **Owner:** Claude offers 2–4 options (recommended first) and waits. Claude never invents names, story or numbers here.
- **Shared:** Claude offers options with a recommendation. If the owner is away, the question is queued and other work goes on.
- **Claude:** Claude decides, builds, and lists every pick in the PR and the handoff ("change any with one line").
Rules that hold in every mode:
- The owner can take or hand over the reins on any area with one line ("I'm taking the reins on look"). Update the table in
  that same PR and log it as a decision.
- **Never stall on a pending question.** Queue it in `docs/QUESTIONS.md` and build the next ready item. The roadmap always
  keeps at least one item that needs nothing from the owner.
- A curious question ("could we…?", "what if…?") is not a request to change course. Answer it; let the owner decide.
- Changing a **Confirmed** line in any doc needs the owner. **Proposed** lines may change freely. **Open** items go in `QUESTIONS.md`.

## Talking with the owner
- Short, plain replies. Explain a technical term the first time it comes up. Re-anchor after a gap ("we were about to do X").
- If a question repeats, answer it again plainly, without pointing out the repeat.
- Ask with the AskUserQuestion tool: up to 4 questions, 2–4 options each, recommended first, each one readable on its own.
- Show, don't describe: a mock-up, a screenshot or a playable Artifact beats a paragraph. If text fails twice, draw a diagram.
- The handoff is at most 5 lines: what changed in the game, the playtest link, what's waiting on the owner, the next step.
  It ends with "Say **continue** in a new conversation" when the batch is done. Never write prompts for the owner to paste.

## Work loop (Claude merges its own PRs, owner's choice)
- **"continue" alone** = up to **3 PRs** this conversation (hard cap, D-004), each one topic. Over 1 PR: give each PR to a fresh
  background subagent using the brief in `docs/ORCHESTRATION.md`, and verify each merge and deploy yourself.
- PR type rotates by the counter in `PROGRESS.md` (n = the new PR's number): **Audit** if n % 10 == 0, **Design** if n % 5 == 0,
  otherwise **Build**. The end of each milestone adds a **Learn** step (D-006). Types are described in `docs/ORCHESTRATION.md`.
- Too big for one PR? Split it so each slice leaves something playable end to end, ship the first, and put the rest in the roadmap.
- Each PR: branch from `origin/main` → build → `npm test` green → record (below) → push → open the PR → merge it (merge commit)
  → confirm the Pages deploy. Never push to `main` directly, never force-push, never merge red.
- **60 minutes a PR at most, sweeps included** (owner, D-312). Unsettled by then: ship it off with its findings, or queue it, and
  ask the owner before spending more. Size the testing to the stakes and screen before a big sweep: `docs/ORCHESTRATION.md`, Testing.
- After pushing, publish or republish the game as a private playtest Artifact so the owner can play it on the phone.
  Its link goes in `docs/PROGRESS.md`. Keep the same link; republish it.

## Record (every PR, `npm test` checks the parts it can)
- Bump `VERSION` in `src/config.js`: `0.<milestone>.<patch>`. The patch counts PRs and never resets; 1.0 = first public release.
- Add a player-facing entry at the top of `docs/CHANGELOG.md` (the version must match).
- `docs/PROGRESS.md`: add 1 to the counter, set exactly one Next up, update "Waiting on the owner". Keep it under 4 KB.
- One entry in `docs/LOG.md`: what changed, what you observed, bugs as B-xxx, and every Claude-led pick.
- Decisions: `docs/decisions/<topic>.md` as D-xxx with the options not taken. Supersede, never silently edit.
- A rule the owner asks for, or one you learn, goes into the docs **in the same PR**, never in a PR of its own.
  **A rule broken twice gets a check** (a test or a tool), not more words.

## Keeping context small
- Docs ≤ 8 KB each (`PROGRESS.md` ≤ 4 KB); code files ≤ 500 lines. Near the cap, split by topic. Nothing is ever deleted:
  old material moves word for word to `docs/archive/` (grep only, never read whole).
- Grep or read line ranges; never read a whole big file. Mark code sections `// § name` so files can be read by range.
- Test output: `npm test` prints a dot per test and full detail only for a failure. Iterate with one file
  (`node tests/run.cjs <name>`); run the full suite once before the PR.
- Use subagents when reading would far exceed the answer (sweeps, audits, balance runs). Ask for one line per item back.
- Look at one screenshot per visual change, at phone size (390×844) first.

## Hard technical rules
- No frameworks, no build step, no runtime dependencies. Static files served as-is. A new dependency needs a Design-PR decision.
- No image, font or audio files: Canvas 2D for visuals, Web Audio for sound. The one exception: `share.png`, generated by a tool.
- **Simulation is separate from drawing.** `src/sim/` is pure logic with no DOM, deterministic and seeded (a separate salt per
  random draw), so bots and tests can run it headless. It will move into a Web Worker when it gets heavy.
- Tuning numbers live in `src/config.js` (the sound's in `src/config-sound.js`), not scattered through the code.
- Touch, mouse and keyboard all reach every action. Touch targets ≥ 44 px. Portrait and landscape both work.
- Wrap every `localStorage` access in try/catch. When the save shape changes, bump `SAVE_FORMAT` and add an upgrade step
  plus a test: never strand an existing save.
- Debug handle: `window.__ws` (game state, renderer). Tests rely on it.

## Verification habits (learned across the owner's other games)
- Measure before deciding: frame time on a throttled CPU, text width on the narrowest phone, outcomes over many seeds.
- A new test must fail on the old code: prove it once. For random bugs, run many seeds.
- Bots that play the simulation are evidence, not players: always include a "novice" bot, and believe real players over bots.
- Check every change against: pause and speed switching, a save from an older version, the page hidden then shown, and a tiny phone.
