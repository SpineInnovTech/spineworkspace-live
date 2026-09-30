# SpineWorkspace Narrative

**Status:** Locked messaging canon — founder approved
**Date:** 28 September 2026
**Authority:** Implements `adr/ADR-2026-09-28-01` (identity
consolidation) and supplies the external wording consumed by
`adr/ADR-2026-09-28-02` (first-release vertical) and all downstream
marketing, investor, developer and hiring surfaces.

This document freezes the external narrative. The architectural
boundaries live in `02-BUSINESS-CONTEXT-SPINE-6.1.md`; the identity
decision lives in ADR-2026-09-28-01. This note is wording only.

---

## 1. Identity

- **SpineWorkspace** — the company, the product, and the platform.
  Canonical form is compact (`SpineWorkspace`) in all technical
  identifiers, code, domains and scanned user-facing surfaces;
  "Spine Workspace" is the informal prose rendering.
- **SpineWorkspace** — legacy/legal/historical terminology only.
  Survives as IntegrateWise LLP, `@spineworkspace/*` identifiers, tenant
  slugs, URLs and code symbols pending the dedicated mechanical
  migration. It is never a product, platform or AI-system name.

## 2. One-line positioning

> **SpineWorkspace is the workspace around continuously assembled
> business context — a human and their AI Twin working the same
> governed picture of the business.**

## 3. The 60-second onboarding narrative

> SpineWorkspace is where a human and their AI Twin share the same
> picture of the business.
>
> One sign-in, inside the host you already use — and Spine becomes live
> with your Business Context: accounts, goals, open work, evidence. Not
> another dashboard to maintain. The context assembles itself from the
> systems you already have.
>
> Human and Twin look at the same governed surface. Twin proposes; the
> human approves; the action executes through your connected systems —
> then the result is read back, verified, and reconciled. "Task created"
> means the work is actually done.
>
> Nothing is forgotten. **Context you own. Work that continues.**

## 4. Product hierarchy

```text
SpineWorkspace                  the workspace around the work
├── Spine Workbench             the human operating surface
├── Spine Twin                  the context-aware AI counterpart
├── Spine Fabric                governed contextual business memory
│                               and operational continuity
├── Spine Marketplace           MCP/plugin/connector capability surface
└── Spine Runtime               governed connectivity, communication,
                                capability and execution
```

## 5. Approved short descriptions

- **Customers:** SpineWorkspace gives your team and your AI one shared,
  governed picture of the business — context you own, work that
  continues across every tool you already use.
- **Investors:** SpineWorkspace is the work-coordination layer above the
  SaaS stack: it assembles governed business context from the systems a
  company already runs, and lets humans and AI act on it together with
  verified outcomes — not another app, the workspace around the apps.
- **Developers:** One Auth into any host, governed Business Context
  through Spine MCP, proposals instead of raw execution, and a
  reconcile-before-truth loop. The host keeps its tools; Spine keeps
  continuity.
- **Hiring:** We are building the environment where humans and AI share
  one governed business context and real work gets done — the missing
  layer between every SaaS tool and the teams using them.

## 6. Prohibited formulations

The following must never appear in new prose (R18 enforces the
user-facing subset; this list is the normative definition):

- "SpineWorkspace platform", "SpineWorkspace product", "SpineWorkspace AI",
  "SpineWorkspace OS", "the SpineWorkspace platform"
- "SpineWorkspace powers Spine Workspace", "SpineWorkspace enables…",
  "SpineWorkspace provides…", "SpineWorkspace delivers…"
- "SpineWorkspace is the platform"
- Any framing that presents SpineWorkspace as the active product or
  company brand rather than the legal/legacy entity
- A second accepted product spelling of SpineWorkspace

Permitted: `IntegrateWise LLP`, `@spineworkspace/*` package names,
tenant slugs, repository/service/deployment identifiers, URLs, and
historical references clearly marked as lineage.

## 7. Claims discipline

- SpineWorkspace is a target experience and operating contract — public
  wording must not assert capability that is not live.
- The first-release claim is vendor-neutral: *"the first release accepts
  any authorized CRM-class and support-class source whose adapter emits
  account-linked records through the governed loader pipeline."*
- Until the adapter fetch-to-ingest certification is complete, qualify
  with: *"the connector and normalization contracts are vendor-neutral;
  runtime fetch-to-ingest operation is being certified with one CRM
  adapter and one support adapter before the capability is generalized
  across the registered catalog."* (ADR-2026-09-28-02 §claims)
