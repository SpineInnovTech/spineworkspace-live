#!/usr/bin/env bash
# Test MCP connector tools and Figma via Gateway (or direct connector URL).
# Requires: MCP_CONNECTOR_API_KEY, optional FIGMA_ACCESS_TOKEN and FIGMA_FILE_KEY for Figma tests.
#
# Usage:
#   MCP_CONNECTOR_API_KEY=your-key ./scripts/test-mcp-figma.sh
#   BASE_URL=https://gateway.integratewise.ai MCP_CONNECTOR_API_KEY=key FIGMA_FILE_KEY=abc123 ./scripts/test-mcp-figma.sh
set -e

BASE_URL="${BASE_URL:-https://gateway.integratewise.ai}"
TENANT_ID="${TENANT_ID:-test-tenant-001}"
API_KEY="${MCP_CONNECTOR_API_KEY:?Set MCP_CONNECTOR_API_KEY}"

# Paths: Gateway routes /api/v1/connector/* to integratewise-connector (which hosts MCP)
TOOLS_URL="${BASE_URL}/api/v1/connector/tools"
INVOKE_URL="${BASE_URL}/api/v1/connector/invoke"

echo "=== MCP Figma test ==="
echo "BASE_URL=$BASE_URL"
echo "TOOLS_URL=$TOOLS_URL"
echo ""

# 1) GET /tools
echo "--- GET /tools ---"
curl -sS -X GET "$TOOLS_URL" \
  -H "Authorization: Bearer $API_KEY" \
  -H "x-tenant-id: $TENANT_ID" \
  -H "Content-Type: application/json" | jq .

echo ""

# 2) POST /invoke figma.get_file (only if FIGMA_FILE_KEY set)
if [ -n "${FIGMA_FILE_KEY:-}" ]; then
  echo "--- POST /invoke figma.get_file (file_key=$FIGMA_FILE_KEY) ---"
  curl -sS -X POST "$INVOKE_URL" \
    -H "Authorization: Bearer $API_KEY" \
    -H "x-tenant-id: $TENANT_ID" \
    -H "Content-Type: application/json" \
    -d "{
      \"request_id\": \"test-$(date +%s)\",
      \"actor\": { \"tenant_id\": \"$TENANT_ID\", \"user_id\": \"test-user\", \"roles\": [\"Admin\"] },
      \"tool\": { \"name\": \"figma.get_file\", \"arguments\": { \"file_key\": \"$FIGMA_FILE_KEY\", \"depth\": 1 } }
    }" | jq .
else
  echo "--- Skipping Figma invoke (set FIGMA_FILE_KEY to test figma.get_file) ---"
fi

echo ""
echo "Done."
