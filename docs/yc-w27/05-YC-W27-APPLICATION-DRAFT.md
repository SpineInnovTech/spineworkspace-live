# 05 — YC W27 Application Draft

## Batch facts

- **Batch:** Winter 2027.
- **On-time deadline:** Mon 2 Nov 2026, 8pm PT (= Tue 3 Nov, 09:30 IST).
- **Decisions:** by 11 Dec.
- **Interviews:** by video in Nov–Dec.
- **Programme:** Jan–Mar 2027, in person in San Francisco.
- **Investment:** $500k standard (YC FAQ).

## Eligibility

Checked against YC's site on 21 Oct 2026.

| Question | Answer |
|---|---|
| Solo founder? | Allowed. YC "regularly accept[s] solo founders" but advises a co-founder (FAQ). |
| Pre-revenue / too early? | YC's FAQ says waiting would be "a mistake". Most of each batch is pre-revenue, and about half of funded companies applied more than once. **Apply to W27.** This corrects my earlier suggestion in this session to wait for Spring 2027. |
| Indian company? | You can apply as you are. YC invests in US, Canada, Cayman and Singapore corporations, so Spine InnovTech Private Limited would need a parent in one of those (usually a Delaware C-corp) before funding. Get Indian tax and legal advice early: a flip has tax consequences. |
| In person? | Yes, SF, Jan–Mar 2027. Plan your visa now. |

## Rules for this draft

- `[FILL]` marks something only you know.
- `[VERIFY]` marks a draft from repo evidence: re-check it on the environment you will show.
- No unqualified completion claims (audit 01, FI-08).
- Partners read about 100 applications a day, so be plain and specific.

## The wedge (decided 21 Oct; confirmed after reviewing all of `apps/`)

**Account Success at technical B2B companies, with the technical account (TAM) view built into the same account page.**

- **Target companies:** those selling an API, integration, data or developer platform, where renewals turn on technical health.
- **Users:** CSMs and TAMs (at smaller companies, often one "technical CSM").
- **Buyer:** the Head of CS.
- **Positioning:** don't pitch "a customer-success platform". That is Gainsight's ground. Pitch "one workbench for the account team (CSM + TAM) across CRM, support and engineering".
- **Scope:** the wedge is the account team's recurring work on each account — onboarding, adoption reviews, QBR preparation, escalation follow-up, success-plan updates, renewal and expansion preparation. **Renewal risk is one example job, not the wedge.**

**Why this wedge, and not another domain:**
1. It already has a working proof: one account job — the renewal-risk example — runs end to end: signal → twin proposal → approval → GitHub issue → verification.
2. It is the deepest part of the product.
   - 33 Account Success views (about 15,800 lines) in `apps/web/components/l1/account-success`.
   - 36 bindings into My Work, more than any other domain (bizops 29, marketing 25).
   - The views read Spine projections, signals and proposals; 4 of the domain's files still reference mock data.
3. The views mirror your own *Accounts Intelligence* model, table for table, and continue a year of customer-success prototypes.
4. The product's differentiators matter most here: one context across CRM, support and engineering; approval before customer-facing or engineering actions; results verified at the source.

**TAM is a lens, not a new product.**
- The separate `technical-account-success` L1 domain is a 3-file prototype.
- The technical half already exists:
  - `api-portfolio`, `platform-health`, `capabilities` and `account-360` views (present but not yet bound);
  - escalations, tickets, SLA and incident-queue views (service);
  - bugs, incidents, deployments and architecture views (product-engineering).
- Compose them onto the account page.

**The other domains** (bizops, marketing, finance, sales, engineering, support) become the expansion story. The demo shows Account Success only.

| Field | Value | Status |
|---|---|---|
| Buyer | Head/VP of Customer Success; users are CSMs and TAMs | `[VERIFY in 5–10 conversations]` |
| Recurring workflow | The account team's recurring jobs on each account: onboarding plan, adoption review, QBR prep, escalation follow-up, success-plan update, renewal/expansion prep. Each needs context from 4–6 tools and produces actions on both sides: CSM (customer update, CRM task, success plan) and TAM (engineering issue, escalation update, platform-health check). Renewal risk is one example | Modelled in your Accounts Intelligence workspace (14 tables, 233 fields) |
| Tools | CRM (Salesforce/HubSpot), support desk (Zendesk/Intercom), GitHub/Jira, Slack, plus ChatGPT/Claude through MCP | Connector code present; webhooks for GitHub, HubSpot, Salesforce, Slack and Stripe |
| Demonstrated outcome | `[FILL]` — **the biggest gap.** Today only one example job (renewal risk) is verified, and only in test harnesses (21 Oct). You need one real CSM/TAM running one of their own account jobs on a real account, with a before/after (e.g. hours to prepare a QBR, or from escalation to engineering issue plus customer update) | Plan in 04 §3 |

---

## Company

**Company name:** SpineWorkspace

**Describe what your company does in 50 characters or less.**
Recommended: `Workbench for CSMs, TAMs and their AI twins` (43 characters)
Alternatives:
- `AI twins for customer success and TAM teams` (43)
- `Shared workbench for people and their AI twins` (46, product-wide)

**Company URL:** https://spineworkspace.com `[VERIFY: site claims match this application]`

**Demo URL:** `[FILL]`. It must resolve: the production app and workbench hosts currently don't (FI-01). An unlisted 2–3 minute video of the journey (script below) is safer than a login.

**What is your company going to make?**

> SpineWorkspace is a workbench for customer success managers and technical account managers, where each person works with an AI twin on the same account record.
>
> It connects to the tools an account team already uses — CRM, support desk, GitHub or Jira, Slack — and to the AI assistants they already pay for, like ChatGPT and Claude, through one MCP server. For each account it keeps one record: health, success plan, stakeholders, open escalations, linked engineering issues, platform health, what was promised to the customer, and past decisions.
>
> The twin works from that record on the account team's recurring jobs — onboarding plans, QBR preparation, escalation follow-up, success-plan updates, renewal preparation. For each job it drafts the next steps on both sides: the customer update or CRM task for the CSM, the engineering issue for the TAM. Nothing is sent or changed until the person approves it. The action then runs in the source tool, and the result is read back and attached to the account.
>
> It's like pull requests for account work: the AI drafts the change, a person approves it, and the system records what actually happened.
>
> `[VERIFY]` Today one of these jobs runs end to end in our test environment: a renewal-risk signal on an account becomes a twin proposal, which is approved, opens a GitHub issue, is verified, and re-scores the account.

**Where do you live now, and where would the company be based after YC?** `[FILL]`

## Founders

**One-minute founder video** (unlisted YouTube; talk to camera; one take; under 60 seconds, roughly 140 words):

> "Hi, I'm Nirmal `[FILL surname]`, the solo founder of SpineWorkspace. `[FILL — your CS/TAM background in one line, only if true]`. Keeping one account healthy meant pulling context from the CRM, support tickets, GitHub and Slack. I ended up maintaining a 14-table, 233-field workspace just to see a single account clearly. AI assistants help me write faster, but each one starts with no context, and none can be trusted to change anything. SpineWorkspace gives a CSM or TAM an AI twin that works from the same account record and drafts the follow-ups for each account job across those tools. Nothing runs until you approve it. `[VERIFY]` One account job already runs end to end, from a signal to an approved, verified GitHub issue. Now I want ten account teams using it every week."

**Who writes code? Was any of it done by a non-founder?**

> I write it. I build with AI coding agents (Cursor, Devin, Kiro, Claude, v0, Lovable), and they show up as co-authors in git. No non-founder has written product code. `[VERIFY: no contractors; the 173 commits from connect@integratewise.co are yours]`

Facts you can use:
- 3,639 commits in the main repo since 12 Feb 2026.
- 44 backend services and 622 test files.
- Customer-success prototypes going back to Oct 2025 (`account-success-hq`, `csm-cockpit`).

**How long have the founders known one another?** Solo. `[FILL: whether you are looking for a co-founder; YC runs Co-Founder Matching]`

**Something impressive each founder has built or achieved.** `[FILL]`
Paul Graham calls this the most important question. Don't use SpineWorkspace itself. Pick the hardest thing you have done and quantify it: accounts or ARR you owned, an escalation you turned around, a system you built at work.

**A time you hacked a non-computer system.** `[FILL]`

## Progress

**How far along are you?**

> We're in a controlled beta, and we are our own first customer. `[VERIFY each line on the environment you'll show]`
>
> Working today:
> - Sign-in and tenant isolation, certified in a 16-phase run. Fifteen phases passed; the remaining one, real-provider execution, is our current milestone.
> - An MCP server with 29 tools that ChatGPT and Claude connect to over OAuth (test environment).
> - One account job end to end in test harnesses: a renewal-risk example, from signal to approved, verified GitHub issue.
>
> Not yet: production hostnames, an external account team using it weekly, revenue.
>
> Next four weeks: `[FILL — e.g. three design-partner account teams each running one of their own account jobs (QBR prep, escalation follow-up, onboarding plan) every week]`

**How long have you been working on this, and how much full-time?** `[FILL]`
Evidence: customer-success prototypes since Oct 2025; the platform repo since Feb 2026, including 1,212 commits in October 2026 alone.

**Active users or customers? How many paying? Who pays the most?** `[FILL honestly]`
If there are no external users, write: "None yet. We use it ourselves `[VERIFY: how often]`. Design partners: `[FILL names/count and status]`." Don't count a pilot that hasn't run the journey.

**Revenue over the last several months.** `[FILL]`. $0 is normal for this stage; say it plainly.

**Same idea as a previous application?** `[FILL]`
If you applied as IntegrateWise, say what changed: you narrowed from "an AI operating system for every department" to account teams, one governed loop works, and the company has a new name.

**Incubators or accelerators.** `[FILL]`

## Idea

**Why this idea? Do you have domain expertise? How do you know people need it?**

> `[FILL in your own words: your CSM/TAM experience]`
>
> `[VERIFY]` The Accounts Intelligence workspace I built — 14 tables, 233 fields covering account master, stakeholders, business context, strategic objectives, API portfolio, platform-health metrics, technical debt, risks, engagement log, success plans and tasks — is the manual version of this product. Its rules are what SpineWorkspace automates: health under 60 is red, 60–79 yellow, 80 and up green; renewals inside 90 days are flagged; success-plan progress under 30% is red. It is built around one customer's MuleSoft API estate, from real TAM work. `[VERIFY: only if true]`
>
> How we know people need it: `[FILL — conversations with N CS/TAM leaders, a quote, what they do today]`

This is the weakest answer right now. Five to ten conversations this week would fix it.

**What's new? What do people use instead?**

> Today the CSM side lives in a CRM or a customer-success platform. The TAM side — escalations, engineering issues, platform health — lives in support and engineering tools. The two get stitched together in spreadsheets, Slack threads and QBR decks, and lately by pasting context into ChatGPT, which starts from nothing each time and can't safely change anything.
>
> What's new:
> 1. One account record, shared by the person and their AI, across the tools and AI assistants the team already uses.
> 2. The twin drafts the follow-ups for both roles from that record.
> 3. Every consequential action is approved, runs in the source tool, and is verified by reading the result back.

**Competitors. What do you understand that they don't?**

> Competitors:
> - Customer-success platforms adding AI: Gainsight, ChurnZero, Totango, Vitally.
> - CRM-native agents: Salesforce Agentforce, HubSpot.
> - General assistants with connectors: ChatGPT, Claude, Microsoft Copilot, Glean.
>
> What we understand:
> 1. Account work is a joint CSM and TAM job — onboarding, QBRs, escalations and renewals all turn on technical facts — and no single tool holds both halves.
> 2. MCP made it easy for AI to call business tools, but not safe for it to act on them. An assistant holding a person's login can satisfy any approval it can reach — we found exactly this in our own system and redesigned approval so it lives outside the AI's channel, bound to the exact action, with the result verified at the source. `[only after FI-03 is fixed]`
> 3. Teams won't switch assistants or customer-success tools, so the shared record and the approval step have to sit across them.

**How will you make money? How much could you make?**

> Per-seat SaaS. Published pricing `[VERIFY it is current]`:
> - Free for individuals.
> - Team: $29 per user per month, plus $15 per month for each connected system of record. Optional add-ons: $10/month per high-frequency sync stream, $49/month for a high-capacity twin.
> - Enterprise: custom.
>
> Example: a 10-person CSM/TAM team connecting CRM, support desk, GitHub and Slack pays 10 × $29 + 4 × $15 = **$350/month**.
>
> Market size: `[FILL a bottom-up estimate (B2B software companies with CS/TAM teams × seats × price), with sources]`

Note: $29 per user is low next to customer-success platforms. Consider pricing per account team, or adding a tier for governed actions.

**How do users find you?** `[FILL]`
The repo has listing configs for ChatGPT, Claude and Perplexity (`config/marketplace/*.json`) `[VERIFY which are live]`. Your CS/TAM network is likely your best first channel.

## Equity

- **Legal entities:** Spine InnovTech Private Limited (India) `[VERIFY]`, plus any others `[FILL]`. YC's accepted jurisdictions are listed under Eligibility.
- **Ownership:** `[FILL]`
- **Investment taken:** `[FILL]`
- **Monthly spend, cash, runway:** `[FILL]`

## Others

**Other ideas you considered.** YC: "often when we fund people it's to do something they list here." Candidates from your own work `[VERIFY you'd do them]`:
1. One configuration and memory desk shared by every AI coding agent. Your spine-desk already syncs one MCP/model registry (69–71 servers) to Kiro, Cursor, opencode, Devin, Codex and Zed.
2. Searchable history across all AI coding-agent sessions (your session-search infrastructure on S3 Vectors and Athena).
3. An approval gateway for MCP: human-bound approvals and verified receipts for any AI host's write tools.

**Something surprising you've discovered** (optional):

> We built SpineWorkspace with six different AI coding agents. Without a shared record of decisions and ownership, they rebuilt the same responsibility in different places: two executors for one action, two triage systems, organizational memory written by five services. That is the failure we're building SpineWorkspace to prevent for account teams — capable agents, no shared context, no single authority.

**What convinced you to apply? How did you hear about YC?** `[FILL]`

---

## Demo video script (2–3 minutes)

**Film [PRODUCT-DEMO-VIDEO.md](./PRODUCT-DEMO-VIDEO.md).** That script is one decision, told in plain language. Account pages stay off camera. The outline below is the earlier account-job version. Do not record it.

Use real data, or label it as on your claim gate: *"Illustrative example with connected account evidence."*

Show **one** account job end to end, then name the others in a sentence (QBR prep, onboarding plan, escalation follow-up). The example below uses an at-risk account because that job is already verified. If a design partner runs a different job, show theirs.

1. **0:00–0:15 — the account.** In My Work: health 58 (red), renewal in 38 days, two open escalations, one stale GitHub issue.
2. **0:15–0:45 — Ask your Twin**, in the Workbench or in Claude through MCP: "Why is this account at risk?" The answer cites the ticket, the issue and the commitment, with sources.
3. **0:45–1:20 — the proposal, in two parts.**
   - TAM: a GitHub issue with reproduction steps and customer impact.
   - CSM: a customer update and a success-plan task.
   - Show that nothing has run yet.
4. **1:20–1:50 — approve in the Workbench**, not from the AI host. Show the receipt, then show the issue inside GitHub itself.
5. **1:50–2:20 — verification.** The result is read back, the account is re-scored, and the work item closes with evidence.
6. **2:20–2:40 — continuity.** In ChatGPT or Claude ask: "What did we commit to this customer?" The answer comes from the same record.

Before recording:
- Fix FI-03, so approval happens only in the Workbench.
- Apply the FI-02 minimum, so the action runs through Hermes and not the web-app fallback.
- Use a host that resolves (FI-01).

## Submission checklist

- [ ] Every `[FILL]` and `[VERIFY]` resolved. No "100%" or "fully verified" anywhere.
- [ ] Demo URL resolves. Videos are *unlisted*, not private. Founder video ≤ 60 seconds.
- [ ] Two people outside the project read it cold and can say in one sentence what it does.
- [ ] Submitted by Sat 31 Oct, not on deadline day.

## Interview preparation (YC interviews last about 10 minutes)

| Likely question | Answer frame |
|---|---|
| What do you do? | The 50-character line, then "pull requests for account work". |
| Who's using it? | The honest number, then the next three design partners with dates. |
| Why CSMs and TAMs, not everyone? | Renewals turn on technical escalations, and the two roles share accounts but not tools. |
| Why won't Gainsight, Salesforce or ChatGPT do this? | Each lives inside its own product. Account work spans four to six tools and two roles, and approval plus verification across tools is a separate layer. |
| Solo founder with 44 services? | AI-agent leverage, a narrow focus on one journey, and your co-founder plan. |
| What's hard? | Trustworthy action across tools: approvals an AI can't satisfy itself, and verification against the source system. |
| How will you get customers? | `[FILL — your CS/TAM network]` |
| What did users teach you? | `[FILL — one real quote]` |
