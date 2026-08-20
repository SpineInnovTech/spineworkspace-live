#!/usr/bin/env bash
# Assemble the host-neutral IW-Spine-Network release without publishing it.

set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
PACKAGE_DIR="$REPO_ROOT/packages/spine-network"
PLUGIN_DIR="$REPO_ROOT/plugins/iw-spine-network"
OUTPUT_ROOT="$REPO_ROOT/releases"
VERSION="$(node -p "JSON.parse(require('node:fs').readFileSync('$PACKAGE_DIR/package.json', 'utf8')).version")"
TIMESTAMP="$(date -u +%Y%m%d-%H%M%S)"
RELEASE_NAME="iw-spine-network-v${VERSION}-${TIMESTAMP}"
RELEASE_DIR="$OUTPUT_ROOT/$RELEASE_NAME"

echo "Validating IW-Spine-Network ${VERSION}..."
pnpm --dir "$PACKAGE_DIR" run typecheck
pnpm --dir "$PACKAGE_DIR" run test
pnpm --dir "$PACKAGE_DIR" run distribution:check
node "$REPO_ROOT/scripts/validate-openai-plugin-readiness.mjs"

mkdir -p "$RELEASE_DIR/npm" "$RELEASE_DIR/openai-plugin" "$RELEASE_DIR/host-adapters"

echo "Packing the public npm distribution..."
npm pack "$PACKAGE_DIR" \
  --pack-destination "$RELEASE_DIR/npm" \
  --ignore-scripts \
  --cache /private/tmp/iw-spine-network-npm-cache

echo "Copying host adapters and release evidence..."
cp "$PACKAGE_DIR/distribution-manifest.json" "$RELEASE_DIR/distribution-manifest.json"
cp "$PACKAGE_DIR"/hosts/*.json "$RELEASE_DIR/host-adapters/"
cp -R "$PLUGIN_DIR"/. "$RELEASE_DIR/openai-plugin/"
cp "$REPO_ROOT/services/mcp-connector/server.json" "$RELEASE_DIR/server.json"
cp "$REPO_ROOT/docs/deployment/IW_SPINE_NETWORK_MULTI_HOST_DISTRIBUTION.md" "$RELEASE_DIR/RELEASE_GATES.md"

(
  cd "$OUTPUT_ROOT"
  tar -czf "${RELEASE_NAME}.tar.gz" "$RELEASE_NAME"
  shasum -a 256 "${RELEASE_NAME}.tar.gz" > "${RELEASE_NAME}.tar.gz.sha256"
)

echo "Release candidate assembled: $RELEASE_DIR"
echo "Archive: $OUTPUT_ROOT/${RELEASE_NAME}.tar.gz"
echo "No npm publish, deployment, OAuth activation, or marketplace submission was performed."
