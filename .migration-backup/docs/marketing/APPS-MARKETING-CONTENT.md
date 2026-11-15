# apps/marketing — Spine Workspace product site content

This is the **Spine Workspace product site** on `spineworkspace.com`. It is not the corporate
site. The corporate site (separate "spine marketing" repo, `spineinnovtech.spineworkspace.com`)
covers who we are, what we are, the company introduction, and the full product catalog. This
site speaks for the **product**: what Spine Workspace is, the solutions it gives, and the
defensible moat. Choosing Spine Workspace from the corporate catalog opens this site.

This site has these surfaces:

1. The product home and product pages at the apex `spineworkspace.com` (product, solutions,
   platform, integrations, pricing, contact — see `apps/marketing/lib/page-content.ts` and `page-content-2.ts`).
2. A sign-in and sign-up door on each operating subdomain (`{lens}.spineworkspace.com`).

Same workspace. Same tenant. Same governed business context. The subdomain selects the work
lens. It does not create a separate product.

Doctrine on every surface: Context you own. AI you rent. Approval in between. Humans govern.
AI helps. Spine preserves continuity. The defensible difference (reuse connections, shared
context, user decides, Spine Network MCP continuity) is sourced from
`POSITIONING-DIFFERENTIATION.md`.

Do not promise complete context, unrestricted access, universal connectivity, or an **Account
360 on day one** — Account 360 is an output the Spine assembles over time, never an entry
feature. Do not put a fabricated dashboard on the landing page. Do not ask for connectors
before sign-in. All claims are bound by `MARKETING-CLAIM-VALIDATION-GATE.md`.

Host spelling: `support.spineworkspace.com`, not `suppport`. `ops.spineworkspace.com`, not `Ops`.

---

## Product home — `spineworkspace.com`

Category: The connected workspace for people and AI

Headline: One workbench for people and AI.

Support: Spine Workspace gives your team and AI assistants one shared business context,
scoped to what each is allowed to see. AI prepares the work; people review, decide, and approve.
Supporting line: AI builds the context. Humans keep the authority.

Primary: See the workbench
Secondary: Start a pilot
Confidence: Context you own. AI you rent. Approval in between.

Homepage order:
1. Hero — one shared human–AI Workbench
2. How it works — AI prepares, people review, authorized action executes
3. Governance — human authority, context permissions, memory boundaries
4. Ecosystem — keep your tools, keep your AI, one connected work loop
5. Day-one readiness — My Work first, growing context from permitted sources
6. Proof — clearly labeled illustrative account follow-up, without invented live state
7. Conversion — evaluate Spine on one real workflow

Support sections may follow the proof: Workbench/Twin/Fabric, platform layers, and work lenses.
Near ecosystem claims: Host connections depend on supported integrations and permissions.
Spine Network MCP does not automatically expose a host's private connectors.

No product screenshot presented as live state. No logo wall. No Account 360 on the home page.

Problem line: The work is already in the tools. The context between them keeps disappearing.

Difference line (the moat): The human and the AI work on the same business context. Agents do
the hard work of gathering context from scattered tools and hosts; the user decides what
happens. Useful from day one, with no reengineering.

Proof line: Nothing consequential runs until you accept it.

The product pages (copy in `apps/marketing/lib/page-content.ts`, `page-content-2.ts`, and `solutions-and-resources.ts`): `/product`, `/platform`,
`/solutions` + `/solutions/[hostLabel]`, `/integrations`, `/pricing`, `/contact`.

Lens entry, as text links, not a second homepage:

Account Success · Technical Account Success · Business Operations · Finance · Sales · Marketing · Content · Services · Product & Engineering · Personal · Human Resources · Legal · Support · Founder Operations · Operations

Each link goes to that subdomain’s sign-in.

Footer: Spine Workspace is a product of Spine InnovTech Private Limited. The corporate link
returns to the Spine InnovTech corporate site. Trust link states: historical recall does not
grant authority. No control-plane navigation.

How work comes together, one section, not a catalog:

Sign in through the lens you work in. Land in My Work. Discovery reads supported capabilities the host
exposes and permissions allow. The Twin prepares. A person or policy grants the exact scope. The connected
system acts. The result is verified.

Day 1: a ready-to-work workspace — My Work, Today, tasks, lists, connect sources. No reengineering.
As context grows: signals, risks, relationships.
When evidence is sufficient: account or entity synthesis (e.g. Account 360).

Close: Stop rebuilding context every morning.

---

## Shared subdomain door

Every subdomain uses this frame. Only the lens name, the work line, and the examples change.

Title: Sign in to {Lens} · Spine Workspace

Headline: {Lens}. Same workspace. Your work.

Support: Sign in or create the workspace seat for this work. You will see the context, evidence, and next work this responsibility is allowed to see. You will not see another lens’s private work.

Sign in. Create account. Forgot access.

After auth: land in that lens’s My Work. No connector catalogue. No demo user if auth fails.

Small print: This is a work lens, not a separate product. Access follows membership and responsibility. Any user does not mean every user.

Confidence: Context you own. AI you rent. Approval in between.

---

## account-success.spineworkspace.com

Lens: Account Success

Work line: The renewal, with the issue still attached.

You will see tasks, queues, and approvals for the accounts you cover. Support, billing, and product evidence appear when they are connected. A missing source stays missing.

Example, labeled illustrative: renewal approaching, ticket still open, invoice late. Sources: Support, Billing, Product.

Nothing consequential runs until you accept it.

---

## technical-account-success.spineworkspace.com

Lens: Technical Account Success

Work line: The customer’s technical risk, beside the account it belongs to.

You will see adoption gaps, open defects, and the renewal they touch, when those sources are linked. An unlinked incident stays unlinked.

Example: ingestion warning on an account with a renewal in view. Sources: Product, Issues.

---

## businessops.spineworkspace.com

Lens: Business Operations

Work line: The handoff, the blocked step, and the evidence for both.

You will see queues, owners, and waiting-on state. Cross-team work stays labeled with its source. This lens does not invent a company-wide score.

Example: a handoff waiting on acceptance. Sources: Work, Billing.

---

## finance.spineworkspace.com

Lens: Finance

Work line: What is unpaid, on what terms, without a made-up health score.

You will see invoices, terms, and the work attached to them. Billing evidence stays billing evidence.

Example: an invoice past due. Sources: Billing, Contract.

---

## sales.spineworkspace.com

Lens: Sales

Work line: The commitment that stopped, with the reason still visible.

You will see the deal, the buyer, and the forecast labeled as forecast. A silent champion is a gap, not a score.

Example: an expansion in review. Sources: CRM, Forecast.

---

## marketing.spineworkspace.com

Lens: Marketing

Work line: The campaign, and the accounts it is supposed to reach.

You will see campaigns and the accounts you are allowed to see. Support or sales context appears only when it is connected and permitted.

Example: a campaign touching accounts with open issues. Sources: Campaign, Support.

---

## content.spineworkspace.com

Lens: Content

Work line: The draft, and the account or campaign it serves.

A draft is not a published outcome. You will see content work and the evidence it is linked to. Unlinked work stays unlinked.

Example: a brief waiting on the account story. Sources: Documents, CRM.

---

## service.spineworkspace.com

Lens: Services

Work line: The client commitment, and the delivery evidence beside it.

You will see client work, the next commitment, and the sources that support it. Delivery status is not invented from a template.

Example: a client handoff waiting on acceptance. Sources: Work, Documents.

---

## productengineering.spineworkspace.com

Lens: Product & Engineering

Work line: The request that has not shipped, beside the account that asked.

You will see defects, traces, and customer impact only when they are linked. Impact that is not linked is shown as not linked.

Example: an open defect and a customer request. Sources: Issues, Product.

---

## personal.spineworkspace.com

Lens: Personal

Work line: Your work. Your context. Not the company’s by default.

Personal context stays yours. It becomes shared organizational context only through governance. This door does not open company records you are not a member of.

Example: a personal task with a note that has not been shared. Source: Personal.

---

## humanresources.spineworkspace.com

Lens: Human Resources

Work line: The people work that is in scope, with the evidence that belongs to it.

You will see HR work you are allowed to see. Other lenses’ customer records are not part of this door. Sensitive people data is not illustrated with fake employee metrics.

Example: an approval waiting on a people process. Source: HR.

---

## legal.spineworkspace.com

Lens: Legal

Work line: The review, the terms, and the work that cannot move until they are accepted.

You will see legal review items and the evidence attached to them. A commercial number is not a legal conclusion.

Example: terms in review on an expansion. Sources: Contract, CRM.

---

## support.spineworkspace.com

Lens: Support

Work line: The issue, and the account it puts at risk.

You will see the queue, the ticket, and the account link when it exists. A missing account link stays missing. This door is `support`, not `suppport`.

Example: a priority ticket with a renewal nearby. Sources: Support, CRM.

---

## founderops.spineworkspace.com

Lens: Founder Operations

Work line: What needs a decision today.

You will see cross-team work, open authority, and unresolved conflict that you are allowed to see. Not a fabricated command center. A figure appears only when the evidence is owned.

Example: a renewal, an unpaid invoice, and an open decision. Sources: Account, Billing, Calendar.

---

## ops.spineworkspace.com

Lens: Operations

Work line: The queue, the owner, and the blocked step.

Same workspace as Business Operations, narrower daily queue. Host is `ops.spineworkspace.com`.

Example: blocked work with a named owner. Source: Work.

---

## What this site does not contain

Company "about" and story, the full product catalog/portfolio, the corporate blog, platform
console, and company changelog — those live on the corporate Spine InnovTech site, and the
product site links to them. This product site also never carries: pricing tables with invented
numbers, certification marks it hasn't earned, a fabricated command center, or a full Account
360 presented as the day-one first screen. The product site's own `/pricing` states real entry
terms only; unproven claims wait until the claim is real (`MARKETING-CLAIM-VALIDATION-GATE.md`).
