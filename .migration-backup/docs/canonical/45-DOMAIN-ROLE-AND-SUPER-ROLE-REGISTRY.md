# 45 — Domain, Role and Super-Role Registry

**Class:** Downstream implementation specification. §2–§4 are ACTIVE (they register what canon and code
already define). §5 (super-roles) and the role-profile catalog in §3.3 are **PROPOSED** — decisions
**D-01** and **D-04** in [`DECISION-AND-SUPERSESSION-REGISTER.md`](DECISION-AND-SUPERSESSION-REGISTER.md).
**Date:** 2026-11-15 · **Describes commit:** `106d59ad` (`dev`)
**Mechanics owner:** [`42-ROLE-AND-CROSS-DOMAIN-PROJECTION.md`](42-ROLE-AND-CROSS-DOMAIN-PROJECTION.md)
(ADR-2026-11-13-05). This document registers _which_ domains, roles and super-roles exist; `42-` defines
_how_ they compose.
**Machine sources:** `packages/workbench-config/src/domain-shell-ia.ts`, `roles.ts`,
`domain-workbenches.ts`, `projection-composition.ts`; generated view inventory in
[`registry/workbench-master-registry.generated.md`](registry/workbench-master-registry.generated.md).

---

## 1. Rules

1. A **business domain** is an organizational area (the founder's 13). A **domain shell** is the
   implementation identity in `CANONICAL_DOMAIN_SHELL_IDS` (also 13). They are different layers and map
   many-to-many (§2). Neither implies separate data, Account ids, Work ids, memory, connections or truth
   (ADR-2026-11-13-05 rule 7).
2. A **role** is a responsibility lens: visibility, responsibility, capability, governance
   (`RoleProjectionContract`). A role contract is a ceiling; the authority boundary (One Access) decides.
3. A **super-role** is a governed composition of role contracts across domains (§5). It never grants
   access by itself.
4. Platform administrative privilege never implies access to confidential business records (Base /
   Platform Owner profile: "Platform administration, not customer content" — `docs/canon/ACCESS_AND_PROFILES.md`).
5. Account Success and Technical Account Success are the first-priority specialized workflows. They use
   the same shell, composition and authority path as every other domain.

## 2. Business domains → domain shells

|   # | Business domain               | Shell id(s)                                      | Shell label (code)                         | My Work / Team / Org / Canvases | Domain anchors (code)                                                                                                                          | Notes                                                                                                           |
| --: | ----------------------------- | ------------------------------------------------ | ------------------------------------------ | ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
|   1 | Executive & Strategy          | `founderops`                                     | Founder & Business Ops                     | 24 / 5 / 5 / 5                  | per shell                                                                                                                                      | Enterprise-leadership home                                                                                      |
|   2 | Sales & Pipeline              | `sales`                                          | Sales                                      | 24 / 5 / 4 / 5                  | Opportunity, Deal, Account, Contact                                                                                                            |                                                                                                                 |
|   3 | Revenue Operations            | `revops`                                         | RevOps                                     | 22 / 5 / 4 / 5                  | per shell                                                                                                                                      |                                                                                                                 |
|   4 | Customer Success              | `account-success`, `technical-account-success`   | Account Success; Technical Account Success | 24/5/4/5; 23/5/4/5              | Account, Health, Renewal, Outcome, Risk, Contact; Account, TechnicalAccountProfile, SolutionArchitecture, IntegrationLandscape, PlatformHealth | **First priority.** ADR-2026-10-22-01 (AS/TAS account hub)                                                      |
|   5 | Customer Support              | `support`                                        | Support                                    | 22 / 5 / 4 / 5                  | per shell                                                                                                                                      |                                                                                                                 |
|   6 | Marketing & Demand Generation | `marketing`, `content`                           | Marketing; Content                         | 23/5/4/5; 22/5/4/5              | per shell                                                                                                                                      | `content` is a sub-domain shell                                                                                 |
|   7 | Finance & Billing             | `finance`                                        | Finance                                    | 23 / 5 / 4 / 5                  | per shell                                                                                                                                      | Customer billing data, not SpineWorkspace's own subscription (`47-`)                                            |
|   8 | Operations & Process          | `service` (+ business-ops views in `founderops`) | Services                                   | 22 / 5 / 4 / 5                  | per shell                                                                                                                                      | **No dedicated shell** — G-47                                                                                   |
|   9 | Product & Adoption            | `productengineering`                             | Product & Engineering                      | 25 / 5 / 4 / 5                  | per shell                                                                                                                                      | Shares shell with #10 — G-47                                                                                    |
|  10 | Engineering & Delivery        | `productengineering`                             | Product & Engineering                      | (shared)                        | per shell                                                                                                                                      | Shares shell with #9 — G-47                                                                                     |
|  11 | People & Talent               | `humanresources`                                 | Human Resources                            | 22 / 5 / 4 / 5                  | per shell                                                                                                                                      |                                                                                                                 |
|  12 | Legal & Compliance            | `legal`                                          | Legal & Compliance                         | 22 / 5 / 4 / 5                  | per shell                                                                                                                                      |                                                                                                                 |
|  13 | Platform & Administration     | —                                                | —                                          | —                               | —                                                                                                                                              | Not a Work shell by design: shared **Platform** and **Administration** nav + Platform Console (`apps/platform`) |

Counts come from `DOMAIN-SHELL-IA-FULL-PARITY-V2.md` and are reproduced by the generator. Full view lists
per shell, with component, data contract, actions and status, are in the generated appendix.

**Other projection identities (not domain shells):** `personal` (Personal), `ops` (IT/infra
operations), `orgmemory` and `book-of-records` (Organizational Memory), `brandstore`,
`business-intelligence`, `campaigns`, `knowledge-management`, and legacy aliases `founder`, `cs`,
`businessops`, `operations`, `product`, `engineering`. All 27 have projection manifests
(`PROJECTION_REGISTRY`). Legacy aliases are **Deprecated** as entry identities; they resolve to shells
through `DOMAIN_ID_ALIASES`.

## 3. Roles

### 3.1 Role levels

| Level                         | Description                                            | Default Workbench tiers           | Default cross-domain                                          | Typical approvals                                    |
| ----------------------------- | ------------------------------------------------------ | --------------------------------- | ------------------------------------------------------------- | ---------------------------------------------------- |
| L1 Individual contributor     | Owns own Work and records                              | My Work                           | Sections needed by own Work                                   | Consequential external actions                       |
| L2 Specialist                 | Deep function (e.g. TAM, solutions architect, analyst) | My Work + specialist views        | Technical/analytic sections of adjacent domains               | Same as L1 + domain-specific gates                   |
| L3 Team lead / Manager        | Owns a team's Work                                     | My Work + My Team                 | Team-scope sections of adjacent domains                       | Approves team proposals within delegated authority   |
| L4 Department head            | Owns a function                                        | My Team + My Organization         | Function-level aggregates                                     | Department policy changes (with Governance)          |
| L5 Functional executive       | Owns a domain outcome (VP / C-level for one function)  | My Organization                   | Aggregates across adjacent domains                            | Domain-wide thresholds                               |
| L6 Cross-functional executive | Owns outcomes across several domains (e.g. CRO, COO)   | Super-role (§5)                   | Per composed contracts                                        | Union of component approvals                         |
| L7 Enterprise leadership      | CEO / founder / board-facing                           | `founderops` + composed summaries | Organization-wide aggregates; record-level only where granted | Strategic decisions; never bypasses domain approvals |

Levels are a **projection input**, not a permission. Code has no level dimension yet: `roles.ts` roles are
department-level (12), and only three role contracts exist (test fixtures `cs-manager`, `sales-manager`,
`finance`) — G-45 item 2, G-52.

### 3.2 Code roles (as built)

| Role id (`roles.ts`)  | Label                   | `spineProjection` | Resolves to shell                                        | Status                  |
| --------------------- | ----------------------- | ----------------- | -------------------------------------------------------- | ----------------------- |
| `founder`             | Founder (Customer Zero) | `founder`         | `founderops`                                             | Disconnected key (G-46) |
| `customer-success`    | Customer Success        | `cs`              | `account-success`                                        | Disconnected key (G-46) |
| `sales`               | Sales                   | `sales`           | `sales`                                                  | Verified                |
| `support`             | Support                 | `support`         | `support`                                                | Verified                |
| `project-management`  | Project Management      | `pm`              | `service`                                                | Disconnected key (G-46) |
| `marketing`           | Marketing               | `marketing`       | `marketing`                                              | Verified                |
| `business-operations` | Business Operations     | `bizops`          | `founderops`                                             | Disconnected key (G-46) |
| `technology`          | Technology              | `tech`            | `productengineering` (+ TAS via `domain-workbenches.ts`) | Disconnected key (G-46) |
| `human-resources`     | Human Resources         | `hr`              | `humanresources`                                         | Disconnected key (G-46) |
| `finance`             | Finance                 | `finance`         | `finance`                                                | Verified                |
| `legal`               | Legal                   | `legal`           | `legal`                                                  | Verified                |
| `personal`            | Personal                | `personal`        | `personal` (non-domain)                                  | Verified                |

No code role maps to `revops`, `content` or `technical-account-success` as a primary shell. The
`founder` role describes "Full platform access"; under rule 4 that may cover platform control only, not
unrestricted business records — recorded under G-52.

### 3.3 Role-profile catalog (PROPOSED target)

One row per role profile to author as a `RoleProjectionContract`. Primary entities follow the archive role
workbooks (2026-08-20 analysis: Founder → Strategic Objective, CS → Account, Sales → Opportunity, Support
→ Ticket, PM → Project, Marketing → Campaign, BizOps → Process, Technology → Service, HR → Employee,
Finance → Invoice, Legal → Contract, Personal → Personal Task). Status of every row: **Missing** (no
contract authored) unless noted.

| Business domain               | L1 / L2                                                          | L3 / L4                                                | L5                            | Primary entity             |
| ----------------------------- | ---------------------------------------------------------------- | ------------------------------------------------------ | ----------------------------- | -------------------------- |
| Executive & Strategy          | Chief of Staff, Strategy analyst                                 | Strategy lead                                          | CEO / Founder (L7)            | Strategic Objective        |
| Sales & Pipeline              | SDR/BDR, Account Executive, Sales Engineer                       | Sales Manager (`sales-manager` fixture), Head of Sales | VP Sales                      | Opportunity                |
| Revenue Operations            | RevOps analyst, Deal desk                                        | RevOps manager                                         | VP RevOps                     | Forecast / Pipeline metric |
| Customer Success              | CSM, Onboarding specialist; TAM / Solutions Architect (TAS)      | CS Manager (`cs-manager` fixture), Head of CS          | VP Customer Success           | Account                    |
| Customer Support              | Support agent, Support engineer                                  | Support manager                                        | VP Support                    | Ticket                     |
| Marketing & Demand Generation | Campaign manager, Content strategist, Marketing ops              | Marketing manager                                      | CMO                           | Campaign                   |
| Finance & Billing             | Accountant, FP&A analyst, Billing specialist (`finance` fixture) | Controller                                             | CFO                           | Invoice                    |
| Operations & Process          | Operations analyst, Project / delivery manager                   | Ops manager, PMO lead                                  | COO (functional)              | Process / Project          |
| Product & Adoption            | Product manager, Product analyst                                 | Group PM                                               | CPO                           | Feature / Adoption metric  |
| Engineering & Delivery        | Engineer, Architect, Platform operator                           | Engineering manager                                    | CTO / VP Engineering          | Service                    |
| People & Talent               | HR generalist, Recruiter                                         | HR manager                                             | CHRO                          | Employee                   |
| Legal & Compliance            | Counsel, Compliance analyst                                      | Legal manager                                          | General Counsel               | Contract / Matter          |
| Platform & Administration     | Tenant admin, Billing admin, Security admin, Integration admin   | —                                                      | Platform Owner (Base profile) | Tenant / Connection        |

## 4. Visibility and authority

- Visibility = role contract `crossDomains` ∩ One Access `domainVisibility` (`composeProjection`).
- Capability = role `allow` ∩ `effectiveCapabilities`; `deny` always wins.
- Approval = role `approvalRequired` ∪ manifest `governedActions` ∪ policy approvals. Approval can be added
  by any layer and removed by none (ADR-2026-11-13-05 rule 6).
- Account scope: a principal sees only accounts in the workspace grant; the canonical `account_id` is
  the same on every host (ADR-2026-11-13-03).
- Entitlements narrow further but never widen authorization (`47-`).

## 5. Super-roles (PROPOSED — D-04)

### 5.1 Contract

```ts
/** A governed composition of role contracts. Never a grant. */
export interface SuperRoleComposition {
  superRole: string; // e.g. "cro"
  label: string;
  level: "L6" | "L7";
  components: readonly string[]; // RoleProjectionContract.role ids
  /** Optional narrowing: sections dropped from the union. Cannot add sections. */
  excludeSections?: Readonly<Record<string, readonly string[]>>;
  /** Extra approvals specific to the composition. Cannot remove component approvals. */
  addApprovalRequired?: readonly string[];
  version: string; // semver; compiled into the tenant-view lane
  approvedBy: string; // governance record id
}
```

### 5.2 Composition rules

1. `primaryDomains` = union of components; the Workbench opens on the first, others appear as Work-region
   domain switches inside the same shell.
2. `crossDomains[d].visibility` = union of component visibilities, then minus `excludeSections`.
3. `capabilities.allow` = union; `approvalRequired` = union ∪ `addApprovalRequired`; `deny` = union, and
   a capability denied by any component stays denied.
4. The result is a **request**. `composeProjection` still intersects it with the One Access authority
   boundary. A super-role whose principal lacks a grant sees a `withheld[]` entry, not the data.
5. Assigning a super-role is a governed action (approval + audit). It is versioned through the Configuration
   Fabric tenant-view lane (ADR-2026-11-05-01) and never stored as a permission.
6. Auto-Tuning cannot create, widen or assign super-roles.

### 5.3 Reference compositions

| Super-role                   | Level | Components                                              | Notes                                                            |
| ---------------------------- | ----- | ------------------------------------------------------- | ---------------------------------------------------------------- |
| Chief Revenue Officer        | L6    | Head of Sales, RevOps manager, Head of CS               | Revenue view across pipeline, forecast, renewal                  |
| Chief Operating Officer      | L6    | Ops manager, Controller (read), HR manager (aggregates) | Operations & Process home                                        |
| Chief Customer Officer       | L6    | Head of CS, Support manager, TAM lead                   | AS/TAS + Support escalations                                     |
| Product & Engineering leader | L6    | Group PM, Engineering manager                           | Single shell today (`productengineering`)                        |
| CEO / Founder                | L7    | Strategy lead + read-only aggregates of all L5 roles    | Record-level access only where separately granted                |
| Platform Owner               | —     | none                                                    | **Not a super-role.** Platform control only; no business records |

## 6. Status

| Item                                      | Status                  | Evidence / gap                                                              |
| ----------------------------------------- | ----------------------- | --------------------------------------------------------------------------- |
| 13 domain shells                          | Verified                | `domain-shell-ia.test.ts` asserts 13 ids and menus                          |
| Business-domain taxonomy mapping          | Proposed                | D-01, G-47                                                                  |
| 12 department roles                       | Verified (registration) | `roles.ts`; 7 of 12 use non-canonical projection keys (G-46)                |
| Role contracts (`RoleProjectionContract`) | Partial                 | 3 test fixtures only (G-45)                                                 |
| Role levels                               | Missing in code         | G-52                                                                        |
| Super-roles                               | Missing                 | G-52, D-04                                                                  |
| Resolver uses composition                 | Disconnected            | `ProjectionProfileResolver` does not call `composeProjection` (G-45 item 1) |
