# Application switching: entitlement-aware, reference-based

Implements the switching contract in `packages/workbench-config/src/application-switching.ts` for the seven shared
applications plus the per-domain Human Workbench.

## What the module decides

| Question | Answer it gives |
| --- | --- |
| Which applications exist? | seven, one host each: cs / ai / fabric / platform / auth / docs / admin |
| May this person switch to one? | only with its entitlement (customer apps) or operator status (admin); public destinations always |
| What may a switch carry? | an opaque `ctx_...` reference issued by the Gateway, and nothing else |
| What happens to raw ids? | refused with an error, not silently dropped |

`buildSwitchUrl` refuses `tenantId`, `workspaceId`, `accountId`, `entityId`, `userId`, `orgId` and any unknown key;
`parseSwitchQuery` rejects the same parameters on the way in. A caller that passes an account id believes the URL is
authorization - this module assumes it is not.

## Deliberate limits

- One Auth (`auth.spineworkspace.com`) is declared but never appears in the switcher: it is an identity hop, not a
  workspace destination, and `buildSwitchUrl` throws for it.
- The Human Workbench is marked `domainDeployed`: it is one deployment per product domain, so its host is the domain's
  host, not a shared estate host. `isDomainWorkbenchHost` relies on that flag.
- Nothing here reads a session, calls the Gateway or grants a role. It is a declaration plus two builders.

## Verification

    packages/workbench-config: vitest run src/application-switching.test.ts -> 7 passed
    packages/workbench-config: tsc --noEmit -> clean

## Still missing for the domain product

1. Private `@integratewise` publication of the experience packages (design-system, app-shell, workbench-ui, ...).
2. Shared session issuance - the switch assumes one session across hosts; no app reads one yet.
3. Twelve domain Workbench deployments: only `cs.spineworkspace.com` has a working app; the other domain hosts resolve
   to the marketing Worker.
4. Entitlement source: `entitlements` is an input here; Spine Billing/One Access has not been read for a real tenant.
