# ADR-2026-11-03-03: dev/main delivery and serialized work

Status: Accepted user direction, pending source merge and platform enforcement.
Date: 2026-11-03.
Supersedes: ADR-2026-11-03-02's main-first exception for new work, and older
staging-required source promotion rules. Historical evidence remains intact.

## Decision

The user requested merges into dev and main, deployments only from dev/main,
no new feature branch while any PR is open, v0 working directly from dev or
pulling dev, and periodic dev/main synchronization.

- dev integrates source and maps to Vercel Preview; main remains Production.
- Optional feature branches start from refreshed dev only when no PR is open.
  Continue an existing PR rather than creating another branch for its repairs.
- v0 may work directly on dev subject to actual Git permissions, or pull updated
  dev before continuing existing work. No automatic feature branch creation.
- Promote dev to main with existing CI and human review. Back-sync main into dev
  after each promotion and before new work sessions. Never discard unique dev
  commits or force-push to make branches appear synchronized.
- Preserve staging history but remove it from the required active promotion lane.
- Keep the exact dev/main Git deployment allowlist and deny every other branch.

## Enforcement boundaries

A local preflight cannot prohibit arbitrary local branch creation. GitHub rules,
v0 source selection and manual publisher controls require separate platform
operations and verification. Updating a PR does not merge it or synchronize remote
lanes. The current PR #784 is the explicit transition exception: finish it in
place rather than creating another branch or bypassing required gates.

Operational commands, rollout, branch snapshots and limitations are recorded in
`docs/operations/dev-main-branch-policy.md` and
`docs/evidence/2026-11-03/dev-main-policy.md`.
