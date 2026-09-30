#!/usr/bin/env bash
# Idempotent Cloud Agent install — dependency refresh + workspace package builds.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

bash scripts/ensure-pnpm.sh
pnpm install --frozen-lockfile

# Workspace packages required before apps/web dev or typecheck.
pnpm --filter @integratewise/contracts build
pnpm --filter @integratewise/projection-engine build
pnpm --filter @integratewise/design-system build
pnpm --filter @integratewise/workbench-config build

echo "cloud-agent install complete"
