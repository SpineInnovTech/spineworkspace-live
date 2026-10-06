# Discovery Fabric (host-derived)

**Not Bootstrap.** Artifacts here are installation-scoped, discovered or proposed — never principal-scoped.

Planned layout:

```text
config/fabric/discovery/manifests/
  host-profiles/     # kind: HostProfile (after consent + governance → Spine activation)
  …                  # normalized tools, MCP, connectors (candidates only)
```

Until the Discovery Agent pipeline lands, this tree may be empty. The compiler still emits `host_discovery_sha` over the (possibly empty) discovery manifest set.

See `docs/canon/CONFIGURATION-FABRIC-DOCTRINE.md`.
