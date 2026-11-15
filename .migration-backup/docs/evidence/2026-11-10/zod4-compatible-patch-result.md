# Existing Zod4 compatible patch — local evidence

The fresh audit is **0 critical /20 high /98 moderate /14 low**, down from0/23/98/14 immediately before this patch. No new advisory/package identities appeared. The remaining Zod finding is3.25.76, deliberately unchanged.

- Updated Store and Workflow's existing Zod4 direct dependency to exact4.6.7.
- Added four parent-scoped overrides: Coda Packs SDK1.15.0, Neon Auth0.6.0-beta, Neon Auth UI0.4.0-beta, Vercel CLI Config0.3.5. Their Auth UI/form peer instances follow the same supported Zod4 family. No blanket Zod override and no3→4 migration.
- Lock removes only package entries zod4.1.11,4.3.6,4.5.4; adds no package entries. Every preexisting Zod3 snapshot/consumer is unchanged. BetterAuth remains1.7.14.
- Frozen offline installation with scripts disabled passed; no downloads. Store22 and Workflow11 existing tests passed both before and after. Ten importer/runtime probes passed, covering actual Auth UI form resolver, Coda object schema creation, normal records/defaults/transforms, and early oversized array/set/map rejection without child validation. Changed-file lint and diff checks passed.
- Important limit: Vercel CLI Config0.3.5 embeds Zod into its built JS. Updating its declared dependency fixes the lock edge but does not certify that embedded copy. Its actual global-config schema accepted a normal fixture and rejected invalid credential-storage mode. No untrusted Platform HTTP exposure was established for this local CLI/config path.

Upstream [4.6.6 release](https://github.com/colinhacks/zod/releases/tag/v4.6.6) records the array/set/map size-bound precheck before element parsing, included in [4.6.7](https://github.com/colinhacks/zod/releases/tag/v4.6.7). [Advisory GHSA-mrhx-c7xc-m3w5](https://github.com/advisories/GHSA-mrhx-c7xc-m3w5) lists4.6.6 as fixed. Exact registry integrity is saved in ../work/zod4-patch-metadata.json. Fresh raw audit is ../work/zod4-after-audit.json.

Files: root package.json and pnpm-lock.yaml; services/store/package.json; services/workflow/package.json; scripts/verification/zod4-patches.test.mjs. No deploy, remote migration, provider operation, push or paid CI. Root owns final combined application checks.
