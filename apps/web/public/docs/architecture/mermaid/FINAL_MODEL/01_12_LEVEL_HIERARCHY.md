# 🏗️ THE 12-LEVEL HIERARCHY (Strict & Non-Overlapping)

> **SUPERSEDED (2026-08-31) — lineage only.** Authority lives in the Founder Canon: [`docs/canonical/00-SPINEWORKSPACE-SPINEWORKSPACE-CANON.md`](../../../../../../../docs/canonical/00-SPINEWORKSPACE-SPINEWORKSPACE-CANON.md).
>
> This document predates the 2026-08-31 canon and still uses retired terminology. Known drift: **Twin Workbench** → **AI Workbench** (ADR-2026-08-31-01); **Twin Memory** / **Twin AI Memory** → **AI Continuity Memory** (ADR-2026-08-31-02); the two-word form "Spine Workspace" is forbidden. Content left unedited as lineage.
> **Status:** FROZEN - Final Framework
> **Date:** July 2026
> **Authority:** Nirmal (Founder) + Vibe Code
> **Purpose:** The complete, strict hierarchy from organization to platform

---

## 🎯 THE HIERARCHY OVERVIEW

```mermaid
flowchart TB
    subgraph HIERARCHY["The 12-Level Hierarchy"]
        direction TB

        L1[LEVEL 1: ORGANIZATION
        Goals • Needs • Objectives • Standards]

        L2[LEVEL 2: HUMAN WORK
        Roles • Responsibilities • Domains • Assigned Work]

        L3[LEVEL 3: ORGANIZATIONAL REALITY
        Canonical Spine - Authoritative Truth]

        L4[LEVEL 4: PROJECTION
        Role/Domain/Responsibility-Specific Views]

        L5[LEVEL 5: USER EXPERIENCE
        User Workbench - Human Operational Surface]

        L6[LEVEL 6: AI WORK
        User Twin + Twin Workbench]

        L7[LEVEL 7: WORK COORDINATION
        Work Graph + Work Allocation]

        L8[LEVEL 8: SPECIALIZED INTELLIGENCE
        Coworker + Domain Agents + Specialist Agents]

        L9[LEVEL 9: EXECUTION
        Capabilities + Workflows + Pipelines + APIs + MCP + Tools]

        L10[LEVEL 10: SOURCE SYSTEMS
        CRM • ERP • Billing • Communications • Other Platforms]

        L11[LEVEL 11: RECONCILIATION
        State Synchronization + Verification]

        L12[LEVEL 12: PLATFORM
        SpineWorkspace Substrate - Enabling Infrastructure]
    end

    L1 --> L2
    L2 --> L3
    L3 --> L4
    L4 --> L5
    L5 --> L6
    L6 --> L7
    L7 --> L8
    L8 --> L9
    L9 --> L10
    L10 --> L11
    L11 --> L3
    L12 -.-> L1
    L12 -.-> L2
    L12 -.-> L3
    L12 -.-> L4
    L12 -.-> L5
    L12 -.-> L6
    L12 -.-> L7
    L12 -.-> L8
    L12 -.-> L9
    L12 -.-> L10
    L12 -.-> L11

    style HIERARCHY fill:#f96,stroke:#333
    style L1 fill:#ff9,stroke:#333
    style L2 fill:#ff9,stroke:#333
    style L3 fill:#f96,stroke:#333
    style L4 fill:#bbf,stroke:#333
    style L5 fill:#9f9,stroke:#333
    style L6 fill:#9f9,stroke:#333
    style L7 fill:#9f9,stroke:#333
    style L8 fill:#bbf,stroke:#333
    style L9 fill:#bbf,stroke:#333
    style L10 fill:#f96,stroke:#333
    style L11 fill:#f96,stroke:#333
    style L12 fill:#ff9,stroke:#333,stroke-width:4px
```

**Key Insight:** The platform (L12) is **underneath all levels**, enabling them but not part of the work hierarchy itself.

---

## 📋 THE 12 LEVELS (DETAILED)

### LEVEL 1: ORGANIZATION

```mermaid
flowchart TB
    subgraph L1["LEVEL 1: ORGANIZATION"]
        L1_TITLE[ORGANIZATION
        Defines what the organization is trying to achieve]

        subgraph COMPONENTS["Components:"]
            GOALS[Goals]
            NEEDS[Needs]
            OBJECTIVES[Objectives]
            STANDARDS[Standards]
            POLICIES[Policies]
            RESPONSIBILITIES[Responsibilities]
            PRIORITIES[Priorities]
        end

        subgraph PURPOSE["Purpose:"]
            P[Define the "why" - the business direction and targets]
        end

        subgraph PRINCIPLE["Key Principle:"]
            PR[Individual work must remain aligned with organizational objectives]
        end
    end

    L1_TITLE --> COMPONENTS
    COMPONENTS --> PURPOSE
    PURPOSE --> PRINCIPLE

    style L1 fill:#ff9,stroke:#333,stroke-width:4px
    style COMPONENTS fill:#ff9,stroke:#333
    style PURPOSE fill:#f96,stroke:#333
    style PRINCIPLE fill:#f96,stroke:#333,stroke-width:2px
```

**Definition:**

> The Organization level defines **what the business is trying to achieve** - its goals, needs, objectives, standards, policies, responsibilities, and priorities.

**Key Insight:** Everything else in the system must trace back to organizational objectives.

---

### LEVEL 2: HUMAN WORK

```mermaid
flowchart TB
    subgraph L2["LEVEL 2: HUMAN WORK"]
        L2_TITLE[HUMAN WORK
        Translates organizational objectives into human work]

        subgraph COMPONENTS["Components:"]
            ROLES[Roles]
            RESPONSIBILITIES[Responsibilities]
            DOMAINS[Domains]
            ASSIGNED_WORK[Assigned Work]
        end

        subgraph PURPOSE["Purpose:"]
            P[Translate organizational objectives into actionable work]
        end

        subgraph PRINCIPLE["Key Principle:"]
            PR[Work is the translation of objectives into action]
        end
    end

    L2_TITLE --> COMPONENTS
    COMPONENTS --> PURPOSE
    PURPOSE --> PRINCIPLE

    style L2 fill:#ff9,stroke:#333,stroke-width:4px
    style COMPONENTS fill:#ff9,stroke:#333
    style PURPOSE fill:#f96,stroke:#333
    style PRINCIPLE fill:#f96,stroke:#333,stroke-width:2px
```

**Definition:**

> Human Work translates **organizational objectives** into **actionable work** assigned to people based on their roles, responsibilities, and domains.

**Key Insight:** A human doesn't see the entire organization - they see their assigned work within their domain of responsibility.

---

### LEVEL 3: ORGANIZATIONAL REALITY (Canonical Spine)

```mermaid
flowchart TB
    subgraph L3["LEVEL 3: ORGANIZATIONAL REALITY"]
        L3_TITLE[ORGANIZATIONAL REALITY
        The authoritative source of truth]

        subgraph COMPONENTS["Components:"]
            CANONICAL_SPINE[Canonical Spine]
            ENTITIES[Entities]
            STATE[State]
            MEMORY[Memory]
            EVENTS[Events]
        end

        subgraph PURPOSE["Purpose:"]
            P[Hold the single source of truth for the organization]
        end

        subgraph PRINCIPLE["Key Principle:"]
            PR[One organization = One canonical reality]
        end
    end

    L3_TITLE --> COMPONENTS
    COMPONENTS --> PURPOSE
    PURPOSE --> PRINCIPLE

    style L3 fill:#f96,stroke:#333,stroke-width:4px
    style COMPONENTS fill:#f96,stroke:#333
    style PURPOSE fill:#ff9,stroke:#333
    style PRINCIPLE fill:#ff9,stroke:#333,stroke-width:2px
```

**Definition:**

> The Organizational Reality (Canonical Spine) is the **authoritative source of truth** that holds the complete, versioned, provenance-tracked record of the organization.

**Key Insight:** This is where the **actual business state** lives - not in any individual system or tool.

---

### LEVEL 4: PROJECTION

```mermaid
flowchart TB
    subgraph L4["LEVEL 4: PROJECTION"]
        L4_TITLE[PROJECTION
        Creates role/domain/responsibility-specific views]

        subgraph COMPONENTS["Components:"]
            PE[Projection Engine]
            RBAC[RBAC]
            CA[Context Assembly]
        end

        subgraph PURPOSE["Purpose:"]
            P[Create governed, context-aware views of the canonical truth]
        end

        subgraph PRINCIPLE["Key Principle:"]
            PR[One canonical reality → Many governed projections]
        end

        subgraph EXAMPLE["Example:"]
            EX[CFO sees financial data, CSM sees customer data,
            Sales sees pipeline data - all from same Spine]
        end
    end

    L4_TITLE --> COMPONENTS
    COMPONENTS --> PURPOSE
    PURPOSE --> PRINCIPLE
    PRINCIPLE --> EXAMPLE

    style L4 fill:#bbf,stroke:#333,stroke-width:4px
    style COMPONENTS fill:#bbf,stroke:#333
    style PURPOSE fill:#9f9,stroke:#333
    style PRINCIPLE fill:#9f9,stroke:#333,stroke-width:2px
    style EXAMPLE fill:#ddd,stroke:#333
```

**Definition:**

> The Projection layer creates **role-specific, domain-specific, responsibility-specific** views of the canonical organizational reality.

**Key Insight:** This is where **contextual relevance** is determined - what information is appropriate for which user in which situation.

---

### LEVEL 5: USER EXPERIENCE (User Workbench)

```mermaid
flowchart TB
    subgraph L5["LEVEL 5: USER EXPERIENCE"]
        L5_TITLE[USER EXPERIENCE
        The human's operational surface]

        subgraph COMPONENTS["Components:"]
            UWB[User Workbench]
            DEC[Decisions]
            APPR[Approvals]
            MON[Monitoring]
        end

        subgraph PURPOSE["Purpose:"]
            P[Provide the single surface where humans encounter, understand,
            decide on, and progress work]
        end

        subgraph PRINCIPLE["Key Principle:"]
            PR[The human product is L1 (the Workbench)]
        end
    end

    L5_TITLE --> COMPONENTS
    COMPONENTS --> PURPOSE
    PURPOSE --> PRINCIPLE

    style L5 fill:#9f9,stroke:#333,stroke-width:4px
    style COMPONENTS fill:#9f9,stroke:#333
    style PURPOSE fill:#bbf,stroke:#333
    style PRINCIPLE fill:#bbf,stroke:#333,stroke-width:2px
```

**Definition:**

> The User Experience (User Workbench) is the **human's operational surface** - the single place where users encounter, understand, decide on, and progress work.

**Key Insight:** This is **not** a collection of separate apps - it's one unified surface with role-appropriate projections.

---

### LEVEL 6: AI WORK (User Twin + Twin Workbench)

```mermaid
flowchart TB
    subgraph L6["LEVEL 6: AI WORK"]
        L6_TITLE[AI WORK
        The AI's operational environment]

        subgraph COMPONENTS["Components:"]
            UT[User Twin]
            TWB[Twin Workbench]
            REAS[Reasoning]
            PLAN[Planning]
            DELEG[Delegation]
        end

        subgraph PURPOSE["Purpose:"]
            P[Provide each user with an AI work partner that coordinates
            their side of the work]
        end

        subgraph PRINCIPLE["Key Principle:"]
            PR[Each user gets exactly ONE Twin (not multiple domain AIs)]
        end
    end

    L6_TITLE --> COMPONENTS
    COMPONENTS --> PURPOSE
    PURPOSE --> PRINCIPLE

    style L6 fill:#9f9,stroke:#333,stroke-width:4px
    style COMPONENTS fill:#9f9,stroke:#333
    style PURPOSE fill:#bbf,stroke:#333
    style PRINCIPLE fill:#bbf,stroke:#333,stroke-width:2px
```

**Definition:**

> AI Work provides each user with a **Twin** (AI work partner) and a **Twin Workbench** (AI operational environment) that together coordinate the AI's side of the work.

**Key Insight:** The Twin is **narrow in domain** (user's role/responsibilities) but **broad in orchestration** (can delegate to specialist agents).

---

### LEVEL 7: WORK COORDINATION

```mermaid
flowchart TB
    subgraph L7["LEVEL 7: WORK COORDINATION"]
        L7_TITLE[WORK COORDINATION
        Manages the work lifecycle and allocation]

        subgraph COMPONENTS["Components:"]
            WG[Work Graph]
            WA[Work Allocation]
            ASSIGN[Assignments]
        end

        subgraph PURPOSE["Purpose:"]
            P[Continuously determine who (human, Twin, agent) should
            perform each part of work]
        end

        subgraph PRINCIPLE["Key Principle:"]
            PR[Work Allocation is a first-class product capability]
        end

        subgraph FACTORS["Allocation Factors:"]
            F1[Capability]
            F2[Authority]
            F3[Responsibility]
            F4[Risk]
            F5[Complexity]
            F6[Context]
            F7[Urgency]
            F8[Cost]
            F9[Availability]
            F10[Preference]
            F11[Policy]
            F12[Historical Performance]
        end
    end

    L7_TITLE --> COMPONENTS
    COMPONENTS --> PURPOSE
    PURPOSE --> PRINCIPLE
    PRINCIPLE --> FACTORS

    style L7 fill:#9f9,stroke:#333,stroke-width:4px
    style COMPONENTS fill:#9f9,stroke:#333
    style PURPOSE fill:#bbf,stroke:#333
    style PRINCIPLE fill:#bbf,stroke:#333,stroke-width:2px
    style FACTORS fill:#f96,stroke:#333
```

**Definition:**

> Work Coordination manages the **work lifecycle** and continuously determines **who or what should perform each part of work** based on 12+ factors.

**Key Insight:** This is where the **core problem** is solved: _For this piece of work, who should do what next?_

---

### LEVEL 8: SPECIALIZED INTELLIGENCE

```mermaid
flowchart TB
    subgraph L8["LEVEL 8: SPECIALIZED INTELLIGENCE"]
        L8_TITLE[SPECIALIZED INTELLIGENCE
        Domain-specific capabilities]

        subgraph COMPONENTS["Components:"]
            COW[Coworker]
            DA[Domain Agents]
            SA[Specialist Agents]
        end

        subgraph PURPOSE["Purpose:"]
            P[Provide specialized capabilities that the Twin can delegate to]
        end

        subgraph PRINCIPLE["Key Principle:"]
            PR[Twin coordinates, agents execute bounded work]
        end

        subgraph HIERARCHY["Hierarchy:"]
            USER[User] --> TWIN[Twin
            User-specific orchestration]
            TWIN --> COW2[Coworker
            Immediate contextual surface]
            TWIN --> DA2[Domain Agent
            Specialized domain capability]
            TWIN --> SA2[Specialist Agent
            Deep specialist reasoning]
            COW2 & DA2 & SA2 --> TOOLS[Tools
            Concrete capabilities]
        end
    end

    L8_TITLE --> COMPONENTS
    COMPONENTS --> PURPOSE
    PURPOSE --> PRINCIPLE
    PRINCIPLE --> HIERARCHY

    style L8 fill:#bbf,stroke:#333,stroke-width:4px
    style COMPONENTS fill:#bbf,stroke:#333
    style PURPOSE fill:#9f9,stroke:#333
    style PRINCIPLE fill:#9f9,stroke:#333,stroke-width:2px
    style HIERARCHY fill:#9f9,stroke:#333
```

**Definition:**

> Specialized Intelligence provides the **domain-specific capabilities** that the Twin can delegate work to when specialized reasoning or execution is needed.

**Key Insight:** The hierarchy is: **User → Twin → Coworker/Domain Agent/Specialist Agent → Tools**

---

### LEVEL 9: EXECUTION

```mermaid
flowchart TB
    subgraph L9["LEVEL 9: EXECUTION"]
        L9_TITLE[EXECUTION
        Performs the actual work]

        subgraph COMPONENTS["Components:"]
            CAP[Capabilities]
            WF[Workflows]
            PIPE[Pipelines]
            APIS[APIs]
            MCP[MCP]
            TOOLS[Tools]
        end

        subgraph PURPOSE["Purpose:"]
            P[Execute the approved actions through governed capabilities]
        end

        subgraph PRINCIPLE["Key Principle:"]
            PR[Execution Fabric answers: How does approved work get performed?]
        end
    end

    L9_TITLE --> COMPONENTS
    COMPONENTS --> PURPOSE
    PURPOSE --> PRINCIPLE

    style L9 fill:#bbf,stroke:#333,stroke-width:4px
    style COMPONENTS fill:#bbf,stroke:#333
    style PURPOSE fill:#9f9,stroke:#333
    style PRINCIPLE fill:#9f9,stroke:#333,stroke-width:2px
```

**Definition:**

> The Execution layer **performs the actual work** through governed capabilities, workflows, pipelines, APIs, MCP, and tools.

**Key Insight:** This is where **intent becomes action** - but only after governance approval.

---

### LEVEL 10: SOURCE SYSTEMS

```mermaid
flowchart TB
    subgraph L10["LEVEL 10: SOURCE SYSTEMS"]
        L10_TITLE[SOURCE SYSTEMS
        Where actual business state exists]

        subgraph COMPONENTS["Components:"]
            CRM[CRM]
            ERP[ERP]
            BILLING[Billing]
            COMMS[Communications]
            OTHER[Other Platforms]
        end

        subgraph PURPOSE["Purpose:"]
            P[Hold the actual business state and data]
        end

        subgraph PRINCIPLE["Key Principle:"]
            PR[Source systems hold the ground truth that Spine reconciles with]
        end
    end

    L10_TITLE --> COMPONENTS
    COMPONENTS --> PURPOSE
    PURPOSE --> PRINCIPLE

    style L10 fill:#f96,stroke:#333,stroke-width:4px
    style COMPONENTS fill:#f96,stroke:#333
    style PURPOSE fill:#ff9,stroke:#333
    style PRINCIPLE fill:#ff9,stroke:#333,stroke-width:2px
```

**Definition:**

> Source Systems are the **external systems** where the actual business state and data exist - CRM, ERP, Billing, Communications, etc.

**Key Insight:** Spine **reconciles** with source systems, it doesn't replace them.

---

### LEVEL 11: RECONCILIATION

```mermaid
flowchart TB
    subgraph L11["LEVEL 11: RECONCILIATION"]
        L11_TITLE[RECONCILIATION
        State synchronization and verification]

        subgraph COMPONENTS["Components:"]
            SS[State Synchronization]
            VERIF[Verification]
            RECON[Reconciliation Engine]
        end

        subgraph PURPOSE["Purpose:"]
            P[Ensure that execution results match intended business outcomes]
        end

        subgraph PRINCIPLE["Key Principle:"]
            PR[Technical success ≠ Business success

            Must verify: Did the action produce the expected
            business state?]
        end

        subgraph FLOW["Reconciliation Flow:"]
            EXEC[Execution] --> RECEIPT[Receipt Generated]
            RECEIPT --> CHECK[Check: Did it work?]
            CHECK --> |Yes| SUCCESS[Success → Promote to Spine]
            CHECK --> |No| FAILURE[Failure → Retry/Escalate/Reject]
        end
    end

    L11_TITLE --> COMPONENTS
    COMPONENTS --> PURPOSE
    PURPOSE --> PRINCIPLE
    PRINCIPLE --> FLOW

    style L11 fill:#f96,stroke:#333,stroke-width:4px
    style COMPONENTS fill:#f96,stroke:#333
    style PURPOSE fill:#ff9,stroke:#333
    style PRINCIPLE fill:#ff9,stroke:#333,stroke-width:2px
    style FLOW fill:#9f9,stroke:#333
```

**Definition:**

> Reconciliation ensures that **execution results** match **intended business outcomes** by synchronizing state and verifying success.

**Key Insight:** This closes the loop - execution results are reconciled back into the Canonical Spine.

---

### LEVEL 12: PLATFORM (SpineWorkspace Substrate)

```mermaid
flowchart TB
    subgraph L12["LEVEL 12: PLATFORM"]
        L12_TITLE[PLATFORM
        SpineWorkspace Substrate - The Enabling Infrastructure]

        subgraph COMPONENTS["Components:"]
            subgraph IDENTITY[Identity & Auth]
                ID[Identity]
                AUTH[Authentication]
                RBAC[RBAC]
                AUTHZ[Authorization]
            end

            subgraph CONNECTIVITY[Connectivity]
                CONN[Connectors]
                OAUTH[OAuth]
                APIs[APIs]
                MCP2[MCP]
            end

            subgraph AI[AI Infrastructure]
                MODELS[Model Routing]
                TWIN_RT[Twin Runtime]
                AGENT_RT[Agent Runtime]
                CTX_DEL[Context Delivery]
            end

            subgraph EXECUTION[Execution Infrastructure]
                WORKFLOWS[Workflows]
                QUEUES[Queues]
                DURABLE[Durable Execution]
                PIPELINES[Pipelines]
            end

            subgraph GOVERNANCE[Governance]
                POLICIES[Policies]
                APPROVALS[Approvals]
                RISK[Risk]
                AUDIT[Audit]
            end

            subgraph COMMUNICATIONS[Communications]
                EMAIL[Email]
                SLACK[Slack]
                CHAT[Chat]
                NOTIF[Notifications]
            end

            subgraph INFRA[Infrastructure]
                COMPUTE[Compute]
                STORAGE[Storage]
                NETWORK[Networking]
                SECRETS[Secrets]
                OBS[Observability]
                DEPLOY[Deployment]
            end
        end

        subgraph PURPOSE["Purpose:"]
            P[Provide the identity, connectivity, AI, execution,
            communication, governance, and infrastructure required
            to operate SpineWorkspace]
        end

        subgraph PRINCIPLE["Key Principle:"]
            PR[Platform enables the product, but is conceptually separate

            Broad underneath, narrow at the surface]
        end
    end

    L12_TITLE --> COMPONENTS
    COMPONENTS --> PURPOSE
    PURPOSE --> PRINCIPLE

    style L12 fill:#ff9,stroke:#333,stroke-width:4px
    style COMPONENTS fill:#ff9,stroke:#333
    style IDENTITY fill:#ff9,stroke:#333
    style CONNECTIVITY fill:#ff9,stroke:#333
    style AI fill:#ff9,stroke:#333
    style EXECUTION fill:#ff9,stroke:#333
    style GOVERNANCE fill:#ff9,stroke:#333
    style COMMUNICATIONS fill:#ff9,stroke:#333
    style INFRA fill:#ff9,stroke:#333
    style PURPOSE fill:#f96,stroke:#333
    style PRINCIPLE fill:#f96,stroke:#333,stroke-width:2px
```

**Definition:**

> The Platform (SpineWorkspace Substrate) provides the **enabling infrastructure** - identity, connectivity, AI, execution, communication, governance, and infrastructure - that makes SpineWorkspace possible.

**Key Insight:** The platform is **underneath all levels**, enabling them but not part of the work hierarchy itself.

---

## 🔄 THE COMPLETE LOOP (How It All Fits Together)

```mermaid
flowchart TB
    subgraph LOOP["The Complete 12-Level Operating Loop"]
        L1[LEVEL 1: ORGANIZATION
        Goals • Needs • Objectives] --> L2[LEVEL 2: HUMAN WORK
        Roles • Responsibilities • Work]

        L2 --> L3[LEVEL 3: ORGANIZATIONAL REALITY
        Canonical Spine - Truth]

        L3 --> L4[LEVEL 4: PROJECTION
        Role/Domain-Specific Views]

        L4 --> L5[LEVEL 5: USER EXPERIENCE
        User Workbench]

        L5 --> L6[LEVEL 6: AI WORK
        Twin + Twin Workbench]

        L6 --> L7[LEVEL 7: WORK COORDINATION
        Work Graph + Allocation]

        L7 --> L8[LEVEL 8: SPECIALIZED INTELLIGENCE
        Coworker + Agents]

        L8 --> L9[LEVEL 9: EXECUTION
        Capabilities + Workflows]

        L9 --> L10[LEVEL 10: SOURCE SYSTEMS
        CRM • ERP • Billing]

        L10 --> L11[LEVEL 11: RECONCILIATION
        Sync + Verify]

        L11 --> L3

        L12[LEVEL 12: PLATFORM
        SpineWorkspace Substrate] -.-> L1
        L12 -.-> L2
        L12 -.-> L3
        L12 -.-> L4
        L12 -.-> L5
        L12 -.-> L6
        L12 -.-> L7
        L12 -.-> L8
        L12 -.-> L9
        L12 -.-> L10
        L12 -.-> L11
    end

    style LOOP fill:#f96,stroke:#333
    style L1 fill:#ff9,stroke:#333
    style L2 fill:#ff9,stroke:#333
    style L3 fill:#f96,stroke:#333
    style L4 fill:#bbf,stroke:#333
    style L5 fill:#9f9,stroke:#333
    style L6 fill:#9f9,stroke:#333
    style L7 fill:#9f9,stroke:#333
    style L8 fill:#bbf,stroke:#333
    style L9 fill:#bbf,stroke:#333
    style L10 fill:#f96,stroke:#333
    style L11 fill:#f96,stroke:#333
    style L12 fill:#ff9,stroke:#333,stroke-width:4px
```

---

## 📊 HIERARCHY SUMMARY TABLE

| Level | Name                         | Purpose                        | Key Components                                                                    | Color                                                            |
| ----- | ---------------------------- | ------------------------------ | --------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| 1     | **ORGANIZATION**             | Define business direction      | Goals, Needs, Objectives, Standards, Policies, Responsibilities, Priorities       | ![#ff9](https://via.placeholder.com/15/ff9/000000?text=+) `#ff9` |
| 2     | **HUMAN WORK**               | Translate objectives to action | Roles, Responsibilities, Domains, Assigned Work                                   | ![#ff9](https://via.placeholder.com/15/ff9/000000?text=+) `#ff9` |
| 3     | **ORGANIZATIONAL REALITY**   | Hold authoritative truth       | Canonical Spine, Entities, State, Memory, Events                                  | ![#f96](https://via.placeholder.com/15/f96/000000?text=+) `#f96` |
| 4     | **PROJECTION**               | Create role-specific views     | Projection Engine, RBAC, Context Assembly                                         | ![#bbf](https://via.placeholder.com/15/bbf/000000?text=+) `#bbf` |
| 5     | **USER EXPERIENCE**          | Human operational surface      | User Workbench, Decisions, Approvals, Monitoring                                  | ![#9f9](https://via.placeholder.com/15/9f9/000000?text=+) `#9f9` |
| 6     | **AI WORK**                  | AI operational environment     | User Twin, Twin Workbench, Reasoning, Planning, Delegation                        | ![#9f9](https://via.placeholder.com/15/9f9/000000?text=+) `#9f9` |
| 7     | **WORK COORDINATION**        | Manage work lifecycle          | Work Graph, Work Allocation, Assignments                                          | ![#9f9](https://via.placeholder.com/15/9f9/000000?text=+) `#9f9` |
| 8     | **SPECIALIZED INTELLIGENCE** | Domain-specific capabilities   | Coworker, Domain Agents, Specialist Agents                                        | ![#bbf](https://via.placeholder.com/15/bbf/000000?text=+) `#bbf` |
| 9     | **EXECUTION**                | Perform actual work            | Capabilities, Workflows, Pipelines, APIs, MCP, Tools                              | ![#bbf](https://via.placeholder.com/15/bbf/000000?text=+) `#bbf` |
| 10    | **SOURCE SYSTEMS**           | Hold actual business state     | CRM, ERP, Billing, Communications, Other Platforms                                | ![#f96](https://via.placeholder.com/15/f96/000000?text=+) `#f96` |
| 11    | **RECONCILIATION**           | Sync and verify                | State Synchronization, Verification, Reconciliation Engine                        | ![#f96](https://via.placeholder.com/15/f96/000000?text=+) `#f96` |
| 12    | **PLATFORM**                 | Enabling infrastructure        | Identity, Connectivity, AI, Execution, Governance, Communications, Infrastructure | ![#ff9](https://via.placeholder.com/15/ff9/000000?text=+) `#ff9` |

---

## 🎯 THE FINAL TRUTH

**The entire architecture can be stated in one sentence:**

> **SpineWorkspace builds SpineWorkspace to give humans and AI a shared, governed way to work on business objectives, using Spine Fabric as the contextual business memory layer, operational projections as the working environment, the Twin as the user's AI work partner, and the platform's capabilities, agents, workflows and connectivity to execute and reconcile work across the systems an organization already uses.**

---

## ✅ VERIFICATION CHECKLIST

- [x] 12 levels are distinctly defined
- [x] Each level has clear purpose and components
- [x] The hierarchy is strict and non-overlapping
- [x] The loop is complete and coherent
- [x] Platform is underneath all levels
- [x] All previous ontology points are incorporated
- [x] The model is internally consistent

---

## 📚 NAVIGATION

**Previous:** [The Three Worlds](./00_THREE_WORLDS.md)  
**Next:** [Organization to Work Flow](./02_ORGANIZATION_TO_WORK.md)

**All Documents:**

- [00. Three Worlds](./00_THREE_WORLDS.md) - The fundamental distinction
- [01. 12-Level Hierarchy](./01_12_LEVEL_HIERARCHY.md) - The complete structure
- [02. Organization to Work](./02_ORGANIZATION_TO_WORK.md) - Levels 1-2 deep dive
- [03. Spine Fabric](./03_SPINE_FABRIC.md) - Level 3 deep dive
- [04. Projection Layer](./04_PROJECTION_LAYER.md) - Level 4 deep dive
- [05. User Experience](./05_USER_EXPERIENCE.md) - Level 5 deep dive
- [06. AI Work](./06_AI_WORK.md) - Level 6 deep dive
- [07. Work Coordination](./07_WORK_COORDINATION.md) - Level 7 deep dive
- [08. Specialized Intelligence](./08_SPECIALIZED_INTEL.md) - Level 8 deep dive
- [09. Execution](./09_EXECUTION.md) - Level 9 deep dive
- [10. Source Systems](./10_SOURCE_SYSTEMS.md) - Level 10 deep dive
- [11. Reconciliation](./11_RECONCILIATION.md) - Level 11 deep dive
- [12. Platform Substrate](./12_PLATFORM_SUBSTRATE.md) - Level 12 deep dive
- [13. Operating Loop](./13_OPERATING_LOOP.md) - The complete end-to-end flow
- [14. Three Worlds Visual](./14_THREE_WORLDS_VISUAL.md) - Visual representation
- [15. Cost of Work](./15_COST_OF_WORK.md) - The economic model
