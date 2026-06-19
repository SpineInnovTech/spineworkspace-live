# Handoff Package Architecture

The Canonical Handoff Package is the vendor-neutral contract for approved proposals dispatched to customer execution environments. It is the boundary between IntegrateWise governance and customer-owned execution.

## Doctrine

Truth you own. AI you rent. Approval in between. Execution belongs to the customer.

IntegrateWise does NOT execute customer workflows. The Handoff Package is the governed payload handed to the customer's agent/system for execution on their infrastructure.

## Schema (Zod)

```typescript
HandoffPackageSchema = z.object({
  package_id: z.string().uuid(),
  proposal_id: z.string().uuid(),
  tenant_id: z.string(),
  tenant_class: z.enum(["customer_zero", "external"]),
  adapter_target: z.enum(["json", "mcp", "openclaw", "langgraph", "zapier", "n8n"]),
  action: z.object({
    kind: z.string(),
    target: z.string(),
    params: z.record(z.unknown()),
  }),
  evidence: z.array(EvidenceRefSchema),
  success_criteria: z.array(SuccessCriterionSchema),
  governance_stamp: GovernanceStampSchema,
  idempotency_key: z.string(),
  created_at: z.string().datetime(),
  expires_at: z.string().datetime(),
  state: z.enum([
    "PROPOSED", "APPROVED", "EXECUTING",
    "AWAITING_OUTCOME", "COMPLETED", "FAILED", "CANCELLED"
  ]),
});
```

## State Machine

```
PROPOSED → APPROVED → EXECUTING → AWAITING_OUTCOME → COMPLETED
    ↓         ↓          ↓              ↓
 CANCELLED  CANCELLED  CANCELLED/FAILED  FAILED
```

Only allowed transitions are enforced. Invalid transitions return HTTP 409.

## Lifecycle

1. Twin proposes action (PROPOSED)
2. User reviews in Approval Center (L7)
3. User approves + selects adapter (APPROVED)
4. System serializes and dispatches (EXECUTING → AWAITING_OUTCOME)
5. HandoffTimeoutDO schedules alarm (configurable, default 1h)
6. Customer agent executes on their infrastructure
7. Customer POSTs outcome to `/api/v1/handoff/outcome`
8. State transitions to COMPLETED or FAILED
9. Memory proposal emitted to org_memory (governance_state: staging)
10. Memory promotion engine scores and promotes

## Timeout Guard (HandoffTimeoutDO)

A per-package Cloudflare Durable Object:
- Schedules alarm on EXECUTING → AWAITING_OUTCOME transition
- Cancels alarm on outcome arrival
- On alarm fire (timeout): external tenants get hard FAILED with reason `outcome_timeout`; Customer Zero gets escalation notification

Timeout is independent of governance token expiry.

## S11 Bypass Guard

A single guard at the S8 → S11 entry (`services/intelligence/src/dispatch.ts`):
- `customer_zero` → enters S11 native execution
- All other tenants → routed to handoff layer
- Default for unknown/missing tenant_class: `external` (fail-safe deny)

## Adapters

v3.7 ships with JSON adapter only:
- `download` mode: browser downloads the package as JSON file
- `endpoint` mode: POSTs to customer-specified URL with idempotency key header

Future adapters: MCP, OpenClaw, LangGraph, Zapier, n8n.

## API Endpoints

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/api/v1/handoff/:id/state` | Current state + full history |
| POST | `/api/v1/handoff/:id/approve` | Transition to APPROVED |
| POST | `/api/v1/handoff/:id/reject` | Transition to CANCELLED (reason required) |
| POST | `/api/v1/handoff/outcome` | Receive execution outcome |
| GET | `/api/v1/handoff/list?state=...` | List packages by state |

## D1 Tables

- `handoff_packages` — canonical package storage with state CHECK constraint
- `handoff_state_log` — immutable transition log (actor, reason, timestamp)
- `outcome_events` — outcome records with idempotency key
- `tenant_config` — tenant_class + timeout configuration

## Location

- Schema: `packages/types/src/handoff.ts`
- Adapters: `packages/handoff-adapters/`
- State machine: `services/intelligence/src/handoff/state-machine.ts`
- Outcome API: `services/intelligence/src/handoff/outcome.ts`
- Timeout DO: `services/intelligence/src/handoff/timeout-do.ts`
- Dispatch guard: `services/intelligence/src/dispatch.ts`
- Migrations: `services/intelligence/migrations/0003_handoff_packages.sql`, `0004_outcome_events_tenant_config.sql`
