# IntegrateWise Platform Specification Suite (00–20)

**Status**: Complete Foundation Suite (July 5, 2026)  
**Version**: 1.0 | **Last Updated**: July 5, 2026

---

## Quick Navigation

| **Section** | **Document** | **Audience** | **Status** |
|---|---|---|---|
| **00** | [Vision & Doctrine](./00-VISION-AND-DOCTRINE.md) | Leadership, Product, All Eng | ✅ Complete |
| **01** | [Platform Architecture](./01-PLATFORM-ARCHITECTURE.md) | All Engineers, Architects | ✅ Complete |
| **02** | [Operational Spine](./02-OPERATIONAL-SPINE.md) | Backend, Data, Query Engineers | ✅ Complete |
| **03** | [Workspace Runtime](./03-WORKSPACE-RUNTIME.md) | Frontend, Backend Engineers | ✅ Complete |
| **04** | [Projection Engine](./04-PROJECTION-ENGINE.md) | Frontend, Twin Engineers | ✅ Complete |
| **05** | [Capability Fabric](./05-CAPABILITY-FABRIC.md) | All Engineers, Product | ✅ Complete |
| **06** | [Twin Runtime](./06-TWIN-RUNTIME.md) | AI/ML, Backend Engineers | ✅ Complete |
| **07** | [Memory System](./07-MEMORY-SYSTEM.md) | Backend, AI/ML Engineers | ✅ Complete |
| **08** | [Connector Framework](./08-CONNECTOR-FRAMEWORK.md) | Integration, Backend Engineers | ✅ Complete |
| **09** | [Governance Engine](./09-GOVERNANCE-ENGINE.md) | Security, Backend, Product | ✅ Complete |
| **10** | [Signal Engine](./10-SIGNAL-ENGINE.md) | Data, Twin, Backend Engineers | ✅ Complete |
| **11** | [Workflow Engine](./11-WORKFLOW-ENGINE.md) | Automation, Backend Engineers | ✅ Complete |
| **12** | [Entity Framework](./12-ENTITY-FRAMEWORK.md) | Data, Backend, Query Engineers | ✅ Complete |
| **13** | [Marketplace](./13-MARKETPLACE.md) | Product, Billing, Operators | ✅ Complete |
| **14** | [Security](./14-SECURITY.md) | Security, Backend, DevOps | ✅ Complete |
| **15** | [Deployment](./15-DEPLOYMENT.md) | DevOps, Backend, SRE | ✅ Complete |
| **16** | [Observability](./16-OBSERVABILITY.md) | DevOps, SRE, All Eng | ✅ Complete |
| **17** | [SDKs](./17-SDKS.md) | Connector Devs, Extension Devs | ✅ Complete |
| **18** | [UI & Design System](./18-UI-DESIGN-SYSTEM.md) | Frontend, Product, Designers | ✅ Complete |
| **19** | [API Contracts](./19-API-CONTRACTS.md) | All Engineers, External Devs | ✅ Complete |
| **20** | [Operations Runbooks](./20-OPERATIONS-RUNBOOKS.md) | Operators, SRE, Leadership | ✅ Complete |

---

## Platform Doctrines (Constants Across All Specs)

These four principles govern all architectural decisions in IntegrateWise:

1. **"Distribution is ingress."**  
   Connectors bring data in; the Spine is the single source of truth. Truth you own. AI you rent. Approval in between.

2. **"The Twin never re-asks for context the Spine already owns."**  
   Every projection must be operationally complete. Observe → Understand → Decide → Execute → Learn (OODA). No context switching.

3. **"Every projection must be operationally complete."**  
   Users never leave workspace to do work. Cross-tool composition (WordPress + GA4 + HubSpot = one unified entity) eliminates friction.

4. **"Capabilities first, CRUD never."**  
   Signal-driven intelligence. In-workspace execution. AI agents sit between humans and systems, deciding what needs approval.

---

## Entity ID Prefixes (Canonical Across Spine)

All entity IDs use a two-character prefix to identify their type and origin:

| **Prefix** | **Entity Type** | **Scope** | **Example** |
|---|---|---|---|
| `tnt_` | Tenant | Global | `tnt_acme-corp` |
| `wsp_` | Workspace | Tenant | `wsp_sales-2024` |
| `usr_` | User | Tenant | `usr_alice@acme.com` |
| `ent_` | Entity (generic) | Workspace | `ent_12345` |
| `rel_` | Relationship | Workspace | `rel_comp-to-contact` |
| `evt_` | Event | Workspace | `evt_deal-closed` |
| `tml_` | Timeline | Workspace | `tml_contact-history` |
| `mem_` | Memory (Twin) | Workspace | `mem_pattern-001` |
| `sig_` | Signal | Workspace | `sig_revenue-at-risk` |
| `cap_` | Capability | Workspace | `cap_close-deal` |
| `con_` | Connector | Tenant | `con_salesforce-prod` |
| `act_` | Activity (Audit) | Workspace | `act_user-approved-deal` |
| `tok_` | Approval Token | Workspace | `tok_gov-chain-001` |
| `mkt_` | Marketplace Item | Global | `mkt_connector-hubspot` |

---

## Runtime Contract Template (Used in All Subsystems)

Every IntegrateWise subsystem defines itself via this runtime contract:

### Section Structure

```
## [Subsystem Name] Runtime Contract

### 1. Responsibilities
What this subsystem owns (data, lifecycle, events).

### 2. Inputs & Outputs
What data enters and exits this subsystem.

### 3. Events (External)
What state transitions trigger upstream notifications.

### 4. APIs
Primary entry points (REST, gRPC, internal).

### 5. State Transitions
Workflow diagram or list of valid state changes.

### 6. Failure Handling
How this subsystem recovers from errors.

### 7. Extension Points
Where external systems can plug in (hooks, events).
```

---

## Reader Audience Map (Who Reads What)

Choose your starting point based on role:

### **New Backend Engineer**
1. [00 Vision & Doctrine](./00-VISION-AND-DOCTRINE.md) — Understand the mission (15 min)
2. [01 Platform Architecture](./01-PLATFORM-ARCHITECTURE.md) — See the reference layers (30 min)
3. [02 Operational Spine](./02-OPERATIONAL-SPINE.md) — Learn entity model and IDs (1 hr)
4. [03 Workspace Runtime](./03-WORKSPACE-RUNTIME.md) — Understand workspace lifecycle (45 min)
5. **Then pick a subsystem**: Connectors? Read 08. Capabilities? Read 05. Signals? Read 10.

### **New Frontend Engineer**
1. [00 Vision & Doctrine](./00-VISION-AND-DOCTRINE.md) — Understand the mission (15 min)
2. [03 Workspace Runtime](./03-WORKSPACE-RUNTIME.md) — Learn workspace context (45 min)
3. [04 Projection Engine](./04-PROJECTION-ENGINE.md) — Understand rendering pipeline (1 hr)
4. [18 UI & Design System](./18-UI-DESIGN-SYSTEM.md) — Study component hierarchy (1 hr)
5. [19 API Contracts](./19-API-CONTRACTS.md) — Learn endpoint conventions (45 min)

### **New AI/Twin Engineer**
1. [00 Vision & Doctrine](./00-VISION-AND-DOCTRINE.md) — Understand mission (15 min)
2. [02 Operational Spine](./02-OPERATIONAL-SPINE.md) — Learn entity model (1 hr)
3. [06 Twin Runtime](./06-TWIN-RUNTIME.md) — Study OODA loop and prompt patterns (1.5 hr)
4. [07 Memory System](./07-MEMORY-SYSTEM.md) — Learn retrieval and promotion (1 hr)
5. [10 Signal Engine](./10-SIGNAL-ENGINE.md) — Understand signal-to-proposal pipeline (1 hr)

### **Product Manager**
1. [00 Vision & Doctrine](./00-VISION-AND-DOCTRINE.md) — Understand mission and doctrines (15 min)
2. [05 Capability Fabric](./05-CAPABILITY-FABRIC.md) — Learn capability model (45 min)
3. [13 Marketplace](./13-MARKETPLACE.md) — Understand extensibility and monetization (1 hr)
4. [04 Projection Engine](./04-PROJECTION-ENGINE.md) — Learn personalization model (30 min)

### **DevOps / SRE**
1. [00 Vision & Doctrine](./00-VISION-AND-DOCTRINE.md) — Understand mission (15 min)
2. [15 Deployment](./15-DEPLOYMENT.md) — Learn infrastructure stack (1.5 hr)
3. [16 Observability](./16-OBSERVABILITY.md) — Study traces, logs, metrics, SLOs (1 hr)
4. [20 Operations Runbooks](./20-OPERATIONS-RUNBOOKS.md) — Learn go-live and incident response (1 hr)

### **Security Engineer**
1. [14 Security](./14-SECURITY.md) — Study zero-trust model and tenant isolation (1 hr)
2. [09 Governance Engine](./09-GOVERNANCE-ENGINE.md) — Learn approval chains and tokens (1 hr)
3. [16 Observability](./16-OBSERVABILITY.md) — Understand audit logging (30 min)
4. [20 Operations Runbooks](./20-OPERATIONS-RUNBOOKS.md) — Incident response procedures (30 min)

### **External Developer (Connector/Extension)**
1. [00 Vision & Doctrine](./00-VISION-AND-DOCTRINE.md) — Understand mission (15 min)
2. [17 SDKs](./17-SDKS.md) — Study available SDKs and patterns (1 hr)
3. [19 API Contracts](./19-API-CONTRACTS.md) — Learn API versioning and error handling (1 hr)
4. [13 Marketplace](./13-MARKETPLACE.md) — Understand listing and monetization (30 min)

### **Operator / Customer Success**
1. [00 Vision & Doctrine](./00-VISION-AND-DOCTRINE.md) — Understand mission (15 min)
2. [20 Operations Runbooks](./20-OPERATIONS-RUNBOOKS.md) — Go-live, onboarding, incident response (1 hr)
3. [13 Marketplace](./13-MARKETPLACE.md) — Manage extensions and SLAs (30 min)
4. [14 Security](./14-SECURITY.md) — Understand security and compliance (30 min)

---

## Subsystem Matrix (What's Defined Where)

This matrix shows which subsystems own which capabilities and where to read about them:

| **System** | **Owns** | **Read Here** | **Depends On** |
|---|---|---|---|
| Spine | Entity graph, timelines, versioning | [02 Operational Spine](./02-OPERATIONAL-SPINE.md) | — |
| Workspace | Context, modules, layouts, persistence | [03 Workspace Runtime](./03-WORKSPACE-RUNTIME.md) | Spine |
| Projection | Rendering pipeline, cursor, pagination | [04 Projection Engine](./04-PROJECTION-ENGINE.md) | Workspace, Spine |
| Capability | Registry, definitions, invocation | [05 Capability Fabric](./05-CAPABILITY-FABRIC.md) | Spine, Governance |
| Twin | OODA loop, context, memory retrieval, proposals | [06 Twin Runtime](./06-TWIN-RUNTIME.md) | Spine, Workspace, Memory, Signal |
| Memory | 8-layer pipeline, promotion queue | [07 Memory System](./07-MEMORY-SYSTEM.md) | Spine, Twin |
| Connector | Lifecycle, adapters, auth, sync | [08 Connector Framework](./08-CONNECTOR-FRAMEWORK.md) | Spine, Signal |
| Governance | Approval chains, tokens, policy engine | [09 Governance Engine](./09-GOVERNANCE-ENGINE.md) | Capability, Workspace |
| Signal | Delta→Signal pipeline, scoring, insights | [10 Signal Engine](./10-SIGNAL-ENGINE.md) | Spine, Connector, Twin |
| Workflow | Deterministic automations, triggers, retries | [11 Workflow Engine](./11-WORKFLOW-ENGINE.md) | Capability, Spine |
| Entity | Types, inheritance, dynamic fields, validation | [12 Entity Framework](./12-ENTITY-FRAMEWORK.md) | Spine |
| Marketplace | Listing, installation, upgrade, billing | [13 Marketplace](./13-MARKETPLACE.md) | Capability, Governance |
| Security | Zero Trust, encryption, RBAC, ABAC | [14 Security](./14-SECURITY.md) | All |
| Deployment | Cloudflare stack, Workers, Queues, D1, KV, R2, DO | [15 Deployment](./15-DEPLOYMENT.md) | All |
| Observability | Traces, logs, metrics, audit, SLOs | [16 Observability](./16-OBSERVABILITY.md) | All |
| SDKs | Connector, Capability, Widget, Extension SDKs | [17 SDKs](./17-SDKS.md) | API Contracts, Marketplace |
| UI/Design | Theme tokens, components, design guidelines | [18 UI & Design System](./18-UI-DESIGN-SYSTEM.md) | Workspace, Projection |
| API | Versioning, errors, pagination, flags | [19 API Contracts](./19-API-CONTRACTS.md) | All subsystems |
| Operations | Go-live, onboarding, incident response, recovery | [20 Operations Runbooks](./20-OPERATIONS-RUNBOOKS.md) | All |

---

## Cross-Reference Quick Links

### **By Topic**

**Data Architecture**
- Entity model: [02 Operational Spine](./02-OPERATIONAL-SPINE.md)
- Entity types: [12 Entity Framework](./12-ENTITY-FRAMEWORK.md)
- Timeline model: [02 Operational Spine](./02-OPERATIONAL-SPINE.md), Section 4
- Relationships: [02 Operational Spine](./02-OPERATIONAL-SPINE.md), Section 5
- Versioning: [02 Operational Spine](./02-OPERATIONAL-SPINE.md), Section 6

**Intelligence**
- OODA loop: [06 Twin Runtime](./06-TWIN-RUNTIME.md), Section 1
- Memory retrieval: [07 Memory System](./07-MEMORY-SYSTEM.md), Section 3
- Signal pipeline: [10 Signal Engine](./10-SIGNAL-ENGINE.md), Section 1
- Proposal generation: [06 Twin Runtime](./06-TWIN-RUNTIME.md), Section 6

**User-Facing**
- Workspace context: [03 Workspace Runtime](./03-WORKSPACE-RUNTIME.md), Section 1
- Rendering pipeline: [04 Projection Engine](./04-PROJECTION-ENGINE.md), Section 1
- Component hierarchy: [18 UI & Design System](./18-UI-DESIGN-SYSTEM.md), Section 3

**Operations & Governance**
- Approval chains: [09 Governance Engine](./09-GOVERNANCE-ENGINE.md), Section 3
- Compliance audit: [16 Observability](./16-OBSERVABILITY.md), Section 4
- Incident response: [20 Operations Runbooks](./20-OPERATIONS-RUNBOOKS.md), Section 3
- Go-live procedure: [20 Operations Runbooks](./20-OPERATIONS-RUNBOOKS.md), Section 1

**Security & Infrastructure**
- Zero Trust model: [14 Security](./14-SECURITY.md), Section 1
- Deployment stack: [15 Deployment](./15-DEPLOYMENT.md), Section 1
- Tenant isolation: [14 Security](./14-SECURITY.md), Section 3

**Integration & Extension**
- Connector lifecycle: [08 Connector Framework](./08-CONNECTOR-FRAMEWORK.md), Section 1
- Capability definition: [05 Capability Fabric](./05-CAPABILITY-FABRIC.md), Section 2
- Marketplace extension: [13 Marketplace](./13-MARKETPLACE.md), Section 1

---

## How to Use This Suite

### **For Understanding a System**
1. Find the system in the **Subsystem Matrix** (above)
2. Click the "Read Here" link to its specification
3. Start with "Responsibilities" and "Inputs & Outputs"
4. Follow cross-references to dependent systems

### **For Contributing Code**
1. Find your subsystem (e.g., "I'm adding a new signal type")
2. Read its "APIs" section to understand entry points
3. Read "State Transitions" to understand valid flows
4. Read "Failure Handling" to understand error cases
5. Check the **Subsystem Matrix** to see what else depends on you

### **For API Integration**
1. Start with [19 API Contracts](./19-API-CONTRACTS.md)
2. Find your endpoint in its "API Reference"
3. Check versioning and error handling
4. Read the related subsystem spec for context

### **For Incident Response**
1. Go to [20 Operations Runbooks](./20-OPERATIONS-RUNBOOKS.md)
2. Find your incident type in Section 3
3. Follow the response procedures
4. Refer to [16 Observability](./16-OBSERVABILITY.md) for logs and traces

---

## Version History

| **Version** | **Date** | **Changes** |
|---|---|---|
| 1.0 | July 5, 2026 | Complete foundation suite: all 20 specs written and linked |

---

## Contributing to This Suite

When updating or adding specifications:

1. **Update the Subsystem Matrix** if you change responsibilities
2. **Update the ID Prefixes table** if you introduce new entity types
3. **Update cross-references** in related specs
4. **Follow the Runtime Contract Template** for consistency
5. **Bump the version** in this Index and the updated spec

---

## Related Documentation

- **Architecture Decisions**: See [01 Platform Architecture](./01-PLATFORM-ARCHITECTURE.md)
- **Existing Docs**: See `/docs/architecture/`, `/docs/internal/`, `/docs/archive/` for historical context
- **Contributing**: See `/CONTRIBUTING.md` for development guidelines
- **Deployment**: See [15 Deployment](./15-DEPLOYMENT.md) and `/DEPLOYMENT.md`

---

**Last Updated**: July 5, 2026  
**Maintained By**: IntegrateWise Engineering  
**License**: Internal (Proprietary)
