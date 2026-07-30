# IntegrateWise — Customer Zero and External Product Compatibility Note

**Status:** Superseded compatibility pointer  
**Updated:** 2026-07-31  
**Governing publication contract:**
[`architecture/IW_SPINE_NETWORK_PLUGIN_AND_MCP_MARKETPLACE_CONTRACT.md`](architecture/IW_SPINE_NETWORK_PLUGIN_AND_MCP_MARKETPLACE_CONTRACT.md)  
**Governing Customer Zero promotion contract:**
[`architecture/CUSTOMER_ZERO_TO_EXTERNAL_PRODUCT_AND_MARKETPLACE_SPEC.md`](architecture/CUSTOMER_ZERO_TO_EXTERNAL_PRODUCT_AND_MARKETPLACE_SPEC.md)

This file previously described a single MCP-only marketplace artifact. That
model is superseded. Do not use the old one-artifact or simulated-activation
language.

## Locked publication model

IntegrateWise publishes **two channel-native artifacts** backed by one governed
Platform and one exact 19-tool public semantic contract:

| Distribution lane | Published artifact | Primary experience |
| --- | --- | --- |
| Plugin marketplace / directory | **IW-Spine-Network Plugin** | A host-integrated, MCP-backed control surface rendered inside ChatGPT, Codex or another compatible AI host. The host remains the conversation and agent controller. |
| MCP marketplace / registry | **IW-Spine-Network MCP** | The remote **IW Spine Tools** MCP package, with text/JSON fallback, optional focused widgets, and a launch path to the full standalone browser Workbench. |

The public display name is **IntegrateWise Spine Network**. The listing alias is
**IW-Spine-Network**, the technical identifier is `iw-spine-network`, and the
public MCP tool surface is **IW Spine Tools**. “IW Continuity Bridge” is not a
public product or listing name.

## Shared runtime rule

Both artifacts use the same deployed IntegrateWise Platform:

```text
Marketplace installation or connection
→ IntegrateWise identity and consent
→ Gateway tenant/workspace/membership resolution
→ Activation profile application
→ Operational Spine and Connector discovery
→ Projection and Capability contracts
→ Governance approval
→ Hermes execution
→ outcome reconciliation and governed promotion
```

The two marketplace packages do not create separate truth stores, credentials,
tool semantics, governance paths or internal service copies.

## Customer Zero relationship

Customer Zero is the production reference activation profile. It proves the
runtime, UI, connector, approval and reconciliation path that external tenants
receive.

External installation creates or resolves an isolated customer tenant and
applies the same versioned activation profile. It does **not** copy or share
Customer Zero data, credentials, memory, queues, caches, evidence or audit
history.

“Quick deploy” means rapid tenant activation, configuration compilation,
connection discovery and host/browser surface instantiation. The default model
uses shared stateless Platform services with strict tenant isolation; a separate
physical stack is provisioned only when an approved isolation policy requires
it.

## Plugin marketplace behavior

```text
User installs IW-Spine-Network Plugin
→ host/workspace policy permits installation
→ user connects IntegrateWise and completes consent
→ Gateway resolves or creates the isolated tenant/workspace
→ Activation applies the Customer Zero-proven profile
→ authorised direct and delegated capabilities are discovered
→ host renders the focused IntegrateWise control surface
→ host invokes declared IW Spine Tools through the governed bridge
```

When ChatGPT is the host, ChatGPT controls the conversation and selects declared
tools. The IntegrateWise surface provides work context, connected-source status,
search/pickers, proposals, approvals, progress and Workbench launch.

The surface is a sandboxed host UI resource, not a DOM patch or browser
extension. It cannot read host cookies, local storage, private app registries or
credentials.

Applications already connected to the host can participate only through:

1. host composition within the permitted conversation/session;
2. an explicit host-delegated capability binding; or
3. a direct IntegrateWise connector installed through Integration Manager.

IntegrateWise never scrapes or automatically inherits host credentials.

## MCP marketplace behavior

```text
User connects IW-Spine-Network MCP
→ completes IntegrateWise authentication, tenant selection and consent
→ receives the exact 19-tool IW Spine Tools catalog
→ uses text/JSON in an ordinary MCP client
→ uses focused widgets where the host supports them
→ launches the full browser Workbench for complete operations
```

The standalone Workbench does not depend on ChatGPT. It uses the same Gateway,
Spine, connector, capability, governance and execution contracts.

## Connector and MCP Pool distinction

```text
IW-Spine-Network Plugin = embedded AI-host product surface
IW-Spine-Network MCP    = remote public MCP + browser Workbench entry
Connector Marketplace  = in-product provider connection tray
MCP Pool                = internal Operational Spine Capability Fabric
```

The internal MCP Pool, provider credentials, raw provider tools and internal
service topology are never published as the public MCP package.

## Real-state rule

Customer Zero and Production must use real identity, installation, tenant,
connector, sync, projection and governance responses. No mock, fake, seeded or
simulated success may substitute for a missing Platform contract.

The UI must render truthful states such as:

```text
pending · identity_required · workspace_required · consent_required
binding · hydrating · active · partial · degraded · failed · revoked
unavailable
```

Historical frontend-only simulation guidance is superseded by this rule.
