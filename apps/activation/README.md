# activation: compatibility ownership

The authenticated browser frontend is `apps/web`. This app's browser pages are temporary redirects using the shared `workbench-config` route contract. Set `IW_APP_URL` from the web URL in `config/platform-bindings.yaml`; protocols and APIs remain with their existing service owners.

The feature migration and unavailable integrations are recorded in `docs/evidence/2026-10-23/product-ia-migration.md`. Historical UI sources are retained under the destination route's `_reference` folder. Remaining local components are inactive compatibility references, not additional product entrypoints.

---

# SpineWorkspace Activation (`apps/activation`)

**Package:** `@spineworkspace/one-access-activation`
**Host Binding:** `onboarding.spineworkspace.com`

## Definite Use

The first-run journey after sign-in. Readiness, then handoff into the Workbench.

### Core Responsibilities
- Initial workspace discovery and setup checklist.
- Connectivity and permission readiness validation.
- Initial source hydration verification.
- Seamless, governed transition into `apps/web` (Human Workbench).
