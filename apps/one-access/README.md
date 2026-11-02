# SpineWorkspace One Access (`apps/one-access`)

**Package:** `@spineworkspace/one-access`

This retained legacy entry surface redirects sign-in and sign-up to the main
Workbench identity pages. Its former mock authentication endpoint fails closed;
it does not issue credentials, trust identity headers, or select a tenant.

The current human session path is Neon Auth → verified Workbench session →
Gateway membership and workspace resolution. A hostname or entry hint is not
membership authority. The deployment and runtime binding of this legacy app
remain unverified; see the [wiring backlog](../../docs/engineering/CODEBASE_WIRING_BACKLOG.md).
