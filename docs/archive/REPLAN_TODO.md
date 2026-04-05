# Replan TODO — Aligned with Defined Flow

**Purpose:** Single source of truth for what needs to be in the final code, aligned with FULL_DATA_FLOW_SPEC, Flow C, END_TO_END_COMPLETENESS_AUDIT, and consolidated agent docs.

**Last updated:** March 15, 2026 (post-§17 commit)

---

## 1. Flow alignment (FULL_DATA_FLOW_SPEC §17)

### §17 Implementation status (committed)

| Item                                              | Status  | Code path                                                                                                                                                                                |
| ------------------------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **§17.1** link_knowledge_ui_to_entity360 consumer | ✅ Done | `tenant-spine-config.ts` getTenantLinkKnowledgeToEntity360; `views.ts` buildAccount360View; `fusion.ts`, `semantic-lookup.ts`, `engine.ts` includeKnowledgeUI; `cognitive-brain.ts` Twin |
| **§17.2** Flow C approval gate                    | ✅ Done | `058_triage_approval_status.sql`; `PATCH /v1/triage/:id`; Memory Consolidator `fetchApprovedTriageItems`; `POST /v1/triage/session` sets pending                                         |
| **§17.3** Flow C two spaces                       | ✅ Done | `GET /v1/knowledge/inbox`; gateway route; Search queries document_chunks (compounding)                                                                                                   |
| **§17.4** Think → actions bridge                  | ✅ Done | Think queue: processEvent; persist proposals with requires_approval to Supabase actions                                                                                                  |
| **§17.5** Strategic Hub                           | ✅ Done | `GET /api/v1/workspace/goals`; StrategicHubView; strategic-hub module                                                                                                                    |
| **§17.6** Twin Library-only                       | ✅ Done | Twin proactive/memories/act call getLinkKnowledgeUI; link_knowledge_ui in response                                                                                                       |

### §17 Remaining (P2)

| Item                        | Status  | Action                                                |
| --------------------------- | ------- | ----------------------------------------------------- |
| **§17.7** Slack Flow C path | Pending | Slack app for session summaries; emoji → PATCH triage |
| **§17.8** Analytics wiring  | Pending | Verify frontend → analytics; RUM collection           |

---

## 2. What must be in final code (flow checklist)

### Flow A — Structured data

- [x] Connector sync → Loader → Pipeline (8 stages)
- [x] Spine write + record_spine_field_observation
- [x] Entity 360 reads Spine (fuseSources, buildAccount360View)
- [ ] Sync phases (creamy, needed, delta) — document cursor/chunking

### Flow B — Unstructured data

- [x] Ingest → entity linking → Spine + Knowledge
- [ ] Knowledge queue path — verify KNOWLEDGE_QUEUE binding
- [x] Entity 360 reads Knowledge (Flow B)
- [x] Context–Spine linkage

### Flow C — AI chat and Knowledge UI

- [x] Entry sources → D1 (MCP, triage)
- [x] Triage Center Bot writes to triage_results
- [x] Two spaces (Inbox vs Search)
- [x] User approval before compounding (approval_status)
- [ ] Inbox Approve/Discard/Defer UI — wire TriageView to PATCH
- [x] link_knowledge_ui_to_entity360 consumer
- [x] Twin reads compounding only (when link=true)
- [ ] Slack Flow C path

### Entity 360 and Think

- [x] Entity 360 = Spine + Knowledge + Signals (Flow A+B only)
- [x] Entity 360 + Knowledge UI when link=yes (gated)
- [x] Think consumes Entity 360 + Library
- [x] Think → action_proposals → actions (bridge implemented)

### Govern, HITL, Act

- [x] Govern hard gate
- [x] HITL queue from actions
- [x] Approve → ACT_QUEUE → Act
- [x] Act dual path (action_id, action_proposal_id)

### Goals and metrics (Rule 14)

- [x] spine.goal, spine.metric tables
- [x] Strategic Hub API + UI
- [ ] Metrics → Think/Signals — verify wiring
- [ ] Conversion funnel instrumented

---

## 3. Consolidated TODO (from agent tables)

### Immediate (before next deploy)

| #   | Todo                                  | Source | Action                                                      |
| --- | ------------------------------------- | ------ | ----------------------------------------------------------- |
| 1   | Run migration 058                     | §17.2  | Apply 058_triage_approval_status.sql on DATABASE_URL (Neon) |
| 2   | Inbox UI — Approve/Discard/Defer      | §17.3  | Wire TriageView to PATCH /v1/triage/:id                     |
| 3   | Verify spine.goal/spine.metric schema | §17.5  | Ensure Accept-Profile: spine works; tables exist            |

### Next-phase (AGENTS.md order)

| #   | Todo                     | Status  | Action                                              |
| --- | ------------------------ | ------- | --------------------------------------------------- |
| 1   | Upgrade fallback domains | Partial | 1–2 real modules per fallback; nav checklist        |
| 2   | Flagship Work experience | Partial | REVOPS or CUSTOMER_SUCCESS E2E with real data       |
| 3   | Real flows               | Partial | CRM path + doc ingest + AI flow                     |
| 4   | Governance UI            | Partial | Approval queues UI, role/domain routing, audit view |
| 5   | Onboarding drives Work   | Partial | Who/Why + domain → first Work modules               |

### Phase 0 — Workspace robust

| #   | Todo                   | Status  | Action                                 |
| --- | ---------------------- | ------- | -------------------------------------- |
| 0.1 | Two-view model         | Partial | Confirm no third view                  |
| 0.2 | Nav from tenant config | ✅      | —                                      |
| 0.3 | Content routing        | Partial | Audit DOMAIN_CONTENT_MAP; fix 404/stub |
| 0.4 | Shell and layout       | ✅      | —                                      |
| 0.5 | Workspace wiring       | ✅      | —                                      |

### Hardening A–E (see AGENT_WORK_CONSOLIDATED_TABLE)

- A.1 MuleSoft Account Success — Partial
- A.2 IntegrateWise Business Ops — Pending
- B.5–B.10 Five departments — Partial
- C.11–C.18 Seven departments — Stub
- D.19–D.23 Other roadmap — Partial
- E.24 Personal view — Stub

### CI / quality (pre-existing)

| #   | Todo      | Action                                      |
| --- | --------- | ------------------------------------------- |
| 1   | Lint      | Add eslint.config to connectors, types, lib |
| 2   | Typecheck | Fix lib, db, web tsconfig                   |
| 3   | Tests     | Add DB mocks for govern, normalizer, think  |

---

## 4. Doc alignment

| Doc                                   | Role              | Keep in sync with                    |
| ------------------------------------- | ----------------- | ------------------------------------ |
| FULL_DATA_FLOW_SPEC                   | Flow + §17 plan   | Code; END_TO_END_COMPLETENESS_AUDIT  |
| END_TO_END_COMPLETENESS_AUDIT         | Gap checklist     | §17 status; update when items done   |
| AGENT_WORK_CONSOLIDATED_TABLE         | Master todo table | REPLAN_TODO; mark items done         |
| DONE_AND_PENDING_SUMMARY              | Quick reference   | REPLAN_TODO; §17 done                |
| CONSOLIDATED_IMPLEMENTATION_REFERENCE | Cross-doc index   | No code; links only                  |
| CURSOR_AND_ENVIRONMENTS               | Env wiring        | LOCAL_DEVELOPMENT; SECRETS_CHECKLIST |
| DEPLOYMENT_CLOUDFLARE_WORKERS_BUILDS  | Deploy commands   | deploy-all-workers.sh                |

---

## 5. Execution order (recommended)

1. **Run migration 058** on triage DB
2. **Wire Inbox UI** — TriageView Approve/Discard/Defer → PATCH
3. **Verify Strategic Hub** — spine.goal/spine.metric query works
4. **Next-phase 1–5** — per AGENTS.md
5. **Phase 0.3** — Content routing audit
6. **CI/quality** — Lint, typecheck, tests (so --no-verify not needed)

---

## 6. References

- **Flow spec:** `docs/FULL_DATA_FLOW_SPEC.md` §17
- **Flow C:** `docs/FLOW_C_AI_CHATS_KNOWLEDGE_AND_NO_HALLUCINATION_LIBRARY.md`
- **Completeness audit:** `docs/END_TO_END_COMPLETENESS_AUDIT.md`
- **Agent tables:** `docs/AGENT_WORK_CONSOLIDATED_TABLE.md`, `AGENT_WORK_CONSOLIDATED_TODO_TABLE.md`
- **Next phase:** `AGENTS.md`
