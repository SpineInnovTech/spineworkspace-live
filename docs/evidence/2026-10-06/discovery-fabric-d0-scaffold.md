# Discovery Fabric D0 — contract scaffold

**Date:** 2026-10-06  
**Branch:** `feat/discovery-fabric-d0`  
**Base:** `dev` @ `0c6584e78e6c0169c9dc88494280fd2c6855d24c`

## Acceptance

> A host ecosystem can be represented as an installation-scoped, validated, hashed discovery candidate using generic contracts, without granting authority or executing anything.

## Proof

```bash
pnpm --filter @spineworkspace/discovery-fabric test
```

Result: 6/6 pass (local).

## Scope

- `@spineworkspace/discovery-fabric` — schemas, `HostDiscoveryAdapter`, fingerprint, `host_discovery_sha`, candidate diff, validation
- Example `HostManifest`: `config/fabric/discovery/host-manifests/cursor.host-manifest.yaml`
- Canon: `docs/canon/DISCOVERY-FABRIC-D0.md`

## Not in D0

Consent, activation, capability binding, Govern/Hermes, runtime authority flip, UAT changes.
