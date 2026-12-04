# Account Success Workbench — screen and contract map (Workbench Phase 0)

**Status:** Phase 0 artefact, measured 2026-12-03. Read-only.
**Sources:** `packages/workbenches/src/account-success/{views,manifest,capabilities,kpis,entities,signals}.ts`,
`GET /api/v1/platform/openapi.json` (122 paths), `SpineInnovTech/account-success` @ `0f33c21` (clean, current).

## 1. Inventory

| Measure               | Value                                                                             |
| --------------------- | --------------------------------------------------------------------------------- |
| Views declared        | **30**                                                                            |
| Capabilities declared | **9**                                                                             |
| Domain package files  | 8 (`manifest, capabilities, entities, kpis, signals, views, context, index`)      |
| Standalone repository | `SpineInnovTech/account-success`, Vite, `main` = `origin/main`, **0 dirty files** |
| Served at             | `cs.spineworkspace.com` — **Next build, not this repo's Vite build**              |

## 2. Views

| View id                | Contract | State               |
| ---------------------- | -------- | ------------------- |
| `dashboard`            | —        | see contract matrix |
| `cs-today`             | —        | see contract matrix |
| `csm-accounts-hub`     | —        | see contract matrix |
| `intelligence-center`  | —        | see contract matrix |
| `accounts`             | —        | see contract matrix |
| `account-master`       | —        | see contract matrix |
| `account-health`       | —        | see contract matrix |
| `at-risk`              | —        | see contract matrix |
| `contacts`             | —        | see contract matrix |
| `account-team`         | —        | see contract matrix |
| `people-team`          | —        | see contract matrix |
| `renewals`             | —        | see contract matrix |
| `success-plans`        | —        | see contract matrix |
| `risk-matrix`          | —        | see contract matrix |
| `risk-register`        | —        | see contract matrix |
| `engagement-log`       | —        | see contract matrix |
| `meetings`             | —        | see contract matrix |
| `initiatives`          | —        | see contract matrix |
| `strategic-objectives` | —        | see contract matrix |
| `stakeholder-outcomes` | —        | see contract matrix |
| `business-context`     | —        | see contract matrix |
| `projects`             | —        | see contract matrix |
| `tasks`                | —        | see contract matrix |
| `task-manager`         | —        | see contract matrix |
| `documents`            | —        | see contract matrix |
| `capabilities`         | —        | see contract matrix |
| `platform-health`      | —        | see contract matrix |
| `value-streams`        | —        | see contract matrix |
| `insights`             | —        | see contract matrix |
| `company-growth`       | —        | see contract matrix |

## 3. Capability declarations

| Capability              |
| ----------------------- |
| `crm.activity.create`   |
| `crm.escalation.create` |
| `crm.renewal.update`    |
| `cs.account.review`     |
| `cs.engagement.log`     |
| `cs.escalation.create`  |
| `cs.health.analyze`     |
| `cs.renewal.manage`     |
| `cs.risk.assess`        |

## 4. Contract matrix (against the deployed Gateway spec)

| Contract                             | State       | Why it matters                        |
| ------------------------------------ | ----------- | ------------------------------------- |
| `/api/v1/workbench/actor`            | **present** | identity + tenant for every screen    |
| `/api/v1/cognitive/twin/ask`         | **present** | Twin insights / proposals             |
| `/api/v1/continuity`                 | **present** | continuity and checkpoints            |
| `/api/v1/capabilities/status`        | **absent**  | capability availability per screen    |
| `/api/v1/projections/spineworkspace` | **absent**  | accounts, health, portfolio, renewals |
| `/api/v1/govern/approvals`           | **absent**  | decision queue + approvals            |
| `/api/v1/billing/subscriptions`      | **absent**  | renewal and billing context           |

**Three of seven contract groups exist.** The Workbench can render identity, Twin proposals and continuity today. Every
portfolio, health, renewal and approval screen depends on contracts the Gateway does not serve — which is why the
repository has never been able to run as a real Workbench against the Platform.

## 5. Verdict for Phase 0

- **Repository:** exists, current, clean. No code was moved today because there was nothing uncommitted.
- **Package:** the richest domain package in the estate (8 files, 30 views, 9 capabilities).
- **Blocker:** the same four absent contracts that block Platform Phase 4 (§4). One dependency, not two.
- **Unresolved since 2026-11-24:** `cs.` serves a Next build while the repo is Vite. Until that is reconciled, nothing
  in this repository reaches the host.

## 6. Next executable step

Build the read-only slice that _can_ work: a Workbench screen composing `/workbench/actor`, `/cognitive/twin/ask` and
`/continuity` — identity, one Twin proposal with evidence, and the continuity checkpoint. It proves the binding end to
end on contracts that exist, and it will visibly degrade (not fabricate) where the projection contract is missing.
