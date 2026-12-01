---
name: spine-governance
description: "Submit governed action proposals to the Human Approval Queue and enforce role-checked decisions without autonomous writes. Use when proposing external mutations (twin.plan / propose_action), checking pending approvals, or auditing approval decisions."
---

# Spine Governance & Approval Queue

In Spine, AI agents and Twin **propose** actions, and **humans decide**. Twin never approves its own plans, and recording a decision never substitutes for verified provider execution.

## Action Flow

1. **Inspect existing queue first**: Always read pending `twin.plan` items before filing a new proposal to prevent duplicates.
2. **File proposal (`proposed`)**: Include a concrete action summary, evidence-backed reasoning, target resource, and affected account identifiers.
3. **Human decision (`approval.decide`)**: Decisions (`approved` or `rejected`) check the caller's role against the tenant's configured `approverRole` (`owner`, `admin`, or `member`).
4. **Execution & Readback**: A decision is only a recorded approval until an authorized connector executes the change and performs post-write provider readback reconciliation.

## Guardrails

- Never claim an action has been executed when its status is `proposed` or `PENDING`, or when no live write connector exists.
- Never bypass `approvalRequired` policy settings or weaken role verification.
- Never include Bearer tokens, session cookies, or customer secrets inside proposal text or audit logs.
