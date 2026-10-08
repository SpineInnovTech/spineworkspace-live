# Discovery Fabric D0 — contract scaffold

**Date:** 2026-10-06  
**Branch:** `feat/discovery-fabric-d0` (merged via PR #333)  
**Base:** `dev` @ `0c6584e78e6c0169c9dc88494280fd2c6855d24c`

## Discovery Fabric D0 baseline (`dev`)

| Field | Value |
| --- | --- |
| **Status** | **Frozen** — D0 contracts on `dev` |
| **`dev` merge commit** | `a2e475a6f473bf596a99c4c83ef0de8e310d01b3` |
| **PR** | [#333](https://github.com/SpineInnovLabs/spineworkspace-live/pull/333) merged 2026-10-06 |
| **Feature head** | `7c89b0bc85a10684f4466eba9d66e4a597378594` |
| **Required CI** | `ci/circleci: gate` **success** on `7c89b0bc8` |
| **Next work** | D1 Discovery Agent orchestrator from this `dev` SHA; stop before consent/activation |

D1 branches MUST cut from `dev` at or after this SHA.

## Acceptance

> A host ecosystem can be represented as an installation-scoped, validated, hashed discovery candidate using generic contracts, without granting authority or executing anything.

## Proof

```bash
pnpm install --frozen-lockfile
pnpm --filter @spineworkspace/discovery-fabric typecheck
pnpm --filter @spineworkspace/discovery-fabric test
pnpm run fabric:check
pnpm exec turbo build  # CI gate filters: excludes desktop, descope-mcp, docs, one-access-auth, service-projection, session-logs
```

Result (local): frozen lockfile ok; discovery typecheck + 6/6 tests; fabric:check pass; turbo build 44/44 (gate filter set).

### Lockfile delta note

`pnpm-lock.yaml` adds `packages/discovery-fabric` (`workspace:*` → `config-fabric`, `zod`, `vitest@^4.1.9`). Remaining line churn is pnpm re-normalizing existing `vitest@3.2.7` importer hashes (optional `esbuild` peer dropped from lock identity strings) — no new root dependency versions introduced for Vite/Vitest beyond the new package’s devDependency.

## Scope

- `@spineworkspace/discovery-fabric` — schemas, `HostDiscoveryAdapter`, fingerprint, `host_discovery_sha`, candidate diff, validation
- Example `HostManifest`: `config/fabric/discovery/host-manifests/cursor.host-manifest.yaml`
- Canon: `docs/canon/DISCOVERY-FABRIC-D0.md`

## Not in D0

Consent, activation, capability binding, Govern/Hermes, runtime authority flip, UAT changes.
