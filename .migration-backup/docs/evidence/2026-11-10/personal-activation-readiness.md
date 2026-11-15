# Personal company intake and retained Work

Source and local fixture evidence only. No provider credentials, live company record, hosted database, migration, queue or Worker deployment was changed.

## Authority and user journey

The Activation page now has a separate personal company section. A user selects an existing private HubSpot company grant and an existing active Work item they own in the current workspace. Creating an activation is idempotent for that actor, grant and Work; it does not create replacement Work, promote the connection to shared authority or change workspace hydration configuration. The existing governed company update remains a separate action.

Gateway, Loader and the private Pipeline reader check current active tenant membership, principal identity, workspace, exact grant/intent version, private connection owner, portal/company and owned Work. Creation and intake writes repeat these checks in their SQL predicates. Revocation during provider preparation or receipt readback prevents a successful result. Public routes require a verified human product session and an exact expected-workspace selector. API keys, host identities, foreign actors and cross-workspace requests cannot use this lane.

The four public operations are GET/POST `/api/v1/activation/personal/hubspot`, GET `/{activationId}` and POST `/{activationId}/intake`. Creation returns 201; reuse returns 200. The Console BFF lives at `/api/v1/personal-activation`. DTOs are declared in `packages/contracts/src/personal-activation.ts`; private envelopes, service credentials and provider tokens are not returned.

## Durable intake and independent proof

`sql-migrations/d1/040_personal_hubspot_activations.sql` retains the exact actor/grant/Work provenance, a preparation claim and the immutable original Pipeline envelope. A preparation lease lasts 60 seconds. Once captured, retries reuse the identical envelope and intake identity even when queue acknowledgement is lost; they do not reread the company or create a new canonical event. A worker returning after replacement cannot overwrite the newer claim. Retry is an explicit user action; it is not an implicit background provider write.

The envelope carries workspace, actor, binding, stable trace, receipt timestamps and personal activation provenance. It deliberately carries no shared `workspace_hydration` and no caller-supplied first-admission intake event ID. Pipeline derives the event identity from the exact original bytes, workspace and trace through its existing scoped admission path.

Queue acknowledgement is displayed as queued, never as verified. GET of a specific activation asks Pipeline's private `/internal/personal-intake/{activationId}` reader to join the immutable canonical intake event with its exact canonical entity version, timeline correlation and workspace projection version in PostgreSQL. The reader verifies the retained envelope identity first and rechecks current grant/Work authority after the database read. Missing, malformed, ambiguous, foreign or unavailable proof cannot produce readiness. The returned receipt must match the requested activation, grant, Work, event ID and envelope hash.

Verification is a current independent read projection, not a mutable D1 success bit. The Console shows canonical/projection versions only after that read. The return link includes the exact Work and personal activation reference. Twin recognizes this read-only reference and fetches the current receipt again; a Work-only link was previously treated as incomplete. It never triggers a governed company update or a new inference merely by inspecting or returning to Work. Failed refreshes hide previous evidence.

## Local evidence

- 22 real SQLite owner/Loader/reader tests passed: private scope, role and current membership denial, duplicate creation, same Work, lost queue acknowledgement, retained envelope identity, claim recovery, stale worker fencing, receipt mismatch and revocation during readback.
- 20 Console BFF/DOM tests passed: scoped forwarding, safe response parsing, independent read after intake, queued versus verified display, same Work link/readback, mismatch and revocation denial, no return mutation and stale evidence removal.
- Five PostgreSQL tests passed with zero skips against a disposable loopback-only database. They run the actual canonical writer and migration/function chain, verify no receipt before commit, exact receipt after commit, idempotent replay without an extra version, wrong trace denial, workspace projection mismatch denial and refusal to treat a legacy row as admitted intake.
- The portable `scripts/verification/platform-workflows/run.mjs` browser run passed 22 baseline panels, three additional panels and 12 workflow groups with zero page errors. Its personal group uses the actual Console/BFF with a synthetic loopback owner: start with an existing grant and Work, show queued as unverified, inspect the independent receipt, reload, then navigate to Twin and verify the same Work/receipt with only GET requests. The isolated owner advances admission explicitly; this browser fixture does not claim to execute the PostgreSQL transaction.
- The existing governed company integration fixture separately retains update, independent provider readback and Work-resumption assertions. Its Pipeline adapter supplies a faithful canonical admission receipt; that fixture does not replace the PostgreSQL transaction proof above.

Focused receipts are `local-cleanup-personal-owner-final`, `local-cleanup-personal-ui-final`, `local-cleanup-personal-return-tests` and `local-cleanup-personal-postgres` in the task's local validation output. Browser evidence is `outputs/platform-workflows-personal-verified/platform-workflow-panels-browser.json`, with `platform-personal-work-resumed.png`. Combined workspace checks are recorded by the parent review after integration.

## Release prerequisites and limits

Migration 040 is additive and remains unapplied to hosted D1. This lane also needs the existing private-grant schema, shared current membership/Work data, Pipeline's scoped intake control schema (`services/pipeline/migrations/0017_pipeline_console.sql`), the canonical intake transaction schema/functions through PostgreSQL migration 113, and the existing Connector → Loader and Gateway → Pipeline service bindings and service secret. Pipeline `CACHE_DB` and Gateway `DB` are configured to the same D1 owner; the private reader is mounted with that binding. Missing prerequisites fail closed.

HubSpot company intake is the supported personal lane. Other providers remain authorization-only until their actual intake owners and independent receipts exist. This proof uses provider/queue fixtures and local PostgreSQL; it does not establish live HubSpot acceptance, production readiness, or independent business-effect verification for arbitrary providers.
