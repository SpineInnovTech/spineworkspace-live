#!/usr/bin/env bash
# Fast-forward sync from canonical Bitbucket (iworg/spineworkspace-live) to
# GitHub (SpineInnovTech/spineworkspace-live).
#
# Bitbucket remains the canonical source. Every push is fast-forward only and
# never prunes GitHub-only branches (such as continuity/sessions or open PR
# branches).
#
# Usage:
#   GH_TOKEN=... bash scripts/mirror/github-spineworkspace-live.sh [--all] [--dry-run]
#
# Environment:
#   GH_TOKEN          GitHub token with contents:write on MIRROR_REPO (required)
#   MIRROR_REPO       Target owner/name, default SpineInnovTech/spineworkspace-live
#   MIRROR_URL        Optional explicit Git remote URL (overrides MIRROR_REPO; for tests)
#   MIRROR_BRANCH     Optional branch override for single-ref mode
#   MIRROR_TAG        Optional tag override for single-ref mode
#   SOURCE_REMOTE     Remote to fetch from in --all mode, default origin
#   BITBUCKET_BRANCH  Set automatically by Bitbucket Pipelines on branch pushes
#   BITBUCKET_TAG     Set automatically by Bitbucket Pipelines on tag pushes
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
MIRROR_REPO="${MIRROR_REPO:-SpineInnovTech/spineworkspace-live}"
SOURCE_REMOTE="${SOURCE_REMOTE:-origin}"
SYNC_ALL=false
DRY_RUN=()

for arg in "$@"; do
  case "$arg" in
    --all) SYNC_ALL=true ;;
    --dry-run) DRY_RUN=(--dry-run) ;;
    *)
      echo "unknown argument: $arg" >&2
      exit 1
      ;;
  esac
done

: "${GH_TOKEN:?GH_TOKEN is required to sync to GitHub}"

if [[ -n "${MIRROR_URL:-}" ]]; then
  TARGET_URL="$MIRROR_URL"
else
  if [[ ! "$MIRROR_REPO" =~ ^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$ ]]; then
    echo "MIRROR_REPO must be owner/name" >&2
    exit 1
  fi
  TARGET_URL="https://github.com/${MIRROR_REPO}.git"
fi

ASKPASS="$(mktemp)"
trap 'rm -f "$ASKPASS"' EXIT
cat >"$ASKPASS" <<'EOF'
#!/bin/sh
case "$1" in
  *Username*) printf '%s\n' "x-access-token" ;;
  *) printf '%s\n' "$GH_TOKEN" ;;
esac
EOF
chmod 700 "$ASKPASS"

git_push() {
  GIT_ASKPASS="$ASKPASS" GIT_TERMINAL_PROMPT=0 \
    git -C "$REPO_ROOT" push "${DRY_RUN[@]}" "$TARGET_URL" "$@"
}

validate_ref_name() {
  local kind="$1"
  local name="$2"
  if [[ -z "$name" ]] || [[ "$name" == "HEAD" ]] || [[ "$name" == *".."* ]] || [[ ! "$name" =~ ^[A-Za-z0-9._/@-]+$ ]]; then
    echo "refusing to sync ${kind}: ${name}" >&2
    exit 1
  fi
}

if [[ "$SYNC_ALL" == true ]]; then
  echo "fetching all branches and tags from ${SOURCE_REMOTE}"
  git -C "$REPO_ROOT" fetch "$SOURCE_REMOTE" \
    "+refs/heads/*:refs/remotes/${SOURCE_REMOTE}/*" \
    --tags --prune

  failed_refs=()
  synced_branches=0
  synced_tags=0

  while IFS= read -r ref; do
    [[ -z "$ref" ]] && continue
    branch="${ref#refs/remotes/${SOURCE_REMOTE}/}"
    [[ "$branch" == "HEAD" ]] && continue
    echo "syncing branch ${branch} -> ${MIRROR_REPO}"
    if git_push "${ref}:refs/heads/${branch}"; then
      synced_branches=$((synced_branches + 1))
    else
      echo "failed to fast-forward branch ${branch}" >&2
      failed_refs+=("branch:${branch}")
    fi
  done < <(git -C "$REPO_ROOT" for-each-ref --format='%(refname)' "refs/remotes/${SOURCE_REMOTE}")

  while IFS= read -r tag; do
    [[ -z "$tag" ]] && continue
    echo "syncing tag ${tag} -> ${MIRROR_REPO}"
    if git_push "refs/tags/${tag}:refs/tags/${tag}"; then
      synced_tags=$((synced_tags + 1))
    else
      echo "failed to sync tag ${tag}" >&2
      failed_refs+=("tag:${tag}")
    fi
  done < <(git -C "$REPO_ROOT" tag --list)

  echo "sync summary: ${synced_branches} branch(es), ${synced_tags} tag(s), ${#failed_refs[@]} failed"
  if [[ ${#failed_refs[@]} -gt 0 ]]; then
    printf 'failed ref: %s\n' "${failed_refs[@]}" >&2
    exit 1
  fi
  exit 0
fi

TAG="${MIRROR_TAG:-${BITBUCKET_TAG:-}}"
if [[ -n "$TAG" ]]; then
  validate_ref_name "tag" "$TAG"
  echo "syncing tag ${TAG} -> ${MIRROR_REPO}"
  git_push "refs/tags/${TAG}:refs/tags/${TAG}"
  echo "synced tag ${TAG} to ${MIRROR_REPO}"
  exit 0
fi

BRANCH="${MIRROR_BRANCH:-${BITBUCKET_BRANCH:-$(git -C "$REPO_ROOT" rev-parse --abbrev-ref HEAD)}}"
validate_ref_name "branch" "$BRANCH"

SHORT_SHA="$(git -C "$REPO_ROOT" rev-parse --short HEAD)"
echo "syncing branch ${BRANCH} (${SHORT_SHA}) -> ${MIRROR_REPO}"
git_push "HEAD:refs/heads/${BRANCH}"
echo "synced branch ${BRANCH} to ${MIRROR_REPO}"
