#!/bin/bash
# Deploy Spine MCP Gateway
set -e

: "${CLOUDFLARE_API_TOKEN:?set CLOUDFLARE_API_TOKEN in your environment — never commit token values}"
export CLOUDFLARE_ACCOUNT_ID="a1bbbb12a32cdbb68dd170b09fe8b5f3"

echo "=== Deploying Spine MCP Gateway ==="
cd "$(dirname "$0")/../services/mcp-gateway"

echo "--- Building and deploying ---"
npx wrangler deploy 2>&1

echo "--- Done ---"
