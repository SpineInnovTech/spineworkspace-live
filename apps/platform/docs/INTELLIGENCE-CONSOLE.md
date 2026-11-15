# Workspace Intelligence controls

The four Console panels at `/intelligence/routing`, `/intelligence/twin/agents`, `/context/memory-providers` and `/intelligence/playground` use the Intelligence owner through the authenticated Platform BFF and Gateway. The browser never supplies authoritative membership or writes a database.

## Available workflows

- **Model routing:** owners and administrators save revision-checked workspace restrictions on server-admitted model routes. An independent GET must match the saved revision and policy before the UI confirms success. Provider credentials remain server-side. Catalog metadata is not a live provider health check.
- **Contributors:** enroll the bounded analyst, writer and planner reasoning helpers. Runtime checks enrollment and routing again after model-catalog discovery. They do not possess tools, approvals or execution authority. The legacy research/executor agent registry is not activated by these controls.
- **Memory:** configure disabled, recall-only or recall-and-capture behavior for the supported Supermemory adapter. Business memory uses a `sw3-business-` namespace hashing tenant, workspace and acting user without normalization collisions. Shared memory is disabled for verified Personal, missing selected domain, or explicit domain-role restriction. Personal continuity uses the separate Pipeline-owned explicit-note workflow described in [PERSONAL-CONTINUITY.md](PERSONAL-CONTINUITY.md); it does not use Supermemory or automatically capture AI output. Older `sw2-` containers may contain mixed Personal/business content and are excluded from all recall and capture in this runtime; they are not deleted or automatically copied. Current policy is checked before access and after recall. Contextual memory cannot promote canonical business truth. A configured credential is not verified provider availability; retention, deletion and other memory backends are not implemented by this adapter.
- **Playground:** persist a preflight decision and independently read it back. It records only prompt hash, character counts, selected route and policy revision. It performs no model inference or provider write and makes no token/cost claim. Runtime resolves current policy again before inference.

Workspace controls default to routing disabled, no contributor enrollment and memory disabled. Missing or malformed owner evidence is unavailable rather than an empty successful catalog. Settings, drafts and history are keyed by tenant, workspace and viewer; denied refreshes hide previous data.

## Frontend runtime contract

Gateway resolves the current verified membership and supplies private tenant/workspace/actor authority to Intelligence. These endpoints do not call the legacy tenant/user Durable Object or read its memory:

| Public Gateway route | Contract |
| --- | --- |
| `POST /api/v1/cognitive/twin/chat` | SSE input: `{message, entity_id?, history?, contributor?}`. History contains only user/assistant turns. Entity context requires current immutable workspace admission evidence from Pipeline. |
| `POST /api/v1/cognitive/twin/ask` | Existing SDK input `{query, entity_id?, account_id?, entity?, context?:{focus}}`; conflicting entity references are rejected. Returns an actual completed answer with evidence references and exact owner scope. |
| `POST /api/v1/cognitive/twin/assign` | `{objective, request_key, context?:{focus}}`. Requires planner enrollment and usable routing. Saves a non-executable reasoning proposal under a durable request claim; independently reads it back before returning `planId` and `proposal`. |
| `GET /api/v1/cognitive/twin/plans/:planId` | Read a completed proposal for exactly the current tenant, workspace, user and saved domain/Work context. It does not grant execution or create a canonical Work item. |
| `POST /api/v1/cognitive/twin/signals` | `{}` returns actual current canonical-admission observations with `source: canonical_admission`, evidence references and truncation. These are not inferred business alerts. No inference occurs. |

SDK consumers must supply `getRequestContext` with one captured `{accessToken, requestedTenantId?, expectedWorkspaceId}` snapshot. Capture the selected workspace before awaiting token refresh. The SDK refuses these Twin operations when it is missing; Gateway rejects missing or changed `x-expected-workspace-id` before owner access. This selector grants no authority and cannot change Gateway's current workspace. `getAccessToken` alone remains sufficient for unrelated legacy reads, but cannot start this workspace workflow.

`client.twin.plan` accepts an optional `requestKey`; callers should retain it for retries of the same intent. `client.twin.getPlan(planId)` provides independent later readback. A completed identical request replays its saved proposal without inference. An in-progress, crashed or failed claim is not automatically inferred again. The owner reports an unconfirmed/failed result; a deliberate new request needs a new key. There is no automatic paid retry or migration of tenant-only state.

The SSE stream emits status, admitted context, actual chunks, successful completion only after a nonempty response, and a terminal marker. Model failure may leave partial chunks but emits an error and never a successful completion; JSON `ask` rejects the partial result. Unloaded documents, goals and historical knowledge are labeled as not loaded, with no fabricated zero counts. Neither chat nor reasoning proposals execute business actions; execution remains on the Govern/Hermes approval and readback path.

## Domain access and saved provenance

Gateway derives a private domain/context header from fresh membership and durable active Work, ignoring caller claims. It repeats the check after upstream chat startup, before delivering any stream; changed or unavailable authority cancels that upstream body. This is a startup fence, not a continuous revocation guarantee after streaming starts. Intelligence requires this private context alongside its service authentication. New proposal claims hash the context with the input and store it in an internal `workspace-twin-plan-storage.v2` envelope; public response DTOs stay unchanged. A different domain or Work context cannot read/replay that proposal. Old unbound proposals are refused under explicit domain-role policy.

The general Twin signal/admission list currently has workspace ownership but does not carry the exact Work-linked target attribution used by bounded governed execution. Explicit domain-role policy therefore makes Twin signal/entity evidence unavailable (`409 twin_domain_evidence_not_supported`), including attempts through Finance or Personal after Sales revocation. It also disables workspace-wide memory in that lane. Plain user-supplied text remains usable for questions and durable proposals. This is an explicit product limitation; record-level domain evidence is not claimed complete.

## Boundaries and local proof

The workspace policy applies to the new chat/ask/assign paths and model inventory calls that explicitly carry workspace identity. Other retained service/background consumers that omit workspace identity are not covered by these controls. Do not describe this change as activation of all historical Intelligence endpoints or broad ADK automation.

Local evidence includes actual SQLite revision/race/idempotency tests, owner scope and malformed-response tests, simulated model/memory runtime tests, Gateway/BFF authority tests, and browser-component save/readback/denial/workspace-change tests. Canonical entity admission has separate real disposable PostgreSQL proof. Provider calls are mocked; these checks are not live provider acceptance or production migration proof.

Nonproduction rollout requires Intelligence D1 migration `0005_workspace_intelligence_console.sql`, Pipeline D1 `0017_pipeline_console.sql`, PostgreSQL `113_canonical_intake_event_receipts.sql`, the private Pipeline service binding and matching service secrets. These source changes do not apply migrations, provision connections or deploy production. Keep routing and memory disabled until a separately authorized nonproduction provider test verifies readiness.

## Main Twin Home

`/intelligence/twin` now uses the retained workspace owner for questions, admitted record selection, durable reasoning proposals and independent proposal readback. Proposal links preserve existing Work return references; they do not create a canonical Work mapping. Historical process-local Twin entry/history/context and unsupported catchall routes are retired with `410`. Domain-role evidence is read from the existing Tenants authority. See [DOMAIN-ROLES-READINESS.md](DOMAIN-ROLES-READINESS.md) for precise boundaries, local owner/browser proof and remaining live prerequisites.


## Retained Web Twin entry

The Web `/api/twin` reasoning actions (`ask`/`analyze`, `assign`, `signals`) resolve a current human actor through the Gateway's verified `/workbench/actor` owner. They capture its actual workspace and pin every retained Twin call/readback to that workspace. Caller-supplied authority and enriched local business snapshots are not forwarded. Entity references are selectors only; the owner rereads admitted context.

Questions return the actual typed answer and citations, without invented confidence or an executable proposal. Signals send the required empty owner body and return canonical-admission observations with their source and inference flag. Assignment requires a caller-retained `request_key`; it verifies the deterministic plan identity and independently reads the exact persisted proposal before confirming success. Failed readback stays unconfirmed, and retrying the same key cannot regenerate a completed plan.

The exported Web analysis/observation hooks accept captured tenant/workspace/principal scope, stay disabled without it, and reject foreign readback. Observation caches are keyed by that scope; changing selection clears old evidence. Additional analysis text is explicitly user-supplied input, never authoritative enrichment. The separate historical store/approval branches were not broadened by this repair.

## Explicit Personal continuity

Twin Home has a separate Personal continuity panel. Select Personal, save an explicit human note, independently confirm it, reopen it after reload, resume with its exact owner reference, export the selected note or forget its contents. Ask/chat accept optional `personal_memory_id`; the owner fetches the note and rechecks current authority after inference before releasing any answer. This input cannot be combined with business entities or supplied conversation history. See [the public contract and storage boundary](PERSONAL-CONTINUITY.md).
