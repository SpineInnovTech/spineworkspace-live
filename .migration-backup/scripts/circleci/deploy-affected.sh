#!/usr/bin/env bash
# ────────────────────────────────────────────────────────────────────────────
# scripts/circleci/deploy-affected.sh
#
# Detects changed workers and pages, plans releases with CircleCI, and deploys
# only the affected components.
#
# Usage:
#   bash scripts/circleci/deploy-affected.sh <test|prod>
# ────────────────────────────────────────────────────────────────────────────
set -euo pipefail

ENVIRONMENT="${1:-test}"
TARGET_VERSION="${CIRCLE_SHA1:-$(git rev-parse HEAD)}"

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$ROOT_DIR"

echo "Evaluating changed components for deployment to: $ENVIRONMENT..."

# Detect changed targets
TARGETS_JSON=$(bash scripts/detect-deploy-targets.sh)
echo "Changed targets: $TARGETS_JSON"

if [ "$TARGETS_JSON" = "[]" ] || [ -z "$TARGETS_JSON" ]; then
  echo "No deployable components have changed in this commit. Skipping deployment."
  exit 0
fi

# Parse JSON array into space-separated list
TARGETS=$(node -e "console.log(JSON.parse(process.argv[1]).join(' '))" "$TARGETS_JSON")

for TARGET in $TARGETS; do
  echo ""
  echo "============================================================"
  echo ">>> Processing deployment for component: $TARGET"
  echo "============================================================"

  # 1. Plan release with CircleCI Smart Deployments (if running in CircleCI agent)
  if command -v circleci >/dev/null 2>&1; then
    echo "Planning release in CircleCI..."
    circleci run release plan \
      --environment-name="$ENVIRONMENT" \
      --component-name="$TARGET" \
      --target-version="$TARGET_VERSION" || echo "Note: release plan not registered with agent, proceeding with deployment."
  fi

  # 2. Execute deployment
  if bash scripts/circleci/publish-target.sh "$TARGET" "$ENVIRONMENT"; then
    echo "Deployment succeeded for $TARGET."
    if command -v circleci >/dev/null 2>&1; then
      circleci run release update --status=SUCCESS || true
    fi
  else
    echo "ERROR: Deployment failed for $TARGET." >&2
    if command -v circleci >/dev/null 2>&1; then
      circleci run release update --status=FAILED || true
    fi
    exit 1
  fi
done

echo ""
echo "All affected components deployed successfully to $ENVIRONMENT."
