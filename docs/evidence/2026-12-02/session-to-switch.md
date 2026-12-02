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

## Session scope

`sessionCookieDomain` returns the registrable domain for a host: `cs.spineworkspace.com` -> `spineworkspace.com`,
`app.test.spineworkspace.com` -> `test.spineworkspace.com`, and throws for anything that is not a Spine workspace host.
A per-host cookie is the mechanism behind "signed in here, signed out there".

Operator status is `role === "operator"` only; `admin` is a tenant administrator and does not receive the Platform
Admin console.

## Verification

    packages/workbench-config: vitest run src/switch-context.test.ts src/application-switching.test.ts -> 13 passed
    packages/workbench-config: tsc --noEmit -> clean

## Not proven

- No live Gateway actor response has been read: the contract is exercised with fixtures only.
- The cookie domain is derived, not issued; nothing sets `Set-Cookie` yet.
- Entitlements still have no source of truth read at runtime (Spine Billing / One Access).
