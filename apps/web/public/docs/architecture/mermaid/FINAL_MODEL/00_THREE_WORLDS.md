# 🌍 THE THREE WORLDS (The Critical Distinction)

> **Status:** FROZEN - Core Architectural Doctrine
> **Date:** July 2026
> **Authority:** Nirmal (Founder) + Vibe Code
> **Purpose:** The fundamental separation that makes SpineWorkspace coherent

---

## 🎯 THE CORE INSIGHT

**Your architecture defines THREE DISTINCT WORLDS that must NEVER be conflated:**

1. **Canonical Organizational World (SPINE)** - _What is actually true?_
2. **Operational Working World (SANDBOX)** - _What are we working with?_
3. **Human Operational World (WORKBENCH)** - _What does this user need to see/do?_

**This is the single most important architectural decision.**

---

## 🌐 WORLD 1: CANONICAL ORGANIZATIONAL WORLD (SPINE)

```mermaid
flowchart TB
    subgraph WORLD1["World 1: Canonical Organizational World"]
        SPINE[SPINE
        The authoritative source of truth]

        subgraph CONTAINS["Contains:"]
            ORG[Organizations]
            PEOPLE[People]
            CUSTOMERS[Customers]
            ACCOUNTS[Accounts]
            PRODUCTS[Products]
            CONTRACTS[Contracts]
            TRANSACTIONS[Transactions]
            WORK[Work]
            RELATIONSHIPS[Relationships]
            DECISIONS[Decisions]
            EVENTS[Events]
            EVIDENCE[Evidence]
            POLICIES[Policies]
            ORG_STATE[Organizational State]
            HISTORY[Historical Continuity]
        end

        subgraph PRINCIPLE["Key Principle:"]
            P1[This is NOT an LLM memory]
            P2[This is the organizational continuity substrate]
            P3[Only Pipeline can write to this world]
            P4[AI does NOT directly own or mutate this]
        end
    end

    SPINE --> |answers| QUESTION1["What is actually true about the organization?"]

    style WORLD1 fill:#f96,stroke:#333,stroke-width:4px
    style CONTAINS fill:#f96,stroke:#333
    style PRINCIPLE fill:#ff9,stroke:#333
```

**Definition:**

> The Canonical Organizational World is the **authoritative representation** of everything that is **actually true** about the organization. It contains the **durable, versioned, provenance-tracked** records that define the business.

**Characteristics:**

- ✅ **Authoritative**: This is the source of truth
- ✅ **Durable**: Records persist indefinitely
- ✅ **Versioned**: Every change is tracked
- ✅ **Provenance**: Every field knows its origin
- ✅ **Governed**: Writes require approval
- ❌ **NOT LLM Memory**: This is not a vector database or embedding store
- ❌ **NOT Operational State**: This is not the working context

---

## 🏗️ WORLD 2: OPERATIONAL WORKING WORLD (SANDBOX / OPERATIONAL PLANE)

```mermaid
flowchart TB
    subgraph WORLD2["World 2: Operational Working World"]
        SANDBOX[OPERATIONAL PLANE / SANDBOX
        Governed working context]

        subgraph CONTAINS["Contains:"]
            RE[Relevant Entities]
            RH[Relevant History]
            CW[Current Work]
            TS[Task State]
            DOCS[Retrieved Documents]
            CC[Communication Context]
            TR[Tool Results]
            AO[Agent Outputs]
            PC[Proposed Changes]
            IRA[Intermediate Reasoning Artifacts]
            TES[Temporary Execution State]
        end

        subgraph PRINCIPLE["Key Principle:"]
            P1[AI works with a PROJECTION of organizational reality]
            P2[AI does NOT own organizational reality]
            P3[This is a governed sandbox, not a second truth store]
            P4[Derived from Canonical Spine through controlled context assembly]
        end
    end

    SANDBOX --> |answers| QUESTION2["What does the human and AI need to work on right now?"]

    style WORLD2 fill:#bbf,stroke:#333,stroke-width:4px
    style CONTAINS fill:#bbf,stroke:#333
    style PRINCIPLE fill:#9f9,stroke:#333
```

**Definition:**

> The Operational Working World is the **governed sandbox** where humans and AI **actually perform work**. It contains the **relevant, context-filtered, policy-bounded** information needed to complete tasks.

**Characteristics:**

- ✅ **Contextual**: Only what's relevant to current work
- ✅ **Governed**: Access controlled by policies and permissions
- ✅ **Temporary**: State may be ephemeral
- ✅ **Derived**: Built from Canonical Spine + current context
- ✅ **Bounded**: Limited to what's needed for the task
- ❌ **NOT Authoritative**: This is not the source of truth
- ❌ **NOT Complete**: This is not the full organizational record

---

## 👥 WORLD 3: HUMAN OPERATIONAL WORLD (WORKBENCH)

```mermaid
flowchart TB
    subgraph WORLD3["World 3: Human Operational World"]
        WORKBENCH[USER WORKBENCH
        Role-specific operational surface]

        subgraph CONTAINS["Contains:"]
            ROLE[Role-Specific Views]
            DOMAIN[Domain-Specific Data]
            RESP[Responsibility-Specific Actions]
            DEC[Decisions]
            APPR[Approvals]
            MON[Monitoring]
            COMM[Communications]
        end

        subgraph PRINCIPLE["Key Principle:"]
            P1[One organization, one canonical reality]
            P2[Many governed projections]
            P3[Same underlying truth, different operational views]
            P4[RBAC + Context + Current Work determine the view]
        end

        subgraph EXAMPLE["Example:"]
            CFO[CFO sees: Financial projections, risk metrics, approval queues]
            CSM[CSM sees: Account health, renewal status, engagement history]
            SALES[Sales Rep sees: Pipeline, opportunities, customer communications]
        end
    end

    WORKBENCH --> |answers| QUESTION3["What does this particular human need to see and do?"]

    style WORLD3 fill:#9f9,stroke:#333,stroke-width:4px
    style CONTAINS fill:#9f9,stroke:#333
    style PRINCIPLE fill:#ff9,stroke:#333
    style EXAMPLE fill:#ddd,stroke:#333
```

**Definition:**

> The Human Operational World is the **role-specific, domain-specific, responsibility-specific** view that each human sees. It is the **operational surface** where work actually gets done.

**Characteristics:**

- ✅ **Personalized**: Tailored to the user's role and responsibilities
- ✅ **Contextual**: Shows only what's relevant to the user
- ✅ **Actionable**: Enables the user to perform their work
- ✅ **Consistent**: All users see projections of the same underlying truth
- ❌ **NOT Isolated**: Changes propagate to Canonical Spine
- ❌ **NOT Complete**: Users see only what they're authorized for

---

## 🔄 THE RELATIONSHIP BETWEEN THE THREE WORLDS

```mermaid
flowchart TB
    subgraph RELATIONSHIP["The Three Worlds Relationship"]
        W1[World 1: Canonical Spine
        Authoritative Truth]
        W2[World 2: Operational Plane
        Governed Sandbox]
        W3[World 3: User Workbench
        Role-Specific View]

        W1 --> |Projection Engine| W2
        W2 --> |Context Assembly| W3
        W3 --> |User Actions| W2
        W2 --> |Promotion Gate| W1

        subgraph FLOW["The Flow:"]
            F1[Canonical Spine holds truth]
            F2[Projection Engine creates operational context]
            F3[Context Assembly builds work-specific view]
            F4[User Workbench displays role-appropriate projection]
            F5[User actions in Workbench]
            F6[Actions executed in Operational Plane]
            F7[Results reconciled back to Canonical Spine]
        end
    end

    style RELATIONSHIP fill:#f96,stroke:#333
    style FLOW fill:#bbf,stroke:#333
```

---

## 🎯 THE CRITICAL AUTHORITY BOUNDARY

```mermaid
flowchart TB
    subgraph BOUNDARY["The AI Authority Boundary"]
        CANONICAL[Canonical Spine
        Organizational Truth]

        OPERATIONAL[Operational Plane
        Working Context]

        AI[AI / Twin / Agents
        Operate here only]

        CANONICAL --> |read-only, governed| OPERATIONAL
        OPERATIONAL --> |writes| CANONICAL
        AI --> |operates on| OPERATIONAL
        AI -.- |CANNOT directly access| CANONICAL

        subgraph RULE["The Rule:"]
            R[AI does NOT directly own or mutate
            canonical organizational truth.

            AI operates on governed operational
            projections derived from Spine.]
        end
    end

    style BOUNDARY fill:#f96,stroke:#333
    style RULE fill:#ff9,stroke:#333,stroke-width:4px
```

**This is the most important architectural invariant.**

---

## 📊 COMPARISON TABLE

| Aspect           | Canonical Organizational World | Operational Working World | Human Operational World   |
| ---------------- | ------------------------------ | ------------------------- | ------------------------- |
| **Purpose**      | What is actually true?         | What are we working with? | What does this user need? |
| **Ownership**    | Organization                   | Work session              | User                      |
| **Scope**        | Complete business truth        | Current work context      | Role-specific view        |
| **Persistence**  | Permanent, versioned           | Temporary, bounded        | Session-based             |
| **Authority**    | Governed writes only           | Derived from canonical    | RBAC-controlled           |
| **Access**       | Pipeline only                  | Policy-filtered           | Role-filtered             |
| **Truth Status** | Authoritative                  | Derived                   | Projected                 |
| **AI Access**    | Read-only (governed)           | Read/write (governed)     | Read-only                 |
| **Human Access** | Through projections            | Through workbench         | Direct                    |

---

## ✅ VERIFICATION CHECKLIST

- [x] Three worlds are distinctly defined
- [x] Each world has clear purpose and boundaries
- [x] Authority boundary is explicitly stated
- [x] AI cannot directly mutate canonical truth
- [x] Projections flow from canonical to operational to human
- [x] Reconciliation flows back from operational to canonical
- [x] The model is internally consistent

---

## 🎯 THE ONE-SENTENCE SUMMARY

> **Canonical Spine holds the truth, Operational Plane provides the working context, User Workbench delivers the role-specific view - and AI operates only on governed projections of the truth, never on the truth itself.**

---

**Next:** [Level 1: The 12-Level Hierarchy](./01_12_LEVEL_HIERARCHY.md)
