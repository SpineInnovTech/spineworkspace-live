# auth: compatibility ownership

The authenticated browser frontend is `apps/web`. This app's browser pages are temporary redirects using the shared `workbench-config` route contract. Set `IW_APP_URL` from the web URL in `config/platform-bindings.yaml`; protocols and APIs remain with their existing service owners.

The feature migration and unavailable integrations are recorded in `docs/evidence/2026-10-23/product-ia-migration.md`. Historical UI sources are retained under the destination route's `_reference` folder. Remaining local components are inactive compatibility references, not additional product entrypoints.

---

# SpineWorkspace Auth (`apps/auth`)

**Package:** `@spineworkspace/one-access-auth`
**Host Binding:** `auth.spineworkspace.com`

## Definite Use

Sign-in, sign-up, consent, sessions, clients, and grants. The screens of that identity door.

### Core Responsibilities
- User sign-in, sign-up, and passwordless authentication screens.
- OAuth consent and application authorization flows.
- User session management and active devices overview.
- Client credentials, personal grants, and security settings.
