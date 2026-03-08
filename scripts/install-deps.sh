#!/usr/bin/env bash
# Install project dependencies. Run from repo root.
# Usage: ./scripts/install-deps.sh   OR   pnpm run install:deps

set -e

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js not found. Install it first:"
  echo "  - https://nodejs.org/ (LTS)"
  echo "  - or: brew install node"
  echo "  - or: nvm install --lts"
  exit 1
fi

if ! command -v pnpm >/dev/null 2>&1; then
  echo "pnpm not found. Enabling via corepack (Node 16.9+):"
  if command -v corepack >/dev/null 2>&1; then
    corepack enable
    corepack prepare pnpm@9.0.0 --activate
  else
    echo "  npm install -g pnpm"
    exit 1
  fi
fi

echo "Installing dependencies (pnpm install --frozen-lockfile)..."
pnpm install --frozen-lockfile
echo "Done."
