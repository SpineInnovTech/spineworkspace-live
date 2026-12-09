# Spine Workspace (Human and Twin Workbench)

[Back to index](../README.md)

## Purpose

The main product surface. Humans and the Twin (the AI counterpart) work from the same governed business context here: Home, My Work, Communications, Personal, the dynamic Work area (domain views), approvals, and links into the Platform.

## Preview and runtime

- Preview path: `/` (local port 19796)
- Workflow: `artifacts/spine-workspace: web`. It builds `@spineworkspace/sdk` first, then runs `next dev` for `@spineworkspace/web` in `.migration-backup`.
- Source that runs: `.migration-backup/apps/web`
- `artifacts/spine-workspace/src` holds an incomplete Vite migration copy. Its `App.tsx` renders only the landing page. Do not treat it as the live app.

## Key routes

Defined under `.migration-backup/apps/web/app`:

| Route | What it is |
| --- | --- |
| `/` | Public landing page |
| `/onboarding`, `/login`, `/signup` | Public entry and onboarding |
| `/workspace/*` | Common workspace: `home`, `my-work`, `inbox`, `queue`, `tasks`, `approvals`, `communications`, `personal`, `accounts`, `notifications`, `recents`, `favorites`, `settings`, `profile`, `ecosystem`, `spine-network`, `setup` |
| `/domains/[domain]` | Domain (Work) views rendered from the L1 registry |
| `/platform/*` | Platform capability pages inside the Workbench (some redirect to the Platform Console) |
| `/admin/[section]` | Permission-aware administration |
| `/api/*` | Next.js route handlers (agents, connections, integrations, mcp, projections, spine, twin, webhooks, and more) |

`.migration-backup/apps/web/proxy.ts` guards `/workspace`, `/inbox`, `/app`, and `/platform`. The hostname only adds a projection hint; it never grants authority.

## Main source folders

- `.migration-backup/apps/web/app` — Next.js App Router routes
- `.migration-backup/apps/web/components/iw` — Workbench shell (navigation config in `components/iw/config/nav.ts`, panels, views, Twin)
- `.migration-backup/apps/web/components/l1` — domain views and the domain view registry
- `.migration-backup/apps/web/lib/ia-navigation.ts` — the three-zone sidebar
- `.migration-backup/apps/web/lib/agents/agent-registry.ts` — agent registry
- `.migration-backup/apps/web/lib/projection-registry/view-bindings.ts` — donor view bindings
- `.migration-backup/apps/web/lib/lens` — lens configuration
- `.migration-backup/apps/web/lib/customer-zero` — Customer Zero data and state

See [Domain views, workbenches, agents, and the projection registry](../architecture/domain-views-and-agents.md).

## How to run

Restart the `artifacts/spine-workspace: web` workflow. To run commands by hand, change into `.migration-backup` first (see [Gotchas](../operations/gotchas.md)):

```bash
cd .migration-backup
pnpm --filter @spineworkspace/sdk run build
pnpm --filter @spineworkspace/web exec next dev --hostname 0.0.0.0 --port 19796
```
