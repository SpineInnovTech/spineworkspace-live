# Knowledge / Research Lead Happy Path

> **Fifth hero story:** IntegrateWise as the organization's shared brain. How your org remembers, organizes, and evolves what it knows.

*What a Knowledge/Research lead sees when they care about playbooks, documentation, and institutional memory.*

---

## 1. Setup: "Knowledge & Research" World → Connect Content Sources

### 1.1 Signup and onboarding

Knowledge/Research lead signs up, picks **Knowledge & Research** (or "Ops + Knowledge") in onboarding.

### 1.2 Content sources first (not CRM)

Onboarding emphasizes:

- Google Drive / OneDrive
- Notion / Confluence
- Internal wiki / docs folder

### 1.3 Connector + loader ingest

- Key folders and spaces (product specs, playbooks, contracts, reports)
- Email threads tagged "decisions" or "updates"

Pipeline + normalizer create entities: Documents, Topics, Decisions, Playbooks in spine-v2. Knowledge worker begins chunking and embedding content.

---

## 2. First Workspace: Knowledge Home Instead of Dashboard

### 2.1 Knowledge Home

- **Top search bar:** "Search across documents, decisions, and conversations…"
- **Sections:**
  - "Recently used by your team"
  - "Key playbooks"
  - "Recent decisions" (from L2/govern)

Powered by `knowledge` worker and spine, minimal reliance on business metrics.

---

## 3. Ingest & Normalize: Documents → Chunks → Searchable Knowledge

### 3.1 Behind the scenes

1. Connector sends file metadata and content to `/api/v1/knowledge/upload` or equivalent.
2. Knowledge worker:
   - Splits documents into chunks (chunker config)
   - Stores embeddings in vector storage (D1/KV/R2)
   - Links each chunk to entities in spine (Account, Product, Topic)

### 3.2 Search

Lead searches: **"onboarding playbook for enterprise customers"**

- `GET /api/v1/knowledge/search?q=...`
- Knowledge returns:
  - Pages from Notion/Confluence
  - Internal docs
  - Past L2 recommendations and decisions tagged "onboarding"

**Takeaway:** *Unified knowledge search, not 6 different tools.*

---

## 4. L2 Insights: Content Gaps and Organization

### 4.1 On Knowledge Home

- Hook: `useL2Insights({ viewId: "knowledge-home" })`
- API: `GET /api/v1/l2/insights?domain=KNOWLEDGE&viewId=knowledge-home&userId={user}`

### 4.2 L2 surfaces insights

- "You have 12 different 'onboarding' docs across tools with overlapping content."
- "Recent decisions about pricing are not linked to any documented playbook."

Shown as **"Suggested by IntegrateWise"** cards:

- "Merge onboarding docs into a single canonical playbook."
- "Create a pricing update note linking these 3 decisions."

### 4.3 Dismiss or act

- Dismiss: same `events` → `dismissed:{userId}` path
- Click through to see affected docs

---

## 5. L2 Recommendations: Canonical Playbooks & Gaps

### 5.1 "Playbooks & Gaps" view

- `GET /api/v1/l2/recommendations?domain=KNOWLEDGE&viewId=playbooks&userId={user}&status=pending`

### 5.2 L2 responds

- "Create a unified 'Enterprise Onboarding' playbook from these 5 docs used in the last 60 days."
- "Tag these 3 documents as 'Churn Prevention' to match recent decisions."

### 5.3 Approve

- `POST /api/v1/l2/recommendations/:id/decision` with `{ decision: "approve", reason, actor, viewId: "playbooks" }`
- L2 stores in `recs:{userId}:playbooks` as a decision map

### 5.4 Intelligence/act (or stub)

- Create draft page in Notion/Confluence with links to source docs
- Create "To consolidate" task in workspace

**Takeaway:** *Concrete starting point for organizing knowledge, not just a suggestion.*

---

## 6. Team Discovery: "What Should I Read to Get Up to Speed?"

### 6.1 "Start Here" or "New to X?" view

For regular team members.

### 6.2 UI calls

- `GET /api/v1/knowledge/sessions` or specialized endpoint
- Combines knowledge search, L2 decisions, onboarding docs

### 6.3 They see

- "If you're new to Revenue Ops, read these 3 docs and this decision log."
- "For Customer Success, start with these playbooks and recent recommendations."

**Takeaway:** *Guided reading list generated from what the org actually uses.*

---

## 7. AI Session: "Explain Our Approach, With Sources"

### 7.1 Lead opens AI session

Asks: **"Explain our onboarding approach for enterprise customers, with links to the original docs."**

### 7.2 Intelligence + knowledge

- Searches relevant chunks and decisions
- Assembles answer with citations to specific docs and decisions

### 7.3 UI presents

- Summary in calm, human language
- Side panel with exact source docs and links

**Takeaway:** *No hallucinated strategy—stitched-together internal knowledge.*

---

## 8. Governance & History: How Did Our Playbooks Evolve?

### 8.1 "Playbook History" or "Knowledge Audit" view

- Audit/knowledge endpoints show:
  - When a playbook was created or updated
  - Which decisions and L2 recommendations led to those updates
  - Who approved them

### 8.2 Example timeline for "Enterprise Onboarding"

- "Created from 5 source docs after L2 recommendation X (approved by Knowledge Lead)."
- "Updated after 3 churn incidents in Q1, based on decisions Y and Z."

**Takeaway:** *Knowledge isn't static; it evolves with real decisions and events, and IntegrateWise tracks that evolution.*

---

## L2 View IDs (Knowledge vs Others)

| Domain | View | Purpose |
|--------|------|---------|
| KNOWLEDGE | `knowledge-home` | Content gaps, organization insights |
| KNOWLEDGE | `playbooks` | Canonical playbooks, consolidation recommendations |
| REVOPS | `pending-review`, `decision-log` | RevOps flow |
| CS | `cs-today`, `at-risk`, `cs-decisions` | CS flow |
| PERSONAL | `founder-today`, `projects`, `founder-decisions` | Founder flow |

Same KV patterns: `insights:{userId}:{viewId}`, `recs:{userId}:{viewId}`, `dismissed:{userId}`.

---

## Eight Hero Stories

| Path | Buyer | Promise |
|------|-------|---------|
| **RevOps** | RevOps leader | Pipeline, approvals, decision log |
| **Customer Success** | CS leader | At-risk, playbooks, renewals |
| **Founder** | Solo operator | Personal desk, business memory |
| **IT / Security** | IT Admin | Governance, audit, compliance |
| **Knowledge / Research** | Knowledge lead | Shared brain, playbooks, institutional memory |
| **Frontline IC** | AE / CSM / PM | Smarter Today, one page, no setup |
| **Developer / DevOps** | Engineer | Integration, observability, incident 360 |
| **Finance / Leadership** | CFO/COO | Executive overview, strategy, board prep |

Same backbone: connectors, pipeline, knowledge, L2, decisions, audit — aimed at people who care about playbooks, docs, and what the org knows.

---

## Key Routes (Knowledge)

| Route | Purpose |
|-------|---------|
| `/api/v1/knowledge/search` | Unified search across docs, decisions |
| `/api/v1/knowledge/upload` | Document ingest |
| `/api/v1/knowledge/sessions` | AI sessions, guided reading |
| `/api/v1/l2/insights?viewId=knowledge-home` | Content gap insights |
| `/api/v1/l2/recommendations?viewId=playbooks` | Playbook consolidation recs |

---

## Related Docs

| Doc | Purpose |
|-----|---------|
| [Product Happy Path (RevOps)](./PRODUCT_HAPPY_PATH.md) | Full RevOps flow |
| [Customer Success Happy Path](./HAPPY_PATH_CUSTOMER_SUCCESS.md) | CS world, playbooks |
| [Founder / Operator Happy Path](./HAPPY_PATH_FOUNDER_OPERATOR.md) | Personal desk |
| [IT / Security Happy Path](./HAPPY_PATH_IT_SECURITY.md) | Governance, audit |
| [Frontline IC Happy Path](./HAPPY_PATH_FRONTLINE_IC.md) | Sixth hero story: smarter Today, no setup |
| [Developer / DevOps Happy Path](./HAPPY_PATH_DEVELOPER_DEVOPS.md) | Seventh hero story: integration, observability |
| [Finance / Leadership Happy Path](./HAPPY_PATH_FINANCE_LEADERSHIP.md) | Eighth hero story: executive overview |
| [L2: From Suggestion to Decision](./L2_FROM_SUGGESTION_TO_DECISION.md) | L2 mental model |

---

**Last updated:** March 2026
