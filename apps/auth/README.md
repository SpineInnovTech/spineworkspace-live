# SpineWorkspace Auth (`apps/auth`)

**Package:** `@spineworkspace/one-access-auth`
**Status:** Legacy auth UI scaffold — not the current production sign-in owner. Do not deploy or extend it as another identity authority.

Current product signup/login and session exchange live in `apps/web` and use Neon Auth. `services/gateway` owns the `auth.spineworkspace.com` custom domain and OAuth routing. This package's Descope handoff is not the current Neon session flow; its presence does not establish a production host binding.

See the [current runtime ownership map](../../docs/operations/current-runtime-ownership.md), [Web session exchange](../web/app/api/auth/session/route.ts), and [Gateway configuration](../../services/gateway/wrangler.toml). Preserve this scaffold for reference; any retirement or migration must first account for its consumers. It is excluded from the current protected release target registry.

## Historical intended scope

Sign-in, sign-up, consent, sessions, clients, and grants. The screens of that identity door.

### Core Responsibilities

- User sign-in, sign-up, and passwordless authentication screens.
- OAuth consent and application authorization flows.
- User session management and active devices overview.
- Client credentials, personal grants, and security settings.
