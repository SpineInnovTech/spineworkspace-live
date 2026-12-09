#!/bin/bash
# Runs both recording lifecycle validation and full 9:16 build + scene frame verification.
# Exit 0 = all checks passed, Exit 1 = one or more checks failed.

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"

bash "$SCRIPT_DIR/validate-recording.sh"
node "$SCRIPT_DIR/validate-frames.mjs" "$@"
