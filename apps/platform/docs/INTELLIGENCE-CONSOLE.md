# Workspace Intelligence controls

The four Console panels at `/intelligence/routing`, `/intelligence/twin/agents`, `/context/memory-providers` and `/intelligence/playground` use the Intelligence owner through the authenticated Platform BFF and Gateway. The browser never supplies authoritative membership or writes a database.

## Available workflows

- **Model routing:** owners and administrators save revision-checked workspace restrictions on server-admitted model routes. An independent GET must match the saved revision and policy before the UI confirms success. Provider credentials remain server-side. Catalog metadata is not a live provider health check.
- **Contributors:** enroll the bounded analyst, writer and planner reasoning helpers. Runtime checks enrollment and routing again after model-catalog discovery. They do not possess tools, approvals or execution authority. The legacy research/executor agent registry is not activated by these controls.
- **Memory:** configure disabled, recall-only or recall-and-capture behavior for the supported Supermemory adapter. The namespace hashes tenant, workspace and acting user without normalization collisions. Current policy is checked before access and after recall. Contextual memory cannot promote canonical business truth. A configured credential is not verified provider availability; retention, deletion and other memory backends are not implemented by this adapter.
- **Playground:** persist a preflight decision and independently read it back. It records only prompt hash, character counts, selected route and policy revision. It performs no model inference or provider write and makes no token/cost claim. Runtime resolves current policy again before inference.

Workspace controls default to routing disabled, no contributor enrollment and memory disabled. Missing or malformed owner evidence is unavailable rather than an empty successful catalog. Settings, drafts and history are keyed by tenant, workspace and viewer; denied refreshes hide previous data.

## Frontend runtime contract

Gateway resolves the current verified membership and supplies private tenant/workspace/actor authority to Intelligence. These endpoints do not call the legacy tenant/user Durable Object or read its memory:

| Public Gateway route | Contract |
| --- | --- |
| `POST /api/v1/cognitive/twin/chat` | SSE input: `{message, entity_id?, history?, contributor?}`. History contains only user/assistant turns. Entity context requires current immutable workspace admission evidence from Pipeline. |
| `POST /api/v1/cognitive/twin/ask` | Existing SDK input `{query, entity_id?, account_id?, entity?, context?:{focus}}`; conflicting entity references are rejected. Returns an actual completed answer with evidence references and exact owner scope. |
| `POST /api/v1/cognitive/twin/assign` | `{objective, request_key, context?:{focus}}`. Requires planner enrollment and usable routing. Saves a non-executable reasoning proposal under a durable request claim; independently reads it back before returning `planId` and `proposal`. |
| `GET /api/v1/cognitive/twin/plans/:planId` | Read a completed proposal for exactly the current tenant, workspace and user. It does not grant execution or create a canonical Work item. |
| `POST /api/v1/cognitive/twin/signals` | `{}` returns actual current canonical-admission observations with `source: canonical_admission`, evidence references and truncation. These are not inferred business alerts. No inference occurs. |

SDK consumers must supply `getRequestContext` with one captured `{accessToken, requestedTenantId?, expectedWorkspaceId}` snapshot. Capture the selected workspace before awaiting token refresh. The SDK refuses these Twin operations when it is missing; Gateway rejects missing or changed `x-expected-workspace-id` before owner access. This selector grants no authority and cannot change Gateway's current workspace. `getAccessToken` alone remains sufficient for unrelated legacy reads, but cannot start this workspace workflow.

`client.twin.plan` accepts an optional `requestKey`; callers should retain it for retries of the same intent. `client.twin.getPlan(planId)` provides independent later readback. A completed identical request replays its saved proposal without inference. An in-progress, crashed or failed claim is not automatically inferred again. The owner reports an unconfirmed/failed result; a deliberate new request needs a new key. There is no automatic paid retry or migration of tenant-only state.

The SSE stream emits status, admitted context, actual chunks, successful completion only after a nonempty response, and a terminal marker. Model failure may leave partial chunks but emits an error and never a successful completion; JSON `ask` rejects the partial result. Unloaded documents, goals and historical knowledge are labeled as not loaded, with no fabricated zero counts. Neither chat nor reasoning proposals execute business actions; execution remains on the Govern/Hermes approval and readback path.

## Boundaries and local proof

The workspace policy applies to the new chat/ask/assign paths and model inventory calls that explicitly carry workspace identity. Other retained service/background consumers that omit workspace identity are not covered by these controls. Do not describe this change as activation of all historical Intelligence endpoints or broad ADK automation.

Local evidence includes actual SQLite revision/race/idempotency tests, owner scope and malformed-response tests, simulated model/memory runtime tests, Gateway/BFF authority tests, and browser-component save/readback/denial/workspace-change tests. Canonical entity admission has separate real disposable PostgreSQL proof. Provider calls are mocked; these checks are not live provider acceptance or production migration proof.

Nonproduction rollout requires Intelligence D1 migration `0005_workspace_intelligence_console.sql`, Pipeline D1 `0017_pipeline_console.sql`, PostgreSQL `113_canonical_intake_event_receipts.sql`, the private Pipeline service binding and matching service secrets. These source changes do not apply migrations, provision connections or deploy production. Keep routing and memory disabled until a separately authorized nonproduction provider test verifies readiness.
