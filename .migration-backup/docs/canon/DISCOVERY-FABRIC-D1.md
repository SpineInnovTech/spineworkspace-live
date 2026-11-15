# Discovery Fabric — D1 orchestrator

**Status:** BINDING for D1 scope (runtime orchestration, no activation)  
**Package:** `@spineworkspace/discovery-fabric`  
**Prerequisite:** D0 on `dev` (PR #333)

## Acceptance

> **D1 VERIFIED** when a real host installation is inspected through a manifest-selected `HostDiscoveryAdapter`, producing a validated `PROPOSED` candidate with `host_discovery_sha`, optional diff vs prior proposal, and on-disk propose record — without consent, activation, Govern, or Hermes.

## Pipeline

```text
HostManifest (YAML)
  → Adapter Registry (adapterRef)
  → HostDiscoveryAdapter (generic-v1)
  → inspect installation (manifest fileProbes + installationSignals)
  → DiscoverySnapshot
  → semantic map normalization
  → HostProfileCandidate (PROPOSED)
  → validate + host_discovery_sha
  → diff vs latest proposal
  → proposeHostProfileCandidate (.fabric/discovery/proposals)
  → STOP
```

## Hard rules

- No `if (host === "cursor")` in orchestrator or registry — only `adapterRef` + manifest `inspection` profile.
- Installation-scoped signals only; no principal ids in candidate identity.
- Unclassified implementations stay unroutable; expansion in diff does not activate.

## Entrypoint

`runDiscoveryAgent()` in `packages/discovery-fabric/src/discovery-agent.ts`

## STOP (not D1)

Consent, activation, capability binding, Govern, Hermes, Spine writes, runtime authority flip.
