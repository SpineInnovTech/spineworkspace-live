# Platform consolidation source verification — 15 November 2026

## Result and ownership

The source separates the shared headless Platform, customer Platform UI, internal operator Console, Workbench, identity UI and shared design system. Machine-readable owners are in `config/product-surfaces.json`; the architecture contract is [platform surface ownership](../../architecture/2026-11-15-platform-surface-ownership.md).

New Platform and Console imports use the presentation entry. Legacy shells remain compatible through the package root and `/legacy`. Customer owner navigation links the dedicated Console only with valid server configuration. Operator authority and tenant support grants continue to resolve independently. Legacy control functions and APIs remain available without customer navigation.

## History preservation

This increment continues PR #816 and its existing branch. The candidate head was `4b84dc1446df92e8bffc35a99935ac60ae275b46`, main was `0371405e2b164c14e3bb7c91701dbf9b5cbc5358`, and dev was `8252eb76302038e892d8ca59e64795a25dd88f4a`. The source was reconciled with the current development tree, preserving the candidate's 19 unique commits and current main/dev changes. The two overlapping design-system changes deliberately retain the `StatusContrast` API, AA status aliases, and the candidate's accessible muted status/link treatment. Additive changelog and pixel-ledger histories are retained.

The final commit has the previous candidate head and current dev as parents. It is proposed against dev, following the existing development promotion path.

## Validation

Checks ran in an isolated scoped source snapshot with matching external dependency versions and actual workspace source dependencies. Validation dependencies and fixtures are not repository changes.

| Check | Result |
|---|---|
| Customer Platform Vitest | 126 files; 834 tests passed |
| Internal Console Vitest | 9 files; 89 tests passed; none skipped |
| Twin Home and runtime checks | 43 passed |
| Ownership, presentation exports, source distribution, handoff and CI parity | 21 passed |
| Customer Platform TypeScript | Passed |
| Internal Console TypeScript | Passed |
| Customer Platform production build | Passed, Next.js 16.4.1 webpack |
| Internal Console production build | Passed, Next.js 16.4.1 webpack |
| Whitespace / merge-marker inspection | Passed |

The distribution tests use committed temporary Git fixtures, include actual fonts/assets and verify exact file hashes. They reject dirty/untracked source, caller-supplied commit identities, tracked symlinks, tampering, additions, missing files and provenance identity mismatch. Ignored credential files never enter an export.

## Independent review and rulings

A fresh independent review found no authorization bypass. All material findings were addressed with regression checks:

- Source export now reads a whitelist of committed Git objects, not recursive working-tree files.
- Manifest identity and public asset mounts are bound to provenance.
- Handoff rejects malformed URL normalization and sends no referrer or customer scope.
- Next configuration transpiles the installed package identity.
- Fixed-route `PlatformFeatures` remains legacy rather than entering the presentation graph.
- Legacy operator headers have no customer account links.
- The stale legacy WebP reference is replaced with the already tracked official PNG mark, copied without transformation and documented alongside the SVG mount.
- Package metadata and README name the monorepo as the editable source.

Two minor limitations remain explicit: the presentation dependency check follows relative static imports and is not a full TypeScript module resolver; prototype declaration validation prohibits canonical authority but does not pin a permanent repository list. Neither check establishes runtime authorization.

## Release evidence still required

This source change is not a production release. Full monorepo CI must run on the remote branch, including database-backed gates. No authenticated live browser journey, provider connection/revocation/readback, dedicated Console DNS/SSO/cookie-scope verification or prototype data migration is claimed.

Set `PLATFORM_CONSOLE_URL` only after the dedicated Console origin and independent operator identity are configured. Prototype repositories and populated stores remain intact pending their client migration and data-retention decisions. The standalone design-system mirror and npm publication are not automatically updated by the source exporter.
