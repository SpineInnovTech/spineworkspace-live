#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT/apps/web"

export IW_GATEWAY_URL="http://127.0.0.1:8786"
export NEXT_PUBLIC_IW_API_URL="http://127.0.0.1:8786"
export NEXT_PUBLIC_GATEWAY_URL="http://127.0.0.1:8786"
export IW_WORK_WRITE_MODE="${IW_WORK_WRITE_MODE:-canonical}"

exec pnpm dev --port 3000 --hostname 0.0.0.0
