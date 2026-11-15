# ADR-2026-11-13-01 — Work loop ledger and Spine Agent contract

**Status:** ACCEPTED — 2026-11-13
**Extends:** Canon 6.1 ContinuityRun, G-05 in the gap register

## Context

The platform is the control plane for one governed human–AI work lifecycle. Work is the
coordination unit. ContinuityRun is the execution ledger, with nine recorded stages. Twin is
the single user-facing AI counterpart. Governance stays at the execution boundary. Memory
promotion stays verified.

The Open WebUI-style AI home is the existing Twin operating entry at `/intelligence/twin`
in `apps/platform`. `/workspace/home` remains the human Daily Brief. This decision does not
replace either surface.

## Decision

1. The operational loop has sixteen stages. Stages 1–4 are ingress and do not open a
   ContinuityRun. Stages 5–15 record onto the existing nine stages. Stage 16 is the next
   run's intent and rehydrates at the Twin home.
2. A provider acknowledgement is the `execution` stage. Outcome, verification,
   reconciliation, and canonical refresh are later stages. HTTP success is not completion.
3. Every Spine Agent carries the contract in `packages/types/src/agent-contract.ts`.
   The runtime evaluates it at context release, capability selection, registration, and
   agent dispatch. `disabled` and `retired` block new assignment and dispatch. The identity
   remains.
4. An agent memory namespace cannot be `org_memory`, `personal_memory`, or
   `conversational_memory`.

## Consequences

Human-approved Hermes commands that do not name an agent stay on the existing Governance
path. Commands whose actor is an agent must carry an active contract for that tenant,
agent, and capability. Existing agent rows without `spine_agent_contract` in registry
metadata are not assignable until the contract is stored. No production data was backfilled
and no provider was called.
