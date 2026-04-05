# Knowledge UI — Implementation Scope & Feb 21–23 Reference

**Purpose:** Define Knowledge UI scope in integratewise-live and document the **Feb 21–23 implementation** reference (no in-repo changelog for those dates; this doc is the single place for that scope).

---

## 1. What is Knowledge UI?

Knowledge UI is the **data surface** for organizational knowledge from Flow A (Spine), Flow B (Context/documents), and Flow C (AI sessions). It is the L2 component **KnowledgeUI** in the cognitive layer and is the read-only surface that AI (e.g. MCP) can access alongside the No-Hallucination Library.

- **Flow A:** Truth (Spine) — structured entities.
- **Flow B:** Context + documents — linked to Spine.
- **Flow C:** AI chats/sessions → session memory → **Knowledge UI only** (never Spine/Entity 360).

So Knowledge UI = **search, documents, topics, sessions (IQ Hub)**, and any governance/explorer views over that data.

---

## 2. Where Knowledge UI is implemented (integratewise-live)

### 2.1 Frontend (apps/web)

| Component                     | Path                                                                            | Purpose                                                                                                                                                       |
| ----------------------------- | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Knowledge Base (Personal)** | `apps/web/src/components/domains/personal/personal-views.tsx` → `KnowledgeView` | Search, spaces (all, engineering, cs, strategy, sales, templates), article list, “New Article”. Rendered in Personal shell when `activeView === "knowledge"`. |
| **Intelligence overlay tab**  | `apps/web/src/components/intelligence-overlay-new.tsx`                          | **KnowledgeUI** tab labeled “IQ Hub”; BYOM banner + agent cards.                                                                                              |
| **Spine / L2 type**           | `apps/web/src/components/spine/types.ts`                                        | `"KnowledgeUI"` as L2 component id.                                                                                                                           |
| **API client**                | `apps/web/src/lib/api-client.ts`                                                | **knowledge**: `search`, `documents`, `upload`, `sessions` → `/api/v1/knowledge/*`.                                                                           |

### 2.2 Backup / reference (src.bak)

- `apps/web/src.bak/components/views/knowledge-view.tsx` — Knowledge Base Management (UnifiedPageTemplate).
- `apps/web/src.bak/components/views/knowledge-dashboard.tsx`.
- `apps/web/src.bak/components/os/knowledge-panel.tsx` — slide-out panel, `/api/documents`.
- `apps/web/src.bak/components/personal/knowledge/personal-knowledge-view.tsx`.
- `apps/web/src.bak/components/admin/pages/knowledge-governance-page.tsx`.
- `apps/web/src.bak/components/knowledge/*` — SearchPage, InboxPage, TopicsPage, DemoPage, Header, types, api.

### 2.3 Package: knowledge-bank-ui

| Item      | Path                                         | Purpose                                                                                                       |
| --------- | -------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| **App**   | `packages/knowledge-bank-ui/App.tsx`         | Shell with Header; pages: **inbox**, **search**, **topics**, **demo**.                                        |
| **Pages** | `packages/knowledge-bank-ui/components/`     | InboxPage, SearchPage, TopicsPage, DemoPage, Header; icons (Logo, Paperclip, Close, Download, ProviderIcons). |
| **API**   | `packages/knowledge-bank-ui/services/api.ts` | Service layer for knowledge API.                                                                              |
| **Types** | `packages/knowledge-bank-ui/types.ts`        | Shared types.                                                                                                 |

`packages/knowledge-bank-ui` is now the canonical in-repo replacement for the former `integratewise-knowledge-bank` folder. Keep standalone Knowledge Bank UI work here instead of reviving the external copy.

### 2.4 Backend

| Service              | Path                              | Purpose                                                                                                          |
| -------------------- | --------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| **Knowledge Worker** | `services/knowledge/src/index.ts` | Routes: search, documents, upload, sessions, Flow B ingest; embedding, chunking, IQ Hub (ai_conversations).      |
| **Knowledge server** | `services/knowledge/server/`      | Routes: inbox, search, topics, ingest; auth middleware; storage, Firestore (legacy).                             |
| **Workflow view**    | `services/workflow/src/views.ts`  | **buildKnowledgeView**: fetches topics (knowledge), documents (store), sessions (IQ Hub) for the knowledge view. |

### 2.5 Gateway

- `/api/v1/knowledge/*` → KNOWLEDGE Worker (see `docs/API_ROUTES.md`).

---

## 3. Feb 21–23 implementation (reference)

There is **no in-repo changelog or commit range** tagged “Feb 21–23 Knowledge UI”. This section is the **reference scope** for that implementation window so it can be reproduced or audited.

### 3.1 Scope typically included under “Knowledge UI implementation”

- **Search:** Semantic/search over documents and chunks (knowledge service + embedding).
- **Documents:** List/upload documents; link to Spine/context (Flow B).
- **Topics:** Topic extraction and topic-based browse (topics route, topic-sync job).
- **Sessions (IQ Hub):** AI session list and summaries (Flow C); read-only in Knowledge UI.
- **UI:** At least one of: (1) in-app Knowledge Base (e.g. Personal KnowledgeView), (2) Knowledge tab in intelligence overlay (IQ Hub), (3) embeddable or standalone knowledge-bank-ui (Inbox, Search, Topics, Demo).
- **API contract:** `knowledge.search`, `knowledge.documents`, `knowledge.upload`, `knowledge.sessions` in api-client; Gateway → Knowledge Worker.

### 3.2 What to verify for “Feb 21–23” completion

- [ ] **Search** — POST /api/v1/knowledge/search returns results (and is used by at least one UI).
- [ ] **Documents** — GET /api/v1/knowledge/documents and POST upload work; optional: link to Spine/entity.
- [ ] **Sessions** — GET /api/v1/knowledge/sessions returns IQ Hub / AI sessions.
- [ ] **Topics** — Topics API or job (topic-sync) and a topics UI (e.g. TopicsPage in knowledge-bank-ui or personal Knowledge Base).
- [ ] **Personal Knowledge Base** — KnowledgeView in Personal shell with search + spaces (or equivalent).
- [ ] **IQ Hub tab** — Intelligence overlay shows KnowledgeUI/IQ Hub tab with BYOM + agents.
- [ ] **knowledge-bank-ui** — Package builds; Inbox/Search/Topics/Demo usable standalone or embedded.

### 3.3 Old repo (brainstorming) — alignment

Per **docs/RELATED_REPOS_AUDIT_AND_EXCAVATION.md** §3.4 Knowledge-UI:

- **integratewise-brainstroming** had: knowledge-view (UnifiedPageTemplate, playbooks/guides/reference), knowledge-panel (slide-out, /api/documents), personal-knowledge-view, knowledge-dashboard, knowledge-governance-page; backend `services/knowledge`; SQL 010_knowledge_storage, 022_day2_semantic_knowledge.

Live’s implementation above is the **single source of truth**; the Feb 21–23 window can be treated as the period when Knowledge UI (search, documents, topics, sessions, and the listed UIs) was brought to parity or completed in live.

---

## 4. References

- **Architecture:** `docs/architecture/SPINE_AS_FOUNDATION_ARCHITECTURE.md`, `docs/architecture/ARCHITECTURE.md` (Flow C, Knowledge UI).
- **API:** `apps/web/src/lib/api-client.ts` (`knowledge.*`), `services/knowledge`, `docs/API_ROUTES.md`.
- **Audit (brainstorming Knowledge-UI):** `docs/RELATED_REPOS_AUDIT_AND_EXCAVATION.md` §3.4.
- **Single repo:** `docs/SINGLE_REPO_CONSOLIDATION.md` (knowledge-ui in live).
