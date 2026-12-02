# ADR-2026-12-02-03: Domain products are composed from NPM packages and Marketplace packages

**Status:** Proposed (founder direction 2026-12-02; the open decisions below are needed before packages are published)
**Builds on:** ADR-2026-12-02-02 (seven applications, domain packages, shared shell), ADR-2026-11-26-03 decision 4
(public developer packages vs private product packages), ADR-2026-11-25-02 (marketplace model), ADR-2026-11-27-02
(`spine.invoke` and the Unified MCP Registry).

## Context

Each of the 13 domain Human Workbenches lives in its own repository and must not rebuild the Platform Console, Spine
Fabric or Agentic Home. They need two things from the platform: executable code (SDK, contracts, shell, shared
experiences) and product definitions (which capabilities, skills, workflows and connectors a domain offers). Most of
both already exists:

| Already in place | Where |
| --- | --- |
| Public developer packages: `@integratewise/sdk` 1.2.0, `gateway-sdk` 0.2.0, `contracts` 1.1.0, `connector-contracts` 1.0.0 (Apache-2.0) | Source `@spineworkspace/*` in this repository, published under `@integratewise` by `scripts/release/public-packages.mjs` from `config/packages/public-packages.json` (`scope` → `npmScope`). The two names are a deliberate mapping, not drift. |
| Proprietary product packages: `design-system`, `spine-schema`, and now `app-shell` | Private; "external applications reach it only through a private registry, which is not chosen yet" (`config/packages/public-packages.json`) |
| SDK clients for the Marketplace and activation | `spine.marketplace()`, `spine.platform.packages()`, `spine.capabilities.resolve/prepare/approve`, `spine.integrations.*`, `spine.invoke` |
| Public Marketplace catalog | `NirmalPrinceJ/spine-marketplace`: generated static JSON. 12 Workbench packs (`wb-<slug>`), 48 skills and 32 workflows across 13 domains, external apps, AI hosts, MCP servers, and host distribution packages |
| Domain product requirements | `DomainProductManifest` in `@spineworkspace/workbench-config` |
| Earlier "reusable microfrontend" packages | `platform-mfe`, `auth-onboarding-mfe`, `auth-connectors-mfe`: private, built, no consumer in this repository |

## Decision (proposed)

1. **Two kinds of package, one composition.** NPM packages carry executable code. Marketplace packages carry
   declarations: which domain products, skills, workflows, connectors, MCP servers and accelerators exist and what
   each requires. A domain Workbench imports the NPM packages at build time and resolves its Marketplace package at run
   time through the SDK. One Auth and One Access authorize; the Platform activates and executes.
2. **Two tiers of NPM package, as already decided.** Developer interfaces (SDK and contracts) stay public under
   `@integratewise`, Apache-2.0, unchanged. Product implementations (design system, app shell, experience packages) are
   proprietary and are published only to a private registry (open decision 1). Publishing a product package means
   building it to JavaScript, type declarations and CSS. Today these packages export TypeScript source for in-repo use.
3. **Experience packages embed slices, not whole applications.** The Platform Console, Spine Fabric and Agentic Home
   stay deployed once and are reached through the shell's application switcher. A Workbench embeds only in-context
   slices that call the SDK, such as:
   - the approval queue and decision card;
   - a Twin inspector;
   - an entity or context panel;
   - a domain-filtered Marketplace panel.
   Bundling whole applications into 13 Workbenches would create 13 copies of the Platform to version, secure and keep
   in step. Administrative actions open the Console. Platform Admin components are never packaged for customers.
   The design system stays presentational, with no SDK calls. Experience packages are the SDK-bound layer above it.
4. **Extract on the second consumer.** An experience package is created when a second application needs it, by
   moving code out of the application that built it first, never by writing a parallel copy. The first two are known:
   - `governance-ui`: approvals and execution, needed by every customer application (plan step 8);
   - `marketplace-ui`: the domain Marketplace panel inside each Workbench.
   `platform-ui`, `spine-fabric-ui`, `agentic-home-ui` and `workbench-ui` follow the same rule. The unused `*-mfe`
   packages are reviewed, then folded into these or retired.
5. **No new Marketplace service or client.** `spine-marketplace` stays the public discovery catalog. The SDK is the
   client. `DomainProductManifest` gains:
   - `marketplace.packageRef` (the `wb-<slug>` listing);
   - `applications`;
   - `skills` and `workflows` (catalog IDs);
   - `commercial` (entitlement and pricing reference).
   Activating a connector, MCP capability, skill or workflow goes through the Platform (Activation Manager, Tenant MCP
   Pool, entitlements) and never requires rebuilding a Workbench.
6. **One domain taxonomy.** Domain IDs disagree today across the founder's D01–D13 inventory, the Marketplace's
   skills and workflows, its Workbench packs (12, no Platform & Administration), and `DomainProductManifest`'s
   shell IDs (open decision 2). Packages cannot bind until one registry of domain IDs exists, with aliases for the
   old ones.

## Open decisions (founder)

1. **Private registry for product packages.** Recommended: private packages in the existing `@integratewise` npm
   organization. It gives one scope and one registry for every consumer, and Lovable and Vite builds use standard npm
   tooling. It needs a paid npm organization plan and a read-only token in each consuming repository's CI.
   The alternative is GitHub Packages: free with the GitHub plan, but a second scope (`@spineinnovtech`) and a GitHub
   token in every consumer.
2. **Canonical domain IDs.** Recommended: the founder's D01–D13 as stable codes, with readable IDs and an alias
   table for the Marketplace slugs and the current shell IDs.
3. **First experience packages:** `governance-ui` and `marketplace-ui` (recommended), or a different first pair.

## Consequences

- `@spineworkspace/app-shell` is the first product package. It stays private and workspace-only until decision 1.
- Account Success (`NirmalPrinceJ/account-success`) has no `@integratewise/*` dependency today and still carries
  Lovable authentication and Supabase. It adopts the SDK, the shell and Neon Auth One Auth after the YC demo freeze;
  until then it is linked read-only (ADR-2026-12-02-02, founder decision 4).
- `config/screens/` (the Master Screen Registry) and the domain registry should share the same domain IDs once
  decision 2 is made.
