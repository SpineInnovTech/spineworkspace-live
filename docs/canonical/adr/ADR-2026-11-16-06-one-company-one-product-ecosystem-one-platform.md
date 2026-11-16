# ADR-2026-11-16-06: One company, one product ecosystem, one Platform — identities, site ownership, seven solutions and parallel frontend delivery

**Status:** Accepted
**Date:** 2026-11-16
**Decider:** Founder (architecture direction and production launch mandate given 2026-11-16)
**Relates to:** [ADR-2026-11-16-01](ADR-2026-11-16-01-headless-platform-externally-hosted-workbenches.md)
(decisions 1, 7 and 9), [ADR-2026-11-16-02](ADR-2026-11-16-02-workbench-delivery-through-one-deployment-bridge.md),
[ADR-2026-11-16-03](ADR-2026-11-16-03-plans-and-subscriptions-one-billing-contract.md),
[ADR-2026-11-16-04](ADR-2026-11-16-04-discovery-agent-first-for-existing-applications.md) (all three
amended here), [ADR-2026-11-16-05](ADR-2026-11-16-05-one-spine-ai-model-control-plane.md),
[`contracts/frontend-pairing/`](../../../contracts/frontend-pairing/README.md)
**Evidence:** [production launch discovery](../../evidence/2026-11-16/production-launch-discovery.md)

## Context

- Company, product and Platform were described interchangeably, and the repository recorded the
  company website as a release surface of `apps/marketing`. In fact `spineinnovtech.com` is deployed
  from `SpineInnovTech/spinemarketing` as the Cloudflare Worker `spineinnovtech-marketing`, and
  `apps/marketing` answers 404 for the company hosts.
- Solution entry already rests on one contract: `CANONICAL_SOLUTION_ENTRIES` (17 entries over the
  13-domain ontology) resolves hosts and aliases for marketing, onboarding and the Workbench. The
  founder wants seven customer-facing solutions on top of it.
- Earlier records ordered delivery serially: the Discovery Agent first (ADR-2026-11-16-04), Replit
  before Lovable (ADR-2026-11-16-02) and billing after both (ADR-2026-11-16-03). The founder now
  requires parallel tracks and no master frontend.

## Decision

1. **Three identities.**

   | Identity                    | What it is                                                                                                                                                    | Primary domain                |
   | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------- |
   | Spine InnovTech             | The company: portfolio, independent Platform offering, technology and professional services                                                                   | `spineinnovtech.com`          |
   | SpineWorkspace              | The product: Human Workbench, Twin Workbench, solutions and customer experience                                                                               | `spineworkspace.com`          |
   | Spine Intelligence Platform | Identity, context, integration, AI, governance and runtime infrastructure, consumable on its own through APIs, MCP, SDKs and authorized customer applications | `platform.spineworkspace.com` |

   Spine Fabric is the context foundation and Twin is one dynamically role-aware AI capability. The
   principle stays: Context you own. AI you rent. Approval in between. No customer has to adopt the
   first-party Workbench to use the Platform.

2. **One ecosystem, one Platform.** A solution is an entry point, not a product with its own
   application, authentication, backend, tenant store, connector-binding truth, Twin, approval
   authority or billing ledger. The Platform — One Auth, One Access, Spine Fabric, the Projection
   Engine, the capability registry, Spine Network MCP, the Twin runtime, the AI Model Control Plane,
   Governance and Hermes, metering, billing and entitlements, audit — stays the only authority.

3. **Website ownership.**
   - `spineinnovtech.com` — `SpineInnovTech/spinemarketing`, Worker `spineinnovtech-marketing`.
     Company identity, the independent Platform offering, SpineWorkspace as the first-party product,
     the portfolio and the services (enterprise integration and technology, platform engineering and
     implementation, AI and automation, consulting, migration, modernization and support), with clear
     navigation to the product site. It carries a concise product teaser, not the full product
     demonstration, and stays a meaningful company destination rather than a redirect.
   - `spineworkspace.com` — `apps/marketing`. The product story, the Workbenches, Twin, the Platform
     and its independent use, the seven solutions, integrations, pricing and signup, trust, and
     verified proof. The approved Figma Make design is the visual reference.
   - Repository records follow: the release topology lists the company site as an external surface
     that no release surface here may claim, and the deployment-ownership manifest declares it as the
     external unit `corporate-site` with its deployers.

4. **Seven solution compositions over the existing contract.**

   | Composition                | Host label   | Solution entries                                             | Ontology domains         |
   | -------------------------- | ------------ | ------------------------------------------------------------ | ------------------------ |
   | Executive & Strategy       | `executive`  | founderops                                                   | Executive                |
   | Sales & Revenue            | `sales`      | sales, revops                                                | Sales, RevOps            |
   | Customer Success & Support | `success`    | account-success, technical-account-success, support, service | CustomerSuccess, Support |
   | Product & Engineering      | `product`    | product, productengineering                                  | Product, Engineering     |
   | Finance & Billing          | `finance`    | finance                                                      | Finance                  |
   | Operations & People        | `operations` | operations, ops, humanresources                              | Operations, People       |
   | Marketing & Growth         | `marketing`  | marketing, content                                           | Marketing                |

   The legal and personal entries, and the Legal and Platform domains, are cross-cutting and appear
   by role inside every composition. Each host label is already an approved alias of its primary
   entry, so routing stays manifest-driven through `resolveSolutionEntry()`. The manifest is
   `packages/workbench-config/src/solution-compositions.ts`; its tests prove that every entry and
   domain is placed once. Existing solution doors and aliases are preserved. A composition host is a
   product entry point, not an infrastructure boundary.

5. **No master frontend; parallel tracks over one contract.** Figma Make, Lovable, Replit, v0 and
   Vercel, and custom or customer-hosted frontends proceed in parallel against the frontend-pairing
   contract. No environment is a prerequisite for another. A shared contract change passes
   compatibility tests before rollout. An environment is ready only when its deployed runtime passes
   the contract and acceptance tests. Figma Make is the design source; its deployment path counts
   once an export or synchronization mechanism is verified.

6. **Shared Platform services.** AI follows ADR-2026-11-16-05: Models.dev metadata, central BYOK,
   routing, metering and governed execution. Billing follows ADR-2026-11-16-03 as amended: Razorpay
   is the initial provider behind a provider-neutral adapter, Spine Billing owns plans, subscriptions
   and entitlements, One Access enforces product availability, and a browser redirect never proves
   payment. Tenant isolation covers context, roles, model configuration and billing entitlements.

7. **Domains.** The target map is `app.` (Human Workbench), `platform.` (Platform Console), `admin.`
   (restricted operator administration), `auth.` (One Auth and One Access entry), `twin.`,
   `developers.` (Developer Studio, docs and SDKs), `marketplace.`, `onboarding.`, `gateway.`, `mcp.`,
   `govern.` and the seven solution hosts, all under `spineworkspace.com`. `twin.spineworkspace.com`
   is an orchestrator API host today; its API routes are preserved and its frontend destination
   needs a separate routing decision. Company-domain product surfaces move only through a tested
   cutover that covers DNS and TLS, authentication and cookies, OAuth callbacks, CORS, routing, data
   ownership, webhooks, external integrations, existing links, rollback and post-cutover
   verification. Routine validated deployments proceed without that ceremony.

8. **Execution order.** Work runs in parallel tracks ordered only by real dependencies: discovery;
   parallel implementation (company site, product site, Platform runtime and Beacon, One Auth and
   One Access, Human Workbench, Twin Workbench, Lovable, Replit, Figma compatibility, AI models and
   BYOK, billing); continuous release through the existing pipelines; cross-environment
   integration; solution activation; operational hardening. Build, validate, deploy, verify,
   improve.

## Amendments to earlier records

- ADR-2026-11-16-02: Replit is no longer the prerequisite first adapter (decision 5).
- ADR-2026-11-16-03: Razorpay first behind the adapter; its sequencing follows decision 8.
- ADR-2026-11-16-04: the single "Discovery Agent first" priority is superseded by decision 8. The
  Discovery Agent lifecycle (its decisions 2 to 6) stands and is exercised by the Integration
  Manager track and the first Customer Success end-to-end proof.

## What does not change

- ADR-2026-11-16-01: the Platform is central, headless and authoritative; hosting confers no
  authority. One Auth and One Access are the only identity and authorization authorities, and
  discovery grants nothing.
- The 13-domain ontology, the Solution Entry Contract, and existing solution doors and aliases.
- Existing API routes, including the Twin orchestrator's.
- Datastore ownership: Neon Postgres for business truth where canon defines it; D1, KV and R2 for
  designated operational state.
- Environment-specific databases, such as Lovable's, are inventoried before any migration, and
  consolidation deletes no customer data.
- No production DNS change, publication or migration happens without its own approval and recovery
  path.

## Not decided here

- The frontend destination for `twin.spineworkspace.com`.
- When `platform.spineinnovtech.com` (Lovable Platform Spine, with its own Supabase authorization)
  moves to `platform.spineworkspace.com`.
- Whether a composition host gets its own composition landing page. Today `success.`,
  `executive.`, `product.` and `operations.spineworkspace.com` serve the door their solution card
  links to, keep their own label for the sign-in hand-off and are custom domains of the marketing
  Worker; they had no DNS record before (evidence, Corrections).

Boundary: decision record, repository records and the composition manifest. No DNS, Worker route,
deployment, identity, billing or database change.
