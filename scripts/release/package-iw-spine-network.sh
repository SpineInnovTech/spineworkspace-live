#!/usr/bin/env bash
# Package iw-spine-network for npm and marketplace distribution
# Generates release tarball, npm package, marketplace manifest, and distribution checksums

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
PACKAGE_DIR="$ROOT_DIR/packages/spine-network"
VERSION="$(node -p "require('$PACKAGE_DIR/package.json').version")"
TIMESTAMP="$(date -u +%Y%m%d-%H%M%S)"
RELEASE_NAME="iw-spine-network-v${VERSION}-${TIMESTAMP}"
OUTPUT_DIR="$ROOT_DIR/releases"

mkdir -p "$OUTPUT_DIR"

echo "📦 Packaging iw-spine-network v${VERSION}..."
echo "   Package: $PACKAGE_DIR"
echo "   Output:  $OUTPUT_DIR/$RELEASE_NAME"

# 1. Build and test the npm package
echo "🔨 Building and verifying iw-spine-network..."
pnpm --filter iw-spine-network build
pnpm --filter iw-spine-network test

# 2. Create release directory
RELEASE_DIR="$OUTPUT_DIR/$RELEASE_NAME"
mkdir -p "$RELEASE_DIR/npm"
mkdir -p "$RELEASE_DIR/mcp-server"
mkdir -p "$RELEASE_DIR/marketplace"

# 3. Copy npm bundle and generate npm pack tarball
cp -r "$PACKAGE_DIR/dist" "$RELEASE_DIR/npm/"
cp "$PACKAGE_DIR/package.json" "$RELEASE_DIR/npm/"
cp "$PACKAGE_DIR/README.md" "$RELEASE_DIR/npm/"

(cd "$PACKAGE_DIR" && npm pack --pack-destination "$RELEASE_DIR")

# 4. Copy marketplace definitions
cp "$ROOT_DIR/marketplace/apps/iw-spine-network.json" "$RELEASE_DIR/marketplace/"
if [ -f "$ROOT_DIR/marketplace/apps/spineworkspace-network.json" ]; then
  cp "$ROOT_DIR/marketplace/apps/spineworkspace-network.json" "$RELEASE_DIR/marketplace/"
fi

# 5. Create MCP server distribution manifest
cat > "$RELEASE_DIR/mcp-server/mcp-manifest.json" <<EOF
{
  "name": "iw-spine-network",
  "canonical_name": "spineworkspace-mcp",
  "version": "$VERSION",
  "protocol": "mcp",
  "transport": "streamable-http",
  "endpoint": "https://mcp.spineworkspace.com/mcp",
  "test_endpoint": "https://mcp.test.spineworkspace.com/mcp",
  "authentication": {
    "type": "oauth2",
    "authorization_url": "https://auth.spineworkspace.com/oauth/authorize",
    "token_url": "https://auth.spineworkspace.com/oauth/token",
    "scopes": [
      "continuity:read",
      "continuity:think",
      "continuity:write",
      "continuity:approve",
      "mcp:resources",
      "tenant:read"
    ]
  },
  "public_tools_count": 29
}
EOF

# 6. Create overarching release MANIFEST.json
cat > "$RELEASE_DIR/MANIFEST.json" <<EOF
{
  "connector_id": "iw-spine-network",
  "canonical_id": "spineworkspace-mcp",
  "name": "Spine Workspace Spine Network MCP",
  "version": "$VERSION",
  "timestamp": "$(date -u +%Y-%m-%dT%H:%M:%SZ)",
  "distribution": {
    "npm": {
      "package": "iw-spine-network",
      "canonical_package": "@spineworkspace/mcp",
      "version": "$VERSION",
      "install": "npm install -g iw-spine-network",
      "npx": "npx iw-spine-network",
      "bin": ["spineworkspace-mcp", "iw-spine-network"]
    },
    "mcp-server": {
      "path": "mcp-server",
      "files": ["mcp-manifest.json"],
      "endpoint": "https://mcp.spineworkspace.com/mcp",
      "test_endpoint": "https://mcp.test.spineworkspace.com/mcp"
    },
    "marketplace": {
      "path": "marketplace",
      "files": ["iw-spine-network.json", "spineworkspace-network.json"]
    }
  },
  "authentication": {
    "method": "oauth2",
    "authorization_url": "https://auth.spineworkspace.com/oauth/authorize",
    "token_url": "https://auth.spineworkspace.com/oauth/token",
    "scopes": [
      "continuity:read",
      "continuity:think",
      "continuity:write",
      "continuity:approve",
      "mcp:resources",
      "tenant:read"
    ]
  },
  "endpoints": {
    "mcp_endpoint": "https://mcp.spineworkspace.com/mcp",
    "test_mcp_endpoint": "https://mcp.test.spineworkspace.com/mcp",
    "gateway": "https://gateway.spineworkspace.com",
    "auth": "https://auth.spineworkspace.com"
  }
}
EOF

# 7. Create distribution archive and sha256 checksums
echo "📦 Creating distribution archives..."
cd "$OUTPUT_DIR"
tar -czf "${RELEASE_NAME}.tar.gz" "$RELEASE_NAME"
shasum -a 256 "${RELEASE_NAME}.tar.gz" > "${RELEASE_NAME}.tar.gz.sha256"

# Checksum for npm pack tarball
if ls "$RELEASE_DIR"/iw-spine-network-*.tgz 1> /dev/null 2>&1; then
    (cd "$RELEASE_DIR" && shasum -a 256 iw-spine-network-*.tgz > npm-package.sha256)
fi

echo ""
echo "✅ Packaging complete!"
echo "📁 Release directory: $RELEASE_DIR"
echo "📄 Tarball:           $OUTPUT_DIR/${RELEASE_NAME}.tar.gz"
echo "🔑 SHA256:            $(cat "$OUTPUT_DIR/${RELEASE_NAME}.tar.gz.sha256")"