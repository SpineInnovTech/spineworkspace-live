# Next blockers and onboarding safeguards

2026-10-27. Local implementation based on `9f109ff9c`. This continues the supplied seven-gate handoff and the marketing → solution → sign-in → organization → host → workbench journey. It is not a deployment receipt.

## Completed in this continuation

### Signup identity isolation

Unauthenticated native signup previously looked up an existing person by email, reused that principal, created another membership and issued a token for it. Submitting an email is not proof of owning that identity. Existing normalized addresses now receive `account_exists_sign_in_required` before membership writes or token issuance, including suspended/revoked rows and deployments with Descope configured. Fresh signup creates a distinct principal. Native login uses the same normalization, including legacy mixed-case stored addresses.

The new Gateway tests use actual SQLite transactions and signed JWT verification. They prove duplicate requests leave identity/membership tables unchanged, fresh signup signs the new subject and tenant, and mixed-case signup/login returns to that same principal. This is local proof, not a live authentication probe.

### Truthful, resumable onboarding

A saved personal profile no longer marks organization setup complete. Session exchange and profile save issue verified `profileReady` progress with `completed: false`; the owning organization-schema API remains responsible for setup readiness. Every sign-in replaces prior browser progress, including when the next identity still needs a profile.

The progress endpoint now requires verified identity and selected membership. It derives the principal, organization and work profile from the server, rejects client-selected organizations/completion claims, and removes the unauthenticated tenant-service write. GET refreshes signed progress for cookie recovery. Progress is a navigation hint; workspace layouts and projection reads still verify current membership independently. A previously valid progress cookie does not admit a revoked member.

Organization operating preferences are written and read back before the personal profile used for initial resume is saved. Failed writes/readback leave that initial profile uncommitted, so a reload can retry. Non-owners cannot write organization preferences. This is preference persistence, not schema provisioning or a cross-service atomic transaction.

Returning users resume the same solution without repeated preference questions. Legacy wizard links continue into the current welcome/host flow with their intended destination. The host screen refreshes verified progress before enabling Continue, clears stale readiness on subsequent refreshes, and offers sign-in/retry when verification fails. Host reports, projection records and organization schema readiness remain separate. The host remains optional before opening an authorized empty workbench.

## Ordered remaining work

| Priority | Blocker / next concrete work | Acceptance evidence |
| --- | --- | --- |
| 1 | Transfer and integrate `4473ca51c4e07d94136c6505c40ba7dc7f3d806b` (onboarding) and `d3ed23e95c26d06b33c365730ce9c5fc5fefbfae` (backend). Reconcile overlapping Gateway/onboarding files and the organization setup owner. Neither commit is available in this executor or accessible remote refs. | Combined suite; new organization D1 schema creation and existing organization reuse; owner/version readback; no duplicate organization. |
| 2 | Connect verified membership, consent, delegation, revocation and model admission to S5 and the existing models.dev → AI SDK path. Reassess against the integrated backend commit before duplicating its work. | Authorized action admitted; revoked/expired/foreign authority denied; admission reason and model/provider provenance recorded. |
| 3 | Repair host replay/readback and UI proof contracts, then execute an authorized Account Success action through a real host consumer. | Persisted and returned verification agree after replay; independent external result readback, bound to organization, connection and action. An internal echo is not proof of external execution. |
| 4 | Complete event-driven Neon replication replay, goals database tenant references and binding-version provenance. | Failed replication replays successfully and idempotently; foreign tenant references rejected; deployed binding identity/version traced. |
| 5 | Complete scheduled execution ownership and returning-user memory continuity; integrate Supermemory/Twin lifecycle, retention and deletion. | Resume across sessions; scheduler authority checks; retention/deletion receipts spanning all stores. The browser resume fix above does not prove memory continuity. |
| 6 | Validate Admin, Loader and Signals release lanes; supply missing test resources; resolve migration target and the existing documentation-check failures. Review legacy native-password admission before public release. | Lane checks pass against intended targets; migration plan and rollback are reviewable; documentation baseline cleared; password-auth posture explicit. |
| 7 | Deploy and prove the full journey after release prerequisites and authorization. Start with Account Success, then verify the remaining configured solution entries. | Solution → Google/Descope → organization → host → authorized projection → action → independent readback → return. |

### Concrete host execution findings for the next implementation

These are source-review findings in this checkout, not changes included here. Reconcile them against the unavailable backend commit first when it is transferred.

- `services/gateway/src/host-execution.ts`: replay recalculates verification but only updates a positive `verified_at`; the stored verification envelope remains stale, and negative re-verification does not clear the old timestamp. Persist the complete current verdict, then verify replay and GET readback against a real database fixture.
- The same reconciliation path inserts the edge evidence row only if absent. Update the tenant-scoped serving copy after a healed canonical reconciliation so the workbench can observe the new status.
- `host-connection-indicator`, `connect-host-drawer` and `host-environments-view` need the actual `pending_approval`/governed reconciliation contract. The environments view can fabricate a receipt or infer verification from receipt presence. Remove those fallbacks and require the real closure verdict.
- Loader's internal proof readback uses a module-local map. It needs durable, tenant-and-connection-scoped readback to survive a different isolate/restart.
- Capability preparation has a global Nango-key gate despite an internal governed proof route. Resolve readiness by the selected execution route without presenting internal echo as external host connectivity.

### Other known boundary

Native password signup still uses the existing legacy password hash, and simultaneous fresh requests can reserve separate principals for one email because the email check is not globally atomic. The identity-reuse vulnerability is closed; these pre-existing native-auth issues are not fixed by adding a global email constraint to the many-to-many membership table. Descope remains the intended product sign-in path. Review/retire or harden native password admission before public release.

## Verification and review

- **177 web checks pass**: session/cookie convergence, authenticated progress API, all existing adversarial domain/profile cases, preference write/readback failure, resume/legacy links, deferred second refresh, and fresh workspace membership rejection.
- **63 Gateway checks pass** across `auth-signup`, `auth-work-profile`, `external-workspace` and `universal-entry`.
- **21 browser checks pass**, using local QA identity and controlled API fixtures: all 16 configured solution entries, desktop/mobile layout and WCAG axe checks, verification failure/retry and legacy deep-link continuation. Zero page errors; zero axe violations; no horizontal overflow. These are UI contract checks, not live Descope/host acceptance. A Next development navigation warning was observed in the server log; no production-build claim is made.
- Web TypeScript and scoped production-code ESLint pass. All 31 architecture boundary checks pass. `git diff --check` passes.
- Documentation check retains the same 20 baseline violations; this change adds none.
- Independent read-only review identified and prompted fixes for mixed-case login, stale Continue state, partial preference-save resume and legacy wizard recovery. Final review found no remaining actionable issue in this slice.
- Local browser script, screenshots and logs: `/workspace/next-blockers-evidence`. The review bundle includes the patch and commit receipt.

## Release and rollback boundary

No push, PR, publishing, deployment, live migration, provider action or host authorization occurred. The stopped marketing preview remains stopped. Migration 107 remains unapplied according to the supplied handoff; its live state was not inspected. The organization-schema endpoint remains absent until the separate patch is integrated, so the UI correctly shows verification pending.

There is no migration in this change. Before release, review the combined integration diff and rerun its checks. If this continuation must be withdrawn, revert its local commit and rerun the earlier baseline; do not restore the vulnerable native signup path to a public deployment. No live rollback operation was needed.
