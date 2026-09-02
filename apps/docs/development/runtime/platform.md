<!-- DOCUMENT CLASS: DEVELOPMENT | SOURCE: 30_PLATFORM_RUNTIME_AND_INFRASTRUCTURE.md -->

# IntegrateWise Platform Runtime & Infrastructure

## Platform responsibility

IntegrateWise provides the substrate required to run SpineWorkspace:

```text
Identity
Connectivity
AI
Execution
Communication
Governance
Infrastructure
Observability
Metering
Routing
```

## Runtime

Primary implementation direction:

- TypeScript;
- JavaScript / Node.js;
- Cloudflare Workers;
- durable execution;
- queues;
- workflows;
- storage;
- edge services.

## Infrastructure separation

Conceptually separate:

```text
Control Plane
Operational Plane
Product Plane
```

The user product should not become dependent on operator UI implementation.

## Runtime components

```text
Gateway
Spine
Context
Projection
Twin
Triage
Agents
Workflows
Hermes
Connectors
MCP
Queues
Durable Objects
Observability
```

Physical providers may evolve behind contracts.
