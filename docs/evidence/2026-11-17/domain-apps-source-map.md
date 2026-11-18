# Domain apps — source map and live state (2026-11-17)

Supports [ADR-2026-11-17-01](../../canonical/adr/ADR-2026-11-17-01-thirteen-domain-apps-one-framework-one-platform.md).
Repository facts are from `main` at `2f9f1f1fd` (release #827). Live facts come from read-only
Cloudflare API calls (Worker custom domains, Worker routes, DNS for `spineworkspace.com`) and HTTPS
probes on 2026-11-17. Nothing was changed.

## Target organization mapped to existing source

| Target (founder direction)       | Existing source to reuse                                                                                                                                                       | Notes                                                                                        |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------- |
| `apps/workbench` (unified entry) | `apps/web` — Worker `spineworkspace-web`; routes `/workspace/*` and `/domains/[domain]/[view]`                                                                                 | Already the one runtime for every Workbench view                                             |
| `apps/domains/<app>` (13)        | `packages/workbenches/src/*` (18 domain packages), `packages/workbench-config/src/projection-registry/work/*` (25 manifests), `domain-product-manifest.ts`, `domain-access.ts` | Grouped per app by `domain-apps.ts`; no directory needed until an app is deployed on its own |
| `apps/platform-console`          | `apps/platform` (574 files, live on `platform.`), `apps/platform-console` (73), `apps/one-access-console` (24), `packages/platform-mfe`                                        | Plus Lovable Console and Platform Spine projects; one must be chosen (ADR open item 3)       |
| `packages/design-system`         | `packages/design-system`, `packages/ui`                                                                                                                                        | Two UI primitive sets to reconcile                                                           |
| `packages/workbench-shell`       | `apps/web/components/workbench`, `packages/workbench-config/src/{workbench-shell,sidebar-nav,navigation,domain-shell-ia}.ts`, `packages/domain-shells`                         | `domain-shells` holds three account-success shell variants                                   |
| `packages/canvas`                | `apps/web/components/canvas`, `apps/web/components/projections`, canvas blocks in the projection registry                                                                      |                                                                                              |
| Application Mode                 | `packages/workbench-config/src/workbook-view-catalog.ts`, `apps/web/lib/projection-registry`                                                                                   |                                                                                              |
| `packages/twin`                  | `apps/web/components/workbench` (Twin UI), `packages/design-system/src/twin`, Twin facets in `domain-shell-ia.ts`                                                              | Runtime is the Platform's Twin; `twin.` stays the orchestrator API                           |
| `packages/business-context`      | `packages/context`, `packages/context-contracts`, `packages/projection-engine` (business-context, knowledge and signal enrichers)                                              |                                                                                              |
| `packages/domain-contracts`      | `packages/workbench-config`, `packages/projection-contracts`, `packages/spine-schema` (`business-domain-coverage.ts`), `packages/contracts`                                    |                                                                                              |
| `packages/governance-ui`         | `packages/contracts/src/{governance-console,approval-workflow}.ts`, `packages/projection-engine` governance evaluator, `packages/ui/src/views`                                 | Approval UI is spread across `apps/web/components/workbenches` and `design-system/src/twin`  |
| Goals & KPIs                     | `packages/spine-schema/src/{goals-based-architecture,goal-progress}.ts`, `packages/projection-engine/src/context`, per-domain `kpis.ts` in `packages/workbenches`              |                                                                                              |
| `packages/platform-sdk`          | `packages/sdk` (session, Work, Twin, governed execution, connectors, goals, governance, billing), `packages/gateway-sdk`                                                       | Two clients to reconcile                                                                     |
| `services/*`                     | The 19 Platform Workers in `config/deployments/deployment-ownership.json`                                                                                                      | Unchanged                                                                                    |

## App coverage

| App                                 | Projections                                                                       | Domain packages                                              | Gap                        |
| ----------------------------------- | --------------------------------------------------------------------------------- | ------------------------------------------------------------ | -------------------------- |
| Executive & Strategy                | founderops, founder                                                               | founder                                                      |                            |
| Sales & Pipeline                    | sales                                                                             | sales                                                        |                            |
| Revenue Operations                  | revops                                                                            | revops                                                       |                            |
| Customer Success                    | account-success, cs, technical-account-success                                    | account-success, cs, technical-account-success               |                            |
| Customer Support                    | support, service                                                                  | support                                                      |                            |
| Marketing & Demand                  | marketing, content, campaigns, brandstore                                         | marketing, campaigns, brandstore                             |                            |
| Finance & Billing                   | finance                                                                           | finance                                                      |                            |
| Operations & Process                | operations, ops, businessops                                                      | operations, ops                                              |                            |
| Product & Adoption                  | product                                                                           | product                                                      |                            |
| Engineering & Delivery              | productengineering, engineering                                                   | engineering                                                  |                            |
| People & Talent                     | humanresources                                                                    | —                                                            | domain package             |
| Legal & Compliance                  | legal                                                                             | —                                                            | domain package             |
| Platform & Administration Workbench | —                                                                                 | —                                                            | entry, projection, package |
| Shared framework                    | personal, business-intelligence, book-of-records, orgmemory, knowledge-management | business-intelligence, book-of-records, knowledge-management |                            |

## Live hosting state of app hosts

- The Workbench runtime (`spineworkspace-web`) serves `app.`, `onboarding.`, `activation.`,
  `marketplace.` and `connector.` only.
- 16 domain hosts plus the apex and `www` are custom domains of `spineworkspace-marketing`: they
  serve solution doors, not apps.
- The four suite hosts `executive.`, `success.`, `product.` and `operations.` are declared as
  marketing custom domains on `main`, but are not bound in production and do not resolve. Release
  #827 is merged but not deployed.
- 12 hosts have placeholder DNS records and no Worker, and answer 522: `book-of-records.`,
  `business-intelligence.`, `orgmemory.`, `founder.`, `campaigns.`, `brandstore.`, `portfolio.`,
  `tools.`, `fabric.`, `blog.`, `changelog.` and `marketing-site.`.
- Lovable serves `cs.`, `spine.`, `business-cockpit.` and `twinspace.` (A record 185.158.133.1).
  Vercel serves `continuity.`, `org-memory.`, `spineos.`, `workbench.`, `zerocustomer.`, `dev.` and
  `test.`.

## Two "13 domain" lists

`domain-shell-ia.ts` (founder-locked 2026-10-26) defines IA for 13 entries: account-success,
technical-account-success, sales, revops, marketing, content, service, support, productengineering,
finance, humanresources, legal and founderops. The 13 apps follow the ontology instead: Product and
Operations have no shell IA entry, Platform has none, and Customer Success, Support and Marketing
each have two. Re-keying the IA to the 13 apps is ADR open item 5.
