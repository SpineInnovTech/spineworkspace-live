#!/usr/bin/env bash
# Per-boot startup — idempotent mock gateway for local projection routes.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PORT="${IW_MOCK_GATEWAY_PORT:-8786}"
export MOCK_GATEWAY_CONSOLE_JWT="${MOCK_GATEWAY_CONSOLE_JWT:-1}"

if lsof -tiTCP:"$PORT" -sTCP:LISTEN >/dev/null 2>&1; then
  if [ "${IW_MOCK_GATEWAY_FORCE_RESTART:-}" = "1" ]; then
  lsof -tiTCP:"$PORT" -sTCP:LISTEN | xargs -r kill -9 || true
  sleep 1
  else
    echo "mock gateway already listening on :$PORT"
    exit 0
  fi
fi

nohup node "$ROOT/.cursor/mock-gateway.mjs" > /tmp/iw-mock-gateway.log 2>&1 &
disown 2>/dev/null || true

for _ in $(seq 1 30); do
  if curl -sf "http://127.0.0.1:$PORT/health" >/dev/null 2>&1; then
    echo "mock gateway ready on :$PORT"
    exit 0
  fi
  sleep 1
done

echo "mock gateway failed to start — see /tmp/iw-mock-gateway.log"
exit 1
