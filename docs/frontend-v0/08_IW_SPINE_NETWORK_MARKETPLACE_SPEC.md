# 08 — IW-Spine-Network Marketplace Specification

**Status:** Active frontend handoff  
**Governing contract:**
[`../architecture/IW_SPINE_NETWORK_PLUGIN_AND_MCP_MARKETPLACE_CONTRACT.md`](../architecture/IW_SPINE_NETWORK_PLUGIN_AND_MCP_MARKETPLACE_CONTRACT.md)

## Product identity

The public display name is **IntegrateWise Spine Network**. The listing alias is
**IW-Spine-Network**, the technical identifier is `iw-spine-network`, and the
public MCP surface is **IW Spine Tools**.

It has two marketplace artifacts:

| Lane | Artifact | Surface |
| --- | --- | --- |
| Plugin marketplace/directory | **IW-Spine-Network Plugin** | MCP-backed app with a focused embedded host UI, workflow skills and optional templates |
| MCP marketplace/registry | **IW-Spine-Network MCP** | Remote exact 19-tool MCP, text/JSON fallback, optional focused widgets and the full browser Workbench |

Users never install Loader, Normalizer, Triage, Projection Engine, Governance,
Hermes, credentials or the internal MCP Pool.

## Shared runtime

Both packages use one Platform and one governed runtime:

```text
Marketplace identity and consent
→ Gateway tenant/workspace/membership resolution
→ Activation profile
→ Operational Spine
→ Connector and Capability discovery
→ Projection / Context
→ Governance approval
→ Hermes execution
→ outcome reconciliation and governed promotion
```

Customer Zero is the production reference activation profile. External
installation creates or resolves an isolated customer tenant and applies the
same versioned profile without copying Customer Zero data, credentials, memory,
queues, caches, evidence or audit history.

## Plugin marketplace experience

```text
Plugin Directory
→ Install IW-Spine-Network Plugin
→ host/workspace permission check
→ connect IntegrateWise and complete consent
→ Gateway resolves or creates isolated customer tenant/workspace
→ Activation applies Customer Zero-proven reference profile
→ discover authorised direct and explicitly delegated capabilities
→ render embedded IntegrateWise control surface
```

The embedded surface is a sandboxed host UI resource, not a browser/DOM patch.
It may show:

- active work and context summary;
- connected-source/network status;
- searchable entity or work picker;
- capability/action picker;
- exact proposal, evidence and approval confirmation;
- governed execution progress;
- **Open Workbench**.

ChatGPT or another compatible AI host controls conversation and declared tool
orchestration. The IntegrateWise widget sends bounded user intent/context
through the host bridge and calls only declared IW server tools.

If the host has ten or twenty other apps connected, IntegrateWise does not
automatically inherit their credentials or enumerate them. An application can
participate through:

1. permitted host composition in the current conversation/session;
2. an explicit host-delegated capability binding; or
3. a direct connector through IntegrateWise Integration Manager.

A persistent Spine Network binding requires explicit authority and provenance.

## MCP marketplace experience

```text
MCP Marketplace / Registry
→ Connect IW-Spine-Network MCP
→ complete IntegrateWise authentication, tenant selection and consent
→ receive exact 19-tool IW Spine Tools catalog
→ use text/JSON in ordinary MCP clients
→ render focused widgets in compatible clients
→ open full browser Workbench when a complete UI is needed
```

The browser Workbench is the primary standalone control surface and does not
require ChatGPT. It calls Gateway through the one typed frontend client.

## Connector Marketplace distinction

```text
IW-Spine-Network Plugin = embedded AI-host experience
IW-Spine-Network MCP    = remote public MCP + browser Workbench entry
Connector Marketplace  = in-product provider connector tray
Internal MCP Pool       = Customer Zero/Platform operations only
```

## Frontend states

The frontend supports:

- marketplace origin and package type;
- installation/connect/consent state;
- tenant/workspace selection;
- activation profile and progress;
- direct, delegated and host-composed capability origins;
- duplicate-connection provenance and precedence;
- operational, partial, degraded, failed, revoked and unavailable states;
- embedded-widget versus full-Workbench presentation;
- human approval and governed execution status.

## Public copy

### Plugin listing

```text
Name: IntegrateWise Spine Network
Alias: IW-Spine-Network
Type: Plugin with MCP-backed app and interactive UI
Primary action: Install and connect
Promise: Operate connected work through a governed IntegrateWise control surface
         inside the AI host while the host remains the conversation controller.
```

### MCP listing

```text
Name: IntegrateWise Spine Network
Alias: IW-Spine-Network
Type: Remote MCP server + optional focused UI
Technical surface: IW Spine Tools — exactly 19 tools
Primary actions: Connect MCP · Open Workbench
```

## Real-state rule

Customer Zero and Production use real marketplace identity, OAuth, tenant
activation, connection discovery, sync, projections and Platform responses.

No mock, fake, deterministic demo response or simulated success may substitute
for a missing contract. The UI must show the actual `pending`, `partial`,
`degraded`, `failed`, `revoked` or `unavailable` state and provide remediation
where possible.
