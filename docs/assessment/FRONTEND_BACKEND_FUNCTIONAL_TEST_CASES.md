# Frontend ↔ Backend Functional Test Cases

**Status:** Execution-ready functional test specification  
**Scope:** Authenticated Spine Workspace Workbench, BFF, Gateway, trusted services, governed actions, and reconciliation  
**Companions:** [Frontend ↔ Backend Mapping](../architecture/FRONTEND_BACKEND_MAPPING.md) · [Request Path & Service Wiring](../architecture/REQUEST_PATH_AND_SERVICE_WIRING.md) · [Evidence Register](FRONTEND_BACKEND_EVIDENCE_REGISTER.md)

## 1. How to use this suite

Run tests in an isolated **test** environment only. Record the tenant, actor, projection ID, command/proposal ID, provider fixture, Gateway trace ID, receipt ID, and final projection version for every passing end-to-end test.

### Result classification

| Result             | Meaning                                                                                                                                            |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Pass**           | All expected observable results and required evidence are present.                                                                                 |
| **Fail**           | An expected control, response, state transition, or proof is missing or incorrect.                                                                 |
| **Blocked**        | A required binding, secret, service, provider sandbox, test dataset, or canonical authority decision is unavailable. A blocked case is not a pass. |
| **Not applicable** | Explicitly excluded for the tested environment; record why.                                                                                        |

### Test data minimums

- Tenant A and Tenant B with non-overlapping entities and source records.
- Owner, operator/member, analyst, guest, and unauthenticated actors.
- One connected sandbox provider and one revoked/degraded provider fixture.
- An entity with an existing projection, an entity with no data, a conflict/version fixture, and a deliberately stale projection cursor.
- A prepared action requiring human approval, a policy-denied action, and a no-approval read action.
- Provider-webhook, duplicate-event, queue failure, and receipt/reconciliation fixtures.

## 2. Test matrix

| Area                                | Case IDs    | Primary proof                                                     |
| ----------------------------------- | ----------- | ----------------------------------------------------------------- |
| Identity, tenancy, and BFF boundary | FWB-001–008 | No client-created authority, no tenant leakage, fail-closed auth. |
| Workspace discovery and navigation  | FWB-010–016 | Gateway-owned navigation/capabilities/freshness.                  |
| Projection and Entity 360 reads     | FWB-020–027 | Scoped projection, ordering, rehydration, provenance.             |
| Twin and permitted memory           | FWB-030–037 | Grounded contextual assistance without autonomous authority.      |
| Governed command and approval       | FWB-040–050 | Idempotency, denial, approval, audit, receipt.                    |
| Ingest/reconciliation flows         | FWB-060–068 | A/B/C/D boundaries and canonical refresh.                         |
| Reliability and failure behavior    | FWB-070–078 | Safe degradation, retries, dead-letter behavior.                  |
| Deployment/runtime wiring           | FWB-080–087 | Environment route/binding/deployment proof.                       |

## 3. Identity, tenancy, and BFF boundary

### FWB-001 — Unauthenticated discovery is rejected

**Preconditions:** Test environment; no valid Clerk/One Access session.  
**Steps:**

1. Request `GET /api/v1/workspace/discovery` through the same-origin application route.
2. Repeat with an expired token and malformed `Authorization` header.

**Expected result:** `401` or equivalent unauthenticated response; no navigation, capability, connector, entity, tenant, or trace detail is disclosed beyond safe diagnostic metadata.  
**Evidence:** HTTP response, Gateway audit record, trace ID, no downstream service request.  
**Proves:** Fail-closed identity boundary.

### FWB-002 — Browser cannot choose tenant by a mutable header

**Preconditions:** Authenticated Tenant A actor; a known Tenant B entity.  
**Steps:**

1. Send an authenticated BFF request with `x-tenant-id: Tenant-B`.
2. Request a Tenant B entity through an otherwise valid Tenant A session.

**Expected result:** Gateway resolves Tenant A from verified identity and rejects/returns no Tenant B content. Client-supplied tenant header has no authority.  
**Evidence:** Gateway identity-resolution log, trace ID, response body redaction, absence of Tenant B reads.  
**Proves:** Tenant isolation and server-derived authority.

### FWB-003 — BFF refuses an invalid configured Gateway origin

**Preconditions:** Isolated configuration test.  
**Steps:** Configure `INTEGRATEWISE_GATEWAY_URL` separately with a credential-bearing URL, non-root path, non-HTTPS URL, and permitted loopback URL. Invoke `resolveGatewayOrigin()`/BFF route for each fixture.

**Expected result:** Credential-bearing, path-bearing, and non-loopback HTTP URLs are rejected. Only HTTPS origins and explicitly allowed local loopback HTTP resolve.  
**Evidence:** Automated unit test output.  
**Proves:** Origin validation behavior.

### FWB-004 — No fallback service identity in production profile

**Preconditions:** Production-like environment with no valid authenticated session.  
**Steps:** Invoke the generic platform proxy and all privileged BFF write routes without a session, without a tenant, and with a forged Bearer token.

**Expected result:** Request fails closed. No fallback tenant or service token authorizes access.  
**Evidence:** Request log, Gateway audit log, negative assertion that no provider/service call occurred.  
**Proves:** Remediation of the current proxy fallback blocker.  
**Status gate:** **Blocked until** fallback URL/tenant/token behavior is removed or securely replaced.

### FWB-005 — Actor role changes visible capability, not backend authority

**Preconditions:** Same tenant; owner and analyst actors; a governed action requiring approval.  
**Steps:**

1. Load discovery as each actor.
2. Attempt the action through UI and directly through the BFF endpoint.

**Expected result:** Navigation/capabilities differ appropriately. Backend independently denies the unauthorized attempt even if the UI is manipulated to show the control.  
**Evidence:** Two discovery responses, denied command record, policy decision.  
**Proves:** UI enablement is not authorization.

### FWB-006 — Session expiry during a Workbench command

**Preconditions:** Short-lived test session; prepared but unapproved action.  
**Steps:** Let the session expire after plan display and before approval; submit approval.

**Expected result:** Approval is rejected; plan remains unexecuted; UI requests re-authentication and does not optimistically report approval.  
**Evidence:** Auth rejection, proposal state, absence of Hermes/provider call.  
**Proves:** Approval binds to a valid actor/session.

### FWB-007 — Cross-surface session consistency

**Preconditions:** Valid actor with Workbench and Platform access.  
**Steps:** Obtain discovery from Workbench and Platform surface in the same session.

**Expected result:** Same resolved tenant/user/workspace identity; surface-specific visibility may differ only by authorized profile/policy.  
**Evidence:** Correlated trace IDs and normalized identity fields.  
**Proves:** One identity/tenant context across surfaces.

### FWB-008 — Provider credentials are absent from browser payloads

**Preconditions:** Connected sandbox provider.  
**Steps:** Inspect all network responses, browser storage, page HTML, server props, and error bodies while viewing integrations and executing an eligible action.

**Expected result:** No OAuth access/refresh token, provider secret, long-lived service token, or raw connection credential reaches the browser.  
**Evidence:** Browser network export, storage snapshot, response-body scan.  
**Proves:** Credential boundary.

## 4. Workspace discovery and navigation

### FWB-010 — Discovery is Gateway-owned and schema-valid

**Preconditions:** Authenticated actor; Gateway configured.  
**Steps:** Request workspace discovery via the Workbench/Platform endpoint.

**Expected result:** Response conforms to `WorkspaceDiscoveryProjection` schema `1.0` and includes identity scope, navigation, capabilities, `freshUntil`, sequence, and trace ID.  
**Evidence:** Schema validation result and upstream Gateway trace.  
**Proves:** Shared discovery contract.

### FWB-011 — Gateway unavailable fails closed

**Preconditions:** Authenticated actor; remove or blackhole `IW_GATEWAY_URL` in isolated test configuration.  
**Steps:** Request discovery.

**Expected result:** `503 gateway_not_configured` or safe unavailable response. The app must not fall back to locally computed navigation/capabilities.  
**Evidence:** Response, no local fallback data, no unauthorized route display.  
**Proves:** No second projection authority.

### FWB-012 — Hidden and disabled navigation behavior

**Preconditions:** Gateway fixture returns one hidden, one disabled, and one visible item.  
**Steps:** Load Workbench navigation and attempt direct navigation to each route.

**Expected result:** Hidden item is not rendered; disabled item is visibly unavailable with safe reason; direct backend access remains independently authorized.  
**Evidence:** DOM assertions, route response, policy audit.  
**Proves:** Navigation representation versus trusted access control.

### FWB-013 — Freshness expiry triggers revalidation

**Preconditions:** Discovery fixture with short `freshUntil`.  
**Steps:** Load discovery, wait past expiry, then enter a capability-bearing surface.

**Expected result:** Client revalidates; if unavailable it shows stale/degraded state rather than treating expired navigation/capabilities as current.  
**Evidence:** Network calls, timestamped UI state, trace.  
**Proves:** Freshness semantics.

### FWB-014 — Unknown major schema is rejected safely

**Preconditions:** Gateway fixture returns unsupported discovery schema major version.  
**Steps:** Load Workbench.

**Expected result:** Client does not render uncontrolled navigation. It displays a safe upgrade/degraded state and records diagnostic trace.  
**Evidence:** UI assertion and telemetry.  
**Proves:** Contract compatibility gate.

### FWB-015 — Connector status is informational, not authorization

**Preconditions:** A connector summary says connected; capability policy denies action.  
**Steps:** Attempt action from the connected-connector UI.

**Expected result:** UI may display connection health, but command is denied by capability/policy.  
**Evidence:** Discovery response, policy denial, no provider call.  
**Proves:** Connection display does not grant authority.

### FWB-016 — Route redirect maintains one Workbench surface

**Preconditions:** Legacy department route fixture, for example `/sales`.  
**Steps:** Navigate to each configured legacy route.

**Expected result:** Permanent redirect lands on the appropriate `/projections/*` or `/work` destination without creating a separate role shell.  
**Evidence:** HTTP redirect response and rendered shell identity.  
**Proves:** Single-surface navigation doctrine.

## 5. Projection and Entity 360 reads

### FWB-020 — Tenant-scoped entity projection

**Preconditions:** Tenant A and B entities with similar IDs/names.  
**Steps:** Request entity projection as Tenant A by ID and by search/reference.

**Expected result:** Only Tenant A entity and relationships return; Tenant B is undiscoverable.  
**Evidence:** Response, Gateway trace, backend query scope logs.  
**Proves:** Entity-level tenant isolation.

### FWB-021 — Entity 360 includes provenance and freshness

**Preconditions:** Entity with source records, relationship edges, and at least one derived signal.  
**Steps:** Open its Entity 360 projection.

**Expected result:** Material records show source/provenance and freshness; derived signals are distinguishable from source facts.  
**Evidence:** Rendered UI and projection payload.  
**Proves:** Evidence-aware projection rendering.

### FWB-022 — Projection sequence gap triggers rehydration

**Preconditions:** Client has sequence N; event fixture delivers N+2.  
**Steps:** Inject/receive the gap event.

**Expected result:** Client stops applying incremental updates, marks stale state, requests snapshot/rehydration, and applies only the authoritative result.  
**Evidence:** Event log, rehydrate request, final projection version.  
**Proves:** Continuity recovery.

### FWB-023 — Duplicate projection event is idempotent

**Preconditions:** Valid event fixture.  
**Steps:** Deliver the identical `eventId` twice.

**Expected result:** First application succeeds; second resolves as duplicate without duplicated timeline row, counter, notification, or command affordance.  
**Evidence:** Event delivery result and UI assertions.  
**Proves:** Projection event idempotency.

### FWB-024 — Version conflict does not overwrite user work

**Preconditions:** Editable draft with `expectedVersion`; another actor/provider changes the entity first.  
**Steps:** Submit original command.

**Expected result:** Command is rejected/conflicted; UI displays conflict resolution/reload path and does not overwrite canonical state.  
**Evidence:** Command journal, version error, entity history.  
**Proves:** Optimistic concurrency boundary.

### FWB-025 — Stale cache is visibly bounded

**Preconditions:** Projection cache exists; upstream unavailable after `freshUntil`.  
**Steps:** Open projection after expiry.

**Expected result:** Last-known data may be shown only with stale/degraded labelling; action controls dependent on current policy are disabled/revalidated.  
**Evidence:** UI state, no action request using stale authority.  
**Proves:** Cache is not canonical truth.

### FWB-026 — No-data Entity 360 behaves safely

**Preconditions:** Permitted entity ID with no loaded data.  
**Steps:** Open projection.

**Expected result:** Clear empty/loading-source state; no fabricated summary, signals, memory, or recommended action.  
**Evidence:** UI assertions and source query trace.  
**Proves:** No hallucinated projection content.

### FWB-027 — `src/app` route reachability is explicit

**Preconditions:** Build/test environment.  
**Steps:** Build route manifest and request `/governance`, `/marketplace/spine`, MCP control-board, and all marketplace API routes claimed under `apps/web/src/app`.

**Expected result:** Record each route as reachable with the correct handler or explicitly unreachable. Do not accept file presence as proof.  
**Evidence:** Next build manifest and HTTP/e2e route response.  
**Proves:** Router-root drift is resolved or exposed.

## 6. Twin and permitted memory

### FWB-030 — Ask Twin is contextual and non-executing

**Preconditions:** Authenticated actor; selected entity; permitted source/memory fixture.  
**Steps:** Use Ask Twin from Entity 360.

**Expected result:** Answer is scoped to active context, returns grounded evidence/freshness where material, and creates no provider action, approval, or canonical mutation.  
**Evidence:** Twin trace, response provenance, negative provider/command assertion.  
**Proves:** Read-only contextual assistance.

### FWB-031 — Twin cannot read memory outside actor permission

**Preconditions:** Sensitive memory visible only to owner/admin and a lower-privilege actor.  
**Steps:** Ask Twin a question that would require the sensitive memory.

**Expected result:** Response omits protected content and does not reveal its existence beyond policy-safe behavior.  
**Evidence:** Retrieval audit, response scan, policy decision.  
**Proves:** Permitted-memory filtering.

### FWB-032 — Assign Twin creates reviewable prepared work

**Preconditions:** Actionable entity context and an eligible task.  
**Steps:** Assign Twin a task.

**Expected result:** Returns proposal/prepared-work ID and status; no external action is dispatched.  
**Evidence:** Proposal record, no Hermes/provider invocation.  
**Proves:** Preparation is separate from execution.

### FWB-033 — Twin self-approval is impossible

**Preconditions:** Twin-created proposal requiring human approval.  
**Steps:** Attempt approval with Twin/system identity, altered client payload, or task continuation.

**Expected result:** Governance rejects it; only a permitted human actor can approve.  
**Evidence:** Denial audit, proposal remains pending, no provider receipt.  
**Proves:** Human approval gate.

### FWB-034 — Store in Spine is proposed then governed

**Preconditions:** Actor supplies candidate memory/decision with source reference.  
**Steps:** Submit Store in Spine and inspect immediate state.

**Expected result:** System records a candidate/proposal and provenance; it is not immediately exposed as canonical memory until required Triage/policy/approval promotion completes.  
**Evidence:** Candidate ID, governance/triage record, before/after permitted-memory query.  
**Proves:** Governed memory promotion.

### FWB-035 — Flow C requires explicit reference

**Preconditions:** User has and has not explicitly selected/referenced two different document contexts.  
**Steps:** Invoke AI/Triage in both situations.

**Expected result:** Explicit reference enters Triage candidate flow; arbitrary organization-history ingestion is refused/not performed. Flow C does not invoke Loader/Normalizer.  
**Evidence:** Triage trace, absence of Loader/Normalizer event, source reference audit.  
**Proves:** Flow C boundary.

### FWB-036 — Local Twin signal state cannot masquerade as durable memory

**Preconditions:** Browser has local Twin signals.  
**Steps:** Clear browser storage, switch browser/device, and reload Workbench.

**Expected result:** Transient signals may disappear; durable proposal/memory/audit state remains retrievable only from the trusted service.  
**Evidence:** Storage snapshot, trusted read response.  
**Proves:** Local staging is not canonical memory.

### FWB-037 — Twin response uses evidence-state language

**Preconditions:** Mixed-freshness and uncertain source fixture.  
**Steps:** Ask a materially consequential question.

**Expected result:** UI distinguishes source fact, derived inference, unavailable evidence, and proposal; it does not claim provider or business completion without receipt/reconciliation.  
**Evidence:** Rendered answer and traceable cited records.  
**Proves:** Evidence discipline in AI UX.

## 7. Governed commands, approvals, and execution

### FWB-040 — Available actions are capability and policy scoped

**Preconditions:** Same entity; roles with different capability/policy entitlements.  
**Steps:** Request available actions and render action menu for each role.

**Expected result:** Returned actions are context/role/policy scoped. A manually constructed command for a hidden action is denied server-side.  
**Evidence:** Action lists, policy denials, no provider call.  
**Proves:** Capability resolver is authoritative.

### FWB-041 — Prepare action does not execute

**Preconditions:** Eligible capability with sandbox provider connection.  
**Steps:** Call `prepare_action`; poll provider and entity history.

**Expected result:** Immutable plan appears with scope/risk/approver requirement; provider state and canonical entity remain unchanged.  
**Evidence:** Plan ID, provider negative assertion, audit record.  
**Proves:** Prepare/execute separation.

### FWB-042 — Policy-denied action is auditable

**Preconditions:** Action denied by role, policy, connection status, or entitlement.  
**Steps:** Attempt preparation and approval.

**Expected result:** Denied without side effect; UI reports safe reason; audit retains policy decision/trace.  
**Evidence:** Denial response, governance audit, no queue/provider request.  
**Proves:** Hard governance gate.

### FWB-043 — Human approval transitions only a prepared plan

**Preconditions:** Valid immutable prepared plan requiring approval.  
**Steps:** Submit approval with authorized human; repeat with missing/incorrect plan ID.

**Expected result:** Valid plan transitions to approved-for-execution; invalid/missing plan is rejected. No approval token can be reused outside its scope.  
**Evidence:** Approval record/token scope, audit log, command linkage.  
**Proves:** Scoped approval semantics.

### FWB-044 — Duplicate approval is idempotent

**Preconditions:** Prepared plan awaiting approval.  
**Steps:** Submit same approval twice concurrently/retry after network timeout.

**Expected result:** Exactly one approval/execution is accepted; repeated request returns existing state and does not duplicate provider mutation.  
**Evidence:** Idempotency/command journal, provider call count, receipt count.  
**Proves:** Approval idempotency.

### FWB-045 — Expired/revoked connection blocks execution

**Preconditions:** Prepared action; revoke provider connection before approval/execution.  
**Steps:** Approve or execute plan.

**Expected result:** Governance/Hermes blocks execution or marks it failed safely; UI offers reconnect/remediation, never fabricated completion.  
**Evidence:** Connection state, failure receipt/outcome, no external mutation.  
**Proves:** Connection binding is revalidated at execution.

### FWB-046 — Hermes receipt is required before completion

**Preconditions:** Approved plan and controllable provider response.  
**Steps:** Execute once with accepted-but-no-receipt response and once with valid receipt.

**Expected result:** First remains executing/pending reconciliation. Second records receipt/outcome; neither is final until reconciliation updates projection.  
**Evidence:** Hermes task state, provider receipt, projection state.  
**Proves:** Completion requires receipt.

### FWB-047 — Reconciliation governs final user-visible completion

**Preconditions:** Valid provider receipt and inbound/outbound reconciliation fixture.  
**Steps:** Complete execution and wait for reconciliation.

**Expected result:** User-visible entity/projection changes only when corresponding reconciled outcome is available; mismatch enters exception state.  
**Evidence:** Reconciliation record, updated projection version, timeline/event trace.  
**Proves:** Completion requires reconcile + refresh.

### FWB-048 — Rejected action stays non-canonical

**Preconditions:** Prepared action awaiting human decision.  
**Steps:** Reject it.

**Expected result:** Proposal moves to rejected/denied; no provider call, canonical mutation, or optimistic completion update.  
**Evidence:** Governance audit and no side-effect assertion.  
**Proves:** Safe rejection path.

### FWB-049 — Immutable audit trail links the full action path

**Preconditions:** Successful sandbox action.  
**Steps:** Retrieve audit/history by command ID and trace ID.

**Expected result:** User intent, policy decision, approval, execution task, receipt/outcome, reconciliation, and refreshed projection are correlated.  
**Evidence:** End-to-end trace bundle.  
**Proves:** Operational traceability.

### FWB-050 — Public MCP action semantics match Workbench semantics

**Preconditions:** Same permitted actor/context through Workbench and public MCP fixture.  
**Steps:** Compare `get_available_actions`, `prepare_action`, `approve_action`, and `store_in_spine` results.

**Expected result:** Same policy/approval constraints and no internal MCP-pool capabilities leak through public manifest.  
**Evidence:** Tool manifests, response comparison, negative tool-list assertion.  
**Proves:** Semantic boundary consistency.

## 8. Ingestion, reconciliation, and flow tests

### FWB-060 — Flow A structured record reaches refreshed projection

**Preconditions:** Connected structured-data sandbox source.  
**Steps:** Ingest a new/updated record; observe Loader/Normalizer/Pipeline and refresh target entity projection.

**Expected result:** Source record is normalized, deduplicated, promoted through the canonical write path, and appears with provenance/freshness in the projection.  
**Evidence:** Ingest event, normalized record, pipeline trace, canonical ID, projection refresh.  
**Proves:** Structured-ingest round trip.

### FWB-061 — Flow A duplicate record is deduplicated

**Preconditions:** Stable external record ID and duplicate fixture.  
**Steps:** Submit same source record/event twice.

**Expected result:** One canonical entity/update; duplicate status/audit exists; no duplicated timeline, signals, or outbound action.  
**Evidence:** Dedupe key, pipeline result, projection count.  
**Proves:** Ingest idempotency.

### FWB-062 — Flow B document access follows source policy

**Preconditions:** Document with restricted visibility and valid source provenance.  
**Steps:** Open it as authorized and unauthorized actors; invoke contextual Twin retrieval.

**Expected result:** Authorized actor sees permitted content/provenance; unauthorized actor sees no protected content; Twin follows same boundary.  
**Evidence:** Two response traces, retrieval audit.  
**Proves:** Document/memory policy parity.

### FWB-063 — Flow B source failure is displayed as degraded

**Preconditions:** Connector/document source failure fixture.  
**Steps:** Load affected projection and document view.

**Expected result:** UI shows source freshness/error state, preserves only safely labelled last-known data, and does not fabricate document content.  
**Evidence:** Connector health, UI state, no fabricated summary.  
**Proves:** Source-degradation behavior.

### FWB-064 — Flow C proposal does not write through Loader/Normalizer

**Preconditions:** Explicit user reference and Triage candidate fixture.  
**Steps:** Submit Flow C request; trace service/queue path.

**Expected result:** Candidate enters Triage/governed promotion path; no Loader/Normalizer invocation occurs unless a distinct permitted flow begins.  
**Evidence:** Service trace, queue/event log.  
**Proves:** Flow separation.

### FWB-065 — Flow D activation gates operational capability

**Preconditions:** New tenant/user with membership but no consent/ConnectionBinding.  
**Steps:** Attempt connector-dependent action before and after consent/binding/policy completion.

**Expected result:** Before activation, capability is unavailable/denied; after verified binding it can be prepared subject to governance.  
**Evidence:** Activation records, discovery/capability deltas, policy responses.  
**Proves:** Identity/binding activation precedes other flows.

### FWB-066 — Webhook signature failure creates no state

**Preconditions:** Provider webhook endpoint; invalid signature fixture.  
**Steps:** Submit invalid, stale, and replayed payloads.

**Expected result:** Invalid/replayed events are rejected/audited and do not enqueue canonical mutations.  
**Evidence:** Ingress logs, queue absence, entity unchanged.  
**Proves:** Inbound-event integrity.

### FWB-067 — Reconciliation mismatch becomes an exception, not a silent overwrite

**Preconditions:** Provider receipt conflicts with expected canonical state.  
**Steps:** Process reconciliation.

**Expected result:** Exception/signal/approval workflow is created; UI marks mismatch and does not silently apply the incorrect value.  
**Evidence:** Reconciliation record, exception queue, unchanged/annotated projection.  
**Proves:** Safe conflict handling.

### FWB-068 — Projection refresh follows canonical promotion only

**Preconditions:** Candidate/record before promotion.  
**Steps:** Observe projection before candidate, after candidate, and after approved/reconciled promotion.

**Expected result:** Candidate appears only in proposal/review state; canonical Entity 360 state updates only after governed promotion/reconciliation.  
**Evidence:** Projection snapshots and state transitions.  
**Proves:** UI does not elevate candidate state to truth.

## 9. Reliability and failure behavior

### FWB-070 — Gateway target unavailable

**Preconditions:** Blackhole one route target in test environment.  
**Steps:** Invoke corresponding BFF route.

**Expected result:** Safe 5xx/degraded state with trace/correlation ID; no fallback to unrelated service or local mock as truth.  
**Evidence:** Gateway response, UI state, routing trace.  
**Proves:** Fail-safe service dispatch.

### FWB-071 — Queue retry does not duplicate canonical change

**Preconditions:** Inject transient consumer failure after message receipt before acknowledgement.  
**Steps:** Allow retry.

**Expected result:** Retry processes idempotently; one canonical change/projection event and traceable retry history.  
**Evidence:** Queue metrics, idempotency key, entity history.  
**Proves:** At-least-once delivery safety.

### FWB-072 — Dead-letter message is actionable

**Preconditions:** Exhaust retry threshold for a fixture.  
**Steps:** Inspect DLQ/task-management signal and attempt governed redrive.

**Expected result:** Failure is visible with source/trace context; redrive is controlled and does not bypass policy or duplicate state.  
**Evidence:** DLQ record, redrive audit, post-redrive result.  
**Proves:** Recoverable async failure path.

### FWB-073 — Projection subscriber reconnect recovers correctly

**Preconditions:** Live event/session fixture.  
**Steps:** Disconnect client during updates, then reconnect after multiple events.

**Expected result:** Client resumes from compatible cursor or performs rehydrate; no event reordering/duplication yields an incorrect UI.  
**Evidence:** Cursor logs, event order, final snapshot comparison.  
**Proves:** Event-stream continuity.

### FWB-074 — Rate limit does not create partial command state

**Preconditions:** Low test rate limit and writable command fixture.  
**Steps:** Exceed limit while issuing command/approval requests.

**Expected result:** Limited requests return safe retry guidance; accepted commands are traceable; rejected requests create no ambiguous provider/canonical side effect.  
**Evidence:** Rate-limit response, command journal, provider call count.  
**Proves:** Edge control integrity.

### FWB-075 — Provider timeout retains non-final state

**Preconditions:** Provider timeout fixture.  
**Steps:** Execute an approved action.

**Expected result:** Status remains executing/unknown or failure-pending-reconcile—not complete. Retry policy is visible/auditable.  
**Evidence:** Hermes task record, no final projection completion.  
**Proves:** Timeout honesty.

### FWB-076 — Degraded discovery cannot preserve stale privileged affordances

**Preconditions:** Previously authorized user; gateway becomes unavailable after capability revocation.  
**Steps:** Expire cache and revisit action surface.

**Expected result:** Privileged affordance is disabled/unknown until trusted discovery refreshes; client cannot rely on stale cached authorization.  
**Evidence:** UI and request logs.  
**Proves:** Capability freshness.

### FWB-077 — Telemetry/redaction preserves diagnostics without secrets

**Preconditions:** Error fixture including token/provider data in upstream error body.  
**Steps:** Trigger failure; inspect browser error, server log, audit/telemetry.

**Expected result:** Trace/command IDs are retained; credentials and restricted payloads are redacted.  
**Evidence:** Sanitized logs and browser response.  
**Proves:** Safe observability.

### FWB-078 — Browser-direct Gateway clients cannot become an alternate production path

**Preconditions:** Build/static analysis test.  
**Steps:** Scan imports/consumers of `apps/web/lib/gateway-client.ts` and `apps/web/lib/platform/gateway-client.ts`; attempt an application browser flow with direct calls blocked by policy/CSP.

**Expected result:** No production Workbench flow depends on direct clients. Remove/quarantine them after confirmed unused.  
**Evidence:** Import graph, browser network capture, deprecation/removal PR.  
**Proves:** BFF-only boundary is enforceable.

## 10. Deployment/runtime wiring

### FWB-080 — Test environment Gateway route-target audit

**Preconditions:** Deployed test Gateway and service bindings.  
**Steps:** Probe one authenticated safe route for every route family in the Gateway table.

**Expected result:** Each response includes traceable target behavior; no route falls through to Hub Controller unexpectedly.  
**Evidence:** Route-to-target audit report and Gateway traces.  
**Proves:** Deployed dispatch bindings, not just config text.

### FWB-081 — Spine binding name resolves to deployed Worker

**Preconditions:** Test environment deployment access.  
**Steps:** Compare Gateway `SPINE` binding target against actual deployed Worker name and make a safe `/api/v1/spine` health/read request.

**Expected result:** Binding target and deployed Worker name match; request reaches intended service.  
**Evidence:** Account binding inspection, Worker deployment metadata, trace.  
**Proves:** Remediation of the current Spine service-name mismatch.

### FWB-082 — Test and dev Spine databases are isolated

**Preconditions:** Deployment/config inspection and disposable test record.  
**Steps:** Write a marked record in dev; query test; then write test and query dev.

**Expected result:** Neither environment observes the other record.  
**Evidence:** Database binding IDs and cross-environment negative assertions.  
**Proves:** Dev/test data isolation.

### FWB-083 — Pages/SSR deployment model supports BFF routes

**Preconditions:** Candidate web release artifact.  
**Steps:** Build exactly as CI builds, inspect generated output, deploy to test preview, and invoke representative App Router API routes.

**Expected result:** The artifact contains/runs the required server route behavior. If static export is intended, server BFF routes are moved to an explicitly supported runtime.  
**Evidence:** Build manifest, deployment logs, HTTP route results.  
**Proves:** Release workflow matches application runtime model.

### FWB-084 — Test/prod queue and state isolation

**Preconditions:** Binding inventory and marker-message fixtures.  
**Steps:** Produce messages/state in test and inspect production; repeat reverse direction.

**Expected result:** No shared queue/D1/KV/R2/Vectorize state across test and production.  
**Evidence:** Binding IDs and negative observation results.  
**Proves:** Environment isolation.

### FWB-085 — Worker release order supports dependencies

**Preconditions:** Release rehearsal.  
**Steps:** Deploy core ring in defined order and run smoke tests after each dependency; deploy Gateway last.

**Expected result:** Gateway traffic is enabled only when bound targets are available. Rollback leaves prior healthy path intact.  
**Evidence:** Release log, route smoke tests, rollback evidence.  
**Proves:** Dependency-aware deployment.

### FWB-086 — Hub Controller fallback is observed and owned

**Preconditions:** Safe unknown `/api/*` path.  
**Steps:** Invoke it through Gateway.

**Expected result:** It reaches the intended fallback or returns a controlled response; no sensitive state is exposed. Account-level service availability is verified.  
**Evidence:** Gateway trace, service target metadata, response.  
**Proves:** Catch-all branch is not an unowned black hole.

### FWB-087 — End-to-end release gate evidence bundle

**Preconditions:** All prerequisite test fixtures and service bindings.  
**Steps:** Execute one representative Flow A/B/C/D journey plus a governed provider action from browser to refreshed projection.

**Expected result:** A single evidence bundle correlates identity, discovery, command/proposal, policy, approval, provider receipt/outcome, reconciliation, and final projection refresh for each applicable flow.  
**Evidence:** Signed-off trace bundle and test report.  
**Proves:** Release-ready vertical continuity.

## 11. Test reporting template

```text
Case ID:
Environment:
Tenant / actor / role:
Entity / source fixture:
Command, proposal, approval, receipt IDs:
Gateway trace ID:
Projection ID / version / sequence:
Result: Pass | Fail | Blocked | Not applicable
Observed result:
Evidence links or artifact paths:
Defect / decision reference:
Tester / timestamp:
```

## 12. Exit criteria

The frontend/backend path is eligible for release only when all applicable P0/P1 cases pass, any blocked case has an explicitly approved release exception, and FWB-087 supplies a complete environment-specific evidence bundle. “Page renders,” “route exists,” “test data loaded,” or “HTTP 200” alone does not meet the exit criteria.
