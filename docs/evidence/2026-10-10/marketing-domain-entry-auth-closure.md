# Marketing → Workspace sign-in: source-level closure (2026-10-10)

Scope: marketing links already present in `SpineInnovLabs/spinemarketing/main`; this feature branch changes only `apps/web`.

## Verified marketing source

- `lib/workspace-entry.ts` builds `https://app.spineworkspace.com/signup|login?next=...` and an optional `entry_domain`. Marketing entry hints request but do not authorize a projection.
- Product + Solutions hub → `/workspace/my-work`.
- Account Success → `/workspace/work/account-success/dashboard`.
- Founder Operations → `/workspace/work/founderops/company-overview`.
- Industry pages without a registered app projection (SaaS, Retail, Manufacturing, etc.) → `/workspace/my-work`.
- Marketing `scripts/verify-auth-entry.mjs` checks 88 exported links across 20 solutions. Test results are reported in that repo; they were not re-run here.

## Auth changes in this feature branch

- `marketing-entry.ts` centralizes the requested destination and validated `entry_domain` as **non-authoritative** hints, preserving them when crossing between Signup and Login.
- Signup defaults to My Work rather than mandatory `/onboarding`, and its login cross-link preserves `next`.
- Login preserves the requested destination and a valid `entry_domain`, with Founder Operations fallback targeting `company-overview`.
- No Descope project: both pages show an unavailable-identity state; neither redirects into onboarding or creates a fake logged-in session.
- Production proxy requires a session-presence guard even if Descope config is missing; onboarding cookie completion is not an entry gate.
- Descope validation, server session exchange, One Access tenancy and Gateway/Projection Canvas authority are unchanged.

## Separate runtime gates (not claimed here)

1. Run Vitest on `apps/web/lib/auth/marketing-entry.test.ts`, lint, typecheck and build on the feature branch.
2. Build TEST worker and record deployed SHA, screenshots, actual Descope/social/SSO provider availability, secure session cookie and real tenant membership.
3. Verify login→My Work and permitted Account Success, Founder Operations, Sales, Finance destinations, including denied projection, new tenant provisioning/selection, logout/login and second-tenant DENY.
4. Verify only authorized HCE discovery reports; no host private capability or IdP login is mistaken for connection delegation.
5. Real connected source → Flow D authorization → Loader → Normalizer → Pipeline → Spine → Canvas RPC `op:canvas` → Workbench with provenance and freshness, then governed execution/read-back/reconciliation separately.

## Cloudflare Pages delivery

This change does **not** create, cut over, or claim a Cloudflare Pages deployment. `apps/web` currently uses OpenNext/Cloudflare Workers with authenticated SSR and service bindings; a static-only Pages migration would break server-side semantics. To use Pages, validate a separate Pages Functions/Worker-binding preview while keeping the existing Worker as application/BFF owner, with cookie, CSRF, origin, streaming, auth-cache, and rollback tests. Preserve existing production Workers and DNS until successful preview and explicit release approval.

## Product doctrine

Marketing and marketplace both converge on One Auth and the **same** Spine Workspace. Entry host/marketing links do not grant tenancy, projection scope, host tools, external provider credentials or canonical write authority. Discovery is asynchronous after authentication. IW Spine Tools MCP and IW Continuity Bridge remain separate interfaces sharing authority.
