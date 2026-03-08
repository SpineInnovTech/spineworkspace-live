#!/bin/bash
# Cloudflare Workers Deployment Script
# For use with Cloudflare Workers Builds integration
# Usage: ./scripts/cloudflare-deploy-worker.sh <service> [env]
# Example: ./scripts/cloudflare-deploy-worker.sh gateway production

set -e

# Validate arguments
if [ $# -lt 1 ]; then
  echo "Error: Service name required."
  echo "Usage: $0 <service> [env]"
  echo "Supported services: pipeline, connector, intelligence, knowledge, bff, l2, gateway"
  exit 1
fi

SERVICE=$1
ENV=${2:-production}

# Validate service name
VALID_SERVICES=("pipeline" "connector" "intelligence" "knowledge" "bff" "l2" "gateway")
if [[ ! " ${VALID_SERVICES[@]} " =~ " ${SERVICE} " ]]; then
  echo "Error: Invalid service '${SERVICE}'."
  echo "Supported services: ${VALID_SERVICES[*]}"
  exit 1
fi

WRANGLER_TOML="services/${SERVICE}/wrangler.toml"

if [ ! -f "$WRANGLER_TOML" ]; then
  echo "Error: wrangler.toml not found at $WRANGLER_TOML"
  exit 1
fi

echo "========================================"
echo "Deploying: $SERVICE (env: $ENV)"
echo "========================================"

# Install dependencies
echo "📦 Installing dependencies..."
pnpm install --frozen-lockfile

# Deploy
echo "🚀 Deploying $SERVICE to Cloudflare Workers..."
pnpm exec wrangler deploy -c "$WRANGLER_TOML" --env "$ENV"

echo "✅ $SERVICE deployed successfully to $ENV!"
