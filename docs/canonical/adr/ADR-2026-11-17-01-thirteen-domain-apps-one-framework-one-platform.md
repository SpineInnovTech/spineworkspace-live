# ADR-2026-11-17-01: Thirteen domain apps, one framework, one Platform

**Status:** Accepted
**Date:** 2026-11-17
**Decider:** Founder (product architecture direction given 2026-11-17)
**Amends:** [ADR-2026-11-16-06](ADR-2026-11-16-06-one-company-one-product-ecosystem-one-platform.md)
decisions 2 and 4
**Relates to:** [ADR-2026-11-16-01](ADR-2026-11-16-01-headless-platform-externally-hosted-workbenches.md),
[ADR-2026-11-16-02](ADR-2026-11-16-02-workbench-delivery-through-one-deployment-bridge.md),
[ADR-2026-11-16-03](ADR-2026-11-16-03-plans-and-subscriptions-one-billing-contract.md)
**Manifest:** [`packages/workbench-config/src/domain-apps.ts`](../../../packages/workbench-config/src/domain-apps.ts)
**Evidence:** [domain apps source map](../../evidence/2026-11-17/domain-apps-source-map.md)

## Context

- Customers discover, adopt and use SpineWorkspace by business domain. ADR-2026-11-16-06 made seven
  solution compositions the customer-facing unit and kept Legal and Platform cross-cutting. It also
  said a solution is an entry point, not a product with its own application.
- The repository already models the 13-domain ontology (`DomainKey` in
  `packages/spine-schema/src/business-domain-coverage.ts`), 17 Solution Entry Contract entries, 27
  projection-registry ids, 18 domain packages in `packages/workbenches`, per-domain access policy
  (`domain-access.ts`) and product requirements (`domain-product-manifest.ts`). Nothing names the
  app a customer buys.
- All Workbench views already render in one runtime, `apps/web`. The 16 domain hosts that are live
  today serve marketing solution doors from `apps/marketing`, not the Workbench.

## Decision

1. **The domain app is the product unit.** There are 13 apps, one per ontology domain:

   `Domain App = Shared Workbench Shell + Domain Package + Business Context + Role-Aware Twin`

   | App                                 | Ontology domain | Entries                                    | Suite        |
   | ----------------------------------- | --------------- | ------------------------------------------ | ------------ |
   | Executive & Strategy                | Executive       | founderops                                 | `executive`  |
   | Sales & Pipeline                    | Sales           | sales                                      | `sales`      |
   | Revenue Operations                  | RevOps          | revops                                     | `sales`      |
   | Customer Success                    | CustomerSuccess | account-success, technical-account-success | `success`    |
   | Customer Support                    | Support         | support, service                           | `success`    |
   | Marketing & Demand                  | Marketing       | marketing, content                         | `marketing`  |
   | Finance & Billing                   | Finance         | finance                                    | `finance`    |
   | Operations & Process                | Operations      | operations, ops                            | `operations` |
   | Product & Adoption                  | Product         | product                                    | `product`    |
   | Engineering & Delivery              | Engineering     | productengineering                         | `product`    |
   | People & Talent                     | People          | humanresources                             | `operations` |
   | Legal & Compliance                  | Legal           | legal                                      | —            |
   | Platform & Administration Workbench | Platform        | none yet                                   | —            |

   Every app inherits the same navigation, Application and Canvas modes, Twin, identity,
   governance and business context. Only domain modules and projections differ. Personal, Business
   Intelligence, records, organizational memory and knowledge stay shared framework capabilities that
   every app reaches by role.

2. **Suites bundle apps.** The seven compositions of ADR-2026-11-16-06 become suites: bundles of
   apps derived from their ontology domains. Their host labels, solution doors and aliases do not
   change. Legal & Compliance and Platform & Administration become apps of their own, outside every
   suite. This replaces "cross-cutting" for those two domains in ADR-2026-11-16-06 decision 4.

3. **Commercial packaging.** A customer can subscribe to one app, a suite or the full
   SpineWorkspace. The domain app id is the product key that Spine Billing plans and One Access
   entitlements refer to (ADR-2026-11-16-03). This record grants, sells and activates nothing.

4. **One Platform underneath.** An app is distinct at the product layer: its own routing,
   entitlements, domain configuration and release boundary. It never has its own authentication,
   backend, tenant store, connector-binding truth, Twin, approval authority or billing ledger. This
   restates ADR-2026-11-16-06 decision 2 for apps.

5. **One runtime first.** All 13 apps ship through the unified Workbench runtime (`apps/web`) and
   the existing release authority. No per-domain deployment pipeline is created now. An app becomes
   independently deployed only when customer isolation, performance, compliance or release cadence
   justifies it, recorded in its own decision. It then uses the same Platform contracts and the
   frontend-pairing contract, and its manifest `delivery` changes to `independent` in the same change.

6. **Organization follows reuse.** The proposed monorepo tree (`apps/workbench`, `apps/domains/*`,
   `packages/workbench-shell`, `packages/platform-sdk` and others) is a target organization. Existing
   source is mapped and reused before anything is moved or created. The map is in the evidence.
   `apps/domains/<app>` is created only when an app gets independent delivery or outgrows the shared
   runtime. This record moves no directory.

7. **Build order by dependency,** within the parallel tracks of ADR-2026-11-16-06 decision 8:
   1. Shared Workbench framework: shell, design system, Application and Canvas modes, Twin, SDK.
   2. Customer Success as the first complete app, on real connected data and governed actions. It
      is the same proof as the first Customer Success end-to-end proof in ADR-2026-11-16-06.
   3. The other apps, composed from existing components plus domain functionality.
   4. Unified SpineWorkspace: app launcher, cross-domain navigation, shared work, goals and context.
   5. The full Spine Intelligence Platform: independent consumption, developer interfaces,
      marketplace and administration.

## Manifest

`packages/workbench-config/src/domain-apps.ts` declares the 13 apps. Its tests prove that:

- every ontology domain has exactly one app;
- every Solution Entry Contract entry, projection-registry id and `packages/workbenches` domain
  package belongs to exactly one app or to the shared framework;
- each app's routing starts from one of its own entries through `resolveSolutionEntry()`;
- each suite's entries are exactly its apps' entries, and only Legal and Platform are unbundled;
- every app is delivered through the unified runtime;
- the gaps are People, Legal and Platform & Administration (no domain package), and Platform &
  Administration also has no solution entry.

## What does not change

- ADR-2026-11-16-01: the Platform is central, headless and authoritative; One Auth and One Access
  are the only identity and authorization authorities; hosting confers no authority.
- The 13-domain ontology, the Solution Entry Contract, solution doors, aliases and suite host labels.
- Existing routes, Workers, DNS and deployments. No production change follows from this record.

## Not decided here

These need a founder decision before the work that depends on them starts:

1. **Where app UI source lives.** Shared components imply one codebase, while ADR-2026-11-16-01 and
   ADR-2026-11-16-06 decision 5 let external tools develop and host Workbenches. Recommendation: the
   monorepo is the canonical home of the 13 app modules. Lovable, Figma Make, Replit and
   customer-hosted frontends remain design, prototype and customer surfaces that consume the SDK and
   the frontend-pairing contract.
2. **The Customer Success source.** Candidates: `packages/workbenches` (account-success, cs,
   technical-account-success), the three shell variants in `packages/domain-shells`, and the Lovable
   Account Success & TAM project on `cs.spineworkspace.com`.
3. **Platform Console versus Platform & Administration Workbench.** Candidates: `apps/platform`
   (live on `platform.`), `apps/platform-console`, `apps/one-access-console`,
   `packages/platform-mfe`, and the Lovable Console and Platform Spine projects. Recommendation: the
   Console is the Platform operator surface; Platform & Administration is customer tenant
   administration inside the unified runtime.
4. **App hostnames.** Making a domain host open its app instead of its marketing door is a production
   routing change with its own approval and rollback.
5. **Shell IA.** `domain-shell-ia.ts` describes "13 domains" keyed by entry. Product and Operations
   have no entry there, while Content, Service and Technical Account Success do. It needs to be
   re-keyed to the 13 apps.

Boundary: decision record, manifest and tests. No route, DNS, Worker, deployment, identity, billing
or database change.
