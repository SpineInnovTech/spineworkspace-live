#!/usr/bin/env bash
# Deploy a single Worker from repo root for Cloudflare Builds (Git integration).
# Usage: ./scripts/cloudflare-deploy-worker.sh <service> [env]
# Example: ./scripts/cloudflare-deploy-worker.sh gateway production
# Cloudflare Build: set root directory to repo root, deploy command to:
#   ./scripts/cloudflare-deploy-worker.sh gateway production

set -euo pipefail

SERVICE="${1:?Usage: $0 <service> [env]. Service: pipeline|connector|intelligence|knowledge|bff|l2|gateway}"
ENV="${2:-prod}"
if [ "$ENV" = "production" ]; then
  ENV="prod"
elif [ "$ENV" = "staging" ]; then
  ENV="test"
fi

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

case "$SERVICE" in
  pipeline)     WRANGLER_CONFIG="services/pipeline/wrangler.toml" ;;
  connector)    WRANGLER_CONFIG="services/connector/wrangler.toml" ;;
  intelligence) WRANGLER_CONFIG="services/intelligence/wrangler.toml" ;;
  knowledge)    WRANGLER_CONFIG="services/knowledge/wrangler.toml" ;;
  bff)          WRANGLER_CONFIG="services/workflow/wrangler.toml" ;;
  l2)           WRANGLER_CONFIG="services/l2/wrangler.toml" ;;
  gateway)      WRANGLER_CONFIG="services/gateway/wrangler.toml" ;;
  *)
    echo "Unknown service: $SERVICE"
    echo "Valid: pipeline, connector, intelligence, knowledge, bff, l2, gateway"
    exit 1
    ;;
esac

if [ ! -f "$WRANGLER_CONFIG" ]; then
  echo "Config not found: $WRANGLER_CONFIG"
  exit 1
fi

echo "Installing dependencies..."
pnpm install --frozen-lockfile

if grep -q "^\[env\.${ENV}\]" "$WRANGLER_CONFIG"; then
  echo "Deploying $SERVICE with explicit environment: $ENV"
  pnpm exec wrangler deploy -c "$WRANGLER_CONFIG" --env "$ENV" --keep-vars
else
  echo "No [env.${ENV}] found in $WRANGLER_CONFIG, deploying top-level config explicitly."
  pnpm exec wrangler deploy -c "$WRANGLER_CONFIG" --env "" --keep-vars
fi
