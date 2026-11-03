#!/usr/bin/env bash
# Branch guard: optional feature -> dev -> main; main -> dev back-sync.
# Usage: bash scripts/branch-guard.sh pre-branch | work-dev | check-pr BASE | status
# Local preflight only: not a GitHub ruleset or a universal branch-creation hook.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
fail() { echo "ERROR: $*" >&2; exit 1; }
ref() { git rev-parse --verify "$1" 2>/dev/null; }
refresh() {
  git fetch --quiet origin || fail "Cannot refresh origin; refusing stale branch decisions"
  ref origin/main >/dev/null || fail "origin/main is missing"
  ref origin/dev >/dev/null || fail "origin/dev is missing"
}
no_open_prs() {
  command -v gh >/dev/null 2>&1 || fail "gh is required to verify that no PR is open"
  local open
  open=$(gh pr list --repo SpineInnovTech/spineworkspace-live --state open --limit 1 \
    --json number --jq 'length' 2>/dev/null) || fail "Cannot verify GitHub PR state; no new feature branch allowed"
  [[ "$open" =~ ^[0-9]+$ ]] || fail "Invalid GitHub PR response; no new feature branch allowed"
  [ "$open" = 0 ] || fail "An open PR exists; continue that PR, do not create a new feature branch"
}
dev_contains_main() {
  git merge-base --is-ancestor origin/main origin/dev || \
    fail "dev is behind/diverged from main; reconcile main into dev without losing dev commits"
}
case "${1:-}" in
  pre-branch)
    no_open_prs
    refresh
    dev_contains_main
    [ "$(git symbolic-ref --quiet --short HEAD)" = dev ] || fail "Create optional feature branches from dev only"
    [ -z "$(git status --porcelain)" ] || fail "Working tree must be clean before starting a new branch"
    [ "$(ref HEAD)" = "$(ref origin/dev)" ] || fail "Local dev must match freshly fetched origin/dev"
    for branch in $(git for-each-ref refs/heads --format='%(refname:short)'); do
      case "$branch" in main|dev|staging|archive/*|continuity/*) continue ;; esac
      git merge-base --is-ancestor "$branch" origin/dev || fail "Unmerged local branch $branch; continue existing work"
    done
    echo "Ready: optional feature branches must start from dev; v0 can stay on dev"
    ;;
  work-dev)
    refresh
    dev_contains_main
    [ "$(git symbolic-ref --quiet --short HEAD)" = dev ] || fail "v0 must select/pull dev, not create a new branch"
    git merge-base --is-ancestor origin/dev HEAD || fail "Local dev must include current origin/dev; pull safely first"
    echo "dev includes current remote dev/main; with an open PR, only continue the existing workstream"
    ;;
  check-pr)
    head=$(git symbolic-ref --quiet --short HEAD) || fail "Detached HEAD"
    case "${2:-}:$head" in
      main:dev|dev:main) echo "Valid promotion/back-sync lane: $head -> $2" ;;
      dev:feat/*|dev:fix/*|dev:chore/*|dev:docs/*|dev:refactor/*|dev:test/*|dev:perf/*|dev:build/*|dev:v0/*|dev:cursor/*)
        refresh; dev_contains_main; echo "Valid integration lane: $head -> dev" ;;
      *) fail "Allowed: feature -> dev, dev -> main, main -> dev back-sync; staging is historical" ;;
    esac
    ;;
  status)
    refresh
    echo "main-only / dev-only commit counts:"
    git rev-list --left-right --count origin/main...origin/dev
    if git diff --quiet origin/main origin/dev; then echo "Trees match"; else echo "Trees differ; review before promotion"; fi
    dev_contains_main
    ;;
  *) fail "Usage: branch-guard.sh pre-branch | work-dev | check-pr BASE | status" ;;
esac
