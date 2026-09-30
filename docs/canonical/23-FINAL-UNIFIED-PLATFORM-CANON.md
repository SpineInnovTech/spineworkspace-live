# SpineWorkspace / SpineWorkspace — Final Unified Platform Canon

**Status:** Architecture freeze
**Date:** 19 September 2026

## 1. Product definition

**SpineWorkspace is a human–AI shared workspace organized around Business Context and Work.**

SpineWorkspace provides the governed platform underneath it.

```text
SpineWorkspace
=
Human Workbench
+ Business Context
+ Work
+ Twin
+ Contextual projections of the Connected Ecosystem


SpineWorkspace Platform
=
Connected Ecosystem Fabric
+ Spine Fabric
+ Capability Fabric
+ One Auth
+ Control Functions
+ Govern / Execution Engine
+ Memory / Knowledge / Storage
+ Model Routing
+ Observe / Reconcile
```

The product is not a collection of isolated AI applications, connector managers, model managers or agent dashboards.

It is one operating system around **Work and Business Context**.

---

# 2. The fundamental architecture

Models, providers, MCP servers, tools and agents are **not** product-level architecture. The user does not interact with "AI Models", model routes, model classes or individual Agents. **The Twin is the AI.** Everything else is implementation underneath the Twin.

```text
                         HUMAN
                           ↕
                    ┌─────────────┐
                    │    TWIN     │
                    │             │
                    │  HERMES v1  │
                    └──────┬──────┘
                           │
              ┌────────────┴────────────┐
              │                         │
         IW DOCTRINES               CONTINUITY
         IW CANONS                  MEMORY
         POLICIES                   HISTORY
         PRINCIPLES                 DECISIONS
         BUSINESS RULES             LEARNING
              │                         │
              └────────────┬────────────┘
                           │
                    BUSINESS CONTEXT
                         + WORK
                           │
                           ▼
                         OODA
                           │
              Understand / Plan / Coordinate
                           │
                           ▼
                     DELEGATION
                           │
          ┌────────────────┼────────────────┐
          ▼                ▼                ▼
      Role Agents      Domain Agents   Specialist Agents
          │                │                │
          └────────────────┼────────────────┘
                           │
                   results return
                           │
                           ▼
                          TWIN
                           │
              synthesis / decision /
              proposal / explanation
                           │
                           ↕
                         HUMAN
```

The product surface is simply:

```text
Human ↔ Twin
```

The Twin may internally use whatever cognitive compute is necessary, but this is infrastructure — equivalent to selecting a CPU, database replica or execution node. The human should neither know nor care.

This is the core runtime loop.

---

# 3. Hard Human–AI invariant

> **All Human ↔ AI coordination happens through the Twin.**

The Twin is not another specialist Agent.

```text
Twin
=
persistent Human–AI coordination identity

Agent
=
bounded responsibility identity

Model
=
replaceable cognitive compute
```

Therefore:

```text
Human
  ↓
Twin
  ↓
Agent Fleet
  ↓
results
  ↓
Twin
  ↓
Human
```

Not:

```text
Human → individual Agent
Human → MCP
Human → Skill
Human → Model
Human → Tool
```

Those may be exposed as developer/debugging interfaces, but they are not the normal product architecture.

The human experiences **one AI counterpart: the Twin**.

### Initial Twin = Hermes

For the initial implementation, the SpineWorkspace Twin is **Hermes**, instantiated with SpineWorkspace doctrines, canonical architecture, operating principles, Business Context and continuity.

Hermes is not starting as a generic assistant. Its effective identity is:

```text
Hermes runtime
+
SpineWorkspace doctrines
+
SpineWorkspace canons
+
Workspace configuration
+
User role/context
+
Spine Business Context
+
Work
+
Personal continuity
+
Workspace continuity
+
Organizational continuity
+
Agent Fleet
+
Connected Ecosystem
=
TWIN
```

### Hermes is not the product identity

One important abstraction is preserved:

```text
Externally:            TWIN
Internally at V1:      Twin Runtime = Hermes
```

Later, Hermes could theoretically be replaced or substantially changed without changing the product contract.

```text
Twin ≠ Hermes forever
Twin ≠ any model
Twin = persistent product identity

Hermes = initial Twin runtime
Models = hidden cognitive compute
```

This prevents another provider/runtime dependency from becoming architecture.

### Naming collision — resolved

Hermes is now the initial Twin runtime, while the existing governed consequential-execution component was also called Hermes. Those do not remain the same architectural name:

```text
Hermes           = initial Twin intelligence/orchestration runtime
Execution Engine = governed consequential execution runtime
```

Everywhere earlier drafts said "Hermes" for execution, read **Execution Engine**.

---

# 4. Twin responsibility

The Twin owns coordination.

It understands the current Work, assembles relevant Business Context, operates the OODA loop, determines what expertise is needed, delegates bounded responsibilities, tracks delegated work, receives Agent outputs, reconciles conflicting findings, synthesizes conclusions, presents evidence, requests approvals and communicates verified outcomes back to the human.

The Twin has access to the **complete authorized Agent Fleet**, but the fleet is not loaded wholesale.

Activation Hub determines the relevant subset for the current Work.

```text
Complete Agent Fleet
        │
        ▼
Current Work
Business Context
Principal
Role
Policies
Configuration
Entitlements
Health
Available Skills
Available Capabilities
        │
        ▼
Activation Hub
        │
        ▼
Relevant Agent Projection
        │
        ▼
Twin delegates
```

---

# 5. Agent Fleet

Agents own responsibilities, not user relationships.

The fleet can contain:

```text
Role Agents
Founder
Sales
Marketing
Customer Success
Finance
RevOps
Engineering
Operations
...

Domain Agents
CRM
Billing
Support
Security
Data
Legal
Product
...

Specialist Agents
Research
Architecture
Coding
Analysis
Investigation
Reconciliation
Document
Evaluation
...
```

The Twin decides which Agents participate.

Agents can delegate internally only according to policy and configuration, but their results ultimately converge back to the Twin.

---

# 6. Agent execution law

Agents do not depend on slash commands.

Normal execution is programmatic.

```text
Agent
  ↓
configuration
+ current Work
+ Business Context
+ Skill applicability
+ Workflow state
+ Code Mode
  ↓
determine required intelligence and capabilities
```

Commands such as:

```text
/skill
/tool
/mcp
/agent
/model
```

may exist for debugging or power-user tooling, but **they are not architecture**.

Agents invoke Skills, Tools, MCP capabilities and workflows through code/configuration.

---

# 7. Connected Ecosystem is the common substrate

There is one logical **Connected Ecosystem Fabric**.

It contains everything known to the platform that can contribute context, intelligence, coordination or execution.

```text
CONNECTED ECOSYSTEM FABRIC

Host-connected
Host-controlled
IW-native

Connectors
MCP Servers
Tools
APIs
Plugins
Skills
Agents
Workflows
Automations
Knowledge Sources
Memory Sources
Storage Bindings
Model Providers
Spine Tools
Host Tools
Host Runtimes
```

These are not separate product islands.

They are resources in one logical ecosystem graph.

---

# 8. One logical graph, many authoritative registries

The platform should not collapse everything into one giant physical table.

Instead:

> **One logical Connected Ecosystem. Many authoritative registries. One semantic identity and relationship model.**

Example:

```text
Resource
  │
  ├── PROVIDES ─────── Tool
  │                      │
  │                      └── IMPLEMENTS ── Capability
  │
  ├── PACKAGES ─────── Plugin
  │                      │
  │                      ├── Skill
  │                      ├── Agent
  │                      ├── Workflow
  │                      └── Automation
  │
  ├── REQUIRES ─────── Capability
  │
  ├── BINDS_TO ─────── Connector / MCP / API / Spine Tool
  │
  ├── AUTHORIZED_BY ── One Auth / provider binding
  │
  ├── PERSISTS_IN ──── Storage
  │
  └── PROJECTS_AS ──── Active Runtime Projection
```

The key graph relationship is the semantic **Capability**.

---

# 9. Capability is the common language

```text
Capability
=
WHAT can be done

Skill
=
HOW intelligence performs reusable work

Tool
=
concrete callable operation

MCP
=
protocol ACCESS

Connector
=
system BINDING

Plugin
=
PACKAGING / DISTRIBUTION

Agent
=
WHO owns a responsibility

Workflow
=
SEQUENCE

Automation
=
WHEN work begins

One Auth
=
WHO MAY

Memory
=
WHAT CARRIES FORWARD

Storage
=
WHERE state persists

Spine
=
WHAT IS TRUE
```

All execution topology stays underneath the Capability boundary.

Example:

```text
crm.account.read
```

may be implemented by:

```text
Salesforce MCP
HubSpot connector
Attio API
Pipedrive connector
customer-hosted MCP
IW-managed integration
```

Those are alternative bindings.

The Agent requests:

```text
crm.account.read
```

not:

```text
salesforce_get_account_v4
```

---

# 10. Host-connected and host-controlled

Both participate in exactly the same ecosystem.

```text
HOST-CONNECTED

Customer owns:
runtime
connection
often credentials

Examples:
customer MCP
customer API
internal tool
n8n
host Agent
host Workflow
host Skill


HOST-CONTROLLED

SpineWorkspace owns:
runtime
integration implementation
managed execution path

Examples:
managed Salesforce connector
managed Gmail connector
managed GitHub MCP
managed provider adapter


IW-NATIVE

Examples:
Spine Tools
Context Tools
Work Tools
Signal/KPI Tools
Approval Tools
Evidence Tools
Memory Tools
```

The ownership mode changes custody.

It does **not** change:

```text
Capability semantics
One Auth
Governance
Approval
Audit
Execution Engine
Observe
Reconcile
Spine update
```

---

# 11. Discovery lifecycle

Everything entering the ecosystem follows the same lifecycle.

```text
DISCOVER
   ↓
IDENTIFY
   ↓
AUTH / OWNERSHIP
   ↓
NORMALIZE
   ↓
DEDUPE
   ↓
MAP SEMANTIC CAPABILITIES
   ↓
PERSIST
   ↓
HEALTH CHECK
   ↓
ELIGIBILITY
   ↓
DORMANT
   ↓
ACTIVATE ONLY WHEN REQUIRED
```

The governing law is:

> **Discover broadly. Persist once. Deduplicate semantically. Preserve authentication and existing bindings. Keep capabilities dormant by default. Resolve and activate only what the current Work requires.**

Or more simply:

> **Persist everything known. Load only what is needed.**

---

# 12. Existing connections must be preserved

Discovery is additive and idempotent.

If a valid connection already exists:

```text
discover again
   ↓
recognize same binding
   ↓
refresh metadata / health / capabilities
   ↓
do not reconnect unnecessarily
```

If scopes change:

```text
request incremental authorization
```

If revoked:

```text
mark revoked
stop binding
do not silently reconnect
```

Different providers offering the same capability are alternatives, not duplicates to delete.

---

# 13. The managers are not isolated products

This is critical.

Platform Manager, Configuration Manager, Integration Manager, Activation Hub and Capability Manager are **control functions operating over the SAME Connected Ecosystem**.

They must not become separate databases, catalogues or worlds.

```text
                 CONNECTED ECOSYSTEM FABRIC
                           │
      ┌────────────────────┼────────────────────┐
      │                    │                    │
Configuration          Integration          Activation
Function               Function             Function
      │                    │                    │
      └────────────────────┼────────────────────┘
                           │
                    Capability Function
                           │
                           ▼
                 Active Runtime Projection
```

---

# 14. Platform Manager

Platform Manager is the unified platform operating projection.

It answers:

```text
What does this tenant have?
What is installed?
What is configured?
What is connected?
What is entitled?
What is healthy?
What is dormant?
What is active?
What is blocked?
What requires attention?
```

Platform Manager does not create another source of truth.

It composes the state already owned by the Connected Ecosystem, One Auth, configuration, integrations, activation, Spine and runtime services.

---

# 15. Configuration Manager

Configuration Manager owns **desired state**.

```text
What should be enabled?
Which Agents are available?
Which Skills are enabled?
Which Workflows are installed?
Which Automations are enabled?
Which connectors are permitted?
Which providers are allowed?
Which policies apply?
Which model-routing strategy applies?
Which memory rules apply?
Which features are enabled?
```

The distinction is:

```text
Configuration Manager
=
what SHOULD exist / be allowed


Integration Manager
=
what IS actually connected


Activation Hub
=
what is ACTIVE NOW
```

---

# 16. Integration Manager

Integration Manager owns external and host-connected bindings.

```text
OAuth
Credentials references
Connections
Scopes
Sync
Events
Webhooks
Health
Provider account bindings
MCP endpoints
Connector lifecycle
Refresh
Revocation
Diagnostics
Write-back readiness
```

It manages concrete connection state.

It does not own semantic business meaning.

---

# 17. Capability Manager / Capability Fabric

Capability Manager owns the semantic graph.

It maps:

```text
Skills
Tools
Connectors
MCPs
APIs
Agents
Workflows
Permissions
Policies
```

to semantic capabilities.

It answers:

```text
What can be done?
Which capability matches this intent?
Which implementations exist?
Which are healthy?
Which are authorized?
Which policies apply?
Which binding is eligible?
```

---

# 18. Activation Hub

Activation Hub is where the ecosystem becomes usable without becoming bloated.

It consumes:

```text
Current Work
Business Context
Principal
Role
Workspace
Entitlements
Configuration
Connection state
Health
Agent Fleet
Skills
Workflows
Memory requirements
Capability requirements
Policies
```

and produces:

```text
Active Runtime Projection
```

Example:

```text
Work:
Enterprise renewal review

Active projection:

Agents
- CS Agent
- Finance Agent
- Research Agent

Skills
- renewal-analysis
- commercial-risk
- stakeholder-analysis

Workflow
- renewal-review

Capabilities
- crm.account.read
- support.case.search
- billing.invoice.read
- context.business.read

Bindings
- Salesforce
- Zendesk
- Stripe

Memory
- Account continuity slice

Spine
- Account
- KPI
- Signals
- Work
- Evidence
```

The rest of the ecosystem remains dormant.

---

# 19. Activation Hub also owns workspace activation

Initial onboarding is the same principle applied at workspace scale:

```text
Identity
  ↓
Workspace
  ↓
Configuration profile
  ↓
Discover ecosystem
  ↓
Connections / authorization
  ↓
Capabilities
  ↓
Initial sync
  ↓
Spine hydration
  ↓
Knowledge indexing
  ↓
Memory bootstrap
  ↓
Verification
  ↓
READY / PARTIAL / BLOCKED
```

Workspace activation creates **eligibility**, not universal activation.

---

# 20. Perplexity MCP

Perplexity MCP is the **Connected Ecosystem discovery and composition command center**.

It can determine:

```text
What exists?
What is connected?
What changed?
What capabilities exist?
Which MCP exposes what?
Which Skill depends on what?
Which Agents are available?
Which Workflow is ready?
What is missing?
What could satisfy this requirement?
```

It can discover and propose composition.

It does not own:

```text
Identity
Credentials
Business truth
Canonical memory
Policy
Approval authority
Consequential execution
Reconciliation
```

Its boundary is:

> **Perplexity discovers and composes. The SpineWorkspace control plane authorizes, activates and executes.**

---

# 21. MCP infrastructure

MCP Pool / MCP Gateway is the protocol backplane.

It provides:

```text
MCP discovery
Tool discovery
Registry projection
Proxy/federation
Invocation
Authentication integration
Context propagation
Health
Monitoring
Security
```

Registered MCPs do not need to appear everywhere.

```text
registered ≠ loaded
connected ≠ active
available ≠ selected
```

Normal Agents should use semantic capabilities rather than directly programming against MCP server names.

---

# 22. Skills

Skills are reusable intelligence methods.

A Skill may declare:

```text
required context
required capabilities
applicability
method
expected output
validation
```

A Skill does not own credentials or bypass governance.

The Agent determines when a Skill is applicable based on Work, context and configuration.

---

# 23. Workflows

Workflow means **explicit sequence**.

```text
Step
→ condition
→ capability
→ Agent
→ approval
→ next step
→ verification
```

Workflows may coordinate Agents, Skills and capabilities.

They are not the human-facing coordinator.

That remains the Twin.

---

# 24. Automations

Automation means **when Work begins or progresses**.

```text
Trigger
+ condition
+ schedule/event
+ target
```

Automation can:

```text
create Work
update Work
start Workflow
wake Twin
request Agent responsibility
```

It should remain thin.

Automation is not another orchestration brain.

---

# 25. Automation-triggered Human–AI flow

Even when the user did not initiate the process:

```text
External Event
      ↓
Signal
      ↓
Automation
      ↓
Work
      ↓
Twin becomes aware
      ↓
Twin coordinates Agents
      ↓
Twin surfaces finding / proposal
      ↓
Human
```

The Twin remains the coordination boundary.

---

# 26. Memory

Memory owns continuity.

```text
Personal Memory
Workspace Memory
Organizational Memory
Twin Continuity
Agent episodic memory where permitted
Timeline
Decisions
Learned preferences
Historical operational context
Promotion
Recall
```

Memory does not become business truth merely because something was remembered.

Spine remains the truth boundary.

Activation Hub determines what memory slice becomes relevant to current Work.

---

# 27. Knowledge

Knowledge provides retrievable evidence and reference context.

```text
Documents
Indexing
Semantic search
Embeddings
Knowledge graph
Citations
Retrieval
Reference evidence
```

Knowledge contributes context.

It does not replace Spine.

---

# 28. Storage

Storage is implementation infrastructure.

```text
D1
R2
KV
Durable Objects
Vector stores
Postgres / Neon
other approved persistence
```

Storage answers:

> Where does state physically live?

Storage itself does not define business semantics.

---

# 29. Spine Fabric

Spine is the governed operational truth and Business Context fabric.

It holds the canonical platform understanding of:

```text
Business entities
Relationships
Objectives
KPIs
Signals
Work
Commitments
Decisions
Actions
Outcomes
Evidence references
Continuity references
Current operational context
```

External source systems may remain authoritative for their source records.

Spine owns the normalized, governed operational understanding required by SpineWorkspace.

---

# 30. Spine Tools

Spine Tools expose first-party governed capabilities such as:

```text
context.read
context.assemble

entity.read
entity.link

work.read
work.create
work.update

signal.read
signal.record

kpi.read
kpi.evaluate

proposal.create
approval.request

evidence.record
evidence.read

memory.search
memory.submit
```

Spine Tools participate in the same Capability Fabric as external tools.

They are simply **IW-native bindings**.

---

# 31. One Auth

One Auth establishes principal authority across the whole system.

```text
Who is this?
Which tenant?
Which workspace?
Which role?
Which scopes?
Which entitlements?
Which workload?
Which session?
```

One Auth does not mean there is only one external OAuth credential.

Provider authorization remains a governed integration binding.

```text
One Auth
=
platform principal


Provider OAuth / credential
=
external-system authorization
```

---

# 32. Two automatic resolution systems

The architecture has two independent resolution paths.

## Cognitive resolution

```text
Twin / Agent
     ↓
CognitiveIntent
     ↓
required abilities
     ↓
OmniRoute
     ↓
eligible model
```

## Operational resolution

```text
Twin / Agent
     ↓
CapabilityIntent
     ↓
Capability Resolver
     ↓
eligible binding
     ↓
MCP / Connector / API / Spine Tool
```

They must not be collapsed.

---

# 33. Automatic model routing — implementation layer only

Models are **invisible implementation-level cognitive compute**, automatically selected underneath the runtime. Even the earlier representation:

```text
Agent
 ↓
CognitiveIntent
 ↓
OmniRoute
 ↓
Model
```

is too implementation-oriented for the platform/product canon. At the canonical level it is simply:

```text
Twin
  ↓
required cognition
  ↓
intelligence runtime
  ↓
result
```

No special model is visually elevated. Under the hood, engineering implements OmniRoute's capability-first routing — that belongs to the runtime implementation specification, not the SpineWorkspace product model.

Users do not choose models in normal SpineWorkspace operation.

Agents do not hard-code models either.

The Agent expresses cognitive requirements such as:

```text
long context
orchestration
delegation
deep reasoning
coding
research
vision
multimodal
structured output
latency
cost
privacy
```

OmniRoute selects the appropriate model automatically.

```text
requirements
   ↓
capability compatibility
   ↓
policy
   ↓
health
   ↓
context-window feasibility
   ↓
cost / latency
   ↓
PRIMARY
   ↓
STANDBY
   ↓
ALTERNATE
   ↓
LAST-KNOWN-GOOD
   ↓
LOCAL / OFFLINE
```

Therefore:

> **No model owns the Twin. No model owns an Agent. Models are replaceable cognitive compute.**

---

# 34. Consequential execution

Reads and reasoning can flow freely within policy.

Consequential writes follow:

```text
CapabilityIntent
       ↓
Capability Resolver
       ↓
One Auth
       ↓
Policy / Governance
       ↓
approval if required
       ↓
Execution Engine
       ↓
Connector / MCP / API / Spine Tool
       ↓
Provider
       ↓
Observe
       ↓
Reconcile
       ↓
Spine
```

Provider acceptance alone does not mean success.

The effect must be observed and reconciled where required.

---

# 35. Approval remains Twin-centered

```text
Agent proposes
     ↓
Twin receives proposal
     ↓
Twin presents:
context
reason
evidence
risk
impact
requested action
     ↓
Human approves / rejects
     ↓
Govern
     ↓
Execution Engine
     ↓
Execution
     ↓
Observe / Reconcile
     ↓
Spine
     ↓
Twin reports verified outcome
     ↓
Human
```

Approval Center can be a UI projection.

The Human–AI relationship is still Human ↔ Twin.

---

# 36. Pipelines

Pipelines operate on ecosystem and operational data.

```text
Load
Normalize
Map
Validate
Enrich
Synchronize
Index
Publish
Observe
```

Pipelines support the ecosystem and Spine hydration.

They do not own business decisions.

---

# 37. Governance

Governance is cross-cutting.

```text
Policy
Approvals
Risk
Compliance
AI governance
Connector governance
Change control
Audit requirements
Execution controls
```

Governance applies to the ecosystem regardless of whether execution is host-connected, managed or IW-native.

---

# 38. Observability

Observability follows the same end-to-end lineage:

```text
Human
→ Twin
→ Agent
→ model
→ CapabilityIntent
→ resolver
→ policy
→ Execution Engine
→ MCP / connector
→ provider
→ reconciliation
→ Spine
→ Twin
```

It tracks:

```text
health
latency
errors
usage
cost
connector state
MCP state
model routing
workflow execution
automation execution
pipeline state
policy decisions
reconciliation
user experience
```

Observability is not another operational truth store.

---

# 39. Platform and Administration

The user-facing structure remains:

```text
HOME
=
my operational context

COMMUNICATIONS
=
how information enters and leaves

PERSONAL
=
my personal knowledge and continuity

WORK
=
my role/domain-specific operational environment

PLATFORM
=
shared platform capabilities and operational control

ADMINISTRATION
=
tenant/workspace governance and management
```

Twin, Agents, Skills, Workflows, OODA and intelligence must **not** become isolated navigation silos.

They appear contextually inside Work and relevant Platform/Admin projections.

---

# 40. Platform surface

Platform can expose permission-aware views across the shared control fabric:

```text
Workspace activation
Connected Ecosystem
Integrations
Capabilities
MCP infrastructure
AI routing
Knowledge
Memory
Automations
Pipelines
Governance
Observability
Health
Usage
Configuration
Feature flags
Service discovery
```

These are **views over one architecture**, not independent platforms.

---

# 41. Administration

Administration is also a projection, not another authority.

It provides permission-aware management of:

```text
Organizations
Workspaces
Users
Roles
Permissions
Identity
Security
Licensing
Billing
Subscriptions
API access
Tenant policies
Compliance
Audit
Deployments
Feature access
Provider policies
Model policies
Connector policies
```

The current user sees only what One Auth and policy permit them to manage.

---

# 42. Canonical control-state model

The whole control plane can be understood through five states:

```text
DISCOVERED STATE
What exists?

        ↓

DESIRED STATE
What should be enabled/configured?

        ↓

AUTHORIZED STATE
What may this principal/workspace use?

        ↓

ACTIVE RUNTIME STATE
What is needed for this Work now?

        ↓

RECONCILED STATE
What actually happened and is now true?
```

Ownership:

```text
Discovery
→ Integration / Perplexity / Ecosystem

Desired state
→ Configuration Manager

Authorization
→ One Auth + Governance + policy

Active state
→ Activation Hub

Reconciled state
→ Observe/Reconcile + Spine
```

Platform Manager projects all five together.

---

# 43. Final runtime

```text
Human
  ↕
Twin
[Hermes + IW Canon + Doctrines + Continuity]
  ↕
Agent Fleet
  ↕
Connected Ecosystem
  ↕
Governed Execution
  ↕
Spine
  ↕
Twin
  ↕
Human
```

The expanded form, for the runtime implementation specification:

```text
Human
   ↓
Twin
   ↓
understands Work + Business Context
   ↓
Activation Hub
   ↓
relevant Agent Fleet
   ↓
Twin delegates
   ↓
Agents use Skills / Workflows / Code Mode
   ↓
CapabilityIntent
   ↓
Capability Fabric → Eligible binding
   ↓
One Auth / Govern
   ↓
Execution Engine
   ↓
MCP / Connector / Tool → Provider
   ↓
Observe / Reconcile
   ↓
Spine
   ↓
Twin
   ↓
Human
```

The Twin owns the entire AI coordination loop end to end:

```text
Observe
   ↓
Understand Business Context
   ↓
Understand Work
   ↓
Recall continuity
   ↓
Apply doctrines + canon
   ↓
Reason
   ↓
Determine required responsibilities
   ↓
Delegate to Agent Fleet
   ↓
Agents use Skills / Tools / MCP / Workflows
   ↓
Receive results
   ↓
Reconcile findings
   ↓
Decide / propose
   ↓
Request human decision when required
   ↓
Coordinate execution
   ↓
Observe outcome
   ↓
Update continuity
   ↓
Communicate with Human
```

Agents never become peers of the human. The Twin owns delegation, context given to an Agent, Agent selection, coordination between Agents, conflicts between Agent outputs, result synthesis, and interaction with the human. The Agent owns only its delegated responsibility.

---

# 44. Final platform laws

> **SpineWorkspace has one Human–AI coordination surface: the Twin.**

> **The Twin coordinates Work and Business Context, delegates bounded responsibilities to the Agent Fleet, receives their outputs, manages human decisions and approvals, and communicates verified outcomes back to the human.**

> **Agents use configuration, Skills, Workflows, Memory, Code Mode and semantic Capabilities programmatically. They do not require the human to select slash commands, MCP servers, tools or models.**

> **The Connected Ecosystem is the substrate. Platform Manager, Configuration Manager, Integration Manager, Capability Manager and Activation Hub are cross-cutting control functions over that same ecosystem, not isolated systems.**

> **Discover broadly. Persist once. Deduplicate semantically. Preserve existing authentication and bindings. Keep resources dormant by default. Activate only what the current Work requires.**

> **Capability defines WHAT. Skill defines HOW. Tool performs the operation. MCP provides ACCESS. Connector provides the BINDING. Plugin provides PACKAGING. Agent owns RESPONSIBILITY. Twin owns HUMAN–AI COORDINATION. Workflow defines SEQUENCE. Automation defines WHEN. One Auth defines WHO MAY. Memory defines WHAT CARRIES FORWARD. Storage defines WHERE STATE LIVES. Spine defines WHAT IS TRUE.**

> **OmniRoute automatically supplies capability-suitable model compute. The Capability Resolver independently supplies capability-suitable execution bindings. The user does not manage either selection.**

> **Govern and the Execution Engine control consequential execution. Observe and Reconcile prove what happened. Spine records the resulting operational truth. The result returns through the Twin to the human.**

> **The human interacts only with the Twin. Initially, the Twin is powered by Hermes, grounded in SpineWorkspace doctrines, canonical architecture, Business Context, Work and continuity. The Twin performs the complete intelligence and coordination loop — OODA, reasoning, delegation, synthesis, approvals and communication. The Twin delegates bounded responsibilities to its authorized Agent Fleet; Agents use Skills, Workflows, MCPs, tools and semantic capabilities programmatically and return their results to the Twin. Models are invisible implementation-level cognitive compute, automatically selected underneath the runtime. No model, Agent, MCP, Skill or provider becomes a separate human-facing AI surface.**

## Final compressed canon

```text
                    HUMAN
                      ↕
                     TWIN
   [Hermes + IW Canon + Doctrines + Continuity]
                      ↕
                  AGENT FLEET
                      ↕
              CONNECTED ECOSYSTEM
                      ↕
               GOVERNED EXECUTION
                      ↕
                     SPINE
                      ↕
                     TWIN
                      ↕
                    HUMAN
```

**Connected Ecosystem underneath all of this:**

```text
Host-connected
Host-controlled
IW-native

MCP
Connectors
Tools
APIs
Plugins
Skills
Agents
Workflows
Automations
Knowledge
Memory
Storage Bindings
Model Providers
Spine Tools
```

**Control functions operating across the same fabric:**

```text
Platform Manager
Configuration Manager
Integration Manager
Capability Manager
Activation Hub
One Auth
Governance
Observability
Administration
```

They are **not separate silos**.

They are different control responsibilities over **one Connected Ecosystem and one SpineWorkspace runtime**.
