#!/usr/bin/env bash
# Cursor cloud agent — install phase (idempotent, no secrets, no network beyond the registry).
set -euo pipefail

cd "$(dirname "$0")/.."

echo "==> node $(node -v)"

if command -v corepack >/dev/null 2>&1; then
  corepack enable >/dev/null 2>&1 || true
  corepack prepare pnpm@10.4.1 --activate >/dev/null 2>&1 || true
fi

if ! command -v pnpm >/dev/null 2>&1; then
  npm install -g pnpm@10.4.1
fi
echo "==> pnpm $(pnpm -v)"

if [ -f pnpm-lock.yaml ]; then
  pnpm install --frozen-lockfile || pnpm install
else
  pnpm install
fi

echo "==> install complete"
