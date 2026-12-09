#!/usr/bin/env bash
# Push the checked-out branch to NirmalPrinceJ/spineworkspace-live-1.
# Bitbucket remains the source. The push is fast-forward only.
#
# Usage:
#   GH_TOKEN=… bash scripts/mirror/spineworkspace-live-1.sh [--dry-run]
#
# Environment:
#   GH_TOKEN       token with write access to the GitHub repository (required)
#   MIRROR_REPO    default NirmalPrinceJ/spineworkspace-live-1
#   MIRROR_BRANCH  default: the current branch
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
MIRROR_REPO="${MIRROR_REPO:-NirmalPrinceJ/spineworkspace-live-1}"
DRY_RUN=()
if [[ "${1:-}" == "--dry-run" ]]; then
  DRY_RUN=(--dry-run)
elif [[ -n "${1:-}" ]]; then
  echo "unknown argument: $1" >&2
  exit 1
fi

: "${GH_TOKEN:?GH_TOKEN is required to push the mirror}"

if [[ ! "$MIRROR_REPO" =~ ^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$ ]]; then
  echo "MIRROR_REPO must be owner/name" >&2
  exit 1
fi

BRANCH="${MIRROR_BRANCH:-$(git -C "$REPO_ROOT" rev-parse --abbrev-ref HEAD)}"
if [[ "$BRANCH" == "HEAD" ]] || [[ "$BRANCH" == *".."* ]] || [[ ! "$BRANCH" =~ ^[A-Za-z0-9._/-]+$ ]]; then
  echo "refusing to push branch name: ${BRANCH}" >&2
  exit 1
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

SHORT_SHA="$(git -C "$REPO_ROOT" rev-parse --short HEAD)"
echo "mirroring ${BRANCH} (${SHORT_SHA}) to ${MIRROR_REPO}"
GIT_ASKPASS="$ASKPASS" GIT_TERMINAL_PROMPT=0 \
  git -C "$REPO_ROOT" \
  push "${DRY_RUN[@]}" \
  "https://github.com/${MIRROR_REPO}.git" \
  "HEAD:refs/heads/${BRANCH}"
echo "mirrored ${BRANCH} to ${MIRROR_REPO}"
