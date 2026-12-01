# EXPORT-MAP.md

Maps Figma Make module paths (§4) to `spineworkspace-live` destinations. Rows are filled when Make source is harvested; P0 lists **canonical targets only**.

| Make source (authoring) | Canonical destination | Status |
|---|---|---|
| `src/apps/platform/` | `apps/platform/` | exists — primary merge target for Platform Console UI |
| `src/apps/admin/` | `apps/admin/` | exists |
| `src/apps/agentic-home/` | `apps/agentic-home/` | exists |
| `src/apps/marketing/` | `apps/marketing/` | exists |
| `src/apps/docs/` | `apps/docs/` | exists |
| `src/apps/one-auth/` | `apps/one-auth/` | **not created** — carve-out from `apps/web` (§8.6) |
| `src/lib/spine-sdk/*` | delete or fold into `@spineworkspace/sdk`, `@spineworkspace/gateway-sdk`, `@spineworkspace/contracts` | pending Make inventory |

**Preview mounts (Make only):** one app — `/`, `/platform`, `/ai`, `/docs`; admin `/ops` (separate deployable in target shape); one-auth `/auth`.

**Production hosts (ADR-2026-12-02-01):** one worker for `spineworkspace.com` + `www`, `platform`, `ai`, `docs`; separate workers for `admin` and `auth`; `apps/web` workbench hosts unchanged until O8/program close.

Do not import across `src/apps/*` modules in Make; same rule in monorepo via package boundaries (§5, ADR repository boundary).