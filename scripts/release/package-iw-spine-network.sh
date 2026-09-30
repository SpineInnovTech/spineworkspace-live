#!/usr/bin/env bash
# Package iw-spine-network connector for marketplace distribution
# Creates distribution bundles for ChatGPT, Claude, Notion, MCP, JS SDK, Python SDK

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
DIST_DIR="$ROOT_DIR/dist/iw-spine-network"
VERSION="$(node -p "require('$ROOT_DIR/package.json').version")"
TIMESTAMP="$(date -u +%Y%m%d-%H%M%S)"
RELEASE_NAME="iw-spine-network-v${VERSION}-${TIMESTAMP}"
OUTPUT_DIR="$ROOT_DIR/releases"

mkdir -p "$OUTPUT_DIR"

echo "📦 Packaging iw-spine-network v${VERSION}..."
echo "   Source: $DIST_DIR"
echo "   Output: $OUTPUT_DIR/$RELEASE_NAME"

# Create release directory
RELEASE_DIR="$OUTPUT_DIR/$RELEASE_NAME"
mkdir -p "$RELEASE_DIR"

# Copy all distribution artifacts
cp -r "$DIST_DIR"/* "$RELEASE_DIR/"

# Create manifest
cat > "$RELEASE_DIR/MANIFEST.json" <<EOF
{
  "connector_id": "iw-spine-network",
  "name": "SpineWorkspace Spine Network",
  "version": "$VERSION",
  "timestamp": "$(date -u +%Y-%m-%dT%H:%M:%SZ)",
  "distribution": {
    "chatgpt-plugin": {
      "path": "chatgpt-plugin",
      "files": ["ai-plugin.json", "openapi.json"],
      "install_url": "https://chat.openai.com/gpts/store/spineworkspace"
    },
    "claude-connector": {
      "path": "claude-connector",
      "files": ["claude-manifest.json"],
      "install_url": "https://claude.ai/integrations/spineworkspace"
    },
    "notion-integration": {
      "path": "notion-integration",
      "files": ["notion-manifest.json"],
      "install_url": "https://www.notion.so/integrations/spineworkspace"
    },
    "mcp-server": {
      "path": "mcp-server",
      "files": ["mcp-manifest.json"],
      "endpoint": "https://mcp.spineworkspace.com/mcp/v1"
    },
    "js-sdk": {
      "path": "js-sdk",
      "files": ["package.json", "src/index.ts"],
      "npm_package": "@spineworkspace/spine-sdk",
      "install": "npm install @spineworkspace/spine-sdk"
    },
    "python-sdk": {
      "path": "python-sdk",
      "files": ["pyproject.toml", "spineworkspace_spine/"],
      "pypi_package": "spineworkspace-spine-sdk",
      "install": "pip install spineworkspace-spine-sdk"
    }
  },
  "authentication": {
    "method": "oauth2",
    "authorization_url": "https://auth.spineworkspace.com/oauth/authorize",
    "token_url": "https://auth.spineworkspace.com/oauth/token",
    "scopes": [
      "spine:read",
      "spine:write",
      "memory:read",
      "memory:write",
      "actions:propose",
      "actions:execute",
      "connectors:list",
      "workspace:resolve"
    ]
  },
  "endpoints": {
    "api_base": "https://api.spineworkspace.com",
    "mcp_endpoint": "https://mcp.spineworkspace.com/mcp/v1",
    "ai_gateway": "https://gateway.spineworkspace.com",
    "docs": "https://docs.spineworkspace.com/sdk"
  }
}
EOF

# Create distribution archives
echo "📦 Creating distribution archives..."

# Full release archive
cd "$OUTPUT_DIR"
tar -czf "${RELEASE_NAME}.tar.gz" "$RELEASE_NAME"
shasum -a 256 "${RELEASE_NAME}.tar.gz" > "${RELEASE_NAME}.tar.gz.sha256"

# Individual platform packages
for platform in chatgpt-plugin claude-connector notion-integration mcp-server js-sdk python-sdk; do
    if [ -d "$RELEASE_DIR/$platform" ]; then
        tar -czf "${RELEASE_NAME}-${platform}.tar.gz" -C "$RELEASE_DIR" "$platform"
        shasum -a 256 "${RELEASE_NAME}-${platform}.tar.gz" > "${RELEASE_NAME}-${platform}.tar.gz.sha256"
    fi
done

echo ""
echo "✅ Packaging complete!"
echo ""
echo "📁 Release artifacts in $OUTPUT_DIR:"
ls -la "$OUTPUT_DIR"/${RELEASE_NAME}*
echo ""
echo "🚀 Next steps:"
echo "1. Upload ChatGPT plugin: $RELEASE_DIR/chatgpt-plugin/ai-plugin.json"
echo "2. Submit Claude connector: $RELEASE_DIR/claude-connector/claude-manifest.json"
echo "3. Submit Notion integration: $RELEASE_DIR/notion-integration/notion-manifest.json"
echo "4. Deploy MCP server: $RELEASE_DIR/mcp-server/mcp-manifest.json"
echo "5. Publish JS SDK: cd $RELEASE_DIR/js-sdk && npm publish"
echo "6. Publish Python SDK: cd $RELEASE_DIR/python-sdk && pip wheel . && twine upload dist/*"
echo ""
echo "📋 MANIFEST.json created at: $RELEASE_DIR/MANIFEST.json"