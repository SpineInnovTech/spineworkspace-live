#!/usr/bin/env bash
# Cursor cloud agent — start phase.
# Runs the API gateway dev server on the port exposed as "gateway" (8786).
# The web app (3000) is started by the "web" terminal via cloud-agent-web-dev.sh.
set -euo pipefail

cd "$(dirname "$0")/.."

if [ ! -d node_modules ]; then
  bash .cursor/cloud-agent-install.sh
fi

echo "==> gateway dev on http://localhost:8786"
exec pnpm --filter @spineworkspace/gateway dev
