---
name: spine-continuity
description: "Coordinate cross-host context handoff and session continuity across Claude, Cursor, Gemini CLI, Codex, ChatGPT, and SpineWorkspace Workbench via IW-Continuity-bridge. Use when resuming multi-host work, inspecting memory retention scopes, or handing off state safely."
---

# Spine Continuity Bridge

`IW-Continuity-bridge` connects context across multiple AI hosts and the SpineWorkspace Workbench so work started in one host can be resumed safely in another without duplicating identity or bypassing governance.

## Continuity Rules

1. **One tenant, one identity**: Continuity links hosts under the same signed-in One Auth session; it never creates a second identity provider or grants permissions across tenants.
2. **Memory scope respect**: Honor the tenant's configured `memoryScope` (`tenant` vs `user`) and `retentionDays` policy. Personal notes stay personal and are not promoted into canonical organizational records automatically.
3. **Handoff state integrity**: Record what completed, what remains proposed/pending human approval, which files or resources changed, and which readiness checks are still `Not reported`.
4. **Secret hygiene**: Never persist raw API keys, cookies, OAuth codes, or private customer secrets into continuity handoff packages.
