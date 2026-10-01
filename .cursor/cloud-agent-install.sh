#!/usr/bin/env bash
# Idempotent Cloud Agent install — dependency refresh + workspace package builds.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

bash scripts/ensure-pnpm.sh
pnpm install --frozen-lockfile

# Packages that publish a build artifact. design-system and workbench-config
# export TypeScript source and have no build script; pnpm install links them.
pnpm --filter @spineworkspace/contracts build
pnpm --filter @spineworkspace/projection-engine build

echo "cloud-agent install complete"
