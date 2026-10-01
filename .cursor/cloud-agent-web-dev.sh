#!/usr/bin/env bash
# Cursor cloud agent — "web" terminal.
# Runs the Next.js web app on the port exposed as "web" (3000).
set -euo pipefail

cd "$(dirname "$0")/.."

if [ ! -d node_modules ]; then
  bash .cursor/cloud-agent-install.sh
fi

echo "==> web dev on http://localhost:3000"
exec pnpm dev
