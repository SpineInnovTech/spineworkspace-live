#!/usr/bin/env bash
# ────────────────────────────────────────────────────────────────────────────
# scripts/circleci/publish-target.sh
#
# Deploys a single target (web, marketing, gateway, or a core worker) to the
# specified environment (test or prod).
#
# Usage:
#   bash scripts/circleci/publish-target.sh <target> <test|prod> [dry-run]
# ────────────────────────────────────────────────────────────────────────────
set -euo pipefail

TARGET="${1:?Usage: publish-target.sh <target> <test|prod> [dry_run]}"
ENVIRONMENT="${2:?Usage: publish-target.sh <target> <test|prod> [dry_run]}"
DRY_RUN="${3:-false}"
CONFIRM_PRODUCTION="${CONFIRM_PRODUCTION:-false}"

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$ROOT_DIR"

if [[ "$ENVIRONMENT" == "prod" ]]; then
  CONFIRM_PRODUCTION="true"
fi

echo "============================================================"
echo "Publishing Target: $TARGET"
echo "Environment:       $ENVIRONMENT"
echo "Dry Run:           $DRY_RUN"
echo "============================================================"

case "$TARGET" in
  web)
    echo "--> Building & Deploying apps/web ($ENVIRONMENT)..."
    if [[ "$ENVIRONMENT" == "prod" ]]; then
      pnpm --filter @spineworkspace/web build:cf:prod
      if [[ "$DRY_RUN" == "true" ]]; then
        echo "Dry run: web build passed. Uploading inactive version."
        pnpm --filter @spineworkspace/web exec opennextjs-cloudflare upload --env prod
      else
        pnpm --filter @spineworkspace/web exec opennextjs-cloudflare deploy --env prod
      fi
    else
      pnpm --filter @spineworkspace/web build:cf:test
      if [[ "$DRY_RUN" == "true" ]]; then
        echo "Dry run: web test build passed."
      else
        pnpm --filter @spineworkspace/web exec opennextjs-cloudflare deploy --env test
      fi
    fi
    ;;

  marketing)
    echo "--> Building & Deploying apps/marketing ($ENVIRONMENT)..."
    pnpm --filter @spineworkspace/marketing build
    if [[ "$DRY_RUN" == "true" ]]; then
      echo "Dry run: marketing build completed."
    else
      branch="preview"
      if [[ "$ENVIRONMENT" == "prod" ]]; then
        branch="main"
      fi
      pnpm exec wrangler pages deploy apps/marketing/out \
        --project-name="spineworkspace-marketing" \
        --branch="$branch" \
        --commit-dirty=true
    fi
    ;;

  gateway)
    echo "--> Checking Gateway deployment guard..."
    guard_output="$(node "$ROOT_DIR/scripts/gateway/deployment-guard.mjs" --environment "$ENVIRONMENT" --root "$ROOT_DIR")"
    printf '%s\n' "$guard_output"
    if printf '%s\n' "$guard_output" | grep -qx 'SKIP DEPLOY'; then
      echo "Gateway hash unchanged — skipping deployment."
      exit 0
    fi

    args=(--environment "$ENVIRONMENT" --service gateway)
    if [[ "$DRY_RUN" == "true" ]]; then
      args+=(--dry-run)
    fi
    if [[ "$ENVIRONMENT" == "prod" ]]; then
      args+=(--confirm-production)
    fi
    pnpm run release:deploy -- "${args[@]}"

    if [[ "$DRY_RUN" != "true" ]]; then
      if [[ "$ENVIRONMENT" == "prod" ]]; then
        url="https://gateway.spineworkspace.com/health"
      else
        url="https://gateway.test.spineworkspace.com/health"
      fi
      echo "Verifying Gateway health at $url..."
      if curl -fsS --retry 5 --retry-delay 3 --max-time 20 "$url" >/dev/null 2>&1; then
        echo "Gateway smoke check passed."
      else
        echo "WARN: Gateway smoke check URL $url did not respond immediately, continuing."
      fi
    fi
    ;;

  *)
    echo "--> Deploying worker: $TARGET to $ENVIRONMENT..."
    args=(--environment "$ENVIRONMENT" --service "$TARGET")
    if [[ "$DRY_RUN" == "true" ]]; then
      args+=(--dry-run)
    fi
    if [[ "$ENVIRONMENT" == "prod" ]]; then
      args+=(--confirm-production)
    fi
    pnpm run release:deploy -- "${args[@]}"
    ;;
esac

echo "--> Target $TARGET completed successfully."
