#!/usr/bin/env bash
# Branch guard — enforces the SpineWorkspace branching discipline.
#
#   Lanes (merge-UP only):  feature/* → dev → staging → main
#
# Usage:
#   scripts/branch-guard.sh pre-branch      # run BEFORE creating any feature branch
#   scripts/branch-guard.sh check-pr BASE   # validate a PR's target lane (before gh pr create)
#   scripts/branch-guard.sh status          # sync overview of main / dev / staging
#
# Escape hatch (use only with an explicit human decision): BRANCH_GUARD_FORCE=1

set -euo pipefail
cd "$(git rev-parse --show-toplevel)"

RED=$'\033[31m'; GRN=$'\033[32m'; YLW=$'\033[33m'; NC=$'\033[0m'
ok()  { echo "${GRN}✓${NC} $*"; }
warn(){ echo "${YLW}!${NC} $*"; }
fail(){
  echo "${RED}✗${NC} $*" >&2
  if [ "${BRANCH_GUARD_FORCE:-0}" = "1" ]; then
    echo "${YLW}BRANCH_GUARD_FORCE=1 set — continuing anyway${NC}" >&2
    return 0
  fi
  exit 1
}

ref() { git rev-parse -q --verify "$1" || true; }

sync_with_main() {
  git fetch origin --quiet 2>/dev/null || true
  local main_ref dev_ref
  main_ref=$(ref origin/main || ref main)
  dev_ref=$(ref origin/dev || ref dev)
  [ -n "$main_ref" ] || fail "main branch not found"
  [ -n "$dev_ref" ]  || fail "dev branch not found — create it first: git branch dev main && git push -u origin dev"
  git merge-base --is-ancestor "$main_ref" "$dev_ref" \
    || fail "dev is BEHIND main. Sync first:
    git checkout dev && git merge main && git push origin dev"
  ok "dev contains main ($(git rev-parse --short "$main_ref"))"
}

no_open_prs() {
  command -v gh >/dev/null 2>&1 || { warn "gh CLI not found — skipping open-PR check"; return 0; }
  local open
  if ! open=$(gh pr list --state open --limit 100 --json number,headRefName,baseRefName \
           --jq '.[] | "    #\(.number) \(.headRefName) → \(.baseRefName)"' 2>/dev/null); then
    warn "gh pr list failed — open-PR check skipped"
    return 0
  fi
  [ -n "$open" ] || { ok "no open PRs"; return 0; }
  fail "open PRs must be merged/closed through their lane before new work:
$open"
}

# While dev carries commits not on main, block new feature work — finish promotion
# instead of opening another branch to "fix" conflicts (founder/agent rule 2026-10-07).
promotion_debt_to_main() {
  git fetch origin --quiet 2>/dev/null || true
  local m d head count
  m=$(ref origin/main || ref main)
  d=$(ref origin/dev || ref dev)
  head=$(git symbolic-ref --quiet --short HEAD 2>/dev/null || echo "")
  case "$head" in dev|staging) ok "on promotion lane branch ($head) — promotion debt check skipped"; return 0 ;; esac
  [ -n "$m" ] && [ -n "$d" ] || return 0
  count=$(git rev-list --count "$m..$d" 2>/dev/null || echo 0)
  if [ "$count" -eq 0 ]; then
    ok "no promotion debt (dev matches main)"
    return 0
  fi
  if command -v gh >/dev/null 2>&1; then
    if gh pr list --state open --base staging --head dev --limit 1 --json number \
         -q '.[0].number' 2>/dev/null | grep -qE '^[0-9]+$'; then
      ok "promotion in flight: dev→staging PR open ($count commits not on main yet)"
      return 0
    fi
    if gh pr list --state open --base main --head staging --limit 1 --json number \
         -q '.[0].number' 2>/dev/null | grep -qE '^[0-9]+$'; then
      ok "promotion in flight: staging→main PR open ($count commits not on main yet)"
      return 0
    fi
  fi
  fail "promotion debt: dev is $count commit(s) ahead of main.
Finish dev → staging → main for the current integration train before creating a new feature branch.
Do NOT open a parallel feature branch to resolve conflicts or duplicate integration fixes."
}

no_stale_branches() {
  local b lane_unmerged="" other_unmerged="" merged=""
  for b in $(git for-each-ref refs/heads --format='%(refname:short)'); do
    case "$b" in main|dev|staging) continue ;; esac
    if git merge-base --is-ancestor "$b" "$(ref origin/dev || ref dev)"; then
      merged="$merged $b"
    elif [[ "$b" =~ ^(feat|fix|chore|docs|refactor|test|perf|build)/ ]]; then
      lane_unmerged="$lane_unmerged $b"
    else
      other_unmerged="$other_unmerged $b"
    fi
  done
  [ -n "$merged" ] && warn "merged branches not yet deleted:$merged"
  [ -n "$other_unmerged" ] && warn "non-lane long-running branches (merge or archive when done):$other_unmerged"
  [ -n "$lane_unmerged" ] || { ok "no unmerged feature-lane branches"; return 0; }
  fail "unmerged feature branches — merge them through their lane (or delete if obsolete):$lane_unmerged"
}

pre_branch() {
  echo "— pre-branch checks —"
  sync_with_main
  promotion_debt_to_main
  no_open_prs
  no_stale_branches
  ok "ready — create feature branches FROM dev:  git checkout -b <type>/<name> dev"
}

check_pr() {
  local base="${1:-}" head
  head=$(git symbolic-ref --quiet --short HEAD 2>/dev/null || echo "")
  [ -n "$base" ] || fail "usage: branch-guard.sh check-pr <base-branch>"
  [ -n "$head" ]  || fail "detached HEAD — check out the branch you are about to PR"
  echo "— PR lane check: $head → $base —"
  case "$base" in
    dev)
      [[ "$head" =~ ^(feat|fix|chore|docs|refactor|test|perf|build)/ ]] \
        || fail "feature→dev PRs must come from a <type>/<name> branch (got: $head)"
      sync_with_main
      ok "lane valid: $head → dev"
      ;;
    staging)
      [ "$head" = "dev" ] || fail "dev→staging only — PRs to staging must come from dev (got: $head)"
      ok "lane valid: dev → staging"
      ;;
    main)
      [ "$head" = "staging" ] || fail "staging→main only — PRs to main must come from staging (got: $head)"
      ok "lane valid: staging → main"
      ;;
    *)
      fail "unknown PR base '$base' — allowed bases: dev, staging, main"
      ;;
  esac
}

status() {
  git fetch origin --quiet 2>/dev/null || true
  local m d s
  m=$(ref origin/main || ref main); d=$(ref origin/dev || ref dev); s=$(ref origin/staging || ref staging)
  echo "— branch status —"
  echo "  main:    $( [ -n "$m" ] && git rev-parse --short "$m" || echo MISSING )"
  echo "  staging: $( [ -n "$s" ] && git rev-parse --short "$s" || echo MISSING )"
  echo "  dev:     $( [ -n "$d" ] && git rev-parse --short "$d" || echo MISSING )"
  if [ -n "$m" ] && [ -n "$d" ]; then
    git merge-base --is-ancestor "$m" "$d" && ok "dev contains main" || fail "dev is behind main"
  fi
  if [ -n "$s" ] && [ -n "$d" ]; then
    git merge-base --is-ancestor "$d" "$s" && ok "staging contains dev" || warn "staging does not contain latest dev"
  fi
  no_open_prs
}

case "${1:-}" in
  pre-branch) pre_branch ;;
  check-pr)   shift; check_pr "${1:-}" ;;
  status)     status ;;
  *)
    sed -n '2,10p' "$0" | sed 's/^# \{0,1\}//'
    exit 1
    ;;
esac
