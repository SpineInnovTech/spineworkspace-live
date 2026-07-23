---
description: Store in Spine — submit an observation, decision, commitment, or learning to governed Spine promotion (OODA · Observe).
argument-hint: [what you observed, decided, or committed to]
---

# Store in Spine

This is the **Observe** control. You are helping the authenticated actor capture
truth into the IntegrateWise Spine through the Continuity Bridge.

The Spine owns truth. Memory informs truth; it does not replace it. Nothing you
submit here becomes canonical state directly — `store_in_spine` proposes an entry
for **governed promotion**, and promotion is an approval-gated decision made by the
platform, not by you.

## What to do

1. Read the actor's request: `$ARGUMENTS`
2. Classify it into exactly one `content_type`: `decision`, `commitment`, `insight`,
   `risk`, `solution`, `preference`, `relationship`, `context`, `pattern`,
   `error_resolution`, `skill_update`, or `external_signal`.
3. Compose a short, specific `title` and a factual `body`. Do not invent detail the
   actor did not provide.
4. If the actor named evidence (links, message ids, file refs), pass them as
   `evidence_refs`.
5. Call the `store_in_spine` tool on the `iw-continuity-bridge` MCP server. Leave
   `target_layer` at its default (`organisational`) unless the actor clearly means a
   `personal` or `entity` layer.
6. Report the returned status plainly. This is a proposal for promotion, not a
   confirmed write — say so.

Do not send tenant or user identifiers. The authenticated session is the authority
boundary.
