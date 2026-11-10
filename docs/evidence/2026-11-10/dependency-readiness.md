# Dependency readiness: local Platform cleanup

This review covers the local cleanup over `0a862631` on 2026-11-10. It does not establish deployed package versions, hosted identity-service configuration, or exploitation. No provider setting or production deployment changed.

## Lint compatibility repair

The existing unbounded security overrides resolved `minimatch@3` and `minimatch@5` to `brace-expansion@5`, whose export is incompatible with their callable CommonJS import. Parent-scoped overrides retain their supported major versions while using patched releases:

| Consumer | Resolved dependency |
| --- | --- |
| `minimatch@3.1.5` | `brace-expansion@1.1.21` |
| `minimatch@5.1.9` | `brace-expansion@2.1.7` |
| `minimatch@10.2.6` | unchanged `brace-expansion@5.0.12` |

Portfolio lint now passes. Workspace lint reaches all 19 tasks: 18 pass, while the unchanged Web sources/configuration report 216 errors and 1,618 warnings. Those Web findings remain open; no lint rules were disabled. Direct matching checks passed for the three installed minimatch versions.

## DOMPurify: narrow patch adopted

The existing root override floor is raised from `^3.4.6` to `^3.4.17`; the lock changes only DOMPurify `3.4.16 → 3.4.17` for this repair. The official [3.4.17 release](https://github.com/cure53/DOMPurify/releases/tag/3.4.17) fixes the shadow-root template-sanitization issue described in [GHSA-cg2g-xh64-v4q7](https://github.com/cure53/DOMPurify/security/advisories/GHSA-cg2g-xh64-v4q7). The [npm version metadata](https://registry.npmjs.org/dompurify/3.4.17) independently confirms the published artifact.

The dependency path is `packages/analytics → posthog-js@1.359.1 → dompurify`. Analytics declares PostHog as a development dependency and optional peer, and externalizes it from the package build. No application/service manifest or TypeScript source currently consumes the analytics package or directly imports PostHog.

The installed PostHog product-tour helper sanitizes an HTML string with extra permitted tags/attributes. It does not enable the advisory's `SAFE_FOR_TEMPLATES` and DOM/shadow-root processing combination. Therefore this inventory finding does not establish an exploitable application path. PostHog's separately bundled product-tour assets identify an embedded DOMPurify `3.3.2`; updating the transitive lock does not replace vendor-bundled code. Those assets are outside the critical advisory's stated `3.4.4–3.4.16` range, but this review does not certify every vendored dependency as safe.

## Better Auth: candidate not adopted

The locked `better-auth@1.7.6` remains affected by [GHSA-965c-763c-88jm](https://github.com/advisories/GHSA-965c-763c-88jm). The [1.7.7 release](https://github.com/better-auth/better-auth/releases/tag/v1.7.7) fixes the critical Magic Link issue and the related OAuth Proxy issue. The exploit requires specific server-side plugin and verification-storage behavior; a client package being installed is not sufficient evidence.

Current Web code constructs a Neon browser client against the configured external identity URL in `apps/web/lib/auth/neon-client.ts`. Its session route verifies the external issuer's JWT/JWKS; it does not create a Better Auth server. No local Better Auth server, Magic Link server plugin, or OAuth-state verification store was found. The Vercel Connect integration uses the package's token/authorization entry point, not its Better Auth adapter. This limits the established local exposure, but it does not prove the hosted Neon service is patched. Updating local clients would not update that hosted service.

Neon's latest published `neon-js@0.9.0-beta` / `auth@0.7.0-beta` still pin the older family. A scratch-only candidate evaluated these exact replacements:

| Dependency | Candidate | Reason |
| --- | --- | --- |
| `better-auth`, `@better-auth/core`, `@better-auth/oauth-provider`, `@better-auth/passkey` at `1.7.6` | `1.7.14` | Same-minor patched family; matches already installed API-key plugin |
| Neon auth/auth-ui's `better-call@1.4.0` | `1.4.4` | Exact family peer requirement |
| Neon auth's `@better-fetch/fetch@1.3.2` | `1.3.3` | Exact family peer requirement |
| Auth adapters/telemetry at `1.7.6` | `1.7.14` | Follow the server package's exact dependencies |

All target versions exist in the [npm registry](https://registry.npmjs.org/better-auth/1.7.14). Lock-only resolution changed only this dependency family and its existing transitive edges. However, `@daveyplate/better-auth-ui@3.4.0` directly pins `better-call@2.0.2`, conflicting with its installed `@better-auth/api-key@1.7.14` peer requirement of `1.4.4`. The candidate resolves the old auth/core mismatch but leaves this separate exact-version conflict. Forcing the UI across a major version or inventing a package-extension dependency is outside this narrow repair. Peer checks were not weakened, and the candidate was not installed or adopted.

Remaining work: obtain a compatible upstream UI/auth family or review a bounded compatibility repair, then test the real Neon browser-client interface, signup/login/session exchange and renewal, Connect runtime/SDK wiring, Web types and production build. Verify hosted identity-service remediation independently. The critical Better Auth finding remains open until that work is complete.

## Local verification

- Lock-only diff inspection and frozen installation with scripts disabled passed.
- Analytics package build (ESM, CommonJS and declarations) and typecheck passed.
- A fresh `pnpm audit --json` reports 1 critical, 56 high, 120 moderate and 26 low findings, down from 2/57/120/27. The three removed advisory identities all belong to DOMPurify; no advisory identity was added. Better Auth remains the sole critical finding. The audit still exits nonzero because unresolved findings remain.
- Dependency audit and package manifests must be considered together: the audit's aggregate `devDependencies: 0` does not accurately classify this monorepo's runtime reachability.
- Full workspace lint is not green; the unchanged Web findings above remain recorded separately.
