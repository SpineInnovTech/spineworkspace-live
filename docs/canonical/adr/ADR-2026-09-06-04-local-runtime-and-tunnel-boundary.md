# ADR-2026-09-06-04 — Local runtime and tunnel boundary

**Status:** ACCEPTED — 2026-09-06
**Extends:** ADR-2026-09-06-02 (vendored runtime, two deployment types) and
ADR-2026-09-06-03 (Spine is the context authority). Additive; supersedes nothing.

## Context

ADR-02 established two postures (Mac local, cloud) with a running profile sync. It did not define
the network boundary between them. Left unspecified, "expose the local runtime" drifts into
publishing a developer workstation — including its dashboard and administrative APIs — as if it were
production infrastructure, and ephemeral tunnel URLs get treated as durable product endpoints.

Upstream documents `http://localhost:20128` as the local server and describes tunnels for OAuth
callbacks, sharing a local instance, and mobile/cross-network testing. It also documents that quick
(`trycloudflare.com`) URLs are temporary, change on restart, and are not automatically restored.

## Decision

> **OmniRoute Local is the workstation runtime. Tunnels connect protected cloud agents and models to
> explicitly approved services. The Spine provides the context, policy, memory and truth layer
> everywhere.**

A tunnel changes **network reachability**. It does not change **context authority**.

```
                  ┌────────────────────────────┐
                  │   SpineWorkspace Spine       │
                  │ canonical business context  │
                  │ memory · governance · audit │
                  └──────────────┬─────────────┘
                       authenticated Spine APIs
      ┌──────────────────────────┴──────────────────────────┐
      ▼                                                     ▼
Local development                                      Cloud operations
Mac / workstation                                     cloud agents / models
OmniRoute Local (127.0.0.1:20128)                     remote agent runners
local MCP clients · dev agents                        cloud workflows · CI
      └──────────── secure tunnel / private link ───────────┘
                                 ▼
                   mcp.spineworkspace.com / API gateway
```

## Local runtime responsibilities

Local provider configuration and development credentials; model testing, comparison and routing
experiments; local MCP client integration (Cursor, Claude Code, Codex, Kiro); local A2A and agent
workflow testing; SpineWorkspace bundle/plugin development; calls to **development or staging** Spine
APIs; debugging tool schemas, context construction, task traces and evaluation results; short-lived
development tunnels only when an OAuth provider or cloud agent requires a reachable callback.

## Tunnel policy

**Appropriate:** OAuth redirect/callback flows needing a public URL; a cloud-hosted agent that must
reach a local development MCP endpoint; remote model/provider callbacks to a dev environment;
cross-network testing from mobile or another machine; a temporary Customer-Zero integration test; a
private deployed runtime with no public inbound port.

**Not appropriate:** permanently exposing a developer laptop as production infrastructure;
publishing the local dashboard; exposing generic runtime administration tools to customers; using an
ephemeral `trycloudflare.com` URL as the durable endpoint for `mcp.spineworkspace.com`; treating tunnel
access as a substitute for tenant authorization, business policy, or governed action controls.

## Production cloud pattern

Stable owned edge endpoint; runtime origin stays private. Use a **named** remote tunnel run by
`cloudflared` on the origin — not an ephemeral quick tunnel.

```
Cloud agent / client
   │ HTTPS + identity token
   ▼
mcp.spineworkspace.com        ← Cloudflare Access / WAF / rate limits
   │ named Cloudflare Tunnel or private network
   ▼
SpineWorkspace-owned runtime service
   ├── iw_spine_tools_mcp        ├── model/runtime adapter
   ├── A2A task gateway          └── policy-aware tool middleware
   ▼
Spine Context API → canonical business contextual memory
```

## Context sequence is posture-independent

Whether the request originates on the Mac, in a cloud agent, or at a remote model service:

```
Request
  → Spine resolves tenant / principal / purpose / scope
  → Spine assembles a bounded business-context bundle
  → runtime routes the model and executes tools/agents
  → outputs recorded as evidence
  → Spine verifies, governs and reconciles durable outcomes
```

## Minimum security rules

- Bind local runtime to loopback by default (`127.0.0.1`), not a LAN or public interface.
- Keep dashboards and administrative APIs private; separate them from any MCP/API route reachable
  from cloud.
- Use named Cloudflare Tunnels and stable hostnames for durable connectivity.
- Put Cloudflare Access, service tokens and origin authentication in front of exposed services.
- Validate the Spine context envelope (ADR-03) at MCP/A2A middleware **before** any business-context
  read or action.
- Narrowly scoped, short-lived credentials for cloud agents.
- Expose only curated `iw_*` product tools to cloud agents; never raw runtime-admin tools
  (per ADR-02's two-catalog rule).
- Log correlation ID, tenant, principal, tool/agent, model route and outcome to Spine-controlled
  audit infrastructure.
- Prefer private networking (Tailscale/WireGuard) or service-to-service identity for internal cloud
  agents; reserve public tunnel exposure for explicit edge cases.

## Consequences

- The current local instance listens on `*:20128` (verified: `TCP *:20128 (LISTEN)`), not loopback.
  Rebinding to `127.0.0.1` is a P0 hardening item before any tunnel is opened.
- ADR-02's acceptance table gains: local runtime is loopback-bound; the public hostname is a named
  tunnel, not ephemeral; admin tools are unreachable from the cloud catalog.
- Development tunnels are treated as disposable. No product configuration, client integration or
  documentation may reference a quick-tunnel hostname.
- Local development targets dev/staging Spine APIs by default; pointing a workstation runtime at
  production Spine requires the same envelope, scope and audit path as cloud.

## Sources

- [OmniRoute Tunnels Guide](https://github.com/diegosouzapw/OmniRoute/wiki/Tunnels-Guide)
- [OmniRoute User Guide](https://github.com/diegosouzapw/OmniRoute/wiki/User-Guide) (quick-tunnel URLs are temporary)
- [OmniRoute Remote Mode](https://github.com/diegosouzapw/OmniRoute/blob/main/docs/guides/REMOTE-MODE.md)
- [Cloudflare Tunnel](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/)
- [Create a remote tunnel](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/get-started/create-remote-tunnel/)

_Content from external sources was rephrased for compliance with licensing restrictions._
