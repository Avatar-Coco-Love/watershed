#!/bin/bash
# Prints a few status lines at session start (D-005). Flags what cost whole sessions in earlier projects:
# a branch whose PR already merged, open PRs nobody merged, work left on branches with no PR, a live site behind main.
cd "$CLAUDE_PROJECT_DIR" 2>/dev/null || exit 0
timeout 20 git fetch -q --prune origin 2>/dev/null || echo "git: fetch failed, status may be stale"
git rev-parse -q --verify origin/main >/dev/null || exit 0
# Cloud sessions clone shallow; without full history a merged branch can look unmerged.
[ "$(git rev-parse --is-shallow-repository)" = true ] && timeout 60 git fetch -q --unshallow origin 2>/dev/null
br=$(git branch --show-current)
read -r behind ahead < <(git rev-list --left-right --count origin/main...HEAD 2>/dev/null)
echo "git: on $br, $ahead ahead / $behind behind origin/main"
if [ "$br" != main ] && [ "${ahead:-0}" = 0 ] && [ "${behind:-0}" != 0 ]; then
  echo "git: $br has nothing unmerged. Restart it: git checkout -B $br origin/main"
fi
if command -v gh >/dev/null; then
  repo=$(git remote get-url origin | sed -E 's#.*github\.com[/:]##; s#\.git$##; s#^git/##')
  gh api "repos/$repo/pulls?state=open&per_page=20" --jq '.[] | "git: open PR #\(.number) (\(.head.ref)): \(.title). Finish or ask before starting new work."' 2>/dev/null
fi
for b in $(git branch -r --format='%(refname:short)' | grep -E '^origin/(claude/|ccr-)'); do
  [ "$b" = "origin/$br" ] && continue
  n=$(git cherry origin/main "$b" 2>/dev/null | grep -c '^+')
  [ "$n" != 0 ] && echo "git: $b has $n commit(s) not in main: $(git log -1 --format=%s "$b"). Check it has a PR."
done
# Live site vs main: pages.yml tags src/main.js?v=<commit>.
site=$(sed -nE 's/^Live site: (https:[^ ]+).*/\1/p' docs/PROGRESS.md)
if [ -n "$site" ]; then
  live=$(timeout 10 curl -fsS "$site?nocache=$(date +%s)" 2>/dev/null | grep -o 'main\.js?v=[0-9a-f]*' | head -1 | cut -d= -f2)
  if [ -n "$live" ] && [ "$live" != "$(git rev-parse --short=7 origin/main)" ]; then
    echo "deploy: live site is on $live, main is $(git rev-parse --short=7 origin/main). Check the Pages run; a stuck one blocks the queue."
  fi
fi
exit 0
