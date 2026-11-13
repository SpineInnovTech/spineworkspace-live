# ADR-2026-11-13-03 — Learning Fabric ranks usefulness

**Status:** ACCEPTED
**Date:** 2026-11-13
**Decider:** Founder
**Extends:** ADR-2026-11-13-01 (commands govern consequential work; events propagate verified change), ADR-2026-09-04-10 (Capability, Governance, and Hermes stay separated), ADR-2026-09-06-02 (OmniRoute is replaceable model routing, not the product authority)
**Phrase:** Spine provides governed experience and outcomes. Neural adaptation learns from that experience. Agents consume learned policies and preferences. Governance decides what may change.

## Context

Agents and neural models can learn from governed work. If that learning rewrites the agent, the policy, or the Spine on every interaction, the platform loses truth, permission, rollback, and tenant isolation.

Four decisions stay separate:

```text
Spine decides what is true
Governance decides what is allowed
Capability Fabric decides what can be done
Adaptive models learn what is likely to be useful or effective
```

## Decision

Neural adaptation is a Learning Fabric around agents. It is not an authority over Spine, and agents do not continuously rewrite themselves.

The Learning Fabric consumes verified outcomes only:

```text
execution
→ readback
→ reconciliation
→ verified outcome
→ training or evaluation signal
```

Raw agent scratchpads, unreconciled provider responses, and demo rows are not training data.

Separate models learn separate things. One network does not own all of them.

- A preference model, per user and tenant, learns communication style, meeting times, accepted and rejected recommendations, usual tools, and which contexts matter. It does not replace canonical truth.
- A role model learns which authorized information tends to matter. The Projection Engine may rank sections. It may not reveal or hide a section outside authorization.
- A routing model ranks eligible routes for one capability, such as `crm.account.update` across a connector, a host-native tool, and an MCP tool. It uses success, latency, cost, reconciliation quality, failure rate, and tenant preference. The first method is a contextual bandit or learned ranking model, not full reinforcement learning.
- A recommendation model scores Twin proposals. Twin may produce several proposals. The model ranks them. It does not choose and execute.
- A relevance model ranks Spine, knowledge, memory, and work into a bounded context bundle.

Those models publish through a model registry. Governance approves a candidate before deployment. Twin, agents, and projections consume the approved policy. They do not train it in the request path.

### Speeds

Fast adaptation, within a session, may change session memory, retrieval weights, ranking, a contextual bandit choice among already authorized options, and temporary preference. It does not retrain weights, and it does not dispatch a route.

Medium adaptation, over later cycles, trains tenant preference, strategy ranking, tool routing, projection ranking, and recommendation scoring. It trains periodically.

Slow adaptation trains fine-tunes, adapters, domain models, and policy models only after enough verified evidence. The path is dataset, evaluation, candidate model, offline training, shadow test, Governance approval, deployment, and monitoring.

Unrestricted online weight updates are prohibited. They risk catastrophic forgetting, poisoning, tenant leakage, drift, unstable agents, and a hard rollback.

### Scope

Learning is layered, not one global model that a tenant can rewrite:

```text
Base model
→ tenant adapter
→ role adapter
→ user preference
→ current work context
```

Spine holds an agent performance record: agent, task type, capability, model, tools, route, cost, latency, success, human corrections, reconciliation result, and business outcome. That record becomes a learning signal only after reconciliation.

### Prohibition

Neural learning cannot directly change RBAC, tenant boundaries, Governance policies, ConnectionBinding scopes, approval requirements, or canonical Spine records. It may recommend a change. A human or a governed workflow approves it. A pattern of users approving an action does not remove the approval.

OmniRoute may consume an approved routing or model rank. It remains model transport. The Capability Fabric remains the execution resolver. Host-first resolution and `spine_anchor_required` stay in force. A learned rank does not bypass an authorization denial.

## Consequences

- `packages/contracts/src/learning-fabric.ts` is the contract. It accepts verified outcomes, rejects authority mutations, and returns a non-executable route rank.
- No runtime trains a network in this change. No model weights are stored. The five first uses — context retrieval, capability ranking, recommendation ranking, agent routing, and projection personalization — are the order of later work, not a claim that they are live.
- Fast session ranking is allowed for context, ranking, and temporary preference. Routing and strategy remain recommendations until Capability Fabric and Governance accept them.

## Alternatives considered

- One neural network that rewrites agents and Spine from each conversation — rejected. It collapses truth, permission, capability, and usefulness.
- Full reinforcement learning as the first router — rejected. A contextual bandit or learned rank is governable and explainable.
- Online weight updates after every interaction — rejected. Training stays offline, evaluated, shadowed, and approved.
- Let a tenant gradient update the global model — rejected. Adaptation is a tenant, role, and user layer on a base model.
