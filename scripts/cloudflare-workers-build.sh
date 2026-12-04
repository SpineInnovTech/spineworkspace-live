#!/usr/bin/env bash
# Cloudflare Workers Builds: scoped validation, TEST deployment, or inactive prod version.
set -euo pipefail

SERVICE="${1:?Usage: cloudflare-workers-build.sh <registered-backend-service> <test|prod> <build|deploy|upload>}"
ENVIRONMENT="${2:?An explicit test or prod environment is required}"
ACTION="${3:-build}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

case "$SERVICE" in
  spine|govern|signals|pipeline|connector|mcp-connector|loader|connector-sync|knowledge|continuity|intelligence|iw-agent-runtime|hermes|workflow|mcp-pool|context-fetch|projection|schema-ai|agent-registry|task-management|webhook-ingress|marketplace-installation|integration-management-mcp|provider-management-mcp|twin-orchestrator|mcp-gateway|tenants|gateway) ;;
  *) echo "Unsupported service: $SERVICE" >&2; exit 2 ;;
esac
case "$ENVIRONMENT" in test|prod) ;; *) echo "Explicit test or prod environment required" >&2; exit 2 ;; esac
case "$ACTION" in build|deploy|upload) ;; *) echo "Unsupported action: $ACTION" >&2; exit 2 ;; esac
if [[ "$ACTION" == deploy && "$ENVIRONMENT" != test ]]; then
  echo "Production Builds may upload inactive versions only; activation uses the guarded release process." >&2
  exit 2
fi
CONFIG="services/$SERVICE/wrangler.toml"
if ! grep -Eq "^\[env\.${ENVIRONMENT}\][[:space:]]*$" "$CONFIG"; then
  echo "Missing explicit [$ENVIRONMENT] configuration; refusing a default-worker fallback." >&2
  exit 2
fi
PIN="$(node -p "require('./package.json').packageManager.split('@')[1]")"
if [[ "$(pnpm --version)" != "$PIN" ]]; then
  echo "Use the repository's pnpm $PIN before running Workers Builds." >&2
  exit 2
fi
PACKAGE="$(node -p "require('./services/' + process.argv[1] + '/package.json').name" "$SERVICE")"

if [[ "$ACTION" == build ]]; then
  pnpm --filter "$PACKAGE..." --filter @spineworkspace/spine-schema install --frozen-lockfile
  pnpm run check:cloudflare-build-bindings
  pnpm run audit:component-value
  pnpm --filter @spineworkspace/contracts build
  pnpm --filter @spineworkspace/projection-engine build
  pnpm --filter @spineworkspace/spine-schema build
  pnpm --filter "$PACKAGE" test
  pnpm exec wrangler deploy -c "$CONFIG" --env "$ENVIRONMENT" --dry-run
elif [[ "$ACTION" == deploy ]]; then
  # Workers Builds runs this only after its build command succeeds.
  if [[ "$SERVICE" == context-fetch || "$SERVICE" == projection || "$SERVICE" == schema-ai || "$SERVICE" == agent-registry || "$SERVICE" == task-management || "$SERVICE" == webhook-ingress || "$SERVICE" == marketplace-installation || "$SERVICE" == integration-management-mcp || "$SERVICE" == provider-management-mcp || "$SERVICE" == twin-orchestrator ]]; then
    # Direct Wrangler test deploy for services outside the legacy core release orchestrator.
    pnpm exec wrangler deploy -c "$CONFIG" --env test --keep-vars
  else
    # Preserve the Gateway hash guard and the platform/warning checks.
    pnpm run release:deploy -- --environment test --service "$SERVICE"
  fi
else
  # Upload never activates a production version.
  pnpm exec wrangler versions upload -c "$CONFIG" --env "$ENVIRONMENT"
fi
