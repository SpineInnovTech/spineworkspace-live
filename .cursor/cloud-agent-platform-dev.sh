#!/usr/bin/env bash
# Platform Console dev on :3002 with mock Gateway Console upstreams (Govern + connections).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
export IW_GATEWAY_URL="${IW_GATEWAY_URL:-http://127.0.0.1:8786}"
export GATEWAY_URL="${GATEWAY_URL:-$IW_GATEWAY_URL}"
export NEXT_PUBLIC_IW_API_URL="${NEXT_PUBLIC_IW_API_URL:-$IW_GATEWAY_URL}"
export NEXT_PUBLIC_GATEWAY_URL="${NEXT_PUBLIC_GATEWAY_URL:-$IW_GATEWAY_URL}"

bash "$ROOT/.cursor/cloud-agent-start.sh"

cd "$ROOT/apps/platform"
export PATH="${HOME}/.local/share/pnpm:${PATH}"
exec pnpm dev