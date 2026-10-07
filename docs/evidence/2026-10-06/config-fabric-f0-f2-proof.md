# Configuration Fabric F0/F2 — local proof (shadow mode)

**Date:** 2026-10-06
**Branch:** `feat/platform-config-yaml` (merged via PR #331)
**Authority:** Wrangler / platform YAML remain runtime authority — no flip.

## Configuration Fabric foundation baseline (`dev`)

| Field | Value |
| --- | --- |
| **Status** | **Frozen** — bootstrap F0/F2 shadow foundation on `dev` |
| **`dev` merge commit** | `df3cd5e3b8c0a657c3987fece6792c03eaf73e26` |
| **PR** | [#331](https://github.com/SpineInnovLabs/spineworkspace-live/pull/331) merged 2026-10-06 |
| **Last feature head** | `2047c741a3d74ccd209744348bab2795c7260987` |
| **Required CI** | `ci/circleci: gate` **success** on `2047c741a` (includes `pnpm run fabric:check`) |
| **Next work** | Discovery Fabric D0–D4 from this `dev` SHA; stop at PROPOSED |

Discovery Fabric branches MUST cut from `dev` at or after this SHA.

## Commands

```bash
pnpm run fabric:check
```

Expands to:

- `pnpm fabric:validate`
- `SPINE_ENV=test pnpm fabric:compile`
- `SPINE_ENV=test pnpm fabric:verify-equivalence`
- `pnpm --filter @spineworkspace/config-fabric test`

## Expected artifacts (gitignored)

`.fabric/effective-config/`:

- `effective-config.json`
- `provenance.json` — `envConfigSha`, `hostDiscoverySha`, `effectiveConfigSha`
- `equivalence-report.json` — gateway/web slice `PASS` for `test`
- `capability-parity-report.json` — bootstrap capability ids ⊆ `semantic_capabilities`
- `capabilities.json` — semantic index (no provider bindings)

## Doctrine

- Bootstrap manifests: `config/fabric/manifests/` only
- Discovery: `config/fabric/discovery/` (may be empty; `host_discovery_sha` still computed)
- See `docs/canon/CONFIGURATION-FABRIC-DOCTRINE.md`

## CI

- `.github/workflows/ci.yml` job `config-fabric` runs `pnpm run fabric:check` on PRs to `main`, `staging`, `dev`.
- `.circleci/config.yml` job `gate` runs `pnpm run fabric:check` as a hard gate (from `2047c741a` / post-merge `dev`).

## Not proven here

- `dev` ↔ `main` merge execution (operator sequence in `dev-main-reconciliation-fabric-pr331.md`)
- UAT certification / `config_sha` in release pin (explicitly out of scope)
- Discovery Agent pipeline / `HostProfile` validation
