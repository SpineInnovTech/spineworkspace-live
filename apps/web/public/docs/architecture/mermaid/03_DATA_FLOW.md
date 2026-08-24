# 🌊 LEVEL 3: DATA FLOW DIAGRAMS (Information Movement)

> **Purpose:** Show how data moves through the system at different stages
> **Audience:** Engineers, Data Architects, Integration Specialists
> **Scope:** Event flow, context assembly, work lifecycle, continuity, reconciliation

---

## 3.0 The Ultimate Loop (From Your Ontology #108)

```mermaid
flowchart TB
    subgraph LOOP["The Ultimate SpineWorkspace Loop"]
        BG[BUSINESS GOAL] --> OBJ[OBJECTIVE]
        OBJ --> WORK[WORK]
        WORK --> SC[SHARED CONTEXT]
        SC --> SPINE[SPINE]
        SPINE --> TWIN[TWIN]
        
        TWIN --> UNDERSTAND[UNDERSTAND]
        TWIN --> ALLOCATE[ALLOCATE]
        
        UNDERSTAND & ALLOCATE --> HA[HUMAN + AI]
        
        HA --> DECIDE[DECIDE]
        HA --> EXECUTE[EXECUTE]
        
        DECIDE & EXECUTE --> VERIFY[VERIFY]
        VERIFY --> RECONCILE[RECONCILIATION]
        RECONCILE --> OUTCOME[OUTCOME]
        OUTCOME --> LEARN[LEARN]
        LEARN --> CONTINUITY[CONTINUITY]
        CONTINUITY --> NEXT[NEXT WORK]
        NEXT --> WORK
    end
    
    subgraph VALUE_CHAIN["The Business Value Chain"]
        SC2[Shared Context] --> CA[Correct Work Allocation] --> HJ[Human Judgment] --> AL[AI Leverage] --> GE[Governed Execution] --> OC[Operational Continuity] --> MVW[More Valuable Work Completed] --> HP[Higher Productivity] --> BS[Better Operating Standards] --> BO[Better Business Outcomes] --> IE[Improved Economics]
    end
    
    LOOP --> VALUE_CHAIN
    
    style LOOP fill:#f96,stroke:#333
    style VALUE_CHAIN fill:#9f9,stroke:#333
```

---

## 3.1 The Event Flow (From CANONICAL_ARCHITECTURE_V4.md)

```mermaid
flowchart TB
    subgraph EVENT_FLOW["Event Flow"]
        CAP[Capability] --> EXEC[Execution]
        EXEC --> SC2[Spine Commit]
        SC2 --> EB[Event Bus]
        
        EB --> SE[Sync Engine]
        EB --> PE[Projection Engine]
        EB --> IE[Intelligence Engine]
        EB --> NE[Notification Engine]
        EB --> AE[Automation Engine]
        EB --> ANE[Analytics Engine]
    end
    
    style EVENT_FLOW fill:#bbf,stroke:#333
```

**Everything after Spine commit is event-driven.**

---

## 3.2 The Work Lifecycle (From Your Ontology #79)

```mermaid
flowchart TB
    subgraph WORK_LIFECYCLE["Work Item Lifecycle"]
        CREATED[CREATED] --> UNDERSTANDING[UNDERSTANDING]
        UNDERSTANDING --> PLANNED[PLANNED]
        PLANNED --> READY[READY]
        READY --> EXECUTING[EXECUTING]
        EXECUTING --> WAITING[WAITING]
        WAITING --> VERIFYING[VERIFYING]
        VERIFYING --> RECONCILING[RECONCILING]
        RECONCILING --> COMPLETED[COMPLETED]
        
        subgraph SIDE_STATES["Side States"]
            READY --> BLOCKED[BLOCKED]
            EXECUTING --> FAILED[FAILED]
            VERIFYING --> REJECTED[REJECTED]
            READY --> CANCELLED[CANCELLED]
            EXECUTING --> ESCALATED[ESCALATED]
            WAITING --> EXPIRED[EXPIRED]
        end
    end
    
    style WORK_LIFECYCLE fill:#f96,stroke:#333
    style SIDE_STATES fill:#f99,stroke:#333
```

**Waiting is not failure.** Work may legitimately wait for:
- Human decision
- Manager approval
- External response
- Scheduled time
- Customer response
- Agent completion
- System availability

---

## 3.3 Context Assembly (From Your Ontology #20)

```mermaid
flowchart TB
    subgraph CONTEXT_ASSEMBLY["Context Assembly Process"]
        UI[User Interaction] --> WI[Work Identification]
        WI --> EI[Entity Identification]
        EI --> SR[Spine Retrieval]
        SR --> RE[Relationship Expansion]
        RE --> HR[Historical Relevance]
        HR --> PR[Policy Retrieval]
        PR --> UA[User Authority]
        UA --> CS[Current State]
        CS --> EVID[Evidence]
        EVID --> CB[Context Bundle]
    end
    
    subgraph CONTEXT_BUNDLE["Context Bundle Contents"]
        WORK[Work] --> CB2[Context Bundle]
        OBJ[Objective] --> CB2
        ENTITIES[Entities] --> CB2
        CURRENT_STATE[Current State] --> CB2
        RELEVANT_HISTORY[Relevant History] --> CB2
        RELATIONSHIPS[Relationships] --> CB2
        EVIDENCE[Evidence] --> CB2
        POLICIES[Policies] --> CB2
        AUTHORITY[Authority] --> CB2
        RISKS[Risks] --> CB2
        USER_PREFERENCES[User Preferences] --> CB2
        AVAILABLE_CAPABILITIES[Available Capabilities] --> CB2
        CONSTRAINTS[Constraints] --> CB2
    end
    
    CONTEXT_ASSEMBLY --> CONTEXT_BUNDLE
    
    style CONTEXT_ASSEMBLY fill:#bbf,stroke:#333
    style CONTEXT_BUNDLE fill:#9f9,stroke:#333
```

---

## 3.4 The Continuity Pipeline (From CANONICAL_PLATFORM_ARCHITECTURE.md)

```mermaid
flowchart TB
    subgraph CREAMY_LOAD["Creamy Load - Initial Hydration"]
        DISCOVER[DISCOVER
        Inspect schemas, objects, fields] --> SELECT[SELECT
        Apply tenant config, role rules]
        SELECT --> EXTRACT[EXTRACT
        Retrieve operational data]
        EXTRACT --> PARSE[PARSE
        Understand provider payloads]
        PARSE --> NORMALIZE[NORMALIZE
        Convert to IW primitives]
        NORMALIZE --> SYNTHESIZE[SYNTHESIZE
        Resolve semantic meaning]
        SYNTHESIZE --> RELATE[RELATE
        Build relationships]
        RELATE --> GOVERN[GOVERN
        Apply scope, retention, authority]
        GOVERN --> PROMOTE[PROMOTE
        To Adaptive Spine]
        PROMOTE --> HYDRATE[HYDRATE
        Build Spine Cache, Entity 360]
    end
    
    subgraph DELTA_LOAD["Delta Load - Continuous Hydration"]
        DETECT[DETECT CHANGE] --> CAPTURE[CAPTURE DELTA]
        CAPTURE --> RESOLVE[RESOLVE SOURCE AND ENTITY]
        RESOLVE --> PNS2[PARSE → NORMALIZE → SYNTHESIZE]
        PNS2 --> COMPARE[COMPARE WITH SPINE STATE]
        COMPARE --> GPQ[GOVERN → PROMOTE OR QUEUE]
        GPQ --> INVALIDATE[INVALIDATE / REFRESH CACHE]
        INVALIDATE --> REHYDRATE[REHYDRATE ACTIVE CONTEXT]
    end
    
    subgraph SIGNALS["Signal Sources"]
        WH[Webhooks] --> DETECT
        PE2[Provider Events] --> DETECT
        CDC[Change Data Capture] --> DETECT
        POLL[Polling] --> DETECT
        INC[Incremental APIs] --> DETECT
        MCP2[MCP Resource Changes] --> DETECT
        FILE[File Changes] --> DETECT
        LOCAL[Local Workbench Mutations] --> DETECT
        AGENT[Agent Outcomes] --> DETECT
        TOOL[Tool-to-Tool Actions] --> DETECT
    end
    
    CREAMY_LOAD --> CommonConnectedSurface
    DELTA_LOAD --> CommonConnectedSurface
    
    subgraph CommonConnectedSurface["Common Connected Surface"]
        CS2[CRM · Support · Communication · Billing · Product · Projects · Finance · Engineering · Hiring · Legal · Marketing · Operations · Files · AI systems · MCP tools · Internal services · Knowledge bases]
    end
    
    style CREAMY_LOAD fill:#9f9,stroke:#333
    style DELTA_LOAD fill:#9f9,stroke:#333
    style SIGNALS fill:#ff9,stroke:#333
    style CommonConnectedSurface fill:#bbf,stroke:#333
```

**Creamy Load builds continuity. Delta Load maintains continuity.**

---

## 3.5 The Spine Networking (From CANONICAL_PLATFORM_ARCHITECTURE.md)

```mermaid
graph TD
    subgraph POINT_TO_POINT["Point-to-Point (Without Spine)"]
        A[Tool A] --> B[Tool B]
        A --> C[Tool C]
        B --> C
        C --> D[Tool D]
        D --> E[Tool E]
    end
    
    subgraph SPINE_NETWORK["Spine Network (With IntegrateWise)"]
        A2[Tool A] --> IW[IW CONNECTED SURFACE / SPINE NETWORK]
        B2[Tool B] --> IW
        C2[Tool C] --> IW
        D2[Tool D] --> IW
        E2[Tool E] --> IW
    end
    
    subgraph BENEFITS["What Spine Network Enables"]
        CTTE[Cross-tool entity resolution]
        CTFC[Cross-tool field composition]
        CTCR[Cross-tool context retrieval]
        CTCE[Cross-tool capability execution]
        CTEP[Cross-tool event propagation]
        CTS[Cross-tool synchronization]
        CTM[Cross-tool memory]
        CTC[Cross-tool continuity]
    end
    
    SPINE_NETWORK --> BENEFITS
    
    style POINT_TO_POINT fill:#f99,stroke:#333
    style SPINE_NETWORK fill:#9f9,stroke:#333
    style BENEFITS fill:#9f9,stroke:#333
```

**Formula:**
```
CONNECTED SYSTEMS + CREAMY LOAD + DELTA LOAD + ADAPTIVE SPINE
+ SPINE NETWORKING + GOVERNED DATA SHARING + CAPABILITY FABRIC
= COMMON CONNECTED SURFACE
```

---

## 3.6 The OODA Loop with Data Flow (From TWIN_CONSTITUTION.md)

```mermaid
flowchart TB
    subgraph OODA_LOOP["Twin's OODA Loop with Data"]
        OBSERVE[Observe
        Ingest signals from connectors, Spine, and events] --> ORIENT[Orient
        Build context from memory, playbooks, entity relationships]
        ORIENT --> DECIDE[Decide
        Score confidence, risk, and evidence]
        DECIDE --> ACT[Act → Proposal
        Emit proposal for human approval or auto-approve within policy]
    end
    
    subgraph DATA_SOURCES["Data Sources"]
        CONNECTORS[Connectors] --> OBSERVE
        SPINE2[Spine] --> OBSERVE
        EVENTS[Events] --> OBSERVE
        MEMORY2[Memory] --> ORIENT
        PLAYBOOKS[Playbooks] --> ORIENT
        ENTITIES2[Entities] --> ORIENT
        RELATIONSHIPS2[Relationships] --> ORIENT
    end
    
    subgraph PROPOSAL_FLOW["Proposal Flow"]
        ACT --> PROPOSAL[Proposal Generated]
        PROPOSAL --> HITL[Human in the Loop]
        HITL --> |Approve| EXECUTION[Execution]
        HITL --> |Reject| REVISION[Revision]
        EXECUTION --> RECEIPT[Receipt]
        RECEIPT --> VERIFICATION[Verification]
        VERIFICATION --> OUTCOME2[Outcome]
        OUTCOME2 --> LEARNING[Learning]
    end
    
    style OODA_LOOP fill:#bbf,stroke:#333
    style DATA_SOURCES fill:#9f9,stroke:#333
    style PROPOSAL_FLOW fill:#9f9,stroke:#333
```

---

## 3.7 The Work Allocation Flow (From Your Ontology #35-#36)

```mermaid
flowchart TB
    subgraph ALLOCATION_FLOW["Work Allocation Flow"]
        WI[Work Item] --> CA[Capability Assessment]
        WI --> AU[Authority Check]
        WI --> RR[Responsibility Review]
        WI --> RI[Risk Assessment]
        WI --> CO[Complexity Analysis]
        WI --> CTX[Context Evaluation]
        WI --> UR[Urgency Check]
        WI --> COST[Cost Calculation]
        WI --> AV[Availability Check]
        WI --> PF[Preference Analysis]
        WI --> HP[Historical Performance]
        WI --> POL[Policy Check]
        WI --> HRR[Human Relationship Requirement]
        WI --> JUD[Judgment Need]
        WI --> ACC[Accountability Need]
        
        CA & AU & RR & RI & CO & CTX & UR & COST & AV & PF & HP & POL & HRR & JUD & ACC --> SCORING[Scoring Engine]
        
        SCORING --> PARTICIPANTS[Participants:
        Human, Twin, Domain Agent, General Worker,
        External Agent, Workflow, System, Human+AI]
        
        PARTICIPANTS --> SELECTION[Optimal Participant Selected]
        SELECTION --> ALLOCATION[Work Allocated]
    end
    
    subgraph SCORING_ALGORITHM["Scoring Algorithm"]
        CAP_SCORE[Capability Score: 0-100] --> WS[Weighted Sum]
        AUTH_SCORE[Authority Score: 0-100] --> WS
        RISK_SCORE[Risk Score: 0-100, inverted] --> WS
        COST_SCORE[Cost Score: 0-100, inverted] --> WS
        CTX_SCORE[Context Fit Score: 0-100] --> WS
        PERF_SCORE[Performance Score: 0-100] --> WS
        
        WS --> TOTAL[TOTAL SCORE]
    end
    
    style ALLOCATION_FLOW fill:#9f9,stroke:#333
    style SCORING_ALGORITHM fill:#bbf,stroke:#333
```

---

## 3.8 The Governance Flow (From Your Ontology #45-#58)

```mermaid
flowchart TB
    subgraph GOVERNANCE_FLOW["Governance Flow"]
        CI[Capability Invocation] --> GATE1[Gate 1: Pre-Proposal Evaluation]
        
        subgraph GATE1["Gate 1: Pre-Proposal"]
            RL[role/scopes/allowlists/denylists] --> DEC1[Output: ALLOW_PROCEED | DENY | REQUIRE_PRE_APPROVAL]
        end
        
        GATE1 --> TP[Twins Processing / Execution Plan Generation]
        TP --> GATE2[Gate 2: Post-Proposal Evaluation]
        
        subgraph GATE2["Gate 2: Post-Proposal"]
            RS[risk scoring, evidence linking, confidence floors] --> DEC2[Output: AUTO_APPROVE | REQUIRE_HUMAN_APPROVAL | DENY]
        end
        
        GATE2 --> EXEC[Execution]
    end
    
    subgraph PROPOSAL_LIFECYCLE["Proposal Lifecycle"]
        PROPOSAL[Proposal] --> EVIDENCE[Evidence]
        EVIDENCE --> RISK[Risk]
        RISK --> AUTH_CHECK[Authority Check]
        AUTH_CHECK --> HUMAN_APPR[Human Approval]
        HUMAN_APPR --> EXECUTION[Execution]
    end
    
    subgraph REJECTION_FLOW["Rejection Flow"]
        REJECT[Reject] --> WHY[Why?]
        WHY --> WRONG_ACTION[Wrong action]
        WHY --> MISSING_CONTEXT[Missing context]
        WHY --> WRONG_TIMING[Wrong timing]
        WHY --> WRONG_ASSUMPTION[Wrong assumption]
        WHY --> NEED_APPROVAL[Need approval]
        WHY --> NEED_ALTERNATIVE[Need alternative]
        
        WRONG_ACTION & MISSING_CONTEXT & WRONG_TIMING & WRONG_ASSUMPTION & NEED_APPROVAL & NEED_ALTERNATIVE --> RE_ENTER[Re-enter OODA Loop]
    end
    
    style GOVERNANCE_FLOW fill:#f96,stroke:#333
    style PROPOSAL_LIFECYCLE fill:#9f9,stroke:#333
    style REJECTION_FLOW fill:#f99,stroke:#333
```

---

## 3.9 The Execution and Reconciliation Flow

```mermaid
flowchart TB
    subgraph EXECUTION_FLOW["Execution Flow"]
        APPROVED[Approved Proposal] --> AGENT_SELECT[Agent Selected]
        AGENT_SELECT --> TOOL_SELECT[Tool/Capability Selected]
        TOOL_SELECT --> EXECUTE[Execute]
        EXECUTE --> RECEIPT_GEN[Receipt Generated]
    end
    
    subgraph RECEIPT["Receipt Contents"]
        CAPABILITY[Capability]
        REQUEST_ID[Request ID]
        ACTOR[Actor]
        TIMESTAMP[Timestamp]
        TARGET_SYSTEM[Target System]
        INPUT[Input]
        RESULT[Result]
        EXTERNAL_ID[External ID]
        STATUS[Status]
        EVIDENCE[Evidence]
    end
    
    subgraph RECONCILIATION_FLOW["Reconciliation Flow"]
        RECEIPT_GEN --> RECONCILE[Reconciliation]
        RECONCILE --> CHECK[Did the intended action produce the expected business state?]
        
        CHECK --> |Yes| SUCCESS[Technical Success = Business Success]
        CHECK --> |No| FAILURE[Technical Success ≠ Business Success]
        
        FAILURE --> RETRY[Retry?]
        RETRY --> |Safe| RETRY_EXEC[Retry Execution]
        RETRY --> |Not Safe| ESCALATE[Escalate]
        
        SUCCESS --> OUTCOME[Outcome Achieved]
        OUTCOME --> LEARNING[Learning]
    end
    
    EXECUTION_FLOW --> RECEIPT
    RECEIPT --> RECONCILIATION_FLOW
    
    style EXECUTION_FLOW fill:#9f9,stroke:#333
    style RECEIPT fill:#bbf,stroke:#333
    style RECONCILIATION_FLOW fill:#f96,stroke:#333
```

---

## 3.10 The Continuity Model (From Your Ontology #26-#28)

```mermaid
flowchart TB
    subgraph CONTINUITY["Operational Continuity"]
        CD[Preservation of work identity, context, state, decisions, responsibility, evidence and progress as work moves through people, AI and systems]
    end
    
    subgraph CONTINUITY_COMPONENTS["Continuity Components"]
        WORK_ID[Work Identity] --> CONTINUITY
        CONTEXT[Context] --> CONTINUITY
        STATE[State] --> CONTINUITY
        DECISIONS[Decisions] --> CONTINUITY
        RESPONSIBILITY[Responsibility] --> CONTINUITY
        EVIDENCE2[Evidence] --> CONTINUITY
        PROGRESS[Progress] --> CONTINUITY
    end
    
    subgraph CONTINUITY_ACROSS["Continuity Across"]
        TIME[Time] --> CONTINUITY
        APPLICATIONS[Applications] --> CONTINUITY
        HUMANS[Humans] --> CONTINUITY
        AI2[AI] --> CONTINUITY
        AGENTS2[Agents] --> CONTINUITY
        CONVERSATIONS[Conversations] --> CONTINUITY
        WORKFLOWS[Workflows] --> CONTINUITY
        INTERRUPTIONS[Interruptions] --> CONTINUITY
        FAILURES[Failures] --> CONTINUITY
    end
    
    subgraph EVENT_DRIVEN["Event-Driven Continuity"]
        STRIPE[Stripe
        payment_failed event] --> SPINE_EVENT[Spine Event]
        SPINE_EVENT --> TWIN2[Twin]
        TWIN2 --> WORK_CREATED[Work Created/Updated]
        WORK_CREATED --> WORKBENCH[Workbench Projection]
    end
    
    style CONTINUITY fill:#bbf,stroke:#333
    style CONTINUITY_COMPONENTS fill:#9f9,stroke:#333
    style CONTINUITY_ACROSS fill:#9f9,stroke:#333
    style EVENT_DRIVEN fill:#9f9,stroke:#333
```

**Work can exist even before the human opens it.**

---

## 3.11 The Memory Model (From Your Ontology #24-#25)

```mermaid
flowchart TB
    subgraph MEMORY_TYPES["Memory Types"]
        MEMORY[Memory = Retained knowledge from prior events]
        
        subgraph EXAMPLES["Examples"]
            EX1[User prefers escalation before retry]
            EX2[Customer previously rejected payment retry]
            EX3[VP approved similar exception last month]
            EX4[This account has a special commercial agreement]
        end
    end
    
    subgraph CURRENT_STATE["Current State"]
        CS[Current State = What is true now?]
        
        subgraph DISTINCTION["Must be distinguishable from"]
            MEMORY2[Historical Memory]
        end
    end
    
    MEMORY_TYPES --> CURRENT_STATE
    
    style MEMORY_TYPES fill:#bbf,stroke:#333
    style CURRENT_STATE fill:#9f9,stroke:#333
```

---

## Summary: Level 3 Deliverables

✅ **Ultimate Loop** (Business Goal → Objective → Work → Shared Context → Spine → Twin → Understand/Allocate → Human+AI → Decide/Execute → Verify → Reconcile → Outcome → Learn → Continuity → Next Work)  
✅ **Event Flow** (Capability → Execution → Spine Commit → Event Bus → Sync/Projection/Intelligence/Notification/Automation/Analytics Engines)  
✅ **Work Lifecycle** (Created → Understanding → Planned → Ready → Executing → Waiting → Verifying → Reconciling → Completed + Side States)  
✅ **Context Assembly** (User Interaction → Work Identification → Entity Identification → Spine Retrieval → Relationship Expansion → Historical Relevance → Policy Retrieval → User Authority → Current State → Evidence → Context Bundle)  
✅ **Continuity Pipeline** (Creamy Load: Discover → Select → Extract → Parse → Normalize → Synthesize → Relate → Govern → Promote → Hydrate + Delta Load: Detect → Capture → Resolve → Parse/Normalize/Synthesize → Compare → Govern/Promote/Queue → Invalidate/Refresh → Rehydrate)  
✅ **Spine Networking** (Point-to-Point vs Spine Network + What it enables)  
✅ **OODA Loop with Data Flow** (Observe → Orient → Decide → Act/Proposal + Data Sources + Proposal Flow)  
✅ **Work Allocation Flow** (Work Item → 16+ Factor Assessment → Scoring Engine → Participants → Optimal Participant Selected → Work Allocated)  
✅ **Governance Flow** (Capability Invocation → Gate 1 → Twin Processing → Gate 2 → Execution + Proposal Lifecycle + Rejection Flow)  
✅ **Execution and Reconciliation Flow** (Approved Proposal → Agent/Tool Selected → Execute → Receipt Generated → Reconciliation → Check → Success/Failure → Retry/Escalate/Outcome → Learning)  
✅ **Continuity Model** (Operational Continuity Definition + Components + Across Dimensions + Event-Driven)  
✅ **Memory Model** (Memory vs Current State + Examples)  

**Next:** [Level 4: Component Deep Dives](./04_COMPONENT_DEEP_DIVES.md)
