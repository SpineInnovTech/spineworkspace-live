# End-to-End Product Completeness Audit

**Purpose:** Logical and practical checklist of what must be true for the product to be complete. Cross-references FULL_DATA_FLOW_SPEC, Flow C spec, hard rules, and code.

**Last updated:** March 15, 2026

---

## 1. Flow A — Structured data path

| Item | Status | Notes |
|------|--------|------|
| Connector sync → Loader → Pipeline | ✅ | 8 stages; sectorize → Spine |
| Spine write + record_spine_field_observation | ✅ | spine-v2; schema growth |
| Entity 360 reads Spine | ✅ | fuseSources, BFF buildAccount360View |
| Sync phases (creamy, needed, delta) | doc | Documented; verify cursor/chunking in connectors |

---

## 2. Flow B — Unstructured data path

| Item | Status | Notes |
|------|--------|------|
| Ingest → entity linking → Spine + Knowledge | ✅ | normalize() path; NA5 |
| Knowledge queue path | doc | §2: both paths can feed; verify KNOWLEDGE_QUEUE binding |
| Entity 360 reads Knowledge (Flow B) | ✅ | fuseSources |
| Context–Spine linkage | ✅ | (tenant_id, entity_type, entity_id) |

---

## 3. Flow C — AI chat and Knowledge UI

| Item | Status | Notes |
|------|--------|------|
| Entry sources → D1 (unified ingest) | ✅ | MCP, triage; D1 ai_session_memories |
| Triage Center Bot writes to triage space | ✅ | triage_results; Knowledge /v1/triage/session |
| **Two spaces (triage vs compounding)** | ⚠️ Gap | Spec: Inbox = triage, Search = compounding. Schema/API split not fully implemented. |
| **User approval before compounding** | ❌ Gap | **Critical.** Spec: Memory Consolidator promotes **only** approved items. Code: Memory Consolidator reads IQ_HUB sessions directly; no approval_status check. triage_results has no approval_status column; triage_actions has action_type (assigned, responded, etc.), not approve/discard for promotion. |
| **Inbox Approve/Discard/Defer UI** | ❌ Gap | Flow C doc: Inbox with Approve/Discard/Defer per summary. TriageView exists but no approve/discard actions that gate promotion. |
| D1 → Supabase sync for triage | doc | Flow C: Triage Center Bot writes from D1 into Supabase. Verify path. |
| 7-day value-add check in Triage | doc | Spec: fetch 7-day memory; ignore duplicate. Verify in triage logic. |
| **link_knowledge_ui_to_entity360 consumer** | ❌ Gap | Onboarding stores in depth_matrix_snapshot. **No consumer** (Entity 360, Think, Twin) reads it. When user says "No", Entity 360/Twin would still read Knowledge UI if wired — violates user choice. |
| Twin reads compounding only | doc | Flow C: Twin reads Library (compounding) only. Not yet restricted in implementation. |
| Slack Flow C path | ❌ Gap | No Slack app path for session summaries or emoji approval. |

---

## 4. Entity 360 and Think

| Item | Status | Notes |
|------|--------|------|
| Entity 360 = Spine + Knowledge + Signals | ✅ | Flow A + B only |
| **Entity 360 + Knowledge UI when link=yes** | ❌ Gap | Spec (§5.1): When link_knowledge_ui_to_entity360=yes, Entity 360 and Twin can read Knowledge UI. **No code checks this flag.** |
| Think consumes Entity 360 + Library | ✅ | fuseSources; Library for grounding |
| Think → action_proposals → actions | doc | Bridge: orchestration should persist to actions when requires_approval. Not implemented. |
| Evidence refs (AI sessions by entity) | doc | Think may read AI sessions by entity link for evidence only. |

---

## 5. Govern, HITL, Act

| Item | Status | Notes |
|------|--------|------|
| Govern hard gate | ✅ | No token = no execution |
| HITL queue from actions | ✅ | hitlQueue API; HITLView |
| Approve → ACT_QUEUE → Act | ✅ | handleApproval; approval_token |
| Act dual path (action_id, action_proposal_id) | ✅ | Resolved |
| Approval token validation in Act | ✅ | Resolved |
| Act write-back → pipeline re-ingest | doc | Verify connector write-back path |

---

## 6. Onboarding and Schema Picker

| Item | Status | Notes |
|------|--------|------|
| 4-screen flow | ✅ | Profile, Goals+Workspace, Connectors, Review |
| industry + department → tenant_spine_config | ✅ | Schema Picker; getSpineConfig |
| linkKnowledgeUIToEntity360 | ✅ | Stored in depth_matrix_snapshot |
| Skip Profile defaults | doc | SAAS_TECH, SALES, startup |
| Progressive hydration | doc | Only Profile triggers workspace.initialize |
| Getting Started strip | doc | desired_outcome, workspace_name drive "Getting Started"? Verify in workspace. |

---

## 7. Goals and metrics (Rule 14)

| Item | Status | Notes |
|------|--------|------|
| spine.goal, spine.metric tables | ✅ | Adaptive spine schema |
| Goal framework (goal-schema, goal-context) | ✅ | Frontend; department goals, KPIs |
| **Strategic Hub UI** | ⚠️ Gap | Hard rule: goals, values, tools, ROI must be trackable. Is there a Strategic Hub view that surfaces spine.goal, spine.metric to product owner? |
| **Metrics → Think/Signals** | doc | spine.metric feeds Signals; Think consumes. Verify wiring. |
| **Conversion funnel instrumented** | doc | D1 conversion_events, funnel_sessions exist; workflow analytics.ts writes. Verify frontend calls trackConversion. |

---

## 8. Analytics and measurement (Rule 9)

| Item | Status | Notes |
|------|--------|------|
| D1 analytics tables | ✅ | conversion_events, funnel_sessions, performance_metrics, daily_aggregates |
| workflow analytics.ts | ✅ | INSERT into conversion_events |
| **Frontend → analytics API** | doc | Verify apps/web calls workflow analytics endpoints on key events. |
| **Real analytics (not mocked)** | doc | Hard rule. Check packages/analytics wiring. |
| RUM / performance monitoring | doc | performance_metrics table; verify collection. |

---

## 9. Hard rules compliance

| Rule | Status | Notes |
|------|--------|------|
| 1. Marketing sophistication | doc | SEO, meta tags, structured data; no mocked analytics |
| 2. Mobile-first | doc | 375px → 768px → 1024px; 44px touch targets |
| 3. Conversion obsession | doc | Single pricing; CTA on every page; funnel instrumented |
| 4. Performance | doc | <2s load; LCP, FID, CLS; code splitting |
| 5. Accessibility (WCAG 2.1 AA) | doc | Contrast, keyboard, aria-labels |
| 6. Security | doc | JWT, RBAC, RLS, audit |
| 7. Code quality | doc | No orphans; TypeScript; error boundaries |
| 8. UX | doc | Loading/error/success states |
| 9. Analytics | doc | Real analytics; multi-touch; A/B |
| 10. Communication | doc | Clear errors; consistent API |
| 11. Spine ↔ UI basic-only | doc | No full field map |
| 12. Not migration tool | doc | Schema-bound extraction only |
| 13. Strict schema adherence | doc | Spine-only writes |
| **14. Goals/metrics trackable** | ⚠️ Gap | Strategic Hub; product owner must measure. |

---

## 10. AGENTS.md next-phase priorities

| Priority | Item | Status |
|----------|------|--------|
| 1 | Upgrade fallback domains | doc | First 1–2 real modules per fallback |
| 2 | Flagship Work experience | doc | REVOPS or CUSTOMER_SUCCESS end-to-end |
| 3 | Real flows | doc | CRM path + doc ingest + AI flow |
| 4 | Governance UI | doc | Approval queues, Pending/Approved/Rejected, role/domain |
| 5 | Onboarding drives Work | doc | Who/Why + domain → first Work modules |

---

## 11. Summary — Critical gaps to close

**Implementation resolution plan:** See **`docs/FULL_DATA_FLOW_SPEC.md` §17** for step-by-step actions.

| Priority | Gap | Action | Spec § |
|----------|-----|--------|--------|
| **P0** | **Flow C: Memory Consolidator user-approval gate** | Add approval_status to triage; Consolidator filters by approved only. | §17.2 |
| **P0** | **link_knowledge_ui_to_entity360 consumer** | Add getTenantLinkKnowledgeToEntity360(); gate Entity 360, Think, Twin. | §17.1 |
| **P1** | Flow C two spaces | Inbox vs Search API split; approve/discard in Inbox. | §17.3 |
| **P1** | Think → actions bridge | Orchestration persists proposals with requires_approval to actions. | §17.4 |
| **P1** | Strategic Hub / goals trackable | API + UI for spine.goal, spine.metric. Rule 14. | §17.5 |
| **P2** | §15 Flow B queue path | ✓ Resolved in §15. | — |
| **P2** | Slack Flow C path | Slack app for session summaries + emoji approval. | §17.7 |
| **P2** | Twin Library-only | Twin reads compounding only; respect link flag. | §17.6 |
| **P2** | Analytics wiring | Verify frontend → analytics; RUM collection. | §17.8 |

**Execution order:** §17.9 — (1) link_knowledge_ui, (2) approval gate, (3) two spaces, (4) Think bridge, (5) Strategic Hub, (6) Twin, (7) Slack, (8) Analytics.

---

## 12. References

- **Full data flow:** `docs/FULL_DATA_FLOW_SPEC.md` (includes §17 Implementation resolution plan)
- **Flow C:** `docs/FLOW_C_AI_CHATS_KNOWLEDGE_AND_NO_HALLUCINATION_LIBRARY.md`
- **Onboarding:** `docs/ONBOARDING_FLOW.md`
- **Hard rules:** `.cursor/rules/hard-rules-execution.mdc`
- **Portfolio:** `docs/INTEGRATEWISE_PORTFOLIO.md` §1.5
- **Next phase:** `AGENTS.md` (next-phase priorities)
