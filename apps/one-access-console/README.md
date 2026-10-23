# one-access-console: compatibility ownership

The authenticated browser frontend is `apps/web`. This app's browser pages are temporary redirects using the shared `workbench-config` route contract. Set `IW_APP_URL` from the web URL in `config/platform-bindings.yaml`; protocols and APIs remain with their existing service owners.

The feature migration and unavailable integrations are recorded in `docs/evidence/2026-10-23/product-ia-migration.md`. Historical UI sources are retained under the destination route's `_reference` folder. Remaining local components are inactive compatibility references, not additional product entrypoints.

---

# SpineWorkspace One Access Console (`apps/one-access-console`)

**Package:** `@spineworkspace/one-access-console`

## Definite Use

The operator view of identity. Hosts, grants, discovery, capabilities, and what has been published.

### Core Responsibilities
- Host environment inventory and discovery inspection.
- Identity grants, permission matrices, and access policies.
- Tool capability publication rules across external hosts.
- Audit of external host authorizations and active client grants.
