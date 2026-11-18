# MARKETING CANON — FROZEN POSITIONING & GOVERNANCE POLICY

> **Status: FROZEN & CONSTITUTIONALLY PROTECTED**  
> **Authority: Founder Directive (2026-10-22)**  
> **Source: SpineWorkspace Product Website Content Master — Refined, 22 October 2026**
> **Applies to: All automated agents, subagents, language models, tools, and contributors**

The 22 October 2026 Content Master supersedes the earlier “One workbench for people and AI” homepage, the spaced “Spine Workspace” visitor-facing brand, `/product/*` page architecture, and `/story` product route.

## 1. Strict agent policy

No automated agent, subagent, AI tool, or refactoring pipeline may alter, rephrase, shorten, “improve,” or remove canonical marketing positioning, page copy, founder narrative, availability qualifications, or governance boundaries without explicit written instruction from the user/founder.

Visual enhancements, layout fixes, animation, component changes, accessibility work, and performance improvements must preserve the approved meaning and claims. Never add invented pricing, customer logos, testimonials, certifications, provider support, measured outcomes, or product availability.

## 2. Frozen identity and positioning

| Field | Canonical value |
| --- | --- |
| Product | `SpineWorkspace` |
| Company | `Spine InnovTech` |
| Legal entity | `Spine InnovTech Private Limited` |
| Eyebrow | `SPINEWORKSPACE` |
| Headline | `Humans govern the business. AI helps the work.` |
| Canonical one-liner | `SpineWorkspace is the governed workspace where humans and AI share one view of the business, while your existing tools remain the systems of record.` |
| Compact descriptor | `Governed shared context for humans & AI` |
| Core principle | `Source systems stay authoritative. Authority stays with people. Context stays with the work.` |
| Footer statement | `Humans govern the business. AI helps the work.` |

Use **SpineWorkspace** as one word in all visitor-facing product prose, titles, labels, and metadata. Use **Spine InnovTech** for the company.

Explain the shared workspace first, then how people and AI work together within it. Introduce Fabric, Workbench, Twin, Runtime, and Spine Network after that idea is clear.

## 3. Product definition

SpineWorkspace is the workspace where humans and AI share one governed view of the business. Existing CRM, support, finance, contract, and document tools stay the systems of record. Fabric assembles authorized records, evidence, goals, decisions, and outcomes into shared context. People work in role-aware surfaces; the Twin prepares the next step; humans decide and approve; Runtime governs execution. Context and decisions carry forward so the story does not have to be rebuilt on every handoff or tool switch.

The following boundaries are load-bearing:

- **Main working place:** The Workbench is where humans primarily work.
- **Shared context:** Consistent business context does not imply identical visibility.
- **Source authority:** Existing tools retain their authoritative records and permissions.
- **Human authority:** Twin preparation, human decision, authorization, execution, and verification remain distinct stages.
- **Delegation:** AI cannot exceed applicable user, organizational, or source authority.
- **Discovery:** A host exposes only the interfaces and capabilities it authorizes.
- **Continuity:** Compatible external environments participate without bypassing either environment’s controls.
- **Memory:** Personal context, AI working context, and organizational knowledge remain separate scopes.
- **Outcomes:** Requested, approved, attempted, accepted, and verified are different states.

Do not position SpineWorkspace as a single source of truth, universal integration service, unrestricted autonomous agent, or ambient gateway into every host conversation, file, model, or tool.

## 4. Canonical route contract

The product site has exactly 28 visitor routes:

```text
/
/how-it-works
/platform
/platform/fabric
/platform/workbench
/platform/twin
/platform/runtime
/platform/spine-network
/connections
/solutions
/solutions/account-success
/solutions/technical-account-success
/solutions/sales
/solutions/finance
/solutions/operations
/compare
/demo
/pricing
/security
/faq
/why
/insights
/insights/account-review
/insights/technical-escalation
/insights/continuity-handoff
/get-started
/contact
/thank-you
```

`lib/product-paths.ts` owns the route and redirect registry. `lib/route-content.ts` owns route hero and metadata copy. Page bodies under `components/pages/`, plus `components/product-home.tsx`, `app/get-started/page.tsx`, `app/contact/page.tsx`, and `app/thank-you/page.tsx`, implement the approved Content Master.

`/thank-you` stays out of search and the sitemap. Opening its URL alone must not be treated as proof of successful submission. Missing routes must return a real 404.

## 5. Founder story boundary

The short founder experience belongs on `/why`; company depth belongs on `https://spineinnovtech.com/company`.

> In our founder's earlier account work, an $8 million renewal was already red, with no reliable history. Connecting authorized surfaces revealed the real problem. The account was saved. The lasting gap was continuous, governed shared context.

> That experience shaped a simple product direction: keep the business story, the human decision and the outcome together while existing tools retain their records.

The $8 million story is founder experience supplied by the founder. It is not evidence of a SpineWorkspace customer result.

## 6. Commercial and availability boundaries

The default **Get started** action goes to `/get-started` and requests a focused evaluation. Do not silently send it to a signup route, unrelated form, or corporate inquiry page.

The pricing page scopes an evaluation and commercial discussion. It does not establish plans, prices, billing metrics, free access, credit-card requirements, trial duration, cancellation terms, or discounts.

Account Success and Technical Account Success are the initial workflow focus. Sales, Finance, and Operations are evaluation conversations; general availability is not implied.

Provider compatibility, source access, model availability, write operations, approval conditions, outcome verification, hosting, residency, retention, certification, and service-level claims require current release evidence before publication.

## 7. Demonstration and imagery

- Keep `Illustrative example · Fictional account scenario` visible before the `/demo` workflow.
- Label illustrative interfaces and conceptual diagrams visibly.
- Use authentic release screenshots only when they accurately represent shipped behavior and contain no sensitive customer information.
- Use the approved logo and the Ice Blue, Blue, and White design system.
- “Spine” imagery means connected business context and work, never anatomy or a biological spine.
- Do not publish fabricated metrics, default connected states, logo walls, customer outcomes, or performance percentages.

## 8. Forms and confirmation

Query-string preselection remains editable and unsupported values fall back to the ordinary form. Both forms require a monitored destination and durable acceptance result before displaying success. A network or CORS failure must show the honest fallback, not fake success.

Security reports remain distinct from ordinary evaluation handling where the actual process requires it. Initial forms must tell visitors not to send credentials, confidential customer records, or exploit payloads.

## 9. Guardrail architecture

1. `lib/marketing-canon-guard.test.ts` protects the one-word brand, canonical positioning, route count, navigation, footer, redirects, metadata, and `/thank-you` indexing boundary.
2. `package.json` chains tests and typecheck into Cloudflare deployment commands.
3. This file records the governing editorial and claim policy.
4. `docs/marketing/MARKETING-CLAIM-VALIDATION-GATE.md` determines which product behaviors may be stated as currently available.

## 10. Exception protocol

If the user/founder explicitly changes the marketing canon:

1. Use the exact replacement text supplied.
2. Update the relevant source (`lib/marketing-positioning.ts`, `lib/route-content.ts`, page body, navigation, or metadata).
3. Update `lib/marketing-canon-guard.test.ts` and this document in the same change.
4. Run marketing unit tests, typecheck, production build, and applicable browser checks before delivery.
