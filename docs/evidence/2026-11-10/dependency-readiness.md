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

## Better Auth: compatible client repair adopted locally

The previous `better-auth@1.7.6` lock was affected by [GHSA-965c-763c-88jm](https://github.com/advisories/GHSA-965c-763c-88jm). The [1.7.7 release](https://github.com/better-auth/better-auth/releases/tag/v1.7.7) fixed the critical Magic Link issue and the related OAuth Proxy issue. The exploit requires specific server-side plugin and verification-storage behavior; a client package being installed is not sufficient evidence of exploitation.

Web constructs a managed Neon browser client against its configured identity URL. Its session route verifies the external issuer's JWT/JWKS; it does not create a Better Auth server. No local Better Auth server, Magic Link server plugin, or OAuth-state verification store was found. The Vercel Connect integration uses the token/authorization entry point, not its Better Auth adapter. This limits established local exposure and does not establish the hosted Neon server's patch state.

The first scratch candidate forced the existing combined `neon-js@0.9.0-beta` / `auth@0.7.0-beta` dependency graph. That graph conflicts with `auth-ui@0.4.0-beta`'s exact `auth@0.6.0-beta` peer and the wrapper UI's incompatible API-key/better-call pair. It was not adopted.

The reviewed candidate instead uses the standalone published Neon Auth client and retains its `BetterAuthReactAdapter`, managed OAuth flow and token/session behavior. Web does not use the removed combined package's Data API surface. The auth UI's exact client peer now matches. A scoped preceding UI wrapper minor preserves the public AuthUIProvider/AuthView/AccountView surface without adding incompatible server plugins.

| Consumer / dependency | Adopted local resolution | Scope |
| --- | --- | --- |
| Web direct Neon client | `@neondatabase/auth@0.6.0-beta` | Replaces unused combined `neon-js` client; retains managed adapter |
| `@neondatabase/auth-ui@0.4.0-beta` UI wrapper | `@daveyplate/better-auth-ui@3.3.15` | Parent-scoped override; published compatible UI peer |
| `better-auth@1.7.6` and passkey family | `1.7.14` | Exact old-version overrides; core/adapters/telemetry follow exact family |
| Neon auth-ui's `better-call` | `1.4.4` | Parent-scoped compatible family peer |
| Neon auth's `@better-fetch/fetch` | `1.3.3` | Parent-scoped compatible family peer |

Published artifacts were checked in the registry, including [Better Auth 1.7.14](https://registry.npmjs.org/better-auth/1.7.14), [Neon Auth 0.6.0-beta](https://registry.npmjs.org/@neondatabase/auth/0.6.0-beta) and [UI wrapper 3.3.15](https://registry.npmjs.org/@daveyplate/better-auth-ui/3.3.15). Scratch lock inspection found no unrelated upgrades. The adopted graph has no Neon/Better Auth peer mismatch; no peer checks were weakened. Frozen installation used scripts disabled. Removed transitive packages belong to the unused combined Data API and incompatible UI plugin graph.

The existing auth/Connect baseline passed before edits. After adopting the standalone adapter, 276 auth/Connect tests, Web types and the Web production build passed. Subsequent renewal work has its own expanded proof in [Browser session readiness](./browser-session-readiness.md). This is a local client remediation, not a hosted identity-service update or publication.

## Local verification

- Lock-only diff inspection and frozen installation with scripts disabled passed.
- Analytics package build (ESM, CommonJS and declarations) and typecheck passed.
- The fresh audit after both bounded repairs reports **0 critical, 54 high, 120 moderate and 24 low** findings. The DOMPurify patch first removed three advisory identities. The compatible auth graph then removed four advisory/package identities (including the sole remaining critical Better Auth finding), with no newly added advisory identity. No Better Auth/better-call/better-fetch/Neon advisory remains in this audit. The audit still exits nonzero because other findings remain; zero critical does not mean dependency audit is fully clean.
- Dependency audit and package manifests must be considered together: the audit's aggregate `devDependencies: 0` does not accurately classify this monorepo's runtime reachability.
- The initial whole-workspace lint failure above is historical to the dependency repair. The parallel local Web lint cleanup subsequently removed its errors; final combined workspace validation is recorded by the parent cleanup checkpoint. The auth-specific changed paths pass lint without warnings.


## Final compatible patch batch

The follow-up compatible patch batch reduced the whole-lock inventory from **0 critical / 54 high / 120 moderate / 24 low** after the auth fix to **0 critical / 23 high / 98 moderate / 14 low**, with no new advisory/package identities. Frozen no-script installation and twelve importer/runtime probes passed. The final Vite6 release is 6.4.5, including a loopback regression for blocked private file queries. These counts represent vulnerable dependency occurrences, not proven production exposure.

Whole-workspace lint now passes all 19 configured tasks; Web's 216 errors were removed without disabling rules. Existing warnings remain. Remaining high findings include legacy MCP/Zod3 consumers, Electron builder, Metro image-size, Terser3, jsondiffpatch, decode-uri-component, Prometheus exporter and Vite8. These require parent/API migration or targeted reachability review; the dependency audit remains nonzero. No paid CI or production upgrade occurred.


The final existing-Zod4-only follow-up moved those consumers to 4.6.7 without migrating Zod3. Fresh inventory is now **0 critical / 20 high / 98 moderate / 14 low**, with no new advisory identities. Ten additional importer probes and Store 22 / Workflow 11 tests passed before and after. The Vercel CLI Config package bundles a Zod copy internally; changing its declared dependency does not certify that embedded copy. [Patch detail](zod4-compatible-patch-result.md).
