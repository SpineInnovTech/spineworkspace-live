# L1 Views by external Work subdomain

**Date:** 2026-10-03
**Branch:** `cursor/multi-domain-estate-6413`
**Trace:** SPINE-UI · SPINE-PROJ · SPINE-MEM · SPINE-TWIN
**Sources:** `domain-route-manifest.ts`, `domain-view-runtime-registry.tsx` (`PROJECTION_TO_DOMAIN`), `domain-estate.ts`, `work-region-slots.tsx`

## Work projection ideology (locked)

A Work host (`{domain}.spineworkspace.com`) is **not a thin page list**. It is the
single clean work state for anyone in that Role × Department × Industry slice so
people stop juggling tools and tabs.

Every Work projection composes:

| Slot | Job | Presence |
| --- | --- | --- |
| **Views (L1)** | Domain-sufficient surfaces for the human doing the job | Always |
| **Canvas** | Operational board over Spine entities / relationships | Always (first-class) |
| **Memory** | Org memory (governed) + user memory (personal) + work continuity | Always (first-class) |
| **Agentic workbench** | Skills · Agents · Workflows · Twin OODA | When projection declares bindings / controls |
| **Platform** | Shared control plane from `apps/platform` | Common shell |
| **Common shell** | Fixed sidebar grammar | Every host |

Hostname selects the projection hint. Authority still comes from One Access
(tenant, role, department, entitlements) — never from DNS alone.

**Depth legend:** rich (≥3 L1 views) · thin (1–2) · missing-L1 (DomainViewShell / donor only) · nest (host owns L1 ids that reuse parent surfaces)

**Snapshot:** 21 rich/nest · 0 thin · 1 donor (`brandstore`) of 22 Work projections

---

### `account-success.spineworkspace.com` — Account Success

**Aliases:** `cs.spineworkspace.com`
**L1 key:** `account-success` · **depth:** rich · **count:** 35

- `dashboard`, `cs-today`, `cs-accounts-hub`, `cs-account-detail`, `cs-contacts`, `cs-meetings`, `intelligence-center`, `accounts`, `account-master`, `account-health`, `at-risk`, `contacts`, `account-team`, `people-team`, `renewals`, `success-plans`, `risk-matrix`, `risk-register`, `engagement-log`, `meetings`, `initiatives`, `strategic-objectives`, `stakeholder-outcomes`, `business-context`, `projects`, `tasks`, `task-manager`, `documents`, `capabilities`, `platform-health`, `value-streams`, `insights`, `company-growth`, `strategic-account-success`, `calendar`

### `technical-account-success.spineworkspace.com` — Technical Account Success

**L1 key:** `technical-account-success` · **depth:** rich · **count:** 4

- `dashboard`, `accounts`, `integration-health`, `escalations`

### `sales.spineworkspace.com` — Sales

**L1 key:** `salesops` · **depth:** rich · **count:** 10

- `dashboard`, `pipeline`, `deals`, `contacts`, `activities`, `sequences`, `analytics`, `sales-hub`, `clients`, `client-detail`

### `marketing.spineworkspace.com` — Marketing

**L1 key:** `marketing` · **depth:** rich · **count:** 11

- `dashboard`, `campaigns`, `leads`, `email`, `social`, `blog`, `website`, `forms`, `attribution`, `analytics`, `content`

### `content.spineworkspace.com` — Content

**L1 key:** `content` · **depth:** rich · **count:** 3

- `dashboard`, `articles`, `calendar`

### `finance.spineworkspace.com` — Finance

**L1 key:** `finance` · **depth:** rich · **count:** 8

- `dashboard`, `revenue`, `expenses`, `invoices`, `invoice-approvals`, `reports`, `forecasting`, `budget`

### `revops.spineworkspace.com` — RevOps

**L1 key:** `revops` · **depth:** rich · **count:** 10

- `dashboard`, `pipeline`, `forecast`, `quota`, `cohorts`, `team`, `metrics`, `analytics`, `pending-review`, `decision-log`

### `support.spineworkspace.com` — Support

**Aliases:** `service.spineworkspace.com`
**L1 key:** `service` · **depth:** rich · **count:** 8

- `dashboard`, `tickets`, `customers`, `knowledge`, `csat`, `sla`, `analytics`, `sessions`

### `productengineering.spineworkspace.com` — Product Engineering

**Aliases:** `engineering.spineworkspace.com`
**L1 key:** `product-engineering` · **depth:** rich · **count:** 13

- `dashboard`, `roadmap`, `features`, `bugs`, `sprints`, `tasks`, `releases`, `incidents`, `feedback`, `analytics`, `architecture`, `data-flow`, `projects`

### `operations.spineworkspace.com` — Business Operations

**Aliases:** `businessops.spineworkspace.com`
**L1 key:** `bizops` · **depth:** rich · **count:** 30

- `dashboard`, `bizops-today`, `command-center`, `operations-center`, `strategic-hub`, `strategy-leadership`, `sales-hub`, `founder-ops`, `ceo`, `coo`, `cio-cto`, `business-intelligence`, `human-resources`, `legal-compliance`, `knowledge-management`, `partnerships`, `crm`, `accounts`, `clients`, `tasks`, `calendar`, `documents`, `workflows`, `integrations`, `metrics`, `analytics`, `governance`, `cockpit`, `data-sources`, `iq-hub`

### `ops.spineworkspace.com` — Ops

**L1 key:** `ops` (+ it-admin nest) · **depth:** rich · **count:** 9

- `dashboard`, `systems`, `incidents`, `vulnerabilities`, `certificates`, `licenses`, `admin`, `settings`, `data-flow`

### `humanresources.spineworkspace.com` — Human Resources

**L1 key:** `humanresources` · **depth:** rich (nest) · **count:** 3

- `dashboard` — People Workbench
- `human-resources` — People Ops (bizops nest)
- `people` — Directory (bizops nest)

### `legal.spineworkspace.com` — Legal

**L1 key:** `legal` · **depth:** rich (nest) · **count:** 3

- `dashboard` — Legal Workbench
- `legal-compliance` — Compliance (bizops nest)
- `contracts` — Contracts pipeline

### `personal.spineworkspace.com` — Personal

**L1 key:** `personal` · **depth:** rich · **count:** 17
User memory plane — not Business Context.

- `dashboard`, `home`, `today`, `founder-today`, `founder-projects`, `founder-decisions`, `knowledge`, `bookmarks`, `focus`, `wealth`, `wellness`, `learning`, `relationships`, `whats-new`, `brainstorming`, `profile`, `insights`

### `founder.spineworkspace.com` — Founder

**L1 key:** `founder` → `founderops` · **depth:** rich (nest) · **count:** 5

- `dashboard`, `founder-ops`, `ceo`, `coo`, `strategy-leadership`

### `founderops.spineworkspace.com` — Founder Ops

**L1 key:** `founderops` · **depth:** rich (nest) · **count:** 5

- `dashboard`, `founder-ops`, `ceo`, `coo`, `strategy-leadership`

### `product.spineworkspace.com` — Product

**L1 key:** `product` → `product-engineering` · **depth:** rich (nest) · **count:** 12

- Nests Product Engineering L1 (roadmap through projects)

### `business-intelligence.spineworkspace.com` — Business Intelligence

**L1 key:** `business-intelligence` · **depth:** rich (nest) · **count:** 5

- `dashboard`, `business-intelligence`, `metrics`, `data-sources`, `analytics`

### `campaigns.spineworkspace.com` — Campaigns

**L1 key:** `campaigns` · **depth:** rich (nest) · **count:** 7

- `dashboard`, `campaigns`, `email`, `social`, `forms`, `attribution`, `content`

### `knowledge-management.spineworkspace.com` — Knowledge Management

**L1 key:** `knowledge-management` · **depth:** rich (nest) · **count:** 3

- `dashboard`, `knowledge-management`, `knowledge`

### `book-of-records.spineworkspace.com` — Book of Records

**L1 key:** `book-of-records` · **depth:** rich · **count:** 11

- `dashboard`, `projects`, `entities`, `decisions`, `audit-trail`, `episodes`, `learnings`, `reconciliation`, `lineage`, `snapshots`, `compliance`

### `brandstore.spineworkspace.com` — Brand Store

**L1 key:** — · **depth:** donor-adapters · **count:** 0 L1

IW-owned brand surface; donor adapters under `domain-views/brandstore`. Stays donor until founder reclassifies.

---

## Common shell (every Work host)

| Primary | Children / role |
| --- | --- |
| Home | Workspace landing |
| My Work | Inbox, Tasks, My Queue, Approvals, Notifications, Recent, Favorites |
| Communications | Activity Feed, Email, Calendar, Meetings, Chat, Calls, Documents Shared |
| Personal | Notes, Knowledge Base, Brainstorming, Activity (+ user memory) |
| **Work** | L1 Views + Canvas + Memory + Skills/Agents/Workflows + Twin OODA |
| Platform | Integration Manager … Memory & Continuity … Observability |
| Administration | Orgs, Users, Roles, Permissions, Audit, Billing, … |

Org memory: Platform → Memory & Continuity (+ internal `orgmemory.spineworkspace.com`).
User memory: Personal primary + `personal.*` Work host.

## Gaps vs ideology (remaining)

| Gap | Meaning |
| --- | --- |
| Brandstore | Donor until founder reclassifies |
| Memory slot depth | Continuity previews + Work ids live in slot; full org_memory browser still Platform path |
| Agentic bindings | Mock + tracked `agentic-bindings.json` (26/26 manifests); prod still entitlement-gated |
| Vision gate / DNS | Not run; no prod cutover |
| Founder TARGET vs alias | Taxonomy lock still open |

## Boundary

Nest reuses parent L1 components — not net-new department schemas. No DNS deploy.
Projection-registry view paths may exceed L1 route-manifest ids; L1 is the rich
human surface; registry is the authorize/compose contract.
