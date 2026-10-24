> **Current implementation note — founder direction, 24 October 2026:** The later user instructions explicitly authorize concise visual copy, three right-aligned navigation items, actual labelled product captures and thirteen web-owned subdomain solution roots. Those presentation/routing decisions supersede conflicting older examples below. The product meaning and governance boundaries remain authoritative. `ProductFrame`, `components/product-site.css`, `app/globals.css` and `lib/site-structure.ts` are the active public implementation; retired templates are preserved in Git history.

# MARKETING CANON — FROZEN POSITIONING & GOVERNANCE POLICY

> **Status: FROZEN & CONSTITUTIONALLY PROTECTED**  
> **Authority: Founder Directive (2026-10-22)**  
> **Applies to: All automated agents, subagents, language models, tools, and contributors**

---

## 1. Strict Agent Non-Negotiable Policy

**NO AUTOMATED AGENT, SUBAGENT, AI TOOL, OR REFACTORING PIPELINE MAY ALTER, REPHRASE, SHORTEN, "IMPROVE", OR REMOVE ANY PART OF THE CANONICAL MARKETING POSITIONING, HERO BANNERS, OR FOUNDER NARRATIVE WITHOUT EXPLICIT, WRITTEN INSTRUCTION FROM THE USER/FOUNDER.**

If an agent task prompts for visual enhancements, layout fixes, styling updates, or feature additions, the agent **MUST PRESERVE** all canonical marketing text verbatim.

Any change to these assets is considered a catastrophic regression that breaks deployment pipelines.

---

## 2. Frozen Canonical Copy Reference

### 2.1 Core Identity & Apex Positioning
| Field | Canonical Value |
| :--- | :--- |
| **Category** | `"The Governed Business-Context Workspace"` |
| **Headline** | `"Humans govern the business."` |
| **Accent** | `"AI helps the work."` |
| **Lead Paragraph** | `"SpineWorkspace is where humans and AI share one governed view of the business. Your existing tools keep the record. Your Twin prepares the next step. You decide. The story continues."` |
| **Tagline** | `"Source systems stay authoritative. Authority stays with people. Context stays with the work."` |
| **Company Legal Entity**| `"Spine InnovTech Private Limited"` |
| **Product Brand** | `"Spine Workspace"` |

### 2.2 Canonical Founder Story (`/why` & `/story`)
The founder origin narrative explains the genesis of Spine Workspace and must remain intact across both `/why` and `/story`:

1. **Enterprise Reality**:
   > *"When I was a MuleSoft Customer Success Manager at Salesforce, I managed four enterprise accounts. Keeping an account healthy meant tracking goals, deployments, usage, support, and a success plan across disconnected systems. We maintained this in Excel and rebuilt the story every week for leadership."*

2. **The $8M Rescue via Connected Context**:
   > *"One $8 million renewal was already red when it was handed to me. There was no reliable history of what had happened since the product was bought. I connected Slack, email, the MuleSoft connector, and multiple Salesforce connectors (including Org 62 and Accounts) through Gemini and NotebookLM. That connected context showed the real problem: the customer had never started meaningful usage. With that clarity I took the appropriate measures, and the $8 million account was saved."*

3. **The Persistent Gap**:
   > *"The lasting gap was clear. Data could be pulled, but there was still no continuous, shared record of decisions, blockers, and outcomes that stayed with the work. Existing tools remained the systems of record, yet the story of the account did not."*

4. **The Thesis of Spine Workspace**:
   > *"That is why SpineWorkspace exists: so humans and AI can share one governed view of the business, while source systems stay authoritative and people retain the decision. Context and decisions carry forward so the story does not have to be rebuilt."*

5. **Canonical Pull-Quotes**:
   - `/why`: *"An $8 million renewal was red with no history. Connecting the authorized systems showed the real blocker. The account was saved. The gap that remained — no continuous shared record of the work — is what Spine is built to close."*
   - `/why`: *"Humans govern. AI helps. Spine preserves continuity."*

### 2.3 Subpage Hero Cascade (10 Core Routes)
The 10 core routes follow a strict 3-tier cascade (`Eyebrow` → `H1 Title` → `Lead Paragraph` → `CTA Row` → `Hero Visual`):

1. **`/product`**
   - Eyebrow: `Architecture for connected work`
   - Title: `One architecture for connected business work.`
   - Lead: `Fabric holds the context. Workbench shows the work. Twin prepares. Runtime governs the outcome. Your tools keep the record.`
2. **`/product/how-it-works`**
   - Eyebrow: `Product flow`
   - Title: `From scattered records to a reviewed next step.`
   - Lead: `Connect what you are authorized to see. Prepare with your Twin. Review, decide, and keep the outcome.`
3. **`/product/workbench`**
   - Eyebrow: `The human workspace`
   - Title: `The workspace where business context becomes daily work.`
   - Lead: `Role-aware dashboards, Canvas, and live views across accounts, tasks, commitments, and approvals. Move between personal and team perspectives with clear boundaries.`
4. **`/product/fabric`**
   - Eyebrow: `The context that stays with the work`
   - Title: `The context that stays with the work.`
   - Lead: `Relate authorized records, evidence, goals, and decisions without moving the source of truth. Humans and AI retrieve the same story.`
5. **`/product/twin`**
   - Eyebrow: `The AI counterpart`
   - Title: `An AI counterpart grounded in the context of your work.`
   - Lead: `Your Twin investigates, reasons over permitted context, and drafts next steps for human review. It collaborates with you; it never assumes your authority.`
6. **`/product/network-mcp`**
   - Eyebrow: `Governed context for AI hosts`
   - Title: `Bring external AI hosts into governed business context.`
   - Lead: `Connect Claude, ChatGPT, Cursor, and custom agents via Model Context Protocol (MCP) to authorized context and capabilities with strict policy gates.`
7. **`/product/runtime`**
   - Eyebrow: `Governed execution`
   - Title: `Separate proposals, approval, execution, and verification.`
   - Lead: `Every proposed action resolves deterministically to allowed, approval-required, or blocked. Outcomes are observed and reconciled back to your systems of record.`
8. **`/product/platform`**
   - Eyebrow: `The operating control plane`
   - Title: `Give connected work a place to be governed.`
   - Lead: `Fabric holds the context. Workbench shows the work. Twin prepares. Runtime governs the outcome. Your tools keep the record.`
9. **`/solutions`**
   - Eyebrow: `Solutions`
   - Title: `Different roles. Same shared context.`
   - Lead: `Views adapt to the responsibility. Authority and the business story stay governed. Spine Workspace helps each role see the part they own without losing the larger story.`
10. **`/why`**
   - Eyebrow: `The product difference`
   - Title: `Technology should understand the business it serves.`
   - Lead: `SpineWorkspace is the workspace where that understanding is shared — by people and AI — and governed.`

*(Companion narrative route `/story`: Eyebrow: `Origin & Purpose` · Title: `Why Spine Workspace exists.` · Lead: `An $8 million renewal was red with no history. Connecting the authorized systems showed the real blocker. The account was saved. The gap that remained is what Spine is built to close.`)*

---

## 3. Multi-Layer Guardrail Architecture

To ensure these rules cannot be bypassed accidentally or by prompt drifts:

1. **Layer 1: Unit & Integration Guardrail (`lib/marketing-canon-guard.test.ts`)**
   - Executed via Vitest in milliseconds.
   - Asserts exact string matches on constants, rendered home components, orbital banners, founder narratives, pull-quotes, and all 10 core route heroes.
   - Any character alteration causes test failure.

2. **Layer 2: Pre-Deployment Gating (`package.json`)**
   - Both `deploy:cf:prod` and `deploy:cf:test` strictly chain:
     `pnpm test && pnpm typecheck && pnpm build:cf:... && opennextjs-cloudflare deploy ...`
   - Any test regression or type error immediately halts execution with a non-zero exit code, aborting deployment before Cloudflare can be contacted.

3. **Layer 3: Repository Policy (`MARKETING_CANON.md`)**
   - Serves as the constitutional reference document for code reviews, pull requests, and agent instructions.

---

## 4. Exception Protocol

If the human user/founder explicitly instructs a change to the marketing canon:
1. The human user must provide the exact replacement text in their prompt.
2. The agent must update the source files (`lib/marketing-positioning.ts`, `lib/page-content.ts`, `app/why/page.tsx`, etc.).
3. The agent must simultaneously update `lib/marketing-canon-guard.test.ts` and `MARKETING_CANON.md` so the new copy becomes the new protected standard.
4. The agent must verify with `pnpm test` and `pnpm typecheck` before committing.
