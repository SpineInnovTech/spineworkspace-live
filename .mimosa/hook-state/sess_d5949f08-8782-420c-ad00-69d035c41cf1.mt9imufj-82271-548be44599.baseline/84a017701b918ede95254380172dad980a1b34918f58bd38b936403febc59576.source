#!/usr/bin/env bash
# Backwards-compatible entry point for the canonical core release deployer.

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ENVIRONMENT="${1:-test}"
SERVICE="${2:-core}"

case "$ENVIRONMENT" in
  staging) ENVIRONMENT="test" ;;
  production) ENVIRONMENT="prod" ;;
esac

if [[ "$SERVICE" == "all" ]]; then
  SERVICE="core"
fi

ARGS=(--environment "$ENVIRONMENT" --service "$SERVICE")
if [[ "$ENVIRONMENT" == "prod" ]]; then
  ARGS+=(--confirm-production)
fi

exec "$ROOT_DIR/scripts/release/deploy-platform.sh" "${ARGS[@]}"
