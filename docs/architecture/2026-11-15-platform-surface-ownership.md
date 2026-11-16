# Shared platform and separate application surfaces

Founder direction, 15 November 2026: unify the design system and platform implementation while separating the customer Platform, internal Platform Console and Workbench responsibilities.

| Responsibility | Source owner | Authority |
|---|---|---|
| Headless platform APIs, context, capabilities, governance, execution and continuity | Existing `services/*`, through Gateway contracts | Shared platform policy and tenant/workspace scope |
| Customer Spine Intelligence Platform | `apps/platform` | Verified customer identity and workspace permissions |
| Internal Spine InnovTech Platform Console | `apps/platform-console` | Independently resolved operator grant; customer roles do not grant operator access |
| Human Workbench, Application/Canvas modes, role-aware Twin Home | `apps/web` | Membership and authorized projections |
| Identity entry and consent UI | `apps/auth` | Shared identity/access contracts; runtime remains Gateway-owned |
| Tokens, visual components, assets and status/receipt presentation | `packages/design-system` | Presentation only |
| Public product/company surfaces and documentation | `apps/marketing`, `apps/docs` | Existing public route contracts |

The machine-readable source declaration is `config/product-surfaces.json`. It declares responsibilities; it does not assign DNS, publish deployments or establish runtime readiness. The existing deployment topology and runtime ownership records retain their deployment-specific purpose.

## Shared UI contract

New Platform and Platform Console code imports `@spineworkspace/design-system/primitives`. This entry has no app shell, Next routing, fixed assistant execution endpoint or onboarding persistence. Brand images retain their existing assets and geometry and use native image presentation so the entry can be consumed outside Next.js.

The package root and existing component subpaths remain compatible. AppShell, AppSidebar, UserMenu, CommandSearch, DemoBanner, PlatformFeatures and SpineWorkspaceLogo remain available through the deprecated `/legacy` entry and the root compatibility barrel. Product routes, identity, connection truth and execution do not belong in new shared UI modules. The legacy logo's missing WebP reference is repaired with the existing official PNG mark, copied byte for byte from `apps/web/public/images/spine-logo-mark.png`.

Both Platform applications consume the same foundation. The operator Console now loads the same bundled fonts used by customer Platform. Its dark theme and compact density remain deliberate surface differences.

## Operator handoff and compatibility

Set server-only `PLATFORM_CONSOLE_URL` to the dedicated Console's HTTPS base URL, including a deployment base path if applicable. Loopback HTTP is accepted for local development. The customer Platform shows the handoff only for an already server-resolved platform-owner viewer and only when the URL is valid. Missing configuration hides the handoff; there is no inferred production host.

The handoff contains only the destination `/overview`. It transfers no session token, tenant, workspace, customer role or support grant. A native anchor suppresses referrer data and avoids Next prefetch. Strict parsing rejects credentials, query/fragment suffixes, whitespace, backslashes and malformed URL normalization. The destination Console verifies its own credential and resolves its own operator authority. Any federated login or deployment wiring remains an explicit platform contract.

Legacy `/control` pages and APIs remain protected by their existing server checks and retain their unique functions. Their layout no longer includes customer navigation. A compatibility notice links the dedicated Console when configured. Removing these routes requires a separate feature-parity and deployment review; this change does not silently redirect or delete them.

## One source, explicit distribution

`SpineInnovTech/design-system` is the proposed distribution mirror, not another editable implementation. Figma Make and retained Lovable applications remain references or separately approved clients. Their populated identity, membership and connection stores are not migrated or deleted by this change.

Generate a reviewed source package from a clean canonical checkout:

```sh
node scripts/design-system/export.mjs export /absolute/empty/output
node scripts/design-system/export.mjs verify /absolute/empty/output
```

The private source package reads an approved tracked-file inventory and exact blob bytes from the checkout's HEAD Git tree, with no caller-supplied commit identity. Dirty or nonignored untracked canonical source is rejected; ignored files never enter the artifact. Tracked symlinks and unsupported source files are rejected. It contains actual source, CSS, bundled fonts/assets, declared exports and per-file SHA-256 hashes in `spine-source.json`. Verification binds package identity and the two public asset mounts to provenance. It does not promise compiled `dist` files. Consumers need TypeScript/TSX transpilation and must mount the documented public image assets. Hash verification detects drift, not a malicious publisher who replaces both files and hashes. Release approval and package/repository publication remain separate.

## Validation and release

CircleCI and Vercel CI share a hard gate for ownership, presentation dependency closure, compatibility exports, handoff URL handling and source-distribution integrity. Existing application tests, typechecks, builds, deployment policy and authenticated acceptance remain required.

This increment changes source. A clean operator deployment still needs its configured origin, appropriate identity/session bindings, service bindings and verified operator/support access. No source commit alone proves a customer journey, provider readback or a published Console release.
