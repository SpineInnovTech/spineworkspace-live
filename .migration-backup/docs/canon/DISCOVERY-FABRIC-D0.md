# Discovery Fabric — D0 contracts

**Status:** BINDING for D0 scope (contracts + validation only)  
**Base:** Configuration Fabric foundation on `dev` @ `0c6584e78`  
**Package:** `@spineworkspace/discovery-fabric`

## Acceptance (D0)

> **A host ecosystem can be represented as an installation-scoped, validated, hashed discovery candidate using generic contracts, without granting authority or executing anything.**

## Hard locks

| Lock | Rule |
| --- | --- |
| Installation-scoped | `metadata.id` is `host.<name>`; no principal-encoded installation ids |
| Rediscovery expansion | Diff may flag `widened` / `added`; candidates remain `PROPOSED` — never auto-activate |
| Unclassified tools | `classification: unclassified` → no semantic id, `routable: false`, listed in `unclassifiedToolIds` |

## D0 deliverables

```text
HostManifest schema
HostInstallation + installation fingerprint
DiscoverySnapshot schema
HostProfileCandidate schema (lifecycleStatus: PROPOSED)
HostDiscoveryAdapter interface (generic surfaces)
semantic capability mapping contract
unclassified tool state
discovery provenance
host_discovery_sha (computeHostDiscoverySha)
candidate diff model
validation + unit tests
```

## Explicit STOP (not in D0)

- Consent flow, activation, capability binding
- Governance / Hermes execution
- Runtime authority flip, UAT pin changes
- Host-specific engine branches (`if (host === "cursor")`)

## Layout

| Path | Purpose |
| --- | --- |
| `packages/discovery-fabric/` | Zod contracts, adapter interface, hash, diff, validation |
| `config/fabric/discovery/host-manifests/` | Registry examples (`HostManifest`) |
| `config/schemas/discovery-*.v1.schema.json` | JSON Schema companions |

## Normalization reminder

Engines consume semantic capabilities (e.g. `repository.pr.create`), not vendor tool names (e.g. `github.create_pull_request`). Unclassified implementations are visible for review only.
