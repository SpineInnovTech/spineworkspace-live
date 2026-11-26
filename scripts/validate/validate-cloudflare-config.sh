#!/usr/bin/env bash
# Backwards-compatible entry point for the Platform Lock release validator.

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
exec "$ROOT_DIR/scripts/release/validate-platform-deployment.sh" "$@"
