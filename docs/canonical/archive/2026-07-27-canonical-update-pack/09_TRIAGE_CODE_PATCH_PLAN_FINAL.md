> **ARCHIVED — historical reference, not canon.** Imported 2026-11-15 from the 2026-07-27 IntegrateWise Canonical Update Pack (claude.ai Project `Core docs/Archive.zip`). Original SHA-256 prefix `4816efa6c0e089cf`; the text below is byte-identical to the original. Authority: superseded per record S-01 in [`DECISION-AND-SUPERSESSION-REGISTER.md`](../../DECISION-AND-SUPERSESSION-REGISTER.md); current owners are listed in [`DOCUMENTATION-UPDATE-REGISTER.md`](../../DOCUMENTATION-UPDATE-REGISTER.md).

# Triage Code Patch Plan — Final Alignment

**Status:** IMPLEMENTATION-SPECIFIC  
**Product:** SpineWorkspace  
**Company:** IntegrateWise  
**Purpose:** Implement the canonical Triage / Organizational Memory / Bridge contracts without changing product doctrine.

> This document is implementation-specific and does not override the canonical architecture.

## 1. Canonical authority

Triage:

- classifies;
- links;
- stages;
- recommends.

Triage does not:

- approve;
- publish Organizational Memory;
- grant authority;
- write canonical business truth.

Canonical rule:

> **Triage classifies. Governance decides. The Pipeline promotes. Spine owns organizational memory. Twin consumes the governed result.**

## 2. `services/intelligence/src/agents/specialized/triage.ts`

Use:

```ts
action: "STAGE_FOR_REVIEW" | "REJECT";
```

Never expose `AUTO_APPROVE` for Organizational Memory.

Recommended final-state mapping:

```ts
let finalStatus = "pending_approval";

if (evaluation.governance.action === "REJECT") {
  finalStatus = "rejected";
}
```

Return:

- candidate;
- reasoning;
- classification;
- evidence;
- provenance;
- confidence;
- governance recommendation.

Do not return authority.

## 3. `services/intelligence/src/workflows/triage-workflow.ts`

The durable workflow must:

1. execute Triage;
2. persist tenant-scoped candidate/staging state;
3. route `pending_approval` to review;
4. pause until a verified approval/rejection/defer/repair event;
5. invoke the governed promotion path after approval;
6. emit the promotion outbox event;
7. index the promoted Organizational Memory;
8. refresh/invalidate affected projections.

The workflow must not directly perform multi-store canonical promotion.

## 4. `services/iw-agent-runtime/src/agents/triage-agent.ts`

Required:

- derive tenant identity from authenticated runtime context;
- maintain tenant-scoped triage state;
- emit candidates/evidence only;
- never publish canonical Organizational Memory;
- use the shared promotion/review contract.

## 5. `services/knowledge/src/triage-bot.ts`

Keep extraction.

Change semantics to:

```text
Slack / Email / Chat
        ↓
Evidence
        ↓
Candidate
        ↓
pending
```

Slack is a review channel, not an authority bypass.

A reaction must become a verified approval event bound to:

- tenant;
- principal;
- triage item;
- candidate version;
- Work ID where applicable.

## 6. `services/knowledge/src/index.ts`

The human decision endpoint must require:

- authenticated principal;
- tenant authority;
- optimistic/version check;
- approver identity;
- approval timestamp;
- immutable decision audit;
- promotion event.

The endpoint is not itself the canonical writer.

## 7. Communications over the Bridge

Communication inputs must preserve:

```text
Tenant
Principal
Work ID
Source Channel
Context Reference
Correlation ID
Causation ID
Provenance
```

The Bridge routes communication into Work/Context/Triage; it does not bypass Governance.

## 8. Agent communication

ACP work handoffs should carry:

```text
Work ID
Task ID
Sender
Recipient
Capability
Context Reference
Authority Scope
Constraints
Expected Output
Evidence Requirements
Status
Result
Attribution
Correlation ID
Causation ID
```

ACP does not grant authority.

## 9. Reconciliation

After any consequential source-system action:

```text
Execution
 ↓
Source System
 ↓
Receipt
 ↓
Re-ingestion
 ↓
Reconciliation
 ↓
Updated Spine Context
```

An ambiguous result must be reconciled before retry.

## 10. Acceptance tests

1. AI candidate enters staging.
2. Pending candidate is absent from published Organizational Memory queries.
3. Reject produces no published memory.
4. Defer keeps the candidate pending.
5. Approve records identity/time/version.
6. Approval causes exactly one governed promotion.
7. Promotion creates provenance/lineage/outbox.
8. Published memory is retrievable after promotion.
9. Twin reads published memory through bounded context, not raw canonical storage.
10. Direct canonical writes are impossible from Triage credentials.
11. Slack/email approval cannot bypass the promotion path.
12. Source-system outcomes are reconciled before completion.
13. Communication evidence retains source provenance.
14. ACP cannot mutate canonical state directly.
