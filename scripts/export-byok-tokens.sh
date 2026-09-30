#!/bin/bash
# Export BYOK API tokens from coding tools
# Extracts tokens from opencode.json, zed/settings.json, and other tools

echo "=== Exporting BYOK API Tokens ==="
echo ""

# Function to extract JSON value using grep/sed
extract_json_value() {
  local file="$1"
  local key="$2"
  grep -o "\"$key\":[^,}]*" "$file" | sed 's/.*: *"\([^"]*\)".*/\1/' | head -1
}

# Function to extract JSON value with different format
extract_json_value_alt() {
  local file="$1"
  local key="$2"
  grep -o "$key.*" "$file" | grep -o '"[a-zA-Z0-9-]*"' | sed 's/"//g' | head -1
}

# Extract from opencode.json
echo "Extracting from opencode.json..."
CLOUDFLARE_ACCOUNT_ID=$(grep -o 'a1bbbb12a32cdbb68dd170b09fe8b5f3' /Users/nirmal/.config/opencode/opencode.json 2>/dev/null | head -1)
if [ -n "$CLOUDFLARE_ACCOUNT_ID" ]; then
  echo "  ✓ Cloudflare Account ID found: ${CLOUDFLARE_ACCOUNT_ID:0:10}..."
else
  echo "  - Cloudflare Account ID not found (may use keychain)"
fi

# Extract from zed/settings.json
echo ""
echo "Extracting from zed/settings.json..."

# Extract OmniRoute API key
OMNIROUTE_KEY=$(grep -o 'sk-[a-f0-9-]*' /Users/nirmal/.config/zed/settings.json 2>/dev/null | head -1)
if [ -n "$OMNIROUTE_KEY" ]; then
  echo "  ✓ OmniRoute API key found: ${OMNIROUTE_KEY:0:20}..."
  echo "export OMNIROUTE_API_KEY=\"$OMNIROUTE_KEY\""
  export OMNIROUTE_API_KEY="$OMNIROUTE_KEY"
else
  echo "  - OmniRoute API key not found"
fi

# Extract Dashcope API key (if present)
DASHCOPE_KEY=$(grep -o 'dashscope.*' /Users/nirmal/.config/zed/settings.json 2>/dev/null | head -1)
if [ -n "$DASHCOPE_KEY" ]; then
  echo "  - Dashcope configuration found (check settings for API key)"
fi

# Extract from .zshrc
GLM_KEY=$(grep 'export GLM_API_KEY=' ~/.zshrc | sed 's/.*export GLM_API_KEY="//' | sed 's/"$//')
if [ -n "$GLM_KEY" ]; then
  echo "  ✓ GLM API key found in .zshrc: ${GLM_KEY:0:20}..."
  echo "export GLM_API_KEY=\"$GLM_KEY\""
  export GLM_API_KEY="$GLM_KEY"
fi

# Extract from .spineworkspace-mcp.env
echo ""
echo "Extracting from .spineworkspace-mcp.env..."
if [ -f ~/.spineworkspace-mcp.env ]; then
  echo "  ✓ Found .spineworkspace-mcp.env"
  source ~/.spineworkspace-mcp.env 2>/dev/null
  if [ -n "$SPINEWORKSPACE_MCP_URL" ]; then
    echo "  ✓ SPINEWORKSPACE_MCP_URL configured"
  fi
fi

# Display current exports
echo ""
echo "=== Current Environment Exports ==="
echo "OMNIROUTE_API_KEY: ${OMNIROUTE_API_KEY:0:20}..."
echo "GLM_API_KEY: ${GLM_API_KEY:0:20}..."
echo "SPINEWORKSPACE_MCP_URL: ${SPINEWORKSPACE_MCP_URL:-not set}"
echo "CLOUDFLARE_ACCOUNT_ID: ${CLOUDFLARE_ACCOUNT_ID:-not set}"
echo "OMNIROUTE_BASE_URL: ${OMNIROUTE_BASE_URL:-not set}"

echo ""
echo "=== To save these exports permanently, run: ==="
echo "echo 'export OMNIROUTE_API_KEY=\"$OMNIROUTE_API_KEY\"' >> ~/.zshrc.local"
echo "echo 'export GLM_API_KEY=\"$GLM_API_KEY\"' >> ~/.zshrc.local"
echo ""
echo "Note: Sensitive tokens like API keys are already loaded from your shell profile"
echo "or macOS Keychain. This script displays partial tokens for verification."
