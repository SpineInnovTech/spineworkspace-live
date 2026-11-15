#!/usr/bin/env bash
# Idempotent Cloud Agent install — dependency refresh + workspace package builds.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

bash scripts/ensure-pnpm.sh
pnpm install --frozen-lockfile

# Packages that publish a build artifact. design-system and workbench-config
# export TypeScript source and have no build script; pnpm install links them.
# spine-schema is required at runtime by services/pipeline and services/loader
# tests/imports. The SDK publishes explicit dist subpaths (including the
# browser-only session bridge) consumed by Web and Platform. Build independent
# artifacts before projection-engine so its failure cannot hide missing outputs.
pnpm --filter @spineworkspace/contracts build
pnpm --filter @spineworkspace/spine-schema build
pnpm --filter @spineworkspace/sdk build
pnpm --filter @spineworkspace/projection-engine build

echo "cloud-agent install complete"
