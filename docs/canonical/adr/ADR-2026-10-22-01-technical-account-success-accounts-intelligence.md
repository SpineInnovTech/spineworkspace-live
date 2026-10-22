# ADR-2026-10-22-01 — Technical Account Success follows the vendor-neutral Accounts Intelligence model

- **Status:** Accepted
- **Date:** 2026-10-22
- **Decision owner:** Founder (directed)
- **Scope:** `apps/web` Technical Account Success (TAS) Workbench projection and the IA shared-shell sidebar heading. No schema, migration, deployment, or generated-artifact change.

## Context

The TAS Workbench previously exposed four views (Dashboard, Accounts,
Integration Health, Escalations) plus a set of donor-catalog-appended,
unbuilt vendor-shaped ids (implementations, technical-reviews, connectors,
memory, …). The founder directed that TAS present the **generic Accounts
Intelligence model** — the same account-hub view structure the Customer
Success / Account Success surface uses — not a MuleSoft-specific Technical
Account view.

The vendor-neutral model already exists in the repo as
`packages/spine-schema/src/account-intelligence.ts` (AccountMaster,
PeopleTeam, BusinessContext, StrategicObjectives, CapabilityAssessment,
ValueStream, APIPortfolio, PlatformHealthMetric, Initiative,
RiskRegisterEntry, StakeholderOutcome, EngagementLog, SuccessPlan,
AccountTask, Generated Insights). The uploaded Accounts Intelligence
reference (a MuleSoft account hub) was used for its **view structure only** —
its sample data (Acme, Mercedes, Gard, named people, numbers) was never
copied.

The IA workbook `Sidebar_IA_v3` routes `technical-account-success →
customer_success` with the note "TAS role/subprojection; verify source", and
its `L1 Existing` sheet already equals the Customer Success view catalogue.

## Decision

1. The TAS projection manifest declares an 18-view contract, in this order:
   Dashboard, Accounts, Account Master, Account Team, Business Context,
   Strategic Objectives, Capability Assessment, Value Streams, API Portfolio,
   Platform Health, Initiatives, Technical Debt & Risk Register, Escalations,
   Stakeholder Outcomes, Engagement Log, Success Plans, Tasks, Insights.
   This list is a contract shared with the marketing site, whose TAS tiles
   list the same names.
2. The 15 Accounts Intelligence views **reuse** the account-success L1 view
   components through the authorized projection path (`useWorkspaceEntities`),
   applied with a Technical Account lens. They are not copied, and they are
   not freshly adapted from the donor pool — the donor-runtime audit records
   them as `preserve`. Dashboard, Accounts, and Tasks remain reviewed TAS
   donor bindings; Escalations keeps its existing TAS component.
3. "Integration health" is renamed to **Platform Health**. The old route id
   `integration-health` is kept as a legacy alias that resolves to the
   Platform Health view, so existing links and bookmarks still work.
4. `Capability Assessment` derives from the generic `CapabilityAssessment`
   entity — never a vendor-specific "MuleSoft capabilities" surface. No
   MuleSoft / Anypoint wording appears on any TAS surface.
5. Views with no account-level data render the existing honest empty state —
   never fabricated or sample data.
6. The IA shared-shell Platform sub-heading is corrected from
   "Capability & AI Infra" to the full "Capability & AI Infrastructure" per
   the IA `Shared Shell` sheet.

## Boundary

- No change to `packages/workbench-config/src/workbook-view-catalog.ts`
  (generated from the workbook; TAS is not in it) and no generated-artifact
  regeneration was run. The one workbench-config edit adds TAS as a
  relocation home for `platform-health` so it stays in the TAS Work menu.
- No schema, migration, connector, auth, or deployment change.
- The fixed sidebar grammar is unchanged — only the Work projection content
  and one Platform sub-heading label.

## Consequences

- The TAS Work menu now lists the 18 Accounts Intelligence views in the
  agreed order; a user on `technical-account-success.spineworkspace.com` sees
  the generic account hub, not a MuleSoft-specific surface.
- The marketing site's TAS tiles and this app's TAS views now share one
  canonical view list.

## Precedence

Founder-directed decision; consistent with
`docs/canonical/00-SPINEWORKSPACE-SPINEINNOVLABS-CANON.md` and the fixed
sidebar doctrine (`docs/canonical/UI-DOCTRINE.md`). Supersedes the earlier
deferred-view disposition for the vendor-shaped TAS ids.
