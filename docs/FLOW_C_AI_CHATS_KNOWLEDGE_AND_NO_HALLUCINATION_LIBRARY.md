# Flow C: AI Chats, Knowledge UI, Triage, and No-Hallucination Library

Flow C is how AI chat enters Knowledge UI: triage and user approval decide what becomes long-term memory, which becomes the No-Hallucination Library (compounding space) that AI reads. **AI never writes directly to Knowledge UI.** Only **AI Twin**, **external AI connectors** (e.g. ChatGPT, Claude, Perplexity), and **our MCP** may read the Library; no other L2 or backend components do.

**Truth boundary:** Flow C **never** writes to Spine and **does not** feed Entity 360. Entity 360 = Flow A + B only. Flow C lives in **D1** (ingest + 7-day memory) and **Knowledge UI** (Supabase: triage write space + compounding space).

---

## 1. Entry sources and ingest

Flow C input comes from one of:

- **Custom connector** (tenant-defined AI/chat source)
- **MCP** (Model Context Protocol — tools, session capture)
- **IntegrateWise connector** (product’s own AI chat connector)
- **Slack** (when the flow is Slack-chained)

**Single ingest:** All of these write to **D1** in the **same shape** (unified ingest contract, e.g. knowledge-bank Session type). Nothing writes directly to Supabase. The **Triage Center Bot** is the only consumer that reads from D1 and writes into Knowledge UI.

**Path choice:**

- **Slack-chained** → Use **Slack app** and **Slack bot** to write session summaries to D1; approval via Slack (e.g. emoji).
- **External** → Use **custom connector**, **IntegrateWise connector**, **MCP**, or **API**; Triage is Cloudflare Triage AI (or similar); approval in-app or via that channel.

---

## 2. Two spaces in Knowledge UI

Knowledge UI keeps two spaces; they are not mixed.

| Space | Purpose | Writer | Readers |
|-------|---------|--------|---------|
| **Triage write space** | Incoming summaries; working area for triage and user approval. | Triage Center Bot only. | Triage logic, Consolidator, optional HITL. |
| **Compounding space (Library)** | Curated memory that compounds over time. | Memory Consolidator (cron), by promoting **only user-approved** items from triage. | AI Twin, external AI connectors, our MCP only. |

**Rules:** (1) AI never writes into Knowledge UI. (2) All writes go through the **Triage Center Bot** (Slack Bot or Cloudflare Triage AI). (3) Knowledge base has **no fixed schema**; content is user data.

**D1 vs Knowledge UI:** D1 = ingest buffer + **7-day rolling memory** (used for value-add check). Knowledge UI = Supabase (triage write + compounding). Only the Triage Center Bot writes from D1 into Supabase.

---

## 3. Triage and user approval

### 3.1 Triage behavior

- **Reads** session summaries (from D1, any entry source).
- **Value-add check:** Fetches **latest 7 days memory** (in D1). If the same or equivalent is already there → **ignore**. If new and value-adding → **consider** for addition.
- **User approval:** Nothing is promoted to compounding until the user explicitly approves (§3.2).

### 3.2 User approval before compounding

**Rule:** Promote to compounding **only** when the user has taken an **explicit** action to approve. No auto-promotion.

| Action | Effect |
|--------|--------|
| **Approve** | Item marked for promotion; Memory Consolidator promotes it to compounding. |
| **Discard** | Item is not promoted; never enters compounding. |
| **Defer** (optional) | Item stays in triage until the user Approves or Discards. **UI:** Defer button to be added when triage UI is built; Memory Consolidator ignores deferred (never promotes). |

**Where:** (1) **In-app** — Inbox/approval queue with Approve / Discard / Defer per summary. (2) **Slack** — when Slack-chained, user reacts on the bot’s message (e.g. ✅ approve, ❌ discard); system records the action.

**No timeout promotion.** If the user never acts, the item stays in triage. Optional policy: after a retention period (e.g. 30 days), auto-discard or archive — but **never** auto-promote.

**Audit:** Record who approved or discarded what and when (session_summary_id, user_id, action, timestamp).

**Memory Consolidator:** Promotes **only** items with status **approved**. Discarded or deferred items are never promoted.

---

## 4. No-Hallucination Library (compounding space)

**Static vs dynamic:** (1) **Static** = llm.txt, context.json, .well-known/ai-context.json — meta grounding (what IntegrateWise is). (2) **Compounding space** = dynamic knowledge base (user/team/company memory). Both support no-hallucination; this section is about the compounding space.

- Compounding space holds **approved** memory only. It may reference tools/context but reflects what the user has explicitly approved.
- **Exposure:** Atlassian-style connector and/or MCP/API. **ChatGPT, Claude, Perplexity, etc.** connect via the connector; other clients via MCP or API. All read **compounding space only** (not the triage working area).
- Loop: more approved sessions → richer memory → better context for AI → more sessions and approvals. Over time this is the user’s or company’s knowledge bucket.

---

## 5. Who has access to the Library

- **AI Twin** — reads the Library (compounding space) only; insights and suggestions are based on this.
- **External AI connectors** (e.g. ChatGPT, Claude, Perplexity) — read compounding space via connector.
- **Our MCP** — read compounding space so MCP clients can use the knowledge base.
- **No other** L2 or backend components have read access.

**User config (§5.1):** During onboarding, the user answers: *"Allow Entity 360 and Twin agent to read your curated Knowledge for truth and context?"* — **Yes** or **No**. Stored as `depth_matrix_snapshot.link_knowledge_ui_to_entity360`. When **Yes**, Entity 360 and Twin can read Knowledge UI (compounding space) for truth + context. When **No**, they see only Spine + Flow B Knowledge; Knowledge UI stays separate. See [ONBOARDING_FLOW.md](ONBOARDING_FLOW.md).

---

## 6. End-to-end flow (summary)

1. Input from custom / MCP / IntegrateWise / Slack → all write to **D1** (same shape).
2. **Triage Center Bot** reads from D1; runs value-add check (7-day memory); user Approves / Discards / Defers.
3. Triage writes only to **triage write space**. **Memory Consolidator** (cron) promotes **only approved** items to **compounding space**.
4. **Compounding space** is exposed via connector and/or MCP/API. AI Twin and external AIs read it; knowledge compounds.
5. Flow C never writes to Spine or Entity 360.

---

## 7. Implementation status

**Wired today**

| Item | Where |
|------|--------|
| MCP session capture | `services/mcp-connector`: save_session_memory, capture_session → D1; calls Knowledge /v1/triage/session. |
| Triage (Cloudflare AI) | `services/knowledge`: POST /v1/triage/session → Supabase triage_results. |
| Consolidation | `services/knowledge/src/memory-consolidator.ts`: cron → consolidated_memories. **No user-approval gate yet.** |
| Triage UI | Gateway → Knowledge /v1/triage/*; frontend TriageView. |
| Think / Twin | `services/think`: session search, twin endpoints. **Not yet restricted to compounding-only.** |
| Slack | Flow A/B webhook only. **No Flow C Slack path** for session summaries or emoji approval. |

**Decisions (fixed)**

| Topic | Decision |
|-------|----------|
| Schema | No fixed schema for knowledge base; content is user data. |
| MCP write | MCP → **D1 only**; then D1 → Supabase (to be wired). |
| Value-add | Triage checks **latest 7 days memory** in D1; ignore duplicate, consider new. |
| User approval | Explicit Approve/Discard/Defer; in-app + Slack; no auto-promotion; audit. |
| AI Twin | Twin reads **Library (compounding) only**; enforce in implementation. |
| Ingest contract | Knowledge-bank Session shape as unified contract for all entry sources. |

**Gaps to implement**

| Gap | Action | Spec reference |
|-----|--------|----------------|
| Two spaces | Implement clear split (triage write vs compounding) in schema/API. Inbox = triage; Search = compounding. | FULL_DATA_FLOW_SPEC §17.3 |
| User approval gate | Add approval_status to triage; Memory Consolidator promotes only approved. | FULL_DATA_FLOW_SPEC §17.2 |
| D1 → Supabase | Wire MCP path: MCP writes D1 only; add sync/write from D1 to Supabase. | — |
| 7-day value-add | Triage: fetch 7-day memory from D1; ignore/consider as above. | — |
| Slack Flow C | Add Slack app path for session summaries and emoji approval; same pipeline. | FULL_DATA_FLOW_SPEC §17.7 |
| Custom/IntegrateWise connector | Add connector(s) for AI chat; same ingest contract. | — |
| Read API (compounding only) | Expose only compounding space to external AIs (Atlassian-style). | — |
| Twin Library-only | Enforce Twin reads only from compounding space; respect link_knowledge_ui_to_entity360. | FULL_DATA_FLOW_SPEC §17.6 |
| link_knowledge_ui_to_entity360 | Entity 360, Think, Twin must read tenant config and gate Knowledge UI access. | FULL_DATA_FLOW_SPEC §17.1 |
| Input-source routing | If Slack-chained → Slack bot; else → custom/IntegrateWise/MCP/API. | — |
| Ingest contract | Adopt knowledge-bank Session type; all connectors use it. | — |

### 7.1 Implementation plan (approval gate and two spaces)

**Schema:** Add `approval_status` to `triage_results` (or `session_summaries`): `'pending' | 'approved' | 'discarded' | 'deferred'`. Add `approved_by`, `approved_at` for audit.

**API:**
- `PATCH /api/v1/knowledge/triage/{id}` — body `{ action: 'approve' | 'discard' | 'defer' }`. Updates approval_status.
- `GET /api/v1/knowledge/inbox` — triage space only (pending/deferred).
- `GET /api/v1/knowledge/search` — compounding space only.

**Memory Consolidator:** Query triage where `approval_status = 'approved'`; promote those to `consolidated_memories`. See FULL_DATA_FLOW_SPEC §17.2.

**Inbox UI:** Approve / Discard / Defer buttons per summary; call PATCH on click.

---

## 8. Knowledge-bank repo (implementation reference)

The **integratewise-knowledge-bank** repo provides a UI and types that map to Flow C.

- **Session type** — id, tenant_id, user_id, provider, started_at, ended_at, summary_md, topics[], etc. Use as **unified ingest contract** for all entry sources.
- **Inbox** — Lists summaries (triage write space). Add approve/discard actions that gate promotion to compounding.
- **Search** — Should query **compounding space only**; wire to API that returns approved sessions/memories only.
- **Topics** — Topic + cadence (e.g. weekly); map to Memory Consolidator topic/cadence config.
- **API** — Replace mock with Knowledge/IQ Hub: Inbox ← triage write space; Search ← compounding only; Topics ← consolidation config.

Adopt Session shape in integratewise-live; add approve/discard in Inbox; enforce two-space split in backend (Inbox = triage, Search = compounding).
