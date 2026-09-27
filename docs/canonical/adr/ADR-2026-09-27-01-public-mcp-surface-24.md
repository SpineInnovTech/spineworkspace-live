# ADR-2026-09-27-01 — Public MCP Surface Ratified at 24 Semantic Tools

**Status:** Ratified (documents the shipped surface; supersedes the frozen 19-tool
inventory of ADR-era PHASE-1-RUNTIME-INVENTORY-EVIDENCE-2026-09-11 §9)

## Context

`PHASE-1-RUNTIME-INVENTORY` observed an exact 19-tool public business-semantic
catalog on `services/mcp-connector/src/continuity-bridge.ts` and boundary rule R9
froze that count mechanically.

The Work Spine surface has since shipped five public projection readers — all
fully wired to real handlers, all in the governed public tool list:

| Tool          | Reads                                    |
| ------------- | ---------------------------------------- |
| `get_work`    | work projections                         |
| `get_evidence`| execution evidence                       |
| `get_goals`   | goal/business-context projections        |
| `get_kpis`    | KPI projections                          |
| `get_signals` | signal projections                       |

These classes are not additive drift — Founder Canon declares *Business Context
and KPIs are the core of the Spine*, and `ADR-2026-09-24-01` places business
context at the center of the projection model. A public semantic surface that
cannot read Work, KPIs, Goals, Signals, and Evidence fails the product contract.

## Decision

The public Continuity Bridge surface is ratified at **24 semantic tools** — the
frozen 19 plus the five projection readers above. R9's expected list is updated
to match.

The invariant R9 protects is unchanged: **the public surface is exactly the
ratified catalog** — no more, no less, and no internal tool family (`kb.`,
`memory.`, `spine.entity.`, `connector.`) may leak into it. Any future change to
the public surface requires a new ADR updating this ratified set — drift remains
mechanically forbidden.

## Consequences

- `get_work`/`get_evidence`/`get_goals`/`get_kpis`/`get_signals` are
  canon-approved public reads.
- R9 enforces 24, not 19; any future tool added without an ADR still fails.
- INTERNAL_PROVIDER_CAPABILITY_TOOL_DEFINITIONS remain internal and must not
  appear in the public block.
