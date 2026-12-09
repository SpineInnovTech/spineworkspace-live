# Architecture and how the apps connect

[Back to index](../README.md)

## Two codebases in one workspace

This workspace contains two pnpm monorepos:

1. **The Replit scaffold** at the repository root. It has its own `package.json`, `pnpm-workspace.yaml`, the `artifacts/` folder (one folder per app), and the `lib/` folder (shared libraries for the API Server).
2. **The imported canonical product** in `.migration-backup/`. This is a snapshot of the `SpineInnovTech/spineworkspace-live` repository: root package `spineworkspace`, with `apps/`, `packages/` (about 70 shared packages), `services/` (Cloudflare Workers), `docs/`, and its own `AGENTS.md`.

GitHub (`spineworkspace-live`) stays the canonical source of code. Replit is the development, assembly, and preview environment. It is not a second backend, identity system, or source of business truth.

## What actually runs

| Artifact | Runtime | Source that runs |
| --- | --- | --- |
| Spine Workspace (`/`) | Next.js dev server | `.migration-backup/apps/web` (after building `@spineworkspace/sdk`) |
| Spine Platform (`/platform-console/`) | Next.js dev server | `.migration-backup/apps/platform` |
| API Server (`/api`) | Express 5 | `artifacts/api-server` |
| Mobile (`/mobile/`) | Expo | `artifacts/spine-mobile` |
| Promo videos, pitch deck, Canvas | Vite + React | their own `artifacts/*` folders |

The `artifacts/spine-workspace/src` and `artifacts/spine-platform/src` folders contain an **incomplete Vite migration copy** and a Vite placeholder. They are not what the preview serves. The user chose to keep the Spine apps on Next.js so that the canonical routes stay intact.

## How the pieces connect

```text
            Browser                                  Phone (Expo)
               |                                          |
   +-----------+-------------+                            |
   |                         |                            |
Spine Workspace         Spine Platform               SpineWorkspace Mobile
(apps/web, Next.js)     (apps/platform, Next.js)          |
   |                         |                            v
   |                         |                   API Server (/api, Express)
   |                         |                     |   |            |
   |                         |                     |   |            +--> Expo Push service
   |                         |                     |   +--> Replit Postgres (sessions, users, push tokens)
   +------------+------------+---------------------+
                |
          Spine Gateway  (external; set by IW_GATEWAY_URL / GATEWAY_URL / ...)
                |
   Integration Manager · Spine Fabric · Govern/Hermes · Twin · MCP
```

- The **Gateway** is the single backend entry point. The Next.js apps and the API Server call it; none of them hold business truth themselves. See [Gateway, connectors, and integrations](gateway-and-integrations.md).
- The **API Server** is a thin backend-for-frontend for the mobile app. It handles sign-in, stores sessions and push tokens in the Replit Postgres database, and projects Gateway responses into the mobile contract defined in `lib/api-spec/openapi.yaml`.
- **Authenticated identity is not authorization.** Signing in never makes someone an admin or a tenant member. Workspace authority comes only from the Gateway.

## Routing

Each artifact gets a preview path. The Replit proxy routes requests by path to the artifact's local port. Ports and paths come from each `artifacts/<slug>/.replit-artifact/artifact.toml`. Code must use the artifact's base path (for example `import.meta.env.BASE_URL`) instead of root-relative URLs.

## Related

- [Shared libraries](shared-libs.md)
- [Authentication](auth.md)
- [Developer operations](../operations/dev-guide.md)
