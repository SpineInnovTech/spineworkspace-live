# Onboarding Questions Check

> **Source:** `apps/web/src/components/onboarding/onboarding-flow.tsx`  
> **Backend:** `POST /api/v1/workspace/initialize` → BFF upserts `tenant_spine_config` (see [HARDENING_AND_WIRING.md](HARDENING_AND_WIRING.md)).  
> **Canonical (docs):** L0 Onboarding = **Who / Why / Domain** → `tenant_spine_config` (domains, active_ctx, depth_matrix_snapshot, connected_connectors).  
> **Departments × Industries:** Target 7-step onboarding with progressive hydration; see [DEPARTMENTS_INDUSTRIES_SPINE_MODEL.md](DEPARTMENTS_INDUSTRIES_SPINE_MODEL.md).

---

## Current flow (3 steps)

| Step | Label | Questions | Sent to backend? |
|------|--------|-----------|-------------------|
| **0** | Identity | First name, Last name | ✅ → `userName` |
| | | "What best describes your role?" (8 options) | ✅ → `role` + `activeCtx` |
| | | "How do you work?" (Just me / Part of a team / I manage a team) | ❌ **Not sent** (`workSetup`) |
| **1** | Work Objects | "What's the main thing you manage?" (4 options) | ✅ → `mainEntity` → `orgType` |
| | | "How do you track progress?" (8 metrics, multi-select) | ❌ **Not sent** (`progressMetrics`) |
| **2** | Work Style | "Connect your tools" (12 apps) | ✅ → `connectedApps` |
| | | "How does your day start?" (4 options) | ❌ **Not sent** (`dayStart`) |

**State that exists but is never shown in UI:** `industry` (unused).

---

## What the backend receives and uses

| Payload field | BFF usage |
|---------------|-----------|
| `userName` | Audit log; default "User" if missing |
| `role` | Audit log; default "business-ops" |
| `activeCtx` | **Drives `domains`** via `activeCtxToDomains(activeCtx)`; stored in `tenant_spine_config.active_ctx` and `domains` |
| `connectedApps` | Stored as `tenant_spine_config.connected_connectors` and in `depth_matrix_snapshot` |
| `orgType` | Stored in `tenant_spine_config.org_type` (PRODUCT | SERVICES | HYBRID) |

**Role → activeCtx mapping (frontend):**

- Customer Success → CTX_CS  
- Sales / Rev Ops → CTX_SALES  
- Project Mgmt → CTX_PM  
- Product / Eng → CTX_TECH  
- Support → CTX_SUPPORT  
- Marketing → CTX_MARKETING  
- Founder / Solo, Other → CTX_BIZOPS  

**activeCtx → domains (BFF):** CTX_SALES→SALES, CTX_CS→CSM, CTX_PM→PROJECTS, CTX_TECH→ENGINEERING, CTX_SUPPORT→SUPPORT, CTX_MARKETING→MARKETING, CTX_BIZOPS→['SALES','CSM','FINANCE'].

---

## Gaps and recommendations

| Issue | Recommendation |
|-------|----------------|
| **workSetup** collected but not passed to `onComplete` | Either include in payload (and extend BFF if needed for permissions/visibility) or remove the question. |
| **progressMetrics** collected but not passed | Either pass to backend (e.g. for Depth Matrix / metrics preferences) or remove. |
| **dayStart** collected but not passed | Either pass for "first view" / default landing or remove. |
| **industry** state never rendered | Remove unused state or add an optional "Industry?" question. |
| **Hardcoded fallback name** "Nirmal Price" in `onComplete` | Use a generic fallback (e.g. "User") or leave empty and let BFF use "User". |

---

## Alignment with docs (Who / Why / Domain)

- **Who:** Name (first + last) ✅  
- **Why:** Role + org type (and implicitly work setup) — partially covered; workSetup not persisted.  
- **Domain:** Single primary domain derived from **role** → `activeCtx` → `domains`. Docs sometimes say "domain(s): Sales, CSM, Finance, Eng" as multi-select; current UX is one primary domain from role. To support multiple domains, add an explicit "Which areas do you work in?" (multi-select) and map to `domains` in BFF.

---

## Connector IDs

Onboarding shows: gmail, outlook, slack, teams, calendar, notion, drive, github, hubspot, salesforce, zoom, figma. These are sent as `connected_connectors`. Ensure connector/OAuth and pipeline use the same provider keys (e.g. hubspot, salesforce) where applicable.
