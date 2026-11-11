# Consolidated Platform candidate — 11 November 2026

This is the reviewable local candidate on `codex/platform-workflow-closure`. Runtime/release source is committed through `cad72c110`; this report and the remaining fixture harnesses are packaged in the following commit. No remote push, PR merge, paid CI, hosted migration, provider mutation or production publication was performed in this consolidation pass. Read-only production metadata/schema inspection is distinguished below.

## Completed in source and fixtures

| Area | Implemented behavior and proof |
| --- | --- |
| PR/v0 integration | All 33 live v0 heads and the four open PR source heads are represented in the local merge graph. Conflicting older auth and mock-success designs are preserved as reference where appropriate, while current verified routes remain active. Remote PRs #786, #788, #791 and #799 remain open. |
| Durable API keys | Tenants persists only key hashes, immutable audit and bounded expiry; issue reveals the key once. Current issuer/membership/role is checked for use and revoke. Machine credentials permit only exact workspace/activation metadata reads and cannot become browser sessions. Five browser groups plus real SQLite owner and signed Gateway proofs pass. |
| Per-domain roles | Versioned owner-backed role changes, current membership/role checks, independent readback and stale-write rejection. Seven browser groups and dispatch-race tests pass. Unsupported shared business evidence is denied for explicit-policy users because canonical record-to-domain attribution is not yet established. |
| Twin | Retained Gateway/Intelligence ask, assign, signals and plans routes replace legacy alternate authorities. Eight browser groups prove context-bound durable proposals, reload, interrupted readback retry, role revocation and domain switching. Text-only proposals remain possible without unauthorized shared memory. A proposal is not an executable governed Work item. |
| Registry Console | Reads compiled definition provenance and actual integration-owner metadata; durably records an exact inspected snapshot with independent readback. Six browser groups cover drift, stale review, interrupted reply and revoked operator access. This does not unify all legacy runtime registries or activate dynamic MCP execution. |
| Public website and auth | Actual Marketing CTA preserves Account Success return intent through signup, synthetic email verification, durable provisioning/profile admission and onboarding. Ten browser groups cover invitation review/acceptance, renewal, account switching, expired sessions and same-Work return. Forty-eight distinct Marketing tests are covered by the full run and focused corrections. |
| Console readiness | All 59 navigation destinations have main-panel output; all 59 signed-out boundaries and 14 recovery cases pass. Of these, 34 render normally and 25 show truthful unavailable evidence under the deliberately incomplete census transport. The three former implementation placeholders have owner-backed source; successful operations are proven separately. |
| Connection and revocation | Existing 12 browser groups cover authorization-window lifecycle, current-owner checks, cancellation, stale callbacks, exact disabled-connection readback and personal grant revocation. Provider credentials remain with their owner; no live OAuth proof is claimed. |
| Frontend independence | Five acceptance groups run retained Gateway/projection source with all frontend apps physically absent: 695 Gateway and 197 projection dependency inputs, zero frontend or original-checkout source imports and zero network attempts. Broader Web-owned capability authority remains open. |
| Release safety | Tenants publishes before Gateway only in explicitly selected protected batches; eleven hash-pinned additive migrations, strict schema drift rejection, independent schema/version receipts and correct rollback environment are implemented. A symlink-invoked visual gate can no longer return false success. |

## Local acceptance

- Workspace type checks: **116/116** tasks. Configured lint: **19/19** tasks; existing warnings remain.
- Gateway: **1,613 passed**, 5 skipped, 11 TODO. Platform: **709 Vitest + 43 Node**. Intelligence: **230**. Web: **4,678**. Tenants: **327**. Marketing: **510** unit tests.
- Selected production builds passed locally for Platform, Web, Auth, Marketing, One Access Console and the legacy Platform Console. All 33 package builds passed. These were sanitized isolated builds, not deployments. The receipt preserves an earlier Marketing isolation failure and its successful corrected run with Web present.
- Local release/configuration parity: 27 policy cases, 330 release cases, architecture/configuration/authority/evidence checks, 1,019 runtime Vitest + 9 Node tests, and 80 storage tests across five required suites. Storage used an owned disposable loopback PostgreSQL cluster and local SQLite; no skipped storage suite. CI-configuration cohort: 89 passed.
- Dependency repairs remove the unused Prometheus exporter and pin two retained MCP consumers to the patched compatible SDK. Audit improves from 20 to **15 high** findings; **0 critical, 90 moderate and 16 low** remain. This is not a clean dependency audit.

Receipts: [final source checks](consolidated-verification.json), [local CI parity](local-ci-parity.json), [page census](platform-page-readiness.md), [public entry](public-entry-browser-readiness.md), [domain/Twin](domain-roles-and-twin.md), [API keys](durable-api-keys.md), [dependency assessment](dependency-final-triage.md), [frontend-absent proof](retained-projection-without-apps.md).

## Required before remote landing and production

1. **CI permission and successful protected checks.** The user's no-paid-CI instruction remains in effect. Remote push/PR activity can trigger `pull_request_target` workflows despite skip markers; do not assume a skip marker avoids cost. The candidate is committed locally for review before requesting this decision. Preserve the documented dev → main promotion path and required checks.
2. **Production owner prerequisites.** Read-only inspection found missing Tenants issuer/assertion binding and Gateway assertion/native rate-limiter bindings. Candidate source supplies issuer/limiter configuration; matching secret values need the approved secret workflow. The saved schema inventory identifies **52 missing owner objects** against compatible base columns; it omits column changes and does not replace a fresh protected executable preflight. No secret was read or written and no D1 migration was applied. Control/Registry additionally requires an explicitly authorized platform-operator enrollment; migration creates no grants and tenant-admin membership alone is insufficient. See [release readiness](tenants-release-readiness.md).
3. **Protected publication and authenticated readback.** Apply only the reviewed additive schema, publish the selected exact source, independently read versions/bindings/schema, then exercise current membership through an authenticated request. Secret-name presence and anonymous health do not prove matching assertion values or a working user journey.
4. **Hosted product acceptance.** Verify the real website → identity → onboarding → Console → provider consent → governed execution → independent readback → original Work journey. Independently hosted Lovable frontends and cross-site renewal remain unverified. Keep business execution on fixtures until the environment is ready.
5. **Remaining architecture scope.** The [G01–G34 crosswalk](../2026-11-10/platform-audit-crosswalk.md) still has partial requirements, notably record-level domain attribution, Web-owned capability authority (G15), canonical registry reconciliation (G17), broader provider adapters, dynamic MCP execution and event-driven rehydration. The retained Console work and local green checks do not establish total Platform/Workbench completion.

## Commits and continuation

- `59ffecd47`: narrow dependency repairs and compatibility proof.
- `a2b61e28b`: durable keys, domain authority, retained Twin, registry owner/UI and legacy route retirement.
- `cad72c110`: guarded Tenants schema/runtime release and CI parity.
- Earlier preserving merge commits are listed in [PR/v0 consolidation](pr-v0-consolidation.md); [the inventory](v0-branch-inventory.json) records exact v0 heads.

Next action: obtain the CI decision against this concrete candidate, then land through the protected branch sequence. Production prerequisites and hosted acceptance remain explicit gates. Do not close the original architecture crosswalk or describe production, all frontends, all providers or all runtime registries as complete from fixture evidence.
