# IntegrateWise Canonical Architecture v2.1

## Architecture Summary

```
CONSUMERS
  ↓
CONTINUITY BRIDGE
  ↓
CONTINUITY KERNEL
  ↓
PROVIDER FABRIC
```

---

## Continuity Bridge

The ecosystem's public interface. Exposes:
- Identity
- Authentication
- Discovery
- Projection
- Capability routing
- Governance entry
- Event routing

---

## Continuity Kernel

The internal continuity substrate. Contains:
- Adaptive Spine (canonical truth)
- Memory (compounding context)
- Knowledge (extracted structure)
- Context (situational state)
- Capability Engine (orchestration)
- Governance (policy & approval)
- Workflow (execution)
- Continuity Engine (synchronization)

---

## Provider Fabric

External execution layer:
- SaaS providers, databases, APIs, queues, agents, runtimes

Not part of public contract.

---

## Monorepo Shape

```
integratewise/
  apps/                    # Thin consumer surfaces
    marketing/
    workspace/
    core-engine/
    ai-workspace/
    admin/
    mobile/
  packages/                # Shared SDK & types
    ui/
    auth/
    api-client/            # Gateway SDK (complete)
    sdk/
    mcp/
    shared-types/
    entities/
    schemas/
    hooks/
    config/
    utils/
    permissions/
    feature-flags/
  services/                # Backend capabilities
    gateway/               # Continuity Bridge
    ingestion/
    cognition/
    memory/
    governance/
    connectors/
  infra/                   # Deployment & IaC
  docs/                    # Documentation (LOCKED)
```

---

## Dependency Rules

- Apps depend on packages and bridge contracts
- Packages depend on shared types and utilities
- Services expose capabilities through the kernel
- Nothing in consumers imports internal service topology
- Shared logic used by multiple apps belongs in a package
