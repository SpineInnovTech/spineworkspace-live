---
name: spine-network
description: "Core Spine Network MCP bootstrap, OAuth protected-resource discovery, host registration, and multi-host skill installation for Claude Code, Cursor, Codex, and Gemini CLI. Use when connecting an AI host to https://mcp.spineworkspace.com/mcp, checking host authorization status, or adding Spine skills."
---

# Spine Network

Spine Network exposes governed business context, connector probes, continuity handoffs, and human-approved actions to AI hosts over Streamable HTTP MCP (`https://mcp.spineworkspace.com/mcp`).

## Architecture & Auth Truth Rules

1. **One identity store**: One Auth (Clerk at `https://clerk.spineworkspace.com`, OAuth authorization server `https://auth.spineworkspace.com`) owns identity. Never invent a second identity store.
2. **Protected-resource challenge**: `GET/POST https://mcp.spineworkspace.com/mcp` returns `401` with `/.well-known/oauth-protected-resource` until an OAuth bearer token is granted for the host client (`mcp:tools mcp:resources continuity:read`).
3. **Host registration is not a connection**: Registering Cursor, Grok, Claude, ChatGPT, Gemini, or VS Code stores client configuration on the tenant. It never marks the host connected or grants tool execution until OAuth consent and token exchange succeed.
4. **Catalog rows are not live grants**: Marketplace entries and named capabilities describe what exists in the catalog; execution always checks tenant authorization at invocation time.

## Cross-Host Setup

- **Claude Code**: `/plugin marketplace add NirmalPrinceJ/spineplatform` then `/plugin install spine-network@spine-network`
- **Cursor**: Uses `.cursor-plugin/plugin.json` and `.mcp.json` (`https://mcp.spineworkspace.com/mcp`)
- **Codex**: Copy or symlink folders from `skills/` into `$REPO_ROOT/.agents/skills` or `$HOME/.agents/skills`, or load `agentsmd/AGENTS.md`
- **Gemini CLI**: Uses `gemini-extension.json` pointing to `agentsmd/AGENTS.md` and `https://mcp.spineworkspace.com/mcp`

## Guardrails

- Never fabricate MCP `tools/list` or `tools/call` outputs when the endpoint returns `401`.
- Never claim a host marketplace package is submitted or published when `spine.published` is `false`.
- Route any proposed external write through human approval (`spine-governance`), never autonomous execution.
