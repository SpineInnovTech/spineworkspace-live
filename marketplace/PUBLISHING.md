# Connector Marketplace Publishing

## Publication model

SpineWorkspace publishes two channel-native artifacts under the
**Spine Network** distribution identity. These are channel-native packages of
one public product and one logical MCP server, not two separately installed
business tools. The currently ratified public surface contains 29 semantic tools
shared with the runtime manifest. Additional Bridge, memory and orchestration
operations join this contract only after scoped authorization and verification.

Customer Zero-first implementation, external promotion and the two Product
repository profiles are governed by
[`CUSTOMER_ZERO_TO_EXTERNAL_PRODUCT_AND_MARKETPLACE_SPEC.md`](../docs/architecture/CUSTOMER_ZERO_TO_EXTERNAL_PRODUCT_AND_MARKETPLACE_SPEC.md).
The implementation handoffs are
[`CUSTOMER_ZERO_HOSTED_PLUGIN_CODE_BRIEF.md`](../docs/architecture/CUSTOMER_ZERO_HOSTED_PLUGIN_CODE_BRIEF.md)
for the embedded Plugin and
[`BROWSER_FRONTEND_AND_MCP_PRODUCT_CODE_BRIEF.md`](../docs/architecture/BROWSER_FRONTEND_AND_MCP_PRODUCT_CODE_BRIEF.md)
for the MCP-connected browser Workbench.

| Surface                        | Purpose                                                                                                                     | Current action                                                                                                 |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Plugin Marketplace / Directory | Publish **Spine Network Plugin** as an MCP-backed app with a focused embedded UI, workflow skills and optional templates | Submit the Plugin package, host UI resources, OAuth/consent flow and reviewer evidence                         |
| MCP Marketplace / Registry     | Publish **Spine Network MCP** with the governed Spine Network public contract                                                     | Publish the remote MCP package with text/JSON fallback, optional widgets and browser Workbench launch metadata |
| SpineWorkspace `/marketplace`   | Customer discovery, activation, publication state, and connection state                                                     | Published by this codebase                                                                                     |
| Tool/developer marketplaces    | Vercel, Notion, Coda, GitHub and compatible hosts                                                                           | Publish the native IW package and inbound connector only when host semantics require it                        |

## One public network, modular capabilities

Spine Network combines the **product entry** for Spine Tools, context and
continuity under one marketplace identity. The existing 29-tool server includes
public continuity/memory/Twin operations; it must not silently add the internal
`project_context`, `relay_state`, `handoff_agent`, `delegate_action`, provider
credentials, arbitrary ADK actions or execution internals to the public listing.

To add public Bridge/handoff or orchestration operations:
1. Define purpose-, actor-, tenant-, target-, field-scope-, grant- and expiry-bound input contracts, output minimization, policy/approval controls and audit receipts.
2. Implement server-verified authority, tests for cross-tenant and revoked/expired grants, and runtime proof on TEST.
3. Ratify the expanded public catalog; update MCP tool code, scope/profile filtering, `server.json`, marketplace metadata, SDK/CLI parity and release checks together.
4. Publish one Spine Network listing per compatible host marketplace only after the host-specific review gate.

ADK, model routing, Twin orchestration, Hermes and internal capability selection
remain **behind** public, task-oriented operations. A unified marketplace product
does not grant hosts privileged access to these internal runtimes.

## Owned marketplace

The page and API are deployed with the web application:

- UI: `/marketplace`
- Catalog API: `/api/marketplace/catalog`
- Stable manifest: `/marketplace/index.json`
- Legacy redirect: `/marketplace/spine`

The connector package catalog proves that an implementation exists in code. The Spine connector registry separately proves that the connector has been published for activation. This produces two truthful states:

- `available`: the Spine registry permits activation.
- `preview`: connector implementation metadata exists in code but has not passed the operational publication gate.

## Plugin host surface

When the user installs **Spine Network Plugin** inside ChatGPT or another
compatible AI host, the host may render an IW MCP App UI. That surface is
focused: the host remains the conversation and agent controller, and the IW
surface is the governed control interface.

The Plugin UI is sandboxed. It cannot inspect the host DOM, cookies, local
storage, private app registry or unrelated credentials. Applications already
connected to the host participate only through host composition, an explicit
delegated capability binding or a direct IW Connector Marketplace connection.

## MCP and browser surface

When the user connects **Spine Network MCP** from an MCP registry or client,
the client receives the currently ratified 29-tool contract. Ordinary clients use text/JSON,
compatible clients may render focused widgets, and **Open Workbench** launches
the complete browser-based SpineWorkspace product.

Before any MCP publication, prepare:

- verified SpineWorkspace business identity and Apps Management write access
- public MCP server URL, domain verification access, authentication details, CSP, and accurate tool metadata
- `readOnlyHint`, `openWorldHint`, and `destructiveHint` annotations for every tool
- listing name, descriptions, logo, category, website, support URL, privacy policy, and terms
- starter prompts, five positive tests, three negative tests, country availability, and release notes

Submission and approval are completed through the appropriate Plugin Directory
submission flow for **Spine Network Plugin**, and through the MCP registry
publish flow for **Spine Network MCP**.

## Official MCP Registry

The official MCP Registry is currently in preview and publishes server metadata, not the server artifact. The SpineWorkspace MCP runtime must first have a versioned package or valid remote-server declaration. Registry publication then requires:

1. A verified MCP name under an authorized namespace.
2. A schema-valid `server.json` matching the released server version.
3. Publisher authentication through GitHub or DNS.
4. `mcp-publisher publish` and verification through the registry API.

Do not publish a speculative `server.json` from the web marketplace. The manifest belongs with the actual MCP server package or runtime so its transport, authentication, version, and endpoint remain accurate.

## Release gate

Before changing a connector from `preview` to `available`:

- authentication flow is verified
- scopes and capability annotations are documented
- read/write behavior is classified
- revocation and credential ownership are confirmed
- ingestion and write-back paths have tests
- governance and audit events are emitted
- health checks and operational ownership are assigned

## Official references

- OpenAI plugin discovery: <https://help.openai.com/en/articles/20001256-plugins-in-codex>
- OpenAI plugin packaging: <https://developers.openai.com/plugins/build/plugins>
- OpenAI submission flow: <https://developers.openai.com/plugins/deploy/submission>
- OpenAI MCP review requirements: <https://developers.openai.com/plugins/deploy/app-review>
- Official MCP Registry: <https://registry.modelcontextprotocol.io/>
- MCP Registry publishing quickstart: <https://modelcontextprotocol.io/registry/quickstart>
