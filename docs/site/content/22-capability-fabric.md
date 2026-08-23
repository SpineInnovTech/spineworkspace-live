# Capability Fabric: What May Be Done vs Whether It May Be Done

## Overview

The Capability Fabric is the contract layer that sits between what a user *could* do (capability) and what they *are allowed* to do (governance). It sits at layers 10-11 of the 18-layer chain.

## Capability vs Governance

| Concept | Question | Responsible Layer |
|---|---|---|
| **Capability** | "What may be done?" | Layer 10 — Capability Resolution |
| **Governance** | "Whether it may be done?" | Layer 11 — The hard gate |

## Capability Fabric Structure

### 1. Capability Registry

Each capability is registered with:

| Field | Description |
|---|---|
| `name` | Human-readable capability name (e.g., "create_campaign", "send_email", "view_analytics") |
| `description` | What the capability does |
| `input_schema` | JSON Schema for required inputs |
| `output_schema` | JSON Schema for produced outputs |
| `associated_provider` | Which connector/provider implements this |
| ` governance_rule` | Which governance policy applies |
| `approval_required` | Boolean — does this need human approval? |
| `tenant_scoped` | Whether capability is tenant-bound |

### 2. Capability Resolution

When a user intends an action, the capability resolver:

1. Maps the user's intent to a capability name
2. Checks: is this capability registered?
3. Checks: is the user/entity entitled to this capability?
4. Checks: does the associated provider exist and are credentials valid?
5. Returns: capability reference (not the provider credentials themselves)

### 3. Governance Gate

After capability resolution, the governance evaluation:

| Governance State | Action |
|---|---|
| **allowed** | Hermes executes directly; no approval needed |
| **approval_required** | Hermes holds the action; human must approve via console or Twin proposal |
| **blocked** | Execution prevented; policy violation or risk threshold exceeded; reason shown |

### 4. Capability → Provider Flow

```text
User Intent
    │
    ▼
Capability Resolution (Layer 10)
    │
    ├─→ Capability registered? YES → continue
    │     │
    │     └─→ User entitled? YES → continue
    │           │
    │           └─→ Provider credentials valid? YES → governance gate
    │                 │
    │                 └─→ Governance: allowed/approval_required/blocked
    │                       │
    │                       └─→ Hermes Execution (Layer 12)
    │                             │
    │                             └─→ Provider API Call (Layer 13)
    │                                   │
    │                                   └─→ Reconciliation (Layer 14)
    │                                       │
    │                                       └─→ Promotion → Spine (Layers 15-18)
    │
    └─→ NO or NOT entitled → Error: capability not available
```

## Key Capabilities (examples)

| Capability | Governance | Approval Needed |
|---|---|---|
| `view_dashboard` | allowed | No |
| `create_campaign` | approval_required | Yes (marketing lead) |
| `send_email` | approval_required | Yes (for external recipients) |
| `view_analytics` | allowed | No |
| `export_data` | blocked | N/A (PII export restricted) |
| `modify_tenant_config` | approval_required | Yes (tenant admin) |
| `create_workspace` | approval_required | Yes (workspace owner) |

## Entitlement Check

Before capability resolution completes, the system checks:

- **Entitlements**: What has the user/tenant paid for / licensed?
- **Policy**: What does the governance policy say about this capability?
- **Risk Threshold**: Does this action exceed the tenant's risk boundary?
- **Data Residency**: Does this violate data residency requirements?

If any check fails, the governance state becomes `blocked` with a specific reason.

## Key Files

- `packages/capability/` — Capability registry and resolution
- `packages/capability/src/customer-zero.test.ts` — 6-test vertical slice suite
- `packages/govern/` — Governance policy (`allowed | approval_required | blocked`)
- `services/hermes/wrangler.toml` — Hermes execution engine config
- `scripts/release/validate-platform-deployment.sh` — Validates deployment against capability governance
- `canonical_runtime_chain.yaml` — Shows capability at layer 10, governance at layer 11