# 03 — Technical Specification

**Baseline:** `dev` @ `b92b27b26`.

Each item is labelled **[built]** (code present) or **[target]** (canon, not yet implemented as specified). Deviations reference [01](01-FUNDAMENTAL-ISSUES-AUDIT.md).

## 1. Stack [built]

| Layer | Technology (verified in package manifests or config) |
|---|---|
| Monorepo | TypeScript, pnpm workspaces, Turborepo. 44 services, 14 apps, 60 packages |
| Workbench | Next.js 16.3.8, React 19.2.0, `@descope/nextjs-sdk` 0.16.4, Zod 3.25.76 |
| Services | Cloudflare Workers via `wrangler`; Hono in 31 of 44 services |
| Data | Neon Postgres (`spine.*`, `platform.*`); Cloudflare D1 (`spineworkspace-canonical-spine`, `spineworkspace-spine-cache`, tasks, session-logs, schema-ai, signals, marketplace); Vectorize / AI Search |
| Async | Cloudflare Queues (see 02 §11) |
| Identity | Descope (One Access), JWKS; MCP OAuth with dynamic client registration (RFC 7591) |
| Secrets | Infisical (`iw-providers`), with `${VAR}` references only in configuration |
| Models | OmniRoute adapter (`packages/omni-router`, `packages/model-gateway`), replaceable |
| Tests | Vitest (622 test files), Playwright, conformance static and live suites |

## 2. Identity and tenancy [built]

- **Human sign-in.** One Access, via the Descope session. Identity resolves through the gateway at `/api/v1/auth/me`.
  - `apps/web/app/api/onboarding/complete-membership/route.ts` validates the session server-side.
  - The default role is `member`.
- **Service-to-service.** Gateway → service bindings. Identity headers (`x-tenant-id`, `x-user-id`) are trusted only with the shared assertion `GATEWAY_CONNECTOR_AUTH_SECRET` together with `cf-worker` (the F-V16 repair in `services/continuity/src/index.ts`).
- **AI hosts.**
  - OAuth authorization server: `services/mcp-connector/src/lib/oauth-auth-server.ts`, with dynamic client registration.
  - Host-first tenant resolution auto-provisions a user who first authorizes from ChatGPT or Claude (EUJ-04).
  - Host identity keys: `DESCOPE_HOST_KEY_<HOST>`, resolved by host adapters or the `iw-mcppool` broker.
- **Tenancy.** Every row is keyed by `tenant_id`. Personal data is additionally keyed by `user_id`. Certification phase T showed cross-tenant probes fail closed (`403 Tenant mismatch`, `409 no_connection`, `404 plan_not_found`).

## 3. Spine Network MCP

**Endpoints:**

| Environment | Endpoint |
|---|---|
| dev | `https://mcp.dev.spineworkspace.com/mcp` |
| test | `https://mcp.test.spineworkspace.com/mcp` |
| prod | `https://mcp.spineworkspace.com/mcp` — declared, not resolving (FI-01) |

**Transport:** streamable HTTP and SSE (`mcp-transport.ts`, `mcp-sse-transport.ts`). Unauthenticated calls return 401.

**Manifest:** `services/mcp-connector/server.json` equals `PUBLIC_CONTINUITY_BRIDGE_TOOL_DEFINITIONS` (`src/continuity-bridge.ts`), enforced by `src/server-json-parity.test.ts`.

**Public surface [built]: 29 tools (25 read, 4 governed write)**

| Group | Tools |
|---|---|
| My work and focus | `get_my_continuity`, `get_active_context`, `get_my_focus`, `get_context_continuity` |
| Business context | `get_business_context`, `get_goals`, `get_kpis`, `get_signals`, `get_work`, `get_evidence` |
| Entities and history | `get_context`, `get_entity_detail`, `get_related`, `get_history`, `get_changes`, `get_change_impact`, `get_impact_summary` |
| Commitments and memory | `get_commitments`, `get_decisions`, `get_permitted_memory`, `get_relevant_knowledge` |
| Twin | `ask_twin` (read), `assign_twin` (write), `get_prepared_work` |
| Governed actions | `get_available_actions`, `prepare_action` (write; never executes), `get_action_plan`, `approve_action` (write), `store_in_spine` (write → staging) |

**Invariants:**
- [built] Internal families (`agent.*`, `connector.*`, `kb.*`, `memory.*`) are not exposed.
- [built] Write tools carry the `GOVERNED_WRITE` annotation.
- [built] No credentials appear in responses.

**[target] `approve_action` (FI-03).** Over MCP it creates an approval *request* and returns a Workbench URL. It must never approve. Govern rejects an approval whose session or client equals the plan's `proposed_by`.

## 4. Envelopes

- **TaskEnvelope [built].** `work_id`, `trace_id`, `tenant_id`, `account_id`, `entity_refs[]`, `route`, `ttl`. Implemented in `context-envelope.ts` and `context-boundary.ts`.
- **Bridge message [target].** Tenant, principal, sender, recipient, `work_id`, `task_id`, communication type, purpose, context reference, capability reference, authority context, source channel, correlation ID, causation ID, timestamp, provenance, sensitivity, status.
- **Context reference [target].** Work, purpose, entities, current state, allowed evidence, authority scope, freshness, expiry. Assembled from Spine and filtered before it leaves the trust boundary.

## 5. Contract chain

| Contract | Realization | Invariant |
|---|---|---|
| ConnectionBinding | `packages/capability/src/contracts.ts`; store `pipeline/src/canonical/connection-binding-store.ts` (single writer) | Tenant/workspace-scoped and revocable; federates capability without copying credentials |
| ActiveContextBundle (`active-context.v1`) | `packages/context-contracts` | The only context object (no parallel types); assembled from `Entity360Projection` |
| AgentProposal | Twin services | Proposes only; no consequential writes |
| ExecutionPlan + `planHash` | `packages/capability/src/execution-plan.ts` | Deep-frozen and versioned; any material change invalidates approval |
| GovernanceDecision / approval | `services/govern`, `packages/capability/src/approval.ts` | Bound to the exact `planHash`; single use; replay cache |
| ActionReceipt | [built] `apps/web/lib/capability/receipt-verifier.ts` (HMAC) · [target] signed by Hermes | `receipt_id`, `work_id`, `capability_id`, `outcome`, `provider_ack`, `timestamp`, `signature` |
| ReconciliationResult + ObservedEffect | `packages/capability/src/reconciliation.ts` | Provider ACK ≠ verified outcome |
| PromotionEnvelope | `packages/capability/src/promotion.ts` | Outcome ∈ {PROMOTE, HOLD, REJECT, NO_OP}; "promotable" is derived, never asserted |

## 6. Data model

**Neon (Postgres) [built].** Tables written in the governed loop:
- `spine.account`
- `spine.work_records`
- `spine.decision_records`
- `spine.kpi_signal_links` (`chain_state`)
- `spine.connection_binding`
- `spine.memory_candidates`
- `platform.tenant_users`
- `platform.host_environment_inventory`

**D1 `spineworkspace-spine-cache` [built].**
- Memory: `personal_memory`, `conversational_memory`, `agent_memory`, `active_work_context`, `org_memory`
- Triage: `triage_items`, `triage_results`
- Configuration and discovery: `tenant_spine_config` (`connected_connectors`), `discovery_scans`

[target] Personal memory gets its own binding, and the triage runtime loses access to `org_memory` (FI-04, FI-05).

**CSM/TAM entities [target].** These extend the existing Spine tables; they are not a parallel store.

| Entity | Key fields | Source |
|---|---|---|
| Account | id, name, segment, ARR, owner CSM, owner TAM, health score + trend, renewal date, days to renewal, contract type | CRM + computed |
| Stakeholder | person, role, influence, sentiment, last contact | CRM, engagement log |
| Escalation / ticket | id, severity, status, age, customer impact, linked issue | Support desk |
| Engineering issue link | provider ref (GitHub/Jira), state, linked escalation, customer commitment | GitHub/Jira |
| Platform health metric | metric, category, current, target, trend | Product telemetry / TAM |
| Risk | category, title, score, affected capability/APIs, mitigation, owner | Signals + TAM |
| Success plan | period, objectives, progress %, next QBR | CSM |
| Engagement entry | date, attendees, summary, decisions, commitments | Bridge (Slack, email, meetings) |
| Work | task, owner, due date, status, linked risk or initiative | `spine.work_records` |

**Health rules [target, from Accounts Intelligence]:**

| Measure | Red | Yellow | Green |
|---|---|---|---|
| Health score | below 60 | 60–79 | 80 and above |
| Success-plan progress | below 30% | 30–69% | 70% and above |

- Renewal inside 90 days raises an alert.
- Risk level High is red.

Weights for the health score are not defined in the document. Define them per tenant through policy, not in code.

## 7. Memory lifecycle and promotion

**[target] One enum,** shared by Zod and a SQL `CHECK`:

```
candidate → staging → approved
                    ↘ rejected | deferred | repair → staging
approved → superseded
```

**Mapping from current values:**

| Current | Target |
|---|---|
| `pending_review` | `staging` |
| `published` | `approved` |

**Scopes [target]:** personal, conversational, agent, org_staging, org_published. The current code enum is `personal | org | ai` (`packages/hermes-spine-memory/src/types.ts:50`).

**Promotion signals [canon].** Promotion is eligible when the score is at least 2.

| Signal | Weight |
|---|---|
| strategic | 2 |
| decision | 2 |
| exception | 2 |
| important | 1 |
| repeated (3+ independent sessions) | 1 |
| behavioral | 1 |
| preference | 1 |

**Rules:**
- [built] AI-origin events are always staged (`isAiOrigin`, `memory-promoter.ts:185`). Origins: sources prefixed `ai`, `twin`, `agent`, `mcp`, `chat`, `session` or `triage`, and AI entity types.
- [target] `requested_by ≠ reviewer_id`.
- [target] There is no `AUTO_APPROVE` outcome.
- [target] Consolidations land in staging.

## 8. Governed execution

```
POST /api/v1/spine/work (assign)         → Work item in My Work
prepare_action / POST Govern prepare     → ExecutionPlan(planHash) + GovernanceDecision(pending)
Workbench "Approve Twin's Action"        → approval token {jti, work_id, tenant_id, principal_id, capability_hash, exp}
POST Hermes /execute (token)             → re-verify token and policy → runtime adapter (tenant binding) → provider
Hermes → ActionReceipt (HMAC)            → status "submitted" until observed
POST pipeline /v1/spine/work/verify      → chain_state = 'verified' → SIGNAL_QUEUE reconciliation_completed
signals re-evaluate KPI                  → projection cache evicted → Workbench refresh
```

**[target] Failure semantics.**
- If Hermes is unavailable, fail closed. No in-process fallback.
- An ambiguous provider result is reconciled before any retry.
- Retries are idempotent per `jti`.

**[built] Capability proven:** `github.issue.create@1`.

**[target] CSM/TAM capabilities, in order:**
1. `github.issue.create` / `jira.issue.create` (TAM)
2. `crm.task.create` / `crm.account.update` (CSM)
3. `slack.message.post` (internal update)
4. `email.draft.create` (customer update; draft only)

## 9. Agents

| Agent | File | May write | May never write |
|---|---|---|---|
| Triage | `services/iw-agent-runtime/src/agents/triage-agent.ts` (also `services/knowledge/src/triage-bot.ts` — FI-05) | Triage items and results (staging) | Org memory, entities, policy |
| Discovery | `.../agents/discovery-agent.ts` | `discovery_scans` | Bindings, eligibility |
| Schema | `.../agents/schema-agent.ts` | Mapping proposals | Canonical schema directly |
| Adaptive autotuner | `.../agents/adaptive-autotuner-agent.ts` | Tuning proposals | Policy |
| Spine Twin | `services/twin-orchestrator`, `twin-local` | Proposals, agent memory | Anything consequential |
| Governed executor / Govern | `services/govern` | Decisions, plans | Provider state |
| Hermes | `services/hermes` | Execution records, receipts | Spine truth, policy |
| CSM/TAM specialists | `role-twin-pairing.ts` | Proposals | Other departments' context (`isAuthorizedRoleSpecialist`) |

## 10. Security model

| Threat | Control | Status |
|---|---|---|
| Cross-tenant read | Tenant-scoped queries, header assertion | Mitigated (F-V16 closed; phase T) |
| AI self-approval | Human-only approval channel; proposer ≠ approver | **Open (FI-03)** |
| Platform credential used for every tenant | Execution only through Hermes with the tenant binding | **Open (FI-02)** |
| Token replay | Single-use `jti` plus D1 replay cache | Built (S10 *per the 18 Oct report*) |
| Prompt injection via tool content | Content parsed, not executed; proposals gated | Phase J passed |
| Secrets in memory | Triage redaction before persistence | Built (`redactTriageText`) |
| Secrets in configuration | `${VAR}` references; Infisical | Built. `.envrc` is git-tracked: confirm it holds no values |
| Forged provider success | ACK ≠ verified; readback | Built in contracts; partial at runtime |

## 11. Configuration fabric

```
config/capabilities/mcp-global.json   (L1 registry: every known MCP server, with lifecycle state)
  → config/profiles/<role>.json       (required capabilities → derived MCP surface, via scripts/project-profiles.mjs)
  → generated host projections        (.mcp.json, mcp-export/*; never hand-edited)
```

[target] The `customer-success` profile today makes eligible: apollo, gmail, google-calendar, `iw-spine`, pipedrive. It marks hubspot ineligible. For this wedge, add CRM, support-desk and GitHub/Jira eligibility.

## 12. Testing and conformance

**[built]**
- Vitest unit and integration tests.
- MCP parity test.
- `pnpm run test:governed-chain`: 15/15 passed *(per the 21 Oct evidence)*.
- Playwright end-to-end tests.
- Conformance invariants and gates (GATE-01, 04, 08 and 11 repaired).
- `scripts/validate/check-evidence.mjs`.

**[target]**
- GATE-01 also covers `apps/**`.
- An approval-channel negative test (FI-03).
- A memory-enum CHECK test (FI-04).
- A doc-parity test for doc 38 (FI-06).
- A DNS/health check for configured hosts (FI-01).

**Not yet defined:** service-level objectives for context-assembly latency, execution verification time and projection freshness. Set them before production certification.
