# IntegrateWise Marketing Site — Full Content for Pure Interest

> **Purpose:** Single source for all marketing copy. Use this to drive curiosity, clarity, and conversion.  
> **Main marketing page:** Home (`/` or no hash) = **UnifiedLandingPage** in `apps/web`. Subpages use hash routing (`#platform-overview`, `#pricing`, etc.) and GenericPage + PAGE_CONTENT or dedicated pages.

---

## 1. How the main marketing site works

| What | Where | Notes |
|------|--------|--------|
| **Main marketing page (home)** | `apps/web/src/App.tsx` → `currentPage === "home"` → **UnifiedLandingPage** | Single long scroll: hero, how it works, integrations, 4 problems, solution, use cases, industries, CTA. |
| **URL** | `https://integratewise.ai/` or `https://app.integratewise.ai/` (or localhost) with no hash, or `#` | Hash `#app` switches to the app (login/workspace). |
| **Subpages** | Same origin, hash-based: `#platform-overview`, `#pricing`, `#technical`, `#problem`, `#audience`, etc. | Navbar/Footer set `window.location.hash`; App.tsx reads hash and renders GenericPage(pageId) or dedicated page (Technical, Problem, Pricing, Audience). |
| **Navbar** | `apps/web/src/components/landing/Navbar.tsx` | Product, Architecture, Features, How It Works, Pricing + primary CTA (See workspace / Sign in). |
| **Footer** | `apps/web/src/components/landing/Footer.tsx` | Links + legal. |
| **Design tokens** | `apps/web/src/styles/globals.css`, `docs/DESIGN_TOKENS.md` | Sky + Teal; all marketing uses the same tokens. |

**Content ownership:**
- **Home (interest + conversion):** Copy lives in **UnifiedLandingPage.tsx** (inline) and can be driven from this doc.
- **Platform / Solutions / other hash pages:** Copy in **page-content.ts** (`PAGE_CONTENT[pageId]`), rendered by **GenericPage** + **sections.tsx**.

---

## 2. Full content for the main marketing page (pure interest)

Use the blocks below in UnifiedLandingPage. Tone: clear, confident, specific. No jargon without a one-line payoff. Every section should create "I need this" or "I get it."

---

### 2.1 Hero (above the fold)

**Overline (badge):**  
`THE WORLD'S FIRST COGNITIVE OPERATING SYSTEM`

**Headline (two lines):**  
Line 1: `The Stack Knows`  
Line 2: `What You're Trying to Do.`

**Subheadline (one short paragraph):**  
`CRM, billing, docs, and AI live in silos. IntegrateWise unifies them into one Spine — a single source of truth — and one workspace. Intelligence runs in context; every action waits for your approval. Think → Govern → Act → Audit.`

**Primary CTA:**  
`SEE THE WORKSPACE`  
(links to `#app`)

**Secondary CTA:**  
`WATCH 2-MIN DEMO`

**One-liner (for meta description / OG):**  
`One Spine. One workspace. You approve. Nothing runs without you. — The Cognitive Operating System for modern teams.`

---

### 2.2 How it works (three steps)

**Section title:**  
`How the Cognitive OS Works`

**Section subtitle:**  
`One Spine. One workspace. Every action approval-gated and auditable.`

**Step 1 — One Spine:**  
**Title:** `One Spine`  
**Body:** `Connectors and loaders feed CRM, billing, docs, and AI into a single source of truth. No duplicate schemas — everything speaks Spine.`

**Step 2 — Work in context:**  
**Title:** `Work in context`  
**Body:** `Personal and Work views by domain. Dashboards, queues, and Entity 360 read from the Spine. AI reasons across the same data.`

**Step 3 — Govern → Act → Audit:**  
**Title:** `Govern → Act → Audit`  
**Body:** `AI proposes actions with evidence. You approve or reject. Nothing executes without your approval. Every decision is logged.`

---

### 2.3 Integrations ticker

**Label:**  
`CONNECTS TO YOUR EXISTING TOOLS`

**Names (comma or list):**  
Salesforce, HubSpot, Stripe, Slack, Jira  
(Add more as needed: Zendesk, Intercom, Notion, etc.)

---

### 2.4 The four problems (agitate)

**Section title:**  
`The Four Problems Without a Cognitive OS`

**Section subtitle:**  
`Teams don't lack talent — they lack one source of truth. Work is scattered across tools; AI conversations vanish; nothing executes with a clear audit trail.`

**Problem 1 — Evaporating Intelligence**  
**Kicker:** `AI CONVERSATIONS DISAPPEAR`  
**Body:** `You have an incredible brainstorming session with ChatGPT, Claude, or Gemini. You shape an idea, refine strategy, get clarity. Then the tab closes — and the intelligence is gone. Three weeks later, you start over.`  
**Pull quote:** `You're not building on past insights. You're repeating the same discovery loop.`

**Problem 2 — Scattered Truth**  
**Kicker:** `NO SINGLE SOURCE OF TRUTH`  
**Body:** `CRM has accounts. Billing has payments. Support has tickets. Slack has real conversations. Email has commitments. Each tool holds a piece, but no one sees the whole customer.`  
**Pull quote:** `The data exists. But it's fragmented across systems that don't talk. Without a Spine, nothing is unified.`

**Problem 3 — Lost Documents**  
**Kicker:** `INSIGHTS DON'T SURFACE`  
**Body:** `Strategy docs in Notion. Meeting notes in Google Docs. Contracts in Dropbox. Research in PDFs. Each took real effort — but later, no one can find them, and insights don't surface when decisions are made.`  
**Pull quote:** `Knowledge exists, but it's buried in the wrong place at the wrong time.`

**Problem 4 — Constant Plumbing**  
**Kicker:** `YOUR JOB BECAME DUCT-TAPE`  
**Body:** `Copy/paste between apps. Export/import spreadsheets. Update the same truth in three places. Chase "where is that doc?" Rebuild dashboards because numbers don't match.`  
**Pull quote:** `You're not doing your job. You're maintaining a broken system of context.`

**Problems summary line:**  
`One Spine. You approve. Then it runs.`

---

### 2.5 Solution (one Spine, you in control)

**Section title:**  
`One Spine. One Workspace. You in Control.`

**Section body:**  
`IntegrateWise is a Cognitive Operating System: tools, docs, and AI feed one Spine. You work in Personal and Work views by domain. AI reasons; you approve. Think → Govern → Act → Audit.`

**Feature card — Govern gate:**  
**Title:** `Nothing Executes Without Your Approval`  
**Body:** `AI proposes actions with evidence. You review and approve or reject. Every recommendation shows why it was made and what will change. Every decision is logged. Govern is a hard gate — no token, no execution.`

---

### 2.6 Use cases (one Spine, every department)

**Section label:**  
`USE CASES`

**Section title:**  
`One Spine. Every department.`

**Section subtitle:**  
`Same Spine, same approval gate. RevOps, Customer Success, Sales, Marketing, and more — domain-driven Work views and tailored intelligence.`

**Department pills (order):**  
Revenue Operations, Customer Success, Sales, Marketing, Product, Business Operations

**Example department block (Marketing):**  
**Title:** `Marketing`  
**Body:** `Connect marketing effort to revenue impact. See which campaigns drive real pipeline and which accounts are engaged — not just who opened an email.`  
**Stats (example):** 3.8x better ROI visibility · 62% less MQL to SQL drop-off · 24% higher conversion rate  
**Bullets:** Multi-touch attribution across tools · Account-based marketing scoring · Content engagement tracking vs. revenue · Campaign performance by segment and cohort  
**CTA:** `Get started`

---

### 2.7 Industries / roles

**Section title:**  
`One Spine, any industry`

**Section subtitle:**  
`Same Spine, same approval gate. Domain-driven views and KPIs for RevOps, CS, Sales, Marketing, and more — with expansion to Engineering, Finance, and others.`

**Pills:**  
RevOps, Customer Success, Sales, Marketing, Product, Finance, Engineering, Support, Business Ops, IT & Security

---

### 2.8 Social proof (testimonials — for interest)

Use real or placeholder; keep short and outcome-led.

**Testimonial 1:**  
`"We stopped chasing data across six tools. One Spine, one place to approve what the AI suggests. Game-changer."`  
— **Name**, Role, Company

**Testimonial 2:**  
`"Finally, AI that doesn't run away with our data. We see the evidence, we approve, we audit. No black box."`  
— **Name**, Role, Company

**Testimonial 3:**  
`"Our RevOps team cut 12 hours of manual reconciliation per week. The Spine is the single source we never had."`  
— **Name**, Role, Company

---

### 2.9 Proof / stats bar (credibility)

**Title (optional):**  
`Built for real teams`

**Stats (example):**  
- `99.4%` — Entity match rate  
- `1,247+` — Events / minute  
- `<2 min` — Data freshness  
- `12+` — Native connectors  

(Update with real numbers when available.)

---

### 2.10 Final CTA

**Headline:**  
`Others move data. IntegrateWise is the Cognitive OS.`

**Subhead:**  
`One Spine. Think → Govern → Act → Audit. Nothing runs without your approval.`

**Button:**  
`SEE THE WORKSPACE`

---

### 2.11 FAQ (objection handling + interest)

**Q:** How is this different from Zapier or Workato?  
**A:** They move data. We create one source of truth (the Spine) and put AI on top of it — with a hard rule: nothing runs without your approval. Think → Govern → Act → Audit. You stay in control; the stack knows what you're trying to do.

**Q:** Do I need to replace my CRM or tools?  
**A:** No. We connect to what you already use. Connectors feed into one Spine; you work in one workspace and approve every AI-suggested action.

**Q:** How long to see value?  
**A:** Most teams are operational in under two weeks. Connect your tools, complete onboarding, and start seeing a unified view and approval queue from day one.

**Q:** Is every AI action really approval-gated?  
**A:** Yes. Govern is a hard gate: no approval token, no execution. Every recommendation shows evidence; every decision is logged. No silent automation.

**Q:** What if we're not ready for AI?  
**A:** The Spine and one workspace still pay off — one source of truth, one place to work. You can turn on AI recommendations when you're ready and keep full approval control.

---

## 3. Navbar and Footer (interest + clarity)

**Navbar primary CTA:**  
`See workspace` or `Sign in` (depending on auth state)

**Nav items (keep short):**  
Product · Architecture · Features · How it works · Pricing

**Footer:**  
- Product: Platform, Features, Pricing, Changelog  
- Company: About, Blog, Contact, Careers  
- Legal: Privacy, Terms  
- CTA line: `One Spine. You approve.` + button to `#app`

---

## 4. Meta and SEO (pure interest)

**Default meta title:**  
`IntegrateWise — The Cognitive Operating System | One Spine. You Approve.`

**Default meta description:**  
`One Spine. One workspace. Every action approval-gated. CRM, billing, docs, and AI in one place. Think → Govern → Act → Audit. Nothing runs without you.`

**OG image alt:**  
`IntegrateWise workspace: one Spine, one approval gate.`

---

## 5. Applying this content

- **UnifiedLandingPage.tsx:** Copy-paste or adapt sections 2.1–2.10 from above. This doc is the single source for "pure interest" messaging.
- **page-content.ts:** Use section 2.11 (FAQ) and section 2.2 (how it works) for `platform-overview` and other generic pages where relevant.
- **Navbar/Footer:** Use section 3 for labels and CTAs.
- **index.html / SEO:** Use section 4 for title, description, and OG tags.

Update this doc when you A/B test or change positioning; keep the live components in sync so the main marketing site always reflects the latest interest-driven message.
