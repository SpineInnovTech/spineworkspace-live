#!/usr/bin/env bash
# ────────────────────────────────────────────────────────────────────────────
# scripts/circleci/publish-target.sh
#
# Deploys a single target (web, marketing, gateway, or a core worker) to the
# TEST environment, or validates a TEST/production dry run.
# Live production uses the protected scripts/release/circleci-production.sh path.
#
# Usage:
#   bash scripts/circleci/publish-target.sh <target> <test|prod> [dry-run]
# ────────────────────────────────────────────────────────────────────────────
set -euo pipefail

TARGET="${1:?Usage: publish-target.sh <target> <test|prod> [dry_run]}"
ENVIRONMENT="${2:?Usage: publish-target.sh <target> <test|prod> [dry_run]}"
DRY_RUN="${3:-false}"

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$ROOT_DIR"

case "$ENVIRONMENT" in test|prod) ;; *) echo "Invalid environment: $ENVIRONMENT" >&2; exit 1 ;; esac
case "$DRY_RUN" in true|false) ;; *) echo "Invalid dry_run: $DRY_RUN" >&2; exit 1 ;; esac

if [[ "$ENVIRONMENT" = prod && "$DRY_RUN" != true ]]; then
  # The generic publisher does not run the protected production gates or
  # capture the fleet rollback receipt. Confirmation flags cannot replace them.
  echo "Live production must use scripts/release/circleci-production.sh (daily/hotfix); generic publishing cannot bypass its gates and rollback evidence." >&2
  exit 1
fi

echo "============================================================"
echo "Publishing Target: $TARGET"
echo "Environment:       $ENVIRONMENT"
echo "Dry Run:           $DRY_RUN"
echo "============================================================"

case "$TARGET" in
  web|marketing)
    bash scripts/circleci/publish-frontend.sh "$TARGET" "$ENVIRONMENT" "$DRY_RUN"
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
