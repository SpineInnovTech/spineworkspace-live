# Domain roles and main Twin Home — local closure evidence

All evidence here is local and uses synthetic account/business/model data. No provider was connected, paid inference performed, migration applied remotely or production change deployed by these checks.

## What is implemented

- `/intelligence/domains` manages scoped durable viewer/contributor/revoked decisions through the existing Tenants membership metadata authority and atomic membership audit. Current actor/admin/target fences, review confirmation, cancel, idempotent retries and independent exact decision readback are retained.
- Gateway sign-in/work-profile, projection controls and retained domain-aware data/action routes consume that authority. Explicit revocation cannot be undone by choosing a work profile. Prepared governed actions check the signed domain against fresh membership and current active Work immediately before dispatch.
- Main Twin Home uses published workspace Intelligence ask, assign, signals and exact-plan-read owners. It does not invent history, active agents or Work IDs. Proposals are durable read-only reasoning, never approval/execution authority. Gateway derives private domain/context provenance from current membership and active Work, overwrites public header claims, and rechecks after owner reads. New stored proposals bind that provenance to the exact actor/workspace; switching contexts cannot reopen or replay another context’s proposal.
- Historical process-local Twin entry/run/context and unsupported catchall endpoints now return `410` before reading session credentials or dispatching a runtime call.

## Remaining domain-evidence limitation

Canonical admission currently proves tenant/workspace ownership, but has no authoritative domain attribution. For a user with an explicit domain-role policy, Twin therefore refuses business signal lists and entity-referencing questions/proposals with `409 twin_domain_evidence_not_supported`; it never falls back to all workspace records. Plain user-text questions and saved proposals remain usable, with workspace-wide memory recall/capture disabled for that restricted lane. Older proposals without saved context provenance are unavailable to restricted users. This is containment, **not completed record-level domain authorization**. A domain-attributed canonical owner remains required for that feature.

Canonical KPI/signal/Work routes require the selector their actual owner consumes (`domain` or `department`). Header/projection-only hints, contradictory selectors, `mine=true` and unscoped aggregates cannot reopen all retained domains under an explicit policy.

## Browser evidence and its limits

[Domain receipt](domain-roles-browser.json): **7 groups**, zero page errors, zero external browser requests. Actual Console/BFF → Gateway adapter/enforcement → Tenants SQLite membership/audit. Browser identity is synthetic. Tested role load, cancel with no write, durable contributor save/reload, viewer enforcement, stale-review rejection, uncertain revoke readback recovery with one audit, current administrator revocation.

[Twin receipt](twin-owner-browser.json): **8 groups**, zero page errors, zero external browser requests. Actual Console/BFF → Gateway role gate/workspace adapter → Intelligence SQLite proposal owner. Browser identity, model transport and Pipeline canonical-admission responses are explicit fixtures. The owner process refuses unrelated network calls. Tested real owner completion handling, selected admission removal before model transport, durable proposal read/reload, same-request recovery without duplicate generation, partial-output rejection and domain revocation. The final case also proves that revoked Sales records and saved proposals cannot be read through Finance or Personal, while a text-only Finance proposal can be saved and reopened only in its original context.

The Twin browser preserves the original `workId` and governed `planId` query while adding a separate `twinProposalId`. This proves return-link identity preservation, **not a new canonical Work resumption or a proposal-to-Work mapping**. Existing personal intake/governed/HubSpot Work readback blocks remain mounted and have their separate proofs.

The browser checks were followed by bounded refinements with their own passing regression tests: inherited contributor preparation in the exact domain, Personal Work permission preservation, canonical UUID request keys, and saved-proposal read availability when admission browsing fails. Current authorization denial still clears all stale content.

## Checks

- Shared domain policy: **11 passed**.
- Tenants role owner with actual SQLite: **15 passed**.
- Focused Gateway/domain/auth/projection: **241 passed**, including mounted verified JWT and pre-dispatch role/context races, including Personal-to-operational switches and unrecognized signed domains; no provider dispatch after denial.
- Domain Console UI/BFF: **14 passed**.
- Twin Console UI/BFF/retirement: **24 passed**; existing personal-intake readback **6 passed** separately.
- Final streaming-chat follow-up: **12 passed**, including three initially failing startup races. A Work-context change, policy-mode change or membership revocation before upstream headers are returned cancels the not-yet-delivered stream. Cancellation cannot block the denial response. This does not promise continuous revocation after streaming starts. Gateway types and owned-file lint passed again.
- Intelligence owner (SQLite and simulated model/memory): **24 passed**; private context/UTF-8 request contract: **4 passed**.
- Required Platform Node command: **43 passed, zero skips**, including current main-panel/authority/Work-readback source assertions and retirement-before-credential assertions.
- Scoped Tenants, Intelligence, Gateway and Platform typechecks passed; new/owned-source lint passed. Final whole-repository lint, typecheck and build evidence is recorded separately. Historical pre-existing direct root-ESLint findings in Gateway auth/legacy provider helpers are not silently described as fixed here.

Run commands and architecture/readiness details: [Domain and Twin readiness](../../../apps/platform/docs/DOMAIN-ROLES-READINESS.md), [Intelligence owner contract](../../../apps/platform/docs/INTELLIGENCE-CONSOLE.md). No live acceptance is inferred from these fixtures.
