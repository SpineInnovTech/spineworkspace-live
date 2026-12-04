#!/usr/bin/env bash
# Replace Origin main with the uploaded bitbucket-main tip (force-move main ref).
# Requires: origin CLI authenticated (CURSOR_AUTH_TOKEN on cloud agents, or `origin auth login` locally).
set -euo pipefail

REPO="${ORIGIN_REPO:-spine-innovtech/spineworkspace-live}"
OLD_MAIN_SHA="${OLD_MAIN_SHA:-36ea4a8767eaee0feaf4836a084aecb709b5194b}"
BITBUCKET_MAIN_SHA="${BITBUCKET_MAIN_SHA:-9b4081df3b4be8ac22b8d753eeed76568b32952c}"
ARCHIVE_REF="${ARCHIVE_REF:-refs/heads/archive/origin-main-36ea4a876}"

export ORIGIN_REPO="$REPO"

echo "Repo: $REPO"
echo "Archive old main at: $OLD_MAIN_SHA -> $ARCHIVE_REF"
echo "Point main at bitbucket-main: $BITBUCKET_MAIN_SHA"

if ! origin api "/repos/{owner}/{repo}/git/refs/heads/main" >/tmp/origin-main-ref.json 2>/tmp/origin-auth.err; then
  cat /tmp/origin-auth.err >&2
  echo "Fix auth: set CURSOR_AUTH_TOKEN (cloud agent secret) or run 'origin auth login --api-key <key>'." >&2
  exit 1
fi

CURRENT=$(python3 -c "import json,sys; d=json.load(open('/tmp/origin-main-ref.json')); print((d.get('object') or d).get('sha',''))" 2>/dev/null || true)
echo "Current main SHA: ${CURRENT:-unknown}"

if [[ "$CURRENT" == "$BITBUCKET_MAIN_SHA" ]]; then
  echo "main already at bitbucket-main SHA; nothing to do."
  exit 0
fi

set +e
origin api -X POST "/repos/{owner}/{repo}/git/refs" \
  -f "ref=$ARCHIVE_REF" \
  -f "sha=$OLD_MAIN_SHA" 2>/tmp/origin-archive.err
ARCHIVE_EXIT=$?
set -e
if [[ $ARCHIVE_EXIT -ne 0 ]] && ! grep -qi 'already exists' /tmp/origin-archive.err; then
  cat /tmp/origin-archive.err >&2
  exit "$ARCHIVE_EXIT"
fi

origin api -X PATCH "/repos/{owner}/{repo}/git/refs/heads/main" \
  -f "sha=$BITBUCKET_MAIN_SHA" \
  -f "force=true"

echo "Done. Verify:"
origin api "/repos/{owner}/{repo}/git/refs/heads/main"