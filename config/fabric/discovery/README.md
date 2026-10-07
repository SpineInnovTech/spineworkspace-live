# Discovery Fabric (host-derived)

**Not Bootstrap.** Artifacts here are installation-scoped, discovered or proposed — never principal-scoped.

Layout (D0+):

```text
config/fabric/discovery/host-manifests/   # HostManifest — adapter registry entries
config/fabric/discovery/manifests/      # future: generated candidates / snapshots
  host-profiles/                          # after consent + governance → Spine activation
```

Contracts: `packages/discovery-fabric` · `docs/canon/DISCOVERY-FABRIC-D0.md`

Until the Discovery Agent pipeline lands, this tree may be empty. The compiler still emits `host_discovery_sha` over the (possibly empty) discovery manifest set.

See `docs/canon/CONFIGURATION-FABRIC-DOCTRINE.md`.
