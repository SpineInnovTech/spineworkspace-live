# ADR-2026-11-13-02 — Learning Fabric around verified Spine outcomes

**Status:** ACCEPTED — 2026-11-13 (founder adaptive-learning freeze)

**Related:**

- [ADR-2026-11-13-01](./ADR-2026-11-13-01-spine-hub-projection-spokes.md) — Spine is the hub; projections are spokes
- [ADR-2026-09-06-01](./ADR-2026-09-06-01-omniroute-runtime-containment.md) — OmniRoute is a replaceable model plane
- [ADR-2026-09-06-02](./ADR-2026-09-06-02-spineworkspace-runtime-fork-vendored-omniroute.md) — model routing stays behind an adapter
- `packages/capability/src/resolver.ts` — host-first precedence and terminal authorization denial
- `packages/types/src/learning-fabric.ts` — executable form of this decision

---

## Context

Agents and Twin already propose, and the Capability Resolver already chooses an eligible execution route. A neural layer that rewrites those agents, or that rewrites Spine, would collapse truth, permission, capability, and preference into one learner.

SpineWorkspace already separates the model plane (OmniRoute) from the execution plane (Capability Fabric). Adaptive learning has to sit beside both, and it has to train on verified outcomes.

## Decision

> Spine provides governed experience and outcomes. Neural adaptation learns from that experience. Agents consume learned policies and preferences. Governance decides what may change.

Neural networks are the adaptive learning layer around the agents. Agents do not continuously rewrite themselves or the Spine.

### Four authorities

```text
Spine decides:            WHAT IS TRUE
Governance decides:       WHAT IS ALLOWED
Capability Fabric decides: WHAT CAN BE DONE
Adaptive models learn:    WHAT IS LIKELY TO BE USEFUL / EFFECTIVE
```

These four stay separate. OmniRoute remains the model plane. The Capability Resolver remains the execution plane. A learned score is an input to each after its existing laws, and it is not a fifth authority.

### Loop

```text
Human / Twin / Agent activity
        ↓
Spine Work + Context
        ↓
Execution + Outcome
        ↓
Readback + Reconciliation
        ↓
Evidence / Reward Signals
        ↓
Adaptive Learning Layer
        ↓
Policy / Preference / Routing Models
        ↓
Capability Fabric / Twin / Agents
```

The closed form is the same loop returning to Spine:

```text
OBSERVE   Spine context
DECIDE    Agent / Twin
ACT       Governed capability
VERIFY    Reconciliation
LEARN     Outcome model
ADAPT     Routing / ranking / context / strategy
NEXT WORK
```

### Learning Fabric

```text
                    SPINE FABRIC
                         │
                  Verified Outcomes
                         │
                   Learning Fabric
                         │
      ┌──────────────────┼──────────────────┐
      │                  │                  │
 Preference Model   Ranking Model     Routing Model
      │                  │                  │
      └──────────────────┼──────────────────┘
                         │
                    Model Registry
                         │
                    Governance
                         │
           Twin / Agents / Projection
```

The fabric consumes governed Spine data. Its training source is:

```text
execution → readback → reconciliation → verified outcome → training signal
```

An agent scratchpad, a raw provider response, and an unreconciled action are excluded. Reconciliation alone does not accept a training example: the source has to be the verified outcome. A blank source, an unrecognized source, and an earlier step on the path stay out. Provider acknowledgement stays an observation until reconciliation, which is the same rule as ADR-2026-11-13-01.

There is one fabric and several models. One network does not learn every target.

| Model | What it learns | What it must leave alone |
| --- | --- | --- |
| Preference | Per user and tenant: communication style, meeting times, accepted and rejected recommendations, usual tools, decision contexts | Canonical business records |
| Role relevance | Which evidence tends to matter for a role and work type | The set of sections the actor is authorized to see |
| Capability routing | Among eligible routes for one intent, such as `crm.account.update`: success probability, latency, cost, reconciliation quality, failure rate, tenant preference | Host-first precedence when evidence is absent; authorization denial |
| Recommendation scoring | Which Twin proposals are accepted and which match observed business outcomes | The decision to execute |
| Context retrieval | Which Spine evidence, citations, decisions, and documents resolve a work type | The boundary of the Context Bundle |
| Agent routing | Which agent, model, and tool combination performs for a task, cost, latency, and reconciliation | OmniRoute's containment and the resolver's eligibility law |

The first ranker for capability choice is a contextual bandit: context, available capabilities, and historical outcomes produce a recommended order. Full reinforcement learning is not the first method.

Twin may generate Proposal A, Proposal B, and Proposal C. The scoring model ranks them. Execution still requires governance approval. A score does not execute.

Context assembly becomes:

```text
Spine Graph + Knowledge + Memory + Work
        ↓
Neural relevance model
        ↓
bounded Context Bundle
```

Projection personalization reorders sections the actor is already authorized to see. A learned rank does not reveal a section.

### Eligibility before rank

The Capability Resolver still decides eligibility. Its precedence, when no learned order exists, stays host-controlled, then Spine-canonical, then managed, then IW-native. An authorization denial stays terminal and does not fall through.

`learnedRouteOrder` may reorder only ids the caller has already marked eligible and authorized. An id outside that set is dropped. Routes the model did not score keep their resolver order after the scored ones.

The same rule orders Workbench sections: unauthorized sections are removed before ranking.

### Three speeds

| Speed | Window | What moves | Weight update |
| --- | --- | --- | --- |
| Fast | Seconds to minutes | Session memory, retrieval weights, ranking, contextual-bandit statistics, temporary preferences | None |
| Medium | Hours to days | Tenant preferences, strategy ranking, tool routing, projection ranking, recommendation scoring | Periodic, offline |
| Slow | Weeks to months | Fine-tuning, LoRA or adapters, domain models, policy models, business-specific reasoning models | Offline, after enough evidence |

Unrestricted neural weight updates after each interaction are prohibited. That path produces catastrophic forgetting, poisoning, tenant leakage, unexplainable drift, unstable agents, and a rollback that cannot be named.

A weight change follows:

```text
Experience
→ dataset
→ evaluation
→ candidate model
→ offline training
→ shadow test
→ Governance approval
→ deployment
→ monitoring
```

`neuralWeightUpdateAllowed` is false for the fast speed, and false for medium or slow until the path has passed offline training, a shadow test, and governance approval, in that order.

### Scoped adaptation

One tenant does not modify the global model. Learning is stacked:

```text
Base Model
  + Tenant Adapter
  + Role Adapter
  + User Preference State
  + Current Work context
```

A tenant adapter writes only for its own tenant id. An empty tenant id is not a writer.

### Agent Performance Graph

Spine holds an Agent Performance observation after reconciliation. It is evidence anchored to `tenantId` and `accountId`. It is not a second authority, and it does not extend the canonical timeline in this decision.

```text
Agent
├── task type
├── capability
├── model
├── tools
├── route
├── cost
├── latency
├── success
├── human corrections
├── reconciliation result
└── business outcome
```

An unreconciled row is not a training example. The graph is how OmniRoute and the Capability Fabric later compare combinations, for example a richer context with higher acceptance and higher cost, without either plane absorbing the other.

### What learning must not change

The learning layer does not directly change:

```text
RBAC
tenant boundaries
Governance policies
ConnectionBinding scopes
approval requirements
canonical Spine records
```

It may recommend a change. `learningWriteDisposition` returns `awaiting-governance` until approval, then `ready-for-governed-workflow`. It never applies the write. A target outside that list is refused by this function, so the function cannot be used as a general apply switch. Weight changes go through `neuralWeightUpdateAllowed`. A governed workflow, with a human where the policy requires one, applies an approved policy change.

A model that observes "users normally approve" produces a proposal. It does not remove the approval.

### First implementations

Land these before any fine-tuned neural agent:

1. Adaptive context retrieval.
2. Capability and tool ranking.
3. Recommendation ranking.
4. Agent routing.
5. Projection personalization.

## Consequences

- `packages/types/src/learning-fabric.ts` is the executable form of this decision: authorities, the verified signal path, the prohibited writes, the three speeds, route ranking among eligible ids, and the agent performance observation.
- This ADR does not train a model, register a weight, call a provider, write a Spine row, or deploy a Worker.
- The Capability Resolver and OmniRoute keep their current laws. This decision adds the rule that a learned score is applied only after those laws.

## Not proven

- A shadow test of a candidate ranker against reconciled outcomes.
- A tenant adapter that cannot be read by another tenant at runtime.
- A Workbench whose section order follows a learned rank while authorization stays unchanged.
