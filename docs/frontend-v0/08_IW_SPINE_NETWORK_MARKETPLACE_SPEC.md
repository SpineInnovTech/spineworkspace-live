# 08 — IW-Spine-Network Marketplace Specification

## Product identity

IW-Spine-Network is the single IntegrateWise connector/plugin published in external AI and tool marketplaces.

Users install or connect IW-Spine-Network. They do not install internal services such as Loader, Normalizer, Triage, Projection Engine, Memory services, Capability Fabric, or MCP Pool.

## Marketplace placement

IW-Spine-Network may be published in:

- ChatGPT
- Claude
- Perplexity
- Replit
- Lovable
- Salesforce
- Slack
- Microsoft
- Google Workspace
- GitHub
- Atlassian
- Notion
- Other supported marketplaces

The delivery format may be an app, connector, plugin, MCP-compatible integration, OAuth application, or native marketplace package. The product identity remains IW-Spine-Network.

## External flow

```text
Marketplace discovery
→ Install IW-Spine-Network
→ Authenticate with IntegrateWise
→ Resolve or create workspace
→ Preserve originating marketplace context
→ Preview first connection
→ Resolve role-based Work views
→ Open Workbench
→ Recommend additional connectors
```

## Internal Workbench relationship

IW-Spine-Network is the connector into IntegrateWise.

The in-product Connector Marketplace is where users connect additional applications after the workspace is activated.

```text
External marketplace
→ IW-Spine-Network
→ IntegrateWise Workbench
→ Connector Marketplace
→ Additional applications and tools
```

## Frontend representation

The frontend must provide:

- Featured IW-Spine-Network marketplace card
- Marketplace source badge
- Activation preview
- Originating provider summary
- Workspace and role preview
- Connected/available/attention-required states
- Open Workbench action
- Recommended next connectors

## Customer Zero relationship

Customer Zero uses the same IW-Spine-Network product and the same Connector Marketplace as other users. Customer Zero additionally receives internal operational surfaces such as MCP Pool, AI Models, Agents, Spine Network inspection, Observability, and Deployments.

## MCP distinction

- IW-Spine-Network is the marketplace product.
- MCP is one possible delivery protocol.
- MCP Pool is a Customer Zero operational module.
- Customers do not need to understand or operate MCP Pool.

## Public copy

Name: `IW-Spine-Network`

One-line description:

> Connect your AI, tools, work, and organizational context to one governed operational network.

Primary action:

> Activate Workspace

## UI-only rule

The v0 frontend may simulate installation, activation, and connection states. It must not claim that a real marketplace installation, provider authorization, or data synchronization occurred.
