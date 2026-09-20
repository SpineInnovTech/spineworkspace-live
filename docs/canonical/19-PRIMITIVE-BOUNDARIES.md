# Canonical Primitive Boundaries

**Status:** Downstream implementation specification  
**Authority:** Founder Canon and the canonical contracts in `docs/canonical/`  
**Date:** 2026-09-18

This document defines the boundary between the primitives that compose
SpineWorkspace. It does not introduce a second runtime or replace the
authority of the Founder Canon.

## Primitive map

| Requirement type | Canonical primitive | Owns | Must not own |
| --- | --- | --- | --- |
| Deterministic sequence | **Workflow** | Ordered, durable execution; retries; scheduling; resumable steps; human-in-the-loop waits | Reusable reasoning instructions, canonical business truth, provider credentials, or access policy |
| Reusable cognitive recipe | **Skill** | Versioned instructions, reasoning patterns, and domain procedure | Durable execution state, external-system authority, governance decisions, or canonical memory |
| Atomic external operation | **Capability** | One typed business action with input/output schemas, effects, risk, and an execution route | Provider credentials, canonical context, or self-authorized execution |
| Ground-truth repository | **Spine (service)** | Business Context, Work state, entities, evidence, relationships, decisions, and continuity | Provider-specific transport, model reasoning, or authorization policy |
| Invariable access rules | **Governance (runtime)** | Identity, tenant isolation, authorization, approval, policy evaluation, audit, and fail-closed decisions | Semantic reasoning, provider connectivity, or canonical business data |
| Target-system connectivity | **Provider / MCP** | Authentication, discovery, transport, provider schemas, and invocation of connected systems | Canonical business truth, workflow semantics, or governance authority |

## Composition rules

1. A **workflow** may invoke skills and capabilities, but a workflow does not
   become an agent merely because a model participates in one of its steps.
2. A **skill** may be used by many agents and workflows. Its instructions are
   reusable behavior, not an execution authority.
3. A **capability** is the smallest governed external operation. Provider/MCP
   bindings implement capabilities; they do not redefine their semantic intent.
4. The **Spine** is the ground truth for business context and Work. A context
   or memory agent must not become a competing source of truth.
5. **Governance** is a runtime boundary, not an agent persona. Approval,
   authorization, and policy checks must remain outside model-generated
   instructions and must fail closed when authority is indeterminate.
6. **Provider/MCP** is a connectivity boundary, not a product taxonomy. A
   Slack, Salesforce, or Jira integration exposes capabilities through this
   boundary; it does not become the system of record.
7. Agents compose these primitives. The agent registry catalogs actors and
   activation metadata; it must not duplicate workflow state, Spine truth,
   governance policy, or provider ownership.

## Classification examples

| Example | Correct classification |
| --- | --- |
| Renewal Agent | Workflow composed from renewal skills and governed capabilities |
| Onboarding Agent | Workflow composed from onboarding skills and governed capabilities |
| Research Agent | Skill or specialized reasoning behavior |
| Analysis Agent | Skill or specialized reasoning behavior |
| CRM Agent | Capability family backed by provider/MCP bindings |
| Jira Agent | Capability family backed by provider/MCP bindings |
| Context Agent | Not a ground-truth authority; reads authorized Spine projections |
| Memory Agent | Not a separate repository; uses Spine continuity and memory contracts |
| Approval Agent | Not an authorization authority; governance runtime owns approval |
| Security Agent | Not an access-control authority; governance and One Access own policy |
| Slack Agent | Provider/MCP-backed capabilities |
| Salesforce Agent | Provider/MCP-backed capabilities |

## Required execution path

External effects follow this direction:

```text
Workflow or agent intent
  -> Skill (optional reasoning recipe)
  -> Semantic capability
  -> Governance authorization and approval
  -> Provider/MCP tool binding
  -> Execution receipt and verification
  -> Governed Spine update
```

No primitive may bypass governance, write canonical Spine truth directly from
an unverified provider response, or use provider identity as a substitute for
semantic capability identity.
