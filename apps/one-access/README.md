# one-access: compatibility ownership

The authenticated browser frontend is `apps/web`. This app's browser pages are temporary redirects using the shared `workbench-config` route contract. Set `IW_APP_URL` from the web URL in `config/platform-bindings.yaml`; protocols and APIs remain with their existing service owners.

The feature migration and unavailable integrations are recorded in `docs/evidence/2026-10-23/product-ia-migration.md`. Historical UI sources are retained under the destination route's `_reference` folder. Remaining local components are inactive compatibility references, not additional product entrypoints.

---

# SpineWorkspace One Access (`apps/one-access`)

**Package:** `@spineworkspace/one-access`
**Host Binding:** `auth.spineworkspace.com/api`

## Definite Use

The identity door for a person and a tenant. (Descope identity backend & session verification).

### Core Responsibilities
- Core identity protocol translation and token verification.
- Descope session management and edge JWKS claim verification.
- Tenant resolution, role validation, and authorization endpoints.
- Single source of identity truth for human and machine actors.
