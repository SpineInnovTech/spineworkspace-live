#!/bin/bash
set -e

ENV="${1:-staging}"
echo "[Deploy] Deploying SpineWorkspace to Cloudflare ($ENV)"

# 1. Build all services and packages
echo "[Build] Building all services and packages..."
pnpm turbo run build --filter='./services/*' --filter='./packages/*'

# 2. Deploy services in dependency order
SERVICES=(
  "gateway"
  "pipeline"
  "spine"
  "connector"
  "intelligence"
  "knowledge"
  "workflow"
  "hermes"
  "govern"
  "act"
)

for service in "${SERVICES[@]}"; do
  echo "[Deploy] Deploying $service to Cloudflare ($ENV)..."
  cd "services/$service"
  wrangler deploy --env "$ENV"
  cd ../..
done

echo "[Deploy] All services deployed successfully to $ENV"
echo "[Deploy] Gateway available at: https://gateway.${ENV}.spineworkspace.com/"
