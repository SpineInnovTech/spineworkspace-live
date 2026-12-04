# Workbench repository template

For each of the fourteen Workbench repositories created under ADR-2026-12-02-07. Copy this file's structure into the new
repo; it is the checklist a reviewer uses before the first release.

---

## 1. Required files

```
.
├── package.json            # deps pinned to @spineworkspace/* semver ranges
├── wrangler.jsonc          # or netlify.toml — one hosting choice per repo, never both
├── src/
│   ├── routes/             # screens; no data access inside components
│   ├── lib/platform/       # the only place that talks to the Platform
│   │   ├── client.ts       # SDK + fetch, error taxonomy
│   │   ├── session.ts      # session codec + handoff redemption
│   │   └── projections.ts  # view spec ids this workbench consumes
│   ├── lib/domain/         # pure logic: rules, calculations, formatters
│   └── components/         # design-system based
├── config/
│   ├── workbench.json      # id, label, domain, host, entitlements required
│   └── projections.json    # projection ids + fallback empty-state copy
├── tests/
│   ├── contract.test.ts    # platform contract versions this build supports
│   └── no-infra.test.ts    # asserts no db, no credentials, no direct sql
└── README.md               # host, owner, entitlements, how to run locally
```

## 2. `package.json` requirements

```json
{
  "dependencies": {
    "@spineworkspace/sdk": "^1",
    "@spineworkspace/session": "^1",
    "@spineworkspace/contracts": "^1",
    "@spineworkspace/workbench-config": "^1",
    "@spineworkspace/design-system": "^1"
  }
}
```

Forbidden dependencies, enforced by `tests/no-infra.test.ts`:

`@supabase/supabase-js` · `drizzle-orm` · `pg` · `@neondatabase/serverless` · `@lovable.dev/*` · any provider SDK used
to hold credentials.

## 3. `config/workbench.json`

```json
{
  "id": "account-success",
  "label": "Account Success",
  "domain": "customer-success",
  "host": "cs.spineworkspace.com",
  "entitlement": "workbench.account-success",
  "sessionPurpose": "wb-account-success",
  "platformVersion": "^1"
}
```

The Platform's copies of `id`, `host`, `entitlement` and `sessionPurpose` live in
`config/deployments/deployment-ownership.json`, `scripts/release/frontend-targets.mjs`,
`config/deployments/cloudflare-workers-builds.json` and `services/gateway/src/auth-handoff.ts`. A mismatch between the two
sides is a deployment defect.

## 4. Data rules

1. Reads go through a **projection** or an entity API. A component never calls `fetch` directly.
2. Writes go through a **capability** (`spine.invoke`), including anything that looks like a simple field update.
3. Nothing renders a number without its `freshness` and `verification` level.
4. An unavailable projection renders the documented empty state, with the projection id in the copy for support.
5. Twin answers carry evidence references; a proposal is pending until approval returns.

## 5. CI gates

| Gate | Fails when |
| --- | --- |
| `no-infra` | a forbidden dependency or a direct SQL/DB call appears |
| `contract` | the platform contract version this build targets is no longer served |
| `states` | a screen with data has no empty and no denied state |
| `secrets` | a credential-shaped string is committed |
| `build` | the app does not build with pinned dependencies |

## 6. Registration checklist (Platform side, per Workbench)

- [ ] `deployment-ownership.json` unit with `config` and `releaseTarget: true`
- [ ] `frontend-targets.mjs` entry: host, worker, bindings (`GATEWAY`, `SESSION`, `PLATFORM_CONSOLE_URL`)
- [ ] two `cloudflare-workers-builds.json` bindings (test, prod) with `pathIncludes` scoped to the repo paths
- [ ] `handoffAudiences` includes the host for both environments
- [ ] entitlement created and attached to the licence
- [ ] switcher entry, hidden until entitled
- [ ] session purpose registered and distinct from every other app

## 7. Definition of done for the first repo

A signed-in human, entitled to one domain, opens the Workbench host, sees real projection data with freshness, asks Twin
a question that returns cited context, and completes one governed action whose receipt is readable in the Platform — with
no database, no credential and no mapping table inside the workbench repository.
