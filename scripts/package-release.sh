#!/usr/bin/env bash
# Backwards-compatible entry point for the canonical source-release packager.

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
exec "$ROOT_DIR/scripts/release/package-platform.sh" "$@"
echo "Next steps:"
echo "1. Extract: tar -xzf releases/spineworkspace-v$VERSION.tar.gz"
echo "2. Configure: cp .env.example .env && edit"
echo "3. Deploy: pnpm deploy:all"
echo "4. Test: ./scripts/test-real-oauth.sh zendesk test_tenant"
echo ""
