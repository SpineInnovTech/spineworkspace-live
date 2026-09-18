---
name: capability-proof
description: "Prove a capability end-to-end through the governed execution chain"
---


# Capability Proof

Proving a capability means demonstrating the full governed chain, not just
that a tool exists.

## Chain to demonstrate

```text
CapabilityIntent → capability-registry.json → candidate_routes
→ tenant Binding (lifecycle + credential ref + scopes + health)
→ resolveCapability() → Govern (approval for writes/high-risk)
→ Execute → Evidence (receipt, correlation, observed effect) → Reconcile
```

## Steps

1. `GET /v1/capabilities/discover?q=<intent>` — semantic discovery returns
   candidates and default policy (no binding, no authorization).
2. Confirm a tenant binding exists with eligible lifecycle and scopes.
3. For write/risk-class capabilities, verify `requires_approval: true` and
   the governance decision is recorded before execution.
4. Execute inside the trust boundary — credentials resolve server-side,
   never returned to the caller.
5. Collect evidence: governance_decision, execution_receipt,
   observed_effect, reconciliation_record.
6. Reconcile: Spine write + Workbench projection refresh.

## Known gap

`/v1/capability/prepare` live resolution for `crm.account.update` is the
standing acceptance path — prove it before claiming the loop is complete.

Capabilities: `capability.discover`, `action.prepare`, `action.execute`,
`evidence.get`.
