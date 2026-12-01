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

**Preview mounts (Make only):** marketing `/`, platform `/platform`, admin `/ops`, agentic-home `/ai`, docs `/docs`, one-auth `/auth`.

**Production hosts (LOCKED):** each app serves at the root of its worker custom domain (`wrangler.jsonc` per app).

Do not import across `src/apps/*` modules in Make; same rule in monorepo via package boundaries (§5, ADR repository boundary).