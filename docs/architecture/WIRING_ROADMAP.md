# Wiring Roadmap

> Execution order for **connector wiring** (correct instances and path), **UI hardening**, **Flow B**, **initial sync**, **department expansion**, and **full wiring**.  
> **Connector path:** [HARDENING_AND_WIRING.md](HARDENING_AND_WIRING.md) §2a. **Phases:** [HARDENING_AND_WIRING.md](HARDENING_AND_WIRING.md) § Phases. **First hardening (business sequence):** [FIRST_HARDENING_SCOPE.md](FIRST_HARDENING_SCOPE.md) — MuleSoft Account Success → IntegrateWise Business Ops → Automotive → SGA Automobiles, Coimbatore.

---

## Priority sequence (execute in this order)

| Order | Item                                       | Action                                                                                                                                                                                                                                                                                                                                                                      |
| ----- | ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **0** | **Workspace robust (prerequisite)**        | Make L1 workspace robust first: two-view model (Personal + Work), nav from tenant config, content routing, shell/layout, BFF/tenant-config wiring. No domain hardening until this is done. See [CONSOLIDATED_HARDENING_PLAN.md](CONSOLIDATED_HARDENING_PLAN.md) Phase 0.                                                                                                    |
| **1** | Phase 1 — Harden workspace (5 deps → more) | **After Phase 0:** Complete Sales, CS, RevOps, Marketing, Finance (5 Partial) end-to-end with real data; nav checklist; one Flow A path verified per department. Then expand to remaining 7 departments (Support, Engineering, Product, Legal, HR, Supply Chain, Service Ops). Align with first-hardening milestones: [FIRST_HARDENING_SCOPE.md](FIRST_HARDENING_SCOPE.md). |
| **2** | Flow B — Knowledge queue                   | Wire context ingestion to Knowledge queue; ensure queue binding and consumer; tenant-scoped.                                                                                                                                                                                                                                                                                |
| **3** | Initial Sync post-onboarding               | After `workspace.initialize(connectedApps)`, trigger initial (creamy) sync for each connected tool.                                                                                                                                                                                                                                                                         |
| **4** | Expand to 12 departments                   | Same rigour as Phase 1 for remaining 7 departments; update DESIGN_SOURCES_INTEGRATION.                                                                                                                                                                                                                                                                                      |
| **5** | Full wiring verification                   | Run HARDENING_AND_WIRING checklist; all steps ✅ WIRED/Hardened.                                                                                                                                                                                                                                                                                                            |

**Started:** Item 3 (Initial Sync) can be implemented immediately; Item 1 is the main body of work for Phase 1.

---

## Connector wiring (done in this pass)

- **Instances:** Catalog / list / OAuth → **Tenants**; Sync → **CONNECTOR** (Loader). Documented in HARDENING_AND_WIRING §2a.
- **Path:** Discovery → Connect (OAuth) → Initial sync (POST sync with `x-tenant-id`, phase creamy) → Loader → PIPELINE_QUEUE → Normalizer → Spine.
- **Frontend:** `connector.catalog()`, `connector.triggerInitialSync(provider)`; tenant from `x-tenant-id` header.

---

## Roadmap items (execute in order)

### 1. Harden the UI — Complete Phase 1 (5 departments) end-to-end with real data flows ⏳ Next

- **Goal:** Five departments (e.g. Sales, CS, RevOps, Marketing, Finance) with real data from Spine: dashboard, lists, readiness, and one full Flow A path (connector → sync → Spine → UI).
- **Touchpoints:** Nav checklist (workspace-config, role-domain `modules.ts`, ContentRouter DOMAIN_CONTENT_MAP); [DESIGN_SOURCES_INTEGRATION.md](DESIGN_SOURCES_INTEGRATION.md); BFF dashboard/projection/readiness (already tenant-scoped); frontend views per department.
- **Done when:** Each of the 5 departments shows real entities from Spine (no mocks), and at least one connector sync path is verified end-to-end for that department.

**Phase 1 sequence (execute in order):**

1. **Sales** — Ensure nav → Sales context; dashboard/projection use BFF with tenant config; one CRM connector (e.g. HubSpot) sync → pipeline → Spine → dashboard shows deals/accounts.
2. **Customer Success** — Same: CS context, AccountSuccessShell or equivalent, dashboard/readiness from Spine; one connector path verified.
3. **RevOps** — RevOps context, pipeline/deals/accounts views from Spine; connector path verified.
4. **Marketing** — Marketing context, campaigns/attribution from Spine; connector path verified.
5. **Finance** — Finance context, approvals/invoices from Spine; connector path verified.
6. **Nav checklist** — For each of the 5: workspace-config, role-domain modules, ContentRouter/DOMAIN_CONTENT_MAP, DESIGN_SOURCES_INTEGRATION status updated.

### 2. Fix Flow B — Knowledge queue wiring for context ingestion

- **Goal:** Unstructured docs (PDF, email, Notion, etc.) ingest → **Knowledge queue** → embeddings + entity linking → Spine (entity links) + Knowledge (chunks). Queue consumer must be wired and tenant-scoped.
- **Current:** Knowledge service has `POST /knowledge/ingest` and queue handler (`queue.queue()`); entity linking and tenant `getTenantAllowedEntityTypes` are applied. **Gap:** Ensure all Flow B entry points (upload, connectors for docs, etc.) enqueue to the same Knowledge ingest queue and that the queue binding and consumer are correct in production.
- **Touchpoints:** Gateway `/api/v1/knowledge/*` → KNOWLEDGE; Knowledge wrangler queue binding (`integratewise-knowledge-ingest` or equivalent); Normalizer sectorize for Flow B writes to Knowledge.
- **Done when:** Document/context ingest from UI or connector reliably lands in Knowledge queue, is processed with tenant scoping, and appears in Entity 360 / Knowledge UI.

### 3. Implement the Initial Sync trigger post-onboarding ✅

- **Goal:** When onboarding completes with selected tools (`connectedApps`), trigger **initial (creamy) sync** for each connected tool so Spine is hydrated before the user enters the workspace.
- **Implemented:** In `apps/web/src/App.tsx`, after `workspace.initialize()` and `workspace.initializeSpine()`, a loop over `finalData.connectedApps` calls `connector.triggerInitialSync(provider)` for each (with `.catch()` per provider so one failure does not block). Sync runs only when API is configured (`getApiBaseUrl()`). OAuth callback still triggers sync for the single provider just connected; post-onboarding triggers sync for all tools the user selected (backend will 404 for any not yet connected).
- **Done when:** Completing onboarding with 1+ tools selected results in initial sync(s) running for those tools and data visible in workspace within a short delay.

### 4. Expand from 5 departments to 12 with the same rigour applied to Sales/CS

- **Goal:** Apply the same end-to-end rigour (real data, nav checklist, Flow A/B, readiness, dashboard) to all **12 departments**: Sales, Marketing, RevOps, Customer Success, Support, Engineering, Product, Finance, Legal, HR, Supply Chain, Service Operations.
- **Touchpoints:** [DESIGN_SOURCES_INTEGRATION.md](DESIGN_SOURCES_INTEGRATION.md) (per-domain status); workspace-config; role-domain `modules.ts`; ContentRouter DOMAIN_CONTENT_MAP; connector catalog and Schema Router (already 12×11); DOMAIN_SPINE_CONFIG and getSpineConfig(industry, domain).
- **Done when:** All 12 departments have at least one real module/view wired with real data and nav checklist updated; DESIGN_SOURCES_INTEGRATION reflects status.

### 5. Full wiring verification

- **Goal:** Confirm every path in [HARDENING_AND_WIRING.md](HARDENING_AND_WIRING.md) is wired and hardened: onboarding → tenant config → connector (catalog, OAuth, sync) → pipeline → Spine; Flow B → Knowledge queue → Spine linking; Flow C → Knowledge UI only; Entity 360 → THINK → GOVERN → HITL → ACT; Schema Router; audit and evidence.
- **Checklist:** Use the end-to-end table in HARDENING_AND_WIRING §1 (steps 1–12); Flow A/B/C table § Flow A, Flow B, Flow C; Gateway route table §2; connector path §2a; [WIRING_CHECK_SUMMARY.md](WIRING_CHECK_SUMMARY.md).
- **Done when:** All steps in the end-to-end table are ✅ WIRED and ✅ Hardened where required; no ⏳ Pending for critical path; Flow B queue and post-onboarding sync (items 2 and 3) are implemented and verified.

---

## Summary

| #   | Item                                               | Status                                                                                                                                                  |
| --- | -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| —   | Connector wiring (instances + path)                | ✅ Documented (HARDENING_AND_WIRING §2a)                                                                                                                |
| 1   | Harden UI — Phase 1 (5 departments) with real data | ⏳ Next                                                                                                                                                 |
| 2   | Fix Flow B — Knowledge queue for context ingestion | ⏳ Pending                                                                                                                                              |
| 3   | Initial Sync trigger post-onboarding               | ✅ Done — `App.tsx`: after `workspace.initialize` + `initializeSpine`, loop `connectedApps` and call `connector.triggerInitialSync(provider)` per tool. |
| 4   | Expand 5 → 12 departments with same rigour         | ⏳ Pending                                                                                                                                              |
| 5   | Full wiring verification                           | ⏳ After 1–4                                                                                                                                            |

**References:** [HARDENING_AND_WIRING.md](HARDENING_AND_WIRING.md), [CONNECTOR_CATALOG_PLAN.md](CONNECTOR_CATALOG_PLAN.md), [DESIGN_SOURCES_INTEGRATION.md](DESIGN_SOURCES_INTEGRATION.md), [SEQUENCE_AND_DATA_FLOW_DIAGRAM.md](SEQUENCE_AND_DATA_FLOW_DIAGRAM.md).
