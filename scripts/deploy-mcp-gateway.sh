#!/bin/bash
# Deploy Spine MCP Gateway
set -e

export CLOUDFLARE_API_TOKEN="cfut_9pV8a89aRqTO60hmwukiW76j7vaCzYAXIcLL1qGA57d359b0"
export CLOUDFLARE_ACCOUNT_ID="a1bbbb12a32cdbb68dd170b09fe8b5f3"

echo "=== Deploying Spine MCP Gateway ==="
cd "$(dirname "$0")/../apps/mcp-servers"

echo "--- Building and deploying ---"
npx wrangler deploy 2>&1

echo "--- Done ---"
