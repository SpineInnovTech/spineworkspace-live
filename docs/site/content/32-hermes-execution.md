# Hermes & Execution: The Execution Engine

## Overview

**Hermes** is the execution engine at layer 12 of the 18-layer chain. It takes governed commands (after passing through the governance gate at layer 11) and executes them against providers, producing `RuntimeResult<T>` with SourceProvenance encoded on all derived results.

Hermes embodies the two-gate execution model:
- **Pre-authorized `allowed`**: Hermes executes directly, no human approval needed
- **Human `approval_required`**: Hermes holds the action until the Twin presents a proposal to a human for approval/rejection

## Hermes Architecture

### 1. RuntimeResult<T>

Every Hermes execution produces a `RuntimeResult<T>` where:

| Field | Description |
|---|---|
| `value` | The successful result type T (if execution succeeded) |
| `error` | Error type and message (if execution failed) |
| `status` | Numeric status code (0 = success, >0 = failure class) |
| `sourceProvenance` | **Required** — encodes source provenance on all derived results |
| `governanceState` | The governance state that enabled this execution (`allowed`/`approval_required`/`blocked`) |
| `executionTrace` | Optional — trace ID through Hermes → provider → reconciliation |

### 2. Two-Gate Execution Flow

```text
Governed Command
    │
    ▼
Governance Gate (layer 11)
    │
    ├─► allowed?
    │   │
    │   ├─► YES → Hermes executes directly
    │   │    │
    │   │    └─► RuntimeResult<T> with sourceProvenance
    │   │
    │   └─► NO (approval_required or blocked)
    │
    └─► approval_required?
        │
        ├─► YES → Twin proposes to human
        │     │
        │     └─► Human approves/rejects
        │          │
        │          ├─► Approved → Hermes executes → RuntimeResult<T>
        │          │
        │          └─► Rejected → Hermes blocks; error with reason
        │
        └─► blocked (or timeout)
              │
              └─► Hermes blocks; error reason shown to user
```

### 3. Hermes → Provider Flow

```text
Hermes Execution
    │
    ▼
Provider API Call (layer 13)
    │
    ├─► Success → Reconciliation (layer 14)
    │     │
    │     └─► Outcome promoted to Spine (layer 15) → Projection refresh (layer 16)
    │
    └─► Failure → Error handling → Reconciliation → Promotion → Projection refresh
```

### 4. SourceProvenance

**Required** on all Hermes `RuntimeResult<T>`. Encodes:

- **Original source**: Which capability was invoked, which provider, which command
- **Transformation chain**: Every step from intent → capability → governance → Hermes → provider
- **Governance state**: Was this `allowed`, `approval_required`, or `blocked`
- **Tenant scope**: Which tenant does this result apply to
- **Timestamps**: When the execution occurred
- **Correlation IDs**: For tracking across the 18-layer chain

SourceProvenance is encoded in `packages/capability/src/runtime-result.ts` and is a stop-ship rule (#22).

### 5. Reconciliation

After Hermes executes against a provider:

1. **Provider state verified** — What did the external system actually do?
2. **Outcome compared** — What did we expect vs. what actually happened?
3. **Lessons promoted** — Memory update; evidence → Spine (layer 15)
4. **Projection refresh** — Workbench view recompiles (layer 16)
5. **Adaptive Spine continuity** — Durable continuity maintained (layer 18)

## Key Capabilities Handled by Hermes

| Capability | Governance | Example |
|---|---|---|
| `create_campaign` | approval_required | Marketing creates a new campaign; human reviews budget/targeting |
| `send_email` | approval_required | Email with external recipients; human reviews content/recipients |
| `view_dashboard` | allowed | Reading dashboards; no approval needed for read-only |
| `view_analytics` | allowed | Analytic reports; internal data only |
| `export_data` | blocked | PII export restricted by policy |
| `modify_tenant_config` | approval_required | Tenant admin changes; human approves scope |
| `create_workspace` | approval_required | Workspace creation; human approves structure |

## Hermes Configuration

### `services/hermes/wrangler.toml`

The Hermes service configuration includes:

- `name = "integratewise-hermes"` or `"integratewise-hermes-prod"` / `"integratewise-hermes-test"`
- Cloudflare D1 bindings (operational Spine per-tenant)
- KV bindings (RATE_LIMIT, OUTCOMES_QUEUE)
- Service secrets: `SERVICE_SECRET`, `APPROVAL_SIGNING_SECRET` (from Cloudflare Secrets Store)
- Execution engine configuration (RuntimeResult<T> production)
- Governance integration points
- Rate limiting configuration

### Test Profiles

| Profile | Status | Notes |
|---|---|---|
| **hermes-test** | Deployed | `https://integratewise-hermes-test.connect-a1b.workers.dev` — degraded; missing `SERVICE_SECRET`+`APPROVAL_SIGNING_SECRET` expected for test env |
| **hermes-prod** | Config complete, dry-run validated | `services/hermes/wrangler.toml:146-224` has all prod bindings; blocked by P0-1 (token scope) |
| **Hermes test deployed** | ✅ | Degraded — missing secrets expected for test environment |

## Key Files

- `services/hermes/` — Hermes execution engine
- `services/hermes/wrangler.toml` — Hermes service config (prod profile: lines 146-224)
- `packages/capability/src/runtime-result.ts` — RuntimeResult<T> + SourceProvenance
- `packages/govern/` — Governance policy integration with Hermes
- `canonical_runtime_chain.yaml` — Hermes at layer 12
- `flow_contracts.yaml` — Work flow and Approval flow
- `scripts/release/validate-platform-deployment.sh` — Validates Hermes deployment
- `services/govern/wrangler.toml` — Governance service config (TOML syntax fixed this session)
- `R-01 through R-30 gap register` — Hermes/reconciliation gaps