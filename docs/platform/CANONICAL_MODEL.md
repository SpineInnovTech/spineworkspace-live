# IntegrateWise — Final Canonical Model

Status: CANONICAL — Supersedes all prior decks, specs, and architectural documents.
Owner: IntegrateWise Platform
Last Verified: 2026-07-25

---

## 1. Final definition

> **IntegrateWise is operational continuity infrastructure that connects an organisation's tools, AI systems, data and work through one governed Spine Network, then projects the right entities, context, memory and capabilities into a role-aware User Workbench.**

The user experiences:

```
ONE CONNECTED ECOSYSTEM
        +
ONE USER WORKBENCH
        +
ONE TWIN
```

The platform underneath maintains:

```
SPINE
MEMORY
PROJECTION
GOVERNANCE
CAPABILITIES
EXECUTION
CONTINUITY
```

---

## 2. The complete model

```
                          EXTERNAL ECOSYSTEM

     SaaS Tools · Databases · Files · MCP · AI Providers · Internal APIs
                                  │
                                  ▼
                    ONE AUTH-TO-ECOSYSTEM
                                  │
                                  ▼
                     INTEGRATION MANAGER
                                  │
            ┌─────────────────────┼─────────────────────┐
            │                     │                     │
            ▼                     ▼                     ▼
       API Connectors           MCP               AI Connectors
            │                     │                     │
            └──────────────┬──────┴──────┬──────────────┘
                           │             │
                           ▼             ▼
                     API Wrappers    Webhooks / Events
                           │             │
                           └──────┬──────┘
                                  ▼
                       WORKSPACE ACTIVATION
                                  │
                                  ▼
                         LOADER RUNTIME
                                  │
                  ┌───────────────┼───────────────┐
                  ▼               ▼               ▼
               FLOW A          FLOW B          FLOW C
             Structured      Unstructured     AI Context
                  │               │               │
                  └───────────────┼───────────────┘
                                  ▼
                         NORMALIZATION
                                  │
                                  ▼
                         ADAPTIVE SPINE
                                  │
           ┌──────────────────────┼──────────────────────┐
           ▼                      ▼                      ▼
       Operational            Knowledge             Memory
          Truth              & Evidence            Continuity
           │                      │                      │
           └──────────────────────┼──────────────────────┘
                                  ▼
                        PROJECTION ENGINE
                                  │
                                  ▼
                         USER WORKBENCH
                                  │
                   ┌──────────────┴──────────────┐
                   ▼                             ▼
                 USER                           TWIN
                   │                             │
                   └──────────────┬──────────────┘
                                  ▼
                         CAPABILITY FABRIC
                                  │
                                  ▼
                            GOVERNANCE
                                  │
                                  ▼
                              HERMES
                                  │
                                  ▼
                      EXECUTION PROVIDERS
                                  │
                API · MCP · Agent · Browser · Human
                                  │
                                  ▼
                              OUTCOME
                                  │
                                  ▼
                    SYNC + RECONCILIATION
                                  │
                                  ▼
                         CONTINUITY PIPELINE
                                  │
                                  └──────────► SPINE
```

---

## 3. The Core Spine

The Spine is one logical system with four canonical partitions.

### 3.1 Flow A — Structured operational data

Flow A contains structured records from operational systems.

```
CRM
Support
Billing
Finance
Projects
Tasks
Product telemetry
HR
ITSM
Sales
Marketing
Procurement
Engineering
```

It produces:

```
Entities
Tuples
Fields
Relationships
Metrics
Events
Statuses
Ownership
Lifecycle state
Operational history
```

Examples:

```
Account
Contact
Opportunity
Ticket
Project
Task
Invoice
Subscription
Campaign
Incident
Employee
Contract
```

Flow A is the primary structured substrate of the Workbench.

### 3.2 Flow B — Unstructured context

Flow B contains communications, documents and attachments.

```
Email
Slack
Teams
Chat
Calls
Meetings
Documents
Notes
Files
Transcripts
Knowledge bases
Images
Audio
Video
```

It produces:

```
Threads
Messages
Documents
Attachments
Chunks
Embeddings
Semantic references
Extracted context
Entity links
```

Flow B is not a separate application. It enriches Flow A entities.

```
Account
+
Email thread
+
QBR deck
+
Support conversation
+
Call transcript
=
Account continuity
```

### 3.3 Flow C — AI continuity

Flow C contains AI-generated and AI-mediated context.

```
Twin conversations
ChatGPT sessions
Claude sessions
Perplexity research
Agent outputs
AI proposals
Tool calls
Generated artefacts
Model observations
```

It produces:

```
Session logs
AI messages
Plans
Proposals
Evidence references
Candidate memory
Candidate knowledge
Candidate decisions
Agent outcomes
Model provenance
```

Flow C never writes directly into operational truth.

```
AI output
→ Brainstorming / session layer
→ Triage
→ Candidate
→ Governance
→ Promotion or rejection
```

### 3.4 Platform partition

The Platform partition contains:

```
Identity
Tenant
Workspace
Role
Department
Industry
Permissions
Configuration
Connectors
Connections
Credentials references
Capabilities
Policies
Approvals
Executions
Schedules
Sync state
Audit
Observability
Billing
Entitlements
```

---

## 4. Stable schema, variable projections

> **The Core Spine schema remains stable. The user-facing schema varies through projection.**

The platform must not create a new physical database model for every combination of:

```
Role × Department × Industry × Connector
```

Instead:

```
Core Spine
+
Projection configuration
=
User Workbench
```

### Projection dimensions

```
User
Role
Department
Industry
Connector category
Active entity
Current objective
Permissions
Tenant policy
Available capabilities
Data freshness
```

### Canonical formula

```
STABLE CORE SPINE
        +
ROLE
        +
DEPARTMENT
        +
INDUSTRY
        +
CONNECTOR CATEGORY
        +
ACTIVE CONTEXT
        +
POLICY
        =
PROJECTED USER WORKBENCH
```

---

## 5. The User Workbench

> **The operational hub of every department, composed from cross-category structured data, unstructured context, governed memory and authorised capabilities.**

It is not: A dashboard, static departmental application, disconnected modules, permanent AI sidebar.

It is: Tables, Entity views, Queues, Timelines, Boards, Calendars, Documents, Context, Actions, Approvals, Twin interaction.

---

## 6. Projection tables

The projection system is configuration-driven.

```
projection_profiles
projection_entities
projection_fields
projection_views
projection_columns
projection_filters
projection_grouping
projection_metrics
projection_templates
projection_capabilities
projection_memory_scopes
projection_ai_context_rules
projection_navigation
```

### Resolution order

```
Global base
→ Department projection
→ Industry overlay
→ Role overlay
→ Connector availability
→ Tenant override
→ User preference
→ Governance filter
→ Final Workbench
```

---

## 7. Connector model

Four distinct paths:

| Path              | Responsibility                                           |
| ----------------- | -------------------------------------------------------- |
| **API Connector** | Connect an external operational system                   |
| **MCP**           | Discover and invoke tools, resources and prompts         |
| **AI Connector**  | Connect intelligence providers and AI runtimes           |
| **API Wrapper**   | Convert an endpoint, function or workflow into a governed capability |

### Connector activation

```
Install connector
→ Authenticate
→ Classify category
→ Discover schema
→ Register field mappings
→ Activate ingestion
→ Activate relevant signals
→ Register capabilities
→ Hydrate data
→ Recompile projections
```

---

## 8. Spine Network

The Spine Network is the connected operational ecosystem.

Its value compounds:

```
More sources
→ More evidence
→ Better identity resolution
→ Richer relationships
→ Better projections
→ Better Twin context
→ Better decisions
```

---

## 9. One Auth-to-Ecosystem

```
Identity
→ Tenant resolution
→ Workspace resolution
→ Connection resolution
→ Runtime activation
```

---

## 10. Workspace Activation

```
Configuration declares
Integration discovers
Activation binds
Projection composes
Workbench renders
```

---

## 11. Loader and Normalizer

### Loader paths

```
Creamy load → Full load → Delta load → Webhooks → CDC → Polling → Streams → File ingestion → Recovery replay
```

### Normalizer stages

```
Analyze → Classify → Filter → Refine → Extract → Validate → Sanity Check → Identity Resolution → Sectorize
```

AI can assist schema discovery and mapping. AI must not replace deterministic validation and canonical writing.

---

## 12. Evidence and provenance

Two universal structures:

- **`source_links`** — connects entities and operational state to original sources
- **`intelligence_evidence`** — connects AI outputs to the exact evidence retrieved or used

> **No AI-originated canonical write is complete without source lineage.**

---

## 13. Memory model

| State plane       | Owns                                   |
| ----------------- | -------------------------------------- |
| **Spine**         | Operational truth                      |
| **Twin Memory**   | Durable user/Twin continuity           |
| **Session Logs**  | Conversation and interaction history   |
| **Audit Logs**    | Authority, execution and accountability|
| **Knowledge**     | Retrievable documents and semantic content |
| **Blobs**         | Raw files and artefacts                |
| **Cache**         | Disposable projections and hot state   |
| **Sync State**    | Cursors, retries and convergence       |
| **Runtime State** | Temporary coordination                 |

### Memory scopes

```
User Memory
Work Memory
Organisational Memory
Entity Memory
Decision Memory
Outcome Memory
Agent Memory
```

### Memory promotion

```
Conversation / event
→ Triage
→ Candidate memory
→ Evidence
→ Review
→ Approval
→ Promotion
```

The Twin is not the memory writer. Triage and Governance control promotion.

---

## 14. Twin

The Twin is the user's cognitive orchestrator.

It observes, orients, reasons, explains, plans, proposes, delegates, monitors, follows up.

It does NOT: own models, own credentials, write canonical truth, approve its own actions, execute provider mutations directly, promote organisational memory directly.

The Twin consumes: Projected Workbench, Spine context, Memory, Knowledge, Evidence, Signals, Capabilities, Policy.

---

## 15. Workbench interaction grammar

| OODA        | User control          | Meaning                                         |
| ----------- | --------------------- | ----------------------------------------------- |
| **Observe** | Store in Spine        | Capture truth or submit it for governed storage |
| **Orient**  | Ask Your Twin         | Understand context                              |
| **Decide**  | Assign Your Twin      | Delegate analysis or preparation                |
| **Act**     | Approve Twin's Action | Authorise consequential execution               |

```
Store → Ask → Assign → Approve
```

The Twin never gets an unrestricted Act button.

---

## 16. Capability Fabric

> **What can be done, and through which valid execution path?**

Every capability declares: Inputs, Outputs, Required scopes, Applicable entities, Risk, Approval requirement, Execution adapter, Sync mode, Idempotency, Evidence requirement.

The Workbench displays only capabilities that are: Available, Activated, Authorised, Context-valid, Policy-valid.

---

## 17. Governance

> **May this action happen, under whose authority, and with what evidence?**

Returns: Allow read, Allow low-risk internal operation, Require approval, Require stronger authentication, Require more evidence, Deny.

### Final authority rule

```
Twin proposes
Governance evaluates
Human approves where consequential
Hermes executes
```

Confidence informs routing, not authority.

---

## 18. Hermes

Hermes is the execution coordinator.

It receives: Approved plan, Capability, Context, Authority token, Execution route.

It coordinates: API calls, MCP calls, Agent calls, Browser execution, Workflows, Human tasks, Retries, Compensation, Verification.

Hermes does not decide business intent. Hermes does not approve. Hermes does not own canonical truth.

---

## 19. Continuity Fabric

```
Observed
→ Oriented
→ Proposed
→ Waiting for approval
→ Approved
→ Scheduled
→ Executing
→ Verifying
→ Reconciling
→ Completed
```

---

## 20. Execution and sync

### Execution paths

```
Local-first → API-direct → MCP → Agent → Browser → Human → Deferred → Scheduled → Batch
```

### Sync modes

```
Immediate → Deferred → Batch → Scheduled → Event-driven → Reconciliation
```

### Truth confirmation rule

```
Execute → Observe provider outcome → Re-ingest → Normalize → Verify → Promote canonical state
```

---

## 21. The final continuity loop

```
CONNECT → LOAD → NORMALIZE → RESOLVE → STORE → PROJECT → OBSERVE → ORIENT → PROPOSE → GOVERN → APPROVE → EXECUTE → VERIFY → RECONCILE → REMEMBER → REHYDRATE → REPEAT
```

From the user's perspective:

```
SEE → UNDERSTAND → DECIDE → APPROVE → ACT → REMEMBER
```

---

## 22. What is no longer canonical

- 16 named agents as the primary product architecture
- 21 Hubs as separate applications
- Atlas Spine as a separate older model
- Different physical schemas per role or connector
- AI directly writing truth
- Automatic execution based only on model confidence
- OpenWebUI as the Twin runtime
- Nango as the identity of the whole Integration Manager
- Dashboards as the Workbench
- Static departmental applications
- Direct database access from Workbench components
- Direct execution from Twin
- Connector installation permanently adding arbitrary columns
- AI chat transcripts directly becoming organisational memory

Agents, hubs, providers and infrastructure remain implementation options underneath the stable canon.

---

## 23. Final product formula

```
INTEGRATEWISE

ONE AUTH-TO-ECOSYSTEM
+
INTEGRATION MANAGER
+
SPINE NETWORK
+
FLOW A / FLOW B / FLOW C
+
ADAPTIVE SPINE
+
MEMORY + KNOWLEDGE + EVIDENCE
+
PROJECTION ENGINE
+
ROLE-AWARE USER WORKBENCH
+
TWIN
+
CAPABILITY FABRIC
+
GOVERNANCE
+
HERMES
+
CONTINUITY FABRIC

=

OPERATIONAL CONTINUITY INFRASTRUCTURE
WITH GOVERNED INTELLIGENCE
```

---

## Final sentence

> **IntegrateWise connects an organisation's ecosystem once, converts fragmented operational data, communication and AI context into a governed Spine, projects the right work into a role-aware User Workbench, lets the Twin reason and propose in context, and uses Capability Fabric, Governance, Hermes and Continuity Fabric to execute, verify, remember and continue the work without losing context.**
