# platform-console: compatibility ownership

The authenticated browser frontend is `apps/web`. This app's browser pages are temporary redirects using the shared `workbench-config` route contract. Set `IW_APP_URL` from the web URL in `config/platform-bindings.yaml`; protocols and APIs remain with their existing service owners.

The feature migration and unavailable integrations are recorded in `docs/evidence/2026-10-23/product-ia-migration.md`. Historical UI sources are retained under the destination route's `_reference` folder. Remaining local components are inactive compatibility references, not additional product entrypoints.

---

# SpineWorkspace Platform Console (`apps/platform-console`)

**Package:** `@spineworkspace/platform-console`

## Definite Use

The founder's seat. Organizations, users, and the health of the estate. This is where the platform is governed.

### Core Responsibilities
- High-density operational dashboard for the founder and executive platform operators.
- Estate health from gateway readiness and the platform control plane. Rates, heartbeats, and counts appear only when those services return them.
- System-wide alert monitoring and incident review.
- High-level tenant, organization, and user management.
- Platform audit trails and deployment change records.
