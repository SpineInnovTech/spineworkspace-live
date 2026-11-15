# Discovery Fabric D1 — orchestrator proof

**Date:** 2026-10-06  
**Branch:** `feat/discovery-fabric-d1`  
**Base:** `dev` @ `09f360f20` (D0 baseline)

## Acceptance

> D1 VERIFIED — real host installation inspected via manifest-driven generic adapter → PROPOSED candidate + `host_discovery_sha` + on-disk propose; no activation.

## Proof

```text
pnpm --filter @spineworkspace/discovery-fabric typecheck — clean
pnpm --filter @spineworkspace/discovery-fabric test — 7/7 pass (incl. discovery-agent D1)
pnpm run fabric:check — validate 9 manifests; equivalence PASS (test); config-fabric vitest 13/13
```

## Not proven

Production Cursor host on developer machine (optional manual `runDiscoveryAgent` with real `installationRoot`); Govern/Hermes/consent/activation.
