# Hierarchical Agent Orchestration & Twin Stewardship Doctrine

## 1. Core Principle: Single Face to the User, Swarm in the Engine Room

In IntegrateWise, the human user has **ONE relationship: their Twin**.

Specialized agents exist exclusively as **headless internal workers** inside the Single Unified Agent Home. Under no circumstances does a specialized worker interrupt, ping, message, or report directly to the human user.

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           THE HUMAN OPERATOR                                │
│                     (Carefree & Noise-Free Execution)                       │
│                                                                             │
│   • Interacts exclusively with "My Twin"                                    │
│   • 4 Universal Actions: [Store] [Ask] [Assign] [Approve]                   │
│   • Zero prompt engineering, zero model tuning, zero agent management       │
└──────────────────────────────────────┬──────────────────────────────────────┘
                                       │ 1:1 Governed Channel
                                       ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                       THE TWIN (Chief of Staff & Steward)                   │
│                                                                             │
│   • Holds user's full operational context, active entity, role, and memory  │
│   • Translates user intent into structured internal task graphs             │
│   • Conducts, reviews, and synthesizes specialized worker outputs           │
│   • Packages mutations into cryptographically signed human proposals        │
└──────────────────────────────────────┬──────────────────────────────────────┘
                                       │ Internal Orchestration Bus (A2A)
         ┌─────────────────────────────┼─────────────────────────────┐
         ▼                             ▼                             ▼
┌──────────────────┐          ┌──────────────────┐          ┌──────────────────┐
│   TRIAGE AGENT   │          │   SCHEMA AGENT   │          │  COWORKER AGENT  │
│                  │          │                  │          │                  │
│ Ingests signals, │          │ Normalizes CRM,  │          │ Deep domain task │
│ emails, tickets, │          │ billing & ERP    │          │ execution (CS,   │
│ & alerts 24/7.   │          │ schemas into     │          │ Sales, Finance). │
│ Reports to Twin. │          │ Spine SSOT.      │          │ Reports to Twin. │
└──────────────────┘          └──────────────────┘          └──────────────────┘
         │                             │                             │
         └─────────────────────────────┼─────────────────────────────┘
                                       │
         ┌─────────────────────────────┴─────────────────────────────┐
         ▼                                                           ▼
┌──────────────────┐                                        ┌──────────────────┐
│  ADAPTIVE TUNER  │                                        │ HERMES EXECUTOR  │
│                  │                                        │                  │
│ Auto-routes      │                                        │ Executes tool    │
│ models by cost,  │                                        │ mutations after  │
│ latency & score. │                                        │ human approval.  │
│ Reports to Twin. │                                        │ Reports to Twin. │
└──────────────────┘                                        └──────────────────┘
```

---

## 2. The Specialized Worker Fleet (Internal Engine Room)

| Specialized Agent       | Role & Responsibility                                                                                                                 | Interaction Invariant                                                                   |
| :---------------------- | :------------------------------------------------------------------------------------------------------------------------------------ | :-------------------------------------------------------------------------------------- |
| **Triage Agent**        | Continuously scans webhooks, emails, tickets, telemetry, and anomalies. Categorizes severity and domain.                              | **Reports ONLY to Twin.** Never sends unsolicited notifications to the user.            |
| **Schema Agent**        | Ingests unstructured and multi-source data (Salesforce, Stripe, Jira, Zendesk) and normalizes it into canonical Spine schemas.        | **Reports ONLY to Twin.** Never prompts user for schema reconciliation.                 |
| **Coworker Agent**      | Performs complex, domain-specific background reasoning (churn analysis, expansion models, reconciliation).                            | **Reports ONLY to Twin.** Submits structured draft proposals to the Twin for synthesis. |
| **Adaptive Auto-Tuner** | Monitors tool invocation latency, token cost, and accuracy; dynamically switches model routing (Claude / GPT / Groq / Gemini).        | **Reports ONLY to Twin.** Optimizes execution invisible to the user.                    |
| **Hermes Executor**     | Dispatches authenticated API mutations and tool actions against external SaaS endpoints once human cryptographic sign-off is granted. | **Reports ONLY to Twin.** Logs execution proofs to Fortress DB.                         |

---

## 3. The 4 Golden Rules of Twin Stewardship

1. **Sole-Writer & Sole-Presenter Authority**:
   - The Twin is the only entity permitted to generate responses, insights, or proposal cards in the user's workbench.
2. **Context Preservation**:
   - Internal agents operate statelessly or within bounded execution sandboxes. The Twin preserves episodic and semantic context across all tasks.
3. **No Direct Inter-Agent Chaos**:
   - Internal workers do not form arbitrary chaotic networks. All delegation and synthesis flows through the Twin's central DAG orchestrator.
4. **Governed Human Sign-Off**:
   - If an internal worker determines that a write mutation is needed, it submits the draft to the Twin. The Twin signs and presents a 1-click Proposal Card to the user.
