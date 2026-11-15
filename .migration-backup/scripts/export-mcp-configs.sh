#!/bin/bash
# Export MCP configurations from all tools
# Collects MCP server definitions from various sources

echo "=== MCP Configuration Export ==="
echo ""

# Create export directory
REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
EXPORT_DIR="${EXPORT_DIR:-$REPO_ROOT/mcp-export}"
mkdir -p "$EXPORT_DIR"

# Function to extract server names from JSON using jq
extract_server_names() {
  local file="$1"
  
  if [ -f "$file" ]; then
    # Try different JSON structures
    local servers=$(jq -r '(
      .servers // 
      .mcpServers // 
      {} 
    ) | keys[]' "$file" 2>/dev/null | sort -u)
    
    if [ -n "$servers" ]; then
      echo "$servers"
    else
      echo "No servers found"
    fi
  else
    echo "File not found: $file"
  fi
}

echo "Collecting MCP configurations..."

# 1. Kiro MCP config
echo ""
echo "--- Kiro MCP Configuration ---"
if [ -f ~/.kiro/settings/mcp.json ]; then
  echo "File: ~/.kiro/settings/mcp.json"
  servers=$(extract_server_names ~/.kiro/settings/mcp.json)
  echo "Servers: $servers" | tr ' ' '\n' | head -20
  echo "..."
  cp ~/.kiro/settings/mcp.json "$EXPORT_DIR/kiro-mcp.json"
else
  echo "  Kiro MCP not found"
fi

# 2. Project-level MCP configs
echo ""
echo "--- Project MCP Configurations ---"
for mcp_file in \
  "$EXPORT_DIR/../.mcp.json" \
  "$EXPORT_DIR/../.vscode/mcp.json" \
  "$EXPORT_DIR/../.cursor/mcp.json" \
  "$EXPORT_DIR/../.idx/mcp.json"; do
  if [ -f "$mcp_file" ]; then
    echo ""
    echo "File: $(basename $(dirname "$mcp_file"))/mcp.json"
    servers=$(extract_server_names "$mcp_file")
    echo "Servers: $servers" | tr ' ' '\n' | head -10
  fi
done

# 3. User-level MCP config
echo ""
echo "--- User-level MCP Configuration ---"
if [ -f ~/.mcp.json ]; then
  echo "File: ~/.mcp.json"
  servers=$(extract_server_names ~/.mcp.json)
  echo "Servers: $servers" | tr ' ' '\n' | head -10
  cp ~/.mcp.json "$EXPORT_DIR/user-mcp.json"
else
  echo "  User MCP not found"
fi

# Summary
echo ""
echo "=== Export Summary ==="
echo "Exported to: $EXPORT_DIR/"
echo ""
echo "Files created:"
ls -lh "$EXPORT_DIR/" 2>/dev/null | tail -n +2

# Create a merge script
cat > "$EXPORT_DIR/merge-mcp-configs.sh" << 'MERGE_EOF'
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
MERGE_EOF

chmod +x "$EXPORT_DIR/merge-mcp-configs.sh"

echo ""
echo "=== Export Complete ==="
echo "Files:"
echo "  - kiro-mcp.json (from ~/.kiro/settings/mcp.json)"
echo "  - user-mcp.json (from ~/.mcp.json)"
echo ""
echo "Merge script created: $EXPORT_DIR/merge-mcp-configs.sh"
echo ""
echo "To restore MCP configs, run:"
echo "  cp $EXPORT_DIR/kiro-mcp.json ~/.kiro/settings/mcp.json"
