# Spine Platform (Platform Console)

[Back to index](../README.md)

## Purpose

The customer-facing Platform Board: integrations, connectors, MCP, capabilities, governance, agents, configuration, billing, and authorized administration. An operator-only Control Board lives in the same app under `/control/*`; operator authority is checked on the server, and hiding navigation is not authorization.

## Preview and runtime

- Preview path: `/platform-console/` (local port 23769)
- Workflow: `artifacts/spine-platform: web`. It runs `next dev` for `@spineworkspace/platform` in `.migration-backup`.
- Source that runs: `.migration-backup/apps/platform`
- `.migration-backup/apps/platform/next.config.mjs` reads `NEXT_BASE_PATH` for the base path, includes `turbopack: {}` next to the upstream webpack aliases, and applies legacy `/platform/*` redirects from `.migration-backup/apps/platform/lib/legacy-platform-redirects.json`.
- `artifacts/spine-platform/src` is only the Vite scaffold placeholder.

## Key routes

Defined under `.migration-backup/apps/platform/app`:

| Route group | Examples |
| --- | --- |
| `(shell)` — customer Platform Board | `connections`, `connections/[id]`, `connectors`, `capabilities/*` (mcp-pool, mcp-registry, mcp-marketplace, network, releases, verification), `agents/*` (registry, runtime, executions, schedules, twin, autotuner), `approvals`, `audit`, `automations`, `activation`, `configure/*`, `context/*`, `billing`, `admin/*` (members, organizations, tenants, workspaces, security, entitlements, quotas) |
| `(control)` — operator Control Board | `control/access`, `control/fleet`, `control/incidents`, `control/reconciliation`, `control/registries`, `control/releases`, `control/tenants` |

The route manifest is in `.migration-backup/apps/platform/lib/platform-route-manifest.ts`.

## Main source folders

- `.migration-backup/apps/platform/app` — routes
- `.migration-backup/apps/platform/lib` — API clients (`api-client.ts`, `govern-client.ts`), connection registry, navigation catalog, control-plane helpers, generated catalogs
- `.migration-backup/apps/platform/components` — UI

## How to run

Restart the `artifacts/spine-platform: web` workflow. By hand:

```bash
cd .migration-backup
pnpm --filter @spineworkspace/platform exec next dev --hostname 0.0.0.0 --port 23769
```

If the dev server refuses to start with a webpack/Turbopack error, check that `turbopack: {}` is still in `next.config.mjs` (see [Gotchas](../operations/gotchas.md)).
