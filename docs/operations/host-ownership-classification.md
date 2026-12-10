# Host ownership classification (Goal 12)

Derived from the wrangler configuration on `fix/app-acceptance-gates`, not from an earlier count.

**Measured:** 33 production hosts, 51 test hosts, 84 route entries, 56 distinct hostnames across both environments.

Earlier reports said 28, then 29. Both were narrower scopes: they counted `marketing` + `web` + `platform` only. Including `admin`, `agentic-home`, `spine-fabric` and `docs` gives 33 production hosts. Neither earlier number is used.


**No production hostname is claimed by two Workers** — verified: every prod host maps to exactly one worker name.


## Production hosts by current owner


### `spineworkspace-admin` (apps/admin) — 1 hosts

| Host | Intended owner | Intended responsibility | State |
| --- | --- | --- | --- |
| `admin.spineworkspace.com` | apps/admin | Internal administration | correct owner |

### `spineworkspace-agentic-home` (apps/agentic-home) — 1 hosts

| Host | Intended owner | Intended responsibility | State |
| --- | --- | --- | --- |
| `ai.spineworkspace.com` | apps/agentic-home | AI Workbench / Twin | correct owner |

### `spineworkspace-docs` (apps/docs) — 1 hosts

| Host | Intended owner | Intended responsibility | State |
| --- | --- | --- | --- |
| `docs.spineworkspace.com` | apps/docs | Documentation | correct owner |

### `spineworkspace-fabric` (apps/spine-fabric) — 1 hosts

| Host | Intended owner | Intended responsibility | State |
| --- | --- | --- | --- |
| `fabric.spineworkspace.com` | apps/spine-fabric | Business context visualisation | correct owner |

### `spineworkspace-marketing` (apps/marketing) — 22 hosts

| Host | Intended owner | Intended responsibility | State |
| --- | --- | --- | --- |
| `account-success.spineworkspace.com` | apps/marketing → External Workbench | Domain solution door today; domain Workbench later | transfer pending → `apps/marketing` |
| `businessops.spineworkspace.com` | apps/marketing → External Workbench | Domain solution door today; domain Workbench later | transfer pending → `apps/marketing` |
| `content.spineworkspace.com` | apps/marketing → External Workbench | Domain solution door today; domain Workbench later | transfer pending → `apps/marketing` |
| `executive.spineworkspace.com` | apps/marketing → External Workbench | Domain solution door today; domain Workbench later | transfer pending → `apps/marketing` |
| `finance.spineworkspace.com` | apps/marketing → External Workbench | Domain solution door today; domain Workbench later | transfer pending → `apps/marketing` |
| `founderops.spineworkspace.com` | apps/marketing → External Workbench | Domain solution door today; domain Workbench later | transfer pending → `apps/marketing` |
| `humanresources.spineworkspace.com` | apps/marketing → External Workbench | Domain solution door today; domain Workbench later | transfer pending → `apps/marketing` |
| `legal.spineworkspace.com` | apps/marketing → External Workbench | Domain solution door today; domain Workbench later | transfer pending → `apps/marketing` |
| `marketing.spineworkspace.com` | apps/marketing → External Workbench | Domain solution door today; domain Workbench later | transfer pending → `apps/marketing` |
| `operations.spineworkspace.com` | apps/marketing → External Workbench | Domain solution door today; domain Workbench later | transfer pending → `apps/marketing` |
| `ops.spineworkspace.com` | apps/marketing → External Workbench | Domain solution door today; domain Workbench later | transfer pending → `apps/marketing` |
| `personal.spineworkspace.com` | apps/marketing → External Workbench | Domain solution door today; domain Workbench later | transfer pending → `apps/marketing` |
| `product.spineworkspace.com` | apps/marketing → External Workbench | Domain solution door today; domain Workbench later | transfer pending → `apps/marketing` |
| `productengineering.spineworkspace.com` | apps/marketing → External Workbench | Domain solution door today; domain Workbench later | transfer pending → `apps/marketing` |
| `revops.spineworkspace.com` | apps/marketing → External Workbench | Domain solution door today; domain Workbench later | transfer pending → `apps/marketing` |
| `sales.spineworkspace.com` | apps/marketing → External Workbench | Domain solution door today; domain Workbench later | transfer pending → `apps/marketing` |
| `service.spineworkspace.com` | apps/marketing → External Workbench | Domain solution door today; domain Workbench later | transfer pending → `apps/marketing` |
| `spineworkspace.com` | apps/marketing | Product website | correct owner |
| `success.spineworkspace.com` | apps/marketing → External Workbench | Domain solution door today; domain Workbench later | transfer pending → `apps/marketing` |
| `support.spineworkspace.com` | apps/marketing → External Workbench | Domain solution door today; domain Workbench later | transfer pending → `apps/marketing` |
| `technical-account-success.spineworkspace.com` | apps/marketing → External Workbench | Domain solution door today; domain Workbench later | transfer pending → `apps/marketing` |
| `www.spineworkspace.com` | apps/marketing | Product website | correct owner |

### `spineworkspace-platform` (apps/platform) — 1 hosts

| Host | Intended owner | Intended responsibility | State |
| --- | --- | --- | --- |
| `platform.spineworkspace.com` | apps/platform | Customer Platform Console | correct owner |

### `spineworkspace-web` (apps/web) — 6 hosts

| Host | Intended owner | Intended responsibility | State |
| --- | --- | --- | --- |
| `activation.spineworkspace.com` | apps/platform | Platform Console function | transfer pending → `apps/platform` |
| `app.spineworkspace.com` | External Human Workbench | Human Workbench entry (currently apps/web) | transfer pending → `External` |
| `business-intelligence.spineworkspace.com` | External BI Workbench | BI domain experience (held by apps/web) | transfer pending → `External` |
| `connector.spineworkspace.com` | apps/platform | Platform Console function | transfer pending → `apps/platform` |
| `marketplace.spineworkspace.com` | apps/platform | Platform Console function | transfer pending → `apps/platform` |
| `onboarding.spineworkspace.com` | apps/platform | Platform Console function | transfer pending → `apps/platform` |

## Test hosts

51 test hostnames across 2 Workers. They mirror production plus `.test.` variants and are not a product surface; they exist so a Test deployment can be addressed without touching production DNS.


## Misassignments this exposes

- `apps/marketing` holds **six** hosts that are Platform Console functions once the Console is real: `onboarding`, `activation`, `connector`, `marketplace` are declared by *both* `spineworkspace-marketing` (prod) and `spineworkspace-web` (test) — a cross-environment duplication that will become a prod-level conflict the moment either side moves.
- `business-intelligence.spineworkspace.com` is served by `apps/web`, which is a transitional owner: the BI experience belongs to an external Workbench, per the accepted decision.
- `app.spineworkspace.com` is the Human Workbench entry point served by `apps/web`; its successor is the external Human Workbench repo, not a Platform app.
- Twenty domain doors (`sales`, `finance`, `support`, …) are marketing solution pages today. They are not domain Workbench hosts; when a domain Workbench ships it needs its own hostname, and these must not be reused silently for it.

## Migration prerequisites per host class

| Class | Prerequisite before transfer |
| --- | --- |
| Human Workbench entry (`app.`) | External Workbench buildable against published packages; same-worker route handoff or APP_ROUTES transfer |
| BI (`business-intelligence.`) | BI Workbench successor verified; host added to its wrangler; `apps/web` route removed in the same change |
| Console functions (`onboarding`, `activation`, `connector`, `marketplace`) | `apps/platform` deployed to Test and functionally verified; then route moved in one commit |
| Domain doors | Marketing keeps them until a domain Workbench exists; no silent reuse |

## Verification status

Every row above is a **configuration** fact read from `apps/*/wrangler.jsonc`. None is a live routing check: no DNS lookup, no `curl`, no Cloudflare route readback was performed for this table. Rollback targets for the three Workers that serve these hosts are recorded in `docs/operations/goal-completion-tracker.md`.

