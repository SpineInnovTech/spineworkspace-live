#!/bin/bash
# Merge MCP configurations into Kiro format
# Combines servers from all sources into ~/.kiro/settings/mcp.json

echo "=== Merging MCP Configurations ==="

# Create a temporary merged config
cat > /tmp/merged-mcp.json << 'JSON_EOF'
{
  "mcpServers": {}
}
JSON_EOF

echo "Created empty merged config at: /tmp/merged-mcp.json"
echo ""
echo "To use the exported Kiro MCP config, run:"
echo "  cp $EXPORT_DIR/kiro-mcp.json ~/.kiro/settings/mcp.json"
echo ""
echo "To use the user MCP config, run:"
echo "  cp $EXPORT_DIR/user-mcp.json ~/.kiro/settings/mcp.json"
