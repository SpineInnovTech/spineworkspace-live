# 31 — Renewal-Risk Capability Set

**Status:** Proposed — pending conformance. Flips to Frozen when the
registry is merged, the validator is green, all enabled candidate routes
bind to a registered ToolCapability, and one CRM read + one support read
+ `crm.task.create` + `crm.task.read` read-back are proven live.
**Date:** 28 September 2026
**Authority:** Implements ADR-2026-09-28-02 (first release vertical) on top of
`30-SPINE-FABRIC-STATE-MODEL.md`. All ids resolve in
`config/capabilities/capability-registry.json` — the provider-neutral semantic
capability authority.

## The set

Each stage of the locked renewal-risk loop names the semantic capabilities
that compose it. Capabilities never name a provider; `candidate_routes` bind
to host-reported MCP pools or managed connectors at resolution time.

| Loop stage | Capability ids | Plane | Status |
|---|---|---|---|
| Host entry + same Work | One Access binding + `host-estate-report/1` (G-19) — not a capability | Runtime binding | Live |
| CRM evidence (Flow A) | `crm.account.read`, `crm.opportunity.read`, `crm.deal.read` | Storage (external read) | Registry |
| Support evidence (Flow A) | `support.ticket.read` | Storage (external read) | **Added 2026-09-28** |
| Communication reason (Flow B) | `email.thread.read`, `email.search`, `chat.message.read` | Storage (external read) | Registry |
| Context assembly + provenance | `context.business.read`, `evidence.get` | Canonical (read) | Registry |
| Twin proposal in Work | `action.prepare` | Orchestration | Registry |
| Governed write — follow-up task | `crm.task.create` | Compute (governed write) | **Added 2026-09-28** |
| Read-back + reconcile | `crm.task.read`, `evidence.get` | Storage (external read) | **Added 2026-09-28** |
| Memory promotion | Internal Promotion Queue — not an external capability | Canonical (write path) | Pipeline |

## Invariant mapping (canonical 30 §5)

- **No compute surface writes Canonical Spine** — every capability resolves
  to an external/bound surface; Spine writes happen only via Promotion
  Queue → Pipeline → Neon.
- **Correlation fields** — `trace_id`, `correlation_id`, `causation_id`,
  `work_id` attach at `action.prepare` and propagate through execution,
  evidence, and reconciliation.
- **Outcomes as candidates** — execution results enter as evidence /
  Versioned Memory Candidates; `crm.task.read` provides the read-back used
  by reconciliation.
- **Organisation-scope promotion is gated** — the Twin's working summary
  stays in AI Continuity Memory; promotion is a governance act, not a
  capability outcome.
- **Spine Runtime is the sole binding plane** — `candidate_routes` are
  resolved and frozen before governance; execution never re-picks a provider.

## Governance posture

- Reads: `requires_approval: false`, `evidence_requirements:
  [source_provenance]`.
- `crm.task.create`: `effect_class: write`, `risk_class: medium`,
  `requires_approval: true` — a human approves the exact action (ADR-2026-09-28-02
  step 4). Evidence requirements: `governance_decision`, `execution_receipt`,
  `observed_effect`, `reconciliation_record`.

## Validation

`pnpm validate:capabilities` enforces the v2 schema contract and an
acceptance query — intent "customer renewal" must discover the CRM evidence
set — plus a `RENEWAL_VERTICAL` check that every id above exists in the
registry. The validator was upgraded to the v2 registry schema
(`semantic_capabilities`, `default_policy`, `candidate_routes`) as part of
this change.

## Explicitly out of scope

- Vendor choice for the CRM / support pair — bound at resolution time per
  tenant eligibility, not frozen in canon.
- The Browser surface (canonical 30 §6) — bound later when the vertical
  needs interactive browser work.
- Promotion internals — governed by `services/pipeline`, not by capability
  resolution.
