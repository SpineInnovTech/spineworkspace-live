# Approval domain-authority repair — local evidence

Date: 2026-11-11. Reviewed baseline: `f455164cfc6042a127a054a4b791d690fc3a77cb`.
This document records a local repair and fixture verification. It is not a
production publication, authenticated live acceptance, or provider-action proof.

## Reproduced defect

The Console decision route called Govern and Hermes directly. Its organization
owner/admin check did not establish current domain authority for the originating
actor or reviewer. The retained Govern approval and execution-preflight routes
also accepted those actors based on organization membership. Seven added
regressions failed against the original behavior (40 existing cases passed):
both Console and legacy approval, origin/reviewer restrictions, viewer/contributor
explicit policies, and policy installation after a token was issued could still
approve or execute the plan.

The immutable central `ExecutionPlan` has no trusted originating-domain field.
A current active lens, caller header, Work/entity ID, or arbitrary added plan
property cannot establish that missing provenance. The private Twin reasoning
context is a separate contract and is not executable-plan authority.

## Retained owner checks

- `packages/capability/src/plan-domain-authority.ts` checks current active tenant,
  exact workspace ownership and active membership for both the plan's original
  actor and the reviewer. It uses current membership metadata from the retained
  connections/tenant database; browser role labels do not authorize the action.
- Any explicit `domain_roles` property requires authoritative originating-domain
  provenance that these plans do not contain. The result is
  `plan_domain_context_required` (409), including contributor-only policies and
  malformed values stored inside that property. Malformed membership JSON or
  non-object/array metadata returns `domain_policy_invalid` (403). Missing current
  tenant/workspace/member authority returns `domain_membership_required` (403).
  Legacy membership with no explicit policy remains supported.
- Gateway checks before requesting a durable decision and again after the
  awaited decision, before forwarding to Hermes. Govern checks before and after
  its decision write and before issuing a token. Both the Console and legacy
  approval routes share this owner check.
- Govern execution preflight checks both actors before and after awaited
  binding/policy resolution, retaining the existing organization approver,
  current policy, consent, connection, immutable-plan and Work ownership checks.
- The shared execution path performs a final S5 owner preflight **after** token
  consumption and durable idempotency claim, before provider dispatch. It also
  rechecks decision and approval-token expiry after those awaited boundaries.
  Govern checks decision expiry at both ends of its own preflight.

This is containment, not completed domain-bound execution. Explicit-policy
members cannot currently approve/reject or dispatch these unbound central plans.
A future supported preparation owner must persist authoritative domain provenance
inside the immutable plan and validate it against current authority. This repair
does not infer which domain a shared business entity belongs to.

## Race and recovery evidence

The Govern tests use real SQLite membership, plan, decision, token and claim
stores plus the actual Hermes/Govern request path. They install a restrictive
policy after approval, during async binding resolution, during the durable
decision write, and while Hermes saves its idempotency claim. The final case
proves that the retained claim exists but the provider adapter is never called.
Legacy replay cannot dispatch the claimed action again. Separate fake-clock
tests prove that a governance decision or approval token expiring while the
claim is written cannot reach provider dispatch.

A policy change during the decision write may leave the append-only human
approval in history. The request then refuses token issuance, and execution
independently refuses the now-unsupported plan. History is not rewritten to
pretend that the decision was never saved.

The retained schema has no durable pre-dispatch refusal receipt. A final
preflight denial after claim leaves a consumed token and execution claim without
a provider receipt. This repair does **not** invent provider failure, successful
completion, or independently verified effects. The immediate response reports
the definite refusal. A later claim-only read remains **unconfirmed** because
that read alone does not prove whether provider dispatch occurred. Owner
inspection is required before preparing any replacement plan; automatic replay
or replacement is inappropriate.

There is no atomic lock spanning a membership update and an external provider
call. The final current-authority check narrows the awaited gap and refuses
observed revocation; it does not make that broader atomicity claim.

## Console behavior

Gateway and the Platform BFF preserve only the allowlisted refusal categories;
private owner details are discarded. A failed or forbidden independent outcome
read cannot overwrite a definite domain refusal or return earlier evidence.
The UI still performs a separate read after the command. It pauses decisions
after a definite domain/execution refusal, keeps the reason visible on refresh,
and does not suggest an automatic retry. A reload with only a durable claim
states that dispatch and completion are unconfirmed; it does not infer denial
or a pending successful provider receipt.

The tests cover lost/denied readback after refusal, safe BFF code projection,
disabled duplicate actions, preserved explanation on refresh and claim-only
reload semantics. They use the actual UI and owner DTO parser with local fetch
fixtures, not a live session.

## Local validation

| Check | Result |
| --- | --- |
| Govern baseline before regressions | 132 passed |
| Original behavior with initial reproducer | 7 failed, 40 passed |
| Govern final full suite | 145 passed |
| Capability final full suite | 298 passed |
| Hermes full suite | 79 passed |
| Conformance full suite | 91 passed, 15 skipped |
| Gateway full suite before final error-projection additions | 1,627 passed, 5 skipped, 11 todo |
| Gateway final approval-workflow cohort | 20 passed |
| Platform final approval UI/BFF/page cohort | 24 passed |
| Capability/Govern/Hermes/Gateway scoped TypeScript checks | Passed |
| Platform TypeScript check after UI changes | Passed |
| Scoped ESLint checks | Passed |

The shared conformance fixture now represents the active tenant and exact
workspace/member metadata query rather than accidentally treating that query
as a missing row. Existing authorization assertions remain intact. Full combined
workspace validation and CI belong to the final candidate gate; the focused
counts above do not claim that gate has run on a new committed head.

Local logs are retained in the task scratch `work/approval-domain-*.log`; no
credentials, cookies, customer records or provider calls were needed. No remote
CI, source push, hosted schema change or production mutation was performed for
this repair.
