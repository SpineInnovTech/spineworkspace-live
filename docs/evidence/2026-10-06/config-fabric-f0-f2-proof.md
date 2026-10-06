# Configuration Fabric F0/F2 — local proof (shadow mode)

**Date:** 2026-10-06
**Branch:** `feat/platform-config-yaml`
**Authority:** Wrangler / platform YAML remain runtime authority — no flip.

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

`.github/workflows/ci.yml` job `config-fabric` runs `pnpm run fabric:check` on PRs to `main`, `staging`, `dev`.

## Not proven here

- `dev` ↔ `main` merge execution (operator sequence in `dev-main-reconciliation-fabric-pr331.md`)
- UAT certification / `config_sha` in release pin (explicitly out of scope)
- Discovery Agent pipeline / `HostProfile` validation
