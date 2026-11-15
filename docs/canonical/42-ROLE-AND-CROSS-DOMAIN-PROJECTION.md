# 42 — Role and Cross-Domain Projection

**Class:** DOWNSTREAM IMPLEMENTATION SPECIFICATION. Subordinate to
[`00-SPINEWORKSPACE-SPINEINNOVLABS-CANON.md`](00-SPINEWORKSPACE-SPINEINNOVLABS-CANON.md).
**Status:** Accepted, 2026-11-13
**Adopted by:** [ADR-2026-11-13-05](adr/ADR-2026-11-13-05-role-and-cross-domain-projection.md)
**Source:** Founder direction, 2026-11-13

---

## The rule

> **Domain defines the business context. Role defines the responsibility lens.
> Cross-domain projection defines what the person needs from adjacent domains
> to complete the work.**

> **The user does not change systems to collaborate across domains. The
> projection changes around the same Work, entities, evidence, capabilities and
> continuity.**

Projection composition is not "one domain, one view". A person should not have
to switch applications because the work touches another department.

## 1. Three projection concepts

| Concept                                                                                     | Question                                             | Carried by                                                                       |
| ------------------------------------------------------------------------------------------- | ---------------------------------------------------- | -------------------------------------------------------------------------------- |
| **Domain projection**: the business-area lens                                               | What business area are we operating in?              | The existing `ProjectionManifest`, one per domain                                |
| **Role projection**: the responsibility and authority lens                                  | What responsibility does this person carry?          | `RoleProjectionContract`                                                         |
| **Cross-domain projection**: bounded context from other domains needed for the current Work | What adjacent context does this responsibility need? | The `include` map of a `ComposedProjectionManifest`, capped by the role contract |

A name to keep apart: `DomainProjection` in `@spineworkspace/projection-contracts`
is the coverage and freshness of one context domain. It is not the domain lens
described here.

## 2. The composition

```text
WorkbenchProjection =
    BaseWorkbench
  + TenantProjection
  + WorkspaceProjection
  + PrimaryDomainProjection
  + RoleProjection
  + CrossDomainProjection[]
  + EntityProjection
  + WorkProjection
  + ConnectionProjection
  + CapabilityProjection
  + GovernanceProjection
  + ContinuityProjection
  + UserPreferences
```

The addition is `CrossDomainProjection[]`. Everything else was already a
composition input: one `apps/web`, one common shell, projections resolved by
tenant, workspace, domain, role, entity, Work, connection, capability, policy
and continuity.

```text
                Spine
                  │
             Current Work
                  │
        ┌─────────┼─────────┐
      Entity    Domain     Role
        └──── Cross-Domain ─┘
                  │
           Projection Engine
                  │
        ┌─────────┼─────────┐
     Context   Actions   Governance
        └─────────┼─────────┘
                  ▼
              Workbench
```

The Projection Engine composes from at least these dimensions: tenant,
workspace, principal, role, primary domain, participating domains, entity,
Work, relationship, context, authority, capability, connection, policy,
continuity.

## 3. Role projection

A role is defined in four layers.

| Layer          | Question                        | In the contract                                       |
| -------------- | ------------------------------- | ----------------------------------------------------- |
| Visibility     | What can the role see?          | `crossDomains.<domain>.visibility`                    |
| Responsibility | What work belongs to this role? | `primaryDomains`, and the Work types of its manifests |
| Capability     | What can this role do?          | `capabilities.allow`                                  |
| Governance     | What requires approval?         | `capabilities.approvalRequired`, `capabilities.deny`  |

```yaml
role_projection:
  role: cs-manager

  primary_domains:
    - account-success

  cross_domains:
    sales:
      visibility: [opportunity, stakeholders, commercial_history]
    support:
      visibility: [open_cases, escalations, sla]
    finance:
      visibility: [invoice_status, payment_risk]
    productengineering:
      visibility: [customer_blocking_bugs, release_dependencies]

  capabilities:
    allow: [task.create, note.create, success_plan.update]
    approval_required: [renewal_stage.change, service_credit.issue, executive_escalation.send]
    deny: [invoice.modify, production.deploy]
```

The same domain looks different through different roles. Inside Account
Success:

| Role              | Lens                                                                                                           |
| ----------------- | -------------------------------------------------------------------------------------------------------------- |
| CSM               | Portfolio, customer health, success plan, meetings, renewal risk, customer actions                             |
| CS leader         | Portfolio aggregate, team performance, renewal forecast, risk concentration, escalations, cross-account trends |
| TAM               | Technical onboarding, API usage, integration health, architecture, technical risks, deployment dependencies    |
| Executive sponsor | Strategic outcomes, relationship health, major risk, renewal, executive actions                                |

Inside Product Engineering: an engineer sees assigned issues, pull requests,
incidents and deployments; an engineering manager sees sprint health, workload,
dependencies and release risk; an architect sees architecture, services, ADRs
and technical debt; a platform operator sees runtime health, deployments,
connectors, pipelines and operational controls.

Same Spine data. Different responsibility lens.

## 4. Cross-domain projection

An Account Success Manager's Account 360 for Acme is one projection, not six
dashboards:

```text
ACCOUNT 360 — ACME          Account + CSM role + Account Success + bounded cross-domain context

Account Success (primary)   Health · Success plan · Outcomes · Renewal · Risks
Sales                       Opportunity · Commercial history · Buyer relationships
Support                     Open tickets · Escalations · SLA trends
Product Engineering         Product issues · Bugs · Deployment dependencies
Finance                     ARR · Outstanding invoices · Payment risk
Technical Account Success   Integration health · API usage · Technical milestones
```

The same account for other roles:

| Role         | Primary focus                                                     | Cross-domain context                                                                                                           |
| ------------ | ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Sales leader | Pipeline, opportunity, buyer committee, commercial risk, forecast | Account Success: health, renewal. Support: critical escalations. Finance: payment status. Product: blocker, roadmap dependency |
| Finance      | ARR, invoices, payment, collections, forecast                     | Sales: commercial commitment. Account Success: renewal risk. Legal: contract terms. Support: service-credit exposure           |

Cross-domain context is **bounded**. It is the named sections, not the other
domain's whole workspace.

## 5. Work drives cross-domain views

Cross-domain views follow the Work, not only the role. "Renew Acme Enterprise
Agreement" may involve Account Success, Sales, Finance, Legal, Support and
Founder Ops. The Work projection composes:

```text
WORK
├── Objective            ├── Decisions
├── Account              ├── Communications
├── Owners               ├── Documents
├── Primary domain       ├── Evidence
├── Participating domains├── Capabilities
├── Tasks                ├── Approvals
└── Risks                └── Execution
```

Each role gets its slice of the same Work:

| Role      | Sees                                       |
| --------- | ------------------------------------------ |
| CSM       | Health, renewal plan, risks, coordination  |
| Sales     | Commercial negotiation, quote, opportunity |
| Finance   | Billing, payment, pricing exposure         |
| Legal     | MSA, clauses, signature                    |
| Executive | Strategic risk, approval decision          |

```text
Account → Work → Participating domains → Role-specific projections
        → Shared evidence → Shared decisions → Shared continuity
```

## 6. Declarative manifests

The frontend does not carry `if domain === "sales"`. A projection is declared,
resolved on the server, and rendered from the resolved contract.

```yaml
projection:
  id: account_renewal_csm

  primary_domain: account-success
  roles: [cs-manager]
  work_types: [renewal]
  entities: [account, opportunity, contract]

  include:
    account-success: [health, success_plan, risks]
    sales: [opportunity, stakeholders, commercial_history]
    finance: [invoice_status, arr, payment_risk]
    legal: [contract, renewal_terms]

  actions: [renewal.prepare, customer.follow_up, success_plan.update]
  governed_actions: [renewal.commit, pricing.change]
```

Action ids are semantic capabilities, never provider or server names.

## 7. Composition rules

A role contract and a manifest are **ceilings**. They say what a projection
asks for. The authority boundary decides what it gets. Nothing in a contract or
manifest grants access.

**Which projection.** The role must have a contract whose primary domains
include the requested primary domain. Among that role's manifests for the
domain, one declared for the current Work type is preferred over a standing
one. A manifest declared for a Work type applies only while such Work is
active.

**Sections.** A section of the primary domain appears when the authority
boundary allows it. A section of another domain appears only when all of these
hold:

1. the manifest includes it;
2. the role contract lists it under that domain's visibility;
3. while a Work is active, that domain participates in the Work;
4. the authority boundary allows it.

**Actions.** An action appears only when the role contract permits it, the role
contract does not deny it, and the principal holds the effective capability. It
needs approval when the manifest lists it as governed, the role contract says
so, or current policy says so. Approval is only ever added by a layer, never
removed.

**Outcomes.**

| Status          | When                                                                                            |
| --------------- | ----------------------------------------------------------------------------------------------- |
| `composed`      | A projection was resolved. It lists what was withheld and why, for server-side explanation.     |
| `no_projection` | No role and manifest fit this domain, entity and Work, or the domain takes no part in the Work. |
| `forbidden`     | The principal may not see the requested primary domain. Nothing is disclosed.                   |

A cross-domain section is still a claim about data. It stays subject to
[`PROJECTION-COVERAGE-CANON.md`](PROJECTION-COVERAGE-CANON.md): a section with
no connected, normalized context behind it is shown as a gap, never filled in.

A cross-domain section is composed from the Spine hub. It is never read from
another domain's projection. Spokes are not authorities over each other
([ADR-2026-11-13-01](adr/ADR-2026-11-13-01-spine-hub-projection-spokes.md)).

## 8. The hostname is an entry point

A user can move between `sales.spineworkspace.com`,
`account-success.spineworkspace.com` and `finance.spineworkspace.com`. The
Account, the Work, the evidence, the decisions and the continuity stay the
same. A hostname requests a projection. It must never become:

```text
separate data · separate Account ID · separate Work ID
separate memory · separate connection · separate truth
```

A role that arrives on another domain's host does not become that domain's
user. It has no projection there and returns to its own.

The strongest Workbench is not three isolated workspaces. It is:

```text
ONE WORKBENCH
  ├── Primary domain
  ├── Role lens
  ├── Entity context
  ├── Current Work
  ├── Cross-domain context
  ├── Effective capabilities
  └── Governance
```

This holds for every domain identity and every role inside it. The contract
does not fix how many domains exist; it reads them from the domain catalog.

## 9. Contracts

| Piece                                                                | Path                                                                                |
| -------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Layers, dimensions, role contract, manifest, composition, validation | `packages/workbench-config/src/projection-composition.ts`                           |
| Domain lens (existing)                                               | `packages/workbench-config/src/projection-registry/types.ts` (`ProjectionManifest`) |
| Current host-to-domain resolver (existing)                           | `packages/projection-engine/src/resolvers/projection-profile-resolver.ts`           |

The contract is pure and tested. The running resolver still maps one host to
one domain manifest and does not call it. No role contracts or composed
manifests are authored beyond the worked examples in the tests. Both are gap
`G-45` in
[`17-IMPLEMENTATION-ALIGNMENT-AND-GAP-REGISTER.md`](17-IMPLEMENTATION-ALIGNMENT-AND-GAP-REGISTER.md).

## 10. Configuration layering (reconciled 2026-11-15)

**Added by:** [ADR-2026-11-15-02](adr/ADR-2026-11-15-02-canonical-documentation-reconciliation.md)
(PROPOSED). This section separates the configuration inputs that produce an effective Workbench and states
how they combine. It adds no authority: §7 still governs, and the authority boundary still decides.

### 10.1 Separate inputs

| Input                   | Owner / store                                                                            | Versioned as                                                | May widen?                     | May narrow?         |
| ----------------------- | ---------------------------------------------------------------------------------------- | ----------------------------------------------------------- | ------------------------------ | ------------------- |
| Domain definition       | `DOMAIN_SHELL_WORK_MENUS`, `ProjectionManifest` (domain lens)                            | Code release (`DOMAIN_SHELL_IA_VERSION`)                    | — (base)                       | —                   |
| Role profile            | `RoleProjectionContract`                                                                 | Configuration Fabric tenant-view lane or code (G-45 item 5) | Requests only                  | Yes                 |
| Super-role composition  | `SuperRoleComposition` ([`45-`](45-DOMAIN-ROLE-AND-SUPER-ROLE-REGISTRY.md) §5, PROPOSED) | Tenant-view lane, governed                                  | Requests only (union of roles) | Yes                 |
| Tenant customization    | Tenant view (ADR-2026-11-05-01)                                                          | Compiled + SHA                                              | Requests only                  | Yes                 |
| User personalization    | User view / tuning profile ([`35-`](35-THREE-ADAPTIVE-INTELLIGENCE-LAYERS.md) §9)        | Tuning record                                               | No                             | Optional views only |
| Entitlement constraints | Billing entitlements ([`47-`](47-BILLING-AND-ENTITLEMENTS.md))                           | Plan / subscription                                         | No                             | Yes (locked state)  |
| Effective authorization | One Access (`ProjectionCompositionAuthority`)                                            | Runtime grant                                               | **Decides**                    | Yes                 |
| Twin capability context | Composed projection → AI sandbox (`44-` §B.5)                                            | Derived per request                                         | No                             | Yes                 |

### 10.2 Resolution order

```text
Domain definition (base)
  → role profile(s) / super-role composition   (requests: union, approvals accumulate, deny wins)
  → tenant customization                        (adds or removes optional sections; cannot remove mandatory)
  → user personalization                        (order, density, defaults, optional visibility)
  → ∩ entitlement constraints                   (lock, never remove mandatory)
  → ∩ effective authorization                   (withhold with reason)
  → Twin capability context derived from the result
```

### 10.3 Conflict resolution

1. Authorization beats everything; a withheld item is listed in `withheld[]`, never silently dropped.
2. `deny` beats `allow` at any layer; approval added by any layer stays.
3. A mandatory operating view (`44-` §A.6) survives every layer; at most it renders `setup-required`,
   `unavailable`, `empty` or `locked`.
4. Tenant customization beats role defaults for optional sections; user personalization beats tenant
   defaults only for presentation (order, density, defaults) and optional visibility.
5. Equal-precedence conflicts within one layer are a validation error at compile time, not a runtime choice.

### 10.4 Validation and versioning

- `validateProjectionComposition` runs on every compiled tenant view and on every Developer Studio draft
  ([`46-`](46-DEVELOPER-STUDIO-AND-AGENTIC-HOME.md)).
- Each layer carries a version; the composed projection records the versions it was built from so a change
  can be explained and rolled back.
- An unavailable data source changes a view's availability state, not the configuration.
