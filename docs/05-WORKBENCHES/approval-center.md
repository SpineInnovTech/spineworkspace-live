# Approval Center (L7)

The Approval Center is the canonical governance surface for external customers. Every proposed action must pass through L7 before dispatch.

## Purpose

No action reaches a customer's tool without human-governed approval. The Approval Center surfaces proposals, collects decisions, and dispatches governed handoff packages.

## Architecture

```
Twin proposes
    ↓
Approval Center (L7)
    ↓
  ┌─────────────┐
  │ Pending     │ ← PROPOSED state
  │ Queue       │
  └─────┬───────┘
        ↓
  ┌─────────────┐
  │ Proposal    │ ← Evidence, policy basis, confidence
  │ Detail      │
  └─────┬───────┘
        ↓
  ┌─────────────┐
  │ Approve or  │ ← HITL decision point
  │ Reject      │
  └─────┬───────┘
        ↓
  ┌─────────────┐
  │ Dispatch    │ ← Adapter selection + serialize
  └─────┬───────┘
        ↓
  Handoff Package → Customer
```

## Components

| Component | File | Purpose |
|-----------|------|---------|
| ApprovalCenter | `apps/web/src/components/l7/ApprovalCenter.tsx` | Main shell with 5 tabs |
| PendingQueue | `PendingQueue.tsx` | Filtered list with confidence indicators |
| ProposalDetail | `ProposalDetail.tsx` | Evidence refs, policy, approve/reject |
| ApproveDispatch | `ApproveDispatch.tsx` | Adapter selection + dispatch |
| AuditTrail | `AuditTrail.tsx` | State transition timeline |
| GovernanceStamp | `GovernanceStamp.tsx` | Decision metadata widget |

## Tabs

- **Pending** — PROPOSED packages awaiting decision
- **Approved** — APPROVED, dispatched
- **Awaiting Outcome** — Dispatched, waiting for customer callback
- **Completed** — Outcome received, memory promoted
- **Failed / Cancelled** — Timed out, rejected, or failed

## Reject Path

Rejection requires a mandatory reason (free text). Transition: PROPOSED → CANCELLED with reason in audit log.

## Tenant Isolation

Enforced server-side: all queries use `WHERE tenant_id = ?` from JWT-resolved context. The UI cannot see or modify packages from other tenants.

## Data Source

All data flows through the CF Gateway:
- `GET /api/v1/handoff/list?state=PROPOSED&tenant_id=...`
- `GET /api/v1/handoff/:id/state`

No direct D1 access from frontend.
