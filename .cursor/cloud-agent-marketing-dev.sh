#!/usr/bin/env bash
# Spine Marketing dev server. Port 5001 matches apps/marketing and .replit.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT/apps/marketing"

if lsof -tiTCP:5001 -sTCP:LISTEN >/dev/null 2>&1; then
  echo "marketing already listening on :5001"
  exit 0
fi

exec pnpm dev
