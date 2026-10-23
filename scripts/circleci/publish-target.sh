#!/usr/bin/env bash
# ────────────────────────────────────────────────────────────────────────────
# scripts/circleci/publish-target.sh
#
# Deploys a single target (web, marketing, gateway, or a core worker) to the
# specified environment (dev or prod).
#
# Usage:
#   bash scripts/circleci/publish-target.sh <target> <dev|prod> [dry-run]
# ────────────────────────────────────────────────────────────────────────────
set -euo pipefail

TARGET="${1:?Usage: publish-target.sh <target> <dev|prod> [dry_run]}"
ENVIRONMENT="${2:?Usage: publish-target.sh <target> <dev|prod> [dry_run]}"
DRY_RUN="${3:-false}"
CONFIRM_PRODUCTION="${CONFIRM_PRODUCTION:-false}"

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$ROOT_DIR"
ENVIRONMENT="$(node scripts/deployment-environment.mjs "$ENVIRONMENT")"
if [[ "$ENVIRONMENT" == "dev" ]]; then
  echo "Use local development or an explicit dev Worker configuration; this legacy publisher is production-only." >&2
  exit 2
fi

if [[ "$ENVIRONMENT" == "prod" ]]; then
  CONFIRM_PRODUCTION="true"
fi

echo "============================================================"
echo "Publishing Target: $TARGET"
echo "Environment:       $ENVIRONMENT"
echo "Dry Run:           $DRY_RUN"
echo "============================================================"

case "$TARGET" in
  web|marketing)
    echo "--> Building apps/$TARGET for production..."
    pnpm --filter "@spineworkspace/$TARGET" build:cf:prod
    if [[ "$DRY_RUN" == "true" ]]; then
      pnpm --filter "@spineworkspace/$TARGET" exec wrangler deploy --env prod --dry-run
    else
      pnpm --filter "@spineworkspace/$TARGET" exec opennextjs-cloudflare deploy --env prod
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
        url="https://gateway.dev.spineworkspace.com/health"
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
