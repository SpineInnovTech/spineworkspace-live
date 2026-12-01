#!/usr/bin/env bash
# Local / agent runner mirroring bitbucket-pipelines.yml "Required gates" (no publish).
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$ROOT"

export SPINE_LOCAL_STORAGE_TEST_OWNED="${SPINE_LOCAL_STORAGE_TEST_OWNED:-}"
export SPINE_STORAGE_TEST_PORT="${SPINE_STORAGE_TEST_PORT:-5432}"
export TURBO_TELEMETRY_DISABLED="${TURBO_TELEMETRY_DISABLED:-1}"

if [[ "$SPINE_LOCAL_STORAGE_TEST_OWNED" != "true" ]]; then
  echo "check-runtime-boundaries runs storage proofs; set SPINE_LOCAL_STORAGE_TEST_OWNED=true and start disposable Postgres on 127.0.0.1:${SPINE_STORAGE_TEST_PORT}." >&2
  echo "Example: docker run --rm -d --name spine-storage-ci -p 5432:5432 -e POSTGRES_HOST_AUTH_METHOD=trust postgres:16" >&2
  exit 1
fi

for _ in $(seq 1 30); do
  if node -e "const n=require('net');const s=n.createConnection(${SPINE_STORAGE_TEST_PORT},'127.0.0.1',()=>{s.end();process.exit(0)});s.on('error',()=>process.exit(1));"; then
    break
  fi
  sleep 2
done

corepack enable
corepack prepare pnpm@10.4.1 --activate
pnpm install --frozen-lockfile
pnpm exec turbo build
pnpm run test:repository-boundary
pnpm run check:architecture
bash scripts/validate/check-runtime-boundaries.sh
bash scripts/validate/check-web-authority.sh
pnpm --filter @spineworkspace/signals typecheck
pnpm --filter @spineworkspace/signals test
pnpm run test:governed-chain
pnpm run check:external-hosting
pnpm run test:external-hosting
node scripts/validate/check-deployment-policy.mjs
node scripts/validate/check-deployment-ownership.mjs
node scripts/validate/check-cloudflare-build-bindings.mjs

echo "Bitbucket required gates: pass"