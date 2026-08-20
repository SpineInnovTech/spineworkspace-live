# Frontend ↔ Backend Implementation Guide

**Status:** Build guide — does not claim all listed routes are fully wired  
**Primary contract:** [Frontend ↔ Backend Mapping](../architecture/FRONTEND_BACKEND_MAPPING.md)

## The implementation rule

Build a Workbench surface as a projection consumer plus a governed-command issuer. Do not build a page as an independent business application with its own truth, role logic, or provider execution path.

## Per-surface checklist

Before merging a Workbench route or component, complete this table in the implementation PR:

| Check | Required answer |
| --- | --- |
| Surface | Route, component, user task, and entity scope. |
| Projection | Projection ID, schema version, `freshUntil`, sequence, trace ID, and entity relationship boundary. |
| Authority | Which trusted service derives actor, tenant, membership, policy, capability, and connection binding? |
| Read state | Loading, empty, degraded, stale, unauthorized, and rehydrate states. |
| Command | `WorkbenchCommand` type, target, idempotency key, expected version, and audit trace. |
| Governance | Capability, policy class, human approval requirement, and denial state. |
| Completion | Receipt/outcome and reconciliation event required before the surface calls the action complete. |
| Evidence | Unit/integration/e2e proof and explicit unverified dependencies. |

## UI composition rules

1. Keep one authenticated Workbench shell. Use contextual/nested navigation instead of a new shell for every role or department.
2. Render navigation as the Gateway-provided projection. Client-side route guards may improve UX but do not substitute for server authorization.
3. Use `@integratewise/projection-contracts` for discovery, events, and commands.
4. Treat local storage, mock data, SWR cache, and drafts as bounded UI state—not the Spine.
5. Show provenance/freshness on material AI or memory-backed claims.
6. Keep Twin context-local and quiet by default. Do not add it as a permanent generic-chat destination.
7. Use explicit approval language: “Prepared,” “Awaiting approval,” “Approved for execution,” “Provider receipt recorded,” and “Reconciled.”

## Recommended page states

| State | User-visible behavior |
| --- | --- |
| Loading | Skeleton that preserves the Workbench layout. |
| Fresh | Projection version/freshness available to diagnostics, not intrusive UI. |
| Degraded | Explain unavailable source/projection and show retry; retain last-known data only when labelled stale. |
| Stale gap | Suspend incremental updates and request rehydration. |
| No permission | Do not reveal entity details; direct the user to the appropriate access path. |
| Pending approval | Show plan, scope, provider, policy explanation, reversible/irreversible consequences, and approver. |
| Executing | Show command/trace ID; do not claim completion yet. |
| Reconciled | Show receipt/outcome and updated projection timestamp. |

## Twin UX contract

| Interaction | Must send | Must render | Must not do |
| --- | --- | --- | --- |
| Ask Twin | Active context, entity/subject reference, actor scope, trace. | Grounded response, cited sources/evidence, confidence/freshness where material. | Unbounded organization-history query. |
| Assign Twin | Explicit task, context, intended outcome. | Proposal/prepared-work ID and review status. | Execute an external provider action. |
| Check Twin | Prepared work/proposal ID. | Proposed changes and audit-visible state. | Promote a proposal as canonical fact without approval. |
| Approve action | Explicit plan ID and user decision. | Approval/audit status, then provider receipt/reconciliation state. | Equate approval with provider completion. |

## Test minimums

- Unit test: component honors `enabled`/disabled capabilities and never enables an action merely because it is rendered.
- Unit test: stale/invalidation/sequence handling triggers rehydrate.
- Integration test: a command is idempotent and rejects mismatched tenant/user scope.
- Integration test: policy denial leaks no entity or provider detail.
- E2E test: approval produces an auditable transition; only receipt/reconciliation produces completed status.
- Security test: no provider credential, long-lived service token, or arbitrary tenant override is exposed to the browser.

## Explicit non-goals

- This guide does not authorize a new top-level app, browser-to-provider path, public MCP tool, or independent database.
- It does not resolve the canonical D1/Neon storage decision.
- It does not convert mock/admin data into runtime proof.
