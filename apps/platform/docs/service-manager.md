# Service Manager

`/operations/services` — the Console's service estate, under Govern, administrators only.

## What it is

One table of every service the repository deploys, generated from repository truth:

- `services/*/wrangler.toml` — worker name, account, `main`, compatibility date, environments, declared binding
  blocks, `workers_dev`.
- `config/deployments/deployment-ownership.json` — release unit or not, and why.
- `config/capabilities/mcp-global.json` — the MCP registry state when a worker is a registered MCP server.

Regenerate with `pnpm build:service-inventory`; `pnpm check:service-inventory` fails when the committed
`apps/platform/lib/services/service-inventory.generated.json` is stale.

## What it deliberately does not show

Runtime health, deployed version, uptime, logs, metrics and incident state. Each needs a live read; none exists
yet, so the page states "Unverified" and offers no control. There is no button that cannot act, and no status
that was not observed.

There is also no frozen UX Pilot frame for this screen: the master design freeze covers the console pages in
`docs/design/master-design-freeze/`, and the Platform-ui-wireframe capability map
(`docs/operations/platform-ui-wireframe-capability-map.md`) has no Service Manager module. The page uses the
Console's existing language rather than inventing a new one, and it will be redesigned only if a frame is frozen.

## Capability gaps behind the other management modules

The instruction that asked for this page also names eighteen management modules. Only the inventory half of
Service Manager can be honest today. Each remaining module needs one contract:

| Module / panel | Data it needs | Contract today |
| --- | --- | --- |
| Service inventory (this page) | wrangler configs, ownership, registry states | Repository files — built |
| Service health, versions, deployments | Cloudflare Workers deployments and versions per environment | None. Proposed `GET /api/v1/operations/services` |
| Service logs, metrics, traces | Telemetry (Logpush/Tailwind/Workers Logs) | None. `/govern/observability` reads recorded workflow evidence only |
| Deploy / rollback | Bitbucket Pipelines run + release pipeline | None exposed to the Console; release stays a protected action |
| Bindings and secret coverage | Worker settings (names only) from Cloudflare, names from Infisical | None; the CLI readback used for Dev MCP is manual |
| Agent Manager | Agent registry (`services/agent-registry`), runtime assignment | Registry service exists; no Console contract |
| MCP Manager | MCP Pool + registry states | Registry states are static config; pool inventory exists at `/capabilities/mcp-pool` |
| Integration / Host / Activation managers | Connector registry, host estate, activation runs | Bound today at `/integrate*` |
| Configuration Manager | Compiled configuration versions | Bound at `/configure` |
| Model Manager | Model Gateway routes and usage | Bound at `/intelligence/models`, `/intelligence/routing` |
| Workflow Manager | Workflow definitions and runs | Bound at `/pipelines/workflows`, `/pipelines/runs` |
| Governance and audit | Approvals, policies, receipts | Bound at `/govern/*` |
| Marketplace Manager | Package releases and evidence | Static catalogue at `/capabilities/mcp-marketplace`; no release read |

Adding a module means implementing its contract in the Gateway first and flipping the navigation entry's
`binding` from `contract` to `bound`. The Service Manager entry already declares its missing contract
(`operations.service.inventory — GET /api/v1/operations/services`), so the UI states the gap instead of hiding it.

## Authorization

`platform-administration` surface, `admin` role. A member who opens the route sees a refusal that names the
restriction and no infrastructure detail; an unverified session sees the session-recovery state. The navigation
entry is `adminOnly`, so it renders with a lock for everyone else.

## Verification

```bash
pnpm check:service-inventory           # committed inventory is current
cd apps/platform && ../../node_modules/.bin/vitest run "app/(shell)/operations/services" lib/services
cd apps/platform && ./node_modules/.bin/tsc --noEmit
```

## Tranche note (2026-12-09)

- PLT-SVC-001 (Registry) is applied on `/operations/services` with declared inventory and
  explicit "Unverified" runtime columns — no health API is invented.
- PLT-SVC-002 (Detail) remains framed-only: a detail subview needs
  `GET /api/v1/operations/services` (or equivalent) before it can be honest.
- No TS2344 on this page's `ConsolePage` props in the current tree; Platform `tsc` still
  reports unrelated pre-existing package/resolution errors outside this surface.
