# From a verified actor to a switchable workspace

`packages/workbench-config/src/switch-context.ts` is the link the domain-product model was missing: the Gateway's
actor response becomes the switcher's input, with no field defaulted.

## The three gates

| Gate | Failure it prevents |
| --- | --- |
| no `tenantId` | a session without a tenant has no workspace; defaulting would pick an arbitrary one |
| `requestedTenantId !== actor.tenantId` | cross-tenant access via a URL parameter |
| unknown role or entitlement | a typo silently hides a product; it throws with the offending value instead |

Entitlements are an allowlist (`ai-workbench`, `spine-fabric`, `platform-console`, `marketplace`). Adding one is a
product decision, not a typo fix - that is why an unknown value fails loudly.

## Session scope - application-local by default

`session-scope.ts` replaces the earlier derived parent-domain cookie. Each application holds its own cookie name and
verification purpose (`spine_<app>_session`, `spine:<app>:session`), matching `packages/session`, which is built so one
authority can issue application-scoped sessions without a parent-domain cookie.

A cookie on `.spineworkspace.com` is readable by every subdomain - legacy apps, the public marketing site, any host we
do not operate - so `sharedDomainCookie()` refuses by default and returns a cookie only when all of these hold: a named
approver, an ADR reference, at least two known workspace hosts, an explicit revocation path, `sameSite` not `none`, and
a lifetime inside the 8-hour session policy. Shared identity does not require a shared authentication cookie.

The Gateway's Clerk verification already exists (`services/gateway/src/clerk-auth.ts`, reached from
`identity-principal.ts`), so the credential path does not depend on this cookie decision.

Operator status is `role === "operator"` only; `admin` is a tenant administrator and does not receive the Platform
Admin console.

## Verification

    packages/workbench-config: vitest run src/switch-context.test.ts src/application-switching.test.ts -> 13 passed
    packages/workbench-config: tsc --noEmit -> clean

## Not proven

- No live Gateway actor response has been read: the contract is exercised with fixtures only.
- No cookie is issued anywhere yet: the policy exists, no handler sets `Set-Cookie`.
- Entitlements still have no source of truth read at runtime (Spine Billing / One Access).
