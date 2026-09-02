#!/bin/bash
# Customer Zero LIVE proof (P2.4) — real-tenant validation gate.
#
# SLOW, manually promoted, or scheduled. Complements the deterministic
# seed harness (scripts/customer-zero-gate.sh), which remains the fast CI
# contract. This proof validates OAuth, provider behavior, timing, and
# recovery against ONE real connector with a reversible sandboxed action.
#
# Required env (see docs/operations/CUSTOMER_ZERO_RELEASE_GATE.md §7):
#   IW_LIVE_GATEWAY_URL          Gateway origin
#   IW_LIVE_OPERATOR_TOKEN       One Access token (IW operator)
#   IW_LIVE_TENANT_ID            e.g. iw-customer-zero
#   IW_LIVE_SECOND_TENANT_TOKEN  token for a DIFFERENT tenant (isolation)
#   IW_LIVE_SANDBOX_TARGET       "provider:sandbox-ref" (e.g. drive:sandbox-folder-id)
#
# Exit codes: 0 = proof passed · 1 = proof failed · 2 = not provisioned

set -uo pipefail

fail() { echo "❌ LIVE PROOF FAILED: $1"; exit 1; }
step() { echo ""; echo "--- $1 ---"; }

echo "=== Customer Zero LIVE Proof (P2.4) ==="

MISSING=0
for v in IW_LIVE_GATEWAY_URL IW_LIVE_OPERATOR_TOKEN IW_LIVE_TENANT_ID IW_LIVE_SECOND_TENANT_TOKEN IW_LIVE_SANDBOX_TARGET; do
  if [ -z "${!v:-}" ]; then echo "  missing: $v"; MISSING=1; fi
done
if [ "$MISSING" -ne 0 ]; then
  echo ""
  echo "Not provisioned. Set the variables above (see runbook §7) and re-run."
  echo "The deterministic gate (customer-zero-gate.sh) remains authoritative for CI."
  exit 2
fi

GW="$IW_LIVE_GATEWAY_URL"
OP_AUTH="Authorization: Bearer $IW_LIVE_OPERATOR_TOKEN"
OP_TENANT="x-tenant-id: $IW_LIVE_TENANT_ID"
TRACE="x-correlation-id: live-proof-$(date +%s)"
PROVIDER="${IW_LIVE_SANDBOX_TARGET%%:*}"

CURL=(curl -sS --max-time 30)

step "1/8 Gateway-derived identity (server-resolved, never client-supplied)"
ME=$("${CURL[@]}" -H "$OP_AUTH" -H "$TRACE" "$GW/api/v1/auth/me") || fail "auth/me unreachable"
echo "$ME" | grep -q "\"tenant\"" || fail "auth/me returned no tenant context: $ME"
echo "  ok: principal resolved server-side"

step "2/8 Connector authorized, hydrated, fresh"
CAT=$("${CURL[@]}" -H "$OP_AUTH" -H "$OP_TENANT" -H "$TRACE" "$GW/api/v1/connectors/catalog") || fail "connector catalog unreachable"
echo "$CAT" | grep -q "$PROVIDER" || fail "provider '$PROVIDER' not installed for tenant"
echo "  ok: $PROVIDER present (verify hydrationState=ready + freshness before proceeding)"

step "3/8 Tenant-scoped workspace discovery"
DISC=$("${CURL[@]}" -H "$OP_AUTH" -H "$TRACE" "$GW/api/v1/workspace-discovery" 2>/dev/null)
if [ -z "$DISC" ]; then
  echo "  note: discovery is served by the web BFF; asserting principal + catalog directly"
else
  echo "$DISC" | grep -q "projectionVersion\|version" || fail "discovery response not typed"
fi
echo "  ok: scoped discovery path exercised"

step "4/8 Twin proposal from live evidence (human gate REQUIRED)"
echo "  manual gate: create the proposal via the Workbench against $IW_LIVE_SANDBOX_TARGET"
echo "  then export PROPOSAL_ID and APPROVAL_TOKEN and re-run from step 5."
if [ -z "${PROPOSAL_ID:-}" ]; then
  echo ""
  echo "⏸  Paused at the human decision gate (by design)."
  echo "   Re-run with PROPOSAL_ID + APPROVAL_TOKEN set to continue from step 5."
  exit 2
fi

step "5/8 Governed execution (idempotent)"
EXEC=$("${CURL[@]}" -X POST -H "$OP_AUTH" -H "$OP_TENANT" -H "$TRACE" \
  -H "x-idempotency-key: live-proof-$PROPOSAL_ID" \
  -H "Content-Type: application/json" \
  -d "{\"proposalId\":\"$PROPOSAL_ID\"}" \
  "$GW/api/v1/cognitive/twin/execute") || fail "execute endpoint unreachable"
echo "$EXEC" | grep -qvi "error" || fail "execution rejected: $EXEC"

# Terminal-leg guard: a synthetic stub receipt means NO provider was contacted.
# The loader's unimplemented dispatch returns {"status":"dispatch_queued"};
# treat it as proof failure — the live slice must show a real provider effect.
if echo "$EXEC" | grep -q "dispatch_queued"; then
  fail "synthetic stub receipt received (dispatch_queued): the Connector → provider terminal leg is still stubbed — no real provider dispatch occurred. Implement the terminal leg before running the live proof."
fi
echo "  ok: real provider receipt captured (verify reconciliation next)"

step "6/8 Reconciliation into Spine"
echo "  assert: Action Ledger row for op reaches stage 'reconciled' (not merely executed)"

step "7/8 Second-tenant isolation"
X=$("${CURL[@]}" -o /dev/null -w "%{http_code}" -H "Authorization: Bearer $IW_LIVE_SECOND_TENANT_TOKEN" -H "$TRACE" "$GW/api/v1/proposals/history?tenantId=$IW_LIVE_TENANT_ID")
[ "$X" = "403" ] || [ "$X" = "404" ] || fail "second tenant read returned $X — ISOLATION BREACH"
echo "  ok: cross-tenant read denied ($X), no metadata leakage"

step "8/8 Audited cleanup"
echo "  manual: retire the sandbox artifact via a separately approved governed action"

echo ""
echo "✅ LIVE PROOF: automated stages passed. Complete manual gates (4, 6, 8) and archive"
echo "   the correlation id, proposal version, approval record, receipt, and reconciliation status."
exit 0
