---
description: Show the governed continuity relevant to your active work — context, focus, decisions, commitments, and permitted memory (read-only).
argument-hint: [optional focus, e.g. "commitments" or "recent changes"]
---

# My Continuity

Read-only retrieval across the Continuity Bridge. The human never re-explains
already-known work context. Only permitted memory crosses this boundary — staging
and private reasoning never do.

## What to do

1. Start with `get_my_continuity` on the `iw-continuity-bridge` MCP server for the
   overall picture (active context + continuity + authority).
2. Narrow based on `$ARGUMENTS`, using the most specific tool:
   - active work / focus → `get_active_context` or `get_my_focus`
   - a specific canonical context → `get_context` (context_type, context_id)
   - material changes → `get_changes`
   - relationships → `get_related`
   - history → `get_history`
   - open commitments → `get_commitments`
   - prior decisions → `get_decisions`
   - permitted memory → `get_memory`
   - a knowledge question → `get_relevant_knowledge` (query)
3. Present a tight, grounded summary. Cite the evidence the Bridge returns; note
   freshness (`FRESH` / `STALE` / `UNKNOWN`) and flag any `DEGRADED` / partial context.

These are all read-only. To change anything, use Store in Spine, Assign your Twin,
or Approve Twin's Action.
