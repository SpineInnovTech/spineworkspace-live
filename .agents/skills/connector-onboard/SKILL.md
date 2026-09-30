---
name: connector-onboard
description: "Onboard a connector or integration — persist, map capabilities, never carry credentials"
---


# Connector Onboard

New integrations are persisted first, semantically mapped second. They are
never deleted when broken — lifecycle state carries the truth.

## Steps

1. Persist the entry in `config/capabilities/mcp-global.json` with identity,
   version/source metadata, `state`, `activation`, `owner_plane`.
   Lifecycle: registered → configured → authenticated → available
   (degraded/disabled/revoked/deprecated/unreachable preserved).
2. Secrets as `${VAR}` references only — vault the value in Infisical
   `iw-providers` first (see secrets-vault skill). Never inline.
3. Map semantic capabilities in `capability-registry.json` — add
   `candidate_routes` (`mcp_pool` → integration_id, `connector` → provider +
   connection_type + operation). Capabilities never name the provider.
4. Regenerate projections: `node scripts/project-profiles.mjs`.
5. Validate: `pnpm validate:mcp`.
6. Host-connected connectors arrive via discovery/projection — the host
   reports connection state; SpineWorkspace never stores external credentials.
   Nango-owned connections are never downgraded by host reports.

Capabilities: `connector.discover`, `connector.report`, `capability.discover`.
