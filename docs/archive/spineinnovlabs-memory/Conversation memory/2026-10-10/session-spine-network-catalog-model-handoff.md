# Handoff — Spine Network MCP catalog model (33)

**Branch:** `cursor/unified-ascii-architecture-workover-8287`  
**Artifact:** `docs/canonical/33-SPINE-NETWORK-MCP-CATALOG-MODEL.md`

## Decision captured

- Catalog derived from **business graph** (who/what/where/why/how/when), not service ops inventory.
- **Five graphs**, one governed MCP façade; Continuity Bridge remains separate interface.
- **69 capability families** = planning rows; **29 tools** remain enforced gate until ADR ratification per family.
- **114-tool** target retired.

## Next

1. Build ratification matrix (family → existing tool / extension / internal / dynamic).
2. Align `mcp-global.json` descriptions with five-graph vocabulary (no tool explosion).
3. Implement highest E2E families first: authority reads (tenant-safe), `get_my_work_queue`, approvals, `get_goal_kpi_work_chain` with real persisted edges.

Proof: docs-only commit on branch.
