> **ARCHIVED — historical reference, not canon.** Imported 2026-11-15 from the 2026-07-27 IntegrateWise Canonical Update Pack (claude.ai Project `Core docs/Archive.zip`). Original SHA-256 prefix `8edeb32962e81553`; the text below is byte-identical to the original. Authority: superseded per record S-01 in [`DECISION-AND-SUPERSESSION-REGISTER.md`](../../DECISION-AND-SUPERSESSION-REGISTER.md); current owners are listed in [`DOCUMENTATION-UPDATE-REGISTER.md`](../../DOCUMENTATION-UPDATE-REGISTER.md).

# Triage Documentation Reconciliation — IntegrateWise / SpineWorkspace

**Status:** CANONICAL RECONCILIATION TARGET
**Date:** 2026-08-24

## Canonical doctrine

**Triage classifies. Governance decides. The Pipeline promotes. Spine owns organizational memory. Twin consumes the governed result.**

## Existing sources reviewed

| Source | Current role | Status under v3.1 |
|---|---|---|
| `services/iw-agent-runtime/src/agents/triage-agent.ts` | Runtime intake/classification | Retain; align output with candidate/staging semantics |
| `services/intelligence/src/agents/specialized/triage.ts` | Cognitive triage | Retain; remove `AUTO_APPROVE` as an authority outcome |
| `services/intelligence/src/workflows/triage-workflow.ts` | Durable triage workflow | Refactor; remove direct auto-promotion and direct multi-store canonical writes |
| `services/knowledge/src/triage-bot.ts` | AI extraction + Slack review | Retain as extraction adapter; all outputs remain pending candidates |
| `apps/web/public/docs/ip/tech/FLOW_C_AI_MEMORY_AND_TRIAGE.md` | Flow C doctrine | Update to operational sandbox → triage → staging → governance → promotion |
| `apps/web/public/docs/ip/tech/TRIAGE_BOT_SPEC.md` | Older institutional-memory doctrine | Retain only as historical source; supersede its direct-writer/auto-approve semantics |
| `sql-migrations/058_triage_approval_status.sql` | Approval state | Retain; it already matches the required review state model |
| `apps/web/public/docs/domains/platform/sql/memory/memory_triage.sql` | Memory triage schema | Reconcile against the canonical staging contract |

## Deprecated terminology

`Book of Projects` is legacy terminology. The canonical term is **Organizational Memory**.

`Triage Bot is the sole writer` is deprecated and replaced with:

> Triage is the cognitive intake/staging boundary; the governed promotion path is the sole publisher of canonical Organizational Memory.

`AUTO_APPROVE` is deprecated for organizational-memory promotion.

## Canonical data flow

```text
Source / User / Twin / Agent
        ↓
Operational Sandbox / Flow C Intake
        ↓
Triage
        ↓
Candidate + Evidence + Classification + Provenance
        ↓
Staging
        ↓
Governance / Human Review
   ┌────┼───────────┐
 reject defer      approve
   │      │           │
   ▼      ▼           ▼
terminal pending    Pipeline Promotion
                       ↓
                Organizational Memory
                       ↓
               Index / Projection
                       ↓
                   Twin / User
```

## Canonical write authority

Only the governed promotion path may publish organizational memory. Triage may write its own operational/staging state but cannot write canonical truth.

## Acceptance tests

1. AI-generated candidate is visible in staging.
2. Candidate is not visible to governed Organizational Memory queries while pending.
3. Reject leaves no published memory.
4. Defer leaves no published memory and can return to review.
5. Approve records approver identity/time and triggers exactly one promotion.
6. Promotion creates provenance/lineage and an outbox event.
7. Search/index receives only published memory.
8. Twin reads published memory through bounded context projection, not raw canonical storage.
9. Canonical direct writes from Triage are impossible through runtime credentials/bindings.
10. Reconciliation confirms the published record is retrievable after promotion.


---

# 8. Workbench / Bridge reconciliation

The canonical Workbench and Bridge model must obey the same authority boundary.

## Human Workbench

The Human Workbench can expose:

- candidate memory;
- evidence;
- provenance;
- lifecycle state;
- approval/rejection/defer/repair;
- published Organizational Memory.

It must clearly distinguish:

```text
Operational Candidate
≠
Published Organizational Memory
```

## Twin Workbench

The Twin Workbench consumes published memory through the bounded AI context contract.

It can produce evidence/candidates but cannot publish Organizational Memory.

## Communications Bridge

Communications over Slack, email, chat, meetings and agent communication are evidence-bearing ingress/egress paths.

```text
Bridge
 ↓
Work / Context Reference
 ↓
Triage / Context Assembly
 ↓
Governance
 ↓
Promotion / Execution as applicable
```

The Bridge cannot become an authority bypass.

## Execution return path

All relevant source-system changes return through:

```text
Source System
 ↓
Re-ingestion
 ↓
Normalization
 ↓
Reconciliation
 ↓
Updated Spine Context
```

Only after reconciliation can derived interpretations become candidates for organizational memory.

# 9. Acceptance extensions

11. Human Workbench distinguishes staging from published memory.
12. Twin Workbench cannot read/write canonical memory directly.
13. Slack/email/chat approvals become authenticated approval events.
14. Communication evidence retains source provenance.
15. Source-system outcomes are re-ingested before memory promotion.
16. Reconciled outcomes can produce governed memory candidates.
17. Published memory is visible to bounded user/Twin projections.
