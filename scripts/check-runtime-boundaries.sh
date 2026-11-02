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
pnpm --filter @spineworkspace/vercel-gateway typecheck
pnpm --filter @spineworkspace/govern typecheck
pnpm --filter @spineworkspace/hermes typecheck
pnpm --filter @spineworkspace/connector typecheck
pnpm --filter @spineworkspace/mcp-connector typecheck
pnpm --filter @spineworkspace/model-gateway exec tsc --noEmit
pnpm --filter @spineworkspace/model-gateway test
pnpm --filter @spineworkspace/knowledge typecheck
pnpm --filter @spineworkspace/cloudflare-adapters build
pnpm --filter @spineworkspace/intelligence typecheck
pnpm --filter @spineworkspace/pipeline typecheck
node --test scripts/release/memory-review-binding.test.mjs
node --test scripts/release/continuity-memory-binding.test.mjs
pnpm --filter @spineworkspace/spine typecheck
pnpm --filter @spineworkspace/knowledge test
loader_tests=(
  src/connection-webhook.integration.test.ts
  src/bound-sync.test.ts
  src/creamy-readiness.test.ts
  src/host-ingestion.test.ts
)
for file in "${loader_tests[@]}"; do
  [[ -f "services/loader/$file" ]] || { echo "Missing required Loader boundary suite: $file" >&2; exit 1; }
done
pnpm --filter ./services/loader exec vitest run "${loader_tests[@]}"
pnpm --filter @spineworkspace/vercel-gateway test
pnpm --filter @spineworkspace/continuity exec vitest run \
  src/memory-authority.integration.test.ts src/session-authority.integration.test.ts \
  src/memory-bridge-scopes.integration.test.ts \
  src/supermemory-recall.test.ts
pnpm --filter @spineworkspace/agent-runtime exec vitest run \
  src/continuity-boundary.test.ts src/ecosystem/supermemory-lifecycle.test.ts
node --test services/iw-agent-runtime/src/ecosystem/continuity-grounding.test.ts \
  services/iw-agent-runtime/src/ecosystem/supermemory-recall.test.ts
gateway_tests=(
  src/managed-connection-intents.test.ts
  src/managed-connection-intents.integration.test.ts
  src/identity-principal.test.ts src/request-authority.test.ts src/auth-me-membership.test.ts src/auth-tenant-selection.test.ts
  src/projection-canvas-membership.test.ts src/projection-canvas-scope.test.ts src/spine-canvas-rpc.test.ts
  src/workspace-http.test.ts
  src/canonical-registration-intent.test.ts src/canonical-registration.test.ts
  src/external-workspace.test.ts src/initial-data.test.ts src/universal-entry.test.ts
  src/universal-entry-gateway.test.ts src/tenant-membership-sync.test.ts
  src/workbench-pending-plans.integration.test.ts
  src/host-execution.test.ts src/host-execution-claim.test.ts src/agent-runtime-forwarding.test.ts
  src/knowledge-triage-forwarding.test.ts
  src/mcp-endpoint-metadata.test.ts
  src/auth-app-environment.test.ts
  src/workbench-governed-execution.test.ts src/workbench-proof-echo-governed.integration.test.ts
  src/workbench-capability-runtime-discovery.integration.test.ts src/workbench-capabilities.test.ts
  src/integrations.test.ts
)
for file in "${gateway_tests[@]}"; do
  [[ -f "services/gateway/$file" ]] || { echo "Missing required Gateway boundary suite: $file" >&2; exit 1; }
done
pnpm --filter @spineworkspace/gateway exec vitest run "${gateway_tests[@]}"
pnpm --filter @spineworkspace/mcp-connector exec vitest run src/json-admission.test.ts src/knowledge-authority-forwarding.test.ts src/store-in-spine-contract.test.ts src/oauth-claim-binding.test.ts
pnpm --filter @spineworkspace/intelligence exec vitest run src/think/private-recall-boundary.test.ts
[[ -f packages/types/src/neon-auth.test.ts ]] || { echo "Missing required Neon identity boundary suite" >&2; exit 1; }
[[ -f packages/types/src/tenant-membership.test.ts ]] || { echo "Missing required tenant membership boundary suite" >&2; exit 1; }
pnpm --filter @spineworkspace/types exec vitest run src/neon-auth.test.ts src/tenant-membership.test.ts
node scripts/verification/check-storage.mjs
