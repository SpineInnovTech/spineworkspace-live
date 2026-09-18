---
name: repo-conformance
description: "Verify a change conforms to canonical contracts before implementation"
---


# Repo Conformance

Before writing code that touches product behavior, schemas, projections,
connectors, memory, governance, or execution, verify conformance to canon.

## Steps

1. Read `AGENTS.md` required-reading order; conflicts resolve by the
   source-of-truth order (Founder Canon > canonical docs + ADRs > canon pack
   > repo docs > implementation > generated reports).
2. Confirm tenant scoping (R20) on every query — no unscoped data access.
3. Check the fixed-sidebar contract: only the Work projection changes;
   sidebar grammar never changes by domain.
4. Verify no new public MCP surface — `mcp.spineworkspace.com/mcp` is the
   only agent-facing trust boundary.
5. Express any new action as a semantic capability in
   `config/capabilities/capability-registry.json` — never provider-named.
6. Record gaps in `docs/canonical/` gap register rather than silently
   reinterpreting contracts.

Capabilities: `capability.discover`, `context.business.read`, `evidence.get`.
