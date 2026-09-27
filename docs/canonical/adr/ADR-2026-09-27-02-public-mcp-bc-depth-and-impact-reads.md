# ADR-2026-09-27-02 — Public MCP Surface: Business-Context Depth + Change-Analysis Reads (29 Tools)

**Status:** Ratified (founder-directed extension of ADR-2026-09-27-01)

## Context

ADR-2026-09-27-01 ratified the public surface at 24 by adding five projection
readers. Founder review identified two remaining semantic gaps in the public
Spine surface:

1. **Business-context depth.** The surface could read individual BC classes
   (goals, KPIs, signals, work, evidence) but not the business context itself —
   its continuity (original context → what changed → what matters most), or the
   full attribute/property detail of an entity.
2. **Change analysis.** Twin actions cover "what to do" but no read answers
   "what did a change actually *do*" — the key effect, affected entities/KPIs/
   work, direction (positive | negative | neutral), and magnitude.

## Decision

Five granular public reads are ratified:

| Tool                     | Semantics                                                                                          |
| ------------------------ | -------------------------------------------------------------------------------------------------- |
| `get_business_context`   | The BC bundle — org profile, goals, KPIs, priorities, departments, products, active work, signals. |
| `get_context_continuity` | The triad — original context snapshot → materialized changes since → ranked "matters most".        |
| `get_entity_detail`      | Full attribute/property map for a canonical entity + link/relationship edges + provenance.         |
| `get_change_impact`      | Per-change governed assessment — affected entities, direction, magnitude, evidence_refs.           |
| `get_impact_summary`     | Ranked impact analysis across the active window.                                                    |

R9's expected list is updated to 29.

**Honesty invariant (binding):** analysis fields are read from recorded
assessments only. A change with no recorded direction returns
`direction: "unassessed"` and `assessed: false` — the tools surface governed
analysis; they do not invent interpretation at call time.

## Consequences

- Public surface = 29; any further addition requires an ADR.
- `direction`/`magnitude` become first-class recorded fields — producers of
  change analysis (Twin/intelligence) should materialize them so the reads are
  populated rather than unassessed.
- Internal families (`kb.`, `memory.`, `spine.entity.`, `connector.`) remain
  barred from the public block.
