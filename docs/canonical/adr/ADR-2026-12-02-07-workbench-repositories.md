# ADR-2026-12-02-07: One repository per Workbench; the Platform is consumed by contract

**Renumbered 2026-12-04** from ADR-2026-12-02-03, which an earlier ADR already held (first recorded 2026-12-02); content unchanged.
**Status:** Accepted — founder direction, 2026-12-02
**Supersedes:** the "18 manifests served by one `apps/workbench` router" arrangement in `packages/workbenches/src`.

---

## Context

Today `packages/workbenches/src` holds **18 manifests** (account-success, technical-account-success, cs, book-of-records,
brandstore, business-intelligence, campaigns, engineering, finance, founder, knowledge-management, marketing, operations,
ops, product, revops, sales, support) and a single `apps/workbench` router serves them. That gave shared config and one
deployment, at the cost of one release cadence and one blast radius for fourteen different products.

The direction is the opposite: **complete each Human Workbench separately, in its own repository, serving its own domain,
invoking the Platform over MCP, auth or REST.**

## Decision

1. **One repository per Workbench product.** Canonical set: **Human Workbench** (cross-domain) plus **thirteen domain
   Workbenches** = fourteen repositories. The 18 manifests collapse into these; role variants (`cs`,
   `technical-account-success`, `ops`) become **configuration inside their domain repository**, not separate repos.
2. **The monorepo keeps the Platform**: services, contracts, packages, config, migrations, and the platform UIs
   (Platform Console, Operator Console, Spine Fabric views, Marketplace). No workbench source lives in it.
3. **Workbenches consume published packages**, versioned and semver'd: `@spineworkspace/sdk`, `session`, `contracts`,
   `workbench-config`, `design-system`. No workspace links into private internals; a workbench is an external consumer
   for the purposes of interface stability.
4. **Three invocation channels, no fourth:**

| Channel                                 | Use it for                                                                                     | Never                                  |
| --------------------------------------- | ---------------------------------------------------------------------------------------------- | -------------------------------------- |
| **REST (Gateway)**                      | projections and view specs, entity/context reads, capability invocation, approvals, continuity | direct database access                 |
| **MCP**                                 | tools for AI hosts, agentic and cross-host actions, partner integrations                       | privileged internal endpoints          |
| **Auth (One Auth + session + handoff)** | sign-in, workspace scope, application switching                                                | any local identity or credential store |

5. **A Workbench owns no infrastructure.** No database, no schema, no connector credentials, no mapping table, no
   authorisation logic, no memory store. If a workbench needs one of those, the Platform is missing a contract.
6. **The Platform registers every Workbench as a client**: application unit, hostname, build binding, entitlement,
   session purpose, handoff audience. The Platform decides whether the switcher shows it.

## Consequences

- **Independent release and rollback per domain** — a Finance workbench release cannot break Sales.
- **Independent repository access control** — a partner or contractor can own one domain without the Platform.
- **Cost**: fourteen CI pipelines, fourteen dependency bumps, and version skew as a permanent concern. Mitigation: pin
  platform packages, run a contract test in every workbench CI, and keep the design-system version aligned by policy.
- **The router becomes transitional.** `apps/workbench` stays until the first repositories are live, then retires;
  until then it must not be the place new features are added.
- **The design system becomes an external surface.** A breaking change in `@spineworkspace/design-system` now breaks
  fourteen builds; changes are additive or major-versioned.

## Prerequisites before the first repository can be built

1. The five packages are **publishable** (built `dist`, semver, private registry or npm), not workspace-only.
2. A **contract pack** is documented: session bootstrap, `spine.invoke`, projection fetch, approval flow, MCP client
   configuration, error taxonomy (`IwApiError`, `IwProjectionUnavailable`), and the declared/observed/executed rule.
3. The **repository template** exists (`docs/architecture/WORKBENCH-REPO-TEMPLATE.md`) with required files, scripts and CI
   gates.
4. One domain is designated the reference implementation. Account Success is the standing choice.

## Rejected alternatives

- **A monorepo with one deployment per Workbench** — shares the blast radius and the release cadence this decision exists
  to remove.
- **A shared Workbench framework package that each repo imports and boots** — acceptable only as the template's contents;
  never as a runtime that hides contracts behind its own abstractions.
- **Workbenches calling the Platform's database directly for speed** — that is the coupling being removed.
