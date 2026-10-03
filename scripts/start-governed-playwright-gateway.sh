#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PORT="${GOVERNED_PLAYWRIGHT_GATEWAY_PORT:-8789}"

if curl -sf "http://127.0.0.1:${PORT}/health" >/dev/null 2>&1; then
  echo "governed playwright gateway already listening on :${PORT}"
  exit 0
fi

cd "$ROOT"
export GOVERNED_PLAYWRIGHT_HANG=1
export GOVERNED_PLAYWRIGHT_GATEWAY_PORT="$PORT"
exec pnpm --filter @spineworkspace/gateway exec vitest run src/governed-playwright-gateway-hang.integration.test.ts
