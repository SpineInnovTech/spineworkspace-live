---
name: mcp-registry-audit
description: "Audit the MCP estate — lifecycle truth, duplicates, secrets, projection parity"
---


# MCP Registry Audit

The registry is the source of truth; IDE configs are generated projections.
Audit keeps them honest.

## Checks

```bash
node scripts/validate/validate-mcp-registry.mjs
node scripts/project-profiles.mjs --check
```

1. Lifecycle integrity: every entry has a valid `state`; disabled/deprecated
   entries remain persisted (never delete — state carries truth).
2. No duplicate ids across `mcp-global.json`.
3. `exposed_globally` entries ≡ the active profile's `always_loaded`;
   `.mcp.json` ≡ engineering `always_loaded` (11 servers).
4. Literal-secret scan across all config/profile files — `${VAR}` refs only.
5. Capability hints: every `capabilities` hint in mcp-global resolves to a
   semantic capability id in `capability-registry.json`.
6. Unmapped integrations are listed in `coverage.unmapped_integrations` —
   honest accounting, not invented mappings.
7. Parallel public surfaces: only `mcp.spineworkspace.com/mcp` is
   agent-facing; flags for retirement: `spine.spineworkspace.com/mcp`,
   `mcp.spineworkspace.com`, local bridge scripts, `api.spineworkspace.com` as
   an agent surface.

Capabilities: `connector.discover`, `capability.discover`, `secrets.metadata.read`.
