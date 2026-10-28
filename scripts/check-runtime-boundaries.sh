#!/usr/bin/env bash
# Real local runtime boundaries, separate from provider/live acceptance.
set -euo pipefail
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"
unset DATABASE_URL
export NODE_OPTIONS="${NODE_OPTIONS:-} --experimental-sqlite"

pnpm --filter @spineworkspace/continuity typecheck
pnpm --filter @spineworkspace/agent-runtime typecheck
pnpm --filter @spineworkspace/gateway typecheck
pnpm --filter @spineworkspace/govern typecheck
pnpm --filter @spineworkspace/hermes typecheck
pnpm --filter @spineworkspace/connector typecheck
pnpm --filter @spineworkspace/mcp-connector typecheck
pnpm --filter @spineworkspace/knowledge typecheck
pnpm --filter @spineworkspace/knowledge test
pnpm --filter @spineworkspace/continuity exec vitest run \
  src/memory-authority.integration.test.ts src/session-authority.integration.test.ts \
  src/supermemory-recall.test.ts
pnpm --filter @spineworkspace/agent-runtime exec vitest run \
  src/continuity-boundary.test.ts src/ecosystem/supermemory-lifecycle.test.ts
node --test services/iw-agent-runtime/src/ecosystem/continuity-grounding.test.ts \
  services/iw-agent-runtime/src/ecosystem/supermemory-recall.test.ts
pnpm --filter @spineworkspace/gateway exec vitest run \
  src/host-execution.test.ts src/host-execution-claim.test.ts src/agent-runtime-forwarding.test.ts \
  src/knowledge-triage-forwarding.test.ts \
  src/mcp-endpoint-metadata.test.ts \
  src/auth-app-environment.test.ts \
  src/workbench-governed-execution.test.ts src/workbench-proof-echo-governed.integration.test.ts \
  src/workbench-capability-runtime-discovery.integration.test.ts src/workbench-capabilities.test.ts
