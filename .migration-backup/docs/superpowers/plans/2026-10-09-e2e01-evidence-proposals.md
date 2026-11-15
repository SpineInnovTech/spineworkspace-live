# E2E-01 evidence-grounded proposal slice

Goal: Twin uses a Work's assembled evidence and connected capabilities for its
inferred next action, including Work whose title mentions production or deployment.
An explicit Spine-authored proposed_action retains precedence. Resolver → Govern
remains the execution authority. This slice does not change execution grants.

Spec: docs/operations/e2e01-architecture-alignment-assessment.md (PROPOSAL backlog),
founder platform write-up, and the existing Twin proposal contract/tests.

## Review focus

- Deployment keywords alone must not manufacture repo.read/infrastructure.inspect.
- A breached KPI/evidence context must drive the action and evidence references.
- No connected capability yields a non-executable proposal with no prepare body.
- An explicit proposed action retains the canonical resolver and approval seam.
- Tenant-scoped Work lookup and evidence isolation remain enforced.

## Steps

1. Add regression tests for deployment-word Work with real evidence and for an
   unconnected tenant. Run them on existing code; expect assertion failures.
2. Remove provider/title keyword inference while retaining explicit authored actions.
3. Run the targeted proposal suites and complete gateway suite. Record baseline
   typecheck failures separately and confirm no new errors in the changed source.
4. Review the whole branch, record proof/changelog and commit/push the slice.
   Promote through the existing lanes subject to the applicable live-verification gate.

Persistence ruling: pipeline promotion-outbox rows emit spine.written memory events;
they do not retry failed canonical writes. Durable manual Work recovery remains open
and needs atomic edge/intent storage plus a separately governed replay contract.
Context capability completeness also remains under review; this slice preserves the
current fallback/resolver behavior and does not claim to resolve that finding.
