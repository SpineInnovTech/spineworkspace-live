# Governance & Approval: The Hard Gate

## Overview

Governance is the **hard gate** between capability resolution and Hermes execution (layers 11-12 of the 18-layer chain). It is the single most important boundary in the Spine Workspace — nothing executes without passing through it.

## Governance States

Three mutually exclusive states govern every possible action:

| State | Code | Meaning | Hermes Action |
|---|---|---|---|
| **allowed** | `G:allowed` | The action is permitted, no further approval needed | Hermes executes directly; `RuntimeResult<T>` produced |
| **approval_required** | `G:approval_required` | A human must review and approve before execution | Hermes holds the action; Twin proposal presented to human |
| **blocked** | `G:blocked` | The action violates policy, risk threshold, or compliance boundary | Execution prevented; error reason shown to user |

## Governance Evaluation

When a governed action is requested, the governance engine evaluates **all** of the following:

### 1. Policy Compliance

- Does the action violate any explicit policy rule?
- Are there conflicting policies that need resolution?
- Policy engine referenced in `packages/govern/`

### 2. Risk Threshold

- Does the action exceed the tenant's risk boundary?
- Risk scores are computed and compared against configured thresholds
- Configurable per-tenant (see `packages/govern/policy.yaml`)

### 3. Tenant Isolation

- Does the action respect tenant boundaries?
- Cross-tenant operations are blocked unless explicitly permitted
- D1 per-tenant Spine isolation enforced (§29)

### 4. Credential Scope

- Does the action require credentials beyond the user's scope?
- Server-only packages conventional boundary (§24 Rule #1)
- No AI direct DB access (never trust, always derive)

### 5. Approval Chain

- Who needs to approve? (role-based: manager, owner, admin, etc.)
- What is the approval workflow? (Twin proposal → human review → Hermes execution or rejection)
- Timeout handling: what happens if approval isn't responded to within the window?
- Escalation path: who gets notified if the approver is unavailable?

## Governance Decision Flow

```text
User Intent → Capability Resolution → Governance Evaluation
                                              │
                                              ├─► ALL checks pass?
                                              │   │
                                              │   ├─► Governance: allowed
                                              │   │    │
                                              │    │    └─► Hermes executes directly
                                              │   │
                                              │   └─► ANY check fails?
                                              │        │
                                              │        └─► Governance: blocked
                                              │             │
                                              │             └─► Error reason shown
                                              │
                                              └─► Some checks need human review?
                                                   │
                                                   ├─► Governance: approval_required
                                                        │
                                                        ├─► Twin proposes to human
                                                        │    │
                                                        │    └─► Human approves/rejects
                                                        │         │
                                                        │         ├─► Approved → Hermes executes
                                                        │         │
                                                        │         └─► Rejected → Hermes blocks; reason shown
                                                        │
                                                        └─► Timeout → Governance: blocked (expired)
```

## Approval Workflow

### When `approval_required`:

1. **Twin proposes** — The Twin drafts a proposal with:
   - Action description
   - Reasoning (cites evidence from Active Context Bundle)
   - Expected outcomes
   - Risk assessment
   - Source provenance

2. **Human reviews** — Via workspace UI or console:
   - Sees the proposal with all details
   - Can accept or reject
   - Can add conditions or modifications
   - Has a time window to respond

3. **Outcome**:
   - **Approved**: Governance state changes to `allowed`; Hermes executes the action
   - **Rejected**: Governance state remains `blocked`; error shown to user with reason
   - **Timeout**: Governance state changes to `blocked` (expired); user notified

### When `allowed`:

1. Governance evaluation completes without needing human input
2. Hermes receives the action and executes directly
3. `RuntimeResult<T>` produced with SourceProvenance encoded
4. Reconciliation flows; projection refreshes

### When `blocked`:

1. At least one governance check failed
2. Specific reason shown to user (policy violation, risk exceeded, isolation breach, etc.)
3. No proposal presented to human (blocked means blocked — no override)
4. User can: modify the request, seek admin assistance, or understand why blocked

## Governance Policy Configuration

Governance policies are configured in `packages/govern/policy.yaml` and can override:

| Policy Aspect | Configurable |
|---|---|
| Risk thresholds | Per-tenant, per-capability |
| Approval chains | By role, by capability, by tenant |
| Blocked reasons | Specific error messages per violation type |
| Allowed defaults | Per-capability baseline |
| Override conditions | Emergency escalation, time-limited exceptions |

## Key Files

- `packages/govern/` — Governance policy (`allowed | approval_required | blocked`)
- `packages/govern/policy.yaml` — Policy configuration
- `packages/govern/src/` — Governance engine implementation
- `stop-ship-rules.yaml` — 24 stop-ship rules (governance is rule #2, #4, #14, #16)
- `canonical_runtime_chain.yaml` — Governance at layer 11
- `flow_contracts.yaml` — Cognitive Proposal and Approval flow
- `scripts/release/validate-platform-deployment.sh` — Validates governance configuration
- `services/hermes/wrangler.toml` — Hermes execution with governance integration
- `R-01 through R-30 gap register` — Governance completeness gaps
- `G-12 through G-30 gap register` — Documentation gaps (includes mkdocs site)