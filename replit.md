# SpineWorkspace

SpineWorkspace is a shared workspace where people and their AI counterpart (the Twin) work from the same governed business context. This Replit project assembles and previews the existing product: the Workbench and Platform Console (Next.js, imported from GitHub `SpineInnovTech/spineworkspace-live`), a mobile approver app with its API server, promo videos, a pitch deck, and a design canvas.

**Full documentation: [`docs/kb/README.md`](docs/kb/README.md)** — start there.

## Run & Operate

- Every app runs as a managed workflow; restart the workflow after changes. See `docs/kb/operations/dev-guide.md`.
- `pnpm run typecheck` — typecheck libs and all artifacts
- `pnpm run build` — typecheck + build all scaffold packages (artifact builds need `PORT` and `BASE_PATH`)
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from `lib/api-spec/openapi.yaml`
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Imported monorepo commands: `cd .migration-backup` first, then `pnpm --filter @spineworkspace/<pkg> ...`
- Required env: `DATABASE_URL`; optional Gateway env `IW_GATEWAY_URL` / `GATEWAY_URL`; `GATEWAY_WEBHOOK_SECRET`; `EXPO_ACCESS_TOKEN`

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Spine apps: Next.js 16 (from `.migration-backup`), shared `@spineworkspace/*` packages
- API: Express 5, Replit Auth (OIDC), Drizzle ORM + PostgreSQL, Zod, Orval codegen, esbuild
- Mobile: Expo / Expo Router; videos, deck, canvas: Vite + React

## Where things live

| Path | What |
| --- | --- |
| `.migration-backup/apps/web` | Spine Workspace (Workbench) — served at `/` |
| `.migration-backup/apps/platform` | Spine Platform (Console) — served at `/platform-console/` |
| `.migration-backup/packages`, `.migration-backup/services` | Canonical shared packages and backend services (reference) |
| `artifacts/api-server` | Mobile backend at `/api` |
| `artifacts/spine-mobile` | Expo approver app at `/mobile/` |
| `artifacts/spineworkspace-promo*`, `artifacts/spineworkspace-pitch-deck` | Promo videos and pitch deck |
| `artifacts/mockup-sandbox` | Canvas component previews |
| `lib/api-spec/openapi.yaml` | API contract (source of truth) |
| `lib/db/src/schema` | Replit DB schema (sessions, users, push tokens) |
| `.migration-backup/packages/design-system` | Canonical design tokens |
| `docs/kb` | Project knowledge base |

## Architecture decisions

- Assembly-first: reuse the imported product; keep Spine apps on Next.js. `artifacts/spine-workspace/src` and `artifacts/spine-platform/src` are not the live apps.
- The Spine Gateway is the only backend entry point. Replit is not a second backend, identity authority, or source of business truth; no direct production DB access.
- Signed-in identity never implies admin or tenant authority; the Gateway decides.
- GitHub is canonical; Figma Make (`SpinePlatform-main`) is the primary screen reference; design-system v1 tokens win.
- Auth on the Replit side is Replit Auth today; a move to Replit-managed Clerk is planned as a separate task.

## Product

Workbench (Home, My Work, Communications, Personal, domain Work views, approvals), Platform Console (integrations, capabilities, MCP, governance, admin), and a mobile app for reviewing connections and approving governed work with push alerts. Built vs planned: `docs/kb/product/roadmap.md`.

## User preferences

- Keep the product on its canonical architecture; report environment limits instead of changing architecture.
- Never claim a screen works just because it renders.

## Gotchas

- Run pnpm for the imported repo from inside `.migration-backup` to avoid rewriting the scaffold lockfile.
- Keep `turbopack: {}` in the Platform `next.config.mjs`.
- More in `docs/kb/operations/gotchas.md`.

## Pointers

- Knowledge base index: `docs/kb/README.md`
- Glossary: `docs/kb/glossary.md`
- Canonical agent guide for the imported repo: `.migration-backup/AGENTS.md`
- See the `pnpm-workspace` skill for workspace structure and TypeScript setup
