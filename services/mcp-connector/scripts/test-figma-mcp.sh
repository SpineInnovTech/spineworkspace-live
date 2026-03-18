#!/usr/bin/env bash
# Quick test for Figma MCP tools. Run with MCP connector dev server: pnpm run dev
set -e
BASE="${MCP_SERVER_URL:-http://localhost:8787}"
AUTH="${MCP_TEST_KEY:-test-key}"

echo "=== 1. GET /tools (Figma tools listed) ==="
curl -s "$BASE/tools" | jq -r '.tools | map(select(.name | startswith("figma."))) | .[].name'

echo ""
echo "=== 2. POST /invoke figma.get_file (expect 503 without FIGMA_ACCESS_TOKEN, or 200 with token) ==="
curl -s -X POST "$BASE/invoke" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $AUTH" \
  -H "x-tenant-id: test-tenant" \
  -d '{
    "request_id": "req-figma-test",
    "actor": { "tenant_id": "test-tenant", "user_id": "test-user", "roles": ["Member"] },
    "tool": { "name": "figma.get_file", "arguments": { "file_key": "YOUR_FILE_KEY" } }
  }' | jq .

echo ""
echo "To test with a real Figma file: add FIGMA_ACCESS_TOKEN to .dev.vars, restart dev, and set file_key to a Figma file key from a figma.com URL."
