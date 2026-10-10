#!/bin/bash
# Customer Zero Proof Harness — Stage 2 CI Gate
#
# Required check for changes to: Gateway, Twin, connector-state, policy,
# workbench discovery, MCP pool/catalog.
#
# Composition:
#   - proof-harness.test.ts   11 deterministic stages (happy-path loop)
#   - failure-modes.test.ts   16 failure drills (denied/expired/revoked,
#                             hydration, staleness, isolation, artifacts)
#   - onboarding guard        fail-closed state machine (server-state)
#   - context-actions         real governance decision logic (19 tests)
#   - gateway proxy           BFF boundary behavior
#   - mcp-pool parity         external-profile anti-leakage (packages/connectors)
#
# Exit 0 only when every suite passes. CI should archive failures as
# artifacts: discovery payload (redacted), policy result, proposal version,
# approval record, execution evidence, reconciliation status, trace ID.

set -euo pipefail
cd "$(dirname "$0")/.."

echo "=== Customer Zero Proof Harness (Stage 2 CI Gate) ==="

FAILED=0

run_suite() {
  local label="$1"; shift
  echo ""
  echo "--- ${label} ---"
  local out
  if ! out=$(pnpm --filter @spineworkspace/web exec vitest run "$@" 2>&1); then
    FAILED=1
    printf '%s\n' "$out" | tail -20
    echo "❌ ${label} FAILED"
  else
    printf '%s\n' "$out" | tail -3
  fi
}

# Vitest runs with cwd = apps/web so @testing-library/* resolves from web devDeps.
WEB_CFG="--config vitest.config.mts"

run_suite "Customer Zero harness + failure modes" \
  $WEB_CFG \
  lib/customer-zero/__tests__/proof-harness.test.ts \
  lib/customer-zero/__tests__/failure-modes.test.ts

run_suite "Onboarding guard (fail-closed)" \
  $WEB_CFG \
  lib/onboarding/server-state.test.ts \
  lib/onboarding/state-machine.test.ts

run_suite "Governed context actions" \
  $WEB_CFG \
  components/context-actions/context-action-slot.test.tsx

run_suite "Action Ledger state machine" \
  $WEB_CFG \
  lib/platform/__tests__/action-ledger.test.ts

run_suite "Gateway BFF boundary" \
  $WEB_CFG \
  lib/gateway/proxy.test.ts

echo ""
echo "--- MCP pool external-profile parity ---"
local_parity_out=$(cd packages/connectors && pnpm exec vitest run src/__tests__/mcp-pool.parity.test.ts 2>&1) || FAILED=1
printf '%s\n' "$local_parity_out" | tail -3
if [ "$FAILED" -ne 0 ]; then echo "❌ MCP pool external-profile parity FAILED"; fi

echo ""
if [ "$FAILED" -eq 0 ]; then
  echo "✅ Customer Zero Stage 2 CI gate: PASSED"
  exit 0
else
  echo "❌ Customer Zero Stage 2 CI gate: FAILED"
  echo "Attach artifacts: redacted discovery payload, policy snapshot, proposal/approval records, trace ID."
  exit 1
fi
